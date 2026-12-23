import type { ThinkingLevelMap } from "@earendil-works/pi-ai";
import type { ProviderModelConfig } from "@earendil-works/pi-coding-agent";
import { API_ID, DEFAULT_CODEX_BASE_URL, DEFAULT_MAX_TOKENS } from "./config.js";
import { costForModel } from "./pricing.js";

/**
 * The chat-model branch of pi's `ProviderModelConfig`. pi 1.0 split that type into a
 * chat | image | classifier union but exports only the union, so we derive the chat
 * member here (on older pi, with no union, this is just `ProviderModelConfig`).
 */
export type ChatModelConfig = Extract<ProviderModelConfig, { reasoning: boolean }>;

const PI_THINKING_LEVELS = ["minimal", "low", "medium", "high", "xhigh", "max"] as const;

/**
 * Map pi's thinking levels onto the efforts a codex model accepts (`/models`
 * `supported_reasoning_levels`). Unsupported levels map to `null`, so pi hides them and
 * clamps to the nearest supported one. Codex rejects effort `none`, so `off` maps to the
 * model's default effort (or `null`, which makes pi omit `reasoning`).
 */
export function codexThinkingLevelMap(supported: readonly string[], defaultEffort?: string): ThinkingLevelMap {
  const map: ThinkingLevelMap = { off: defaultEffort ?? null };
  for (const level of PI_THINKING_LEVELS) map[level] = supported.includes(level) ? level : null;
  return map;
}

/**
 * Static fallback model list. Used when live discovery (see `discover-models.ts`) is
 * unavailable — no PAT at registration, the `/models` endpoint errors, or it returns
 * nothing. The account's real model set is normally discovered dynamically.
 *
 * `gpt-5.5` is the proven model: it returned HTTP 200 on a ChatGPT account, and the
 * request shape is verified by the smoke test. `input: ["text"]` only — the proven run
 * was text-only; image is unverified against our SSE transport even though the backend
 * advertises it. (Discovered entries use the modalities the backend reports.)
 */
const FALLBACK_MODEL_ID = "gpt-5.5";

export const FALLBACK_MODELS: ChatModelConfig[] = [
  {
    id: FALLBACK_MODEL_ID,
    name: "GPT-5.5 (Codex PAT)",
    api: API_ID,
    baseUrl: DEFAULT_CODEX_BASE_URL,
    reasoning: true,
    thinkingLevelMap: codexThinkingLevelMap(["low", "medium", "high", "xhigh"], "medium"),
    input: ["text"],
    cost: costForModel(FALLBACK_MODEL_ID), // price the same id we register, not a re-typed literal
    contextWindow: 272000,
    maxTokens: DEFAULT_MAX_TOKENS,
  },
];
