"""Tải/cắt ảnh vệ tinh công cộng (EPSG:4326) khớp chính xác bbox của lưới DEM (fetch-dem.py)
và lưu cache offline cho terrain-tour.mjs (Three.js 3D terrain).

Cách dùng:
  python documentary/tools/fetch-satellite.py --dem source/documentary/schweiz/schweiz-etopo60.json --out images/documentary/schweiz/satellite-alps.jpg
  python documentary/tools/fetch-satellite.py --bbox 4.5 44.8 12.0 49.0 --out images/documentary/demo/sat.jpg [--size 2048] [--force]

Nguồn công cộng thử theo thứ tự:
  1. EOX Sentinel-2 Cloudless (s2cloudless-2021, CC BY 4.0) — độ nét cao, màu thật không mây
  2. NASA GIBS Blue Marble Next Generation (Public Domain) — dự phòng toàn cầu
  3. Fallback offline: tạo ảnh shaded-relief tự nhiên từ chính file DEM bằng Pillow (khi mất mạng / rate-limit)
"""
import argparse
import base64
import io
import json
import math
import struct
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[2]
AGENT = "DocumentaryAssetFetcher/2.0 (editorial cartography)"

WMS_PROVIDERS = [
    {
        "id": "eox-s2cloudless",
        "name": "Sentinel-2 Cloudless 2021 (EOX IT Services)",
        "license": "CC BY 4.0 (contains modified Copernicus Sentinel data)",
        "url": "https://tiles.maps.eox.at/wms",
        "params": {
            "SERVICE": "WMS",
            "REQUEST": "GetMap",
            "VERSION": "1.1.1",
            "LAYERS": "s2cloudless-2021",
            "STYLES": "",
            "SRS": "EPSG:4326",
            "FORMAT": "image/jpeg",
        },
    },
    {
        "id": "nasa-gibs-bluemarble",
        "name": "NASA GIBS Blue Marble Shaded Relief & Bathymetry",
        "license": "Public Domain (NASA Earth Observatory)",
        "url": "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi",
        "params": {
            "SERVICE": "WMS",
            "REQUEST": "GetMap",
            "VERSION": "1.1.1",
            "LAYERS": "BlueMarble_ShadedRelief_Bathymetry",
            "STYLES": "",
            "SRS": "EPSG:4326",
            "FORMAT": "image/jpeg",
        },
    },
]


def fetch_wms(provider, bbox, size, timeout=60):
    west, south, east, north = bbox
    params = dict(provider["params"])
    params.update({
        "BBOX": f"{west:.6f},{south:.6f},{east:.6f},{north:.6f}",
        "WIDTH": str(size),
        "HEIGHT": str(size),
    })
    url = f"{provider['url']}?{urlencode(params)}"
    req = Request(url, headers={"User-Agent": AGENT})
    with urlopen(req, timeout=timeout) as resp:
        ctype = resp.headers.get("Content-Type", "")
        data = resp.read()
    if "image" not in ctype.lower() or len(data) < 8192:
        raise RuntimeError(f"Phản hồi không phải ảnh hợp lệ ({ctype}, {len(data)} bytes)")
    img = Image.open(io.BytesIO(data)).convert("RGB")
    if img.size != (size, size):
        img = img.resize((size, size), Image.Resampling.LANCZOS)
    return img, url


def lerp_rgb(a, b, t):
    t = max(0.0, min(1.0, t))
    return (
        int(a[0] + (b[0] - a[0]) * t),
        int(a[1] + (b[1] - a[1]) * t),
        int(a[2] + (b[2] - a[2]) * t),
    )


