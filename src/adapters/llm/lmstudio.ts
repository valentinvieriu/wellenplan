// LM Studio's local server (OpenAI-compatible). The model list comes from its
// own REST API (0.4 and later: https://lmstudio.ai/docs/developer/rest/list),
// else from the OpenAI-compatible listing. Written from the documentation, not
// tried against a running LM Studio.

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

/** The body of `GET /api/v1/models`. */
export const lmstudioModels = (body: unknown): LlmModel[] =>
  rowsOf(body).flatMap((r) => {
    const id = text(r.key);
    if (id === "" || r.type !== "llm") return [];
    const label = text(r.display_name);
    const can = (r.capabilities ?? {}) as {
      trained_for_tool_use?: unknown;
      reasoning?: { allowed_options?: unknown };
    };
    const allowed = texts(can.reasoning?.allowed_options) ?? [];
    const offered = levels((l) => allowed.includes(l === "none" ? "off" : l));
    // LM Studio lets any model try tools; one that was not trained for them often fails.
    const note = [
      gigabytes(r.size_bytes),
      can.trained_for_tool_use === false ? "not trained to use tools" : "",
    ]
      .filter(Boolean)
      .join(", ");
    return [
      {
        id,
        ...(label && label !== id ? { label } : {}),
        ...(note ? { note } : {}),
        ...(can.trained_for_tool_use === true ? { tools: true } : {}),
        reasoning: offered.length > 0 ? offered : (false as const),
      },
    ];
  });

export function lmstudio(): LlmProvider {
  return {
    id: "lmstudio",
    label: "LM Studio (local)",
    needsKey: false,
    local: true,
    defaultBaseURL: "http://localhost:1234/v1",
    setupHint:
      'In LM Studio start the local server and switch on "Enable CORS". Use a model that can use tools.',
    networkHint:
      'Could not reach LM Studio. Start its local server and switch on "Enable CORS" in the server settings.',
    async models(s, signal) {
      const own = await getJson(`${serverRoot(s.baseURL)}/api/v1/models`, {}, signal)
        .then(lmstudioModels)
        .catch(() => []);
      if (own.length > 0) return own;
      return openAiModels(await getJson(`${s.baseURL}/models`, {}, signal)).toSorted(byId);
    },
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
