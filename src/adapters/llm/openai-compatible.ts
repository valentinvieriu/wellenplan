// Any OpenAI-compatible server (llama.cpp, vLLM, a proxy ...). Key optional.

import type { LlmProvider } from "../../ports/index.ts";

export function openaiCompatible(): LlmProvider {
  return {
    id: "custom",
    label: "Custom OpenAI-compatible",
    needsKey: false,
    keyOptional: true,
    defaultBaseURL: "http://localhost:8080/v1",
    async create(s) {
      const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
      return createOpenAICompatible({
        name: "custom",
        baseURL: s.baseURL,
        ...(s.apiKey ? { apiKey: s.apiKey } : {}),
        includeUsage: true,
      })(s.model);
    },
  };
}
