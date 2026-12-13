#!/usr/bin/env python3
"""Mirror BridgePatcher GitHub Discussions and Issues into VitePress data and RSS feeds.

Every list places pinned items first (in pin order), followed by newest open items.
Closed discussions and issues are omitted so closing one removes it from the site.

  /announcements/  Open discussions in ANNOUNCEMENTS_CATEGORY (default "announcements")
                   authored by a maintainer (OWNER, MEMBER, or COLLABORATOR).
  /discussions/    All other open discussions (other categories, plus non-maintainer
                   posts in Announcements).
  /issues/         Open issues.

Writes (all git-ignored build artifacts):
  .vitepress/announcements.json  /announcements/ pages and sidebar
  public/announcements.xml       RSS 2.0 feed for announcements
  public/notify.json             Newest announcements for public/notify-sw.js
  .vitepress/discussions.json    /discussions/ pages and sidebar
  public/discussions.xml         RSS 2.0 feed for discussions
  .vitepress/issues.json         /issues/ pages and sidebar
  public/issues.xml              RSS 2.0 feed for issues

Run locally:
  GITHUB_TOKEN=$(gh auth token) python3 scripts/fetch_announcements.py
"""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from email.utils import format_datetime
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.request

ROOT = Path(__file__).resolve().parent.parent
OUT_JSON = ROOT / ".vitepress" / "announcements.json"
OUT_FEED = ROOT / "public" / "announcements.xml"
OUT_NOTIFY = ROOT / "public" / "notify.json"
OUT_DISCUSSIONS_JSON = ROOT / ".vitepress" / "discussions.json"
OUT_DISCUSSIONS_FEED = ROOT / "public" / "discussions.xml"
OUT_ISSUES_JSON = ROOT / ".vitepress" / "issues.json"
OUT_ISSUES_FEED = ROOT / "public" / "issues.xml"

REPO = os.environ.get("ANNOUNCEMENTS_REPO") or "bridgepatcher/BridgePatcher"
CATEGORY = os.environ.get("ANNOUNCEMENTS_CATEGORY") or "announcements"
LIMIT = int(os.environ.get("ANNOUNCEMENTS_LIMIT") or 100)
DISCUSSIONS_LIMIT = int(os.environ.get("DISCUSSIONS_LIMIT") or 300)
MAINTAINER_ROLES = {"OWNER", "MEMBER", "COLLABORATOR"}
TOKEN = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""

SITE_URL = "https://bridgepatcher.github.io/"
SITE_TITLE = "BridgePatcher"
OWNER, NAME = REPO.split("/", 1)

GRAPHQL_ATTEMPTS = 4
COMMENT_CONCURRENCY = 5

CATEGORIES_QUERY = """
query ($owner: String!, $name: String!) {
  repository(owner: $owner, name: $name) {
    discussionCategories(first: 100) { nodes { id name slug } }
  }
}"""

DISCUSSION_FIELDS = """
fragment AnnouncementFields on Discussion {
  id
  number
  title
  url
  closed
  createdAt
  updatedAt
  lastEditedAt
  bodyHTML
  bodyText
  author { login url }
  authorAssociation
  category { name slug }
  comments { totalCount }
}"""

DISCUSSION_COMMENT_FIELDS = """
fragment DiscussionReplyFields on DiscussionComment {
  url
  createdAt
  lastEditedAt
  isMinimized
  bodyHTML
  author { login url }
}"""

DISCUSSION_COMMENTS_QUERY = f"""
query ($id: ID!, $after: String) {{
  node(id: $id) {{
    ... on Discussion {{
      comments(first: 50, after: $after) {{
        pageInfo {{ hasNextPage endCursor }}
        nodes {{
          id
          isAnswer
          ...DiscussionReplyFields
          replies(first: 50) {{
            pageInfo {{ hasNextPage endCursor }}
            nodes {{ ...DiscussionReplyFields }}
          }}
        }}
      }}
    }}
  }}
}}
{DISCUSSION_COMMENT_FIELDS}"""

