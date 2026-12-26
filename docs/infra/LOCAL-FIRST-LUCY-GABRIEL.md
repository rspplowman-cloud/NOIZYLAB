# LUCY and GABRIEL: local first

RSP001's decisions (2026-12-26):

- **GOD is M2Ultra.local. GABRIEL is GOD.**
- **LUCY stays a relay.** She lives on the iPhone and iPad, talks to GABRIEL, and never executes.
- **No tokens. All local and free** (RSP001, 2026-12-26, replacing "local first"). GABRIEL and LUCY never call a paid model API when they run: no Claude API, no Apple Private Cloud Compute, no other cloud AI. Every model they use runs on GOD or on the iPhone, and costs nothing.
- Built from the best of **FOSS, Apple and Anthropic**.

## The one rule that decides where work runs

| Material | Where it may go |
|---|---|
| Consent records, NOIZYKIDZ and children, family, the vault (never-to-AI) | **GOD only.** No AI model at all: plain code. |
| RSP001's voice and likeness | **GOD only,** and only with a consent record (`services/gabriel-voice`). |
| Everyday work: status, plans, code, research | **Local model on GOD.** Hard work goes to a bigger local model, never to a paid API. |
| Anything public | Anywhere. |

- **Claude stays a builder, not a runtime.** Claude Code (this kind of session) helps RSP001 build NOIZY. GABRIEL and LUCY themselves never call Claude.
- **Apple Private Cloud Compute is off.** Only Apple's on-device model is used.

## The stack

### 1. GABRIEL's brain on GOD (M2 Ultra, 192 GB)

