#!/usr/bin/env node
// B-roll từ Pexels Videos API (đọc PEXELS_API_KEY từ .env) — định dạng pool tương thích 100% với pixabay.mjs.
//   node documentary/tools/pexels-video.mjs search <episode.json> "<từ khoá EN>" ["<từ khoá>" ...]
//        [--pages=2] [--min-dur=4] [--min-height=1080] [--orientation=all|landscape|portrait] [--exclude-tags=snow,winter,cage,zoo]
//        → gom ứng viên >= 1080p vào broll-pool.json cạnh manifest (key "pxl_<id>", lọc tag rủi ro)
//   node documentary/tools/pexels-video.mjs sheet  <episode.json> [--all] [--per=20] [--ids=pxl_1,pxl_2] [--q="<từ khoá>"] [--limit=N]
//        → ghép tờ contact sheet vào out/broll-cache/<tập>/sheet-pexels-NN.jpg
//   node documentary/tools/pexels-video.mjs fetch  <episode.json> [--dry] [--portrait]
//        → mỗi asset có "broll": {"pexels": <id>} → tải bản >= 1080p về đúng "file", ghi link vào broll/sources.txt
//   node documentary/tools/pexels-video.mjs inspect <video.mp4> [--step=1.5] [--dur=3.0] [--strip=out.jpg]
//        → trích strip thời gian + chấm điểm Laplacian gợi ý mốc `start` sắc nét nhất
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, createWriteStream } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import {
  analyzeRawVideo,
  generateTimeStrip,
  getEnvValue,
  inspectRiskTags,
  parseExcludeTags,
} from './video-pool-utils.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const posix = (p) => p.split(sep).join('/');
const argv = process.argv.slice(2);
const cmd = argv[0];
const pos = argv.filter((a, i) => i > 0 && !a.startsWith('--'));
const opt = {};
for (const a of argv) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}

if (!['search', 'sheet', 'fetch', 'inspect'].includes(cmd) || !pos[0]) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 11).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
  process.exit(cmd ? 1 : 0);
}

if (cmd === 'inspect') {
  const file = resolve(ROOT, pos[0]);
  if (!existsSync(file)) { console.error(`✖ Không thấy video: ${pos[0]}`); process.exit(1); }
  const step = Number(opt.step || 1.5);
  const windowDur = Number(opt.dur || 3.0);
  const blurThreshold = Number(opt.blur || 55);
  const res = opt.strip
    ? generateTimeStrip(file, resolve(ROOT, String(opt.strip)), { step, windowDur, blurThreshold })
    : analyzeRawVideo(file, { step, windowDur, blurThreshold });
  console.log(`✔ Gợi ý mốc start sắc nét nhất: start=${res.bestStart}s (minLap=${res.bestWindow?.minLap}, avgDiff=${res.bestWindow?.avgDiff})`);
  if (res.blurryTimes.length) console.log(`! Mốc mờ (<${blurThreshold}): ${res.blurryTimes.join('s, ')}s`);
  process.exit(0);
}

function pexelsKey() {
  const k = getEnvValue(ROOT, 'PEXELS_API_KEY');
  if (k) return k;
  console.error('✖ Thiếu PEXELS_API_KEY (đặt PEXELS_API_KEY=<key> trong .env ở gốc repo — đăng ký miễn phí tại pexels.com/api).');
  process.exit(1);
}

