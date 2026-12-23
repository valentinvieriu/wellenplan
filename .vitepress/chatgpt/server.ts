// The dev server's /__chatgpt routes (Node only, `vp run dev`, never in the
// build). The browser adapter (src/adapters/llm/chatgpt-plan.ts) calls them:
// GET /session, POST /connect, POST /disconnect, and an OpenAI-style
// GET /v1/models and POST /v1/responses that this server forwards to OpenAI
// with the plan's token. The page never sees a token.

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import {
  authorizationURL,
  CHATGPT_RESOURCE,
  ChatGPTError,
  type Credentials,
  exchangeCode,
  hasCredentials,
  type JsonObject,
  localHostId,
  randomSecret,
  record,
  registrationOf,
  refresh,
  revoke,
  string,
} from "./oauth.ts";
import { createChatGPTStore, issuedClientId } from "./store.ts";

const CALLBACK = "/auth/callback",
  SIGN_IN_TIMEOUT_MS = 300_000,
  UPSTREAM_TIMEOUT_MS = 180_000,
  MAX_REQUEST_BYTES = 8 * 1024 * 1024,
  REFRESH_LEEWAY_MS = 60_000,
  LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]),
  REMOVED_FIELDS = new Set([
    "background",
    "conversation",
    "max_output_tokens",
    "max_tool_calls",
    "metadata",
    "moderation",
    "multi_agent",
    "prompt",
    "prompt_cache_retention",
    "safety_identifier",
    "temperature",
    "top_logprobs",
    "top_p",
    "truncation",
    "user",
    "previous_response_id",
  ]);

const localOrigin = (request: IncomingMessage): string | undefined => {
  const host = request.headers.host ?? "";
  if (
    !LOOPBACK.has(request.socket.remoteAddress ?? "") ||
    !LOOPBACK.has(request.socket.localAddress ?? "") ||
    !/^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/u.test(host)
  ) {
    return undefined;
  }
  return `http://${host}`;
};

const json = (response: ServerResponse, status: number, body: unknown): void => {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
};

const requestBody = async (request: IncomingMessage): Promise<JsonObject> => {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    if (!Buffer.isBuffer(chunk)) {
      throw new ChatGPTError(400, "Invalid model request.");
    }
    size += chunk.length;
    if (size > MAX_REQUEST_BYTES) {
      request.resume();
      throw new ChatGPTError(413, "The model request is too large.");
    }
    chunks.push(chunk);
  }
  let body: unknown;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ChatGPTError(400, "Invalid JSON model request.");
  }
  if (!record(body) || !Array.isArray(body.input) || !string(body.model)) {
    throw new ChatGPTError(400, "Invalid Responses API request.");
  }
  return body;
};

export const chatGPTRequest = (body: JsonObject): JsonObject => {
  const input = Array.isArray(body.input) ? ([...body.input] as unknown[]) : [];
  let tools = Array.isArray(body.tools) ? body.tools.filter(record) : [];
  if (tools.some((tool) => tool.type !== "function")) {
    throw new ChatGPTError(400, "The ChatGPT plan provider supports function tools only.");
  }
  const fields = Object.fromEntries(
    Object.entries(body).filter(([key]) => !REMOVED_FIELDS.has(key)),
  );
  const messages = input.map((item) =>
    record(item) && item.role === "system" ? { ...item, role: "developer" } : item,
  );
  const choice = body.tool_choice;
  if (record(choice) && choice.type === "function") {
    // Plan requests need namespaced tools, and a named tool choice has no namespace field.
    tools = tools.filter((tool) => tool.name === choice.name);
    if (tools.length === 0) {
      throw new ChatGPTError(400, "The requested ChatGPT plan function is not available.");
    }
    fields.tool_choice = "required";
  }
  if (tools.length > 0) {
    // Keep the function names unchanged so the AI SDK can dispatch them to the assistant.
    fields.tools = [
      { type: "namespace", name: "wellenplan", description: "Wellenplan assistant tools.", tools },
    ];
  }
  return { ...fields, input: messages, store: false, stream: true };
};

const openAI = async (
  path: "/models" | "/responses",
  token: string,
  signal: AbortSignal,
  body?: JsonObject,
) =>
  fetch(CHATGPT_RESOURCE + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal,
    redirect: "error",
  });

