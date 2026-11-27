import { describe, expect, it } from "vite-plus/test";
import type { AssistantContext, Band, Slot } from "../domain/types.ts";
import { renderMarkdown } from "./markdown.ts";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { runAgent, type AgentEvent } from "./agent.ts";
import config from "../../wellenplan.config.ts";
import { getRadioTips, listCandidates } from "./tools.ts";
import { buildSystemPrompt } from "./prompt.ts";

describe("renderMarkdown", () => {
  it("escapes HTML and rejects non-http links", () => {
    const html = renderMarkdown(
      "<img src=x onerror=alert(1)> **bold** [x](javascript:alert(1)) `<b>`",
    );
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;img");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).not.toContain("href");
    expect(html).toContain("<code>&lt;b&gt;</code>");
  });
  it("renders lists and links", () => {
    const html = renderMarkdown("Intro\n\n- one\n- two\n\n1. a\n2. [s](https://e.org)");
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain('<ol><li>a</li><li><a href="https://e.org"');
  });
});

describe("tool shaping", () => {
  const band: Band = {
    id: "49",
    label: "49 m",
    kind: "sw",
    fromKhz: 5900,
    toKhz: 6200,
    mode: "AM",
    stepKhz: 5,
  };
  const mk = (id: string, khz: number, best: number): Slot => ({
    broadcast: {
      id,
      khz,
      startUtc: 0,
      endUtc: 60,
      country: "D",
      station: `S${id}`,
      lang: "G",
      target: { key: "Eu", tags: ["Eu"] },
    },
    band,
    from: new Date("2026-11-27T18:00:00Z"),
    to: new Date("2026-11-27T19:00:00Z"),
    samples: [
      {
        at: new Date("2026-11-27T18:30:00Z"),
        prediction: {
          score: best,
          level: best > 60 ? "likely" : "unlikely",
          reasons: [
            { effect: 10, text: "a", code: "target-match" },
            { effect: -30, text: "b" },
            { effect: 1, text: "c" },
          ],
          distanceKm: 523.4,
        },
      },
    ],
    best,
    bestLevel: best > 60 ? "likely" : "unlikely",
  });
  const ctx = {
    schedule: { labels: { lang: { G: "German" }, country: {}, target: { Eu: "Europe" } } },
    slots: [mk("1", 6000, 40), mk("2", 6100, 80), mk("3", 6200, 90)],
    activities: [],
  } as unknown as AssistantContext;

  it("sorts, filters and compacts", () => {
    const r = listCandidates({ minLevel: "likely", limit: 1 }, ctx);
    expect(r.totalMatching).toBe(2);
    expect(r.candidates).toHaveLength(1);
    expect(r.candidates[0]).toMatchObject({ id: "3", language: "German", km: 520 });
    expect(r.candidates[0].why).toEqual(["b", "a"]);
    expect(r.candidates[0].beamedHere).toBe(true);
    expect(r.candidates[0].schedule).toBeUndefined();
  });
  it("takes receiver tips from the config, with a tuning hint", () => {
    const r = getRadioTips({ mode: "AM", khz: 6100 });
    expect(r.receiver).toBe(config.receiver.label);
    expect(r.tips).toBe(config.receiver.assistantTips.AM);
    expect(r.tuning).toMatchObject({ khz: 6100 });
  });
  it("builds the prompt from the config", () => {
    const p = buildSystemPrompt({
      place: { label: "t" },
      window: { from: new Date(), to: new Date() },
    } as unknown as AssistantContext);
    expect(p).toContain(config.receiver.label);
    expect(p).toContain(config.region.label);
  });
});

describe("agent loop (scripted model)", () => {
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
    outputTokens: { total: 1, text: 1, reasoning: undefined },
  };
  it("calls a tool, then writes the answer, and returns the history", async () => {
    let call = 0;
    const model = new MockLanguageModelV4({
      doStream: async () => {
        call++;
        const chunks =
          call === 1
            ? [
                {
                  type: "tool-call",
                  toolCallId: "t1",
                  toolName: "get_radio_tips",
                  input: JSON.stringify({ mode: "AM" }),
                },
                {
                  type: "finish",
                  finishReason: { unified: "tool-calls", raw: undefined },
                  logprobs: undefined,
                  usage,
                },
              ]
            : [
                { type: "text-start", id: "x" },
                { type: "text-delta", id: "x", delta: "Use 4 kHz." },
                { type: "text-end", id: "x" },
                {
                  type: "finish",
                  finishReason: { unified: "stop", raw: undefined },
                  logprobs: undefined,
                  usage,
                },
              ];
        // oxlint-disable-next-line no-explicit-any -- test chunks
        return { stream: simulateReadableStream({ chunks: chunks as any }) };
      },
    });
    const events: AgentEvent[] = [];
    const ctx = {
      place: { label: "t", lat: 48, lon: 11, source: "default" },
      window: { from: new Date(), to: new Date() },
      conditions: { fetched: "", errors: [] },
      slots: [],
      activities: [],
    } as unknown as AssistantContext;
    const r = await runAgent({
      model,
      getContext: () => ctx,
      history: [],
      userText: "hi",
      onEvent: (e) => events.push(e),
    });
    expect(events.find((e) => e.type === "tool-call")).toMatchObject({ name: "get_radio_tips" });
    expect(events.find((e) => e.type === "tool-result")).toBeTruthy();
    expect(
      events
        .filter((e) => e.type === "text")
        .map((e) => (e as { delta: string }).delta)
        .join(""),
    ).toBe("Use 4 kHz.");
    expect(r.failed).toBe(false);
    expect(r.messages.map((m) => m.role)).toEqual(["user", "assistant", "tool", "assistant"]);
  });
});
