#!/usr/bin/env python3
"""Fetch missing 74x74 Light Cone icons for AGHGC.

Fandom Light Cone pages and their navigation expose icon file names such as
"Light Cone Colors for Tomorrow Icon.png".  The static CDN can return a
placeholder; this script uses the Fandom page to confirm the file and read
the numeric Light Cone id, then downloads the 128x128 GachaData icon and
resizes it to the project's 74x74 WebP format.

Usage:
    python tools/crawl_lightcone_icons.py --proxy http://127.0.0.1:18746
    python tools/crawl_lightcone_icons.py --dry-run
"""
import argparse
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CANONICAL = os.path.join(ROOT, "doc", "staging", "canonical-data.json")
DATABASE = os.path.join(ROOT, "js", "database.js")
OUT_DIR = os.path.join(ROOT, "img", "lc74")
ICON_SIZE = 74
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"


def make_opener(proxy=None):
    handlers = []
    if proxy:
        handlers.append(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    return urllib.request.build_opener(*handlers)


def fandom_api(opener, params):
    params = {"format": "json", "formatversion": "2", **params}
    url = "https://honkai-star-rail.fandom.com/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with opener.open(req, timeout=90) as response:
        return json.load(response)


def request(opener, url, referer=None, timeout=60):
    headers = {"User-Agent": UA, "Accept": "image/avif,image/webp,image/png,image/*,*/*;q=0.8"}
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with opener.open(req, timeout=timeout) as response:
        return response.read()


def load_names():
    lines = open(DATABASE, encoding="utf-8", errors="replace").read().splitlines()
    names = {}
    for i, line in enumerate(lines):
        match = re.search(r'new Lightcone\("([^"]+)"', line)
        if not match:
            continue
        code = match.group(1)
        for following in lines[i + 1:i + 5]:
            en = re.search(r'"en":\s*"((?:\\.|[^"])*)"', following)
            if en:
                try:
                    names[code] = json.loads('"' + en.group(1) + '"')
                except Exception:
                    names[code] = en.group(1)
                break
    return names


def load_codes():
    data = json.load(open(CANONICAL, encoding="utf-8"))
    codes = set()
    for pool in data["pools"]:
        if pool.get("type") == "lightcone":
            codes.update(pool.get("sup", []))
    return codes


def missing_codes(requested=None):
    codes = sorted(load_codes())
    if requested:
        wanted = set(requested)
        codes = [c for c in codes if c in wanted]
    return [c for c in codes if c not in ("l000000", "NOTAVAI") and not os.path.exists(os.path.join(OUT_DIR, c + ".png"))]


def fandom_ids(opener, names):
    data = fandom_api(opener, {
        "action": "query",
        "prop": "revisions",
        "rvslots": "main",
        "rvprop": "content",
        "titles": "|".join(names),
    })
    ids = {}
    for page in data.get("query", {}).get("pages", []):
        if "revisions" not in page:
            continue
        text = page["revisions"][0]["slots"]["main"]["content"]
        match = re.search(r"\|\s*id\s*=\s*(\d+)", text)
        if match:
            ids[page["title"]] = int(match.group(1))
    return ids


def fandom_file(opener, name):
    title = "File:Light Cone %s Icon.png" % name
    data = fandom_api(opener, {"action": "query", "titles": title})
    pages = data.get("query", {}).get("pages", [])
    if pages and not pages[0].get("missing"):
        return title
    return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--proxy", default=None)
    parser.add_argument("--codes", default=None)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    proxy = args.proxy or os.environ.get("AGHGC_PROXY") or os.environ.get("HTTPS_PROXY") or os.environ.get("HTTP_PROXY")
    requested = [x.strip() for x in args.codes.split(",") if x.strip()] if args.codes else None
    targets = missing_codes(requested)
    if not targets:
        print("no missing Light Cone icons")
        return 0
    names = load_names()
    targets = [c for c in targets if c in names]
    print("missing Light Cones:", len(targets))
    opener = make_opener(proxy)
    ids = fandom_ids(opener, [names[c] for c in targets])
    saved = 0
    for code in targets:
        name = names[code]
        id_value = ids.get(name)
        print("[%s] %s id=%s" % (code, name, id_value))
        if not id_value:
            print("  [warn] no Fandom id")
            continue
        try:
            print("  fandom file:", fandom_file(opener, name) or "missing")
        except Exception as exc:
            print("  [warn] fandom file lookup: %s" % exc)
        url = "https://gacha-data.com/assets/img/honkai-star-rail/ds/light-cones/%s.webp" % id_value
        try:
            raw = request(opener, url, referer="https://gacha-data.com/")
            image = Image.open(io.BytesIO(raw)).convert("RGBA")
        except Exception as exc:
            print("  [warn] download: %s" % exc)
            continue
        if image.width < 40 or image.height < 40:
            print("  [warn] suspicious image", image.size)
            continue
        icon = image.resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS)
        if args.dry_run:
            print("  [dry-run] would write img/lc74/%s.png" % code)
            continue
        os.makedirs(OUT_DIR, exist_ok=True)
        path = os.path.join(OUT_DIR, code + ".png")
        icon.save(path, "WEBP", quality=92, method=6)
        print("  saved img/lc74/%s.png" % code)
        saved += 1
    print("saved:", saved)
    return 0


if __name__ == "__main__":
    sys.exit(main())