const upstreamError = (value: unknown, status: number): ChatGPTError => {
  const outer = record(value) ? value : {};
  const error = record(outer.error) ? outer.error : outer;
  const code = string(error.code);
  if (code === "subscription_sharing_usage_limit_exceeded") {
    return new ChatGPTError(
      429,
      'Your ChatGPT plan limit was reached. Check "Manage usage" in the assistant settings.',
      code,
    );
  }
  return new ChatGPTError(
    status,
    string(error.message) || string(outer.detail) || "The ChatGPT plan request failed.",
    code,
  );
};

const catalog = (value: unknown): JsonObject => {
  if (!record(value) || !Array.isArray(value.models)) {
    throw new ChatGPTError(502, "OpenAI returned an invalid ChatGPT model list.");
  }
  return {
    data: value.models
      .filter(record)
      .filter((model) => model.visibility === "list" && string(model.slug))
      .map((model) => ({ id: string(model.slug), display_name: string(model.display_name) })),
  };
};

// The assistant streams (src/assistant/agent.ts): OpenAI's events go to the browser
// as they come, unchanged, so the SDK reads the thinking and the tool calls as they arrive.
export const relayStream = async (result: Response, response: ServerResponse): Promise<void> => {
  if (!result.body) {
    throw new ChatGPTError(502, "OpenAI returned an empty response stream.");
  }
  response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" });
  for await (const chunk of result.body) {
    if (response.destroyed) {
      return;
    }
    response.write(chunk);
  }
  response.end();
};

// A call that does not stream ("Test connection" in the settings, `generateText`):
// return the completed response object it expects, after consuming OpenAI's
// required server-sent event stream.
export const completedResponse = async (result: Response): Promise<JsonObject> => {
  if (!result.body) {
    throw new ChatGPTError(502, "OpenAI returned an empty response stream.");
  }
  const stream = result.body.pipeThrough(new TextDecoderStream());
  let pending = "";
  let data: string[] = [];
  for await (const chunk of stream) {
    const lines = (pending + chunk).split(/\r?\n/u);
    pending = lines.pop() ?? "";
    for (const line of lines) {
      if (line.startsWith("data:")) {
        data.push(line.slice(5).trimStart());
      }
      if (line !== "" || data.length === 0) {
        continue;
      }
      const value = data.join("\n");
      data = [];
      if (value === "[DONE]") {
        throw new ChatGPTError(502, "The ChatGPT stream ended before the response completed.");
      }
      const event: unknown = JSON.parse(value);
      if (!record(event)) {
        continue;
      }
      if (event.type === "response.completed" && record(event.response)) {
        return event.response;
      }
      if (event.type === "response.failed" || event.type === "error") {
        throw upstreamError(event.response ?? event, 502);
      }
      if (event.type === "response.incomplete") {
        throw new ChatGPTError(502, "ChatGPT stopped before completing the response.");
      }
    }
  }
  throw new ChatGPTError(502, "The ChatGPT stream ended before the response completed.");
};

interface SignIn {
  readonly close: () => void;
}

const callbackPage = (response: ServerResponse, success: boolean): void => {
  response.writeHead(success ? 200 : 400, {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
    "Referrer-Policy": "no-referrer",
  });
  response.end(
    success
      ? "ChatGPT plan connected. Close this tab and return to Wellenplan."
      : "ChatGPT sign-in did not finish. Return to Wellenplan for details.",
  );
};