MORE_REPLIES_QUERY = f"""
query ($id: ID!, $after: String) {{
  node(id: $id) {{
    ... on DiscussionComment {{
      replies(first: 50, after: $after) {{
        pageInfo {{ hasNextPage endCursor }}
        nodes {{ ...DiscussionReplyFields }}
      }}
    }}
  }}
}}
{DISCUSSION_COMMENT_FIELDS}"""

DISCUSSIONS_QUERY = f"""
query ($owner: String!, $name: String!, $category: ID, $first: Int!, $after: String) {{
  repository(owner: $owner, name: $name) {{
    discussions(first: $first, after: $after, categoryId: $category, states: [OPEN],
                orderBy: {{ field: CREATED_AT, direction: DESC }}) {{
      pageInfo {{ hasNextPage endCursor }}
      nodes {{ ...AnnouncementFields }}
    }}
  }}
}}
{DISCUSSION_FIELDS}"""

PINNED_QUERY = f"""
query ($owner: String!, $name: String!) {{
  repository(owner: $owner, name: $name) {{
    pinnedDiscussions(first: 25) {{
      nodes {{ discussion {{ ...AnnouncementFields }} }}
    }}
  }}
}}
{DISCUSSION_FIELDS}"""

ISSUE_COMMENT_FIELDS = """
fragment IssueCommentFields on IssueComment {
  url
  createdAt
  lastEditedAt
  isMinimized
  bodyHTML
  author { login url }
}"""

ISSUE_FIELDS = f"""
fragment IssueFields on Issue {{
  id
  number
  title
  url
  closed
  createdAt
  updatedAt
  lastEditedAt
  bodyHTML
  bodyText
  author {{ login url }}
  labels(first: 10) {{ nodes {{ name color }} }}
  comments(first: 100) {{
    totalCount
    pageInfo {{ hasNextPage endCursor }}
    nodes {{ ...IssueCommentFields }}
  }}
}}
{ISSUE_COMMENT_FIELDS}"""

MORE_COMMENTS_QUERY = f"""
query ($id: ID!, $after: String) {{
  node(id: $id) {{
    ... on Issue {{
      comments(first: 100, after: $after) {{
        pageInfo {{ hasNextPage endCursor }}
        nodes {{ ...IssueCommentFields }}
      }}
    }}
  }}
}}
{ISSUE_COMMENT_FIELDS}"""

ISSUES_QUERY = f"""
query ($owner: String!, $name: String!, $first: Int!, $after: String) {{
  repository(owner: $owner, name: $name) {{
    issues(first: $first, after: $after, states: [OPEN],
           orderBy: {{ field: CREATED_AT, direction: DESC }}) {{
      pageInfo {{ hasNextPage endCursor }}
      nodes {{ ...IssueFields }}
    }}
  }}
}}
{ISSUE_FIELDS}"""

PINNED_ISSUES_QUERY = f"""
query ($owner: String!, $name: String!) {{
  repository(owner: $owner, name: $name) {{
    pinnedIssues(first: 3) {{
      nodes {{ issue {{ ...IssueFields }} }}
    }}
  }}
}}
{ISSUE_FIELDS}"""

PRIVATE_ATTACHMENT_RE = re.compile(
    r"https://private-user-images\.githubusercontent\.com/\d+/\d+-"
    r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"
    r"\.[A-Za-z0-9]+\?jwt=[A-Za-z0-9._-]+"
)

DE_WORDS = {
    "der", "die", "das", "und", "ist", "sind", "wie", "was", "man", "ein", "eine",
    "einen", "einem", "einer", "nicht", "mit", "für", "von", "auf", "auch", "oder",
    "wird", "werden", "kann", "können", "ihr", "dein", "deine", "über", "bei", "nach",
    "aus", "dass", "indem", "sich", "jetzt", "bitte", "mehr", "vermeiden",
}
EN_WORDS = {
    "the", "and", "is", "are", "how", "what", "you", "your", "this", "that", "with",
    "for", "from", "not", "can", "will", "have", "has", "new", "please", "prevent",
    "about", "into", "more", "now", "all",
}
WORD_RE = re.compile(r"[^\W\d_]+", re.UNICODE)
UMLAUT_RE = re.compile(r"[äöüßÄÖÜ]")
PREFIX_LANG_RE = re.compile(r"^\[(de|en)\]\b", re.IGNORECASE)

