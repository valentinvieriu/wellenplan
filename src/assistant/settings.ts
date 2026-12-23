// Assistant settings: which provider and model to talk to, and how much it
// reasons. Providers come from config.assistant.providers (src/adapters/llm/).
// Stored via the namespaced store under the key `ai`. The API key stays in
// memory unless the user ticks "Remember key on this device". The browser talks
// to the provider directly. The AI SDK is loaded lazily by the provider
// adapters, never at page load.

import type { LanguageModel } from "ai";
import config from "../../wellenplan.config.ts";
import { byId, getJson, openAiModels } from "../adapters/llm/listing.ts";
import { createStore } from "../app/storage.ts";
import type { AiSettingsLike, LlmModel, LlmProvider, ReasoningLevel } from "../ports/index.ts";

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

/** "default" leaves the choice to the model. */
export type Reasoning = "default" | ReasoningLevel;

export interface AiSettings {
  /** Provider id from config.assistant.providers; "" until the listener chose one. */
  readonly kind: string;
  readonly baseURL: string;
  readonly model: string;
  readonly reasoning: Reasoning;
  readonly apiKey: string;
  readonly rememberKey: boolean;
}

/** Nothing chosen: the assistant never picks a provider by itself. */
export const DEFAULT_SETTINGS: AiSettings = {
  kind: "",
  baseURL: "",
  model: "",
  reasoning: "default",
  apiKey: "",
  rememberKey: false,
};

/** Fresh settings for a provider. A key belongs to one provider, so it is not carried over. */
export const settingsFor = (p: Provider): AiSettings => ({
  ...DEFAULT_SETTINGS,
  kind: p.id,
  baseURL: p.defaultBaseURL ?? "",
});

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

/** The provider can be asked: it has an address and, if it needs one, a key. */
export const canConnect = (s: AiSettings): boolean => {
  const p = PROVIDERS.find((x) => x.id === s.kind);
  if (!p) return false;
  if (p.signIn) return true;
  return (
    normalizeBaseURL(s.baseURL) !== "" && (keyMode(p) !== "required" || s.apiKey.trim() !== "")
  );
};

/**
 * A model is configured when the provider, URL, model id and (if required) key
 * are present. A sign-in provider needs only the model; whether the account is
 * signed in shows when it is called.
 */
export const isConfigured = (s: AiSettings): boolean => canConnect(s) && s.model.trim() !== "";

const REASONING: readonly Reasoning[] = ["default", "none", "low", "medium", "high"];

export const parseSettings = (raw: unknown): AiSettings => {
  if (!raw || typeof raw !== "object") return DEFAULT_SETTINGS;
  const v = raw as Partial<AiSettings>;
  const provider = PROVIDERS.find((p) => p.id === v.kind);
  if (!provider) return DEFAULT_SETTINGS;
  const rememberKey = v.rememberKey === true;
  return {
    kind: provider.id,
    baseURL: normalizeBaseURL(String(v.baseURL ?? "")) || (provider.defaultBaseURL ?? ""),
    model: typeof v.model === "string" ? v.model : "",
    // Settings saved before there was a reasoning control have none.
    reasoning: REASONING.find((r) => r === v.reasoning) ?? "default",
    apiKey: rememberKey && typeof v.apiKey === "string" ? v.apiKey : "",
    rememberKey,
  };
};

export const loadSettings = (): AiSettings => parseSettings(store.get<unknown>(STORAGE_KEY));

export const saveSettings = (s: AiSettings): void => {
  store.set(STORAGE_KEY, { ...s, apiKey: s.rememberKey ? s.apiKey : "" });
};

// ---- Provider access -------------------------------------------------------

const connection = (s: AiSettings): AiSettingsLike => ({
  baseURL: baseOf(s),
  apiKey: s.apiKey.trim(),
  model: s.model.trim(),
});

const headersFor = (s: AiSettings): Record<string, string> => {
  const key = s.apiKey.trim();
  const p = providerOf(s.kind);
  if (p.headers) return p.headers(key);
  return key === "" ? {} : { authorization: `Bearer ${key}` };
};

export interface CatalogResult {
  readonly models: readonly LlmModel[];
  /** What went wrong, in plain words, and what to do next. */
  readonly error?: Problem;
}

/** Lists the provider's models: its own way, or the OpenAI-style `/models`. */
export const fetchCatalog = async (
  s: AiSettings,
  signal?: AbortSignal,
  timeoutMs = 8000,
): Promise<CatalogResult> => {
  const p = providerOf(s.kind);
  const unavailable = p.signIn?.unavailable();
  if (unavailable) return { models: [], error: { title: unavailable } };
  const c = connection(s);
  if (!c.baseURL) return { models: [], error: { title: "This is not a valid http(s) address." } };
  const timeout = AbortSignal.timeout(timeoutMs);
  const both = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    if (p.models) return { models: await p.models(c, both) };
    const query = p.modelsQuery ? `?${p.modelsQuery}` : "";
    const body = await getJson(`${c.baseURL}/models${query}`, headersFor(s), both);
    return { models: openAiModels(body).toSorted(byId) };
  } catch (error) {
    if (timeout.aborted) {
      return {
        models: [],
        error: { title: `${p.label} did not answer within ${timeoutMs / 1000} seconds.` },
      };
    }
    return { models: [], error: explainError(error, s) };
  }
};

/** Creates a LanguageModel for the settings. The adapter loads its SDK package on demand. */
export const createModel = (s: AiSettings): Promise<LanguageModel> =>
  providerOf(s.kind).create(connection(s));

/** The call option for the chosen reasoning level; nothing for the model's default. */
export const reasoningOption = (r: Reasoning): { reasoning?: ReasoningLevel } =>
  r === "default" ? {} : { reasoning: r };

