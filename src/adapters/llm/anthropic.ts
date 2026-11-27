// Anthropic with the user's own key, straight from the browser (the
// direct-browser-access header opts in to CORS).

import type { LlmProvider } from "../../ports/index.ts";

export function anthropic(): LlmProvider {
  return {
    id: "anthropic",
    label: "Anthropic",
    needsKey: true,
    defaultBaseURL: "https://api.anthropic.com/v1",
    defaultModels: ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"],
    setupHint: "Your key is sent only to api.anthropic.com, with the direct-browser-access header.",
    modelsQuery: "limit=1000",
    headers: (key) => ({
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    }),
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
