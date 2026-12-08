# The enterprise stack: Langfuse, Mastodon and PyRIT on M2Ultra

**For:** RSP_001. **Written:** 2026-12-08. **Map of the whole business:** `docs/enterprise/FERRIS-WHEEL.md`.
**Adds to** the base stack in `README.md` (n8n, Qdrant, Forgejo, cloudflared). Start the base stack first: it makes the `noizy-mesh` network.

---

## What each part does, and where

| Part | Job | Local address | Public address (via the Tunnel) |
|---|---|---|---|
| **Langfuse** | Traces every AI call: quality, cost, prompts, evals | `127.0.0.1:3100` | `https://trace.noizylab.ca` |
| Langfuse media | File uploads for traces | `127.0.0.1:9090` | `https://trace-media.noizylab.ca` |
| **Mastodon** | NOIZY's own fediverse server, **one account only** | `127.0.0.1:3200` (web), `:4000` (streaming) | `https://social.noizy.ai` |
| **PyRIT** | Generated attacks on every agent | none (a tool, not a service) | none |

- **Every port binds to 127.0.0.1.** Nothing is open to the network.
- **Each stack has its own private network** for its database and cache. Only the front doors join `noizy-mesh`.
- **Versions are pinned** and were checked on 2026-12-08: Langfuse **4.95.0**, Mastodon **v5.0.0**, PyRIT **1.2.1**.
- **Compose refuses to start** if any version, folder or secret is missing. Nothing falls back to a default password.

## Before you start

1. **Check HALT.** If it is set or unreachable, stop.
2. **Check the base stack is up:** `docker compose ps` in this folder.
3. **Check free memory.** These two stacks are limited to about **31 GB together**. The Langfuse database (ClickHouse) is the largest.
4. **Decide two names** (they are hard to change later): the Langfuse admin email, and the Mastodon domain (`social.noizy.ai` proposed). See `FERRIS-WHEEL.md` §6.

## Langfuse: start it

1. In Warp: `cd ~/NOIZYLAB/infra/m2ultra`
2. Make the settings file: `cp .env.langfuse.example .env.langfuse`
3. Fill the secrets (prints nothing): `bash make-secrets.sh .env.langfuse`
4. Open `.env.langfuse` in a text editor. Fill in:
   - `LF_DATA_DIR`: a folder on M2Ultra for Langfuse data.
   - `LF_ADMIN_EMAIL`: the decided address.
   - `LF_MINIO_TAG`: the pinned digest (the steps are in the file).
5. Copy every secret from the file into **Proton Pass (VAULT-OPS)**.
6. Check it reads correctly: `docker compose -f compose.langfuse.yml --env-file .env.langfuse config -q`
7. Start it: `docker compose -f compose.langfuse.yml --env-file .env.langfuse up -d`
8. Open `http://127.0.0.1:3100`. Sign in with `LF_ADMIN_EMAIL` and `LF_ADMIN_PASSWORD`.
9. Change that password at once in the Langfuse settings.

## Mastodon: start it

1. Make the settings file: `cp .env.mastodon.example .env.mastodon`
2. Fill the secrets (prints nothing): `bash make-secrets.sh .env.mastodon`
3. Open `.env.mastodon`. Fill in `MD_DATA_DIR`, `LOCAL_DOMAIN` and the `SMTP_` lines.
4. Make the web-push keys:
   1. `docker compose -f compose.mastodon.yml --env-file .env.mastodon run --rm mastodon-web bundle exec rails mastodon:webpush:generate_vapid_key`
   2. It prints two lines. Paste them into `.env.mastodon` as `VAPID_PRIVATE_KEY` and `VAPID_PUBLIC_KEY`.
5. Copy every secret into **Proton Pass (VAULT-OPS)**.
6. Make the database: `docker compose -f compose.mastodon.yml --env-file .env.mastodon run --rm mastodon-web bundle exec rails db:setup`
7. Start it: `docker compose -f compose.mastodon.yml --env-file .env.mastodon up -d`
8. Make the one account (Owner role):
   `docker compose -f compose.mastodon.yml --env-file .env.mastodon exec mastodon-web bin/tootctl accounts create rsp001 --email <decided address> --confirmed --role Owner`
9. It prints a first password. Save it in Proton Pass. Change it after the first sign-in.

## Cloudflare Tunnel: three new public names

In Cloudflare: **Zero Trust → Networks → Tunnels → your tunnel → Public hostnames**. Add, in this order:

1. `trace.noizylab.ca` → `http://langfuse-web:3000`
2. `trace-media.noizylab.ca` → `http://lf-minio:9000`
3. `social.noizy.ai`, **path** `api/v1/streaming` → `http://mastodon-streaming:4000`
4. `social.noizy.ai` (no path) → `http://mastodon-web:3000`

- Rule 3 must sit **above** rule 4, so live updates reach the streaming server.
- Protect `trace.noizylab.ca` with **Cloudflare Access** (only RSP_001's login). Mastodon stays public: that is its job.

## Wiring the rest

- **GABRIEL, LUCY, NOIZYARMY → Langfuse:** each sends its traces with the Langfuse SDK (public and secret keys from the Langfuse project settings, kept in Proton Pass). **Not wired yet.**
- **n8n → Langfuse:** workflows that call a model send a trace. **Not wired yet.**
- **n8n → Mastodon:** a posting workflow, **approval required for every post** (lightning before rain). **Not built yet.**
- **PyRIT → Ollama, traced in Langfuse:** `redteam/pyrit/README.md`.
- **Never in Langfuse traces:** consent records, NOIZYKIDZ, family, vault. Strip them before a trace is sent.

## Forgejo: the perfect clone of every repo

Already built in `scripts/sovereign-git/`. Two changes today:

- **The list** now has THE-GATHERED and the RSPNOIZY profile repo (16 repos).
- **Mirror names:** a name used by two GitHub owners now gets the owner added, so neither copy is skipped.
  - Example: `FISHMUSICINC--RSPNOIZY` and `FISHMUSICINC--rspplowman-cloud`.
  - If an older run already made a plain `NOIZY/FISHMUSICINC` or `NOIZY/NOIZYLAB`, keep it until the new mirrors are checked, then archive it.

Run it: `scripts/sovereign-git/README.md`, steps 7 and 8.

## Stop everything

1. `docker compose -f compose.mastodon.yml --env-file .env.mastodon down`
2. `docker compose -f compose.langfuse.yml --env-file .env.langfuse down`
3. Data stays in `MD_DATA_DIR` and `LF_DATA_DIR`.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