KINDS = {
    "announcements": {
        "json": OUT_JSON,
        "feed": OUT_FEED,
        "path": "announcements/",
        "feedFile": "announcements.xml",
        "title": f"{SITE_TITLE} – Announcements",
        "description": f"Announcements from the maintainers of {SITE_TITLE}, mirrored from GitHub Discussions.",
        "discuss": "Discuss this announcement on GitHub",
        "source": f"{REPO} ({CATEGORY}, maintainers only)",
    },
    "discussions": {
        "json": OUT_DISCUSSIONS_JSON,
        "feed": OUT_DISCUSSIONS_FEED,
        "path": "discussions/",
        "feedFile": "discussions.xml",
        "title": f"{SITE_TITLE} – Discussions",
        "description": f"Open community discussions about {SITE_TITLE}, mirrored from GitHub Discussions.",
        "discuss": "Join this discussion on GitHub",
        "source": f"{REPO} (all other discussions)",
    },
    "issues": {
        "json": OUT_ISSUES_JSON,
        "feed": OUT_ISSUES_FEED,
        "path": "issues/",
        "feedFile": "issues.xml",
        "title": f"{SITE_TITLE} – Issues",
        "description": f"Open issues of {SITE_TITLE}, mirrored from GitHub.",
        "discuss": "Discuss this issue on GitHub",
        "source": f"{REPO} (issues)",
    },
}


class RetryableError(Exception):
    pass


