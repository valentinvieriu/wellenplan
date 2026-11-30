// OpenAI sign-in for a ChatGPT plan (Node only, dev server): authorization
// with PKCE, the ID token checked against OpenAI's keys, refresh and revoke.
// Adapted from Goals Builder. Used by server.ts.

import { createHash, createPublicKey, randomBytes, randomUUID, verify } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const ISSUER = "https://auth.openai.com",
  TOKEN_URL = `${ISSUER}/api/accounts/oauth/token`,
  REVOKE_URL = `${ISSUER}/api/accounts/oauth/revoke`,
  JWKS_URL = `${ISSUER}/.well-known/jwks.json`,
  NETWORK_TIMEOUT_MS = 15_000;

export const CHATGPT_RESOURCE = "https://api.openai.com/v1";
export const PLAN_SCOPE = "chatgpt.tokens.use.direct";
export const randomSecret = (): string => randomBytes(32).toString("base64url");

export type JsonObject = Readonly<Record<string, unknown>>;
export const record = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const string = (value: unknown): string => (typeof value === "string" ? value : "");

export class ChatGPTError extends Error {
  readonly status: number;
  readonly code: string | undefined;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export interface Registration {
  readonly clientId: string;
  readonly subject?: string;
  readonly email?: string;
  readonly needsConsent?: boolean;
}

export interface Credentials extends Registration {
  readonly subject: string;
  readonly email: string;
  readonly idToken: string;
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresAt: number;
  readonly earliestRefreshAt: number;
  readonly scopes: readonly string[];
}

export type ChatGPTProfile = Registration | Credentials;
export const hasCredentials = (profile: ChatGPTProfile | undefined): profile is Credentials =>
  profile !== undefined && "accessToken" in profile;
export const registrationOf = ({ clientId, subject, email }: Registration): Registration => ({
  clientId,
  subject,
  email,
});

export const localHostId = async (): Promise<string> => {
  const directory = join(homedir(), ".config", "wellenplan");
  const path = join(directory, "chatgpt-host-id");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  try {
    await writeFile(path, `urn:uuid:${randomUUID()}`, { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (!record(error) || error.code !== "EEXIST") {
      throw error;
    }
  }
  return (await readFile(path, "utf8")).trim();
};

export const authorizationURL = (
  redirectURI: string,
  hostId: string,
  state: string,
  nonce: string,
  verifier: string,
  registration?: Registration,
): string => {
  const url = new URL(`${ISSUER}/api/accounts/authorize`);
  url.search = new URLSearchParams({
    client_id: registration?.clientId ?? "dynamic_agent_client",
    ...(registration === undefined ? { agent_name_hint: "Wellenplan" } : {}),
    ...(registration?.email ? { login_hint: registration.email } : {}),
    ...(registration?.needsConsent === true ? { prompt: "consent" } : {}),
    ext_agent_host_id: hostId,
    response_type: "code",
    redirect_uri: redirectURI,
    scope: `openid profile email offline_access resource.invoke ${PLAN_SCOPE}`,
    resource: CHATGPT_RESOURCE,
    state,
    nonce,
    code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  }).toString();
  return url.href;
};

const jwtObject = (part: string): unknown =>
  JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as unknown;

const identity = async (
  idToken: string,
  clientId: string,
  nonce: string,
): Promise<{ readonly subject: string; readonly email: string }> => {
  const [headerPart = "", bodyPart = "", signature = "", extra] = idToken.split(".");
  const header = jwtObject(headerPart);
  const claims = jwtObject(bodyPart);
  if (
    extra !== undefined ||
    !record(header) ||
    header.alg !== "RS256" ||
    !string(header.kid) ||
    !record(claims) ||
    claims.iss !== ISSUER ||
    claims.nonce !== nonce ||
    (claims.aud !== clientId && (!Array.isArray(claims.aud) || !claims.aud.includes(clientId))) ||
    (Array.isArray(claims.aud) && claims.aud.length > 1 && claims.azp !== clientId) ||
    (claims.azp !== undefined && claims.azp !== clientId) ||
    !string(claims.sub) ||
    typeof claims.exp !== "number" ||
    claims.exp * 1000 <= Date.now()
  ) {
    throw new ChatGPTError(
      401,
      "OpenAI returned an invalid ChatGPT identity. Try signing in again.",
    );
  }
  const result = await fetch(JWKS_URL, { signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS) });
  if (!result.ok) {
    throw new ChatGPTError(502, "Could not load OpenAI’s sign-in verification keys.");
  }
  const keys: unknown = await result.json();
  const key: unknown =
    record(keys) && Array.isArray(keys.keys)
      ? keys.keys.find((item: unknown) => record(item) && item.kid === header.kid)
      : undefined;
  if (
    !record(key) ||
    key.kty !== "RSA" ||
    typeof key.n !== "string" ||
    typeof key.e !== "string" ||
    !verify(
      "RSA-SHA256",
      Buffer.from(`${headerPart}.${bodyPart}`),
      createPublicKey({
        key: { kty: "RSA", n: key.n, e: key.e },
        format: "jwk",
      }),
      Buffer.from(signature, "base64url"),
    )
  ) {
    throw new ChatGPTError(401, "OpenAI’s ChatGPT identity signature could not be verified.");
  }
  return { subject: string(claims.sub), email: string(claims.email) };
};

const grant = async (params: Readonly<Record<string, string>>): Promise<JsonObject> => {
  const result = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ ...params, resource: CHATGPT_RESOURCE }),
    signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
    redirect: "error",
  });
  const data: unknown = await result.json().catch(() => {});
  if (!result.ok || !record(data)) {
    const code = record(data) ? string(data.error) : "";
    const expired = [
      "invalid_grant",
      "invalid_refresh_token",
      "token_expired",
      "refresh_token_expired",
      "refresh_token_invalidated",
      "refresh_token_reused",
    ].includes(code);
    throw new ChatGPTError(
      expired ? 401 : 502,
      expired
        ? "The ChatGPT authorization expired. Sign in again."
        : "OpenAI could not complete ChatGPT authorization.",
      code || undefined,
    );
  }
  return data;
};

