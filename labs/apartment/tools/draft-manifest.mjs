// Tạo manifest NHÁP (khung dựng trung tính) từ một thư mục ảnh căn hộ — để agent chỉnh chữ/anchor sau khi XEM ẢNH.
// Dùng: node labs/apartment/tools/draft-manifest.mjs --dir=images/apartment/<slug> [--id=<slug>] [--duration=36] [--profile=neutral-modern-v1] [--out=labs/apartment/videos/<slug>.js]
// Không bịa gì: chữ là tiêu đề trung tính, không callout, listing toàn null, không audio. Sau đó: xem ảnh → viết lại headline/caption → thêm callout (nếu muốn) → preflight.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join, relative, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { imageInfo } from './image-info.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const opt = {}; for (const a of process.argv.slice(2)) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
if (!opt.dir) { console.error('Thiếu --dir=images/apartment/<slug>'); process.exit(2); }
const dir = resolve(ROOT, String(opt.dir));
if (!existsSync(dir)) { console.error(`Không thấy thư mục ảnh: ${opt.dir}`); process.exit(2); }
const slug = String(opt.id || basename(dir)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'apartment';
const profile = String(opt.profile || 'neutral-modern-v1');

/* ---- đọc ảnh, bỏ file lỗi (báo rõ), bỏ ảnh trùng nội dung ---- */
const files = readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const assets = [], seen = new Map();
for (const f of files) {
  const buf = readFileSync(join(dir, f)), inf = imageInfo(buf);
  const hash = createHash('sha1').update(buf).digest('hex');
  if (seen.has(hash)) { console.warn(`! Bỏ qua ảnh trùng nội dung: ${f} (giống ${seen.get(hash)})`); continue; }
  seen.set(hash, f);
  if (!inf) { console.warn(`! Bỏ qua ảnh hỏng/không đọc được: ${f}`); continue; }
  const swap = inf.orient >= 5 && inf.orient <= 8;
  assets.push({ id: `img${String(assets.length + 1).padStart(2, '0')}`, file: relative(ROOT, join(dir, f)).replace(/\\/g, '/'), w: swap ? inf.h : inf.w, h: swap ? inf.w : inf.h });
}
if (!assets.length) { console.error('Không có ảnh JPG/PNG/WebP đọc được trong thư mục.'); process.exit(1); }

/* ---- shot list: hero → các cảnh giữa (xen toàn cảnh / chi tiết, tái dùng ảnh với vai trò khác) → close ---- */
const n = assets.length;
const duration = Number(opt.duration || Math.min(45, Math.max(20, 6 * n + 6)));
if (!(duration >= 12)) { console.error('duration tối thiểu 12 giây'); process.exit(1); }
const S = Math.max(3, Math.round(duration / 6));                 // số cảnh, mỗi cảnh ~6s
const closeLen = 6, heroLen = 5, mid = S - 2;
const midLen = Math.round(((duration - closeLen - heroLen) / mid) * 2) / 2;
const bounds = [0, heroLen]; for (let k = 1; k < mid; k++) bounds.push(heroLen + k * midLen); bounds.push(duration - closeLen, duration);
const scenes = [];
const uniq = assets.map((a) => a.id);
for (let k = 0; k < S; k++) {
  const start = bounds[k], end = bounds[k + 1], id = `s${String(k + 1).padStart(2, '0')}`;
  const base = { id, start, end };
  if (k === 0) scenes.push({ ...base, preset: 'hero-reveal', asset: uniq[0], theme: 'dark', headline: ['Không gian thật.'] });
  else if (k === S - 1) scenes.push({ ...base, preset: 'brand-close', asset: uniq[0], theme: 'dark', transition: { type: 'fade', dur: 0.6 }, headline: ['Xem tận mắt.'] });
  else {
    const j = k - 1, wide = j < n - 1 || j % 2 === 0;           // ảnh chưa dùng → toàn cảnh; hết ảnh thì xen chi tiết (cùng nguồn, vai trò khác)
    const asset = uniq[(j + 1) % n] || uniq[0];
    scenes.push(wide
      ? { ...base, preset: 'editorial-wide', asset, theme: k % 2 ? 'light' : 'dark', transition: k % 2 ? 'wipe-up' : 'wipe-left', headline: [`Góc nhìn ${j + 1}.`] }
      : { ...base, preset: 'detail-split', asset, theme: 'dark', transition: 'wipe-up', headline: ['Chi tiết.'], focal: [0.5, 0.5] });
  }
}

const manifest = {
  version: 1, id: slug, mode: 'demo',
  output: { width: 1080, height: 1920, fps: 30, duration },
  profile,
  listing: { displayName: null, assetSetCode: null, price: null, areaM2: null, bedrooms: null, bathrooms: null, contact: null },
  assets: assets.map(({ id, file }) => ({ id, file })),
  scenes,
  audio: { music: null, voice: [], sfx: 'none' },
  claims: [],
};
const outFile = resolve(ROOT, String(opt.out || `labs/apartment/videos/${slug}.js`));
mkdirSync(dirname(outFile), { recursive: true });
if (existsSync(outFile) && !opt.force) { console.error(`Đã có ${relative(ROOT, outFile)} — thêm --force để ghi đè, hoặc đặt --out khác.`); process.exit(1); }
writeFileSync(outFile, `/* BẢN NHÁP sinh tự động từ ${opt.dir} (${n} ảnh, ${duration}s). CHƯA có nội dung thật:
   xem từng ảnh rồi viết lại headline/caption theo chi tiết nhìn thấy, chọn crop/focal, thêm callout nếu muốn.
   Mục null = ẩn. Không thêm giá/diện tích/số phòng/liên hệ nếu người dùng chưa cung cấp. */\nwindow.QUIZ_DATA = ${JSON.stringify(manifest, null, 2)};\n`);
console.log(`✔ ${relative(ROOT, outFile)}: ${n} ảnh → ${S} cảnh, ${duration}s`);
for (const a of assets) console.log(`  ${a.id}  ${a.w}×${a.h} ${a.w >= a.h ? 'ngang' : 'dọc'}  ${a.file}`);
console.log(`Tiếp: sửa chữ → node labs/apartment/tools/preflight.mjs ${relative(ROOT, outFile).replace(/\\/g, '/')}`);
