#!/usr/bin/env node
// Săn video thật (.webm / .ogv / .mp4) từ Wikimedia Commons API — định dạng pool tương thích 100% với pixabay.mjs.
// Không cần API key; tự lọc clip < 720p, lọc giấy phép CC hợp lệ (CC0 / PD / CC BY / CC BY-SA) và lưu sẵn credit tác giả.
//   node documentary/tools/commons-video.mjs search <episode.json> "<từ khoá>" ["<từ khoá>" ...]
//        [--limit=25] [--min-dur=3] [--min-height=720] [--exclude-tags=snow,winter,cage,zoo]
//        → gom ứng viên vào broll-pool.json cạnh manifest (key "wmc_<pageid>")
//   node documentary/tools/commons-video.mjs sheet  <episode.json> [--all] [--per=20] [--ids=wmc_123] [--q="<từ khoá>"] [--limit=N]
//        → ghép tờ contact sheet vào out/broll-cache/<tập>/sheet-commons-NN.jpg
//   node documentary/tools/commons-video.mjs fetch  <episode.json> [--dry]
//        → mỗi asset có "broll": {"commons": "<File:... hoặc wmc_pageid>"} → tải video và tự lưu credit + link vào sources.txt
//   node documentary/tools/commons-video.mjs inspect <video> [--step=1.5] [--dur=3.0] [--strip=out.jpg]
//        → trích strip thời gian + chấm điểm Laplacian gợi ý mốc `start` sắc nét nhất
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync, createWriteStream } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import {
  analyzeRawVideo,
  generateTimeStrip,
  inspectRiskTags,
  parseExcludeTags,
} from './video-pool-utils.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const posix = (p) => p.split(sep).join('/');
const UA = 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen; documentary research tool)';
const argv = process.argv.slice(2);
const cmd = argv[0];
const pos = argv.filter((a, i) => i > 0 && !a.startsWith('--'));
const opt = {};
for (const a of argv) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}

if (!['search', 'sheet', 'fetch', 'inspect'].includes(cmd) || !pos[0]) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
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

const stripHtml = (html) => String(html || '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'")
  .replace(/\s+/g, ' ')
  .trim();

function isAllowedLicense(lic) {
  const s = String(lic || '').toLowerCase();
  if (!s) return false;
  if (/\bnc\b|non-?commercial|\bnd\b|no-?deriv|fair use|copyrighted/.test(s)) return false;
  return /cc0|public domain|pd|cc[- ]by/.test(s);
}

function needsAttribution(lic) {
  return !/cc0|public domain|^pd/i.test(String(lic || ''));
}

async function commonsApi(params) {
  const qs = new URLSearchParams({ action: 'query', format: 'json', ...params }).toString();
  const h = createHash('sha1').update(qs).digest('hex').slice(0, 16);
  const cf = join(CACHE, '_api', `commons_${h}.json`);
  if (existsSync(cf)) {
    const cached = JSON.parse(readFileSync(cf, 'utf8'));
    if (!cached.error && Date.now() - cached._t < 24 * 3600e3) return cached;
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    const r = await fetch(`https://commons.wikimedia.org/w/api.php?${qs}`, { headers: { 'User-Agent': UA } });
    if (r.status === 429) { await new Promise((ok) => setTimeout(ok, 8000)); continue; }
    if (!r.ok) throw new Error(`Commons HTTP ${r.status}`);
    const j = await r.json();
    if (j.error) {
      if (/too-busy|maxlag|ratelimit/i.test(j.error.code || '') && attempt < 3) {
        await new Promise((ok) => setTimeout(ok, 2500 * (attempt + 1)));
        continue;
      }
      throw new Error(`Commons API error (${j.error.code}): ${j.error.info}`);
    }
    j._t = Date.now();
    mkdirSync(dirname(cf), { recursive: true });
    writeFileSync(cf, JSON.stringify(j));
    return j;
  }
  throw new Error('Wikimedia Commons: quá giới hạn lượt gọi / CirrusSearch bận');
}

async function download(url, file) {
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`tải ${url}: HTTP ${r.status}`);
  mkdirSync(dirname(file), { recursive: true });
  await pipeline(Readable.fromWeb(r.body), createWriteStream(file));
}

const VIDEO_EXTS = new Set(['.webm', '.ogv', '.mp4', '.ogg']);

