// Ollama on this machine, through its OpenAI-compatible endpoint.

import type { LlmProvider } from "../../ports/index.ts";

export function ollama(): LlmProvider {
  return {
    id: "ollama",
    label: "Ollama (local)",
    needsKey: false,
    defaultBaseURL: "http://localhost:11434/v1",
    setupHint:
      "Ollama must allow this page: run it with OLLAMA_ORIGINS=* (or this site's origin). Choose a model that supports tool calling.",
    networkHint:
      "Could not reach Ollama. Is it running? The browser also needs permission: start it with OLLAMA_ORIGINS=* (or this site's origin), e.g. `OLLAMA_ORIGINS=* ollama serve`.",
    async create(s) {
      const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
      return createOpenAICompatible({
        name: "ollama",
        baseURL: s.baseURL,
        ...(s.apiKey ? { apiKey: s.apiKey } : {}),
        includeUsage: true,
      })(s.model);
    },
  };
}
