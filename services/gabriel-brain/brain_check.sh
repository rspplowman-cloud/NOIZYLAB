#!/usr/bin/env bash
# brain_check.sh — is GABRIEL's local brain up, and only on this machine?
# Read only. Run on GOD:  bash services/gabriel-brain/brain_check.sh
set -uo pipefail
[ -f "$HOME/.noizy/brain.env" ] && { set -a; . "$HOME/.noizy/brain.env"; set +a; }
URL="${LOCAL_MODEL_URL:-http://127.0.0.1:11434/v1}"
port="$(printf '%s' "$URL" | sed -E 's#^[a-z]+://[^:/]+:([0-9]+).*#\1#')"
host="$(printf '%s' "$URL" | sed -E 's#^[a-z]+://([^:/]+).*#\1#')"
ok=0
case "$host" in 127.0.0.1|localhost) echo "✓ URL is on this machine ($URL)";; *) echo "✗ URL is not local: $URL"; ok=1;; esac
if command -v lsof >/dev/null; then
  listen="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN 2>/dev/null | awk 'NR>1{print $9}' | sort -u)"
  if [ -z "$listen" ]; then echo "✗ nothing is listening on port $port (is ${GABRIEL_BRAIN_ENGINE:-the engine} running?)"; ok=1
  elif printf '%s\n' "$listen" | grep -qvE '^(127\.0\.0\.1|\[::1\]|localhost):'; then
    echo "✗ port $port is open beyond this machine: $listen"; echo "  Ollama: unset OLLAMA_HOST. LM Studio: turn off 'Serve on Local Network'."; ok=1
  else echo "✓ port $port listens on this machine only"; fi
fi
models="$(curl -fsS --max-time 10 "$URL/models" 2>/dev/null)" && echo "✓ engine answers; models: $(printf '%s' "$models" | grep -oE '"id": *"[^"]*"' | sed -E 's/.*"([^"]*)"$/\1/' | tr '\n' ' ')" || { echo "✗ no answer from $URL/models"; ok=1; }
[ -n "${LOCAL_MODEL:-}" ] && echo "• chosen model: $LOCAL_MODEL" || echo "• LOCAL_MODEL is not set yet (pick one after the red-team run)"
exit $ok