export const chatGPTHandler = (
  directory: string,
  hostId: () => Promise<string> = localHostId,
): ((request: IncomingMessage, response: ServerResponse) => void) => {
  const store = createChatGPTStore(directory);
  let signIn: SignIn | undefined;
  let signInError = "";
  let rotating: Promise<Credentials> | undefined;
  let signingOut = false;

  const startSignIn = async (): Promise<string> => {
    const saved = store.read();
    if (signIn || signingOut || hasCredentials(saved)) {
      throw new ChatGPTError(409, "A ChatGPT connection or sign-in is already active.");
    }
    const state = randomSecret();
    const verifier = randomSecret();
    const nonce = randomSecret();
    let redirect = "";
    let processing = false;
    const listener = createServer((request, response) => {
      if (!request.url?.startsWith(`${CALLBACK}?`)) {
        callbackPage(response, false);
        return;
      }
      const url = new URL(request.url ?? "/", "http://127.0.0.1");
      if (
        request.method !== "GET" ||
        url.pathname !== CALLBACK ||
        request.headers.host !== new URL(redirect).host ||
        url.searchParams.get("state") !== state ||
        signIn !== attempt ||
        processing
      ) {
        callbackPage(response, false);
        return;
      }
      processing = true;
      void finish(url, response);
    });
    const attempt: SignIn = {
      close: () => {
        clearTimeout(timer);
        listener.close();
        if (signIn === attempt) {
          signIn = undefined;
        }
      },
    };
    const timer = setTimeout(() => {
      signInError = "ChatGPT sign-in timed out. Try again.";
      attempt.close();
    }, SIGN_IN_TIMEOUT_MS);
    timer.unref();
    const finish = async (url: URL, response: ServerResponse): Promise<void> => {
      try {
        const code = url.searchParams.get("code") ?? "";
        const clientId = url.searchParams.get("client_id") ?? saved?.clientId;
        if (saved && clientId !== saved.clientId) {
          throw new ChatGPTError(401, "OpenAI returned a different ChatGPT registration.");
        }
        // OpenAI registered the app on the first sign-in: keep its ID at once, in
        // its own transaction, so a sign-in that fails after this (a declined
        // consent, the token exchange, the identity check) does not lose it and
        // the next sign-in reuses it instead of registering another app.
        if (!saved && issuedClientId(clientId)) {
          await store.update((current, save) => {
            if (signIn !== attempt || current !== undefined) {
              throw new ChatGPTError(409, "The saved ChatGPT connection changed. Try again.");
            }
            save({ clientId });
          });
        }
        if (!code || !issuedClientId(clientId)) {
          throw new ChatGPTError(401, "ChatGPT sign-in was declined or did not finish.");
        }
        const connected = await store.update(async (current, save) => {
          if (signIn !== attempt || hasCredentials(current) || current?.clientId !== clientId) {
            throw new ChatGPTError(409, "The saved ChatGPT connection changed. Try again.");
          }
          const next = await exchangeCode(clientId, code, redirect, nonce, verifier, saved);
          if (signIn !== attempt) {
            if (hasCredentials(next)) {
              await revoke(next).catch(() => {});
            }
            return false;
          }
          save(next);
          return hasCredentials(next);
        });
        if (!connected && signIn === attempt) {
          signInError = "ChatGPT plan access was not granted. Sign in and approve plan usage.";
        }
        callbackPage(response, connected);
      } catch (error) {
        if (signIn === attempt) {
          signInError =
            error instanceof ChatGPTError ? error.message : "Could not finish ChatGPT sign-in.";
        }
        callbackPage(response, false);
      } finally {
        attempt.close();
      }
    };
    signIn = attempt;
    signInError = "";
    try {
      const localId = await hostId();
      if (signIn !== attempt) {
        throw new ChatGPTError(409, "ChatGPT sign-in was cancelled.");
      }
      await new Promise<void>((resolve, reject) => {
        listener.once("error", reject);
        listener.listen(0, "127.0.0.1", resolve);
      });
      listener.unref();
      const address = listener.address();
      if (signIn !== attempt || address === null || typeof address === "string") {
        throw new ChatGPTError(502, "Could not open the ChatGPT callback listener.");
      }
      redirect = `http://127.0.0.1:${address.port}${CALLBACK}`;
      return authorizationURL(redirect, localId, state, nonce, verifier, saved);
    } catch (error) {
      attempt.close();
      throw error;
    }
  };

  const connected = (value: ReturnType<typeof store.read>): Credentials => {
    if (!hasCredentials(value) || signingOut) {
      throw new ChatGPTError(401, "Sign in with ChatGPT in the assistant settings.");
    }
    return value;
  };

  const needsRefresh = (current: Credentials): boolean => {
    const now = Date.now();
    return (
      current.expiresAt <= now + REFRESH_LEEWAY_MS &&
      (now >= current.earliestRefreshAt || current.expiresAt <= now)
    );
  };

  const access = async (): Promise<Credentials> => {
    const current = connected(store.read());
    if (!needsRefresh(current)) {
      return current;
    }
    rotating ??= store
      .update(async (saved, save) => {
        const latest = connected(saved);
        if (!needsRefresh(latest)) {
          return latest;
        }
        try {
          const next = await refresh(latest);
          save(next);
          return next;
        } catch (error) {
          if (!(error instanceof ChatGPTError) || error.status !== 401) {
            throw error;
          }
          save({
            ...registrationOf(latest),
            ...(error.code === "plan_scope_missing" ? { needsConsent: true } : {}),
          });
          return error;
        }
      })
      .then((result) => {
        if (result instanceof ChatGPTError) {
          signInError = result.message;
          throw result;
        }
        return result;
      })
      .finally(() => {
        rotating = undefined;
      });
    return rotating;
  };

  // Sign-out keeps the registration (client id, account) so the next sign-in
  // skips naming the app again.
  const endSignIn = async (): Promise<void> => {
    if (signingOut) {
      throw new ChatGPTError(409, "ChatGPT sign-out is already in progress.");
    }
    signIn?.close();
    signInError = "";
    signingOut = true;
    try {
      await rotating?.catch(() => {});
      const failure = await store.update(async (profile, save) => {
        let revocationError: ChatGPTError | undefined;
        if (hasCredentials(profile)) {
          try {
            await revoke(profile);
          } catch {
            revocationError = new ChatGPTError(
              502,
              "Signed out locally. OpenAI could not confirm revocation. You can disconnect Wellenplan in ChatGPT settings.",
            );
          }
        }
        save(profile ? registrationOf(profile) : undefined);
        return revocationError;
      });
      if (failure) {
        throw failure;
      }
    } finally {
      signingOut = false;
    }
  };

  const handle = async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    const origin = localOrigin(request);
    if (
      !origin ||
      request.headers["x-wellenplan"] !== "chatgpt" ||
      (request.headers.origin !== undefined && request.headers.origin !== origin) ||
      (request.headers["sec-fetch-site"] !== undefined &&
        request.headers["sec-fetch-site"] !== "same-origin")
    ) {
      throw new ChatGPTError(
        403,
        "Open the assistant settings on the local Wellenplan dev server.",
      );
    }
    const route = `${request.method ?? ""} ${request.url}`;
    switch (route) {
      case "GET /session": {
        const profile = store.read();
        json(response, 200, {
          connected: hasCredentials(profile) && !signingOut,
          pending: signIn !== undefined,
          email: profile?.email,
          error: signInError,
        });
        return;
      }
      case "POST /connect": {
        json(response, 200, { url: await startSignIn() });
        return;
      }
      case "POST /disconnect": {
        await endSignIn();
        json(response, 200, {});
        return;
      }
      case "GET /v1/models":
      case "POST /v1/responses": {
        break;
      }
      default: {
        throw new ChatGPTError(404, "Unknown ChatGPT plan endpoint.");
      }
    }
    const controller = new AbortController();
    response.once("close", () => {
      controller.abort();
    });
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)]);
    const { accessToken } = await access();
    const asked = route === "POST /v1/responses" ? await requestBody(request) : undefined;
    const body = asked === undefined ? undefined : chatGPTRequest(asked);
    const result = await openAI(body ? "/responses" : "/models", accessToken, signal, body);
    const id = result.headers.get("x-request-id");
    if (id) {
      response.setHeader("x-request-id", id);
    }
    if (!result.ok) {
      if (result.status === 401) {
        await store.update((current, save) => {
          if (hasCredentials(current) && current.accessToken === accessToken) {
            save(registrationOf(current));
            signInError = "ChatGPT declined this connection. Sign in again.";
          }
        });
      }
      throw upstreamError(await result.json().catch(() => {}), result.status);
    }
    if (body && asked?.stream === true) {
      await relayStream(result, response);
      return;
    }
    json(response, 200, body ? await completedResponse(result) : catalog(await result.json()));
  };

  return (request, response) => {
    void handle(request, response).catch((error: unknown) => {
      if (response.destroyed) {
        return;
      }
      // A stream that broke after it started cannot become a JSON error: end it,
      // And the SDK reports a stream that ended early.
      if (response.headersSent) {
        response.end();
        return;
      }
      const failure =
        error instanceof ChatGPTError
          ? error
          : new ChatGPTError(502, "Could not complete the local ChatGPT plan request.");
      json(response, failure.status, { error: { message: failure.message, code: failure.code } });
    });
  };
};
