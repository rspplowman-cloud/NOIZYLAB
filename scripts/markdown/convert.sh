#!/usr/bin/env bash
# Turn every deck and document in a folder into Markdown, so GABRIEL, LUCY and Claude can read it.
# Read-only on the source: it never changes, moves or deletes an original.
#
#   bash scripts/markdown/convert.sh <source folder> [output folder]
#   bash scripts/markdown/convert.sh ~/Documents/Decks              # → ~/NOIZYBEAST/markdown-export/
#
# Converts: .pptx .docx .xlsx .pdf .html (the Apple Notes export is .html).
# Skips a file whose Markdown is already newer, so a second run is fast.
# Writes _index.tsv (date modified, size, source, output) and _failed.txt.
# Uses markitdown (Microsoft, MIT licence), installed in its own venv: see README.md.
# Never commit the output: it stays private on M2Ultra.
# killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai
set -euo pipefail
src="${1:?usage: convert.sh <source folder> [output folder]}"
out="${2:-$HOME/NOIZYBEAST/markdown-export}"
[ -d "$src" ] || { echo "No such folder: $src"; exit 2; }
command -v markitdown >/dev/null || { echo "markitdown not found. Run the setup in scripts/markdown/README.md first."; exit 2; }
src="$(cd "$src" && pwd)"
mkdir -p "$out"; chmod 700 "$out"
index="$out/_index.tsv"; failed="$out/_failed.txt"
printf 'modified\tbytes\tsource\toutput\n' > "$index"; : > "$failed"
done_n=0; skip_n=0; fail_n=0
while IFS= read -r -d '' f; do
  case "$(basename "$f")" in "~\$"*|.*) continue ;; esac     # Office lock files and hidden files
  rel="${f#"$src"/}"; dest="$out/${rel%.*}.md"
  mkdir -p "$(dirname "$dest")"
  if [ -f "$dest" ] && [ "$dest" -nt "$f" ]; then skip_n=$((skip_n+1))
  elif markitdown "$f" -o "$dest" 2>/dev/null; then done_n=$((done_n+1))
  else fail_n=$((fail_n+1)); echo "$rel" >> "$failed"; rm -f "$dest"; continue
  fi
  mod="$(date -r "$f" +%Y-%m-%d 2>/dev/null || echo unknown)"
  size="$(wc -c < "$f" | tr -d ' ')"
  printf '%s\t%s\t%s\t%s\n' "$mod" "$size" "$rel" "${dest#"$out"/}" >> "$index"
done < <(find "$src" -type f \( -iname '*.pptx' -o -iname '*.docx' -o -iname '*.xlsx' -o -iname '*.pdf' -o -iname '*.html' \) -print0)
echo "Converted ${done_n}, already current ${skip_n}, failed ${fail_n}. Output: ${out}"
[ "$fail_n" -eq 0 ] || echo "Failed files are listed in ${failed} (often password-protected or damaged)."
