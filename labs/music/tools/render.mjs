// Render offline: renderAt(n/fps) -> chụp đúng 1 khung -> x264; ghép nguyên MP3 gốc. Tiếp tục được nếu bị ngắt.
//   node labs/music/tools/render.mjs --snap=1,43.5            chụp PNG kiểm tra layout -> out/music/<slug>/snap_*.png
//   node labs/music/tools/render.mjs --from=50 --to=70        clip thử (60 fps)
//   node labs/music/tools/render.mjs                          toàn bài -> out/music/<slug>/<slug>-1080p60.mp4
// Tuỳ chọn: --slug --fps=60 --crf=18 --part=1800 --fast(JPEG) --out=out --retries=6
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, renameSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join, basename } from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, loadManifest, serve } from './common.mjs';

const opt = {};
for (const a of process.argv.slice(2)) { const m = a.match(/^--([^=]+)(?:=(.*))?$/); if (m) opt[m[1]] = m[2] ?? true; }
const slug = String(opt.slug || 'violent-storm'), man = loadManifest(slug);
const fps = Number(opt.fps || man.video.fps), crf = String(opt.crf || 18), PART = Math.max(60, Number(opt.part || 1800));
const W = man.video.width, H = man.video.height, jpeg = !!opt.fast;
const outDir = resolve(String(opt.out || 'out'), 'music', slug); mkdirSync(outDir, { recursive: true });
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg', ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const chromePath = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && existsSync(p));
if (!chromePath) { console.error('Không thấy Chrome/Edge (đặt CHROME_PATH).'); process.exit(1); }
const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function open(browser, port) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('  [page error]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('  [console]', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/labs/music/index.html?render=1&slug=${slug}`, { waitUntil: 'load' });
  const info = await page.evaluate(() => window.musicReady);   // font + khung nền + dữ liệu sẵn sàng
  return { page, info };
}
const shot = (page) => page.screenshot(jpeg ? { type: 'jpeg', quality: 95, captureBeyondViewport: false } : { type: 'png', captureBeyondViewport: false, optimizeForSpeed: true });
const hashInputs = (from, frames) => {
  const h = createHash('sha1');
  const add = (f) => { try { h.update(readFileSync(join(ROOT, f))); } catch { /* bỏ qua */ } };
  ['labs/music/player.js', 'labs/music/style.css', 'labs/music/index.html', `${man.dataDir}/manifest.json`, `${man.dataDir}/features.json`, `${man.dataDir}/lyrics.json`, `${man.dataDir}/sections.json`].forEach(add);
  for (const f of readdirSync(join(ROOT, man.art.loop.dir))) h.update(`${f}:${statSync(join(ROOT, man.art.loop.dir, f)).size}`);
  const a = statSync(join(ROOT, man.audio.path)); h.update(`${a.size}:${a.mtimeMs}|${fps}|${crf}|${jpeg}|${from}|${frames}|${PART}`);
  return h.digest('hex').slice(0, 10);
};

