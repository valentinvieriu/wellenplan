// The agent loop. Imported dynamically by the panel so the AI SDK is not
// loaded until the assistant is used.

import type { LanguageModel, ModelMessage } from "ai";
import { isStepCount, streamText, tool } from "ai";
import type { AssistantContext } from "../domain/types.ts";
import { picksFromText, type PicksInput, showPicks, type StationPick } from "./picks.ts";
import { buildSystemPrompt, questionNote, type QuestionSubject } from "./prompt.ts";
import { type Reasoning, reasoningOption } from "./settings.ts";
import { DESCRIPTIONS, runTool, SCHEMAS } from "./tools.ts";

export type AgentEvent =
  | { readonly type: "status"; readonly phase: "waiting" | "thinking" | "tool" | "writing" }
  | { readonly type: "text"; readonly delta: string }
  | { readonly type: "step" }
  | {
      readonly type: "tool-call";
      readonly id: string;
      readonly name: string;
      readonly input: unknown;
    }
  | { readonly type: "tool-result"; readonly id: string; readonly output: unknown }
  | { readonly type: "tool-error"; readonly id: string; readonly error: string }
  /** Stations to show as cards; more of them can follow in the same answer. */
  | { readonly type: "picks"; readonly picks: readonly StationPick[]; readonly at: Date }
  | { readonly type: "error"; readonly error: unknown };

export interface RunOptions {
  readonly model: LanguageModel;
  readonly getContext: () => AssistantContext;
  /** What the question is about. */
  readonly subject?: QuestionSubject | undefined;
  readonly reasoning?: Reasoning | undefined;
  readonly history: readonly ModelMessage[];
  readonly userText: string;
  readonly signal?: AbortSignal | undefined;
  readonly onEvent: (event: AgentEvent) => void;
  readonly maxSteps?: number;
}

export interface RunResult {
  /** The full message history to pass to the next run. */
  readonly messages: ModelMessage[];
  readonly aborted: boolean;
  readonly failed: boolean;
  /** Why the model stopped, e.g. "stop", "length" or "content-filter". */
  readonly finish?: string;
}

/**
 * The history for another model. Reasoning belongs to the model that wrote it
 * (Claude refuses it from elsewhere), and so do the provider's references to
 * its own stored messages; the text, the tool calls and the results stay.
 */
export const portableHistory = (messages: readonly ModelMessage[]): ModelMessage[] =>
  messages.flatMap((m): ModelMessage[] => {
    if (typeof m.content === "string") return [m];
    const content = (m.content as { type: string; providerOptions?: unknown }[])
      .filter((p) => p.type !== "reasoning" && p.type !== "reasoning-file")
      .map(({ providerOptions: _own, ...part }) => part);
    return content.length > 0 ? [{ role: m.role, content } as ModelMessage] : [];
  });

export const buildTools = (
  getContext: () => AssistantContext,
  signal?: AbortSignal,
  onPicks: (picks: readonly StationPick[]) => void = () => {},
) => {
  /** Whether the answer looked at the conditions: then it is a forecast, else a follow-up. */
  let forecast = false;
  const make = <K extends keyof typeof SCHEMAS>(name: K) =>
    tool({
      description: DESCRIPTIONS[name],
      inputSchema: SCHEMAS[name],
      execute: async (input: unknown) => {
        if (name === "get_conditions") forecast = true;
        return runTool(name, input, getContext(), signal);
      },
    });
  return {
    get_conditions: make("get_conditions"),
    list_candidates: make("list_candidates"),
    get_broadcast: make("get_broadcast"),
    show_picks: tool({
      description: DESCRIPTIONS.show_picks,
      inputSchema: SCHEMAS.show_picks,
      execute: async (input: PicksInput) => {
        const { picks, output } = showPicks(input, getContext(), forecast);
        if (picks.length > 0) onPicks(picks);
        return output;
      },
    }),
    get_radio_tips: make("get_radio_tips"),
  };
};

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/** The ids of the rows a list_candidates result holds. */
const idsIn = (output: unknown): string[] => {
  const rows = (output as { candidates?: unknown } | undefined)?.candidates;
  return Array.isArray(rows) ? rows.map((r: { id: string }) => r.id) : [];
};

/** The rows of earlier answers: a follow-up can be answered from them without a new look. */
const idsInHistory = (history: readonly ModelMessage[]): string[] =>
  history.flatMap((m) =>
    m.role === "tool"
      ? m.content.flatMap((p) =>
          p.type === "tool-result" && p.toolName === "list_candidates" && p.output.type === "json"
            ? idsIn(p.output.value)
            : [],
        )
      : [],
  );

