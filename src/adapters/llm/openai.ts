// OpenAI with the user's own key, straight from the browser.

import type { LlmProvider } from "../../ports/index.ts";

export function openai(): LlmProvider {
  return {
    id: "openai",
    label: "OpenAI",
    needsKey: true,
    defaultBaseURL: "https://api.openai.com/v1",
    async create(s) {
      const { createOpenAI } = await import("@ai-sdk/openai");
      return createOpenAI({ apiKey: s.apiKey ?? "", baseURL: s.baseURL })(s.model);
    },
  };
}
