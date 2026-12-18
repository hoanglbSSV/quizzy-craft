import { readFileSync, writeFileSync } from 'node:fs';

// PB2002 by Peter Bird, GeoJSON conversion by fraxen and contributors.
const url = 'https://raw.githubusercontent.com/fraxen/tectonicplates/master/GeoJSON/PB2002_boundaries.json';
const file = process.argv[2];
const response = file ? JSON.parse(readFileSync(file, 'utf8')) : await fetch(url, { signal: AbortSignal.timeout(30_000) }).then((result) => {
  if (!result.ok) throw new Error(`PB2002 HTTP ${result.status}`);
  return result.json();
});
const plates = new Set(['AM', 'OK', 'PA', 'PS']);
const inside = ([lon, lat]) => lon > 120 && lon < 160 && lat > 20 && lat < 53;
const boundaries = [];

for (const feature of response.features) {
  const { PlateA, PlateB, Type } = feature.properties;
  if (!plates.has(PlateA) || !plates.has(PlateB) || feature.geometry.type !== 'LineString') continue;
  const points = feature.geometry.coordinates;
  let segment = [];
  for (const [index, point] of points.entries()) {
    if (inside(point) || (index > 0 && inside(points[index - 1])) || (index + 1 < points.length && inside(points[index + 1]))) {
      segment.push(point.map((coordinate) => Math.round(coordinate * 10000) / 10000));
    } else if (segment.length) {
      if (segment.length > 1) boundaries.push({ subduction: Type === 'subduction', points: segment });
      segment = [];
    }
  }
  if (segment.length > 1) boundaries.push({ subduction: Type === 'subduction', points: segment });
}

if (!boundaries.length) throw new Error('Không tìm thấy ranh giới mảng cho bản đồ Nhật Bản.');
writeFileSync(new URL('./graphics/plate-boundaries.json', import.meta.url), `${JSON.stringify(boundaries)}\n`);
