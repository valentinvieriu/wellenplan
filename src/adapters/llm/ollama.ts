// Ollama on this machine, through its OpenAI-compatible endpoint. The model
// list comes from Ollama's own API, which says what each model can do.

import type { LlmModel, LlmProvider } from "../../ports/index.ts";
import {
  byId,
  getJson,
  gigabytes,
  levels,
  openAiModels,
  rowsOf,
  serverRoot,
  text,
  texts,
} from "./listing.ts";

/** The body of `GET /api/tags`, newest first as Ollama sorts it. Older versions send no `capabilities`. */
export const ollamaModels = (body: unknown): LlmModel[] =>
  rowsOf(body).flatMap((r) => {
    const id = text(r.model) || text(r.name);
    const can = texts(r.capabilities);
    // Embedding and speech models cannot chat.
    if (id === "" || (can?.length && !can.includes("completion"))) return [];
    // A cloud model is listed like a local one, but runs on another computer.
    const host = text(r.remote_host);
    const note = host
      ? `runs at ${host.replace(/^https?:\/\//u, "").replace(/:\d+$/u, "")}`
      : gigabytes(r.size);
    return [
      {
        id,
        ...(note ? { note } : {}),
        ...(can?.length
          ? {
              tools: can.includes("tools"),
              reasoning: can.includes("thinking") ? levels(() => true) : (false as const),
            }
          : {}),
      },
    ];
  });

export function ollama(): LlmProvider {
  return {
    id: "ollama",
    label: "Ollama (local)",
    needsKey: false,
    local: true,
    defaultBaseURL: "http://localhost:11434/v1",
    setupHint:
      "Ollama must allow this page: run it with OLLAMA_ORIGINS=* (or this site's origin). Larger models answer better but need more memory.",
    networkHint:
      "Is Ollama running? It must also allow this page: start it with OLLAMA_ORIGINS=* ollama serve (or with this site's origin instead of the star).",
    async models(s, signal) {
      try {
        return ollamaModels(await getJson(`${serverRoot(s.baseURL)}/api/tags`, {}, signal));
      } catch (error) {
        // A proxy may pass on only the OpenAI-compatible part.
        if (!(error instanceof Error && error.message.startsWith("HTTP "))) throw error;
        return openAiModels(await getJson(`${s.baseURL}/models`, {}, signal)).toSorted(byId);
      }
    },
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
