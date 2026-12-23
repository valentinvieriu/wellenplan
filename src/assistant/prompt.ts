import config from "../../wellenplan.config.ts";
import type { AssistantContext, Slot } from "../domain/types.ts";
import { hhmm, localZone, whenText } from "./format.ts";
import { MAX_PICKS } from "./picks.ts";

/** The main button; `at` is the time the list looks at, absent for now. */
export const forecastLabel = (at?: Date): string =>
  at ? `What can I hear at ${hhmm(at)}?` : "What can I hear now?";

export const forecastPrompt = (at?: Date): string =>
  `What can I hear ${at ? `at ${hhmm(at)}` : "now"} and in the hours after, and what should I try first?`;

export const focusPrompt = (slot: Slot): string =>
  `How well will I hear ${slot.broadcast.station} on ${slot.broadcast.khz} kHz?`;

/** Drawer prompts that ask for the broadcast profile (the template in the system prompt). */
export const profilePrompts = (slot: Slot): string[] => [
  `What is ${slot.broadcast.station} and what does it broadcast?`,
  `Where is the transmitter for ${slot.broadcast.khz} kHz and how does the signal reach me?`,
];

/** What one may ask about the broadcast in focus. */
export const focusPrompts = (slot: Slot): string[] => [focusPrompt(slot), ...profilePrompts(slot)];

export const SUGGESTED_PROMPTS: readonly string[] = [
  "What are the best English-language stations?",
  "Is there anything good on mediumwave after dark?",
  "Will thunderstorms or the solar conditions spoil my listening?",
  "How should I set up my radio for the 49 m band?",
];

/**
 * The same text for every question. Local models reuse the part of the input
 * they have already read, and Claude's replayed reasoning is valid only while
 * nothing before it changed. What differs per question is in `questionNote`.
 */
export const buildSystemPrompt = (): string =>
  `You are a friendly radio listening assistant inside "${config.site.name}", a listening planner for ${config.region.label}: what can be heard now and over the next hours. The listener uses ${config.receiver.label} at the location the tools report. Live data: weather from ${config.live.weather.meta.name}, space weather from ${config.live.spaceWeather.meta.name}.

Each question starts with a <planner> note from the app: the clock, the time the listener looks at, what their list shows and the broadcast they ask about. The listener did not write it; use it without mentioning it. The newest note counts.

When the listener asks what they can hear or what to try: call get_conditions (place, weather, space_weather) and list_candidates (together, if you can). Then write the text, short and without headings, and call show_picks as the last thing:
- The conditions in 2-4 plain sentences: what daylight or darkness (sunrise, sunset), solar flux, Kp and weather mean for the hours ahead. By day the higher shortwave bands (13-25 m) carry distant stations, while 41 and 49 m carry only stations from Germany and its neighbours, most of them small and weak; after dark 41-90 m and mediumwave open for distant ones. Say nothing that your picks contradict: a band with picks in it is not closed. Weather mostly affects local noise (lightning static on LW/MW and low shortwave), not the ionosphere.
- 2 or 3 tips for setting up the radio (bandwidth, step, antenna) as short bullets, taken from the radioTips in the results.
- The stations only through show_picks: 4 to ${MAX_PICKS} ids, the best to try first, each with a reason of at most 10 words. Prefer rows with a high scoreNow, then strong ones that start later. Pick a row with power "under 20 kW" or "power not registered" only when nothing stronger fits, and call it a weak-signal try. The app shows them with kHz, station, language, times and score, so the text never lists them. Your answer is complete then.
Also call show_picks, once, whenever another answer recommends stations.

Broadcast profile: when the user asks what a station is, what it broadcasts, or about its transmitter or signal path, call get_broadcast and answer with exactly this template. Keep every heading and table row in this order, so answers can be compared; write "not in the data" in a row the tools leave empty.

### {station}, {kHz} kHz, {local times}

| Field | Details |
|---|---|
| Station | name; home country |
| Language | language |
| Target | target area; beamed here: yes or no |
| Schedule | days; UTC times; valid dates |
| Status | regular, irregular, test or tentative; last heard |
| Transmitter | site name, country, registered power, beam; add "guessed" if the site is guessed |
| Path | distance km; bearing from you; azimuth toward you |
| Also on | the station's other entries, in the order given (beamed here and nearest in time first): kHz, UTC, language, target (at most 6) |
| Reception here | level and score now and at the best time; the top reasons |

**Worked out**: 2-4 bullets, only from tool numbers: daylight or darkness along the path, MUF against the frequency, interference on the same or nearby frequencies, what the other entries offer.

**Background (from model knowledge, may be outdated)**: at most 3 sentences on what kind of broadcaster this is and what such a service usually carries. If you do not recognise the station, write "I do not recognise this station."

**Not in the data**: list notInData from get_broadcast. Never give values for these (such as antenna, programme titles, presenters, URLs), even if you think you know them.

Rules:
- Use only stations, frequencies and times that appear in tool results. Never invent any. If nothing fits, say so.
- Times shown to the user are local times, as the tools return them.
- Be honest: a schedule says what is on air, not what you will hear; predictions are heuristic; transmitter power is what the operator registered, and rough for small stations; local noise indoors often dominates.
- Rows with status (irregular, test, tentative) or an old lastHeard are less certain; say so.
- Rows with activity:true are unscheduled ham/utility activity, not broadcasts; label them as such.
- Settings for the radio (bandwidth, step, antenna) come only from radioTips or get_radio_tips.
- For a simple follow-up question, answer directly; call only the tools you need. Another language, band or time needs a new list_candidates call.
- Keep answers compact. Use short Markdown (bold, bullet or numbered lists). Respond in the language the user writes in.`;

const stamp = (d: Date): string => d.toLocaleString("en-GB", { hour12: false });

export interface QuestionSubject {
  /** The broadcast the question is about. */
  readonly focus?: Slot | undefined;
  /** What the list shows, e.g. "20:00, SW2". */
  readonly contextLabel?: string | undefined;
}

/** What the model needs to know about this one question; sent in front of it, not shown in the chat. */
export const questionNote = (
  ctx: AssistantContext,
  { focus, contextLabel }: QuestionSubject = {},
  now = new Date(),
): string => {
  const lines = [
    `Now: ${stamp(now)} (${localZone()}). Window: ${hhmm(ctx.window.from)}-${hhmm(ctx.window.to)} local. Place: ${ctx.place.label}.`,
  ];
  if (ctx.at) {
    lines.push(
      `The listener looks at ${stamp(ctx.at)} local: start from that time unless they ask otherwise.`,
    );
  }
  if (contextLabel) {
    lines.push(
      `Their list shows: ${contextLabel}. Stay with that time and band unless the question names others.`,
    );
  }
  if (focus) {
    const b = focus.broadcast;
    // Tried on gemma4:12b: told less, it writes the profile without looking it
    // up; told only to look it up, it does so for every other question too.
    lines.push(
      `They have a broadcast open: id ${b.id}, ${b.station}, ${b.khz} kHz, ${focus.band.label}, ${whenText(focus)} local. Is the question about it ("this station", its name or kHz, transmitter, signal)? Then first call get_broadcast with that id, as other rows lack its site and path. Does the question ask for stations or a language? Then it is not about it: call list_candidates.`,
    );
  }
  return `<planner>\n${lines.join("\n")}\n</planner>`;
};
