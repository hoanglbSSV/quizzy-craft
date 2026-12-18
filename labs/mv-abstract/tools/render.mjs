// Render offline 1080p60 (Three.js WebGL + Canvas 2D HUD) -> MP4 ghép master audio gốc. Hỗ trợ tiếp tục khi ngắt.
//   node labs/mv-abstract/tools/render.mjs --snap=2,16.8,28.1,36.2,137,187   chụp thử PNG các mốc
//   node labs/mv-abstract/tools/render.mjs --from=26 --to=32 --fast          clip thử ngắn
//   node labs/mv-abstract/tools/render.mjs --fast                            render toàn bài 1080p60 (nhanh hơn PNG ~3x)
// Tuỳ chọn: --slug --fps=60 --crf=17 --part=1800 --fast(JPEG96) --sw(SwiftShader CPU) --out=out
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, renameSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join, basename } from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT, loadManifest, serve } from './common.mjs';

const opt = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}

const slug = String(opt.slug || 'violent-storm');
const man = loadManifest(slug);
const fps = Number(opt.fps || man.video.fps || 60);
const crf = String(opt.crf || 17);
const PART = Math.max(60, Number(opt.part || 1800));
const W = man.video.width || 1920;
const H = man.video.height || 1080;
const jpeg = Boolean(opt.fast);
const forceSW = Boolean(opt.sw);
const outDir = resolve(ROOT, String(opt.out || 'out'), 'mv-abstract', slug);
mkdirSync(outDir, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chromePath) { console.error('Không thấy Chrome/Edge (đặt CHROME_PATH).'); process.exit(1); }

const fmtT = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

async function launchBrowser(useSwiftShader) {
  const args = [
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--use-gl=angle',
    '--no-sandbox',
  ];
  if (useSwiftShader) {
    args.push('--use-angle=swiftshader', '--enable-unsafe-swiftshader');
  }
  return puppeteer.launch({ executablePath: chromePath, headless: 'new', args });
}

async function openPage(browser, port) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('  [page error]', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('  [console]', m.text()); });
  await page.goto(`http://127.0.0.1:${port}/labs/mv-abstract/index.html?render=1&slug=${encodeURIComponent(slug)}`, { waitUntil: 'load' });
  const info = await page.evaluate(() => window.mvReady);
  const glInfo = await page.evaluate(() => {
    const c = document.getElementById('gl');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return 'none';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  });
  return { page, info, glInfo };
}

function hashInputs(from, frames) {
  const h = createHash('sha1');
  const add = (f) => { try { h.update(readFileSync(join(ROOT, f))); } catch { /* ignore */ } };
  [
    'labs/mv-abstract/app.js',
    'labs/mv-abstract/style.css',
    'labs/mv-abstract/index.html',
    `${man.dataDir}/manifest.json`,
    `${man.dataDir}/signals.json`,
    `${man.dataDir}/lyrics.json`,
    `${man.dataDir}/sections.json`,
  ].forEach(add);
  const a = statSync(join(ROOT, man.audio.master));
  h.update(`${a.size}:${a.mtimeMs}|${W}x${H}|${fps}|${crf}|${jpeg}|${from}|${frames}|${PART}`);
  return h.digest('hex').slice(0, 10);
}

const shot = (page) => page.screenshot(
  jpeg
    ? { type: 'jpeg', quality: 96, captureBeyondViewport: false }
    : { type: 'png', captureBeyondViewport: false, optimizeForSpeed: true },
);

