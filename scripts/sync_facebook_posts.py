#!/usr/bin/env python3
"""Synchronise published SG Taekwon-Do Facebook Page posts to the static website."""
import json
import os
import sys
import urllib.parse
import urllib.request
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

PAGE_ID = "582252371637887"
API_VERSION = os.environ.get("META_GRAPH_API_VERSION", "v27.0")
TOKEN = os.environ.get("FB_PAGE_ACCESS_TOKEN")
OUTPUT = Path("data/facebook-posts.json")

def main():
    if not TOKEN:
        print("Missing FB_PAGE_ACCESS_TOKEN. Add it as a GitHub Actions repository secret.")
        sys.exit(1)

    fields = "id,message,created_time,permalink_url,full_picture,attachments{media_type,media,subattachments}"
    params = urllib.parse.urlencode({
        "fields": fields,
        "is_published": "true",
        "limit": "30",
    })
    url = f"https://graph.facebook.com/{API_VERSION}/{PAGE_ID}/feed?{params}"
    request = urllib.request.Request(url, headers={
        "User-Agent": "SGTKD-Website-News-Sync/1.0",
        "Authorization": f"Bearer {TOKEN}",
    })
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        # Print Meta's diagnostic response without exposing the access token.
        try:
            error_payload = json.loads(exc.read().decode("utf-8"))
            details = error_payload.get("error", {})
            print(
                "Meta Graph API error: "
                f"type={details.get('type', 'unknown')}; "
                f"code={details.get('code', 'unknown')}; "
                f"subcode={details.get('error_subcode', 'none')}; "
                f"message={details.get('message', 'No message returned')}; "
                f"fbtrace_id={details.get('fbtrace_id', 'not provided')}"
            )
        except (ValueError, UnicodeDecodeError):
            print(f"Meta Graph API returned HTTP {exc.code}; response body was not valid JSON.")
        sys.exit(1)

    posts = []
    for item in payload.get("data", []):
        attachments = (item.get("attachments") or {}).get("data") or []
        image = item.get("full_picture")
        if not image:
            for attachment in attachments:
                media = attachment.get("media") or {}
                image_data = media.get("image") or {}
                image = image_data.get("src")
                if image:
                    break
                for child in attachment.get("subattachments", {}).get("data", []):
                    image = ((child.get("media") or {}).get("image") or {}).get("src")
                    if image:
                        break
                if image:
                    break
        posts.append({
            "id": item.get("id"),
            "message": item.get("message", ""),
            "created_time": item.get("created_time"),
            "permalink_url": item.get("permalink_url"),
            "image": image,
        })

    posts.sort(key=lambda post: post.get("created_time") or "", reverse=True)
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({
        "page_id": PAGE_ID,
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "posts": posts,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Saved {len(posts)} Facebook posts to {OUTPUT}")

if __name__ == "__main__":
    main()
