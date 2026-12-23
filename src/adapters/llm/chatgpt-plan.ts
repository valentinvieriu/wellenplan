// A ChatGPT plan (Plus, Pro, Business ...) instead of an API key. Only on the
// local `vp run dev` server: the dev server signs in to OpenAI, keeps the
// tokens in the git-ignored `.wellenplan/chatgpt/` and forwards the model calls
// (.vitepress/chatgpt/). The browser never sees a token. A static build has no
// server, so there the provider explains that it needs `vp run dev`.

import type { LlmProvider, LlmSession, LlmSignIn } from "../../ports/index.ts";
import { getJson, openAiModels } from "./listing.ts";

/** Path of the dev server's ChatGPT routes (.vitepress/config.ts). */
export const CHATGPT_PATH = "/__chatgpt";
/** The dev server answers only requests that carry this header. */
export const CHATGPT_HEADERS: Readonly<Record<string, string>> = { "x-wellenplan": "chatgpt" };

// Vite sets import.meta.env; Node (ingest reads the config) does not.
const devServer = (): boolean =>
  (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true &&
  globalThis.location?.protocol === "http:" &&
  /^(?:localhost|127\.0\.0\.1|\[::1\])$/u.test(globalThis.location.hostname);

const UNAVAILABLE =
  "A ChatGPT plan works only on the local dev server: run `vp run dev` and open the planner on localhost.";

const endpoint = (): string => `${globalThis.location?.origin ?? ""}${CHATGPT_PATH}`;

const call = async (path: string, method = "GET", signal?: AbortSignal): Promise<unknown> => {
  const response = await fetch(endpoint() + path, {
    method,
    headers: CHATGPT_HEADERS,
    ...(signal ? { signal } : {}),
  });
  const body = (await response.json().catch(() => ({}))) as {
    readonly error?: { readonly message?: string };
  };
  if (!response.ok) {
    throw new Error(
      body.error?.message || `The local ChatGPT service answered ${response.status}.`,
    );
  }
  return body;
};

const signIn: LlmSignIn = {
  label: "Continue with ChatGPT",
  unavailable: () => (devServer() ? undefined : UNAVAILABLE),
  baseURL: () => `${endpoint()}/v1`,
  async status(signal) {
    const s = (await call("/session", "GET", signal)) as {
      readonly connected?: boolean;
      readonly pending?: boolean;
      readonly email?: string;
      readonly error?: string;
    };
    const session: LlmSession = {
      connected: s.connected === true,
      pending: s.pending === true,
      ...(s.email ? { account: s.email } : {}),
      ...(s.error ? { error: s.error } : {}),
    };
    return session;
  },
  async start() {
    const { url } = (await call("/connect", "POST")) as { readonly url: string };
    return url;
  },
  async signOut() {
    await call("/disconnect", "POST");
  },
  manageURL: "https://chatgpt.com/settings/usage",
};

export function chatgptPlan(): LlmProvider {
  return {
    id: "chatgpt",
    label: "ChatGPT plan (local dev server)",
    needsKey: false,
    setupHint:
      "Uses your ChatGPT subscription instead of an API key. The dev server keeps the sign-in in .wellenplan/chatgpt/ (git-ignored) and the page never sees the token.",
    networkHint:
      "Could not reach the local ChatGPT service. It runs only with the dev server (vp run dev): restart it.",
    headers: () => ({ ...CHATGPT_HEADERS }),
    signIn,
    // The dev server keeps OpenAI's own order and names.
    models: async (s, signal) =>
      openAiModels(await getJson(`${s.baseURL}/models`, { ...CHATGPT_HEADERS }, signal)),
    async create(s) {
      if (!devServer()) throw new Error(UNAVAILABLE);
      const { createOpenAI } = await import("@ai-sdk/openai");
      // The SDK wants a key; the dev server adds the real bearer token.
      return createOpenAI({
        apiKey: "local-dev",
        baseURL: s.baseURL,
        headers: CHATGPT_HEADERS,
      }).responses(s.model);
    },
  };
}
