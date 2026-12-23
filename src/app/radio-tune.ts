// Tuning a connected radio, on top of its command runner (radio-link.ts).
//
// Two facts about the radio shape this. Tuning commands may follow each other
// almost at once, but asking where the radio is makes it deaf for some seconds.
// So a new target takes over at once, and the radio is asked only when a
// target has stood for a moment. Where the radio does not end up where it was
// sent (its knob had moved it to another band, or it was in another mode), it
// is sent there once more, now knowing where it is.

import type { LinkCommand, LinkSignal, LinkStatus, ReceiverLink } from "../ports/index.ts";
import type { Mode } from "../domain/types.ts";

export interface TuneTarget {
  readonly khz: number;
  readonly mode: Mode;
}

/** What tuning needs from the connection. */
export interface TuneIO {
  run<T>(command: LinkCommand<T>): Promise<T>;
  /** Resolves when the radio takes the next command. */
  ready(): Promise<void>;
  /** Resolves after `ms`, or earlier when the target has changed or the port was closed. */
  rest(ms: number): Promise<void>;
  /** The next command takes the radio away from where it is. */
  leave(): void;
  /** Where the radio is now: `read` from the radio, or only sent there. */
  at(status: LinkStatus, read: boolean): void;
}

export interface TuneOutcome {
  readonly target: TuneTarget;
  readonly status: LinkStatus;
  /** The radio is on the target's frequency. Its mode may still be another one. */
  readonly there: boolean;
}

/** A target stands this long before the radio is asked where it is. */
export const REST_MS = 3500;
/** What the radio reports in this time after a change may still belong to the frequency before. */
export const SETTLE_MS = 1200;
/** How long a survey stays on a frequency: about three signal readings, a second apart. */
export const LISTEN_MS = 4300;

/** Whether tuning can put the radio in that mode. */
export const setsMode = (link: ReceiverLink, mode: Mode): boolean =>
  link.tuneModes?.includes(mode) ?? true;

/**
 * Tunes to what `wanted` returns, which may change meanwhile: the last one
 * counts. `known` is where the radio is, if it was read lately.
 */
export async function tuneRadio(
  link: ReceiverLink,
  io: TuneIO,
  wanted: () => TuneTarget,
  known?: LinkStatus,
): Promise<TuneOutcome> {
  if (!link.tune) throw new Error("This radio cannot be tuned from here.");
  let now = known;
  let again = false;
  let silent = false;
  for (;;) {
    await io.ready();
    const target = wanted();
    const { commands, expect } = link.tune(target, now);
    if (commands.length) io.leave();
    for (const command of commands) await io.run(command);
    now = expect;
    io.at(expect, false);
    // The target may have changed while the commands went out.
    if (wanted() === target) await io.rest(REST_MS);
    if (wanted() !== target) {
      again = false;
      continue;
    }
    try {
      now = await io.run(link.status());
    } catch (e) {
      // Just after the port was opened the radio may still be deaf from a
      // question asked before: then it took none of this. Once more, from anywhere.
      if (silent) throw e;
      silent = true;
      now = undefined;
      continue;
    }
    io.at(now, true);
    if (wanted() !== target) {
      again = false;
      continue;
    }
    const there = Math.round(now.khz) === Math.round(expect.khz);
    if ((there && (now.mode === target.mode || !setsMode(link, target.mode))) || again)
      return { target, status: now, there };
    again = true;
  }
}

/** The same place on the dial: FM counts in 10 kHz, everything else in 1 kHz. */
export const dialKey = ({ khz, mode }: { khz: number; mode: Mode }): string =>
  mode === "FM" ? `fm${Math.round(khz / 10)}` : `am${Math.round(khz)}`;

/** Signal readings of one frequency. */
export interface Reading extends LinkSignal {
  /** When the last of them came, as a timestamp. */
  readonly at: number;
}

/** The middle reading: one crackle or one fade does not decide. */
export function middle(readings: readonly LinkSignal[], at: number): Reading | undefined {
  if (!readings.length) return undefined;
  const mid = (values: number[]) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
  return { rssi: mid(readings.map((r) => r.rssi)), snr: mid(readings.map((r) => r.snr)), at };
}

export interface SurveyIO extends TuneIO {
  /** The readings since the last tuning step, once the radio has settled there. */
  heard(): readonly LinkSignal[];
  /** The listener wants it to end. */
  stopped(): boolean;
}

/**
 * Visits the targets one after the other, each long enough for some signal
 * readings. Only for a radio that sends them on its own: they cost no command.
 * Ends early when the first two frequencies brought none. Returns how many
 * were measured. The caller keeps the readings and tunes back.
 */
export async function surveyRadio(
  link: ReceiverLink,
  io: SurveyIO,
  targets: readonly TuneTarget[],
  now: LinkStatus,
  onVisit: (index: number) => void,
): Promise<number> {
  if (!link.tune) throw new Error("This radio cannot be tuned from here.");
  let measured = 0;
  let where = now;
  for (const [i, target] of targets.entries()) {
    await io.ready();
    if (io.stopped()) break;
    onVisit(i);
    const { commands, expect } = link.tune(target, where);
    if (commands.length) io.leave();
    for (const command of commands) await io.run(command);
    where = expect;
    io.at(expect, false);
    if (!io.stopped()) await io.rest(LISTEN_MS);
    if (io.heard().length) measured++;
    else if (io.stopped() || (i > 0 && !measured)) break;
  }
  return measured;
}
