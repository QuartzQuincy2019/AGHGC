#!/usr/bin/env python3
"""Fetch missing 74x74 character icons for AGHGC.

The Fandom Character page exposes canonical icon file names such as
"Character Asta Icon.png".  The static image CDN can return a small
placeholder for some newer files, so this script falls back to HSR Build
(160x188 portrait) and GachaData (256x256 icon), then center-crops and
resizes to the 74x74 WebP format used by img/p40/*.png.

Usage:
    python tools/crawl_character_icons.py --proxy http://127.0.0.1:18746
    python tools/crawl_character_icons.py --codes aaha,evan --dry-run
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
OUT_DIR = os.path.join(ROOT, "img", "p40")
ICON_SIZE = 74
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36"


def make_opener(proxy=None):
    handlers = []
    if proxy:
        handlers.append(urllib.request.ProxyHandler({"http": proxy, "https": proxy}))
    return urllib.request.build_opener(*handlers)


def request(opener, url, referer=None, timeout=60):
    headers = {"User-Agent": UA, "Accept": "image/avif,image/webp,image/png,image/*,*/*;q=0.8"}
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with opener.open(req, timeout=timeout) as response:
        return response.read()


def fandom_api(opener, params):
    params = {"format": "json", "formatversion": "2", **params}
    url = "https://honkai-star-rail.fandom.com/api.php?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with opener.open(req, timeout=90) as response:
        return json.load(response)


def load_character_names():
    lines = open(DATABASE, encoding="utf-8", errors="replace").read().splitlines()
    names = {}
    for i, line in enumerate(lines):
        match = re.search(r'new Character\("([^"]+)"', line)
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


def load_canonical_codes():
    data = json.load(open(CANONICAL, encoding="utf-8"))
    cods = set()
    for pool in data["pools"]:
        if pool.get("type") == "character":
            cods.update(pool.get("sup", []))
    return cods


def missing_codes(codes=None):
    all_codes = sorted(load_canonical_codes())
    targets = [c for c in all_codes if c not in ("c000", "c001")]
    if codes:
        wanted = set(codes)
        targets = [c for c in targets if c in wanted]
    return [c for c in targets if not os.path.exists(os.path.join(OUT_DIR, c + ".png"))]


def fandom_ids(opener, names):
    """Read the Fandom character page id= for each character."""
    titles = "|".join(names)
    data = fandom_api(opener, {
        "action": "query",
        "prop": "revisions",
        "rvslots": "main",
        "rvprop": "content",
        "titles": titles,
    })
    result = {}
    for page in data.get("query", {}).get("pages", []):
        if "revisions" not in page:
            continue
        text = page["revisions"][0]["slots"]["main"]["content"]
        match = re.search(r"\|\s*id\s*=\s*(\d+)", text)
        if match:
            result[page["title"]] = int(match.group(1))
    return result


def fandom_icon_name(opener, name):
    """Return the exact File: page title used by the Character page."""
    title = "File:Character %s Icon.png" % name
    data = fandom_api(opener, {"action": "query", "titles": title})
    pages = data.get("query", {}).get("pages", [])
    if pages and not pages[0].get("missing"):
        return title
    return None


def download_image(opener, id_value):
    """Try HSR Build first, then GachaData."""
    urls = [
        ("hsr-build", "https://hsr-build.com/images/icons/%s.webp" % id_value),
        ("gacha-data", "https://gacha-data.com/assets/img/honkai-star-rail/%s.png" % id_value),
    ]
    for source, url in urls:
        try:
            raw = request(opener, url, referer="https://hsr-build.com/" if source == "hsr-build" else "https://gacha-data.com/")
            image = Image.open(io.BytesIO(raw)).convert("RGBA")
            if image.width < 40 or image.height < 40:
                continue
            return source, image
        except Exception as exc:
            print("  [warn] %s: %s" % (source, exc))
    return None, None


def square_icon(image):
    width, height = image.size
    side = min(width, height)
    left = (width - side) // 2
    top = (height - side) // 2
    return image.crop((left, top, left + side, top + side)).resize((ICON_SIZE, ICON_SIZE), Image.LANCZOS)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--proxy", default=None)
    parser.add_argument("--codes", default=None, help="comma-separated codes")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    proxy = args.proxy
    if not proxy:
        env_proxy = os.environ.get("AGHGC_PROXY") or os.environ.get("HTTPS_PROXY") or os.environ.get("HTTP_PROXY")
        if env_proxy:
            proxy = env_proxy
    codes = [x.strip() for x in args.codes.split(",") if x.strip()] if args.codes else None
    targets = missing_codes(codes)
    if not targets:
        print("no missing character icons")
        return 0
    names = load_character_names()
    targets = [c for c in targets if c in names]
    print("missing characters:", len(targets))
    if not targets:
        return 0
    opener = make_opener(proxy)
    id_map = fandom_ids(opener, [names[c] for c in targets])
    saved = 0
    for code in targets:
        name = names[code]
        id_value = id_map.get(name)
        print("[%s] %s id=%s" % (code, name, id_value))
        if not id_value:
            print("  [warn] no Fandom id")
            continue
        fandom_file = None
        try:
            fandom_file = fandom_icon_name(opener, name)
            print("  fandom file:", fandom_file or "missing")
        except Exception as exc:
            print("  [warn] fandom file lookup: %s" % exc)
        source, image = download_image(opener, id_value)
        if image is None:
            print("  [warn] no downloadable image")
            continue
        icon = square_icon(image)
        if args.dry_run:
            print("  [dry-run] would write img/p40/%s.png (%s)" % (code, source))
            continue
        os.makedirs(OUT_DIR, exist_ok=True)
        path = os.path.join(OUT_DIR, code + ".png")
        # Existing p40 assets are WebP bytes with a .png extension.
        icon.save(path, "WEBP", quality=92, method=6)
        print("  saved %s (%s)" % (os.path.relpath(path, ROOT), source))
        saved += 1
    print("saved:", saved)
    return 0


if __name__ == "__main__":
    sys.exit(main())
