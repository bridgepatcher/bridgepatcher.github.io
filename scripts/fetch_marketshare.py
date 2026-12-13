#!/usr/bin/env python3
"""Fetch desktop OS and macOS version market share from StatCounter Global Stats.

Writes .vitepress/marketshare.json for the market share page (MARKETSHARE.md,
de/MARKETSHARE.md), read at build time by .vitepress/theme/marketshare.data.js.

Covers the last 13 complete months, so the page can show the newest month and
the change against the same month a year earlier.

StatCounter data is licensed under CC BY-SA 3.0 and must be credited with a
link to StatCounter; the page does that.

On any failure the existing marketshare.json (restored from the Actions cache
in CI) is kept, so a StatCounter outage never breaks the build. Without any
file the page shows a "data unavailable" note with links to StatCounter.

Run locally:
  python3 scripts/fetch_marketshare.py
"""

import csv
from datetime import date, datetime, timezone
import io
import json
from pathlib import Path
import sys
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / ".vitepress" / "marketshare.json"

# BridgePatcher sends Safari's user agent everywhere (app, build tools, CI).
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 "
    "(KHTML, like Gecko) Version/26.1 Safari/605.1.15"
)

# key -> (StatCounter statType_hidden, statType, public page)
STATS = {
    "desktop": (
        "os_combined",
        "Operating System",
        "https://gs.statcounter.com/os-market-share/desktop/worldwide",
    ),
    "macos": (
        "macos_version",
        "macOS Version",
        "https://gs.statcounter.com/macos-version-market-share/desktop/worldwide",
    ),
}


def month_range(today: date) -> tuple[str, str]:
    """First and last month (YYYY-MM) of the 13 complete months before today."""
    y, m = today.year, today.month - 1
    if m == 0:
        y, m = y - 1, 12
    return f"{y - 1}-{m:02d}", f"{y}-{m:02d}"


def csv_url(stat: str, stat_label: str, start: str, end: str) -> str:
    params = {
        "device": "Desktop",
        "device_hidden": "desktop",
        "statType_hidden": stat,
        "region_hidden": "ww",
        "granularity": "monthly",
        "statType": stat_label,
        "region": "Worldwide",
        "fromInt": start.replace("-", ""),
        "toInt": end.replace("-", ""),
        "fromMonthYear": start,
        "toMonthYear": end,
        "csv": "1",
    }
    return "https://gs.statcounter.com/chart.php?" + urllib.parse.urlencode(params)


def parse_csv(text: str) -> dict:
    """Parse StatCounter's wide CSV: a "Date" column, then one column per item.

    Returns {"months": [...], "series": {name: [share, ...]}} in month order.
    """
    rows = [r for r in csv.reader(io.StringIO(text.lstrip("﻿"))) if r and any(c.strip() for c in r)]
    if len(rows) < 2 or rows[0][0].strip().lower() != "date":
        raise ValueError(f"unexpected CSV header: {rows[0] if rows else 'empty'}")
    names = [n.strip() for n in rows[0][1:]]
    data = []
    for row in rows[1:]:
        month = row[0].strip()[:7]
        if len(month) != 7 or month[4] != "-":
            raise ValueError(f"unexpected date {row[0]!r}")
        values = []
        for cell in row[1 : len(names) + 1]:
            try:
                values.append(round(float(cell), 2))
            except ValueError:
                values.append(0.0)
        values += [0.0] * (len(names) - len(values))
        data.append((month, values))
    data.sort(key=lambda item: item[0])
    if not data:
        raise ValueError("CSV has no data rows")
    return {
        "months": [month for month, _ in data],
        "series": {name: [values[i] for _, values in data] for i, name in enumerate(names) if name},
    }


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "text/csv,*/*"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8-sig")


def main() -> int:
    start, end = month_range(datetime.now(timezone.utc).date())
    result = {"fetched": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    try:
        for key, (stat, label, page) in STATS.items():
            parsed = parse_csv(fetch(csv_url(stat, label, start, end)))
            parsed["source"] = page
            result[key] = parsed
            latest = parsed["months"][-1]
            print(f"{key}: {len(parsed['series'])} items, {parsed['months'][0]}..{latest}")
    except Exception as err:
        kept = "keeping the previous data" if OUT_JSON.exists() else "the page shows a 'data unavailable' note"
        print(f"::warning::Could not fetch StatCounter market share ({err}) - {kept}.", file=sys.stderr)
        return 0
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
