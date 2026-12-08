# Markdown export: every deck, document and note, readable by GABRIEL

**What:** turns `.pptx`, `.docx`, `.xlsx`, `.pdf` and `.html` (the Apple Notes export) into Markdown.
**Tool:** [markitdown](https://github.com/microsoft/markitdown), Microsoft, **MIT licence**, version **0.1.10** (checked 2026-12-08). Runs locally; no file leaves M2Ultra.

## Set up (once, on M2Ultra, in Warp)

1. `python3 -m venv ~/NOIZYBEAST/.venv-markdown`
2. `source ~/NOIZYBEAST/.venv-markdown/bin/activate`
3. `pip install 'markitdown[pptx,docx,xlsx,pdf]==0.1.10'`

## Run it

1. Check HALT: `bash scripts/halt/halt_check.sh`
2. Activate the venv (step 2 above).
3. Every deck: `bash scripts/markdown/convert.sh ~/Documents` (or the folder that holds the decks).
4. Apple Notes, after `scripts/notes/`: `bash scripts/markdown/convert.sh ~/NOIZYBEAST/notes-export ~/NOIZYBEAST/notes-markdown`
5. Look at `_index.tsv` (date modified, size, file) and `_failed.txt`.

## Rules

- **Read-only on the originals.** It never changes, moves or deletes a source file.
- **The output folder is private** (permissions 700) and **never committed**.
- **Never-to-AI material stays out:** do not point it at folders holding consent records, NOIZYKIDZ, family or the vault.
  If a deck mixes them, move that deck out of the source folder first.
- A second run only converts files changed since the last run.
- Password-protected or damaged files are listed in `_failed.txt`.

`killSwitchHolder: RSP_001 | covenant: 75/25 | canon: noizy.ai`
