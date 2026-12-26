/**
 * Tier routing: picks how hard a turn is. The model for each tier is local
 * (source/brain.ts, modelFor): no tokens, all local and free (RSP001, 2026-12-26).
 *
 *   FAST  → status, lookups, voice (short replies)        LOCAL_FAST_MODEL or LOCAL_MODEL
 *   NORM  → normal work (default)                         LOCAL_MODEL
 *   HEAVY → deep reasoning, architecture                  LOCAL_HEAVY_MODEL or LOCAL_MODEL
 */

import { modelFor, type ModelTier } from "./brain.js";
export type { ModelTier } from "./brain.js";

const FAST_SIGNALS = [
  /^\/?status\b/i,
  /^\/?health\b/i,
  /^\/?time\b/i,
  /^\/?date\b/i,
  /^\/?days\b/i,
  /how many days/i,
  /^what time/i,
  /\bquick\b/i,
  /\bfast\b/i,
];

const HEAVY_SIGNALS = [
  /architect|architecture|design the|refactor the whole/i,
  /strateg(y|ize|ic)/i,
  /10[- ]?year|long[- ]?arc/i,
  /\bdeep(?:ly)? (?:think|reason|analy[sz]e)\b/i,
  /\breason (?:carefully|deeply|hard)\b/i,
  /think step by step/i,
];

/** Which tier a turn needs. Explicit `hint` wins; voice always goes FAST. */
export function routeTier(input: string, hint?: ModelTier, isVoice = false): ModelTier {
  if (hint) return hint;
  if (isVoice) return "FAST";
  if (FAST_SIGNALS.some((re) => re.test(input))) return "FAST";
  if (HEAVY_SIGNALS.some((re) => re.test(input))) return "HEAVY";
  return "NORM";
}

/** The local model for a turn. */
export function route(input: string, hint?: ModelTier, isVoice = false): string {
  return modelFor(routeTier(input, hint, isVoice));
}