async function run(browser, port) {
  const { page, info } = await open(browser, port);
  if (opt.snap) {
    for (const s of String(opt.snap).split(',').map(Number)) {
      await page.evaluate((t) => window.renderAt(t), s);
      const file = join(outDir, `snap_${String(s).replace('.', '_')}s.png`);
      writeFileSync(file, await page.screenshot({ type: 'png', captureBeyondViewport: false })); console.log('  saved', file);
    }
    return;
  }
  const from = Number(opt.from || 0), to = opt.to ? Math.min(Number(opt.to), info.duration) : info.duration;
  const partial = opt.from != null || opt.to != null;
  const frames = partial ? Math.round((to - from) * fps) : Math.ceil(info.duration * fps);
  const f0 = Math.round(from * fps);
  const base = join(outDir, partial ? `${slug}-clip-${from}-${to}` : `${slug}-1080p60`);
  const finalMp4 = `${base}.mp4`, silent = `${base}.silent.mp4`;
  console.log(`\n▶ ${W}x${H} @${fps}fps — ${frames} khung (${fmtT(frames / fps)}), nhạc ${info.duration.toFixed(3)}s, ${info.cues} cue, timing: ${info.timingStatus}`);
  const hash = hashInputs(from, frames), partsDir = `${base}.parts-${hash}`;
  for (const e of readdirSync(outDir)) if (e.startsWith(`${basename(base)}.parts-`) && e !== basename(partsDir)) rmSync(join(outDir, e), { recursive: true, force: true });
  mkdirSync(partsDir, { recursive: true });
  const nParts = Math.ceil(frames / PART), partFile = (k) => join(partsDir, `p${String(k).padStart(4, '0')}.mp4`);
  const have = Array.from({ length: nParts }, (_, k) => existsSync(partFile(k)));
  if (have.some(Boolean)) console.log(`  ↻ tiếp tục: đã có ${have.filter(Boolean).length}/${nParts} đoạn`);
  const t0 = Date.now(); let done = 0, enc = null; const captured = new Set();
  const todo = frames - have.reduce((n, x, j) => n + (x ? Math.min(PART, frames - j * PART) : 0), 0);
  try {
    for (let k = 0; k < nParts; k++) {
      if (have[k]) continue;
      const a = k * PART, b = Math.min(frames, a + PART), tmp = partFile(k).replace(/\.mp4$/, '.tmp.mp4');
      enc = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', jpeg ? 'mjpeg' : 'png', '-i', 'pipe:0',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-r', String(fps), '-g', String(fps * 2),
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      const encDone = new Promise((res, rej) => enc.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg lỗi ' + c))))); encDone.catch(() => {});
      enc.stdin.on('error', () => {});
      for (let i = a; i < b; i++) {
        await page.evaluate((t) => window.renderAt(t), (f0 + i) / fps);
        const buf = await shot(page); captured.add(i);
        if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
        if (++done % 30 === 0 || done === todo) {
          const el = (Date.now() - t0) / 1000;
          process.stdout.write(`\r  ${(done / todo * 100).toFixed(0).padStart(3)}%  ${done}/${todo} khung  còn ~${fmtT(el / done * (todo - done))}   `);
        }
      }
      enc.stdin.end(); await encDone; renameSync(tmp, partFile(k)); enc = null;
    }
  } catch (err) { try { enc?.kill(); } catch { /* bỏ qua */ } console.error(`\n✖ Render bị ngắt: ${err.message.split('\n')[0]} (đoạn xong được giữ)`); throw err; }
  process.stdout.write('\n');
  writeFileSync(join(partsDir, 'list.txt'), Array.from({ length: nParts }, (_, k) => `file '${basename(partFile(k))}'`).join('\n'));
  let r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(partsDir, 'list.txt'), '-c', 'copy', '-movflags', '+faststart', silent]);
  if (r.status !== 0) throw new Error('Ghép đoạn lỗi: ' + r.stderr);
  // nhạc gốc: không normalize / fade / đổi tốc độ; chỉ resample 48 kHz khi encode AAC
  const aDur = partial ? to - from : info.duration;
  r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', silent, ...(partial ? ['-ss', String(from), '-t', String(aDur)] : []), '-i', resolve(ROOT, man.audio.path),
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', finalMp4]);
  if (r.status !== 0) throw new Error('Ghép âm thanh lỗi: ' + r.stderr);
  rmSync(silent); rmSync(partsDir, { recursive: true, force: true });
  const sec = (Date.now() - t0) / 1000;
  const pr = JSON.parse(spawnSync(ffprobe, ['-v', 'error', '-count_frames', '-show_entries', 'stream=codec_type,codec_name,r_frame_rate,avg_frame_rate,nb_read_frames,duration,width,height,pix_fmt', '-of', 'json', finalMp4]).stdout).streams;
  const v = pr.find((s) => s.codec_type === 'video'), au = pr.find((s) => s.codec_type === 'audio');
  const report = { output: finalMp4, framesExpected: frames, framesCapturedThisRun: captured.size, framesInFile: +v.nb_read_frames, rFrameRate: v.r_frame_rate, avgFrameRate: v.avg_frame_rate,
    video: `${v.codec_name} ${v.width}x${v.height} ${v.pix_fmt}`, videoDuration: +v.duration, audioDuration: +au.duration, audio: au.codec_name, renderSeconds: +sec.toFixed(1), msPerFrame: +(sec * 1000 / Math.max(1, captured.size)).toFixed(1) };
  writeFileSync(`${base}.render-report.json`, JSON.stringify(report, null, 2));
  console.log('  ✔', finalMp4, `(${sec.toFixed(0)}s)\n `, JSON.stringify(report));
}

const { srv, port } = await serve(0);
const MAX = Number(opt.retries || 6);
for (let attempt = 1; ; attempt++) {
  let browser = null;
  try {
    browser = await puppeteer.launch({ executablePath: chromePath, headless: true, protocolTimeout: 0, args: ['--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--font-render-hinting=none'] });
    await run(browser, port); try { await browser.close(); } catch { /* EBUSY */ } break;
  } catch (err) {
    if (browser) try { await browser.close(); } catch { /* bỏ qua */ }
    if (attempt >= MAX || opt.snap) { srv.close(); throw err; }
    console.error(`\n  ⚠ ${err.message.split('\n')[0]} — mở lại Chrome và tiếp tục (${attempt}/${MAX - 1})`); await new Promise((r) => setTimeout(r, 3000));
  }
}
srv.close(); console.log('\nXong.'); process.exit(0);
