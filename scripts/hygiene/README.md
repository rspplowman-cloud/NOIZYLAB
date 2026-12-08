# Hygiene check: keeps the repo clean

**What:** one read-only script, `check.py`. It runs on every pull request (`.github/workflows/hygiene.yml`).
**Fails when:**
- A doc in `docs/`, or a component README, is missing from `docs/README.md`.
- A junk file is committed (`.DS_Store`, backups, logs, `node_modules`).
- A string looks like a secret (API key, private key). Real keys live in **Proton Pass (VAULT-OPS)**.
- An archived file in `repos/` is an exact copy of another file there.

## Run it

1. In Warp: `cd ~/NOIZYLAB`
2. `python3 scripts/hygiene/check.py`
3. It prints each problem. `0 problem(s)` means clean.

## Fix a failure

- **Not in the index:** add one line for the doc to `docs/README.md`, in the right area.
- **Junk:** `git rm --cached <file>`.
- **Secret:** remove it, then **change the key at once** (it is in git history now).
- **Archived duplicate:** `git rm` the archived copy. Record it in `repos/noizylab-io/DEDUPE-2026-12-08.tsv`.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
