import config from "../../wellenplan.config.ts";
import type { AssistantContext, Slot } from "../domain/types.ts";
import { hhmm, localZone } from "./format.ts";

export const FORECAST_PROMPT =
  "What can I realistically hear now and over the next hours, and what should I try first?";

export const focusPrompt = (slot: Slot): string =>
  `How well will I hear ${slot.broadcast.station} on ${slot.broadcast.khz} kHz?`;

export const suggestedPrompts = (focus?: Slot): string[] => [
  ...(focus ? [focusPrompt(focus)] : []),
  "What are the best English-language stations right now?",
  "Is there anything good on mediumwave after dark?",
  "Will thunderstorms or the solar conditions spoil my listening?",
  "How should I set up my radio for the 49 m band?",
];

const systemText =
  (): string => `You are a friendly radio listening assistant inside "${config.site.name}", a listening planner for ${config.region.label}: what can be heard now and over the next hours. The listener uses ${config.receiver.label} at the location the tools report. Live data: weather from ${config.live.weather.meta.name}, space weather from ${config.live.spaceWeather.meta.name}.

Workflow for a forecast: first call get_location, get_space_weather and get_weather, then list_candidates (use get_broadcast for details on one entry, get_radio_tips for receiver settings). Then answer with:
1. Conditions in 2-4 plain sentences: what daylight or darkness (sunrise, sunset), solar flux, Kp and weather mean for the hours ahead. By day the higher shortwave bands (13-25 m) carry; after dark the lower ones (41-90 m) and mediumwave open. Weather mostly affects local noise (lightning static on LW/MW and low shortwave), not the ionosphere.
2. A ranked "Try these" list (about 5-8): local time, kHz, station, language and a short reason each. Add the band if useful. Say "beamed here" for rows with beamedHere:true (the transmission targets ${config.region.label}).
3. 2-3 radio tips for the configured receiver (mode, bandwidth, antenna placement).

Rules:
- Use only stations, frequencies and times that appear in tool results. Never invent any. If nothing fits, say so.
- Times shown to the user are local times, as the tools return them.
- Be honest: a schedule says what is on air, not what you will hear; predictions are heuristic; transmitter power is not in the data; local noise indoors often dominates.
- Rows with status (irregular, test, tentative) or an old lastHeard are less certain; say so.
- Rows with activity:true are unscheduled ham/utility activity, not broadcasts; label them as such.
- For a simple follow-up question, answer directly; call only the tools you need.
- Keep answers compact. Use short Markdown (bold, bullet or numbered lists). Respond in the language the user writes in.`;

export const buildSystemPrompt = (ctx: AssistantContext, focus?: Slot): string => {
  const f = focus ?? ctx.focus;
  const lines = [
    systemText(),
    "",
    `Now: ${new Date().toLocaleString("en-GB", { hour12: false })} (${localZone()}). Window: ${hhmm(ctx.window.from)}-${hhmm(ctx.window.to)} local. Place: ${ctx.place.label}.`,
  ];
  if (ctx.at)
    lines.push(
      `The listener is looking at ${ctx.at.toLocaleString("en-GB", { hour12: false })} local: start from that time unless they ask otherwise.`,
    );
  if (f) {
    lines.push(
      `The user has the broadcast open in the detail drawer: id ${f.broadcast.id}, ${f.broadcast.station}, ${f.broadcast.khz} kHz, ${f.band.label}, ${hhmm(f.from)}-${hhmm(f.to)} local. Questions like "this station" refer to it: call get_broadcast with that id.`,
    );
  }
  return lines.join("\n");
};