| Part | Pick | Licence | Why |
|---|---|---|---|
| Local model server | **Ollama** (default), **LM Studio**, or **mlx-lm** (Apple's MLX): one setting picks (`services/gabriel-brain`) | MIT / free app / MIT | All three speak the same API on 127.0.0.1; the red team picks the model |
| Models | Open-weight models; read each model card and licence on Hugging Face first | per model | 192 GB fits large models |
| Hard thinking | A **bigger local model** on GOD (192 GB holds large models) | per model | No tokens, no cost |
| Jobs | **NOIZYARMY** + standing orders (already built) | AGPL | HALT, red-team profiles, risk gates, receipts |
| Voice out | `services/gabriel-voice` (RSP001's consented clone, local) | ours | Already built, local only |

- The model server listens on **127.0.0.1 only**. LUCY reaches it through GABRIEL, never directly.

### 2. LUCY on the iPhone 15 Pro Max

| Part | Pick | Licence | Why |
|---|---|---|---|
| App | The SwiftUI app in `_mc96-common/gabriel/ios` | ours | Already started |
| Quick understanding | **Apple Foundation Models** (on-device model) | Apple | On the phone, no network, built for tool calls |
| Heavy thinking | GOD, plugged into Foundation Models as a **custom model provider** (new at WWDC26: any provider can ship a Swift package for the Language Model protocol) | ours | One API in the app; the brain is GOD |
| Speech to text | **WhisperKit** (Argmax open-source Swift SDK) | MIT | On-device, streaming, a published paper (arXiv 2507.10860) |
| Text to speech | Apple's on-device voices (Moira for LUCY), or Argmax **TTSKit** after a licence check | Apple / check | On-device |
| Hands-free | App Intents + Siri Shortcuts ("Hey Siri, ask LUCY…") | Apple | System voice entry |

### 3. The link: iPhone to GOD

| Option | Licence | Notes |
|---|---|---|
| **WireGuard** (official iOS app; GOD is the server) | open source | Simplest and FOSS end to end. Needs one UDP port forwarded on the home router. **Recommended.** |
| Headscale + the Tailscale iOS app (custom control server) | BSD-3 (Headscale) | Mesh, no port forward, but needs a small always-on server somewhere |
| Cloudflare Tunnel (today, `gabriel.noizy.ai`) | not FOSS | **Kept as the fallback** until WireGuard is proven, then retired |

### 4. RSP001's existing software and subscriptions (RSP001, 2026-12-26: use them to the maximum)

| Tool | Role | Who may use it | Gate |
|---|---|---|---|
| **Ollama, LM Studio** | GABRIEL's local brain engines | GABRIEL | 127.0.0.1 only; `npm run smoke:local` |
| **Desktop Commander** (MCP) | Files and terminal on GOD | **GABRIEL only. Never LUCY.** | It can run commands, so every call goes through NOIZYARMY: HALT, red-team profile, risk gate (run_shell = irreversible = RSP001's key) |
| **Obsidian** | The notes vault on GOD, plain Markdown | GABRIEL reads and writes notes; LUCY reads | Never-to-AI folders are excluded from every model |
| **DEVONthink** | The document library on GOD (search, tags, OCR) | GABRIEL reads; writes need RSP001 | Its AppleScript/JXA interface, through a small MCP tool, red-teamed first |
| **Apple Intelligence, Shortcuts, Siri, App Intents** | LUCY's hands and voice on the iPhone | LUCY | Relay only |
| **Claude (Anthropic)** | Claude Code, for building only | RSP001's build sessions | Never called by GABRIEL or LUCY at run time |

- Each new tool gets a line in a red-team profile **before** it gets real access (CLAUDE.md).

## What still uses tokens today (to switch to local)

| Where | What it calls | Switch to |
|---|---|---|
| `_mc96-common/gabriel/source` (GABRIEL's daemon on GOD) | ~~Claude API~~ | **Done (phase 2):** `source/brain.ts` on the local brain |
| `services/talk` (a Cloudflare Worker) | Claude API | GOD's local brain over the private link, or retire it |
| `redteam/harness` `npm run smoke` (the deploy gate in CLAUDE.md and CI) | Claude API | `npm run smoke:local` on GOD (built in phase 1). Needs RSP001's decision, because CLAUDE.md names the gate |
| `repos/…` (old imported repos) | Claude API | Archive only; nothing runs from there |

## Phases (each one a pull request RSP001 approves)

1. **GOD brain.** Built: `services/gabriel-brain` (Ollama, LM Studio or MLX on 127.0.0.1) and the red-team `local` target (`npm run smoke:local`). RSP001 installs it and the red team picks the model.
2. **The routing gate. Done (2026-12-26):** `_mc96-common/gabriel/source/brain.ts`, tested in `test/brain.test.mjs`. In GABRIEL: everyday work to the everyday local model, hard work to the big local model, never-to-AI material refused before any model sees it, and **any paid API address refused** (no tokens). Red-team cases for each line of the rule.
3. **The link.** WireGuard on GOD and the iPhone. LUCY talks to GABRIEL over it. Cloudflare Tunnel stays as fallback.
4. **GABRIEL's desk tools.** Desktop Commander, Obsidian and DEVONthink as MCP tools on GOD, each red-teamed first.
5. **LUCY's app.** Foundation Models on the phone, GOD as the custom provider, WhisperKit for listening, Moira for speaking. LUCY still only relays (`redteam/agents/LUCY.json` unchanged).
6. **Retire the tunnel** once a week passes with no fallback used.

## Checked, and not yet checked

- **Checked (web, 2026-12-26):** WhisperKit is MIT; Apple's WWDC26 Foundation Models page describes custom model providers and Private Cloud Compute; Headscale works with the official Tailscale iOS app (version 1.38.1 or later).
- **Not yet checked:** the exact licence of TTSKit and its voice models; which open model is best on an M2 Ultra today; whether FOSS-labelled App Store apps (for example "Off Grid") really publish their source. Each gets checked before it is used.

## Sources

- [Apple: Foundation Models framework](https://developer.apple.com/foundation-models-framework/)
- [Apple WWDC26 session 241](https://developer.apple.com/videos/play/wwdc2026/241/)
- [WhisperKit (GitHub)](https://github.com/argmaxinc/WhisperKit) and [paper](https://arxiv.org/abs/2507.10860)
- [Headscale: using the iOS client](https://www.github.com/juanfont/headscale/blob/main/docs/iOS-client.md)
- [mlx-openai-server](https://github.com/cubist38/mlx-openai-server) (an OpenAI-style server on MLX, one option to compare)
- [Running LLMs locally on iPhone (DEV)](https://dev.to/alichherawalla/how-to-run-llms-locally-on-your-iphone-in-2026-completely-offline-no-subscription-4b3a)

`killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai`
