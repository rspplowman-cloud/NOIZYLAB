#!/usr/bin/env bash
# Fill EMPTY secret lines in an env file with fresh random values. Prints no secret.
# Never overwrites a value that is already set: changing a live key loses data.
#
#   bash make-secrets.sh .env.langfuse
#   bash make-secrets.sh .env.mastodon
#
# After it runs: copy each new value into Proton Pass (VAULT-OPS).
set -euo pipefail
file="${1:?usage: make-secrets.sh <env file>}"
[ -f "$file" ] || { echo "No such file: $file (copy the .example first)"; exit 2; }
chmod 600 "$file"

hex() { openssl rand -hex "$1"; }
filled=0
fill() {  # fill <NAME> <value>; only when the line exists and is empty
  local name="$1" value="$2"
  if grep -qE "^${name}=$" "$file"; then
    # Write through a temp file; the value never appears on a command line shown by ps.
    awk -v n="$name" -v v="$value" 'BEGIN{FS=OFS="="} $1==n && $2=="" {print n "=" v; next} {print}' "$file" > "$file.tmp"
    mv "$file.tmp" "$file"; chmod 600 "$file"
    filled=$((filled+1)); echo "  filled ${name}"
  fi
}

# Langfuse
fill LF_SALT                 "$(hex 32)"
fill LF_ENCRYPTION_KEY       "$(hex 32)"   # must be exactly 64 hex characters
fill LF_NEXTAUTH_SECRET      "$(hex 32)"
fill LF_POSTGRES_PASSWORD    "$(hex 24)"
fill LF_CLICKHOUSE_PASSWORD  "$(hex 24)"
fill LF_MINIO_PASSWORD       "$(hex 24)"
fill LF_REDIS_PASSWORD       "$(hex 24)"
fill LF_ADMIN_PASSWORD       "$(hex 16)"

# Mastodon (SECRET_KEY_BASE: same shape as `rails secret`, 128 hex characters)
fill DB_PASS                                       "$(hex 24)"
fill SECRET_KEY_BASE                               "$(hex 64)"
fill ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY    "$(hex 32)"
fill ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT  "$(hex 32)"
fill ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY          "$(hex 32)"

echo "Done: ${filled} secret(s) filled in ${file}. Now copy them into Proton Pass (VAULT-OPS)."
