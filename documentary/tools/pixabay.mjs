#!/usr/bin/env node
// B-roll từ Pixabay Videos (API miễn phí, key trong .env: PIXABAY_API_KEY=...) – AI tìm, nhìn ảnh thu nhỏ, chọn, tải.
//   node documentary/tools/pixabay.mjs search <episode.json> "<từ khoá EN>" ["<từ khoá>" ...] [--pages=2] [--min-dur=6] [--exclude-tags=snow,winter,cage,zoo]
//        → gom ứng viên vào broll-pool.json cạnh manifest (ngang, ≥ 1920×1080, không phải clip AI, ≥ min-dur giây, lọc tag rủi ro)
//   node documentary/tools/pixabay.mjs inspect <video.mp4> [--step=1.5] [--dur=3.0] [--strip=out.jpg]
//        → trích strip theo thời gian + chấm điểm Laplacian gợi ý mốc `start` sắc nét nhất
//   node documentary/tools/pixabay.mjs sheet  <episode.json> [--all] [--per=20] [--ids=1,2,3] [--q="<từ khoá đã search>"] [--tag=<regex tag>] [--limit=N]
//        → tờ ảnh thu nhỏ có số id (out/broll-cache/<tập>/sheet-NN.jpg) để AI/người duyệt nhìn và ghi chú vào broll-pool-notes.json
//   node documentary/tools/pixabay.mjs fetch  <episode.json> [--dry] [--portrait]   (--portrait: tải bản cao ≥ 1440 cho Short dọc)
//        → mỗi asset có "broll": {"pixabay": <id>} → tải bản lớn về đúng "file", ghi link vào broll/sources.txt; sau đó chạy broll.mjs ingest
// Giấy phép: Pixabay Content License (dùng miễn phí, không bắt buộc ghi công; không bán lại clip nguyên trạng). Link nguồn vẫn được lưu.
// API: tối đa 100 lượt/60 giây, Pixabay yêu cầu cache kết quả 24 giờ → cache ở out/broll-cache/_api/.
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, createWriteStream } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { analyzeRawVideo, generateTimeStrip, inspectRiskTags, parseExcludeTags } from './video-pool-utils.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const posix = (p) => p.split(sep).join('/');
const argv = process.argv.slice(2), cmd = argv[0];
const pos = argv.filter((a, i) => i > 0 && !a.startsWith('--'));
const opt = {}; for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
if (!['search', 'sheet', 'fetch', 'inspect'].includes(cmd) || !pos[0]) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(cmd ? 1 : 0);
}
if (cmd === 'inspect') {
  const file = resolve(ROOT, pos[0]);
  if (!existsSync(file)) { console.error(`✖ Không thấy video: ${pos[0]}`); process.exit(1); }
  const step = Number(opt.step || 1.5), windowDur = Number(opt.dur || 3.0), blurThreshold = Number(opt.blur || 55);
  const res = opt.strip
    ? generateTimeStrip(file, resolve(ROOT, String(opt.strip)), { step, windowDur, blurThreshold })
    : analyzeRawVideo(file, { step, windowDur, blurThreshold });
  console.log(`✔ Gợi ý mốc start sắc nét nhất: start=${res.bestStart}s (minLap=${res.bestWindow?.minLap}, avgDiff=${res.bestWindow?.avgDiff})`);
  if (res.blurryTimes.length) console.log(`! Mốc mờ (<${blurThreshold}): ${res.blurryTimes.join('s, ')}s`);
  process.exit(0);
}

function envKey() {
  if (process.env.PIXABAY_API_KEY) return process.env.PIXABAY_API_KEY.trim();
  const f = join(ROOT, '.env');
  if (existsSync(f)) for (const l of readFileSync(f, 'utf8').split(/\r?\n/)) { const m = l.match(/^\s*PIXABAY_API_KEY\s*=\s*(\S+)/); if (m) return m[1]; }
  console.error('✖ Thiếu PIXABAY_API_KEY (đặt trong .env ở gốc repo – file này không vào git).'); process.exit(1);
}

