#!/usr/bin/env python3
"""Summarize and optionally patch vulnerable npm dependencies from an OSV-Scanner report.

Used by .github/workflows/security-scan.yml.

Reads an OSV-Scanner JSON report for yarn.lock and prints a Markdown summary of
vulnerable packages. With --apply it also raises affected versions in package.json
to the nearest fixed release:
  - direct dependencies: raises the range in dependencies / devDependencies
  - indirect dependencies: adds or raises a "**/<name>" entry in "resolutions"

Exit codes:
  0 = no vulnerabilities
  2 = vulnerabilities found
  1 = error
"""

from functools import cmp_to_key
import json
from pathlib import Path
import re
import sys

SEMVER_RE = re.compile(r"^(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?")
RANGE_MIN_RE = re.compile(r"\d+(?:\.\d+){0,2}(?:-[0-9A-Za-z.-]+)?")


def parse_semver(value: str | None) -> tuple[int, int, int, str] | None:
    if value is None:
        return None
    cleaned = str(value).strip().lstrip("v")
    match = SEMVER_RE.match(cleaned)
    if not match:
        return None
    return (
        int(match.group(1)),
        int(match.group(2) or 0),
        int(match.group(3) or 0),
        match.group(4) or "",
    )


def cmp_semver(a: str | None, b: str | None) -> int:
    x = parse_semver(a)
    y = parse_semver(b)
    if not x or not y:
        return 0
    for i in range(3):
        if x[i] != y[i]:
            return -1 if x[i] < y[i] else 1
    if x[3] == y[3]:
        return 0
    if not x[3]:
        return 1
    if not y[3]:
        return -1
    return -1 if x[3] < y[3] else 1


def major_version(value: str | None) -> int | None:
    parsed = parse_semver(value)
    return parsed[0] if parsed else None


def range_min(version_range: str) -> str | None:
    match = RANGE_MIN_RE.search(str(version_range))
    return match.group(0) if match else None


def fix_for(vuln: dict, name: str, version: str) -> tuple[bool, str | None]:
    affected = False
    fixed: str | None = None
    for aff in vuln.get("affected") or []:
        pkg = aff.get("package") or {}
        if pkg.get("name") != name or pkg.get("ecosystem") != "npm":
            continue
        if version in (aff.get("versions") or []):
            affected = True
        for rng in aff.get("ranges") or []:
            if rng.get("type") not in ("SEMVER", "ECOSYSTEM"):
                continue
            start: str | None = None
            for ev in rng.get("events") or []:
                if "introduced" in ev:
                    start = ev["introduced"]
                end = ev.get("fixed") if "fixed" in ev else ev.get("last_affected")
                if end is None or start is None:
                    continue
                lower_ok = start == "0" or cmp_semver(version, start) >= 0
                upper_ok = (cmp_semver(version, end) < 0) if "fixed" in ev else (cmp_semver(version, end) <= 0)
                if lower_ok and upper_ok:
                    affected = True
                    if "fixed" in ev and (fixed is None or cmp_semver(ev["fixed"], fixed) < 0):
                        fixed = ev["fixed"]
                start = None
            if start is not None and (start == "0" or cmp_semver(version, start) >= 0):
                affected = True
    return affected, fixed


def main(argv: list[str]) -> int:
    if not argv:
        print("usage: security_fix.py <osv-report.json> [--apply]", file=sys.stderr)
        return 1

    report_path = Path(argv[0])
    apply = "--apply" in argv[1:]

    try:
        raw = report_path.read_text(encoding="utf-8")
        report = json.loads(raw or "{}")
    except (OSError, json.JSONDecodeError) as err:
        print(f"Could not read {report_path}: {err}", file=sys.stderr)
        return 1

    vulnerable: dict[str, dict] = {}
    for result in report.get("results") or []:
        for pkg in result.get("packages") or []:
            info = pkg.get("package") or {}
            name = info.get("name")
            version = info.get("version")
            if info.get("ecosystem") != "npm" or not name or not version:
                continue
            severities = []
            for group in pkg.get("groups") or []:
                try:
                    severities.append(float(group.get("max_severity") or 0))
                except (TypeError, ValueError):
                    pass
            severity = max([0.0, *severities])
            for vuln in pkg.get("vulnerabilities") or []:
                _, fixed = fix_for(vuln, name, version)
                entry = vulnerable.setdefault(name, {"versions": {}, "severity": 0.0})
                entry["severity"] = max(entry["severity"], severity)
                ver_entry = entry["versions"].setdefault(
                    version, {"ids": set(), "fixed": None, "unfixable": False}
                )
                ver_entry["ids"].add(vuln["id"])
                if fixed:
                    if not ver_entry["fixed"] or cmp_semver(fixed, ver_entry["fixed"]) > 0:
                        ver_entry["fixed"] = fixed
                else:
                    ver_entry["unfixable"] = True

    if not vulnerable:
        print("No known vulnerabilities in the website dependencies.")
        return 0

    pkg_path = Path("package.json")
    pkg_json = json.loads(pkg_path.read_text(encoding="utf-8")) if apply else None
    changed: list[str] = []
    manual: list[str] = []

    for name in sorted(vulnerable):
        entry = vulnerable[name]
        versions = list(entry["versions"].items())
        ids = ", ".join(dict.fromkeys(vid for _, v in versions for vid in sorted(v["ids"])))
        sev = f", CVSS {entry['severity']:g}" if entry["severity"] else ""
        ver_list = ", ".join(ver for ver, _ in versions)
        label = f"`{name}` {ver_list} ({ids}{sev})"

        if any(v["unfixable"] for _, v in versions):
            manual.append(f"{label}: no fixed version listed in the advisory yet")
            continue

        fixed_versions = [v["fixed"] for _, v in versions]
        target = sorted(fixed_versions, key=cmp_to_key(cmp_semver))[-1]
        majors = {major_version(v) for v in fixed_versions}
        if len(majors) > 1:
            manual.append(
                f"{label}: vulnerable copies on several major versions (fixes {', '.join(fixed_versions)})"
            )
            continue

        if not apply:
            changed.append(f"{label} → {target}")
            continue

        wanted = f"^{target}"
        touched = False
        for field in ("dependencies", "devDependencies"):
            deps = pkg_json.get(field) or {}
            if name in deps and cmp_semver(range_min(deps[name]), target) < 0:
                deps[name] = wanted
                touched = True

        res = pkg_json.setdefault("resolutions", {})
        for key in list(res):
            if (key == name or key.endswith(f"/{name}")) and cmp_semver(range_min(res[key]), target) < 0:
                res[key] = wanted
                touched = True

        is_direct = bool(
            (pkg_json.get("dependencies") or {}).get(name)
            or (pkg_json.get("devDependencies") or {}).get(name)
        )
        nested = len(versions) > 1 or not is_direct
        if nested and f"**/{name}" not in res:
            res[f"**/{name}"] = wanted
            touched = True

        if touched:
            changed.append(f"{label} → {wanted}")
        else:
            manual.append(
                f"{label}: already pinned to a fixed range, but yarn.lock still resolves a vulnerable version"
            )

    if apply:
        pkg_path.write_text(json.dumps(pkg_json, indent=3) + "\n", encoding="utf-8")

    out: list[str] = []
    if changed:
        out.append("### Fixed automatically" if apply else "### Fixable")
        out.extend(f"- {line}" for line in changed)
        out.append("")
    if manual:
        out.append("### Needs a manual fix")
        out.extend(f"- {line}" for line in manual)
        out.append("")
    print("\n".join(out))
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
