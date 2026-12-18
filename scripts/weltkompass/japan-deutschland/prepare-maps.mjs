import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const cache = 'out/documentary/japan-deutschland/cartography';
const upstream = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson';
mkdirSync(cache, { recursive: true });

async function geojson(file, dataset) {
  const path = `${cache}/${file}.geojson`;
  if (!existsSync(path)) {
    const result = await fetch(`${upstream}/${dataset}.geojson`, { signal: AbortSignal.timeout(35_000) });
    if (!result.ok) throw new Error(`Natural Earth ${dataset}: HTTP ${result.status}`);
    const data = await result.json();
    writeFileSync(path, JSON.stringify(data));
    return data;
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

const countries = await geojson('countries', 'ne_50m_admin_0_countries');
const ringsOf = ({ geometry }) => geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
const countriesById = Object.fromEntries(['JPN', 'DEU'].map((id) => [id, ringsOf(countries.features.find((country) => country.properties.ADM0_A3 === id))]));
const radians = Math.PI / 180;

function mercator([lon, lat]) {
  const limited = Math.min(82, Math.max(-78, lat));
  return [lon * radians, -Math.log(Math.tan(Math.PI / 4 + limited * radians / 2))];
}

// Equal Earth on the authalic sphere (Šavrič, Patterson & Jenny), unit radius.
function equalEarth([lon, lat]) {
  const a1 = 1.340264, a2 = -0.081106, a3 = 0.000893, a4 = 0.003796;
  const theta = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * radians));
  const d = a1 + 3 * a2 * theta ** 2 + 7 * a3 * theta ** 6 + 9 * a4 * theta ** 8;
  return [2 * Math.sqrt(3) * lon * radians * Math.cos(theta) / (3 * d), -(a1 * theta + a2 * theta ** 3 + a3 * theta ** 7 + a4 * theta ** 9)];
}

const trim = (x) => Number(x.toFixed(2));
const pathOf = (rings, transform, close = true) => rings.map((ring) => ring.map((point, i) => {
  const [x, y] = transform(point).map(trim);
  return `${i ? 'L' : 'M'}${x},${y}`;
}).join('') + (close ? 'Z' : '')).join('');

function centerShape(rings) {
  const points = rings.flat();
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const center = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
  return { center, shape: rings.map((ring) => ring.map(([x, y]) => [(x - center[0]) * 980, (y - center[1]) * 980])) };
}

const identity = (point) => point;
const comparison = {};
const centers = {};
for (const [key, project] of Object.entries({ mercator, equalEarth })) {
  comparison[key] = {};
  centers[key] = {};
  for (const [id, rings] of Object.entries(countriesById)) {
    const { center, shape } = centerShape(rings.map((ring) => ring.map(project)));
    comparison[key][id] = pathOf(shape, identity);
    centers[key][id] = center;
  }
  const area = (rings) => Math.abs(rings.reduce((sum, ring) => sum + ring.reduce((area, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return area + (x * ny - nx * y) / 2;
  }, 0), 0));
  const ratio = area(countriesById.JPN.map((ring) => ring.map(project))) / area(countriesById.DEU.map((ring) => ring.map(project)));
  console.log(`${key}: Fläche JP/DE im Kartendatensatz ${ratio.toFixed(3)}`);
  if (key === 'equalEarth' ? ratio <= 1 : ratio >= 1) throw new Error(`Thứ tự diện tích không đúng trong ${key}`);
}

const projectWorld = (point) => {
  const [x, y] = mercator(point);
  return [440 + x * 127, 319 + y * 127];
};
const parallels = [-45, -30, -15, 0, 15, 30, 45, 60, 75];
const meridians = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const world = {
  grid: pathOf([
    ...parallels.map((lat) => [[-180, lat], [180, lat]]),
    ...meridians.map((lon) => [[lon, 78], [lon, -66]]),
  ], projectWorld, false),
  equator: pathOf([[[-180, 0], [180, 0]]], projectWorld, false),
  countries: Object.fromEntries(Object.entries(countriesById).map(([id, rings]) => [id, pathOf(rings, projectWorld)])),
  points: { JPN: projectWorld([138.9, 37.1]).map(trim), DEU: projectWorld([10.9, 51.3]).map(trim) },
};

writeFileSync(new URL('./graphics/maps.json', import.meta.url), JSON.stringify({ comparison, centers, world }) + '\n');