const manAbs = resolve(ROOT, pos[0]);
if (!existsSync(manAbs)) { console.error(`✖ Không thấy manifest ${pos[0]}`); process.exit(1); }
const M = JSON.parse(readFileSync(manAbs, 'utf8'));
const EP_DIR = dirname(manAbs);
const POOL = join(EP_DIR, 'broll-pool.json');
const NOTES = join(EP_DIR, 'broll-pool-notes.json');
const CACHE = join(ROOT, 'out', 'broll-cache');
const readJ = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
const pool = readJ(POOL, {});
const savePool = () => writeFileSync(POOL, JSON.stringify(pool, null, 0).replace(/\},"/g, '},\n"'));

async function api(endpoint, params = {}) {
  const key = pexelsKey();
  const qs = new URLSearchParams(params).toString();
  const fullUrl = `https://api.pexels.com${endpoint}${qs ? '?' + qs : ''}`;
  const h = createHash('sha1').update(fullUrl).digest('hex').slice(0, 16);
  const cf = join(CACHE, '_api', `pexels_${h}.json`);
  if (existsSync(cf) && Date.now() - JSON.parse(readFileSync(cf, 'utf8'))._t < 24 * 3600e3) {
    return JSON.parse(readFileSync(cf, 'utf8'));
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(fullUrl, { headers: { Authorization: key, 'User-Agent': 'WildeTypenDocBuilder/1.0' } });
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 15000)); continue; }
    if (!r.ok) throw new Error(`Pexels ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    j._t = Date.now();
    mkdirSync(dirname(cf), { recursive: true });
    writeFileSync(cf, JSON.stringify(j));
    return j;
  }
  throw new Error('Pexels: quá giới hạn lượt gọi, thử lại sau');
}

async function download(url, file) {
  const r = await fetch(url, { headers: { 'User-Agent': 'WildeTypenDocBuilder/1.0' } });
  if (!r.ok) throw new Error(`tải ${url}: HTTP ${r.status}`);
  mkdirSync(dirname(file), { recursive: true });
  await pipeline(Readable.fromWeb(r.body), createWriteStream(file));
}

function pickVideoFile(files, { minHeight = 1080, preferPortrait = false } = {}) {
  const mp4s = (files || [])
    .filter((f) => f && f.link && /mp4/i.test(f.file_type || '') && f.width && f.height)
    .sort((a, b) => (a.width * a.height) - (b.width * b.height));
  if (!mp4s.length) return null;
  const hd = mp4s.filter((f) => Math.min(f.width, f.height) >= minHeight);
  if (preferPortrait) {
    const tall = mp4s.filter((f) => f.height >= 1440);
    if (tall.length) return tall[0];
  }
  // Lấy bản nhỏ nhất vẫn >= 1080p (1920x1080 hoặc 1080x1920), nếu không có lấy bản nét nhất
  return hd[0] || mp4s.at(-1);
}

function extractSlugTags(url) {
  const m = String(url || '').match(/\/video\/([^/]+)-\d+\/?$/i);
  if (!m) return '';
  return m[1].replace(/-/g, ' ');
}

if (cmd === 'search') {
  const pages = Number(opt.pages || 2);
  const minDur = Number(opt['min-dur'] || 4);
  const minHeight = Number(opt['min-height'] || 1080);
  const orientation = String(opt.orientation || 'all');
  const excludeTags = parseExcludeTags(opt['exclude-tags']);
  const allowRisky = !!opt['allow-risky'];
  const strictRisky = !!opt['strict-tags'];

  for (const q of pos.slice(1)) {
    let added = 0, seen = 0, rejected = 0, flagged = 0;
    for (let page = 1; page <= pages; page++) {
      let j;
      const params = { query: q.slice(0, 100), per_page: '80', page: String(page) };
      if (['landscape', 'portrait', 'square'].includes(orientation)) params.orientation = orientation;
      try { j = await api('/videos/search', params); }
      catch (e) { console.log(`  ! "${q}" trang ${page}: ${e.message}`); break; }
      for (const v of j.videos || []) {
        seen++;
        const best = pickVideoFile(v.video_files, { minHeight });
        const largest = (v.video_files || []).filter((f) => f?.link && f.width && f.height)
          .sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
        if (!best || !largest || Math.min(largest.width, largest.height) < minHeight || v.duration < minDur) {
          rejected++;
          continue;
        }
        const tags = [extractSlugTags(v.url), ...(v.tags || [])].filter(Boolean).join(', ');
        const risk = inspectRiskTags(tags, { excludeTags, allowRisky, strictRisky });
        if (risk.aiHits.length > 0 || risk.rejected) { rejected++; continue; }
        if (risk.riskyTags.length) flagged++;

        const key = `pxl_${v.id}`;
        if (pool[key]) {
          Object.assign(pool[key], { dw: best.width, dh: best.height, dl: best.link, riskyTags: risk.riskyTags });
          if (!pool[key].q.includes(q)) pool[key].q.push(q);
          continue;
        }
        pool[key] = {
          id: v.id,
          poolKey: key,
          source: 'pexels',
          page: v.url,
          user: v.user?.name || '',
          license: 'Pexels License',
          tags,
          dur: v.duration,
          w: largest.width,
          h: largest.height,
          url: largest.link,
          dw: best.width,
          dh: best.height,
          dl: best.link,
          thumb: v.image || v.video_pictures?.[0]?.picture || '',
          q: [q],
          riskyTags: risk.riskyTags,
        };
        added++;
      }
      if (!j.next_page) break;
    }
    savePool();
    console.log(`  [Pexels] "${q}": xem ${seen}, loại ${rejected} (<${minHeight}p/ngắn/tag rủi ro), gắn cờ ${flagged}, thêm ${added} mới`);
  }
  savePool();
  const totalPexels = Object.values(pool).filter((x) => x.source === 'pexels').length;
  console.log(`✔ ${posix(relative(ROOT, POOL))}: ${Object.keys(pool).length} tổng ứng viên (${totalPexels} Pexels)`);
}

if (cmd === 'sheet') {
  const notes = readJ(NOTES, {});
  let keys = opt.ids
    ? String(opt.ids).split(',').map((s) => (s.startsWith('pxl_') ? s : `pxl_${s}`))
    : Object.keys(pool).filter((k) => pool[k]?.source === 'pexels' && (opt.all || !notes[k]));
  keys = keys.filter((k) => pool[k]);
  if (opt.q) keys = keys.filter((k) => (pool[k].q || []).includes(String(opt.q)));
  if (opt.tag) { const re = new RegExp(String(opt.tag), 'i'); keys = keys.filter((k) => re.test(pool[k].tags || '')); }
  if (opt.limit) keys = keys.slice(0, Number(opt.limit));
  if (!keys.length) { console.log('Không có clip Pexels nào để ghép tờ ảnh.'); process.exit(0); }

  const dir = join(CACHE, M.episodeId);
  const tdir = join(CACHE, 'thumbs');
  mkdirSync(dir, { recursive: true });
  mkdirSync(tdir, { recursive: true });
  for (const k of keys) {
    const f = join(tdir, `${k}.jpg`);
    if (!existsSync(f) && pool[k].thumb) {
      try { await download(pool[k].thumb, f); } catch (e) { console.log(`  ! thumbnail ${k}: ${e.message}`); }
    }
  }
  const per = Number(opt.per || 20);
  const jobs = [];
  for (let i = 0; i * per < keys.length; i++) {
    const part = keys.slice(i * per, (i + 1) * per).filter((k) => existsSync(join(tdir, `${k}.jpg`)));
    const out = join(dir, `sheet-pexels-${String(i + 1).padStart(2, '0')}.jpg`);
    jobs.push({
      out,
      items: part.map((k) => {
        const it = pool[k];
        const warn = it.riskyTags?.length ? ` [!${it.riskyTags[0]}]` : '';
        return { file: join(tdir, `${k}.jpg`), label: `${k} · ${it.dur}s · ${it.w}x${it.h}${warn}` };
      }),
    });
  }
  const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
jobs = json.load(open(sys.argv[1], encoding='utf8'))
try: font = ImageFont.truetype('arial.ttf', 20)
except Exception: font = ImageFont.load_default()
cols = 5; W, H = 384, 216
for j in jobs:
  n = len(j['items']); rows = (n + cols - 1) // cols
  sheet = Image.new('RGB', (cols * W, rows * (H + 30)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
  for i, it in enumerate(j['items']):
    x, y = (i % cols) * W, (i // cols) * (H + 30)
    try:
      im = Image.open(it['file']).convert('RGB'); im.thumbnail((W - 4, H - 4)); sheet.paste(im, (x + 2, y + 30))
    except Exception: pass
    color = (255, 110, 90) if '[!' in it['label'] else (110, 225, 195)
    d.text((x + 6, y + 4), it['label'], fill=color, font=font)
  sheet.save(j['out'], quality=85)
`;
  const jf = join(dir, '_pexels_jobs.json');
  const pf = join(dir, '_pexels_sheet.py');
  writeFileSync(jf, JSON.stringify(jobs));
  writeFileSync(pf, py);
  const r = spawnSync('python', ['-X', 'utf8', pf, jf], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('✖ python/Pillow lỗi khi ghép tờ ảnh Pexels'); process.exit(1); }
  for (const j of jobs) console.log(`  ${posix(relative(ROOT, j.out))}`);
  console.log(`✔ ${jobs.length} tờ contact sheet Pexels`);
}

