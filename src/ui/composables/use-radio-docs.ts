// The three lists the Radio page edits (memories, station directory, settings)
// with the two things that touch the radio: reading a list, and syncing the
// draft back. Every sync is read back from the radio and compared.

import { reactive, ref } from "vue";
import type { MemoryEntry, SettingLine, StationEntry } from "../../ports/index.ts";
import type { Store } from "../../app/storage.ts";
import { changeText, sortMemories, sortStations } from "../../app/radio-edit.ts";
import { useRadioList, useRadioNames } from "./use-radio-list.ts";
import type { RadioSession, Run } from "./use-radio.ts";

/**
 * Same memory for the page: frequency and mode, and the radio's own fields
 * where both sides have them. An entry the listener just added has none yet.
 */
function sameSlot(a: MemoryEntry, b: MemoryEntry): boolean {
  if (Math.round(a.khz) !== Math.round(b.khz) || a.mode !== b.mode) return false;
  const [ra, rb] = [a.raw ?? {}, b.raw ?? {}];
  return Object.keys(ra).every((key) => !(key in rb) || ra[key] === rb[key]);
}

export function useRadioDocs(radio: RadioSession, store: Store) {
  const link = radio.link;
  const prefix = `radio:${radio.receiver.id}`;

  const memories = useRadioList<MemoryEntry>(store, `${prefix}:memories`, {
    key: (entry) => entry.slot,
    same: sameSlot,
    order: sortMemories,
  });
  const stations = useRadioList<StationEntry>(store, `${prefix}:stations`, {
    key: (entry) => entry.khz,
    same: (a, b) => a.label === b.label,
    order: sortStations,
  });
  const settings = useRadioList<SettingLine>(store, `${prefix}:settings`, {
    key: (line) => line.key,
    same: (a, b) => a.value === b.value,
  });
  const names = useRadioNames(store, `${prefix}:names`);

  /** Memories a file on the radio's drive writes again at every start; undefined: no such file (or not read). */
  const startMemories = ref<readonly MemoryEntry[]>();
  /** The values of the radio's own last settings export; undefined: none (or not read). */
  const exported = ref<readonly SettingLine[]>();
  /** The radio has no station list of the listener's and uses its built-in one. Undefined: not read. */
  const builtIn = ref<boolean>();

  /** What a read found beside the lists; kept too, so a reload shows the same picture. */
  interface Seen {
    startMemories?: readonly MemoryEntry[];
    exported?: readonly SettingLine[];
    builtIn?: boolean;
  }
  const saveSeen = () =>
    store.set(`${prefix}:seen`, {
      startMemories: startMemories.value,
      exported: exported.value,
      builtIn: builtIn.value,
    });

  function restore() {
    memories.restore();
    stations.restore();
    settings.restore();
    names.restore();
    const seen = store.get<Seen>(`${prefix}:seen`);
    if (!seen || typeof seen !== "object") return;
    if (Array.isArray(seen.startMemories)) startMemories.value = seen.startMemories;
    if (Array.isArray(seen.exported)) exported.value = seen.exported;
    if (typeof seen.builtIn === "boolean") builtIn.value = seen.builtIn;
  }

  // ------------------------------------------------------------- reading

  async function pullMemories(run: Run) {
    if (!link?.memories) return;
    memories.took(await run(link.memories.read()));
    if (link.memories.startFile) startMemories.value = await run(link.memories.startFile.read());
    saveSeen();
  }
  async function pullStations(run: Run) {
    if (!link?.stations) return;
    const mine = await run(link.stations.read());
    builtIn.value = !mine?.length;
    stations.took(mine ?? []);
    saveSeen();
  }
  async function pullSettings(run: Run) {
    if (!link?.settings) return;
    settings.took((await run(link.settings.read())) ?? []);
    if (link.settings.current) exported.value = await run(link.settings.current.read());
    saveSeen();
  }

  const readMemories = () => radio.ask("Reading the memories", pullMemories);
  const readStations = () => radio.ask("Reading the station list", pullStations);
  const readSettings = () => radio.ask("Reading the settings", pullSettings);
  const readAll = () =>
    radio.ask("Reading settings, memories and stations", async (run) => {
      await pullSettings(run);
      await pullMemories(run);
      await pullStations(run);
    });

  // ------------------------------------------------------------- syncing

  /** After a sync and its read-back: what to tell the listener. */
  function verdict(left: number, done: string) {
    if (!left) radio.tell(`${done} Read back from the radio: it holds what you see here.`);
    else
      radio.fail(
        `The radio took the transfer, but after reading it back ${changeText(left).toLowerCase()} remain. They are marked in the list.`,
      );
  }

  const syncMemories = () =>
    radio.ask("Writing the memories", async (run) => {
      const bank = link!.memories!;
      const write = bank.write(memories.draft, memories.base ?? []);
      await radio.send(run, write, { file: false });
      memories.took(await run(bank.read()));
      const left = memories.changes.size;
      // In sync: take the radio's own fields (band code, offset) for the new entries too.
      if (!left) memories.discard();
      verdict(left, "Memories written.");
    });

  const syncStations = () =>
    radio.ask("Writing the station list", async (run) => {
      const list = link!.stations!;
      await radio.send(run, list.write(stations.draft), { file: true });
      const back = await run(list.read());
      builtIn.value = !back?.length;
      stations.took(back ?? []);
      saveSeen();
      verdict(stations.changes.size, "Station list written.");
    });

  const syncSettings = () =>
    radio.ask("Writing the settings", async (run) => {
      const own = link!.settings!;
      await radio.send(run, own.write(settings.draft), { file: true });
      settings.took((await run(own.read())) ?? []);
      verdict(
        settings.changes.size,
        "Settings written. The radio applies them when it is switched off and on.",
      );
    });

  /** Puts the directory the radio uses right now into the draft, to edit from there. */
  const copyActiveStations = () =>
    radio.ask("Reading the radio's station directory", async (run) => {
      const list = link!.stations!;
      if (!list.readActive) return;
      const active = await run(list.readActive());
      stations.edit(active.map((entry) => ({ khz: entry.khz, label: list.label(entry.label) })));
      radio.tell(
        `${active.length} entries copied into your draft. Nothing was changed on the radio.`,
      );
    });

  /** Deletes the file that writes memories again at every start. */
  const removeStartFile = () =>
    radio.ask("Removing the start file", async (run) => {
      const file = link!.memories!.startFile!;
      await run(file.remove());
      startMemories.value = await run(file.read());
      saveSeen();
      radio.tell(`${file.name} removed. The memories themselves are unchanged.`);
    });

  return reactive({
    memories,
    stations,
    settings,
    names,
    startMemories,
    exported,
    builtIn,
    restore,
    readMemories,
    readStations,
    readSettings,
    readAll,
    syncMemories,
    syncStations,
    syncSettings,
    copyActiveStations,
    removeStartFile,
  });
}

/** The lists and their read and sync actions, shared by the page's tabs. Refs are unwrapped: `docs.builtIn`. */
export type RadioDocs = ReturnType<typeof useRadioDocs>;
