import { describe, expect, it } from "vite-plus/test";
import type { AssistantContext, Band, Slot } from "../domain/types.ts";
import { renderMarkdown } from "./markdown.ts";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { type AgentEvent, portableHistory, runAgent } from "./agent.ts";
import config from "../../wellenplan.config.ts";
import { ollamaModels } from "../adapters/llm/ollama.ts";
import { picksFromText, showPicks } from "./picks.ts";
import { buildSystemPrompt, questionNote } from "./prompt.ts";
import { DEFAULT_SETTINGS, parseSettings, PROVIDERS } from "./settings.ts";
import { getBroadcast, getRadioTips, listCandidates } from "./tools.ts";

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
  it("renders tables, and skips an empty header row", () => {
    const html = renderMarkdown(
      "Before\n| | |\n|---|---|\n| **Path** | 1,140 km; 92° E |\n| Pipe | a \\| b |\nAfter",
    );
    expect(html).toContain("<p>Before</p>");
    expect(html).not.toContain("<thead>");
    expect(html).toContain("<tr><td><strong>Path</strong></td><td>1,140 km; 92° E</td></tr>");
    expect(html).toContain("<td>a | b</td>");
    expect(html).toContain("<p>After</p>");
    expect(renderMarkdown("| A | B |\n|:--|--:|\n| 1 |")).toContain(
      "<thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td></td></tr>",
    );
    expect(renderMarkdown("| not | a table |")).toBe("<p>| not | a table |</p>");
  });
  it("renders lists and links", () => {
    const html = renderMarkdown("Intro\n\n- one\n- two\n\n1. a\n2. [s](https://e.org)");
    expect(html).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(html).toContain('<ol><li>a</li><li><a href="https://e.org"');
  });
});

