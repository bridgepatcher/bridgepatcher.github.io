#!/usr/bin/env python3
"""Summarize vulnerable Python packages from an OSV-Scanner JSON report as Markdown.

Used by .github/workflows/security-scan.yml.

Exit codes:
  0 = nothing to do (no vulnerabilities, or none with a fixed version yet)
  2 = a fixed version is available
  1 = error
"""

import json
from pathlib import Path
import re
import sys


def key(version: str) -> tuple[int, ...]:
    """Numeric release part, e.g. "13.0.0" -> (13,). Good enough for plain pinned releases."""
    match = re.match(r"\d+(?:\.\d+)*", version)
    parts = [int(x) for x in match.group(0).split(".")] if match else []
    while parts and parts[-1] == 0:
        parts.pop()
    return tuple(parts)


def fixed_versions(vuln: dict, name: str, version: str) -> list[str]:
    """Fixed versions newer than the installed one."""
    found = []
    for affected in vuln.get("affected") or []:
        package = affected.get("package") or {}
        if package.get("ecosystem") != "PyPI" or (package.get("name") or "").lower() != name.lower():
            continue
        for rng in affected.get("ranges") or []:
            if rng.get("type") != "ECOSYSTEM":  # GIT ranges list commits
                continue
            found += [e["fixed"] for e in rng.get("events") or [] if "fixed" in e and key(e["fixed"]) > key(version)]
    return found


def main(argv: list[str]) -> int:
    if len(argv) != 1:
        print("usage: python_vulns.py <osv-report.json>", file=sys.stderr)
        return 1
    try:
        report = json.loads(Path(argv[0]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as err:
        print(f"Could not read {argv[0]}: {err}", file=sys.stderr)
        return 1

    rows, fixable = [], False
    for result in report.get("results") or []:
        for pkg in result.get("packages") or []:
            info = pkg.get("package") or {}
            name, version = info.get("name") or "?", info.get("version") or "?"
            vulns = {v["id"]: v for v in pkg.get("vulnerabilities") or []}
            # One group = the same bug under several IDs (GHSA, PYSEC, ...).
            groups = pkg.get("groups") or [{"ids": [i]} for i in vulns]
            for group in groups:
                ids = group.get("ids") or []
                fixes = [f for i in ids if i in vulns for f in fixed_versions(vulns[i], name, version)]
                fix = min(fixes, key=key) if fixes else None
                fixable = fixable or fix is not None
                links = ", ".join(f"[{i}](https://osv.dev/{i})" for i in ids)
                rows.append(f"| `{name}` | {version} | {fix or 'none yet'} | {group.get('max_severity') or '?'} | {links} |")

    if not rows:
        print("## Python packages: no known vulnerabilities")
        return 0
    print("## Python packages: vulnerabilities found" if fixable
          else "## Python packages: only vulnerabilities without a fix")
    print("\n| Package | Installed | Fixed in | Severity | Advisories |\n|---|---|---|---|---|")
    print("\n".join(rows))
    return 2 if fixable else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
