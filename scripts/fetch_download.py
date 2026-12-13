#!/usr/bin/env python3
"""Resolve the newest published BridgePatcher release that carries BridgePatcher.pkg.

GitHub's /releases/latest/download/<file> always targets the newest release even
when that release has no .pkg uploaded yet, which causes a 404. This script
checks recent published non-prerelease releases and writes .vitepress/download.json
for .vitepress/config.mjs. On any API failure it removes download.json so the
site falls back to /releases/latest/download/ without failing the build.

Run locally:
  GITHUB_TOKEN=$(gh auth token) python3 scripts/fetch_download.py
"""

import json
import os
from pathlib import Path
import sys
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / ".vitepress" / "download.json"

REPO = os.environ.get("DOWNLOAD_REPO") or "bridgepatcher/BridgePatcher"
ASSET = os.environ.get("DOWNLOAD_ASSET") or "BridgePatcher.pkg"
TOKEN = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""


def pick_release(releases: list[dict], asset: str = ASSET) -> dict | None:
    candidates = sorted(
        (r for r in releases if not r.get("draft") and not r.get("prerelease") and r.get("published_at")),
        key=lambda r: r["published_at"],
        reverse=True,
    )
    for release in candidates:
        for file_info in release.get("assets") or []:
            if file_info.get("name") == asset and file_info.get("state") == "uploaded":
                return {"tag": release["tag_name"], "url": file_info["browser_download_url"]}
    return None


def fetch_releases() -> list[dict]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "bridgepatcher-website",
    }
    if TOKEN:
        headers["Authorization"] = f"bearer {TOKEN}"
    req = urllib.request.Request(
        f"https://api.github.com/repos/{REPO}/releases?per_page=30",
        headers=headers,
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main() -> int:
    try:
        releases = fetch_releases()
        picked = pick_release(releases)
        if not picked:
            raise RuntimeError(f"no published release of {REPO} has {ASSET}")
        OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
        OUT_JSON.write_text(json.dumps(picked, indent=2) + "\n", encoding="utf-8")
        newest = next((r for r in releases if not r.get("draft") and not r.get("prerelease")), None)
        if newest and newest.get("tag_name") != picked["tag"]:
            print(
                f"::warning::Newest release {newest['tag_name']} has no {ASSET} - "
                f"the download button links to {picked['tag']} instead.",
                file=sys.stderr,
            )
        print(f"Download button: {picked['url']}")
    except Exception as err:
        OUT_JSON.unlink(missing_ok=True)
        print(
            f"::warning::Could not resolve the download link ({err}) - "
            "the button keeps its /releases/latest/download/ link.",
            file=sys.stderr,
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
