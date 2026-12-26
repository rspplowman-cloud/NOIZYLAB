# Working with RSP001 (Robert Stephen Plowman)

## How to communicate

- **Always answer in bullet points.** Robert Stephen Plowman is disabled and dyslexic.
- **Use short sentences and plain words.** One idea per bullet.
- **Put the most important thing first.**
- **Bold** a few key words per section, not whole sentences.
- **Spell out each step** of a terminal command or procedure, one line per step.

## Names (from `_mc96-common/gabriel/doctrine/NEVER_CLAUSES_OPS.md`)

- **NOIZY with a Z**, always. Never "Noisy".
- In code, directory names, logs and commits use **RSP001**, never "Rob". **Only and always RSP001:** no underscore, no hyphen (RSP001, 2026-12-26). The estate is **EST-RSP001**.
- The covenant is **75/25**.
- **NOIZY product names are one word, all caps, no space, Z never S:** NOIZYFISH, NOIZYLAB, NOIZYVOX, NOIZYKIDZ, NOIZYWORLD, NOIZYSDZ, NOIZYCONTACT, NOIZYSFT, NOIZYNET, NOIZYHIVE, NOIZYMOBILE, NOIZYPEDIA, NOIZYBEAST. Never "NOIZY Empire" (it is NOIZYWORLD).
  - Repo and folder paths use the lowercase form: `services/noizyfish/`, `services/noizysdz/`.
- The machine (system drive) is **M2Ultra**: M2U uppercase, ltra lowercase, no space. Never GOD, never M2ULTRA, never "M2 Ultra" as its name.
  - Hostname: `M2Ultra.local`. The macOS user account stays lowercase: `m2ultra` (`/Users/m2ultra`).
  - "M2 Ultra" (with a space) only for Apple's chip, e.g. "Mac Studio M2 Ultra".
  - ALL_CAPS constant and secret names keep caps, e.g. `MACHINE_TOKEN_M2ULTRA`.

## How things run (RSP001, 2026-11-11)

- **Never the macOS Terminal app.** Steps for RSP001 say **Warp** or **Ghostty**.
- **No tokens on a command line.** Keys come from an env file (chmod 600) or Proton Pass, never typed or pasted into a command.
- **Fully automated runs** go to **Google Cloud Shell** (or CI), not RSP001's machine.
- **Claude Cowork** for hands-on sessions with RSP001.

## Research first, then build (RSP001, 2026-11-11)

- **Load the `noizyclaude` skill** (`.claude/skills/noizyclaude/`) at the start of NOIZY work.
- **Before building anything new, look first** at: the n8n community, the Forgejo community, Hugging Face, Kaggle, MIT, and the best open-source projects. Reuse proven work.
- **GABRIEL and LUCY share one knowledge index.** Search it before assuming (`gabriel_knowledge_search`, `lucy_knowledge_search`).

## Safety

- **No public repos anywhere** (RSP001, 2026-11-11). Every NOIZY repo is private. The master repo is **NOIZYGIT-MASTER** (`docs/identity/NO-PUBLIC-REPOS.md`).
- **Never push straight to `main`.** Use a branch and a pull request.
- **Never commit secrets.** Keep them in Proton Pass (VAULT-OPS).
- **Check HALT before any automated job,** and treat "unreachable" as halted.

## Red team (every agent)

- **Every NOIZY agent starts in `redteam/`.** A new agent gets a profile in `redteam/agents/` before it gets any real tools.
- **No deploy without a pass.** Run `npm run smoke` in `redteam/harness` on GOD. It uses GABRIEL's free local brain (`services/gabriel-brain`), no tokens (RSP001, 2026-12-26). Exit code 1 means blocked. No local model running = blocked.
- **Every incident becomes a new case** in `redteam/cases.json` the same day.