if (cmd === 'search') {
  const limit = Math.min(50, Number(opt.limit || 25));
  const minDur = Number(opt['min-dur'] || 3);
  const minHeight = Number(opt['min-height'] || 720);
  const excludeTags = parseExcludeTags(opt['exclude-tags']);
  const allowRisky = !!opt['allow-risky'];
  const strictRisky = !!opt['strict-tags'];

  for (const q of pos.slice(1)) {
    let added = 0, seen = 0, rejected = 0, flagged = 0;
    let j;
    try {
      j = await commonsApi({
        generator: 'search',
        gsrnamespace: '6',
        gsrsearch: `${q} filetype:video`,
        gsrlimit: String(limit),
        prop: 'imageinfo',
        iiprop: 'url|size|mime|extmetadata',
        iiurlwidth: '480',
      });
    } catch (e) {
      console.log(`  ! [Commons] "${q}": ${e.message}`);
      continue;
    }

    for (const page of Object.values(j.query?.pages || {})) {
      seen++;
      const vi = page.imageinfo?.[0];
      if (!vi || !vi.url) { rejected++; continue; }
      const ext = extname(vi.url.split('?')[0]).toLowerCase();
      const mime = String(vi.mime || '').toLowerCase();
      if (!VIDEO_EXTS.has(ext) && !mime.startsWith('video/')) { rejected++; continue; }

      const w = Number(vi.width) || 0;
      const h = Number(vi.height) || 0;
      const dur = Number(vi.duration) || 0;
      if (Math.min(w, h) < minHeight || (dur > 0 && dur < minDur)) { rejected++; continue; }

      const em = vi.extmetadata || {};
      const license = stripHtml(em.LicenseShortName?.value || em.UsageTerms?.value || '');
      if (!isAllowedLicense(license)) { rejected++; continue; }

      const artist = stripHtml(em.Artist?.value || em.Credit?.value || 'Wikimedia Commons').slice(0, 80);
      const desc = stripHtml(em.ImageDescription?.value || em.ObjectName?.value || page.title || '').slice(0, 260);
      const cats = stripHtml(em.Categories?.value || '');
      const tagText = `${page.title} ${desc} ${cats}`;

      const risk = inspectRiskTags(tagText, { excludeTags, allowRisky, strictRisky });
      if (risk.rejected) { rejected++; continue; }
      if (risk.riskyTags.length) flagged++;

      const key = `wmc_${page.pageid}`;
      const credit = needsAttribution(license) ? `${artist} · ${license}` : null;
      // Ưu tiên mp4/webm chất lượng tốt (bản gốc url)
      const thumb = vi.thumburl || '';
      if (pool[key]) {
        if (!pool[key].q.includes(q)) pool[key].q.push(q);
        pool[key].riskyTags = risk.riskyTags;
        continue;
      }
      pool[key] = {
        id: page.pageid,
        poolKey: key,
        source: 'commons',
        title: page.title,
        page: vi.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
        user: artist,
        license,
        credit,
        needsAttribution: needsAttribution(license),
        tags: desc,
        dur: Math.round(dur * 10) / 10,
        w,
        h,
        mime,
        ext,
        url: vi.url,
        dw: w,
        dh: h,
        dl: vi.url,
        thumb,
        q: [q],
        riskyTags: risk.riskyTags,
      };
      added++;
    }
    savePool();
    console.log(`  [Commons] "${q}": xem ${seen}, loại ${rejected} (<${minHeight}p/giấy phép/tag rủi ro), gắn cờ ${flagged}, thêm ${added} mới`);
    await new Promise((ok) => setTimeout(ok, 300));
  }
  savePool();
  const totalWmc = Object.values(pool).filter((x) => x.source === 'commons').length;
  console.log(`✔ ${posix(relative(ROOT, POOL))}: ${Object.keys(pool).length} tổng ứng viên (${totalWmc} Commons Video)`);
}

