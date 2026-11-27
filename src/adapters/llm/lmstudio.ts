// LM Studio's local server (OpenAI-compatible).

import type { LlmProvider } from "../../ports/index.ts";

export function lmstudio(): LlmProvider {
  return {
    id: "lmstudio",
    label: "LM Studio (local)",
    needsKey: false,
    defaultBaseURL: "http://localhost:1234/v1",
    setupHint:
      'In LM Studio start the local server and switch on "Enable CORS". Use a tool-capable model.',
    networkHint:
      'Could not reach LM Studio. Start its local server and switch on "Enable CORS" in the server settings.',
    async create(s) {
      const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
      return createOpenAICompatible({
        name: "lmstudio",
        baseURL: s.baseURL,
        ...(s.apiKey ? { apiKey: s.apiKey } : {}),
        includeUsage: true,
      })(s.model);
    },
  };
}
