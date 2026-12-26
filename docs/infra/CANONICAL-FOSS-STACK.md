# The canonical FOSS stack

RSP001's decision (2026-12-26): **Ghost, Chronos, Baserow, RustDesk, Playwright, Python, n8n and Forgejo** are the canonical tools for **NOIZYBEAST.IDE, NOIZYLAB.CA and NOIZYFISH.IO**.

- **Local first:** everything runs on **GOD (M2Ultra.local)** unless it must face the public web.
- **Every tool starts in `redteam/`:** a profile line and a pass before it touches real data (CLAUDE.md).
- **No secrets in git.** Admin passwords and keys live in Proton Pass (VAULT-OPS).

## The tools

| Tool | Job | Licence | Runs on | Who reaches it | Notes |
|---|---|---|---|---|---|
| **Forgejo** | Canonical git: every NOIZY repo, issues, CI (Forgejo Actions) | GPL-3.0+ | GOD | RSP001, GABRIEL; LUCY reads | GitHub becomes the mirror, not the source (matches NO-PUBLIC-REPOS.md: all private) |
| **n8n** | Workflows and glue between apps | **Sustainable Use Licence (fair-code, not OSI open source)** | GOD | GABRIEL dispatches; RSP001 edits | Free to self-host for our own use. Every workflow checks HALT first. Import community templates before writing new ones |
| **Python** | Scripts, data work, the MLX brain | PSF | GOD | GABRIEL | One venv per service under `~/.noizy/` |
| **Playwright** | Browser automation and site tests | Apache-2.0 | GOD and CI | GABRIEL | Tests the three sites; never logs into a real account without RSP001's go |
| **Baserow** | Tables and forms (no-code database) | MIT (core) | GOD | RSP001, GABRIEL | Never-to-AI material stays out unless a table is marked private and no model reads it |
| **Ghost** | Publishing: blogs and newsletters for the sites | MIT | GOD; the public site through Cloudflare | Public reads; admin only from inside (WireGuard) | The only tool that faces the public web |
| **RustDesk** | Remote control of GOD from RSP001's own devices | AGPL-3.0 | Our **own** relay on GOD (hbbs/hbbr) | **RSP001 only** | Full control of GOD = the biggest key in the house. Own relay, never the public one; reachable only over WireGuard; 2FA; GABRIEL and LUCY never use it |
| **Chronos** | **To confirm** (see below) | — | — | — | — |

## The three homes

| Name | What it is | Stack |
|---|---|---|
| **NOIZYBEAST.IDE** | GOD as the build machine: code, agents, tools | Forgejo, Python, Playwright, n8n, the local brain, Desktop Commander |
| **NOIZYLAB.CA** | The NOIZYLAB public site | Ghost (public), Baserow (behind), Playwright tests |
| **NOIZYFISH.IO** | The NOIZYFISH public site | Ghost (public), Baserow (behind), Playwright tests |

- `noizylab.ca` is already in the repo's records. `noizyfish.io` is not: check it is registered to RSP001 before building on it.
- `.ide` is not a public web ending, so NOIZYBEAST.IDE is read here as the name of the build machine, not a website.

## This changes an older rule

- `docs/infra/M2Ultra-CLOUD-NODE.md` (2026-10-15, "ALL CLOUD NOW") said: no web server, database or scheduler on M2Ultra, and n8n moved off it.
- Today's decisions (local first; this stack) **replace that part.** Cloudflare stays for the public edge (Ghost sites, HALT, Workers) and as the fallback link.
- Each service still runs at **rain** priority with Docker CPU and memory limits (`LIGHTNING_AND_RAIN.md`), so voice and GABRIEL never wait.

## Order to bring them in (each one a pull request)

1. **Forgejo** (the source of truth for everything else).
2. **n8n** (with HALT in every workflow).
3. **Baserow**.
4. **Ghost** for NOIZYLAB.CA, then NOIZYFISH.IO.
5. **RustDesk** own relay, after the WireGuard link (phase 3 of `LOCAL-FIRST-LUCY-GABRIEL.md`).
6. **Playwright** tests for both sites in CI.

## Not yet checked

- The exact current licence text of each tool, read from its own repository before install.
- Which **Chronos** is meant.

`killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai`
