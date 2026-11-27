// Small fetch helper shared by live adapters: timeout + JSON + readable errors.

export async function getJson(
  url: string,
  signal?: AbortSignal,
  timeoutMs = 8000,
): Promise<unknown> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const res = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const errorText = (e: unknown): string =>
  e instanceof Error
    ? e.name === "AbortError" || e.name === "TimeoutError"
      ? "timed out"
      : e.message
    : String(e);
