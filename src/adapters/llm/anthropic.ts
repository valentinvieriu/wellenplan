// Anthropic with the user's own key, straight from the browser (the
// direct-browser-access header opts in to CORS).

import type { LlmModel, LlmProvider } from "../../ports/index.ts";
import { getJson, levels, rowsOf, text } from "./listing.ts";

const HEADERS = {
  "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true",
};

type Supported = { readonly supported?: unknown } | null | undefined;

/**
 * The body of `GET /v1/models`, newest first. "Off" is never offered: the
 * current Opus and Sonnet refuse a request that turns thinking off, so the
 * effort levels are the control.
 */
export const anthropicModels = (body: unknown): LlmModel[] =>
  rowsOf(body)
    .filter((r) => text(r.id) !== "")
    .toSorted((a, b) => text(b.created_at).localeCompare(text(a.created_at)))
    .map((r) => {
      const id = text(r.id);
      const label = text(r.display_name);
      const caps = r.capabilities as { effort?: Record<string, Supported> & Supported } | null;
      const effort = caps?.effort;
      const offered = levels((l) => l !== "none" && effort?.[l]?.supported === true);
      return {
        id,
        ...(label && label !== id ? { label } : {}),
        tools: true,
        ...(effort ? { reasoning: offered.length > 0 ? offered : (false as const) } : {}),
      };
    });

export function anthropic(): LlmProvider {
  return {
    id: "anthropic",
    label: "Anthropic",
    needsKey: true,
    defaultBaseURL: "https://api.anthropic.com/v1",
    defaultModels: ["claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5"],
    setupHint: "Your key is sent only to api.anthropic.com, with the direct-browser-access header.",
    headers: (key) => ({ "x-api-key": key, ...HEADERS }),
    async models(s, signal) {
      const headers = { "x-api-key": s.apiKey ?? "", ...HEADERS };
      return anthropicModels(await getJson(`${s.baseURL}/models?limit=1000`, headers, signal));
    },
    async create(s) {
      const { createAnthropic } = await import("@ai-sdk/anthropic");
      return createAnthropic({
        apiKey: s.apiKey ?? "",
        baseURL: s.baseURL,
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(s.model);
    },
  };
}
