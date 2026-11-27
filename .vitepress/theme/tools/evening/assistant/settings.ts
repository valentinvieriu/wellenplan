// Assistant settings: which provider/model to talk to. Stored in localStorage
// (key `eibi-explorer:ai`). The API key stays in memory unless the user ticks
// "Remember key on this device". The browser talks to the provider directly.
// The AI SDK is loaded lazily (dynamic imports), never at page load.

import type { LanguageModel } from "ai";

export const STORAGE_KEY = "eibi-explorer:ai";

export type ProviderKind = "ollama" | "lmstudio" | "openai" | "anthropic" | "custom";

export interface ProviderTemplate {
  readonly kind: ProviderKind;
  readonly name: string;
  readonly baseURL: string;
  readonly local: boolean;
  readonly key: "none" | "optional" | "required";
  readonly defaultModel?: string;
  readonly suggested?: readonly string[];
}

export const TEMPLATES: Readonly<Record<ProviderKind, ProviderTemplate>> = {
  ollama: {
    kind: "ollama",
    name: "Ollama (local)",
    baseURL: "http://localhost:11434/v1",
    local: true,
    key: "none",
  },
  lmstudio: {
    kind: "lmstudio",
    name: "LM Studio (local)",
    baseURL: "http://localhost:1234/v1",
    local: true,
    key: "none",
  },
  openai: {
    kind: "openai",
    name: "OpenAI",
    baseURL: "https://api.openai.com/v1",
    local: false,
    key: "required",
  },
  anthropic: {
    kind: "anthropic",
    name: "Anthropic",
    baseURL: "https://api.anthropic.com/v1",
    local: false,
    key: "required",
    defaultModel: "claude-sonnet-5-5",
    suggested: ["claude-sonnet-5-5", "claude-opus-5-5", "claude-haiku-5-5"],
  },
  custom: {
    kind: "custom",
    name: "Custom OpenAI-compatible",
    baseURL: "http://localhost:8080/v1",
    local: false,
    key: "optional",
  },
};

export const KINDS = Object.keys(TEMPLATES) as ProviderKind[];

export interface AiSettings {
  readonly kind: ProviderKind;
  readonly baseURL: string;
  readonly model: string;
  readonly apiKey: string;
  readonly rememberKey: boolean;
}

export const DEFAULT_SETTINGS: AiSettings = {
  kind: "ollama",
  baseURL: TEMPLATES.ollama.baseURL,
  model: "",
  apiKey: "",
  rememberKey: false,
};

export const normalizeBaseURL = (input: string): string => {
  try {
    const url = new URL(input.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.search = "";
    url.hash = "";
    return url.href.replace(/\/+$/u, "");
  } catch {
    return "";
  }
};

/** A model is configured when the provider, URL, model id and (if required) key are present. */
export const isConfigured = (s: AiSettings): boolean =>
  s.model.trim() !== "" &&
  normalizeBaseURL(s.baseURL) !== "" &&
  (TEMPLATES[s.kind].key !== "required" || s.apiKey.trim() !== "");

export const parseSettings = (raw: string | null): AiSettings => {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const v = JSON.parse(raw) as Partial<AiSettings> | null;
    if (!v || typeof v !== "object") return DEFAULT_SETTINGS;
    const kind = KINDS.find((k) => k === v.kind) ?? DEFAULT_SETTINGS.kind;
    const rememberKey = v.rememberKey === true;
    return {
      kind,
      baseURL: normalizeBaseURL(String(v.baseURL ?? "")) || TEMPLATES[kind].baseURL,
      model: typeof v.model === "string" ? v.model : "",
      apiKey: rememberKey && typeof v.apiKey === "string" ? v.apiKey : "",
      rememberKey,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
};

export const serializeSettings = (s: AiSettings): string =>
  JSON.stringify({ ...s, apiKey: s.rememberKey ? s.apiKey : "" });

/** Settings from localStorage; a key held in memory by `keep` wins. */
export const loadSettings = (keep?: AiSettings): AiSettings => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked */
  }
  const loaded = parseSettings(raw);
  return keep && !loaded.apiKey && keep.kind === loaded.kind
    ? { ...loaded, apiKey: keep.apiKey }
    : loaded;
};

export const saveSettings = (s: AiSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEY, serializeSettings(s));
  } catch {
    /* storage blocked: settings live for this page only */
  }
};

// ---- Provider access -------------------------------------------------------

export const headersFor = (s: AiSettings): Record<string, string> => {
  const key = s.apiKey.trim();
  if (s.kind === "anthropic") {
    return {
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    };
  }
  return key === "" ? {} : { authorization: `Bearer ${key}` };
};

export interface CatalogResult {
  readonly ok: boolean;
  readonly models: readonly string[];
  readonly error?: string;
}

