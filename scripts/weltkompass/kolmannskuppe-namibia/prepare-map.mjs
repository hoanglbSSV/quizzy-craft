import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cacheDirs = [
  'out/documentary/japan-deutschland/cartography/countries.geojson',
  'out/documentary/kolmannskuppe-namibia/cartography/countries.geojson',
];
const upstream = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson';

let countries;
const existing = cacheDirs.find((p) => existsSync(p));
if (existing) {
  countries = JSON.parse(readFileSync(existing, 'utf8'));
} else {
  mkdirSync('out/documentary/kolmannskuppe-namibia/cartography', { recursive: true });
  const res = await fetch(upstream, { signal: AbortSignal.timeout(35_000) });
  if (!res.ok) throw new Error(`Natural Earth HTTP ${res.status}`);
  countries = await res.json();
  writeFileSync(cacheDirs[1], JSON.stringify(countries));
}

const rad = Math.PI / 180;
const mercator = ([lon, lat]) => {
  const clamped = Math.min(82, Math.max(-78, lat));
  return [lon * rad, -Math.log(Math.tan(Math.PI / 4 + clamped * rad / 2))];
};

// Map Southern Africa into a high-precision SVG coordinate space (1000x1000 centered on 18E, -26S)
const origin = mercator([18, -26]);
const scale = 1800; // high precision vector space
const project = (pt) => {
  const [mx, my] = mercator(pt);
  return [Number(((mx - origin[0]) * scale).toFixed(2)), Number(((my - origin[1]) * scale).toFixed(2))];
};

const ringsOf = ({ geometry }) =>
  geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();

const pathOf = (rings) =>
  rings.map((ring) =>
    ring.map((pt, i) => {
      const [x, y] = project(pt);
      return `${i ? 'L' : 'M'}${x},${y}`;
    }).join('') + 'Z'
  ).join('');

const wanted = ['NAM', 'ZAF', 'BWA', 'AGO', 'ZMB', 'ZWE', 'LSO', 'SWZ', 'MOZ', 'MWI', 'MDG'];
const shapes = {};
for (const code of wanted) {
  const feat = countries.features.find((f) => f.properties.ADM0_A3 === code || f.properties.ISO_A3 === code);
  if (!feat) throw new Error(`Thiếu quốc gia ${code} trong Natural Earth.`);
  shapes[code] = pathOf(ringsOf(feat));
}

// Key geographic points
const points = {
  kolmanskop: project([15.23, -26.70]),
  luderitz: project([15.16, -26.65]),
  kapstadt: project([18.42, -33.92]),
  windhoek: project([17.08, -22.56]),
  namibiaCenter: project([17.4, -22.2]),
  southAfricaCenter: project([24.2, -30.5]),
  botswanaCenter: project([23.8, -22.2]),
  atlanticLabel: project([11.8, -29.8]),
};

const outFile = new URL('./graphics/africa-map.json', import.meta.url);
writeFileSync(outFile, JSON.stringify({ shapes, points }) + '\n');
console.log(`Đã tạo bản đồ vector Natural Earth 1:50m (${wanted.length} quốc gia) → ${outFile.pathname}`);
