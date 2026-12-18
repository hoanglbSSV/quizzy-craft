"""Discover and prepare reviewed Wikimedia stills for this episode."""
import argparse
import html
from io import BytesIO
import json
from pathlib import Path
import re
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlencode, urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

EPISODE = Path(__file__).resolve().parent.parent
ROOT = EPISODE.parents[2]
SOURCE = ROOT / "source/documentary/iceland-45-fakten"
DEST = ROOT / "images/documentary/iceland-45-fakten/commons-v2"
API = "https://commons.wikimedia.org/w/api.php"
AGENT = "WeltKompassAtlas/2.0 (Iceland documentary; Wikimedia Commons editorial research)"
ALLOWED = re.compile(r"^(?:CC BY(?:-SA)? \d|CC0\b|Public domain\b|PDM\b)", re.I)


def get(url, max_bytes=26_000_000):
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=24) as response:
                host = urlsplit(response.geturl()).hostname
                if host not in {"commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org"}:
                    raise ValueError(f"Unexpected Wikimedia download host: {host}")
                data = response.read(max_bytes + 1)
                if len(data) > max_bytes:
                    raise ValueError("Download exceeds size limit")
                return data
        except HTTPError as exc:
            if exc.code not in {429, 503} or attempt == 2:
                raise
            wait = exc.headers.get("Retry-After")
            if exc.code == 429 and not wait:
                raise
            if wait and (not wait.isdigit() or int(wait) > 25):
                raise
            time.sleep(int(wait) if wait else 5)


def wiki(**params):
    return json.loads(get(f"{API}?{urlencode(params | {'action': 'query', 'format': 'json', 'formatversion': 2})}"))["query"]


def clean(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", text)).split())


def metadata(titles, width=1280):
    result = wiki(
        titles="|".join(titles), redirects=1, prop="imageinfo",
        iiprop="url|size|extmetadata", iiurlwidth=width,
        iiextmetadatafilter="Artist|Credit|LicenseShortName|LicenseUrl|ImageDescription",
    )
    pages = {page["title"]: page for page in result["pages"]}
    aliases = {row["from"]: row["to"] for group in ("normalized", "redirects") for row in result.get(group, [])}
    for original in titles:
        title = original
        for _ in range(3):
            if title not in aliases:
                break
            title = aliases[title]
        page = pages.get(title, {})
        if not page.get("imageinfo"):
            continue
        info = page["imageinfo"][0]
        meta = info.get("extmetadata", {})
        def value(key):
            return clean(meta.get(key, {}).get("value", ""))
        license_name = value("LicenseShortName")
        credit = value("Artist") or value("Credit")
        if not ALLOWED.search(license_name) or not credit:
            continue
        yield original, {
            "title": title.removeprefix("File:"), "page": f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'), safe=':')}",
            "credit": credit, "license": license_name, "license_url": value("LicenseUrl"),
            "description": value("ImageDescription"),
        }, info


def write_json(path, value):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def prepare(config, width):
    DEST.mkdir(parents=True, exist_ok=True)
    index = SOURCE / "commons-v2-index.json"
    ready = json.loads(index.read_text(encoding="utf-8")) if index.exists() else {}
    pending = [item for item in config if not (item["id"] in ready and (ROOT / ready[item["id"]]["file"]).is_file())]
    if any(not re.fullmatch(r"[a-z0-9-]+", item["id"]) for item in config):
        raise ValueError("Invalid asset id")
    urls = {}
    candidates = list(dict.fromkeys("File:" + title for item in pending for title in item["titles"]))
    for i in range(0, len(candidates), 35):
        for title, row, media in metadata(candidates[i:i + 35], width):
            urls[title] = (row, media)
        if i + 35 < len(candidates):
            time.sleep(2)
    for item in pending:
        path = DEST / f"{item['id']}.jpg"
        for name in item["titles"]:
            available = urls.get("File:" + name)
            if not available:
                continue
            row, media = available
            try:
                if media.get("width", 0) < 580:
                    raise ValueError("Source is too small")
                # Use the standard rendition supplied by Commons imageinfo.
                url = media.get("thumburl")
                if not url:
                    raise ValueError("No standard-size thumbnail")
                data = get(url)
                with Image.open(BytesIO(data)) as decoded:
                    image = ImageOps.exif_transpose(decoded).convert("RGB")
                    image.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
                    image.save(path, quality=89, optimize=True)
            except (OSError, ValueError) as exc:
                print(f"{item['id']}: {exc}", flush=True)
                continue
            ready[item["id"]] = row | {
                "file": path.relative_to(ROOT).as_posix(), "status": "ready",
                "fact": item["fact"], "brief": item["brief"], "label": item["label"],
                "changes": "EXIF orientation, possible resize, JPEG encoding; frame crop in edit",
            }
            write_json(index, ready)
            print(f"{item['id']} · {row['license']}", flush=True)
            break
        else:
            print(f"{item['id']}: no reviewed licensed image available", flush=True)
        time.sleep(0.7)
    print(f"{sum((ROOT / row['file']).is_file() for row in ready.values())} local images")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--discover", metavar="QUERY", help="List licensed candidates for editorial review")
    parser.add_argument("--only", nargs="+", metavar="ID", help="Download selected curated assets")
    parser.add_argument("--width", type=int, choices=(960, 1280, 1920), default=1280, help="Standard Wikimedia thumbnail width")
    args = parser.parse_args()
    if args.discover:
        hits = wiki(list="search", srnamespace=6, srlimit=12, srsearch=args.discover)["search"]
        for _, row, _ in metadata([hit["title"] for hit in hits], args.width):
            print(json.dumps(row, ensure_ascii=False))
        return
    config = json.loads((SOURCE / "commons-v2.json").read_text(encoding="utf-8"))
    if args.only:
        wanted = set(args.only)
        config = [item for item in config if item["id"] in wanted]
        if wanted - {item["id"] for item in config}:
            parser.error("Unknown curated asset id")
    prepare(config, args.width)


if __name__ == "__main__":
    main()
