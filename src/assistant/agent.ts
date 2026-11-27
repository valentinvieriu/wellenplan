// The agent loop. Imported dynamically by the panel so the AI SDK is not
// loaded until the assistant is used.

import type { LanguageModel, ModelMessage } from "ai";
import { isStepCount, streamText, tool } from "ai";
import type { AssistantContext, Slot } from "../domain/types.ts";
import { buildSystemPrompt } from "./prompt.ts";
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
  | { readonly type: "error"; readonly error: unknown };

export interface RunOptions {
  readonly model: LanguageModel;
  readonly getContext: () => AssistantContext;
  readonly focus?: Slot | undefined;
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
}

export const buildTools = (getContext: () => AssistantContext, signal?: AbortSignal) => {
  const make = <K extends keyof typeof SCHEMAS>(name: K) =>
    tool({
      description: DESCRIPTIONS[name],
      inputSchema: SCHEMAS[name],
      execute: async (input: unknown) => runTool(name, input, getContext(), signal),
    });
  return {
    get_location: make("get_location"),
    get_weather: make("get_weather"),
    get_space_weather: make("get_space_weather"),
    list_candidates: make("list_candidates"),
    get_broadcast: make("get_broadcast"),
    get_radio_tips: make("get_radio_tips"),
  };
};

const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

export const runAgent = async (opts: RunOptions): Promise<RunResult> => {
  const { onEvent, signal } = opts;
  const userMessage: ModelMessage = { role: "user", content: opts.userText };
  const base = [...opts.history, userMessage];
  let failed = false;
  onEvent({ type: "status", phase: "waiting" });
  try {
    const ctx = opts.getContext();
    const result = streamText({
      model: opts.model,
      system: buildSystemPrompt(ctx, opts.focus),
      messages: base,
      tools: buildTools(opts.getContext, signal),
      stopWhen: isStepCount(opts.maxSteps ?? 8),
      ...(signal ? { abortSignal: signal } : {}),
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
          onEvent({ type: "status", phase: "writing" });
          onEvent({ type: "text", delta: part.text });
          break;
        case "tool-call":
          onEvent({ type: "status", phase: "tool" });
          onEvent({
            type: "tool-call",
            id: part.toolCallId,
            name: part.toolName,
            input: part.input,
          });
          break;
        case "tool-result":
          onEvent({ type: "tool-result", id: part.toolCallId, output: part.output });
          break;
        case "tool-error":
          onEvent({ type: "tool-error", id: part.toolCallId, error: message(part.error) });
          break;
        case "error":
          if (signal?.aborted) break;
          failed = true;
          onEvent({ type: "error", error: part.error });
          break;
        default:
          break;
      }
    }
    if (failed) return { messages: base, aborted: false, failed: true };
    const responseMessages = await result.responseMessages;
    return { messages: [...base, ...responseMessages], aborted: false, failed: false };
  } catch (error) {
    if (signal?.aborted) return { messages: base, aborted: true, failed: false };
    onEvent({ type: "error", error });
    return { messages: base, aborted: false, failed: true };
  }
};
