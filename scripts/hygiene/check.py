#!/usr/bin/env python3
"""Repo hygiene check. Read-only. Exit 1 on any problem.

1. Every doc in docs/ and every component README is listed in docs/README.md.
2. No junk files (.DS_Store, editor backups, logs, node_modules, __pycache__).
3. No secret-shaped strings (API keys, private keys).
4. No archived copy in repos/ that is byte-identical to another file in repos/.

Run from the repo root:  python3 scripts/hygiene/check.py
"""
import collections, hashlib, re, subprocess, sys

def tracked(*pats):
    out = subprocess.run(["git", "ls-files", *pats], capture_output=True, text=True, check=True).stdout
    return [f for f in out.split("\n") if f]

problems = []

# 1. Docs index
index = open("docs/README.md", encoding="utf-8").read()
skip_readme = re.compile(r"^(repos|docs|_mc96-common/gabriel/(agents|skills|meta|doctrine))/")
for f in tracked("docs"):
    if f == "docs/README.md" or not f.endswith(".md"):
        continue
    if f[len("docs/"):] not in index:
        problems.append(f"not in docs/README.md: {f}")
for f in tracked("*/README.md"):
    if skip_readme.match(f):
        continue
    if f not in index:
        problems.append(f"not in docs/README.md: {f}")

# 2. Junk
junk = re.compile(r"(^|/)(\.DS_Store|Thumbs\.db|node_modules/|__pycache__/)|(\.swp|\.bak|\.orig|\.pyc|~)$")
problems += [f"junk file: {f}" for f in tracked() if junk.search(f)]

# 3. Secrets (patterns only; real keys live in Proton Pass)
secret = r"(sk-ant-[A-Za-z0-9_-]{20}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30}|xox[abpr]-[0-9]{6}|-----BEGIN [A-Z ]*PRIVATE KEY-----)"
hits = subprocess.run(["git", "grep", "-nIE", secret, "--", ".", ":!scripts/hygiene/check.py"],
                      capture_output=True, text=True).stdout.strip()
if hits:
    problems += [f"secret-shaped string: {h.split(':')[0]}:{h.split(':')[1]}" for h in hits.split("\n")]

# 4. Archived duplicates in repos/
arch = re.compile(r"/(archive|downloads-backup|root_backup|imports_[^/]*)/")
groups = collections.defaultdict(list)
for f in tracked("repos"):
    data = open(f, "rb").read()
    if data.strip():
        groups[hashlib.sha256(data).hexdigest()].append(f)
for fs in groups.values():
    if len(fs) > 1:
        problems += [f"archived duplicate: {f}" for f in fs if arch.search(f)]

for p in problems:
    print("  " + p)
print(f"hygiene: {len(problems)} problem(s)")
sys.exit(1 if problems else 0)