async function run() {
  const { server, port } = await serve(0);
  let browser;
  try {
    let page, info, glInfo;
    if (!forceSW) {
      try {
        browser = await launchBrowser(false);
        ({ page, info, glInfo } = await openPage(browser, port));
      } catch (err) {
        console.warn(`  ⚠ WebGL mặc định lỗi (${err.message.split('\n')[0]}), chuyển sang SwiftShader CPU...`);
        if (browser) await browser.close();
        browser = await launchBrowser(true);
        ({ page, info, glInfo } = await openPage(browser, port));
      }
    } else {
      browser = await launchBrowser(true);
      ({ page, info, glInfo } = await openPage(browser, port));
    }
    console.log(`  WebGL renderer: ${glInfo}`);

    if (opt.snap) {
      const times = String(opt.snap).split(',').map(Number);
      const t0 = Date.now();
      for (const s of times) {
        const f0 = Date.now();
        await page.evaluate((t) => window.renderAt(t), s);
        const buf = await page.screenshot({ type: 'png', captureBeyondViewport: false });
        const file = join(outDir, `snap_${String(s).replace('.', '_')}s.png`);
        writeFileSync(file, buf);
        console.log(`  saved ${file} (${Date.now() - f0} ms)`);
      }
      if (opt.bench) {
        const n = Math.min(30, Number(opt.bench) || 20);
        const b0 = Date.now();
        for (let i = 0; i < n; i++) {
          await page.evaluate((t) => window.renderAt(t), 28 + i / fps);
          await shot(page);
        }
        const msPerFrame = (Date.now() - b0) / n;
        const estMin = ((Math.ceil(info.duration * fps) * msPerFrame) / 60000).toFixed(1);
        console.log(`  ⏱ Benchmark (${jpeg ? 'JPEG96 --fast' : 'PNG'}): ${msPerFrame.toFixed(1)} ms/khung → ước tính toàn bài @${fps}fps ≈ ${estMin} phút`);
      }
      console.log(`  Xong ${times.length} snap trong ${((Date.now() - t0) / 1000).toFixed(1)}s.`);
      return;
    }

    const from = Number(opt.from || 0);
    const to = opt.to ? Math.min(Number(opt.to), info.duration) : info.duration;
    const partial = opt.from != null || opt.to != null;
    const frames = partial ? Math.round((to - from) * fps) : Math.ceil(info.duration * fps);
    const f0 = Math.round(from * fps);
    const base = join(outDir, partial ? `${slug}-clip-${from}-${to}` : `${slug}-abstract-1080p${fps}`);
    const finalMp4 = `${base}.mp4`;
    const silentMp4 = `${base}.silent.mp4`;

    console.log(`\n▶ ${W}x${H} @${fps}fps (${jpeg ? 'JPEG96 --fast' : 'PNG'}) — ${frames} khung (${fmtT(frames / fps)}), nhạc ${info.duration.toFixed(3)}s, BPM ${info.bpm}, timing: ${info.timingStatus}`);
    const hash = hashInputs(from, frames);
    const partsDir = `${base}.parts-${hash}`;
    for (const e of readdirSync(outDir)) {
      if (e.startsWith(`${basename(base)}.parts-`) && e !== basename(partsDir)) {
        rmSync(join(outDir, e), { recursive: true, force: true });
      }
    }
    mkdirSync(partsDir, { recursive: true });

    const nParts = Math.ceil(frames / PART);
    const partFile = (k) => join(partsDir, `p${String(k).padStart(4, '0')}.mp4`);
    const have = Array.from({ length: nParts }, (_, k) => existsSync(partFile(k)));
    if (have.some(Boolean)) console.log(`  ↻ tiếp tục: đã có ${have.filter(Boolean).length}/${nParts} đoạn`);

    const t0 = Date.now();
    let done = 0;
    let enc = null;
    const todo = frames - have.reduce((n, x, j) => n + (x ? Math.min(PART, frames - j * PART) : 0), 0);

    try {
      for (let k = 0; k < nParts; k++) {
        if (have[k]) continue;
        const a = k * PART;
        const b = Math.min(frames, a + PART);
        const tmp = partFile(k).replace(/\.mp4$/, '.tmp.mp4');
        enc = spawn(ffmpeg, [
          '-y', '-loglevel', 'error',
          '-f', 'image2pipe', '-framerate', String(fps), '-c:v', jpeg ? 'mjpeg' : 'png', '-i', 'pipe:0',
          '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
          '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-r', String(fps), '-g', String(fps * 2),
          '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
          tmp,
        ], { stdio: ['pipe', 'inherit', 'inherit'] });
        const encDone = new Promise((res, rej) => enc.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg lỗi ' + c)))));
        encDone.catch(() => {});
        enc.stdin.on('error', () => {});

        for (let i = a; i < b; i++) {
          await page.evaluate((t) => window.renderAt(t), (f0 + i) / fps);
          const buf = await shot(page);
          if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
          if (++done % 30 === 0 || done === todo) {
            const el = (Date.now() - t0) / 1000;
            process.stdout.write(`\r  ${((done / todo) * 100).toFixed(0).padStart(3)}%  ${done}/${todo} khung  còn ~${fmtT((el / done) * (todo - done))}   `);
          }
        }
        enc.stdin.end();
        await encDone;
        renameSync(tmp, partFile(k));
        enc = null;
      }
    } catch (err) {
      try { enc?.kill(); } catch { /* ignore */ }
      console.error(`\n✖ Render bị ngắt: ${err.message.split('\n')[0]} (đoạn xong được giữ)`);
      throw err;
    }
    process.stdout.write('\n');

    // Ghép các part thành silent MP4
    const listFile = join(partsDir, 'concat.txt');
    writeFileSync(listFile, Array.from({ length: nParts }, (_, k) => `file '${partFile(k).replace(/\\/g, '/')}'`).join('\n'));
    const rCat = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', listFile, '-c', 'copy', silentMp4], { stdio: 'inherit' });
    if (rCat.status !== 0) throw new Error('Lỗi nối part video');

    // Ghép master audio gốc
    const audioPath = join(ROOT, man.audio.master);
    const audioArgs = partial ? ['-ss', String(from), '-t', String(to - from), '-i', audioPath] : ['-i', audioPath];
    const rMux = spawnSync(ffmpeg, [
      '-y', '-loglevel', 'error',
      '-i', silentMp4,
      ...audioArgs,
      '-map', '0:v:0', '-map', '1:a:0',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k',
      '-movflags', '+faststart', '-shortest',
      finalMp4,
    ], { stdio: 'inherit' });
    if (rMux.status !== 0) throw new Error('Lỗi ghép âm thanh');

    rmSync(silentMp4, { force: true });
    rmSync(partsDir, { recursive: true, force: true });

    const elapsed = (Date.now() - t0) / 1000;
    const report = {
      slug,
      output: finalMp4,
      width: W,
      height: H,
      fps,
      crf,
      capture: jpeg ? 'jpeg96' : 'png',
      glInfo,
      frames,
      duration: Number((frames / fps).toFixed(3)),
      elapsedSec: Number(elapsed.toFixed(1)),
      msPerFrame: Number(((elapsed * 1000) / Math.max(1, todo)).toFixed(1)),
      timingStatus: info.timingStatus,
    };
    writeFileSync(`${base}.render-report.json`, JSON.stringify(report, null, 2));
    console.log(`✔ Xuất thành công: ${finalMp4} (${fmtT(elapsed)}, ${report.msPerFrame} ms/khung)`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
