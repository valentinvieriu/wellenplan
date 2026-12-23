// The stations an answer recommends, as slots of the schedule. A model names
// broadcast ids; what the panel shows comes from the data, never from the model.

import config from "../../wellenplan.config.ts";
import type { AssistantContext, Slot } from "../domain/types.ts";

export const MAX_PICKS = 8;

export interface StationPick {
  readonly slot: Slot;
  /** The model's reason, when it gave one. */
  readonly reason?: string;
}

/** The time the listener looks at. */
export const lookedAt = (ctx: Pick<AssistantContext, "at">): Date => ctx.at ?? new Date();

export const onAirAt = (s: Slot, at: Date): boolean => s.from <= at && at < s.to;

/**
 * The slot for a broadcast id: the one on air at the looked-at time, else the
 * next one, else the last. Schedules split a service at midnight UTC and the
 * plan joins the parts under the first id, so an id that has no slot of its own
 * is found by its frequency, station and language.
 */
export const slotFor = (id: string, ctx: AssistantContext): Slot | undefined => {
  let found = ctx.slots.filter((s) => s.broadcast.id === id);
  if (found.length === 0) {
    const b = ctx.schedule.broadcasts?.find((x) => x.id === id);
    if (!b) return undefined;
    found = ctx.slots.filter(
      ({ broadcast: x }) => x.khz === b.khz && x.station === b.station && x.lang === b.lang,
    );
  }
  const at = lookedAt(ctx);
  const inOrder = found.toSorted((a, b) => a.from.getTime() - b.from.getTime());
  return inOrder.find((s) => onAirAt(s, at)) ?? inOrder.find((s) => s.from > at) ?? inOrder.at(-1);
};

/** One station on one frequency is one card, whatever its times. */
const sameStation = (a: Slot, b: Slot): boolean =>
  a.broadcast.khz === b.broadcast.khz && a.broadcast.station === b.broadcast.station;

/** The receiver's tips for the picked stations, so the answer does not make them up. */
const tipsFor = (picks: readonly StationPick[]): Record<string, string> => {
  const tips = config.receiver.assistantTips;
  const topics = new Set(
    picks.flatMap(({ slot: { band } }) => [band.mode, band.kind === "mw" ? "MW" : ""]),
  );
  return Object.fromEntries(Object.entries(tips).filter(([topic]) => topics.has(topic)));
};

/** What `show_picks` takes. */
export interface PicksInput {
  picks: readonly { id: string; reason?: string | undefined }[];
}

const shorten = (s: string, max = 110): string =>
  s.length <= max ? s : `${s.slice(0, max).replace(/\s+\S*$/u, "")} …`;

// What is left to write. Tried on gemma4:12b with reasoning off: with a looser
// wording it lists the stations again, or gets stuck in a second call.
const FORECAST_TEXT =
  "Write two short paragraphs and stop. Paragraph 1: the conditions for the hours ahead, unless written already. Paragraph 2: two or three settings from radioTips.";
const FOLLOW_UP_TEXT = "Answer the question in one or two sentences and stop.";

/**
 * The picks a model named, and the answer it gets back. Ids that are not in the
 * data are dropped. `forecast`: the answer is about the hours ahead as a whole.
 */
export const showPicks = (input: PicksInput, ctx: AssistantContext, forecast = true) => {
  const picks: StationPick[] = [];
  const unknownIds: string[] = [];
  for (const { id, reason } of input.picks) {
    const slot = slotFor(id, ctx);
    if (!slot) unknownIds.push(id);
    else if (!picks.some((p) => sameStation(p.slot, slot))) {
      const why = reason?.trim();
      picks.push({ slot, ...(why ? { reason: shorten(why) } : {}) });
    }
  }
  picks.splice(MAX_PICKS);
  return {
    picks,
    output: {
      shown: picks.length,
      ...(unknownIds.length > 0
        ? {
            unknownIds,
            problem:
              "These ids are not broadcasts in the data. Use the exact id of a candidates row.",
          }
        : {}),
      ...(picks.length > 0
        ? {
            note: `Stations: done, the listener has them on screen. ${forecast ? FORECAST_TEXT : FOLLOW_UP_TEXT} Do not write about the stations.`,
            ...(forecast ? { radioTips: tipsFor(picks) } : {}),
          }
        : {}),
    },
  };
};

// ---- when the model did not call the tool --------------------------------------

const plain = (s: string): string =>
  s
    .normalize("NFD")
    .replaceAll(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const FILLER = new Set(["radio", "int", "intl", "international", "the", "of"]);

/** The words that tell a station from others: "Radio Romania Int." → ["romania"]. */
const nameWords = (station: string): string[] => {
  const all = plain(station).split(" ").filter(Boolean);
  const own = all.filter((w) => !FILLER.has(w));
  return own.length > 0 ? own : all;
};

/** Where a frequency stands in a line ("6180", "6,180", "6 180 kHz"), or -1. */
const khzAt = (line: string, khz: number): number => {
  const digits = String(khz).replace(".", "\\.");
  const grouped = digits.replace(/^(\d+)(\d{3})(?=$|\\)/u, "$1[ .,]?$2");
  return line.search(new RegExp(`(?<![\\d.,])${grouped}(?!\\d)`, "u"));
};

/**
 * The candidates an answer recommends in its text: a line that has both the
 * frequency and the station of a row the model was given.
 */
export const picksFromText = (
  text: string,
  ids: readonly string[],
  ctx: AssistantContext,
): StationPick[] => {
  const slots = [...new Set(ids.map((id) => slotFor(id, ctx)))].filter(
    (s): s is Slot => s !== undefined && s.bestLevel !== "unlikely",
  );
  const found: Slot[] = [];
  for (const line of text.split("\n")) {
    const words = ` ${plain(line)} `;
    const hits = slots
      .map((slot) => ({ slot, at: khzAt(line, slot.broadcast.khz) }))
      .filter(
        ({ slot, at }) =>
          at >= 0 && nameWords(slot.broadcast.station).every((w) => words.includes(` ${w} `)),
      )
      .toSorted((a, b) => a.at - b.at || b.slot.best - a.slot.best);
    for (const { slot } of hits) {
      // The best row of a station stands for its others.
      if (!found.some((f) => sameStation(f, slot))) found.push(slot);
    }
  }
  return found.slice(0, MAX_PICKS).map((slot) => ({ slot }));
};
