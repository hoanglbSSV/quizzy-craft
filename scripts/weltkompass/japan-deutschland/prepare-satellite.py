"""Project the July NASA Blue Marble image onto the same pixel grid as the atlas outlines."""

import json
from pathlib import Path
from urllib.request import Request, urlopen

import numpy as np
from PIL import Image


EPISODE = Path(__file__).resolve().parent
ROOT = EPISODE.parents[2]
CACHE = ROOT / 'out/documentary/japan-deutschland/cartography/blue-marble.jpg'
DEST = ROOT / 'images/documentary/japan-deutschland/maps'
NASA = ('https://assets.science.nasa.gov/content/dam/science/esd/eo/images/'
        'bmng/bmng-base/july/world.200407.3x5400x2700.jpg')
REGION_SCALE = 980 * 1.31


def inverse_mercator(x, y):
    return x, np.arctan(np.sinh(-y))


def inverse_equal_earth(x, y):
    a1, a2, a3, a4 = 1.340264, -0.081106, 0.000893, 0.003796
    theta = -y / a1
    for _ in range(7):
        dy = a1 + 3 * a2 * theta**2 + 7 * a3 * theta**6 + 9 * a4 * theta**8
        theta -= (a1 * theta + a2 * theta**3 + a3 * theta**7 + a4 * theta**9 + y) / dy
    dy = a1 + 3 * a2 * theta**2 + 7 * a3 * theta**6 + 9 * a4 * theta**8
    lat = np.arcsin(np.clip(2 * np.sin(theta) / np.sqrt(3), -1, 1))
    lon = np.sqrt(3) * x * dy / (2 * np.cos(theta))
    return lon, lat


def project(source, filename, size, origin, scale, inverse):
    width, height = size
    ox, oy = origin
    x = (np.arange(width, dtype=np.float32)[None, :] + 0.5 - ox) / scale
    y = (np.arange(height, dtype=np.float32)[:, None] + 0.5 - oy) / scale
    lon, lat = inverse(x, y)
    sh, sw = source.shape[:2]
    col = ((lon / (2 * np.pi) + 0.5) * sw - 0.5) % sw
    row = np.clip((0.5 - lat / np.pi) * sh - 0.5, 0, sh - 1)
    left, top = col.astype(np.int32), row.astype(np.int32)
    right, bottom = (left + 1) % sw, np.minimum(top + 1, sh - 1)
    u, v = (col - left)[..., None], (row - top)[..., None]
    upper = source[top, left] * (1 - u) + source[top, right] * u
    lower = source[bottom, left] * (1 - u) + source[bottom, right] * u
    rgb = upper * (1 - v) + lower * v
    Image.fromarray(rgb.clip(0, 255).astype(np.uint8)).save(DEST / filename, quality=88, method=6)


def main():
    if not CACHE.exists():
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        with urlopen(Request(NASA, headers={'User-Agent': 'WeltKompass source download'}), timeout=40) as response:
            data = response.read()
        CACHE.write_bytes(data)
    DEST.mkdir(parents=True, exist_ok=True)
    Image.MAX_IMAGE_PIXELS = 240_000_000  # NASA also distributes this grid at 21600 × 10800.
    with Image.open(CACHE) as image:
        if image.width != 2 * image.height:
            raise ValueError('Blue Marble source must be a 2:1 geographic world image.')
        image.thumbnail((14400, 7200), Image.Resampling.LANCZOS)
        source = np.array(image.convert('RGB'))
    centers = json.loads((EPISODE / 'graphics/maps.json').read_text(encoding='utf-8'))['centers']
    for projection, inverse in [('mercator', inverse_mercator), ('equalEarth', inverse_equal_earth)]:
        for code, (cx, cy) in centers[projection].items():
            origin = (720 - cx * REGION_SCALE, 380 - cy * REGION_SCALE)
            project(source, f'{code.lower()}-{projection.lower()}.webp', (1440, 760), origin, REGION_SCALE, inverse)
    project(source, 'world-mercator.webp', (880, 523), (440, 319), 127, inverse_mercator)
    print('Five NASA Blue Marble textures prepared.')


if __name__ == '__main__':
    main()
