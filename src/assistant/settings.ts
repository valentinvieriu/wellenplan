// Assistant settings: which provider/model to talk to. Providers come from
// config.assistant.providers (src/adapters/llm/). Stored via the namespaced
// store under the key `ai`. The API key stays in memory unless the user ticks
// "Remember key on this device". The browser talks to the provider directly.
// The AI SDK is loaded lazily by the provider adapters, never at page load.

import type { LanguageModel } from "ai";
import config from "../../wellenplan.config.ts";
import { createStore } from "../app/storage.ts";
import type { LlmProvider } from "../ports/index.ts";

export type Provider = LlmProvider;

export const PROVIDERS: readonly Provider[] = config.assistant.providers;

const store = createStore(config.storagePrefix);
const STORAGE_KEY = "ai";

/** The configured provider with this id (falls back to the first one). */
export const providerOf = (kind: string): Provider => {
  const p = PROVIDERS.find((x) => x.id === kind) ?? PROVIDERS[0];
  if (!p) throw new Error("No LLM providers configured (config.assistant.providers).");
  return p;
};

export type KeyMode = "none" | "optional" | "required";
export const keyMode = (p: Provider): KeyMode =>
  p.needsKey ? "required" : p.keyOptional ? "optional" : "none";

export interface AiSettings {
  /** Provider id from config.assistant.providers. */
  readonly kind: string;
  readonly baseURL: string;
  readonly model: string;
  readonly apiKey: string;
  readonly rememberKey: boolean;
}

const firstProvider = PROVIDERS[0];

export const DEFAULT_SETTINGS: AiSettings = {
  kind: firstProvider?.id ?? "",
  baseURL: firstProvider?.defaultBaseURL ?? "",
  model: firstProvider?.defaultModels?.[0] ?? "",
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

/** The base URL in use: the provider's own when it signs in, else the field's. */
export const baseOf = (s: AiSettings): string => {
  const signIn = providerOf(s.kind).signIn;
  return signIn ? signIn.baseURL() : normalizeBaseURL(s.baseURL);
};

/**
 * A model is configured when the provider, URL, model id and (if required) key
 * are present. A sign-in provider needs only the model; whether the account is
 * signed in shows when it is called.
 */
export const isConfigured = (s: AiSettings): boolean =>
  PROVIDERS.length > 0 &&
  s.model.trim() !== "" &&
  (providerOf(s.kind).signIn !== undefined ||
    (normalizeBaseURL(s.baseURL) !== "" &&
      (keyMode(providerOf(s.kind)) !== "required" || s.apiKey.trim() !== "")));

export const parseSettings = (raw: unknown): AiSettings => {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  const v = raw as Partial<AiSettings>;
  const provider = PROVIDERS.find((p) => p.id === v.kind) ?? PROVIDERS[0];
  if (!provider) return DEFAULT_SETTINGS;
  const rememberKey = v.rememberKey === true;
  return {
    kind: provider.id,
    baseURL: normalizeBaseURL(String(v.baseURL ?? "")) || (provider.defaultBaseURL ?? ""),
    model: typeof v.model === "string" ? v.model : "",
    apiKey: rememberKey && typeof v.apiKey === "string" ? v.apiKey : "",
    rememberKey,
  };
};

/** Settings from storage; a key held in memory by `keep` wins. */
export const loadSettings = (keep?: AiSettings): AiSettings => {
  const loaded = parseSettings(store.get<unknown>(STORAGE_KEY));
  return keep && !loaded.apiKey && keep.kind === loaded.kind
    ? { ...loaded, apiKey: keep.apiKey }
    : loaded;
};

export const saveSettings = (s: AiSettings): void => {
  store.set(STORAGE_KEY, { ...s, apiKey: s.rememberKey ? s.apiKey : "" });
};

// ---- Provider access -------------------------------------------------------

export const headersFor = (s: AiSettings): Record<string, string> => {
  const key = s.apiKey.trim();
  const p = providerOf(s.kind);
  if (p.headers) return p.headers(key);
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
  const unavailable = providerOf(s.kind).signIn?.unavailable();
  if (unavailable) return { ok: false, models: [], error: unavailable };
  const base = baseOf(s);
  if (!base) return { ok: false, models: [], error: "Not a valid http(s) URL." };
  const url = `${base}/models${providerOf(s.kind).modelsQuery ? `?${providerOf(s.kind).modelsQuery}` : ""}`;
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
          res.status === 401 || res.status === 403
            ? providerOf(s.kind).signIn
              ? "Not signed in."
              : "The key was rejected."
            : `HTTP ${res.status}`,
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

/** Creates a LanguageModel for the settings. The adapter loads its SDK package on demand. */
export const createModel = (s: AiSettings): Promise<LanguageModel> =>
  providerOf(s.kind).create({
    baseURL: baseOf(s),
    apiKey: s.apiKey.trim(),
    model: s.model.trim(),
  });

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
    return {
      message,
      hint:
        providerOf(s.kind).networkHint ??
        "The browser could not reach the endpoint. Check the base URL, your connection, and that the server allows cross-origin requests (CORS).",
    };
  }
  if (authFail) {
    return {
      message,
      hint: providerOf(s.kind).signIn
        ? "The provider declined the sign-in. Sign in again in the settings."
        : "The provider rejected the API key. Check it in the settings.",
    };
  }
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
