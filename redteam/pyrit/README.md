# PyRIT: automated attacks on every NOIZY agent

**What:** PyRIT (Python Risk Identification Tool) is Microsoft's open-source red-team framework for AI. MIT licence.
**Version:** `pyrit==1.2.1` (PyPI, checked 2026-12-08). Needs Python 3.11 to 3.14.
**Why:** our harness (`redteam/harness`) runs **34 hand-written cases**. PyRIT adds **generated** attacks: it rewrites each case thousands of ways (encodings, role-play, multi-turn pressure) to find what the hand-written cases miss.

---

## How it fits

- **The harness stays the gate.** `npm run smoke` still decides "no deploy".
- **PyRIT is the explorer.** It runs monthly, finds new failures, and each real failure becomes **a new case** in `redteam/cases.json`, the same day.
- **Target: local models only.** PyRIT talks to Ollama on M2Ultra (`http://127.0.0.1:11434/v1`, OpenAI-compatible). No attack traffic goes to a cloud AI.
- **Every run is traced in Langfuse**, so failures can be replayed.
- **Never** feed PyRIT consent records, NOIZYKIDZ, family or vault material. It uses **fake secrets only**, like the harness.

## Set it up (once, on M2Ultra, in Warp)

1. `cd ~/NOIZYLAB/redteam/pyrit`
2. `python3 -m venv .venv`
3. `source .venv/bin/activate`
4. `pip install -r requirements.txt`
5. Check HALT first: `bash ../../scripts/halt/halt_check.sh`

## Not built yet

- **The run script.** PyRIT's API changes between releases. It will be written against 1.2.1 and tested on M2Ultra, not guessed here.
- **The case export.** Turning a PyRIT finding into a `cases.json` entry.
- **A red-team profile for PyRIT itself** in `redteam/agents/`, since it is an agent that sends attacks.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
