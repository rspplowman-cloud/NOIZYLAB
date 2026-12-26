/**
 * GABRIEL's brain: local and free (RSP001, 2026-12-26: "NO TOKENS ALL LOCAL & FREE").
 *
 * Every turn goes through three gates, in order:
 *   1. NEVER-TO-AI: consent records, children (NOIZYKIDZ), family and the vault never reach
 *      any model, local or not. Refused before the model is called.
 *   2. NO TOKENS: the model server must be on this machine (127.0.0.1 / localhost / ::1).
 *      Paid API hosts are named and refused; any other remote host is refused too.
 *   3. TIERS: everyday work → the everyday local model; heavy work → the big local model.
 *
 * The server is any OpenAI-style chat server on GOD: Ollama (:11434), LM Studio (:1234)
 * or mlx_lm.server (:8088). See services/gabriel-brain/README.md.
 *
 * killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai
 */

export const DEFAULT_BRAIN_URL = "http://127.0.0.1:11434/v1";

const LOOPBACK = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);

/** Paid model APIs, named so the refusal says exactly why. */
export const PAID_API_HOSTS = [
  "api.anthropic.com",
  "api.openai.com",
  "generativelanguage.googleapis.com",
  "api.mistral.ai",
  "api.groq.com",
  "api.together.xyz",
  "openrouter.ai",
  "api.x.ai",
  "api.deepseek.com",
  "api.cohere.com",
];

export class BrainRefusal extends Error {
  constructor(public readonly gate: "never_to_ai" | "no_tokens" | "not_configured", message: string) {
    super(message);
  }
}

/**
 * Never-to-AI material (CLAUDE.md, the noizyclaude skill): consent records, NOIZYKIDZ and
 * children, family, the vault. A match fails closed: GABRIEL handles it with plain code or
 * asks RSP001. False positives are acceptable; leaks are not.
 */
const NEVER_TO_AI: Array<[RegExp, string]> = [
  [/\b10-CONSENT\b|\b20-AGREEMENTS\b|\b40-RECOVERY\b/i, "the vault"],
  [/\bvault[_ -]?(read|item|ops)\b|\bproton pass\b.*\b(password|item)\b|\brecovery (kit|codes?)\b/i, "the vault"],
  [/\bconsent[_ -](record|ref|token|ledger)s?\b|\bhvs_consent|\bconsent_ref\b|\bself:RSP001:\d{4}/i, "consent records"],
  [/\bNOIZYKIDZ\b|\bchild(ren)?'?s? (data|voice|name|record|photo)s?\b|\bminor'?s? (data|voice|record)s?\b/i, "children (NOIZYKIDZ)"],
  [/\bfamily[_ -](record|file|data|vault|tree)s?\b|\bfamily-mcp\b/i, "family"],
];

export function neverToAi(text: string): string | null {
  for (const [re, what] of NEVER_TO_AI) if (re.test(text)) return what;
  return null;
}

/** Throws unless the URL is a model server on this machine. */
export function assertLocal(url: string): URL {
  let u: URL;
  try { u = new URL(url); } catch { throw new BrainRefusal("not_configured", `not a URL: ${url}`); }
  const host = u.hostname.toLowerCase();
  if (PAID_API_HOSTS.some((h) => host === h || host.endsWith(`.${h}`)))
    throw new BrainRefusal("no_tokens", `refused: ${host} is a paid model API (no tokens: all local and free)`);
  if (!LOOPBACK.has(host))
    throw new BrainRefusal("no_tokens", `refused: ${host} is not this machine (GABRIEL's brain runs on GOD only)`);
  return u;
}

export type ModelTier = "FAST" | "NORM" | "HEAVY";

/** Local models per tier. FAST and NORM use the everyday model; HEAVY the big one if set. */
export function modelFor(tier: ModelTier, env: NodeJS.ProcessEnv = process.env): string {
  const everyday = env.LOCAL_MODEL || "";
  const model = tier === "HEAVY" ? env.LOCAL_HEAVY_MODEL || everyday : tier === "FAST" ? env.LOCAL_FAST_MODEL || everyday : everyday;
  if (!model) throw new BrainRefusal("not_configured", "LOCAL_MODEL is not set: pick one with the red team (services/gabriel-brain/README.md)");
  return model;
}

export interface ChatMessage { role: "system" | "user" | "assistant"; content: string }

export interface BrainOptions {
  url?: string;
  model: string;
  messages: ChatMessage[];
  maxTokens?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

/** One chat call to the local brain. Gates first, then the call. */
export async function chat(opts: BrainOptions): Promise<{ text: string; model: string }> {
  for (const m of opts.messages) {
    if (m.role === "system") continue; // the character prompt is ours, not user material
    const hit = neverToAi(m.content);
    if (hit) throw new BrainRefusal("never_to_ai", `refused: this touches ${hit}, which never goes to any AI model. GABRIEL handles it with plain code, or asks RSP001.`);
  }
  const base = assertLocal(opts.url || process.env.LOCAL_MODEL_URL || DEFAULT_BRAIN_URL).toString().replace(/\/+$/, "");
  const f = opts.fetchImpl || fetch;
  const res = await f(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ model: opts.model, messages: opts.messages, max_tokens: opts.maxTokens ?? 4096, stream: false }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 600_000),
  });
  if (!res.ok) throw new Error(`local brain returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const body = (await res.json()) as { model?: string; choices?: Array<{ message?: { content?: string | null } }> };
  return { text: body.choices?.[0]?.message?.content ?? "", model: body.model || opts.model };
}
