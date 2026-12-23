// The three lists the Radio page edits (memories, station directory, settings)
// with the two things that touch the radio: reading a list, and syncing the
// draft back. Every sync is read back from the radio and compared with what
// was sent, and the draft stays as it is when the two differ. File reads get
// the drive's listing, so that a reply the radio cut short is not taken.

import { effectScope, reactive, ref, shallowRef } from "vue";
import type {
  LinkCommand,
  LinkDrive,
  LinkStations,
  MemoryEntry,
  SettingLine,
  StationEntry,
} from "../../ports/index.ts";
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

let shared: RadioDocs | undefined;

/**
 * One set for the whole site, like the session itself: a read or a sync goes on
 * when the listener leaves the page, and has to end in the lists they come back to.
 */
export function useRadioDocs(radio: RadioSession, store: Store): RadioDocs {
  return (shared ??= effectScope(true).run(() => createDocs(radio, store))!);
}

function createDocs(radio: RadioSession, store: Store) {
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
  /** What the last scan found, since the page was loaded. */
  const scan = shallowRef<LinkStations>();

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

  let restored = false;
  /** Takes the lists from the browser's storage, where another tab may have changed them. */
  function restore() {
    // Work under way writes to the lists as they are here.
    if (restored && radio.busy) return;
    restored = true;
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

  async function pullMemories(run: Run, drive?: LinkDrive) {
    if (!link?.memories) return;
    memories.took(await run(link.memories.read()));
    if (link.memories.startFile) {
      startMemories.value = await run(link.memories.startFile.read(drive));
    }
    saveSeen();
  }
  async function pullStations(run: Run, drive?: LinkDrive) {
    if (!link?.stations) return;
    const mine = await run(link.stations.read(drive));
    builtIn.value = !mine?.length;
    stations.took(mine ?? []);
    saveSeen();
  }
  async function pullSettings(run: Run, drive?: LinkDrive) {
    if (!link?.settings) return;
    settings.took((await run(link.settings.read(drive))) ?? []);
    if (link.settings.current) exported.value = await run(link.settings.current.read(drive));
    saveSeen();
  }

  /** Lists the drive first, then reads. */
  const reading = (label: string, pull: (run: Run, drive?: LinkDrive) => Promise<void>) =>
    radio.ask(label, async (run) => pull(run, await radio.listDrive(run)));
  const readMemories = () => reading("Reading the memories", pullMemories);
  const readStations = () => reading("Reading the station list", pullStations);
  const readSettings = () => reading("Reading the settings", pullSettings);
  const readAll = () =>
    reading("Reading settings, memories and stations", async (run, drive) => {
      await pullSettings(run, drive);
      await pullMemories(run, drive);
      await pullStations(run, drive);
    });

  // ------------------------------------------------------------- syncing

  /** After a sync and its read-back: what to tell the listener. */
  function verdict(left: number, done: string) {
    if (!left) radio.tell(`${done} Read back from the radio: it holds what you see here.`);
    else
      radio.fail(
        `The radio took the transfer, but after reading it back ${changeText(left).toLowerCase()} ${left === 1 ? "remains" : "remain"}. Your draft is unchanged and the differences are marked; what the radio held before can be restored.`,
      );
  }

  const syncMemories = () =>
    radio.ask("Writing the memories", async (run) => {
      const bank = link!.memories!;
      const sent = [...memories.draft];
      const write = bank.write(sent, memories.base ?? []);
      await radio.send(run, write, { file: false, sending: () => memories.sending() });
      const left = memories.sentAndRead(sent, await run(bank.read()));
      // In sync: take the radio's own fields (band code, offset) for the new entries too.
      if (!memories.changes.size) memories.discard();
      verdict(left, "Memories written.");
    });

  const syncStations = () =>
    radio.ask("Writing the station list", async (run) => {
      const list = link!.stations!;
      const draft = stations.draft;
      const write = list.write(draft);
      await radio.send(run, write, { file: true, sending: () => stations.sending() });
      // The labels as the radio stores them, so that the read-back can be compared.
      const sent = draft.map((s) => ({ khz: Math.round(s.khz), label: list.label(s.label) }));
      const back = await run(list.read(await radio.listDrive(run)));
      builtIn.value = !back?.length;
      const left = stations.sentAndRead(sent, back ?? []);
      // Only now, and only if the listener did not go on editing meanwhile.
      if (!left && stations.draft === draft) stations.edit(sent);
      saveSeen();
      verdict(left, "Station list written.");
    });

  const syncSettings = () =>
    radio.ask("Writing the settings", async (run) => {
      const own = link!.settings!;
      const sent = [...settings.draft];
      const write = own.write(sent);
      await radio.send(run, write, { file: true, sending: () => settings.sending() });
      const back = await run(own.read(await radio.listDrive(run)));
      verdict(
        settings.sentAndRead(sent, back ?? []),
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
      const left = await run(file.read(await radio.listDrive(run)));
      startMemories.value = left;
      saveSeen();
      if (left === undefined) {
        radio.tell(`${file.name} removed. The memories themselves are unchanged.`);
      } else {
        radio.fail(`The radio still has ${file.name}. Delete it in drive mode.`);
      }
    });

  // ------------------------------------------------------------- scanning

  const scanning = (label: string, command: () => LinkCommand<LinkStations>, none: string) =>
    radio.ask(label, async (run) => {
      scan.value = await run(command());
      if (!scan.value.stations.length)
        radio.tell([none, link?.notes?.scan].filter(Boolean).join(" "));
    });
  const startScan = async () => {
    const ok = await scanning(
      "Scanning (this can take a minute)",
      () => link!.scan!(),
      "The radio found no stations.",
    );
    // It is on what it found, or somewhere on the way.
    radio.moved();
    return ok;
  };
  const lastScan = () =>
    scanning(
      "Fetching the last scan",
      () => link!.lastScan!(),
      "The radio holds no scan result. Start a scan first.",
    );

  return reactive({
    memories,
    stations,
    settings,
    names,
    startMemories,
    exported,
    builtIn,
    scan,
    startScan,
    lastScan,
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
export type RadioDocs = ReturnType<typeof createDocs>;