if (cmd === 'sheet') {
  const notes = readJ(NOTES, {});
  let keys = opt.ids
    ? String(opt.ids).split(',').map((s) => (s.startsWith('wmc_') ? s : `wmc_${s}`))
    : Object.keys(pool).filter((k) => pool[k]?.source === 'commons' && (opt.all || !notes[k]));
  keys = keys.filter((k) => pool[k]);
  if (opt.q) keys = keys.filter((k) => (pool[k].q || []).includes(String(opt.q)));
  if (opt.limit) keys = keys.slice(0, Number(opt.limit));
  if (!keys.length) { console.log('Không có video Commons nào để ghép tờ ảnh.'); process.exit(0); }

  const dir = join(CACHE, M.episodeId);
  const tdir = join(CACHE, 'thumbs');
  mkdirSync(dir, { recursive: true });
  mkdirSync(tdir, { recursive: true });
  for (const k of keys) {
    const f = join(tdir, `${k}.jpg`);
    if (!existsSync(f) && pool[k].thumb) {
      try { await download(pool[k].thumb, f); await new Promise((ok) => setTimeout(ok, 180)); }
      catch (e) { console.log(`  ! thumbnail ${k}: ${e.message}`); }
    }
  }
  const per = Number(opt.per || 20);
  const jobs = [];
  for (let i = 0; i * per < keys.length; i++) {
    const part = keys.slice(i * per, (i + 1) * per).filter((k) => existsSync(join(tdir, `${k}.jpg`)));
    const out = join(dir, `sheet-commons-${String(i + 1).padStart(2, '0')}.jpg`);
    jobs.push({
      out,
      items: part.map((k) => {
        const it = pool[k];
        const warn = it.riskyTags?.length ? ` [!${it.riskyTags[0]}]` : '';
        return { file: join(tdir, `${k}.jpg`), label: `${k} · ${it.dur}s · ${it.w}x${it.h} · ${it.license}${warn}` };
      }),
    });
  }
  const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont
jobs = json.load(open(sys.argv[1], encoding='utf8'))
try: font = ImageFont.truetype('arial.ttf', 18)
except Exception: font = ImageFont.load_default()
cols = 4; W, H = 440, 240
for j in jobs:
  n = len(j['items']); rows = (n + cols - 1) // cols
  sheet = Image.new('RGB', (cols * W, rows * (H + 30)), (20, 20, 20)); d = ImageDraw.Draw(sheet)
  for i, it in enumerate(j['items']):
    x, y = (i % cols) * W, (i // cols) * (H + 30)
    try:
      im = Image.open(it['file']).convert('RGB'); im.thumbnail((W - 4, H - 4)); sheet.paste(im, (x + 2, y + 30))
    except Exception: pass
    color = (255, 110, 90) if '[!' in it['label'] else (150, 205, 255)
    d.text((x + 6, y + 4), it['label'][:52], fill=color, font=font)
  sheet.save(j['out'], quality=85)
`;
  const jf = join(dir, '_commons_jobs.json');
  const pf = join(dir, '_commons_sheet.py');
  writeFileSync(jf, JSON.stringify(jobs));
  writeFileSync(pf, py);
  const r = spawnSync('python', ['-X', 'utf8', pf, jf], { stdio: 'inherit' });
  if (r.status !== 0) { console.error('✖ python/Pillow lỗi khi ghép tờ ảnh Commons'); process.exit(1); }
  for (const j of jobs) console.log(`  ${posix(relative(ROOT, j.out))}`);
  console.log(`✔ ${jobs.length} tờ contact sheet Wikimedia Commons Video`);
}

if (cmd === 'fetch') {
  const list = Object.entries(M.assets || {}).filter(([, a]) => a.broll && a.broll.commons);
  let got = 0, had = 0, fail = 0;
  for (const [aid, a] of list) {
    const ref = String(a.broll.commons);
    const abs = resolve(ROOT, a.file);
    const dir = dirname(abs);
    if (existsSync(abs)) { had++; continue; }
    let p = pool[ref] || pool[`wmc_${ref}`] || Object.values(pool).find((x) => x.source === 'commons' && x.title === ref);
    if (!p && ref.startsWith('File:')) {
      try {
        const j = await commonsApi({ titles: ref, prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata' });
        const page = Object.values(j.query?.pages || {})[0];
        const vi = page?.imageinfo?.[0];
        if (!vi?.url) throw new Error(`không tìm thấy ${ref}`);
        const em = vi.extmetadata || {};
        const license = stripHtml(em.LicenseShortName?.value || '');
        const artist = stripHtml(em.Artist?.value || 'Wikimedia Commons').slice(0, 80);
        p = {
          id: page.pageid,
          title: page.title,
          page: vi.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
          user: artist,
          license,
          credit: needsAttribution(license) ? `${artist} · ${license}` : null,
          dl: vi.url,
          w: vi.width,
          h: vi.height,
          dur: vi.duration,
        };
      } catch (e) {
        console.log(`  ✖ ${aid}: ${e.message}`);
        fail++;
        continue;
      }
    }
    if (!p?.dl) { console.log(`  ✖ ${aid}: không tìm thấy commons ref "${ref}" trong pool`); fail++; continue; }
    if (opt.dry) { console.log(`  · ${aid} ← ${p.title} (${p.w}x${p.h}, ${p.dur}s, credit=${p.credit || 'CC0/PD'})`); continue; }
    try {
      await download(p.dl, abs);
      appendFileSync(join(dir, 'sources.txt'), `${a.file.split('/').pop()} ${p.page} commons:${p.id} ${p.credit || p.license}\n`);
      got++;
      console.log(`  ✔ ${aid} ← ${p.title} (${p.w}x${p.h}, credit: ${p.credit || 'miễn ghi công'})`);
    } catch (e) {
      fail++;
      console.log(`  ✖ ${aid}: ${e.message}`);
    }
  }
  console.log(`Commons Video fetch: tải ${got} · đã có ${had} · lỗi ${fail}`);
}
