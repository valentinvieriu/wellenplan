// Model listings shared by the provider adapters. Runs in the browser.

import type { LlmModel, ReasoningLevel } from "../../ports/index.ts";

/** Fetches JSON; a refused request throws "HTTP <status>". */
export const getJson = async (
  url: string,
  headers: Record<string, string> = {},
  signal?: AbortSignal,
): Promise<unknown> => {
  const res = await fetch(url, { headers, ...(signal ? { signal } : {}) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

type Row = Record<string, unknown>;

/** The rows of a listing, wherever the server puts them (`data` or `models`). */
export const rowsOf = (body: unknown): Row[] => {
  const b = (body ?? {}) as { data?: unknown; models?: unknown };
  const rows = Array.isArray(b.data) ? b.data : Array.isArray(b.models) ? b.models : [];
  return rows.filter((r): r is Row => typeof r === "object" && r !== null);
};

export const text = (v: unknown): string => (typeof v === "string" ? v : "");
export const texts = (v: unknown): string[] | undefined =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : undefined;

const LEVELS: readonly ReasoningLevel[] = ["none", "low", "medium", "high"];
/** The levels for which `has` holds, in order. */
export const levels = (has: (level: ReasoningLevel) => boolean): ReasoningLevel[] =>
  LEVELS.filter(has);

/** 7651251181 → "7.7 GB". */
export const gigabytes = (bytes: unknown): string =>
  typeof bytes === "number" && bytes >= 5e7 ? `${(bytes / 1e9).toFixed(1)} GB` : "";

const NOT_CHAT =
  /embed|whisper|tts|dall-e|image|moderation|transcribe|realtime|audio|rerank|sora|davinci|babbage/iu;

/** The OpenAI-style `/models` body: ids (and a display name, if any), without the ones that cannot chat. */
export const openAiModels = (body: unknown): LlmModel[] =>
  rowsOf(body).flatMap((r) => {
    const id = text(r.id) || text(r.name);
    const label = text(r.display_name);
    if (id === "" || NOT_CHAT.test(id)) return [];
    return [{ id, ...(label && label !== id ? { label } : {}) }];
  });

export const byId = (a: LlmModel, b: LlmModel): number =>
  a.id.localeCompare(b.id, "en", { numeric: true });

/** The server's address without the OpenAI-compatible "/v1". */
export const serverRoot = (baseURL: string): string => baseURL.replace(/\/v1\/?$/u, "");