def render_shaded_relief_fallback(dem, size=1024):
    """Fallback offline chất lượng cao: tô màu địa hình tự nhiên Natural Earth II + hillshade đa hướng."""
    w, h = int(dem["width"]), int(dem["height"])
    raw = base64.b64decode(dem["metersInt16LE"])
    elev = struct.unpack(f"<{w * h}h", raw)

    out_w = min(size, max(512, w * 2))
    out_h = min(size, max(512, h * 2))
    buf = bytearray(out_w * out_h * 3)

    # Bảng màu tự nhiên kiểu Natural Earth II (không xanh-xám nhựa)
    stops_land = [
        (0, (132, 152, 114)),      # đồng bằng xanh olive dịu
        (350, (162, 174, 134)),    # đồi thấp
        (900, (186, 178, 146)),    # trung du / đá vôi
        (1700, (158, 146, 132)),   # núi đá cao
        (2500, (214, 212, 208)),   # băng tuyết chuyển tiếp
        (3600, (242, 244, 246)),   # đỉnh tuyết
    ]
    stops_sea = [
        (-4000, (46, 74, 96)),
        (-800, (74, 110, 132)),
        (0, (124, 158, 174)),
    ]

    def sample(u, v):
        x = max(0.0, min(1.0, u)) * (w - 1)
        y = max(0.0, min(1.0, v)) * (h - 1)
        x0, y0 = int(x), int(y)
        x1, y1 = min(x0 + 1, w - 1), min(y0 + 1, h - 1)
        fx, fy = x - x0, y - y0
        r0 = elev[y0 * w + x0] * (1 - fx) + elev[y0 * w + x1] * fx
        r1 = elev[y1 * w + x0] * (1 - fx) + elev[y1 * w + x1] * fx
        return r0 * (1 - fy) + r1 * fy

    def color_for(m):
        stops = stops_land if m >= 0 else stops_sea
        if m <= stops[0][0]:
            return stops[0][1]
        for i in range(1, len(stops)):
            if m <= stops[i][0]:
                t = (m - stops[i - 1][0]) / max(1e-6, stops[i][0] - stops[i - 1][0])
                return lerp_rgb(stops[i - 1][1], stops[i][1], t)
        return stops[-1][1]

    step_u = 1.0 / max(1, out_w - 1)
    step_v = 1.0 / max(1, out_h - 1)
    for py in range(out_h):
        # Ảnh top = North (v=1 trong DEM), bottom = South (v=0 trong DEM)
        v = 1.0 - py / max(1, out_h - 1)
        row_off = py * out_w * 3
        for px in range(out_w):
            u = px / max(1, out_w - 1)
            m = sample(u, v)
            dzx = (sample(u + step_u, v) - sample(u - step_u, v)) * 0.0022
            dzy = (sample(u, v + step_v) - sample(u, v - step_v)) * 0.0022
            # Hillshade hướng Tây-Bắc tự nhiên
            shade = max(0.68, min(1.24, 1.0 + (-dzx * 0.72 + dzy * 0.68)))
            r, g, b = color_for(m)
            idx = row_off + px * 3
            buf[idx] = min(255, int(r * shade))
            buf[idx + 1] = min(255, int(g * shade))
            buf[idx + 2] = min(255, int(b * shade))

    img = Image.frombytes("RGB", (out_w, out_h), bytes(buf))
    if (out_w, out_h) != (size, size):
        img = img.resize((size, size), Image.Resampling.LANCZOS)
    return img


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dem", help="File DEM JSON (tự đọc bbox từ west/south/east/north)")
    ap.add_argument("--bbox", nargs=4, type=float, metavar=("WEST", "SOUTH", "EAST", "NORTH"))
    ap.add_argument("--out", required=True, help="Đường dẫn ảnh đầu ra (.jpg/.png) tính từ gốc repo")
    ap.add_argument("--size", type=int, default=2048, help="Kích thước cạnh vuông (mặc định 2048)")
    ap.add_argument("--force", action="store_true", help="Tải lại kể cả khi đã có file cache")
    ap.add_argument("--offline", action="store_true", help="Bỏ qua tải mạng, sinh ngay shaded-relief fallback từ DEM")
    a = ap.parse_args()

    dem = None
    if a.dem:
        dem_path = ROOT / a.dem
        dem = json.loads(dem_path.read_text(encoding="utf-8"))
        bbox = (float(dem["west"]), float(dem["south"]), float(dem["east"]), float(dem["north"]))
    elif a.bbox:
        bbox = tuple(a.bbox)
    else:
        sys.exit("✖ Cần truyền --dem <file.json> hoặc --bbox WEST SOUTH EAST NORTH")

    out_path = ROOT / a.out
    meta_path = out_path.with_suffix(".meta.json")
    if out_path.exists() and out_path.stat().st_size > 8192 and not a.force:
        print(f"✔ Dùng cache sẵn có: {out_path.relative_to(ROOT).as_posix()}")
        return

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img = None
    used_meta = None

    if not a.offline:
        for prov in WMS_PROVIDERS:
            try:
                print(f"↓ Thử {prov['name']} ({a.size}×{a.size})...")
                img, url = fetch_wms(prov, bbox, a.size)
                # Nhẹ tay cân bằng độ tương phản cho ảnh vệ tinh nhìn sạch trên nền 3D ACES
                img = ImageEnhance.Contrast(img).enhance(1.06)
                used_meta = {
                    "provider": prov["id"],
                    "source": prov["name"],
                    "license": prov["license"],
                    "query": url,
                }
                break
            except Exception as exc:
                print(f"  ! {prov['id']} thất bại: {exc}")

    if img is None:
        if dem is None:
            sys.exit("✖ Không tải được ảnh vệ tinh và không có --dem để dựng fallback shaded-relief.")
        print("↻ Chuyển sang fallback offline: Natural Earth shaded-relief từ DEM...")
        img = render_shaded_relief_fallback(dem, min(a.size, 1536))
        used_meta = {
            "provider": "dem-shaded-relief-fallback",
            "source": "NOAA ETOPO 2022 Shaded Relief (offline fallback)",
            "license": "Public Domain (NOAA NCEI)",
            "query": a.dem,
        }

    save_kwargs = {"quality": 92, "optimize": True} if out_path.suffix.lower() in (".jpg", ".jpeg") else {}
    img.save(out_path, **save_kwargs)
    meta = {
        **used_meta,
        "bbox": {"west": bbox[0], "south": bbox[1], "east": bbox[2], "north": bbox[3]},
        "width": img.width,
        "height": img.height,
        "fetchedAt": datetime.now(timezone.utc).isoformat(),
    }
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"✔ {out_path.relative_to(ROOT).as_posix()} ({img.width}×{img.height}, {out_path.stat().st_size / 1e3:.0f} KB) · {meta['source']}")


if __name__ == "__main__":
    main()
