import { generateKeyPairSync, sign } from "node:crypto";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { PLAN_SCOPE, hasCredentials, record } from "./oauth.ts";
import { chatGPTHandler, chatGPTRequest, completedResponse, relayStream } from "./server.ts";
import { createChatGPTStore } from "./store.ts";

const CLIENT = "oaiapp_test_registration";
const headers = { "x-wellenplan": "chatgpt" };
const localFetch = globalThis.fetch;
const cleanup: (() => void)[] = [];

afterEach(() => {
  vi.restoreAllMocks();
  for (const done of cleanup.splice(0)) done();
});

const listen = async (server: ReturnType<typeof createServer>): Promise<number> => {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  cleanup.push(() => server.close());
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("no port");
  return address.port;
};

const serve = async (directory: string) => {
  const port = await listen(
    createServer(chatGPTHandler(directory, () => Promise.resolve("urn:uuid:fake-host"))),
  );
  return (path: string, method = "GET") =>
    localFetch(`http://127.0.0.1:${port}${path}`, { method, headers });
};

describe("chatGPTRequest", () => {
  it("sends stateless, streamed requests and namespaces the tools", () => {
    const tool = { type: "function", name: "get_candidates", parameters: { type: "object" } };
    expect(
      chatGPTRequest({
        model: "gpt-test",
        input: [
          { type: "message", role: "system", content: "Plan the evening." },
          { type: "function_call_output", call_id: "call_1", output: "{}" },
        ],
        tools: [tool],
        tool_choice: "auto",
        store: true,
        stream: false,
        max_output_tokens: 512,
        previous_response_id: "resp_1",
      }),
    ).toEqual({
      model: "gpt-test",
      input: [
        { type: "message", role: "developer", content: "Plan the evening." },
        { type: "function_call_output", call_id: "call_1", output: "{}" },
      ],
      tools: [
        {
          type: "namespace",
          name: "wellenplan",
          description: "Wellenplan assistant tools.",
          tools: [tool],
        },
      ],
      tool_choice: "auto",
      store: false,
      stream: true,
    });
  });

  it("turns a named tool choice into a required, filtered tool list", () => {
    const pick = { type: "function", name: "get_weather" };
    const result = chatGPTRequest({
      model: "gpt-test",
      input: [],
      tools: [{ type: "function", name: "get_location" }, pick],
      tool_choice: { type: "function", name: pick.name },
    });
    expect(result.tool_choice).toBe("required");
    expect((result.tools as { tools: unknown[] }[])[0]?.tools).toEqual([pick]);
  });
});

describe("streams", () => {
  it("only a completed event produces a response", async () => {
    const response = { id: "resp_1", output: [] };
    const done = JSON.stringify({ type: "response.completed", response });
    const body = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        controller.enqueue(encoder.encode(`data: ${done.slice(0, 20)}`));
        controller.enqueue(encoder.encode(`${done.slice(20)}\r\n\r\n`));
        controller.close();
      },
    });
    expect(await completedResponse(new Response(body))).toEqual(response);

    const limit = JSON.stringify({
      type: "response.failed",
      response: { error: { code: "subscription_sharing_usage_limit_exceeded" } },
    });
    await expect(completedResponse(new Response(`data: ${limit}\n\n`))).rejects.toMatchObject({
      status: 429,
    });
    await expect(completedResponse(new Response("data: [DONE]\n\n"))).rejects.toMatchObject({
      status: 502,
    });
  });

  it("relays a streamed answer unchanged", async () => {
    const events = [
      `data: ${JSON.stringify({ type: "response.output_text.delta", delta: "Try" })}\n\n`,
      `data: ${JSON.stringify({ type: "response.completed", response: { id: "resp_1" } })}\n\n`,
    ].join("");
    const port = await listen(
      createServer((_request, response) => {
        void relayStream(new Response(events), response);
      }),
    );
    const answer = await localFetch(`http://127.0.0.1:${port}/`);
    expect(answer.headers.get("content-type")).toBe("text/event-stream");
    expect(await answer.text()).toBe(events);
  });
});