/**
 * Room for reasoning and an answer; a local model without a limit can go on
 * until its memory is full. Without reasoning an answer is short, and small
 * models get stuck more often: Ollama then sends nothing until the limit.
 */
const maxOutputTokens = (r: Reasoning): number => (r === "none" ? 3000 : 16_000);
/** More than an opening line such as "Here is what you can try:". */
const ENOUGH_TEXT = 200;
/** A small model can get stuck writing blanks: its answer is over then. */
const STUCK = /\s{60}$/u;

export const runAgent = async (opts: RunOptions): Promise<RunResult> => {
  const { onEvent, reasoning = "default" } = opts;
  const stuck = new AbortController();
  const signal = opts.signal ? AbortSignal.any([opts.signal, stuck.signal]) : stuck.signal;
  const ctx = opts.getContext();
  const userMessage: ModelMessage = {
    role: "user",
    content: `${questionNote(ctx, opts.subject)}\n\n${opts.userText}`,
  };
  const base = [...opts.history, userMessage];
  const at = ctx.at ?? new Date();
  let failed = false;
  let picked = false;
  /** Cards after the text are the end of an answer: one more turn would only repeat it. */
  let complete = false;
  let looked = false;
  let answer = "";
  const listed: string[] = [];
  const onPicks = (picks: readonly StationPick[]) => {
    picked = true;
    complete = answer.trim().length >= ENOUGH_TEXT;
    onEvent({ type: "picks", picks, at });
  };
  onEvent({ type: "status", phase: "waiting" });
  try {
    const result = streamText({
      model: opts.model,
      system: buildSystemPrompt(),
      messages: base,
      tools: buildTools(opts.getContext, signal, onPicks),
      // A small model calls the tools one at a time, and the answer needs a step too.
      stopWhen: [isStepCount(opts.maxSteps ?? 12), () => complete],
      maxOutputTokens: maxOutputTokens(reasoning),
      ...reasoningOption(reasoning),
      abortSignal: signal,
      // Errors arrive as stream parts below; keep the SDK from also logging them.
      onError: () => {},
    });
    for await (const part of result.fullStream) {
      switch (part.type) {
        case "start-step":
          onEvent({ type: "step" });
          onEvent({ type: "status", phase: "waiting" });
          break;
        case "reasoning-delta":
          onEvent({ type: "status", phase: "thinking" });
          break;
        case "text-delta":
          answer += part.text;
          onEvent({ type: "status", phase: "writing" });
          onEvent({ type: "text", delta: part.text });
          if (STUCK.test(answer)) stuck.abort();
          break;
        case "tool-call":
          looked = true;
          onEvent({ type: "status", phase: "tool" });
          onEvent({
            type: "tool-call",
            id: part.toolCallId,
            name: part.toolName,
            input: part.input,
          });
          break;
        case "tool-result":
          if (part.toolName === "list_candidates") listed.push(...idsIn(part.output));
          onEvent({ type: "tool-result", id: part.toolCallId, output: part.output });
          // The next step starts only when the model answers, and that can take a while.
          onEvent({ type: "status", phase: "waiting" });
          break;
        case "tool-error":
          onEvent({ type: "tool-error", id: part.toolCallId, error: message(part.error) });
          onEvent({ type: "status", phase: "waiting" });
          break;
        case "error":
          if (signal.aborted) break;
          failed = true;
          onEvent({ type: "error", error: part.error });
          break;
        default:
          break;
      }
    }
    if (failed) return { messages: base, aborted: false, failed: true };
    // Aborted, the stream ends without an error, and these promises reject.
    const [responseMessages, finish] = stuck.signal.aborted
      ? [[{ role: "assistant" as const, content: answer.trim() }], "stop"]
      : await Promise.all([result.responseMessages, result.finishReason]);
    const ids = looked ? listed : idsInHistory(opts.history);
    if (!picked && ids.length > 0) {
      const picks = picksFromText(answer, ids, opts.getContext());
      if (picks.length > 0) onPicks(picks);
    }
    return { messages: [...base, ...responseMessages], aborted: false, failed: false, finish };
  } catch (error) {
    if (opts.signal?.aborted) return { messages: base, aborted: true, failed: false };
    onEvent({ type: "error", error });
    return { messages: base, aborted: false, failed: true };
  }
};