const band: Band = {
  id: "49m",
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

describe("tool shaping", () => {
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
  it("describes one broadcast with its site, path and other entries", () => {
    const slot = mk("1", 6000, 40);
    const b = { ...slot.broadcast, siteKey: "X-a", startUtc: 1140, endUtc: 1170 };
    const other = { ...b, id: "9", khz: 7300, startUtc: 1200, endUtc: 1230, siteKey: "X-a" };
    const far = {
      ...other,
      id: "8",
      khz: 9500,
      startUtc: 0,
      endUtc: 60,
      target: { key: "Am", tags: ["Am"] },
    };
    const r = getBroadcast({ id: "1" }, {
      ...ctx,
      place: { label: "t", lat: 48, lon: 11 },
      schedule: {
        ...ctx.schedule,
        id: "test",
        sites: { "X-a": { key: "X-a", country: "D", name: "Site A", lat: 48, lon: 21 } },
        broadcasts: [far, b, other],
      },
      slots: [{ ...slot, broadcast: b }],
    } as unknown as AssistantContext);
    expect(r).toMatchObject({
      utc: "19:00-19:30 UTC",
      languageCode: "G",
      transmitterSite: {
        name: "Site A",
        distanceKm: 740,
        bearingFromYou: "86° E",
        azimuthTowardYou: "274° W",
      },
      stationEntriesInSchedule: 3,
      sameStationOtherEntries: [
        { kHz: 7300, utc: "20:00-20:30 UTC", site: "Site A" },
        { kHz: 9500 },
      ],
    });
    expect(r).toHaveProperty("notInData");
  });
  it("builds the prompt from the config", () => {
    const p = buildSystemPrompt();
    expect(p).toContain(config.receiver.label);
    expect(p).toContain(config.region.label);
  });
  it("puts what changes per question into the note, not into the prompt", () => {
    const note = questionNote(
      {
        ...ctx,
        place: { label: "Testville", lat: 48, lon: 11, source: "default" },
        window: { from: new Date(), to: new Date() },
      },
      { focus: ctx.slots[0], contextLabel: "20:00, SW2" },
    );
    expect(note).toMatch(/^<planner>[\s\S]*<\/planner>$/u);
    for (const part of ["Testville", "20:00, SW2", "S1", "6000"]) expect(note).toContain(part);
  });
  it("understands band names, and says so when it does not", () => {
    const ids = (band: string) => listCandidates({ band }, ctx).candidates.map((c) => c.id);
    for (const name of ["49 m", "49m", "49 m band", "5900-6200 kHz", "41-90 m"]) {
      expect(ids(name)).toHaveLength(3);
    }
    expect(ids("31 m")).toEqual([]);
    const wrong = listCandidates({ band: "banana" }, ctx);
    expect(wrong.candidates).toEqual([]);
    expect(wrong.error).toContain("49 m");
  });
  it("finds a language in a broadcast with several", () => {
    const [first, ...rest] = ctx.slots;
    const both = { ...first, broadcast: { ...first.broadcast, lang: "E,G" } };
    const mixed = {
      ...ctx,
      schedule: {
        ...ctx.schedule,
        labels: { ...ctx.schedule.labels, lang: { E: "English", G: "German" } },
      },
      slots: [both, ...rest],
    };
    const ids = (language: string) =>
      listCandidates({ language }, mixed).candidates.map((c) => c.id);
    expect(ids("English")).toEqual(["1"]);
    expect(ids("E")).toEqual(["1"]);
    expect(ids("German")).toHaveLength(3);
  });
  it("leaves out services nobody listens to", () => {
    const [first, second, third] = ctx.slots;
    const as = (s: Slot, service: "utility" | "jammer"): Slot => ({
      ...s,
      broadcast: { ...s.broadcast, service },
    });
    const some = { ...ctx, slots: [first, as(second, "utility"), as(third, "jammer")] };
    const ids = (input: Parameters<typeof listCandidates>[0]) =>
      listCandidates(input, some).candidates.map((c) => c.id);
    expect(ids({})).toEqual(["1"]);
    expect(ids({ include: "utility" }).toSorted()).toEqual(["1", "2"]);
  });
});

describe("picks", () => {
  it("turns ids into slots, once each, and reports the unknown ones", () => {
    const { picks, output } = showPicks(
      { picks: [{ id: "3", reason: " Strong " }, { id: "made-up" }, { id: "3" }, { id: "2" }] },
      ctx,
    );
    expect(picks).toEqual([{ slot: ctx.slots[2], reason: "Strong" }, { slot: ctx.slots[1] }]);
    expect(picks[0].slot).toBe(ctx.slots[2]);
    expect(output).toMatchObject({ shown: 2, unknownIds: ["made-up"] });
  });
  it("reads them from the text when the model named them there", () => {
    const strong = {
      ...ctx,
      slots: ctx.slots.map((s) => ({ ...s, bestLevel: "likely" as const })),
    };
    const picks = picksFromText(
      "- **6,200 kHz** S3, in German\n- S2 on 6100\n- 6000 kHz: somebody else\n- S1 on 9999",
      ["1", "2", "3"],
      strong,
    );
    expect(picks.map((p) => p.slot.broadcast.id)).toEqual(["3", "2"]);
  });
});

describe("settings", () => {
  it("reads settings from before the reasoning control, and rejects nonsense", () => {
    const old = { kind: PROVIDERS[0].id, baseURL: "http://localhost:1/v1", model: "m" };
    expect(parseSettings(old)).toMatchObject({ ...old, reasoning: "default" });
    expect(parseSettings({ ...old, reasoning: "low" }).reasoning).toBe("low");
    expect(parseSettings({ ...old, reasoning: "extreme" }).reasoning).toBe("default");
    expect(parseSettings({ ...old, apiKey: "k" }).apiKey).toBe("");
    expect(parseSettings({ kind: "gone" })).toEqual(DEFAULT_SETTINGS);
  });
  it("reads what Ollama says about its models", () => {
    const models = ollamaModels({
      models: [
        {
          name: "think:12b",
          model: "think:12b",
          size: 8_000_000_000,
          capabilities: ["completion", "tools", "thinking"],
        },
        { name: "plain:1b", model: "plain:1b", capabilities: ["completion"] },
        { name: "embed", model: "embed", capabilities: ["embedding"] },
        { name: "older:7b" },
      ],
    });
    expect(models).toMatchObject([
      { id: "think:12b", tools: true, reasoning: ["none", "low", "medium", "high"] },
      { id: "plain:1b", tools: false, reasoning: false },
      { id: "older:7b" },
    ]);
    // An older Ollama does not say: then nothing is claimed.
    expect(models[2].tools).toBeUndefined();
    expect(ollamaModels("nonsense")).toEqual([]);
  });
});

describe("agent loop (scripted model)", () => {
  const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
    outputTokens: { total: 1, text: 1, reasoning: undefined },
  };
  type Chunk =
    Awaited<ReturnType<MockLanguageModelV4["doStream"]>>["stream"] extends ReadableStream<infer P>
      ? P
      : never;
  const finish = (unified: "stop" | "tool-calls"): Chunk => ({
    type: "finish",
    finishReason: { unified, raw: undefined },
    usage,
  });
  it("sends the picks as schedule slots, and drops the reasoning for another model", async () => {
    let call = 0;
    const model = new MockLanguageModelV4({
      doStream: async () => {
        call += 1;
        const chunks: Chunk[] =
          call === 1
            ? [
                { type: "reasoning-start", id: "r" },
                { type: "reasoning-delta", id: "r", delta: "hm" },
                { type: "reasoning-end", id: "r" },
                {
                  type: "tool-call",
                  toolCallId: "t1",
                  toolName: "show_picks",
                  input: JSON.stringify({ picks: [{ id: "3", reason: "Strong" }] }),
                },
                finish("tool-calls"),
              ]
            : [
                { type: "text-start", id: "x" },
                { type: "text-delta", id: "x", delta: "Quiet tonight." },
                { type: "text-end", id: "x" },
                finish("stop"),
              ];
        return { stream: simulateReadableStream({ chunks }) };
      },
    });
    const events: AgentEvent[] = [];
    const place = { label: "t", lat: 48, lon: 11, source: "default" };
    const r = await runAgent({
      model,
      getContext: () =>
        ({
          ...ctx,
          place,
          window: { from: new Date(), to: new Date() },
        }) as unknown as AssistantContext,
      history: [],
      userText: "hi",
      onEvent: (e) => events.push(e),
    });
    const picks = events.find((e) => e.type === "picks");
    expect(picks?.picks[0].slot).toBe(ctx.slots[2]);
    expect(JSON.stringify(r.messages)).toContain('"reasoning"');
    const moved = portableHistory(r.messages);
    expect(JSON.stringify(moved)).not.toContain('"reasoning"');
    expect(moved.map((m) => m.role)).toEqual(r.messages.map((m) => m.role));
  });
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
