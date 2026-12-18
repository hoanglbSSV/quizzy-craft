"""Relief image of the Kanto plain from NOAA ETOPO 2022 (60 arc-second) for the G-Cans Short.

  python documentary/tools/fetch-dem.py --bbox 138.5 34.8 141.1 37.1 --step 1 --out out/documentary/gcans-tokio/kanto-etopo60.json
  python -X utf8 -I scripts/weltkompass/gcans-tokio/prepare-relief.py

Equirectangular image (lon scaled by cos 36 deg), sea navy, lowland below ~20 m tinted blue, hillshade from the DEM.
Writes images/documentary/gcans-tokio/kanto-relief.jpg and kanto-relief.json (bbox + size for pin placement).
"""
import base64
import json
import math
import struct
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
SRC = ROOT / "out/documentary/gcans-tokio/kanto-etopo60.json"
DEST = ROOT / "images/documentary/gcans-tokio"

grid = json.loads(SRC.read_text(encoding="utf-8"))
w, h = grid["width"], grid["height"]
raw = base64.b64decode(grid["metersInt16LE"])
z = np.array(struct.unpack(f"<{w * h}h", raw), dtype=np.float32).reshape(h, w)[::-1]  # row 0 = north
west, east, south, north = grid["west"], grid["east"], grid["south"], grid["north"]

per_deg_lat = 640
width = round((east - west) * math.cos(math.radians(36)) * per_deg_lat)
height = round((north - south) * per_deg_lat)
elev = np.asarray(Image.fromarray(z, mode="F").resize((width, height), Image.Resampling.BICUBIC), dtype=np.float32)
kernel = np.exp(-0.5 * (np.arange(-15, 16) / 5.0) ** 2)
kernel /= kernel.sum()
for axis in (0, 1):
    elev = np.apply_along_axis(lambda line: np.convolve(np.pad(line, 15, mode="edge"), kernel, mode="valid"), axis, elev).astype(np.float32)

land = elev > 0
dy, dx = np.gradient(np.maximum(elev, 0))
scale = 9.0 / (per_deg_lat * 111_000 / 1.0 / 1.0) * 60  # exaggerate low relief
az, alt = math.radians(315), math.radians(42)
slope = np.arctan(np.hypot(dx, dy) * scale * 8)
aspect = np.arctan2(dy, -dx)
shade = np.sin(alt) * np.cos(slope) + np.cos(alt) * np.sin(slope) * np.cos(az - aspect)
shade = np.clip((shade - 0.5) * 2.2 + 0.55, 0, 1)

navy = np.array([11, 20, 36], dtype=np.float32)
deep = np.array([6, 12, 24], dtype=np.float32)
low = np.array([36, 110, 156], dtype=np.float32)
mid = np.array([54, 72, 78], dtype=np.float32)
high = np.array([112, 104, 92], dtype=np.float32)
t_low = np.clip(elev / 22, 0, 1)[..., None]
t_mid = np.clip((elev - 22) / 160, 0, 1)[..., None]
t_high = np.clip((elev - 235) / 1200, 0, 1)[..., None]
ground = low * (1 - t_low) + mid * t_low
ground = ground * (1 - t_mid) + high * t_mid
ground = ground * (1 - t_high) + np.array([170, 168, 160], dtype=np.float32) * t_high
ground = ground * (0.42 + 0.62 * shade[..., None])
depth = np.clip(-elev / 1500, 0, 1)[..., None]
sea = navy * (1 - depth) + deep * depth
rgb = np.where(land[..., None], ground, sea)
# thin coast line
edge = land ^ np.roll(land, 1, 0) | land ^ np.roll(land, 1, 1)
rgb[edge] = rgb[edge] * 0.4 + np.array([150, 200, 230], dtype=np.float32) * 0.6

DEST.mkdir(parents=True, exist_ok=True)
Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).save(DEST / "kanto-relief.jpg", quality=90)
# bright overlay for land below 12 m (animated in the Short as "Tiefland")
alpha = np.where(land, np.clip((12 - elev) / 5, 0, 1), 0) * 0.78
overlay = np.zeros((height, width, 4), dtype=np.uint8)
overlay[..., 0], overlay[..., 1], overlay[..., 2] = 80, 205, 255
overlay[..., 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(overlay, "RGBA").save(DEST / "kanto-lowland.png", optimize=True)
(DEST / "kanto-relief.json").write_text(json.dumps({
    "west": west, "east": east, "south": south, "north": north, "width": width, "height": height,
    "source": "NOAA ETOPO 2022 60 arc-second (ERDDAP)",
}, indent=2) + "\n", encoding="utf-8")
print(width, height)
