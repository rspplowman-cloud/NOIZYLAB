import { buildSystemPrompt } from "./character.js";
import { routeTier, type ModelTier } from "./router.js";
import { chat, modelFor } from "./brain.js";

export interface GabrielTurnOptions {
  input: string;
  /** Override model tier (FAST/NORM/HEAVY). If omitted, the router decides. */
  tier?: ModelTier;
  /** If true, the router prefers FAST regardless of other signals. */
  isVoice?: boolean;
  /** Receives the reply text. */
  onChunk?: (text: string) => void;
}

export interface GabrielTurnResult {
  model: string;
  tier: ModelTier;
  output: string;
  durationMs: number;
}

/**
 * Run one GABRIEL turn on the local brain (source/brain.ts): no tokens, all local and free.
 *
 * Gates (in brain.ts): never-to-AI material is refused before any model sees it; the model
 * server must be on this machine; paid APIs are refused by name.
 *
 * Tools: GABRIEL's MCP tools are not called from chat turns yet. Actions go through
 * NOIZYARMY (HALT, red-team profiles, risk gates); wiring tools to the local brain is
 * phase 4 of docs/infra/LOCAL-FIRST-LUCY-GABRIEL.md.
 */
export async function runTurn(opts: GabrielTurnOptions): Promise<GabrielTurnResult> {
  const tier = routeTier(opts.input, opts.tier, opts.isVoice);
  const started = Date.now();
  const { text, model } = await chat({
    model: modelFor(tier),
    messages: [
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: opts.input },
    ],
    maxTokens: tier === "FAST" ? 600 : 4096,
  });
  opts.onChunk?.(text);
  return { model, tier, output: text, durationMs: Date.now() - started };
}
