// Đóng gói layer (SVG + manifest) thành labs/kinetic/assets/milkshake-layers-data.js để trang HTML dùng (không fetch được khi render).
import fs from 'node:fs';
const svg = fs.readFileSync('labs/kinetic/out/layers/milkshake-layers.svg', 'utf8'), man = JSON.parse(fs.readFileSync('labs/kinetic/out/layers/manifest.json', 'utf8'));
const attr = (tag, n) => (tag.match(new RegExp(`\\s${n}="([^"]*)"`)) || [])[1];
const paths = Object.fromEntries([...svg.matchAll(/<path [^>]*>/g)].map(m => [attr(m[0], 'id'), m[0]]));
const layers = man.layers.map(l => { const t = paths[l.name]; return { name: l.name, group: l.group, center: l.center, bbox: l.bbox, d: attr(t, 'd'), fill: attr(t, 'fill'), stroke: attr(t, 'stroke') || null, sw: attr(t, 'stroke-width') || null }; });
fs.mkdirSync('labs/kinetic/assets', { recursive: true });
fs.writeFileSync('labs/kinetic/assets/milkshake-layers-data.js', 'window.KT_ART = ' + JSON.stringify({ canvas: man.canvas, layers }) + ';\n');
console.log('layers', layers.length);
