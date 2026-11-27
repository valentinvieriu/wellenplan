// LLM provider adapters. `defaultProviders()` is what wellenplan.config.ts uses;
// pick a subset or add your own to change the choices in the assistant settings.

import type { LlmProvider } from "../../ports/index.ts";
import { anthropic } from "./anthropic.ts";
import { lmstudio } from "./lmstudio.ts";
import { ollama } from "./ollama.ts";
import { openai } from "./openai.ts";
import { openaiCompatible } from "./openai-compatible.ts";

export { anthropic, lmstudio, ollama, openai, openaiCompatible };

export const defaultProviders = (): LlmProvider[] => [
  ollama(),
  lmstudio(),
  openai(),
  anthropic(),
  openaiCompatible(),
];