const manAbs = resolve(ROOT, pos[0]);
if (!existsSync(manAbs)) { console.error(`✖ Không thấy manifest ${pos[0]}`); process.exit(1); }
const M = JSON.parse(readFileSync(manAbs, 'utf8'));
const EP_DIR = dirname(manAbs);
const POOL = join(EP_DIR, 'broll-pool.json'), NOTES = join(EP_DIR, 'broll-pool-notes.json');
const CACHE = join(ROOT, 'out', 'broll-cache');
const readJ = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
const pool = readJ(POOL, {});
const savePool = () => writeFileSync(POOL, JSON.stringify(pool, null, 0).replace(/\},"/g, '},\n"'));

async function api(params) {
  const key = envKey();
  const qs = new URLSearchParams({ key, ...params });
  const h = createHash('sha1').update(JSON.stringify(params)).digest('hex').slice(0, 16);
  const cf = join(CACHE, '_api', h + '.json');
  if (existsSync(cf) && Date.now() - JSON.parse(readFileSync(cf, 'utf8'))._t < 24 * 3600e3) return JSON.parse(readFileSync(cf, 'utf8'));
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch('https://pixabay.com/api/videos/?' + qs);
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 15000)); continue; }
    if (!r.ok) throw new Error(`Pixabay ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json(); j._t = Date.now();
    mkdirSync(dirname(cf), { recursive: true }); writeFileSync(cf, JSON.stringify(j));
    return j;
  }
  throw new Error('Pixabay: quá giới hạn lượt gọi, thử lại sau');
}

async function download(url, file) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`tải ${url}: HTTP ${r.status}`);
  mkdirSync(dirname(file), { recursive: true });
  await pipeline(Readable.fromWeb(r.body), createWriteStream(file));
}

function pickRendition(videos) {
  const ok = ['tiny', 'small', 'medium', 'large'].map((k) => videos[k]).filter((v) => v && v.url && v.width >= 1920 && v.height >= 1080);
  return ok[0] || videos.large;
}
// Short dọc (fetch --portrait): cắt 9:16 từ khung ngang chỉ còn ~56 % chiều cao → cần bản cao ≥ 1440 (thường 2560×1440 của clip 4K)
function pickPortrait(videos) {
  const ok = ['tiny', 'small', 'medium', 'large'].map((k) => videos[k]).filter((v) => v && v.url && v.height >= 1440);
  return ok[0] || videos.large;
}

if (cmd === 'search') {
  const pages = Number(opt.pages || 2), minDur = Number(opt['min-dur'] || 6);
  const excludeTags = parseExcludeTags(opt['exclude-tags']);
  const allowRisky = !!opt['allow-risky'];
  const strictRisky = !!opt['strict-tags'];
  for (const q of pos.slice(1)) {
    let added = 0, seen = 0, rejected = 0, flagged = 0;
    for (let page = 1; page <= pages; page++) {
      let j;
      try { j = await api({ q: q.slice(0, 100), per_page: '200', page: String(page), safesearch: 'true', min_width: '1920', min_height: '1080' }); }
      catch (e) { console.log(`  ! "${q}" trang ${page}: ${e.message}`); break; }
      for (const h of j.hits || []) {
        seen++;
        const L = h.videos.large, tags = String(h.tags || '');
        const risk = inspectRiskTags(tags, { excludeTags, allowRisky, strictRisky });
        const bad = h.isAiGenerated || risk.aiHits.length > 0 || /\b(ai|ai[- ]generated|generative|3d[- ]render|illustration|cgi)\b/i.test(tags) || h.type === 'animation' || !L || !L.url || L.width < 1920 || L.height < 1080 || L.width < L.height || h.duration < minDur || risk.rejected;
        if (bad) { rejected++; continue; }
        if (risk.riskyTags.length) flagged++;
        const D = pickRendition(h.videos);   // bản nhỏ nhất vẫn ≥ 1920×1080 (4K gốc → tải bản 1920, nhẹ hơn ~4 lần)
        if (pool[h.id]) { Object.assign(pool[h.id], { source: 'pixabay', dw: D.width, dh: D.height, dl: D.url, riskyTags: risk.riskyTags }); if (!pool[h.id].q.includes(q)) pool[h.id].q.push(q); continue; }
        pool[h.id] = { id: h.id, source: 'pixabay', page: h.pageURL, user: h.user, tags, dur: h.duration, w: L.width, h: L.height, url: L.url, dw: D.width, dh: D.height, dl: D.url, thumb: (h.videos.small || h.videos.tiny || L).thumbnail, q: [q], riskyTags: risk.riskyTags };
        added++;
      }
      if (page * 200 >= (j.totalHits || 0)) break;
    }
    savePool();
    console.log(`  "${q}": xem ${seen}, loại ${rejected} (AI/nhỏ/dọc/ngắn/tag rủi ro), gắn cờ ${flagged}, thêm ${added} mới`);
  }
  savePool();
  console.log(`✔ ${posix(relative(ROOT, POOL))}: ${Object.keys(pool).length} clip ứng viên`);
}

if (cmd === 'sheet') {
  const notes = readJ(NOTES, {});
  let ids = opt.ids ? String(opt.ids).split(',').map(Number) : Object.keys(pool).filter((k) => /^\d+$/.test(k)).map(Number).filter((id) => opt.all || !notes[id]);
  ids = ids.filter((id) => pool[id]);
  if (opt.q) ids = ids.filter((id) => pool[id].q.includes(String(opt.q)));                       // chỉ clip đến từ từ khoá này
  if (opt.tag) { const re = new RegExp(String(opt.tag), 'i'); ids = ids.filter((id) => re.test(pool[id].tags)); }   // lọc theo tag Pixabay (regex)
  if (opt.limit) ids = ids.slice(0, Number(opt.limit));
  if (!ids.length) { console.log('Không còn clip nào chưa ghi chú (dùng --all để xem lại tất cả).'); process.exit(0); }
  const dir = join(CACHE, M.episodeId), tdir = join(CACHE, 'thumbs');
  mkdirSync(dir, { recursive: true });
  for (const id of ids) {
    const f = join(tdir, `${id}.jpg`);
    if (!existsSync(f)) { try { await download(pool[id].thumb, f); } catch (e) { console.log(`  ! thumbnail ${id}: ${e.message}`); } }
  }
  const per = Number(opt.per || 20);
  const jobs = [];
  for (let k = 0; k * per < ids.length; k++) {
    const part = ids.slice(k * per, (k + 1) * per).filter((id) => existsSync(join(tdir, `${id}.jpg`)));
    const out = join(dir, `sheet-${String(k + 1).padStart(2, '0')}.jpg`);
    jobs.push({ out, items: part.map((id) => ({ file: join(tdir, `${id}.jpg`), label: `${id} · ${pool[id].dur}s · ${pool[id].w}p` })) });
  }
  const py = `
import json,sys
from PIL import Image, ImageDraw, ImageFont
jobs=json.load(open(sys.argv[1],encoding='utf8'))
try: font=ImageFont.truetype('arial.ttf',22)
except Exception: font=ImageFont.load_default()
cols=5; W,H=384,216
for j in jobs:
  n=len(j['items']); rows=(n+cols-1)//cols
  sheet=Image.new('RGB',(cols*W,rows*(H+30)),(20,20,20)); d=ImageDraw.Draw(sheet)
  for i,it in enumerate(j['items']):
    x,y=(i%cols)*W,(i//cols)*(H+30)
    try:
      im=Image.open(it['file']).convert('RGB'); im.thumbnail((W-4,H-4)); sheet.paste(im,(x+2,y+30))
    except Exception: pass
    d.text((x+6,y+4),it['label'],fill=(255,200,80),font=font)
  sheet.save(j['out'],quality=85)
`;
  const jf = join(dir, '_jobs.json'), pf = join(dir, '_sheet.py');
  writeFileSync(jf, JSON.stringify(jobs)); writeFileSync(pf, py);
  const r = spawnSync('python', ['-X', 'utf8', pf, jf], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('✖ python/Pillow lỗi khi ghép tờ ảnh'); process.exit(1); }
  for (const j of jobs) console.log(`  ${posix(relative(ROOT, j.out))}  (${j.items.map((x) => x.label.split(' ')[0]).join(',')})`);
  console.log(`✔ ${jobs.length} tờ · ghi chú vào ${posix(relative(ROOT, NOTES))}: {"<id>": "mô tả ngắn"}`);
}

if (cmd === 'fetch') {
  const list = Object.entries(M.assets || {}).filter(([, a]) => a.broll && a.broll.pixabay);
  const want = new Map();
  for (const [aid, a] of list) want.set(a.file, { aid, pid: Number(a.broll.pixabay) });
  let got = 0, had = 0, fail = 0;
  for (const [file, { aid, pid }] of want) {
    const abs = resolve(ROOT, file), dir = dirname(abs);
    const orig = join(dir, '_orig', file.split('/').pop());
    if (existsSync(abs) || existsSync(orig)) { had++; continue; }
    let p = opt.portrait ? null : pool[pid];   // --portrait: luôn hỏi API để chọn bản ≥ 1440p
    if (!p || !p.dl) {   // id ngoài pool / pool cũ chưa có bản tải tối ưu → hỏi API theo id
      let h;
      try { const j = await api({ id: String(pid) }); h = (j.hits || [])[0]; } catch (e) { console.log(`  ✖ ${aid}: ${e.message}`); fail++; continue; }
      if (!h) { console.log(`  ✖ ${aid}: Pixabay id ${pid} không tồn tại`); fail++; continue; }
      const fRisk = inspectRiskTags(String(h.tags || ''));
      if (h.isAiGenerated || h.type === 'animation' || fRisk.aiHits.length > 0) {
        console.log(`  ✖ ${aid}: BỊ CHẶN — Pixabay id ${pid} là clip AI/animation (${h.type}, isAi=${h.isAiGenerated})`);
        fail++; continue;
      }
      const D = opt.portrait ? pickPortrait(h.videos) : pickRendition(h.videos);
      p = { ...(pool[pid] || {}), id: h.id, page: h.pageURL, user: h.user, dur: h.duration, dw: D.width, dh: D.height, dl: D.url };
    }
    if (opt.dry) { console.log(`  · ${aid} ← ${pid} (${p.dw}×${p.dh}, ${p.dur}s)`); continue; }
    try {
      await download(p.dl, abs);
      appendFileSync(join(dir, 'sources.txt'), `${file.split('/').pop()} ${p.page} pixabay:${p.id} ${p.user || ''}\n`);
      got++; console.log(`  ✔ ${aid} ← pixabay ${pid} (${p.dw}×${p.dh}, ${p.dur}s)`);
    } catch (e) { fail++; console.log(`  ✖ ${aid}: ${e.message}`); }
  }
  console.log(`Tải ${got} · đã có ${had} · lỗi ${fail} (tổng ${want.size} file). Tiếp: node documentary/tools/broll.mjs ingest ${posix(relative(ROOT, manAbs))}`);
}