describe("chatGPTHandler", () => {
  it("refuses requests without the page's header", async () => {
    const directory = mkdtempSync(join(tmpdir(), "wellenplan-chatgpt-"));
    cleanup.push(() => rmSync(directory, { recursive: true, force: true }));
    const port = await listen(createServer(chatGPTHandler(directory)));
    expect((await localFetch(`http://127.0.0.1:${port}/session`)).status).toBe(403);
  });

  it("signs in, survives a restart, refreshes once and keeps the registration on sign-out", async () => {
    const directory = mkdtempSync(join(tmpdir(), "wellenplan-chatgpt-"));
    cleanup.push(() => rmSync(directory, { recursive: true, force: true }));
    const store = createChatGPTStore(directory);
    await store.update((_, save) => save({ clientId: CLIENT, needsConsent: true }));

    const first = await serve(directory);
    const started: unknown = await (await first("/connect", "POST")).json();
    if (!record(started) || typeof started.url !== "string") throw new Error("no sign-in URL");
    const auth = new URL(started.url);
    expect(auth.searchParams.get("client_id")).toBe(CLIENT);
    expect(auth.searchParams.get("prompt")).toBe("consent");

    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const encode = (value: Record<string, unknown>) =>
      Buffer.from(JSON.stringify(value)).toString("base64url");
    const payload = `${encode({ alg: "RS256", kid: "test-key" })}.${encode({
      iss: "https://auth.openai.com",
      aud: CLIENT,
      sub: "user-test",
      email: "test@example.invalid",
      exp: Math.floor(Date.now() / 1000) + 3600,
      nonce: auth.searchParams.get("nonce"),
    })}`;
    const idToken = `${payload}.${sign("RSA-SHA256", Buffer.from(payload), privateKey).toString("base64url")}`;
    let refreshes = 0;
    let revocations = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();
      const body = init?.body instanceof URLSearchParams ? init.body : new URLSearchParams();
      switch (url) {
        case "https://auth.openai.com/api/accounts/oauth/token":
          if (body.get("grant_type") === "refresh_token") {
            refreshes += 1;
            expect(body.get("refresh_token")).toBe("old-refresh");
            return Promise.resolve(
              Response.json({
                access_token: "new-access",
                refresh_token: "new-refresh",
                expires_in: 3600,
              }),
            );
          }
          return Promise.resolve(
            Response.json({
              id_token: idToken,
              access_token: "old-access",
              refresh_token: "old-refresh",
              expires_in: 1,
              scope: PLAN_SCOPE,
            }),
          );
        case "https://auth.openai.com/.well-known/jwks.json":
          return Promise.resolve(
            Response.json({ keys: [{ ...publicKey.export({ format: "jwk" }), kid: "test-key" }] }),
          );
        case "https://api.openai.com/v1/models":
          expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer new-access");
          return Promise.resolve(Response.json({ models: [] }));
        case "https://auth.openai.com/api/accounts/oauth/revoke":
          revocations += 1;
          expect(body.get("token")).toBe("new-refresh");
          return Promise.resolve(new Response());
        default:
          return localFetch(input, init);
      }
    });

    const callback = new URL(auth.searchParams.get("redirect_uri") ?? "");
    callback.searchParams.set("state", auth.searchParams.get("state") ?? "");
    callback.searchParams.set("code", "test-code");
    expect((await localFetch(callback)).status).toBe(200);
    expect(statSync(join(directory, "session.sqlite")).mode & 0o777).toBe(0o600);

    // Two dev servers on the same checkout refresh the token once.
    const restarted = await serve(directory);
    const parallel = await serve(directory);
    expect(await (await restarted("/session")).json()).toEqual({
      connected: true,
      pending: false,
      email: "test@example.invalid",
      error: "",
    });
    const models = await Promise.all([restarted("/v1/models"), parallel("/v1/models")]);
    expect(models.every((m) => m.ok)).toBe(true);
    expect(refreshes).toBe(1);
    const renewed = store.read();
    expect(hasCredentials(renewed) && renewed.refreshToken).toBe("new-refresh");

    expect((await restarted("/disconnect", "POST")).status).toBe(200);
    expect(revocations).toBe(1);
    expect(store.read()).toEqual({
      clientId: CLIENT,
      subject: "user-test",
      email: "test@example.invalid",
    });
  });

  it("keeps the app OpenAI registered when the first sign-in fails, and reuses it", async () => {
    const directory = mkdtempSync(join(tmpdir(), "wellenplan-chatgpt-"));
    cleanup.push(() => {
      rmSync(directory, { recursive: true, force: true });
    });
    // The token exchange fails after OpenAI has issued the app's ID.
    vi.spyOn(globalThis, "fetch").mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : input.toString();
      return url === "https://auth.openai.com/api/accounts/oauth/token"
        ? Promise.resolve(Response.json({ error: "server_error" }, { status: 500 }))
        : localFetch(input, init);
    });
    const server = await serve(directory);
    const signIn = async (): Promise<URL> => {
      const started: unknown = await (await server("/connect", "POST")).json();
      if (!record(started) || typeof started.url !== "string") {
        throw new Error("no sign-in URL");
      }
      return new URL(started.url);
    };

    const first = await signIn();
    expect(first.searchParams.get("client_id")).toBe("dynamic_agent_client");
    const callback = new URL(first.searchParams.get("redirect_uri") ?? "");
    callback.searchParams.set("state", first.searchParams.get("state") ?? "");
    callback.searchParams.set("code", "test-code");
    callback.searchParams.set("client_id", CLIENT);
    expect((await localFetch(callback)).status).toBe(400);
    expect(createChatGPTStore(directory).read()).toEqual({ clientId: CLIENT });

    const second = await signIn();
    expect(second.searchParams.get("client_id")).toBe(CLIENT);
    expect(second.searchParams.has("agent_name_hint")).toBe(false);
  });
});
