#!/usr/bin/env node
// Tìm footage/ảnh trám trên Pixabay (key PIXABAY_API_KEY trong .env) và làm tờ ảnh thu nhỏ để chọn.
//   node promo/thuan-chay/tools/stock.mjs search <nhãn> "<từ khoá EN>" [--image] [--n=12]
//        → out/thuan-chay/stock/<nhãn>.json + <nhãn>.jpg (tờ ảnh có số thứ tự)
//   node promo/thuan-chay/tools/stock.mjs fetch <nhãn> <số thứ tự> <tên file>
//        → source/thuan-chay/stock/<tên file> (bản lớn nhất), ghi nguồn vào source/thuan-chay/stock/sources.txt
// Giấy phép Pixabay Content License: dùng miễn phí, không bắt buộc ghi công. Chỉ dùng cho bản demo/trám.
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = join(ROOT, 'out', 'thuan-chay', 'stock'), SRC = join(ROOT, 'source', 'thuan-chay', 'stock');
const argv = process.argv.slice(2), opt = {};
for (const a of argv) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const pos = argv.filter((a) => !a.startsWith('--'));
const key = process.env.PIXABAY_API_KEY || readFileSync(join(ROOT, '.env'), 'utf8').match(/^\s*PIXABAY_API_KEY\s*=\s*(\S+)/m)?.[1];
if (!key) { console.error('✖ Thiếu PIXABAY_API_KEY trong .env'); process.exit(1); }
mkdirSync(OUT, { recursive: true });

async function download(url, file) {
  const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`);
  writeFileSync(file, Buffer.from(await r.arrayBuffer()));
}

if (pos[0] === 'search') {
  const [, label, q] = pos, image = !!opt.image, n = Number(opt.n || 12);
  const url = `https://pixabay.com/api/${image ? '' : 'videos/'}?key=${key}&q=${encodeURIComponent(q)}&per_page=${Math.max(n, 3)}&safesearch=true${image ? '&image_type=photo' : ''}`;
  const res = await (await fetch(url)).json();
  const hits = (res.hits || []).slice(0, n).map((h, i) => image
    ? { i, id: h.id, kind: 'image', page: h.pageURL, w: h.imageWidth, h: h.imageHeight, thumb: h.webformatURL, big: h.largeImageURL, tags: h.tags }
    : { i, id: h.id, kind: 'video', page: h.pageURL, dur: h.duration, w: h.videos.large?.width || h.videos.medium.width, h: h.videos.large?.height || h.videos.medium.height,
        thumb: h.videos.medium.thumbnail || h.videos.small.thumbnail, big: (h.videos.large?.url ? h.videos.large : h.videos.medium).url, tags: h.tags });
  writeFileSync(join(OUT, `${label}.json`), JSON.stringify(hits, null, 1));
  const tdir = join(OUT, `${label}_t`); mkdirSync(tdir, { recursive: true });
  const files = [];
  for (const h of hits) { const f = join(tdir, `${String(h.i).padStart(2, '0')}.jpg`); try { await download(h.thumb, f); files.push([f, h]); } catch (e) { console.warn('!', e.message); } }
  const args = ['-y', '-loglevel', 'error'];
  files.forEach(([f]) => args.push('-i', f));
  const cells = files.map(([, h], k) => `[${k}:v]scale=320:180:force_original_aspect_ratio=decrease,pad=320:200:(ow-iw)/2:0:color=white,drawtext=text='${h.i} ${h.w}x${h.h}${h.dur ? ' ' + h.dur + 's' : ''}':x=6:y=182:fontsize=15:fontcolor=black:fontfile='C\\:/Windows/Fonts/arial.ttf'[c${k}]`);
  const cols = 4, layout = files.map((_, k) => `${(k % cols) * 320}_${Math.floor(k / cols) * 200}`).join('|');
  args.push('-filter_complex', `${cells.join(';')};${files.map((_, k) => `[c${k}]`).join('')}xstack=inputs=${files.length}:layout=${layout}:fill=white[o]`, '-map', '[o]', '-frames:v', '1', join(OUT, `${label}.jpg`));
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8' }); if (r.status) console.error(r.stderr);
  for (const h of hits) console.log(`${h.i}\t${h.w}x${h.h}\t${h.dur ?? ''}\t${h.tags}`);
  console.log('→', join(OUT, `${label}.jpg`));
} else if (pos[0] === 'fetch') {
  const [, label, idx, name] = pos;
  const h = JSON.parse(readFileSync(join(OUT, `${label}.json`), 'utf8'))[Number(idx)];
  mkdirSync(SRC, { recursive: true });
  const f = join(SRC, name); if (!existsSync(f)) await download(h.big, f);
  appendFileSync(join(SRC, 'sources.txt'), `${name}\tPixabay ${h.kind} ${h.id}\t${h.page}\t${h.w}x${h.h}\n`);
  console.log('✔', f);
} else console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 7).join('\n'));