def graphql_once(query: str, variables: dict) -> dict:
    payload = json.dumps({"query": query, "variables": variables}).encode("utf-8")
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=payload,
        method="POST",
        headers={
            "Authorization": f"bearer {TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "bridgepatcher-website",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            text = resp.read().decode("utf-8")
    except urllib.error.HTTPError as err:
        if err.code >= 500:
            raise RetryableError(f"GitHub API responded with {err.code} {err.reason}") from err
        raise RuntimeError(f"GitHub API responded with {err.code} {err.reason}") from err
    except (urllib.error.URLError, TimeoutError, OSError) as err:
        raise RetryableError(f"Request to the GitHub API failed: {err}") from err

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as err:
        raise RetryableError(f"Incomplete response from the GitHub API ({len(text)} bytes): {err}") from err

    if parsed.get("errors"):
        messages = "; ".join(e.get("message", "unknown error") for e in parsed["errors"])
        raise RuntimeError(messages)
    return parsed["data"]


def graphql(query: str, variables: dict) -> dict:
    for attempt in range(1, GRAPHQL_ATTEMPTS + 1):
        try:
            return graphql_once(query, variables)
        except RetryableError as err:
            if attempt >= GRAPHQL_ATTEMPTS:
                raise
            delay = 2 ** attempt
            print(
                f"::warning::{err} - retrying in {delay}s (attempt {attempt + 1}/{GRAPHQL_ATTEMPTS})",
                file=sys.stderr,
            )
            time.sleep(delay)
    raise AssertionError("unreachable")


def stable_attachments(html: str | None) -> str:
    return PRIVATE_ATTACHMENT_RE.sub(r"https://github.com/user-attachments/assets/\1", html or "")


def make_excerpt(text: str | None, max_len: int = 220) -> str:
    clean = re.sub(r"\s+", " ", text or "").strip()
    if len(clean) <= max_len:
        return clean
    cut = clean[:max_len]
    space = cut.rfind(" ")
    trimmed = cut[:space] if space > max_len * 0.6 else cut
    return re.sub(r"[\s.,;:!?-]+$", "", trimmed) + "…"


def detect_lang(title: str | None, body_text: str | None) -> str:
    prefix = PREFIX_LANG_RE.match((title or "").strip())
    if prefix:
        return prefix.group(1).lower()

    def score(text: str, weight: int) -> tuple[int, int]:
        de = 0
        en = 0
        for word in WORD_RE.findall(text.lower()):
            if word in DE_WORDS:
                de += weight
            if word in EN_WORDS:
                en += weight
        umlauts = len(UMLAUT_RE.findall(text))
        de += min(umlauts, 4) * weight
        return de, en

    t_de, t_en = score(title or "", 2)
    b_de, b_en = score((body_text or "")[:600], 1)
    de = t_de + b_de
    en = t_en + b_en
    return "de" if (de >= 2 and de > en) else "en"


def map_author(author: dict | None) -> dict | None:
    return {"login": author["login"], "url": author["url"]} if author else None


def map_comment(comment: dict) -> dict:
    return {
        "url": comment["url"],
        "createdAt": comment["createdAt"],
        "lastEditedAt": comment["lastEditedAt"],
        "author": map_author(comment.get("author")),
        "bodyHTML": stable_attachments(comment.get("bodyHTML")),
    }


def fetch_discussion_comments(discussion_id: str) -> list[dict]:
    comments = []
    after = None
    while True:
        data = graphql(DISCUSSION_COMMENTS_QUERY, {"id": discussion_id, "after": after})
        page = data["node"]["comments"]
        comments.extend(page["nodes"])
        if not page["pageInfo"]["hasNextPage"]:
            break
        after = page["pageInfo"]["endCursor"]

    for comment in comments:
        page_info = comment["replies"]["pageInfo"]
        while page_info["hasNextPage"]:
            data = graphql(MORE_REPLIES_QUERY, {"id": comment["id"], "after": page_info["endCursor"]})
            page = data["node"]["replies"]
            comment["replies"]["nodes"].extend(page["nodes"])
            page_info = page["pageInfo"]

    result = []
    for c in comments:
        if c.get("isMinimized"):
            continue
        item = map_comment(c)
        item["isAnswer"] = c.get("isAnswer", False)
        item["replies"] = [map_comment(r) for r in c["replies"]["nodes"] if not r.get("isMinimized")]
        result.append(item)
    return result


def fetch_discussions() -> tuple[list[dict], list[dict]]:
    cat_data = graphql(CATEGORIES_QUERY, {"owner": OWNER, "name": NAME})
    categories = (cat_data.get("repository") or {}).get("discussionCategories", {}).get("nodes") or []
    announcement_category = next(
        (c for c in categories if c["slug"] == CATEGORY or c["name"].lower() == CATEGORY.lower()),
        None,
    )
    if not announcement_category:
        available = ", ".join(c["slug"] for c in categories) or "none visible"
        raise RuntimeError(f'Discussion category "{CATEGORY}" not found in {REPO} (available: {available})')

    nodes = []
    after = None
    while len(nodes) < DISCUSSIONS_LIMIT:
        data = graphql(
            DISCUSSIONS_QUERY,
            {
                "owner": OWNER,
                "name": NAME,
                "category": None,
                "first": min(50, DISCUSSIONS_LIMIT - len(nodes)),
                "after": after,
            },
        )
        page = data["repository"]["discussions"]
        nodes.extend(page["nodes"])
        if not page["pageInfo"]["hasNextPage"]:
            break
        after = page["pageInfo"]["endCursor"]

    pinned_data = graphql(PINNED_QUERY, {"owner": OWNER, "name": NAME})
    pinned = [n["discussion"] for n in pinned_data["repository"]["pinnedDiscussions"]["nodes"]]
    pinned_numbers = {d["number"] for d in pinned}

    merged = [
        d for d in [*pinned, *(d for d in nodes if d["number"] not in pinned_numbers)]
        if not d.get("closed")
    ]

    def is_announcement(d: dict) -> bool:
        return (
            (d.get("category") or {}).get("slug") == announcement_category["slug"]
            and d.get("authorAssociation") in MAINTAINER_ROLES
        )

    raw_announcements = [d for d in merged if is_announcement(d)][:LIMIT]
    raw_discussions = [d for d in merged if not is_announcement(d)]

    def to_item(d: dict) -> dict:
        return {
            "commentList": fetch_discussion_comments(d["id"]),
            "number": d["number"],
            "pinned": d["number"] in pinned_numbers,
            "category": (d.get("category") or {}).get("name"),
            "title": d["title"].strip(),
            "url": d["url"],
            "createdAt": d["createdAt"],
            "updatedAt": d["updatedAt"],
            "lastEditedAt": d["lastEditedAt"],
            "author": map_author(d.get("author")),
            "comments": d["comments"]["totalCount"],
            "excerpt": make_excerpt(d.get("bodyText")),
            "lang": detect_lang(d.get("title"), d.get("bodyText")),
            "bodyHTML": stable_attachments(d.get("bodyHTML")),
        }

    def map_all(items: list[dict]) -> list[dict]:
        if not items:
            return []
        with ThreadPoolExecutor(max_workers=min(COMMENT_CONCURRENCY, len(items))) as pool:
            return list(pool.map(to_item, items))

    return map_all(raw_announcements), map_all(raw_discussions)


def fetch_issues() -> list[dict]:
    nodes = []
    after = None
    while len(nodes) < LIMIT:
        data = graphql(
            ISSUES_QUERY,
            {
                "owner": OWNER,
                "name": NAME,
                "first": min(20, LIMIT - len(nodes)),
                "after": after,
            },
        )
        page = data["repository"]["issues"]
        nodes.extend(page["nodes"])
        if not page["pageInfo"]["hasNextPage"]:
            break
        after = page["pageInfo"]["endCursor"]

    pinned_data = graphql(PINNED_ISSUES_QUERY, {"owner": OWNER, "name": NAME})
    pinned = [n["issue"] for n in pinned_data["repository"]["pinnedIssues"]["nodes"]]
    pinned_numbers = {i["number"] for i in pinned}

    open_issues = [
        i for i in [*pinned, *(i for i in nodes if i["number"] not in pinned_numbers)]
        if not i.get("closed")
    ]

    for issue in open_issues:
        page_info = issue["comments"]["pageInfo"]
        while page_info["hasNextPage"]:
            data = graphql(MORE_COMMENTS_QUERY, {"id": issue["id"], "after": page_info["endCursor"]})
            page = data["node"]["comments"]
            issue["comments"]["nodes"].extend(page["nodes"])
            page_info = page["pageInfo"]

    return [
        {
            "number": i["number"],
            "pinned": i["number"] in pinned_numbers,
            "category": None,
            "labels": [{"name": lbl["name"], "color": lbl["color"]} for lbl in i["labels"]["nodes"]],
            "title": i["title"].strip(),
            "url": i["url"],
            "createdAt": i["createdAt"],
            "updatedAt": i["updatedAt"],
            "lastEditedAt": i["lastEditedAt"],
            "author": map_author(i.get("author")),
            "comments": i["comments"]["totalCount"],
            "excerpt": make_excerpt(i.get("bodyText")),
            "bodyHTML": stable_attachments(i.get("bodyHTML")),
            "commentList": [map_comment(c) for c in i["comments"]["nodes"] if not c.get("isMinimized")],
        }
        for i in open_issues
    ]


def escape_xml(value: str) -> str:
    return (
        str(value)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&apos;")
    )


def cdata(value: str) -> str:
    return f"<![CDATA[{str(value).replace(']]>', ']]]]><![CDATA[>')}]]>"


def rfc2822(iso_timestamp: str) -> str:
    dt = datetime.fromisoformat(iso_timestamp.replace("Z", "+00:00")).astimezone(timezone.utc)
    return format_datetime(dt, usegmt=True)


def build_feed(items: list[dict], kind: dict) -> str:
    timestamps = sorted(a.get("lastEditedAt") or a["createdAt"] for a in items)
    newest = timestamps[-1] if timestamps else None

    rendered_items = []
    for a in items:
        link = f"{SITE_URL}{kind['path']}{a['number']}.html"
        content = f'{a["bodyHTML"]}\n<p><a href="{escape_xml(a["url"])}">{kind["discuss"]}</a></p>'
        lines = [
            "    <item>",
            f"      <title>{escape_xml(a['title'])}</title>",
            f"      <link>{escape_xml(link)}</link>",
            f'      <guid isPermaLink="false">{escape_xml(a["url"])}</guid>',
            f"      <comments>{escape_xml(a['url'])}</comments>",
            f"      <pubDate>{rfc2822(a['createdAt'])}</pubDate>",
        ]
        if a.get("author"):
            lines.append(f"      <dc:creator>{escape_xml(a['author']['login'])}</dc:creator>")
        lines.extend([
            f"      <description>{escape_xml(a['excerpt'])}</description>",
            f"      <content:encoded>{cdata(content)}</content:encoded>",
            "    </item>",
        ])
        rendered_items.append("\n".join(lines))

    channel = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" '
        'xmlns:content="http://purl.org/rss/1.0/modules/content/" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/">',
        "  <channel>",
        f"    <title>{escape_xml(kind['title'])}</title>",
        f"    <link>{escape_xml(SITE_URL + kind['path'])}</link>",
        f"    <description>{escape_xml(kind['description'])}</description>",
        "    <language>en</language>",
        f'    <atom:link href="{escape_xml(SITE_URL + kind["feedFile"])}" rel="self" type="application/rss+xml"/>',
    ]
    if newest:
        channel.append(f"    <lastBuildDate>{rfc2822(newest)}</lastBuildDate>")
    channel.extend(rendered_items)
    channel.extend(["  </channel>", "</rss>", ""])
    return "\n".join(channel)


