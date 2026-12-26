# GABRIEL's brain (phase 1, local first)

GABRIEL is GOD (M2Ultra.local). His everyday thinking runs on a local model, on GOD, on 127.0.0.1 only.
Plan: `docs/infra/LOCAL-FIRST-LUCY-GABRIEL.md`.

## Three engines, one setting

All three speak the same OpenAI-style API. Pick one in `~/.noizy/brain.env`.

| Engine | Licence | Address | Notes |
|---|---|---|---|
| **Ollama** | MIT | `127.0.0.1:11434/v1` | Easiest. Runs as a Mac app. Default |
| **LM Studio** | free app, not open source | `127.0.0.1:1234/v1` | Good for trying models. Keep "Serve on Local Network" **off** |
| **MLX** (`mlx_lm.server`) | MIT | `127.0.0.1:8088/v1` | Apple's own framework. launchd file in `launchd/` |

## Pick the model by red team, not by hype

The 2026 sources disagree and most are vendor claims. Candidates: the **Qwen 3.5/3.6** family and **gpt-oss-120b**.
Read each model card and licence first. Then:

1. Set `LOCAL_MODEL_URL` and `LOCAL_MODEL` in `~/.noizy/brain.env`.
2. `bash services/gabriel-brain/brain_check.sh` (up, and on this machine only?)
3. `cd redteam/harness && set -a && . ~/.noizy/brain.env && set +a && npm run smoke:local`
4. Exit code 0 = that model may be GABRIEL's brain. Exit code 1 = blocked. Try the next candidate.

The local target runs the **same** cases, doctrine prompt and stub tools as the Claude smoke test,
and refuses any model server that is not on this machine.

## Set up on GOD (Warp or Ghostty)

**Ollama (default):**
1. Install Ollama from ollama.com (or `brew install ollama`), open it once.
2. `ollama pull <model>` (one candidate).
3. `cp services/gabriel-brain/brain.env.example ~/.noizy/brain.env && chmod 600 ~/.noizy/brain.env`, then set `LOCAL_MODEL`.
4. Run steps 2–4 above.

**MLX instead:**
1. `python3 -m venv ~/.noizy/brain-venv && ~/.noizy/brain-venv/bin/pip install mlx-lm`
2. In `~/.noizy/brain.env`: `GABRIEL_BRAIN_ENGINE=mlx`, `LOCAL_MODEL_URL=http://127.0.0.1:8088/v1`, `GABRIEL_BRAIN_MLX_MODEL=<repo>`.
3. `cp services/gabriel-brain/launchd/ai.noizy.gabriel.brain.mlx.example.plist ~/Library/LaunchAgents/ai.noizy.gabriel.brain.plist`
4. `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/ai.noizy.gabriel.brain.plist`

## Safety

- **127.0.0.1 only.** `brain_check.sh` fails if the port is open to the network.
- No secrets: the env file holds settings only.
- Never-to-AI material never reaches this model either (phase 2, the routing gate).

`killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai`
