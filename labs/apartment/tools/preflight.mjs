// Kiểm tra manifest video căn hộ TRƯỚC khi chụp/render: file ảnh, timeline, callout, dữ kiện, âm thanh; rồi (nếu có Chrome) kiểm bố cục thật trong trang.
// Dùng: node labs/apartment/tools/preflight.mjs labs/apartment/videos/<slug>.js [--no-layout]
// Thoát mã 1 nếu có lỗi (error). Cảnh báo (warn) và ghi chú (info) không chặn.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { PNG } from 'pngjs';
import { imageInfo } from './image-info.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const skipLayout = args.includes('--no-layout');
if (!file) { console.error('Dùng: node labs/apartment/tools/preflight.mjs labs/apartment/videos/<slug>.js [--no-layout]'); process.exit(2); }
const manifestPath = resolve(ROOT, file);
if (!existsSync(manifestPath)) { console.error(`Không thấy manifest: ${file}`); process.exit(2); }

const out = [];
const add = (level, msg) => out.push({ level, msg });
const err = (m) => add('error', m), warn = (m) => add('warn', m), info = (m) => add('info', m);

/* ---------- nạp manifest + profile (file JS gán window.*) ---------- */
function loadWindow(p) { const sb = { window: {} }; sb.globalThis = sb.window; vm.runInNewContext(readFileSync(p, 'utf8'), sb, { filename: p }); return sb.window; }
let D, PROFILES;
try { D = loadWindow(manifestPath).QUIZ_DATA; } catch (e) { err(`Manifest lỗi cú pháp: ${e.message}`); report(); }
if (!D) { err('Manifest không gán window.QUIZ_DATA'); report(); }
PROFILES = loadWindow(join(ROOT, 'labs', 'apartment', 'profiles.js')).APT_PROFILES;

/* ---------- kiểm tĩnh ---------- */
const PRESETS = ['hero-reveal', 'editorial-wide', 'indexed-features', 'detail-split', 'brand-close'];
const num = (x) => typeof x === 'number' && Number.isFinite(x);
const OUT = D.output || {};
if (D.version !== 1) err('version phải là 1');
if (OUT.width !== 1080 || OUT.height !== 1920) err(`output phải là 1080×1920 (nhận ${OUT.width}×${OUT.height})`);
if (!Number.isInteger(OUT.fps) || OUT.fps < 24) err(`output.fps không hợp lệ: ${OUT.fps}`);
if (!(OUT.duration > 0)) err('output.duration phải > 0');
if (!PROFILES[D.profile]) err(`profile "${D.profile}" không tồn tại (có: ${Object.keys(PROFILES).join(', ')})`);
if (!D.id) warn('manifest thiếu id');
if (!['draft', 'demo', 'final'].includes(D.mode || 'demo')) err(`mode "${D.mode}" không hợp lệ (draft|demo|final)`);

const assetInfo = {}, hashes = new Map();
const assets = Array.isArray(D.assets) ? D.assets : [];
if (!assets.length) err('assets rỗng: cần ít nhất 1 ảnh');
for (const a of assets) {
  if (!a.id || !a.file) { err(`asset thiếu id/file: ${JSON.stringify(a)}`); continue; }
  if (assetInfo[a.id]) { err(`asset id trùng: "${a.id}"`); continue; }
  const p = resolve(ROOT, a.file);
  if (!existsSync(p)) { assetInfo[a.id] = { missing: true }; (D.mode === 'draft' ? warn : err)(`Ảnh "${a.id}" không tồn tại: ${a.file}`); continue; }
  const buf = readFileSync(p), inf = imageInfo(buf);
  if (!inf) { assetInfo[a.id] = { broken: true }; (D.mode === 'draft' ? warn : err)(`Ảnh "${a.id}" hỏng hoặc không phải JPG/PNG/WebP đọc được: ${a.file}`); continue; }
  const swap = inf.orient >= 5 && inf.orient <= 8, w = swap ? inf.h : inf.w, h = swap ? inf.w : inf.h;
  assetInfo[a.id] = { w, h, aspect: w / h, orient: inf.orient };
  info(`Ảnh "${a.id}": ${w}×${h} (${w >= h ? 'ngang' : 'dọc'}, ${inf.type}${inf.orient > 1 ? `, EXIF orientation ${inf.orient} → đã đổi chiều` : ''})`);
  if (Math.max(w, h) < 1600) warn(`Ảnh "${a.id}" nhỏ (${w}×${h}): crop/zoom có thể mờ`);
  const hash = createHash('sha1').update(buf).digest('hex');
  if (hashes.has(hash)) warn(`Ảnh "${a.id}" trùng nội dung với "${hashes.get(hash)}": hai góc giống nhau không phải hai phòng`); else hashes.set(hash, a.id);
}

