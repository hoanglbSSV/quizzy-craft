"""Lưới độ cao (DEM) của một vùng cho bản đồ địa hình 3D (terrain-tour / defineTerrain) – NOAA ETOPO 2022, 60 arc-second.

  python documentary/tools/fetch-dem.py --bbox WEST SOUTH EAST NORTH --out source/documentary/<tập>/<vùng>-etopo60.json [--step N]

  ví dụ Iceland (tập 1): --bbox -28 61.2 -10.5 68.7
bbox theo độ (kinh độ -180..180, âm = Tây). Nên lấy rộng hơn đất liền ~1–2° để có thềm lục địa + mép mờ.
--step: lấy 1 điểm mỗi N ô (mặc định tự chọn để cạnh dài ≤ 1100 điểm – lưới mesh chỉ 480×420, dày hơn chỉ làm nặng bundle).
Kết quả: {dataset, source, width, height, west, east, south, north, metersInt16LE (base64, hàng 0 = phía Nam)}.
Nguồn là dữ liệu công khai; ghi "NOAA ETOPO 2022" + link truy vấn vào sổ nguồn của tập.
"""
import argparse
import base64
import json
import math
import struct
import sys
from pathlib import Path
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
BASE = "https://oceanwatch.pifsc.noaa.gov/erddap/griddap/ETOPO_2022_v1_60s.csv0"
AGENT = "DocumentaryAssetFetcher/1.0 (editorial research; NOAA ERDDAP)"
CELL = 1 / 60


def query_url(south, north, lon0, lon1, step):
    q = f"z[({south}):{step}:({north})][({lon0}):{step}:({lon1})]"
    return BASE + "?" + quote(q, safe="():")


def fetch(url):
    with urlopen(Request(url, headers={"User-Agent": AGENT}), timeout=300) as r:
        text = r.read().decode("utf-8")
    rows = {}
    for line in text.splitlines():
        if not line.strip():
            continue
        lat, lon, z = line.split(",")
        rows.setdefault(float(lat), []).append((float(lon), z))
    return rows


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--bbox", nargs=4, type=float, required=True, metavar=("WEST", "SOUTH", "EAST", "NORTH"))
    ap.add_argument("--out", required=True)
    ap.add_argument("--step", type=int, default=0)
    a = ap.parse_args()
    west, south, east, north = a.bbox
    if not (-180 <= west < east <= 180 and -90 <= south < north <= 90):
        sys.exit("✖ bbox sai: cần WEST < EAST (-180..180) và SOUTH < NORTH")
    step = a.step or max(1, math.ceil(max(east - west, north - south) / CELL / 1100))

    # Dataset dùng kinh độ 0..360. Vùng cắt qua kinh tuyến 0 → hai truy vấn rồi ghép (Tây trước).
    to360 = lambda x: x % 360
    if west < 0 <= east:
        parts = [(to360(west), 360 - CELL / 2), (0, east)]
    else:
        parts = [(to360(west), to360(east) if east != 180 else 180)]
    urls = [query_url(south, north, lo, hi, step) for lo, hi in parts]
    merged = {}
    for url in urls:
        print("↓", url)
        for lat, cells in fetch(url).items():
            merged.setdefault(lat, []).extend(cells)

    lats = sorted(merged)
    width = len(merged[lats[0]])
    if any(len(merged[lat]) != width for lat in lats):
        sys.exit("✖ Các hàng có số điểm khác nhau – thử bbox/step khác")
    values = []
    for lat in lats:   # hàng 0 = phía Nam (terrain-tour đọc v = (lat - south) / (north - south))
        for _, z in merged[lat]:
            v = 0 if z in ("NaN", "") else round(float(z))
            values.append(max(-32768, min(32767, v)))
    lon_first, lon_last = merged[lats[0]][0][0], merged[lats[0]][-1][0]
    signed = lambda x: x - 360 if x > 180 else x
    grid = {
        "dataset": "NOAA NCEI ETOPO 2022 ice surface, 60 arc seconds" + (f" (every {step}th sample)" if step > 1 else ""),
        "source": urls[0] if len(urls) == 1 else " + ".join(urls),
        "width": width,
        "height": len(lats),
        "west": signed(lon_first),
        "east": signed(lon_last),
        "south": lats[0],
        "north": lats[-1],
        "metersInt16LE": base64.b64encode(struct.pack(f"<{len(values)}h", *values)).decode("ascii"),
    }
    out = ROOT / a.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(grid, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"✔ {out.relative_to(ROOT).as_posix()}  {grid['width']}×{grid['height']} điểm, {min(values)}…{max(values)} m, {out.stat().st_size / 1e6:.1f} MB")
    print(f"  wrapper: defineTerrain('wk-terrain-<vùng>', {{ grid, focus:[{(west + east) / 2:.2f}, {(south + north) / 2:.2f}] }})")


if __name__ == "__main__":
    main()
