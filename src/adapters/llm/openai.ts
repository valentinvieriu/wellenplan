// OpenAI with the user's own key, straight from the browser.

import type { LlmModel, LlmProvider } from "../../ports/index.ts";
import { byId, getJson, openAiModels, rowsOf, text } from "./listing.ts";

const CHAT = /^(?:gpt-|chatgpt-|o\d)/u;

/** The body of `GET /models`, which has ids only: chat models first, then newest first. */
export const openaiModels = (body: unknown): LlmModel[] => {
  const created = new Map(rowsOf(body).map((r) => [text(r.id), Number(r.created) || 0]));
  const rank = (m: LlmModel) => (CHAT.test(m.id) ? 0 : 1);
  const age = (m: LlmModel) => created.get(m.id) ?? 0;
  return openAiModels(body).toSorted((a, b) => rank(a) - rank(b) || age(b) - age(a) || byId(a, b));
};

export function openai(): LlmProvider {
  return {
    id: "openai",
    label: "OpenAI",
    needsKey: true,
    defaultBaseURL: "https://api.openai.com/v1",
    async models(s, signal) {
      const headers = { authorization: `Bearer ${s.apiKey ?? ""}` };
      return openaiModels(await getJson(`${s.baseURL}/models`, headers, signal));
    },
    async create(s) {
      const { createOpenAI } = await import("@ai-sdk/openai");
      return createOpenAI({ apiKey: s.apiKey ?? "", baseURL: s.baseURL })(s.model);
    },
  };
}