const scenes = Array.isArray(D.scenes) ? D.scenes : [];
if (!scenes.length) err('scenes rỗng');
let prev = 0; const ids = new Set(), texts = [];
for (const [i, s] of scenes.entries()) {
  const tag = `Cảnh "${s.id || '#' + (i + 1)}"`;
  if (!s.id) err(`Cảnh #${i + 1} thiếu id`); else if (ids.has(s.id)) err(`${tag}: id trùng`); else ids.add(s.id);
  if (!num(s.start) || !num(s.end)) { err(`${tag}: start/end phải là số (giây tuyệt đối)`); continue; }
  if (Math.abs(s.start - prev) > 1e-6) err(`${tag}: bắt đầu ${s.start}s nhưng cảnh trước kết thúc ${prev}s (timeline phải liên tục, không khoảng trống/chồng)`);
  if (s.end <= s.start) err(`${tag}: end ≤ start`);
  prev = s.end;
  if (!PRESETS.includes(s.preset)) err(`${tag}: preset "${s.preset}" không tồn tại (có: ${PRESETS.join(', ')})`);
  if (s.theme && !['dark', 'light'].includes(s.theme)) err(`${tag}: theme "${s.theme}" không hợp lệ`);
  if (!assetInfo[s.asset]) err(`${tag}: ảnh "${s.asset}" chưa khai báo trong assets`);
  if (s.contextAsset && !assetInfo[s.contextAsset]) err(`${tag}: contextAsset "${s.contextAsset}" chưa khai báo`);
  if (!s.headline || !String(Array.isArray(s.headline) ? s.headline.join('') : s.headline).trim()) warn(`${tag}: không có headline`);
  const tr = typeof s.transition === 'string' ? { type: s.transition } : (s.transition || {});
  if (tr.type && !['wipe-up', 'wipe-left', 'fade'].includes(tr.type)) err(`${tag}: transition "${tr.type}" không hợp lệ (wipe-up|wipe-left|fade)`);
  if (tr.dur != null && (tr.dur < 0.2 || tr.dur > 1)) warn(`${tag}: transition.dur ${tr.dur}s ngoài khoảng gợi ý 0,35–0,7s`);
  if (s.end - s.start < 3) warn(`${tag}: chỉ ${(s.end - s.start).toFixed(1)}s, ngắn khó đọc`);
  for (const k of [].concat(s.kicker, s.headline, s.caption, s.smallprint, s.cta)) if (k) texts.push([tag, String(Array.isArray(k) ? k.join(' ') : k)]);
  for (const co of s.callouts || []) {
    const ct = `${tag}, callout "${co.text}"`;
    texts.push([ct, co.text]);
    if (!Array.isArray(co.anchor) || co.anchor.length !== 2 || !co.anchor.every((v) => num(v) && v >= 0 && v <= 1)) err(`${ct}: anchor phải là [x,y] trong 0..1 (gốc trái-trên, ảnh đã chỉnh hướng)`);
    if (!Array.isArray(co.show) || co.show.length !== 2 || !(co.show[0] < co.show[1])) err(`${ct}: show phải là [bắt đầu, kết thúc] giây tuyệt đối`);
    else if (co.show[0] < s.start || co.show[1] > s.end) warn(`${ct}: show ${co.show} nằm ngoài cảnh ${s.start}–${s.end}s`);
  }
  const ev = (s.callouts || []).filter((c) => Array.isArray(c.show)).flatMap((c) => [[c.show[0], 1], [c.show[1], -1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, mx = 0; for (const [, d] of ev) { cur += d; mx = Math.max(mx, cur); }
  if (mx > 2) err(`${tag}: có lúc hiện ${mx} nhãn cùng lúc (tối đa 2)`);
  if (s.preset === 'indexed-features' && !(s.callouts || []).length) warn(`${tag}: indexed-features nhưng không có callout`);
}
if (scenes.length && Math.abs(prev - OUT.duration) > 1e-6) err(`Cảnh cuối kết thúc ${prev}s nhưng duration là ${OUT.duration}s`);
if (OUT.duration && OUT.fps) info(`Kỳ vọng ${Math.round(OUT.duration * OUT.fps)} khung (${OUT.duration}s @${OUT.fps}fps), 1080×1920`);

/* ---------- dữ kiện: ẩn mục null, cảnh báo chữ có thể là claim thiếu căn cứ ---------- */
const L = D.listing || {};
const hidden = ['displayName', 'price', 'areaM2', 'bedrooms', 'bathrooms', 'contact'].filter((k) => L[k] == null);
if (hidden.length) info(`Dữ kiện đang ẩn (null): ${hidden.join(', ')}`);
if (scenes.some((s) => s.showFacts) && ['price', 'areaM2', 'bedrooms', 'bathrooms'].every((k) => L[k] == null)) warn('Có cảnh bật showFacts nhưng listing không có thông số nào: sẽ không hiện gì');
const claims = Array.isArray(D.claims) ? D.claims : [];
for (const c of claims) {
  if (!['visible', 'user', 'creative'].includes(c.basis)) err(`claim "${c.text}": basis phải là visible|user|creative`);
  if (c.basis === 'visible' && !assetInfo[c.asset]) err(`claim "${c.text}": basis=visible cần asset hợp lệ`);
}
const RISK = /\d[\d.,]*\s*(m²|m2|triệu|tr\b|tỷ|tỉ|phòng ngủ|pn\b|wc|phòng tắm)|smart\s*home|view\s*(sông|biển|hồ)|sẵn sàng bàn giao|nội thất đầy đủ|đầy đủ nội thất|hạng sang|cao cấp|full\s*nội thất|pháp lý|sổ hồng|giá\s/i;
for (const [where, t] of texts) {
  const hit = t.match(RISK); if (!hit) continue;
  if (!claims.some((c) => c.basis === 'user' && t.toLowerCase().includes(String(c.text).toLowerCase()))) warn(`${where}: "${hit[0].trim()}" trông như dữ kiện/khẳng định; chỉ giữ nếu người dùng cung cấp (thêm claim basis:"user") hoặc nhìn thấy rõ trong ảnh`);
}

/* ---------- âm thanh ---------- */
const A = D.audio || {};
if (A.sfx && A.sfx !== 'none') warn('audio.sfx khác "none": v1 chưa có thư viện SFX căn hộ, video sẽ không có SFX');
if (A.music) { if (!A.music.file || !existsSync(resolve(ROOT, A.music.file))) err(`Không thấy file nhạc: ${A.music && A.music.file}`); }
for (const v of A.voice || []) { if (!existsSync(resolve(ROOT, v.file || ''))) err(`Không thấy file thoại: ${v.file}`); if (!ids.has(v.scene)) err(`Thoại "${v.file}" trỏ tới cảnh không tồn tại: "${v.scene}"`); }
if (!A.music && !(A.voice || []).length) info('Không có audio: video xuất không có luồng âm thanh (đúng như khai báo)');

/* ---------- kiểm bố cục thật trong Chrome ---------- */
async function layoutCheck() {
  let puppeteer;
  try { puppeteer = (await import('puppeteer-core')).default; } catch { warn('Không nạp được puppeteer-core: bỏ qua kiểm bố cục (chạy npm install)'); return; }
  const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
  if (!chrome) { warn('Không tìm thấy Chrome/Edge (đặt CHROME_PATH): bỏ qua kiểm bố cục'); return; }
  const shim = readFileSync(join(ROOT, 'tools', 'virtual-clock.js'), 'utf8');
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--allow-file-access-from-files'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => err(`[trang] ${e.message}`));
    await page.evaluateOnNewDocument(shim);
    await page.goto(pathToFileURL(join(ROOT, 'labs', 'apartment', 'index.html')).href + `?format=shorts&data=${encodeURIComponent(file.replace(/\\/g, '/'))}`, { waitUntil: 'load' });
    try { await page.evaluate(() => window.__quizReady); } catch (e) { err(`Trang không dựng được: ${e.message.split('\n')[0]}`); return; }
    const R = await page.evaluate(() => window.__aptReport);
    for (const i of R.issues) add(i.level, i.msg);
    for (const p of R.photos) if (p.cropLoss > 0.5 && p.box.w * p.box.h > 600000) info(`Cảnh "${p.scene}": ảnh "${p.asset}" bị crop ~${Math.round(p.cropLoss * 100)}% diện tích để phủ khung: duyệt crop`);
    if (R.cta && R.cta.doneAt > OUT.duration - 4) warn(`CTA hoàn chỉnh lúc ${R.cta.doneAt.toFixed(1)}s, quá gần cuối (${OUT.duration}s): nên xong sớm hơn ≥4s`);
    // seek tiến/lùi phải cho cùng hình
    const times = [OUT.duration * 0.3, OUT.duration * 0.62, OUT.duration * 0.95];
    // so sánh theo điểm ảnh (chấp nhận chênh 1–6/255 do raster lại); lệch lớn hơn ngưỡng nghĩa là trạng thái phụ thuộc lịch sử
    const shot = async (t) => { await page.evaluate((ms) => window.__snapTo(ms), t * 1000); return PNG.sync.read(await page.screenshot({ type: 'png' })).data; };
    const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 6 || Math.abs(a[i + 1] - b[i + 1]) > 6 || Math.abs(a[i + 2] - b[i + 2]) > 6) n++; return n; };
    const first = []; for (const t of times) first.push(await shot(t));
    let ok = true; for (const [k, t] of [...times.entries()].reverse()) { const n = differ(await shot(t), first[k]); if (n > 400) { ok = false; err(`Seek lùi về ${t.toFixed(1)}s cho hình khác lần đầu (${n} điểm ảnh lệch): trạng thái phụ thuộc lịch sử`); } }
    if (ok) info(`Seek tiến/lùi nhất quán tại ${times.map((t) => t.toFixed(1) + 's').join(', ')}`);
  } finally { await browser.close().catch(() => {}); }
}
if (!skipLayout && !out.some((o) => o.level === 'error')) await layoutCheck().catch((e) => warn(`Kiểm bố cục gặp sự cố: ${e.message.split('\n')[0]}`));
else if (!skipLayout) info('Bỏ qua kiểm bố cục trong Chrome vì còn lỗi manifest ở trên');

report();
function report() {
  const icon = { error: '✖', warn: '⚠', info: '·' };
  for (const lv of ['error', 'warn', 'info']) for (const o of out.filter((x) => x.level === lv)) console.log(`${icon[lv]} ${o.msg}`);
  const e = out.filter((o) => o.level === 'error').length, w = out.filter((o) => o.level === 'warn').length;
  console.log(`\n${e ? '✖ KHÔNG ĐẠT' : '✔ Đạt'} — ${e} lỗi, ${w} cảnh báo (${file})`);
  process.exit(e ? 1 : 0);
}
