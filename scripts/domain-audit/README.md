# Domain audit

**What:** for every NOIZY domain, who the registrar is, when it expires, where its DNS and mail point, and whether SPF and DMARC are set.
**How:** public lookups only. RDAP (the registry's own record) and DNS over HTTPS (Cloudflare 1.1.1.1). No login, no key, nothing changed.

## Run it (M2Ultra, Warp)

1. `python3 scripts/domain-audit/audit.py` → one line per domain.
2. `python3 scripts/domain-audit/audit.py --json ~/NOIZYBEAST/domains.json` → full detail.
3. Add a domain: edit `DOMAINS` at the top of `audit.py`.

## Read the result

- `FREE` means **not registered**: anyone can buy it.
- Owner names are hidden by privacy rules. A registered domain is not proof it is yours: check the date and your registrar account.
- Run it monthly, and after any DNS change.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`

## The `ms` column

- Shows Microsoft 365 traces: a tenant ownership record (`MS=ms...`) or autodiscover pointing at Outlook.
- `-` means none. After the GoDaddy clean-up, every domain except a live Microsoft 365 one should show `-`.
- Steps: `docs/domains/GODADDY-M365-AND-INFOMANIAK-MOVE.md`.
