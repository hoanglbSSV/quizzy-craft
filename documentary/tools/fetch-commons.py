"""Ảnh tư liệu Wikimedia Commons cho một tập documentary (dùng trong wk-photo-card / kind document).

  python documentary/tools/fetch-commons.py <episode.json> --discover "Thingvellir 1930"   # tìm ứng viên có giấy phép + kích thước
  python documentary/tools/fetch-commons.py <episode.json> [--only ID ...] [--width 2560] [--min-width 1600]

Danh sách đã duyệt: <thư mục tập>/commons.json = [{"id": "p-althing", "titles": ["File A.jpg", "File B.jpg"], "label": "…", "brief": "…"}]
(thử lần lượt từng title tới khi được). Ảnh lưu ở images/documentary/<episodeId>/commons/<id>.jpg,
sổ nguồn ở source/documentary/<episodeId>/commons-index.json (tác giả, giấy phép, trang gốc). In sẵn đoạn "assets" để dán vào manifest.
Chỉ nhận CC BY / CC BY-SA / CC0 / Public domain có ghi tác giả.
"""
import argparse
import html
import json
import re
import sys
import time
from io import BytesIO
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import quote, urlencode, urlsplit
from urllib.request import Request, urlopen

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
API = "https://commons.wikimedia.org/w/api.php"
AGENT = "DocumentaryAssetFetcher/1.0 (editorial research; Wikimedia Commons API)"
ALLOWED = re.compile(r"^(?:CC BY(?:-SA)? \d|CC0\b|Public domain\b|PDM\b)", re.I)
HOSTS = {"commons.wikimedia.org", "upload.wikimedia.org", "thumb.wikimedia.org"}


def get(url, max_bytes=40_000_000):
    for attempt in range(3):
        try:
            with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=30) as response:
                if urlsplit(response.geturl()).hostname not in HOSTS:
                    raise ValueError("Unexpected download host")
                data = response.read(max_bytes + 1)
                if len(data) > max_bytes:
                    raise ValueError("Download exceeds size limit")
                return data
        except HTTPError as exc:
            if exc.code not in {429, 503} or attempt == 2:
                raise
            wait = exc.headers.get("Retry-After")
            if wait and (not wait.isdigit() or int(wait) > 25):
                raise
            time.sleep(int(wait) if wait else 5)


def wiki(**params):
    return json.loads(get(f"{API}?{urlencode(params | {'action': 'query', 'format': 'json', 'formatversion': 2})}"))["query"]


def clean(text):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", "", text)).split())