const tokens = (data: JsonObject, previousScopes: readonly string[] = []) => {
  const accessToken = string(data.access_token);
  const refreshToken = string(data.refresh_token);
  const expiresIn = data.expires_in;
  const scopes = typeof data.scope === "string" ? data.scope.split(/\s+/u) : previousScopes;
  if (
    !accessToken ||
    !refreshToken ||
    typeof expiresIn !== "number" ||
    !Number.isFinite(expiresIn) ||
    expiresIn <= 0
  ) {
    throw new ChatGPTError(502, "OpenAI returned an incomplete ChatGPT session.");
  }
  if (!scopes.includes(PLAN_SCOPE)) {
    throw new ChatGPTError(401, "Approve ChatGPT plan usage to reconnect.", "plan_scope_missing");
  }
  const earliest =
    typeof data.earliest_refresh_at === "number"
      ? data.earliest_refresh_at * 1000
      : Date.parse(string(data.earliest_refresh_at));
  return {
    accessToken,
    refreshToken,
    expiresAt: Date.now() + expiresIn * 1000,
    earliestRefreshAt: Number.isFinite(earliest) ? earliest : 0,
    scopes,
  };
};

export const exchangeCode = async (
  clientId: string,
  code: string,
  redirectURI: string,
  nonce: string,
  verifier: string,
  expected?: Registration,
): Promise<ChatGPTProfile> => {
  const data = await grant({
    grant_type: "authorization_code",
    client_id: clientId,
    code,
    code_verifier: verifier,
    redirect_uri: redirectURI,
  });
  const idToken = string(data.id_token);
  const verified = await identity(idToken, clientId, nonce);
  if (expected?.subject !== undefined && verified.subject !== expected.subject) {
    throw new ChatGPTError(401, "Sign in with the ChatGPT account you previously connected.");
  }
  const registration = { clientId, ...verified };
  if (!string(data.scope).split(/\s+/u).includes(PLAN_SCOPE)) {
    return { ...registration, needsConsent: true };
  }
  return { ...registration, idToken, ...tokens(data) };
};

export const refresh = async (current: Credentials): Promise<Credentials> => {
  const data = await grant({
    grant_type: "refresh_token",
    client_id: current.clientId,
    refresh_token: current.refreshToken,
  });
  return { ...current, ...tokens(data, current.scopes) };
};

export const revoke = async (current: Credentials): Promise<void> => {
  const result = await fetch(REVOKE_URL, {
    method: "POST",
    body: new URLSearchParams({
      client_id: current.clientId,
      token: current.refreshToken,
      token_type_hint: "refresh_token",
    }),
    signal: AbortSignal.timeout(NETWORK_TIMEOUT_MS),
    redirect: "error",
  });
  if (!result.ok) {
    throw new ChatGPTError(
      502,
      "Signed out locally. OpenAI could not confirm revocation. You can disconnect Wellenplan in ChatGPT settings.",
    );
  }
};