const NOT_TEXT = /embed|whisper|tts|dall-e|image|moderation|transcribe|realtime|audio|rerank/iu;

/** Lists models from the provider's /models endpoint. */
export const fetchCatalog = async (s: AiSettings, signal?: AbortSignal): Promise<CatalogResult> => {
  const base = normalizeBaseURL(s.baseURL);
  if (!base) return { ok: false, models: [], error: "Not a valid http(s) URL." };
  const url = `${base}/models${s.kind === "anthropic" ? "?limit=1000" : ""}`;
  try {
    const timeout = AbortSignal.timeout(8000);
    const res = await fetch(url, {
      headers: headersFor(s),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    if (!res.ok) {
      return {
        ok: false,
        models: [],
        error:
          res.status === 401 || res.status === 403 ? "The key was rejected." : `HTTP ${res.status}`,
      };
    }
    const body = (await res.json()) as { data?: { id?: unknown }[]; models?: { name?: unknown }[] };
    const rows = body.data ?? body.models ?? [];
    const ids = rows
      .map((r) => ("id" in r ? r.id : "name" in r ? r.name : undefined))
      .filter((x): x is string => typeof x === "string" && !NOT_TEXT.test(x))
      .toSorted();
    return { ok: true, models: ids };
  } catch (error) {
    return { ok: false, models: [], error: error instanceof Error ? error.message : String(error) };
  }
};

/** Creates a LanguageModel for the settings. Loads the provider package on demand. */
export const createModel = async (s: AiSettings): Promise<LanguageModel> => {
  const baseURL = normalizeBaseURL(s.baseURL);
  const apiKey = s.apiKey.trim();
  const model = s.model.trim();
  if (s.kind === "anthropic") {
    const { createAnthropic } = await import("@ai-sdk/anthropic");
    return createAnthropic({
      apiKey,
      baseURL,
      headers: { "anthropic-dangerous-direct-browser-access": "true" },
    })(model);
  }
  if (s.kind === "openai") {
    const { createOpenAI } = await import("@ai-sdk/openai");
    return createOpenAI({ apiKey, baseURL })(model);
  }
  const { createOpenAICompatible } = await import("@ai-sdk/openai-compatible");
  return createOpenAICompatible({
    name: s.kind,
    baseURL,
    ...(apiKey === "" ? {} : { apiKey }),
    includeUsage: true,
  })(model);
};

/** Turns a thrown provider/network error into a plain message plus a hint. */
export const explainError = (
  error: unknown,
  s: AiSettings,
): { readonly message: string; readonly hint?: string } => {
  const message = error instanceof Error ? error.message : String(error);
  const lower = message.toLowerCase();
  const network = /failed to fetch|networkerror|load failed|fetch failed|cannot connect/u.test(
    lower,
  );
  const authFail = /401|403|invalid.*key|unauthori[sz]ed|api key/u.test(lower);
  if (network) {
    if (s.kind === "ollama") {
      return {
        message,
        hint: "Could not reach Ollama. Is it running? The browser also needs permission: start it with OLLAMA_ORIGINS=* (or this site's origin), e.g. `OLLAMA_ORIGINS=* ollama serve`.",
      };
    }
    if (s.kind === "lmstudio") {
      return {
        message,
        hint: 'Could not reach LM Studio. Start its local server and switch on "Enable CORS" in the server settings.',
      };
    }
    return {
      message,
      hint: "The browser could not reach the endpoint. Check the base URL, your connection, and that the server allows cross-origin requests (CORS).",
    };
  }
  if (authFail)
    return { message, hint: "The provider rejected the API key. Check it in the settings." };
  if (/404|not found/u.test(lower)) {
    return {
      message,
      hint: "The model or endpoint was not found. Check the model id and base URL.",
    };
  }
  if (/tool|function/u.test(lower) && /support/u.test(lower)) {
    return {
      message,
      hint: "This model does not seem to support tool calling. Pick another model.",
    };
  }
  return { message };
};

export interface TestResult {
  readonly ok: boolean;
  readonly ms: number;
  readonly reply?: string;
  readonly error?: string;
  readonly hint?: string;
}

/** A tiny generateText to check the whole path. */
export const testConnection = async (s: AiSettings, signal?: AbortSignal): Promise<TestResult> => {
  const t0 = Date.now();
  try {
    const [{ generateText }, model] = await Promise.all([import("ai"), createModel(s)]);
    const result = await generateText({
      model,
      prompt: "Reply with one word: ready",
      maxOutputTokens: 256,
      ...(signal ? { abortSignal: signal } : {}),
    });
    return { ok: true, ms: Date.now() - t0, reply: result.text.trim().slice(0, 80) };
  } catch (error) {
    const e = explainError(error, s);
    return {
      ok: false,
      ms: Date.now() - t0,
      error: e.message,
      ...(e.hint ? { hint: e.hint } : {}),
    };
  }
};
