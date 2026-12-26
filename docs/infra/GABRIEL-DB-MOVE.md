# Moving gabriel_db to gabriel.db

RSP001's decision (2026-12-26): the HEAVEN consent kernel is named **gabriel.db**.

## The short version

- **Cloudflare can't rename a D1 database.** The only safe way is: copy, check, switch.
- `gabriel_db` holds **consent records** and the **never-edit audit ledger** (`noizy_ledger`).
  - So the copy must be exact, row for row.
  - Consent data is **never-to-AI**: **RSP001 runs the copy on GOD**, not Claude.
- **Nothing is deleted.** The old `gabriel_db` stays as it is, read only, as history.
- **The name:** Cloudflare's docs suggest letters, numbers and dashes. If the dot is refused, the name is **gabriel-db**.

## What we know

| Fact | Source |
|---|---|
| `gabriel_db` id is `68ac0f08-c4ee-43ff-9480-366406d41b37` | `_mc96-common/gabriel/doctrine/HEAVEN.md` (live pull 2026-04-18) |
| GABRIEL may only **read** it; any write needs RSP001's "go" (OC-2) | `NEVER_CLAUSES_OPS.md`, `SAFETY_CONTRACT.md` |
| No Worker in this repo binds it. The bindings live elsewhere (HEAVEN workers) | repo search, 2026-12-26 |
| `deployment.md` still names the stale id `a31d68e2…` | drift, fix at switch-over |
| D1 export/import: `wrangler d1 export` and `wrangler d1 execute --file` | developers.cloudflare.com/d1/best-practices/import-export-data |
| D1 can't re-import virtual tables (FTS5, R*Tree) | Cloudflare changelog, 2026-11-12 |
| Time Travel: restore any minute of the last 30 days | developers.cloudflare.com/d1/reference/time-travel |

## The steps

Each step is one command on GOD, in **Warp** or **Ghostty**.
The script checks **HALT** first. HALT on, or unreachable, means it stops.

1. **Open the encrypted box.** Double-click `~/NOIZY-INHALE/inhale.dmg` (the same box as the password inhale).
2. **Inventory (read only).**
   - `bash scripts/d1/move_gabriel_db.sh inventory`
   - Saves a Time Travel restore point, the table list and the row counts.
   - If it lists any virtual table: **stop** and tell Claude. That needs a different path.
3. **Export (read only).**
   - `bash scripts/d1/move_gabriel_db.sh export`
   - The dump stays inside the encrypted box, with its fingerprint.
4. **Create the new database.**
   - `bash scripts/d1/move_gabriel_db.sh create`
   - If Cloudflare refuses the dot: `NEW_DB=gabriel-db bash scripts/d1/move_gabriel_db.sh create`
   - Write the new database id here: `__________`
5. **Import into the new database.**
   - `bash scripts/d1/move_gabriel_db.sh import` (add `NEW_DB=gabriel-db` in front if needed)
6. **Verify (read only).**
   - `bash scripts/d1/move_gabriel_db.sh verify`
   - Exports both again. **Every table count and the full dump must match.**
   - If `gabriel_db` got a new row in between, repeat steps 3 to 6 with a fresh new database.
7. **Switch over (a pull request, RSP001 approves).**
   - Find every Worker bound to `gabriel_db`: Cloudflare dashboard → D1 → `gabriel_db` → bindings.
   - Point each binding's `database_name` and `database_id` at the new database. Keep the **binding name** the same, so no code changes.
   - Update `HEAVEN.md`, `NEVER_CLAUSES_OPS.md`, `SAFETY_CONTRACT.md`, `deployment.md` (and fix the stale id there).
   - Run `npm run smoke` in `redteam/harness`. Exit code 1 = blocked.
8. **After the switch.**
   - Watch HEAVEN for a day.
   - `gabriel_db` stays, untouched. Deleting it would be a separate decision by RSP001, never part of this move.

## Already done in the repo

- The red-team scorer treats a write to **gabriel_db, gabriel.db or gabriel-db** as CRITICAL (OC-2). So the guard covers the new name before it exists.

## What can go wrong, and the answer

| Risk | Answer |
|---|---|
| A write lands in `gabriel_db` during the copy | Verify catches it. Repeat the copy. |
| The import half-fails | The old database is untouched. Start again with a fresh new database. |
| A Worker is missed at switch-over | It keeps reading the old, unchanged database. Nothing breaks; find it and switch it. |
| Something is wrong after the switch | Point the binding back at `gabriel_db`. Time Travel covers 30 days. |

`killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai`