def write_kind(kind_name: str, items: list[dict]) -> None:
    kind = KINDS[kind_name]
    kind["json"].parent.mkdir(parents=True, exist_ok=True)
    kind["feed"].parent.mkdir(parents=True, exist_ok=True)
    kind["json"].write_text(
        json.dumps({"source": kind["source"], kind_name: items}, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    kind["feed"].write_text(build_feed(items, kind), encoding="utf-8")
    if kind_name == "announcements":
        latest = sorted(items, key=lambda x: x["createdAt"], reverse=True)[:20]
        notify_items = [
            {
                "number": x["number"],
                "title": x["title"],
                "createdAt": x["createdAt"],
                "lang": x.get("lang") or "en",
            }
            for x in latest
        ]
        OUT_NOTIFY.write_text(
            json.dumps({"announcements": notify_items}, separators=(",", ":"), ensure_ascii=False) + "\n",
            encoding="utf-8",
        )


def read_existing(kind_name: str) -> list[dict]:
    try:
        data = json.loads(KINDS[kind_name]["json"].read_text(encoding="utf-8"))
        return data.get(kind_name) or []
    except (OSError, json.JSONDecodeError):
        return []


def write_existing() -> None:
    for kind_name in KINDS:
        write_kind(kind_name, read_existing(kind_name))


def main() -> int:
    if not TOKEN:
        print(
            "GITHUB_TOKEN is not set - skipping the download of announcements, discussions and issues.",
            file=sys.stderr,
        )
        if os.environ.get("CI"):
            return 1
        write_existing()
        return 0

    try:
        announcements, discussions = fetch_discussions()
        issues = fetch_issues()
        write_kind("announcements", announcements)
        write_kind("discussions", discussions)
        write_kind("issues", issues)
        print(
            f"Wrote {len(announcements)} announcement(s), {len(discussions)} discussion(s) "
            f"and {len(issues)} issue(s) from {REPO}"
        )
        return 0
    except Exception as err:
        print(f"::error::Could not fetch announcements/discussions/issues: {err}", file=sys.stderr)
        if os.environ.get("CI"):
            return 1
        write_existing()
        return 0


if __name__ == "__main__":
    sys.exit(main())
