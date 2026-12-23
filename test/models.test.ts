import { describe, expect, it } from "vitest";
import { API_ID, DEFAULT_CODEX_BASE_URL, DEFAULT_MAX_TOKENS } from "../src/config.js";
import { FALLBACK_MODELS } from "../src/models.js";
import { costForModel } from "../src/pricing.js";

describe("FALLBACK_MODELS", () => {
  it("is the gpt-6.1-sol static fallback", () => {
    expect(FALLBACK_MODELS.map((m) => m.id)).toEqual(["gpt-6.1-sol"]);
  });

  it("uses the custom api id, text-only input, reasoning, and registry-sourced cost", () => {
    const m = FALLBACK_MODELS[0]!;
    expect(m.api).toBe(API_ID);
    expect(m.baseUrl).toBe(DEFAULT_CODEX_BASE_URL);
    expect(m.input).toEqual(["text"]);
    expect(m.reasoning).toBe(true);
    // cost comes from pi's registry (notional metered rate), not hardcoded zeros
    expect(m.cost).toEqual(costForModel(m.id));
    expect(m.cost.input).toBeGreaterThan(0);
    expect(m.contextWindow).toBe(272000);
    expect(m.maxTokens).toBe(DEFAULT_MAX_TOKENS);
  });
});
