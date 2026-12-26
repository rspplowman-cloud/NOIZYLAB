#!/usr/bin/env bash
# move_gabriel_db.sh — copy the HEAVEN consent kernel (D1 "gabriel_db") into a new
# database named gabriel.db (or gabriel-db if Cloudflare refuses the dot).
# Plan and reasons: docs/infra/GABRIEL-DB-MOVE.md
#
# RSP001 runs this on GOD (Warp or Ghostty). Never an agent: this is consent data
# (never-to-AI). One step at a time, in order:
#
#   bash scripts/d1/move_gabriel_db.sh inventory   # read only: tables and row counts
#   bash scripts/d1/move_gabriel_db.sh export      # read only: dump into the encrypted box
#   bash scripts/d1/move_gabriel_db.sh create      # makes the NEW empty database
#   bash scripts/d1/move_gabriel_db.sh import      # writes the dump into the NEW database
#   bash scripts/d1/move_gabriel_db.sh verify      # read only: old and new must match exactly
#
# It NEVER writes to, changes or deletes gabriel_db. The old database stays as it is.
# Switching the Workers to the new database is a separate pull request, after verify.
#
# killSwitchHolder: RSP001 | covenant: 75/25 | canon: noizy.ai

set -euo pipefail
umask 077

OLD="${OLD_DB:-gabriel_db}"
NEW="${NEW_DB:-gabriel.db}"            # set NEW_DB=gabriel-db if Cloudflare refuses the dot
BOX="${BOX:-/Volumes/NOIZY-INHALE/gabriel-db-move}"   # the encrypted disk image (PASSWORD-INHALE-RUNBOOK.md)
WR="${WRANGLER:-npx --yes wrangler@4}"
here="$(cd "$(dirname "$0")" && pwd)"

say()  { printf '• %s\n' "$*"; }
die()  { printf '✗ %s\n' "$*" >&2; exit 1; }
ask()  { read -r -p "  Type YES to $1: " a; [ "$a" = "YES" ] || die "stopped. Nothing was changed."; }

halt() { [ -n "${HALT_URL:-}" ] || die "HALT_URL is not set: treated as halted."; bash "$here/../halt/halt_check.sh" || die "HALT is on or unreachable. Nothing was changed."; }
box()  { [ -d "$(dirname "$BOX")" ] || die "the encrypted box is not open. Open ~/NOIZY-INHALE/inhale.dmg first."; mkdir -p "$BOX"; chmod 700 "$BOX"; }
sql()  { $WR d1 execute "$1" --remote --json --command "$2"; }

# Table names only (no rows), then one count per table. Writes counts-<db>.txt.
counts() {
  local db="$1" out="$BOX/counts-$1.txt" t
  sql "$db" "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name" \
    | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{for(const r of JSON.parse(s)[0].results)console.log(r.name)})' > "$BOX/tables-$db.txt"
  : > "$out"
  while read -r t; do
    [[ "$t" =~ ^[A-Za-z0-9_]+$ ]] || die "unexpected table name: $t"
    printf '%s\t%s\n' "$t" "$(sql "$db" "SELECT COUNT(*) AS n FROM \"$t\"" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s)[0].results[0].n))')" >> "$out"
  done < "$BOX/tables-$db.txt"
  say "row counts for $db → $out"; cat "$out"
}

case "${1:-}" in
  inventory)
    halt; box
    say "Database: $OLD"; $WR d1 info "$OLD"
    say "Time Travel bookmark (a restore point, in case anything goes wrong):"
    $WR d1 time-travel info "$OLD" | tee "$BOX/bookmark-before.txt"
    sql "$OLD" "SELECT type, name FROM sqlite_master WHERE sql LIKE '%VIRTUAL TABLE%'" | tee "$BOX/virtual-tables.txt"
    say "If virtual-tables.txt lists anything, STOP: D1 can't re-import virtual tables (see the plan)."
    counts "$OLD"
    ;;
  export)
    halt; box
    say "Exporting $OLD into the encrypted box. Read only."
    $WR d1 export "$OLD" --remote --output "$BOX/old.sql"
    shasum -a 256 "$BOX/old.sql" | tee "$BOX/old.sql.sha256"
    ;;
  create)
    halt
    say "This creates a NEW, empty database named $NEW. It does not touch $OLD."
    ask "create $NEW"
    $WR d1 create "$NEW" || die "Cloudflare refused \"$NEW\". Run again with NEW_DB=gabriel-db."
    say "Copy the new database_id into docs/infra/GABRIEL-DB-MOVE.md (step 3)."
    ;;
  import)
    halt; box
    [ -f "$BOX/old.sql" ] || die "no export yet: run the export step first."
    shasum -a 256 -c "$BOX/old.sql.sha256" || die "the export changed since it was made. Run export again."
    say "This writes the export into $NEW. $OLD is not touched."
    ask "import into $NEW"
    $WR d1 execute "$NEW" --remote --file "$BOX/old.sql"
    ;;
  verify)
    halt; box
    say "Exporting both again and comparing. Read only."
    $WR d1 export "$OLD" --remote --output "$BOX/verify-old.sql"
    $WR d1 export "$NEW" --remote --output "$BOX/verify-new.sql"
    counts "$OLD" >/dev/null; counts "$NEW" >/dev/null
    if diff -q "$BOX/counts-$OLD.txt" "$BOX/counts-$NEW.txt" >/dev/null && cmp -s "$BOX/verify-old.sql" "$BOX/verify-new.sql"; then
      say "✓ MATCH: every table, every row. Safe to open the switch-over pull request."
    else
      diff "$BOX/counts-$OLD.txt" "$BOX/counts-$NEW.txt" || true
      die "NO MATCH. Do not switch. (If $OLD got new rows since the export, run export, import into a fresh $NEW, and verify again.)"
    fi
    ;;
  *) sed -n 2,18p "$0"; exit 2 ;;
esac