if (cmd === 'fetch') {
  const list = Object.entries(M.assets || {}).filter(([, a]) => a.broll && a.broll.pexels);
  let got = 0, had = 0, fail = 0;
  for (const [aid, a] of list) {
    const pid = String(a.broll.pexels).replace(/^pxl_/, '');
    const key = `pxl_${pid}`;
    const abs = resolve(ROOT, a.file);
    const dir = dirname(abs);
    if (existsSync(abs)) { had++; continue; }
    let p = pool[key];
    if (!p || !p.dl || opt.portrait) {
      try {
        const v = await api(`/videos/videos/${pid}`);
        const best = pickVideoFile(v.video_files, { minHeight: 1080, preferPortrait: !!opt.portrait });
        if (!best) throw new Error('không có file MP4 phù hợp');
        p = {
          ...(p || {}),
          id: v.id,
          page: v.url,
          user: v.user?.name || '',
          dur: v.duration,
          dw: best.width,
          dh: best.height,
          dl: best.link,
        };
      } catch (e) {
        console.log(`  ✖ ${aid}: ${e.message}`);
        fail++;
        continue;
      }
    }
    if (opt.dry) { console.log(`  · ${aid} ← pexels:${pid} (${p.dw}x${p.dh}, ${p.dur}s)`); continue; }
    try {
      await download(p.dl, abs);
      appendFileSync(join(dir, 'sources.txt'), `${a.file.split('/').pop()} ${p.page} pexels:${pid} ${p.user || ''}\n`);
      got++;
      console.log(`  ✔ ${aid} ← pexels:${pid} (${p.dw}x${p.dh}, ${p.dur}s)`);
    } catch (e) {
      fail++;
      console.log(`  ✖ ${aid}: ${e.message}`);
    }
  }
  console.log(`Pexels fetch: tải ${got} · đã có ${had} · lỗi ${fail}`);
}