/**
 * The reasoning choices to offer for a model; `false` when it has none. A
 * provider that says nothing gets every level except Off: not every model can
 * switch reasoning off, and some refuse the request.
 */
export const reasoningChoices = (m: LlmModel | undefined): readonly Reasoning[] | false => {
  if (m?.reasoning === false) return false;
  return ["default", ...(m?.reasoning ?? (["low", "medium", "high"] as const))];
};

export const REASONING_LABEL: Readonly<Record<Reasoning, string>> = {
  default: "Model's default",
  none: "Off",
  low: "Low",
  medium: "Medium",
  high: "High",
};

/** "gemma4:12b · reasoning off", for the line above the chat. `m`: the model, when its details are known. */
export const modelLine = (s: AiSettings, m?: LlmModel): string => {
  const name = m?.label ?? s.model;
  if (m?.reasoning === false) return name;
  const r = s.reasoning;
  return `${name} · ${r === "none" ? "reasoning off" : `${r} reasoning`}`;
};

// ---- Finding a local model on the first run ----------------------------------

export interface LocalFind {
  readonly provider: Provider;
  readonly models: readonly LlmModel[];
}

/** Local servers that answer and have a model the assistant can use. Silent when there is none. */
export const findLocal = async (signal?: AbortSignal): Promise<LocalFind[]> => {
  const found = await Promise.all(
    PROVIDERS.filter((p) => p.local).map(async (provider) => {
      const { models } = await fetchCatalog(settingsFor(provider), signal, 2000);
      return { provider, models };
    }),
  );
  return found.filter((f) => f.models.some((m) => m.tools !== false));
};

/**
 * Whether the page may look for local servers without asking. On a public site
 * the browser asks for permission to reach this computer, so there the listener
 * starts the search with a button.
 */
export const mayLookLocally = (): boolean =>
  /^(?:localhost|127\.0\.0\.1|\[::1\])$/u.test(globalThis.location?.hostname ?? "");

// ---- Errors ------------------------------------------------------------------

/** A problem in plain words: what happened, what to do next, and the technical text. */
export interface Problem {
  readonly title: string;
  readonly hint?: string;
  readonly detail?: string;
}

const problemOf = (lower: string, p: Provider): Omit<Problem, "detail"> => {
  if (/failed to fetch|networkerror|load failed|fetch failed|cannot connect/u.test(lower)) {
    return {
      title: `${p.label} could not be reached.`,
      hint:
        p.networkHint ??
        "Check the address and your connection. The server must also allow requests from other sites (CORS).",
    };
  }
  if (/\b40[13]\b|invalid.*key|unauthori[sz]ed|api key/u.test(lower)) {
    if (p.signIn) {
      return { title: "You are not signed in any more.", hint: "Sign in again in the settings." };
    }
    return keyMode(p) === "none"
      ? { title: `${p.label} refused the request.`, hint: p.setupHint }
      : {
          title: "The provider did not accept the API key.",
          hint: "Check the key in the settings.",
        };
  }
  if (/context (?:length|window)|too long|maximum context|too many tokens/u.test(lower)) {
    return {
      title: "The conversation is too long for this model.",
      hint: "Start a new chat, or choose a model with more room.",
    };
  }
  if (/\b429\b|rate limit|quota|usage limit|credit balance/u.test(lower)) {
    return {
      title: "The provider's limit is used up for now.",
      hint: "Wait a little and try again, or check your usage and credit with the provider.",
    };
  }
  if (/tool|function/u.test(lower) && /support/u.test(lower)) {
    return {
      title: "This model cannot use tools, and the assistant needs them.",
      hint: "Choose another model.",
    };
  }
  if (/reasoning|thinking|effort/u.test(lower)) {
    return {
      title: "The model did not accept the reasoning setting.",
      hint: "Set Reasoning to the model's default and try again.",
    };
  }
  if (/\b404\b|not found|does not exist/u.test(lower)) {
    return {
      title: "The provider does not know this model or address.",
      hint: "Choose another model, or check the address in the settings.",
    };
  }
  if (/\b5\d\d\b|overloaded|internal server error/u.test(lower)) {
    return { title: "The provider has a problem right now.", hint: "Try again in a minute." };
  }
  return { title: "Something went wrong.", hint: "Try again." };
};

/** Turns a thrown provider or network error into plain words. */
export const explainError = (thrown: unknown, s: AiSettings): Problem => {
  // After retries the SDK wraps the last error.
  const error = (thrown as { lastError?: unknown } | undefined)?.lastError ?? thrown;
  const detail = error instanceof Error ? error.message : String(error);
  const status = (error as { statusCode?: unknown } | undefined)?.statusCode;
  const seen = `${typeof status === "number" ? `${status} ` : ""}${detail}`.toLowerCase();
  return { ...problemOf(seen, providerOf(s.kind)), ...(detail ? { detail } : {}) };
};

// ---- Test --------------------------------------------------------------------

export interface TestResult {
  readonly ms: number;
  readonly error?: Problem;
}

/** A tiny generateText with the chosen model and reasoning, to check the whole path. */
export const testConnection = async (s: AiSettings, signal?: AbortSignal): Promise<TestResult> => {
  const t0 = Date.now();
  try {
    const [{ generateText }, model] = await Promise.all([import("ai"), createModel(s)]);
    await generateText({
      model,
      prompt: "Reply with one word: ready",
      // Room for a model that reasons first.
      maxOutputTokens: 4000,
      maxRetries: 0,
      ...reasoningOption(s.reasoning),
      ...(signal ? { abortSignal: signal } : {}),
    });
    return { ms: Date.now() - t0 };
  } catch (error) {
    return { ms: Date.now() - t0, error: explainError(error, s) };
  }
};