def metadata(titles, width):
    result = wiki(titles="|".join(titles), redirects=1, prop="imageinfo", iiprop="url|size|extmetadata", iiurlwidth=width,
                  iiextmetadatafilter="Artist|Credit|LicenseShortName|LicenseUrl|ImageDescription|DateTimeOriginal")
    pages = {page["title"]: page for page in result["pages"]}
    aliases = {row["from"]: row["to"] for group in ("normalized", "redirects") for row in result.get(group, [])}
    for original in titles:
        title = original
        for _ in range(3):
            title = aliases.get(title, title)
        page = pages.get(title, {})
        if not page.get("imageinfo"):
            continue
        info = page["imageinfo"][0]
        meta = info.get("extmetadata", {})
        value = lambda key: clean(meta.get(key, {}).get("value", ""))  # noqa: E731
        license_name, credit = value("LicenseShortName"), value("Artist") or value("Credit")
        if not ALLOWED.search(license_name) or not credit:
            continue
        yield original, {
            "title": title.removeprefix("File:"),
            "page": f"https://commons.wikimedia.org/wiki/{quote(title.replace(' ', '_'), safe=':')}",
            "credit": credit, "license": license_name, "license_url": value("LicenseUrl"),
            "date": value("DateTimeOriginal"), "description": value("ImageDescription")[:300],
            "width": info.get("width", 0), "height": info.get("height", 0),
        }, info


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("episode", help="đường dẫn episode.json (tính từ gốc repo)")
    parser.add_argument("--discover", metavar="QUERY", help="liệt kê ứng viên có giấy phép để duyệt")
    parser.add_argument("--only", nargs="+", metavar="ID", help="chỉ tải các id này trong commons.json")
    parser.add_argument("--width", type=int, choices=(1280, 1920, 2560), default=2560, help="bề rộng bản tải về (mặc định 2560)")
    parser.add_argument("--min-width", type=int, default=1600, help="bỏ ảnh gốc hẹp hơn (mặc định 1600)")
    args = parser.parse_args()

    manifest = (ROOT / args.episode).resolve()
    if ROOT not in manifest.parents or not manifest.is_file():
        parser.error("episode.json phải nằm trong repo")
    episode_id = json.loads(manifest.read_text(encoding="utf-8"))["episodeId"]
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", episode_id):
        parser.error("episodeId không hợp lệ")

    if args.discover:
        hits = wiki(list="search", srnamespace=6, srlimit=20, srsearch=args.discover)["search"]
        rows = [row for _, row, _ in metadata([hit["title"] for hit in hits], args.width)]
        rows.sort(key=lambda r: -r["width"])
        for row in rows:
            flag = "" if row["width"] >= args.min_width else "  [nhỏ]"
            print(f"{row['width']}×{row['height']}{flag}  {row['license']}  {row['title']}\n    {row['credit']} · {row['page']}")
        if not rows:
            print("Không có ứng viên đủ giấy phép.")
        return

    config_path = manifest.parent / "commons.json"
    if not config_path.is_file():
        parser.error(f"thiếu {config_path.relative_to(ROOT).as_posix()} (danh sách ảnh đã duyệt)")
    config = json.loads(config_path.read_text(encoding="utf-8"))
    if any(not re.fullmatch(r"[a-z0-9][a-z0-9-]*", item["id"]) for item in config):
        parser.error("id trong commons.json chỉ gồm chữ thường/số/gạch ngang")
    if args.only:
        config = [item for item in config if item["id"] in set(args.only)]

    dest = ROOT / "images/documentary" / episode_id / "commons"
    index_path = ROOT / "source/documentary" / episode_id / "commons-index.json"
    ready = json.loads(index_path.read_text(encoding="utf-8")) if index_path.exists() else {}
    pending = [item for item in config if not (item["id"] in ready and (ROOT / ready[item["id"]]["file"]).is_file())]
    candidates = list(dict.fromkeys("File:" + t for item in pending for t in item["titles"]))
    urls = {}
    for i in range(0, len(candidates), 35):
        for title, row, media in metadata(candidates[i:i + 35], args.width):
            urls[title] = (row, media)
        time.sleep(1.5 if i + 35 < len(candidates) else 0)
    dest.mkdir(parents=True, exist_ok=True)
    for item in pending:
        path = dest / f"{item['id']}.jpg"
        for name in item["titles"]:
            hit = urls.get("File:" + name)
            if not hit:
                continue
            row, media = hit
            if row["width"] < args.min_width:
                print(f"{item['id']}: {name} chỉ rộng {row['width']}px (< {args.min_width}) – thử title khác", flush=True)
                continue
            url = media.get("thumburl") or media.get("url")
            try:
                with Image.open(BytesIO(get(url))) as decoded:
                    image = ImageOps.exif_transpose(decoded).convert("RGB")
                    image.thumbnail((args.width, args.width), Image.Resampling.LANCZOS)
                    image.save(path, quality=90, optimize=True)
            except (OSError, ValueError) as exc:
                print(f"{item['id']}: {exc}", flush=True)
                continue
            ready[item["id"]] = row | {"file": path.relative_to(ROOT).as_posix(), "label": item.get("label", ""), "brief": item.get("brief", ""),
                                       "changes": "EXIF orientation, resize, JPEG encoding; crop in edit"}
            write_json(index_path, ready)
            print(f"{item['id']} · {image.width}×{image.height} · {row['license']}", flush=True)
            break
        else:
            print(f"{item['id']}: không có ảnh đủ giấy phép/kích thước", flush=True)
        time.sleep(0.7)

    snippet = {item["id"]: {"file": ready[item["id"]]["file"], "status": "ready", "kind": "photo",
                            "credit": f"{ready[item['id']]['credit']} · {ready[item['id']]['license']}"}
               for item in config if item["id"] in ready}
    print(f"\n{len(snippet)}/{len(config)} ảnh sẵn sàng · sổ nguồn: {index_path.relative_to(ROOT).as_posix()}")
    if snippet:
        print("Dán vào \"assets\" của manifest:")
        json.dump(snippet, sys.stdout, ensure_ascii=False, indent=2)
        print()


if __name__ == "__main__":
    main()
