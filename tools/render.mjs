// Render HTML -> MP4 (60fps) cho cả 2 định dạng: Shorts 1080x1920 và ngang 1920x1080.
// Xem hướng dẫn: node tools/render.mjs --help
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync, renameSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve, basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { assertTextPayload, parseCompiledPayload, readUtf8 } from '../documentary/tools/text-payload.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/* ---------- tham số ---------- */
const opt = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}
if (opt.help) {
  console.log(`
Dùng: node tools/render.mjs [tuỳ chọn]

  --data=videos/quiz-data.js file dữ liệu video (mặc định videos/quiz-data.js)
  --page=quiz/index.html     trang HTML dựng video (mặc định quiz/index.html; zoom A/B/C: quiz/zoom.html;
                             mixed: quiz/mixed/index.html; promo: promo/<tên>/index.html; documentary/index.html)
  --formats=shorts,landscape định dạng cần render (portrait tương đương shorts, mặc định shorts và landscape)
  --out=out                  thư mục xuất (mặc định ./out)
  --fps=60                   số khung hình/giây
  --limit=8                  chỉ render N giây đầu (để test nhanh)
  --snap=1.5,4,20            KHÔNG render video, chỉ chụp PNG tại các giây này (kiểm tra bố cục)
  --fast                     chụp JPEG thay PNG: nhanh hơn ~2x, chất lượng hơi thấp hơn
  --no-sfx / --no-voice / --no-music   bỏ từng lớp âm thanh khi ghép (file _sfx.wav vẫn được xuất riêng)
  --audio-only               chỉ dựng âm thanh (không quay hình, ~10 giây) -> out/<tên>_mix.wav để nghe thử
  --part=3000                số khung mỗi đoạn; render bị ngắt giữa chừng thì chạy lại đúng lệnh để tiếp tục
  --no-gpu                   tắt GPU của Chrome (chậm hơn nhưng ổn định hơn nếu Chrome hay tự chết, vd. khi chạy qua Remote Desktop)
  --retries=8                số lần tự mở lại Chrome và tiếp tục khi bị ngắt
  --crf=16                   chất lượng x264 (thấp = đẹp hơn, nặng hơn; mặc định 16)
  --mblur=4                  motion blur: chụp N khung con quanh mỗi khung rồi trộn (chậm hơn ~N lần; tắt mặc định)
  --shutter=0.5              độ mở màn trập cho --mblur (0.5 = 180°, như máy quay phim)
  --allow-preview            cho phép render đầy đủ dữ liệu documentary ở chế độ preview (mặc định bị chặn)

Biến môi trường: CHROME_PATH (đường dẫn Chrome/Edge), FFMPEG_PATH (đường dẫn ffmpeg)
`);
  process.exit(0);
}

const portrait = { w: 1080, h: 1920, query: 'shorts' };
const FORMATS = {
  shorts: portrait,
  portrait,
  landscape: { w: 1920, h: 1080, query: 'landscape' },
};
const dataFile = String(opt.data || 'videos/quiz-data.js');
const pageFile = String(opt.page || 'quiz/index.html');
const formats = String(opt.formats || 'shorts,landscape').split(',').map((s) => s.trim()).filter(Boolean);
const outDir = resolve(String(opt.out || 'out'));
const fps = Number(opt.fps || 60);
const crf = String(opt.crf || 16);
const PART = Math.max(60, Number(opt.part || 3000));          // số khung mỗi đoạn (để tiếp tục được nếu bị ngắt)
const MBLUR = Math.max(1, Math.round(Number(opt.mblur || 1)));  // số khung con mỗi khung (1 = tắt motion blur)
const SHUTTER = Math.min(1, Math.max(0.05, Number(opt.shutter || 0.5)));
const slug = basename(dataFile, '.js');
for (const f of formats) if (!FORMATS[f]) { console.error(`Định dạng không hợp lệ: ${f} (chỉ có: ${Object.keys(FORMATS).join(', ')})`); process.exit(1); }
if (!existsSync(resolve(ROOT, pageFile))) { console.error(`Không thấy trang HTML: ${pageFile}`); process.exit(1); }
if (!existsSync(resolve(ROOT, dataFile))) { console.error(`Không thấy file dữ liệu: ${dataFile}`); process.exit(1); }
// Dữ liệu documentary compile ở chế độ preview (placeholder, thời lượng ước tính, nhãn PREVIEW) không được render đầy đủ.
// Chụp thử (--snap), nghe mix (--audio-only) và nháp ngắn (--limit) vẫn được; cố ý render bản preview: --allow-preview.
const documentaryPage = resolve(ROOT, pageFile) === join(ROOT, 'documentary', 'index.html');
const allowPreview = opt.snap || opt['audio-only'] || opt.limit || opt['allow-preview'];
function validateDocumentaryPayload(payload) {
  assertTextPayload(payload, dataFile);
  if (payload?.doc?.mode === 'preview' && !allowPreview) {
    throw new Error(`${dataFile} là dữ liệu PREVIEW (có thể còn placeholder, thời lượng ước tính, nhãn PREVIEW trên hình).
  Tạo bản final: node documentary/tools/doc.mjs compile <episode.json> --final
  (cố ý render bản preview: thêm --allow-preview)`);
  }
}
let preflightPayload;
try {
  preflightPayload = parseCompiledPayload(readUtf8(resolve(ROOT, dataFile)));
  if (preflightPayload?.doc || (documentaryPage && preflightPayload)) validateDocumentaryPayload(preflightPayload);
} catch (error) {
  console.error(`✖ ${error.message}`);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

/* ---------- tìm Chrome & ffmpeg ---------- */
function findChrome() {
  const c = [process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
  return c.find((p) => p && existsSync(p));
}
const chromePath = findChrome();
if (!chromePath) { console.error('Không tìm thấy Chrome/Edge. Đặt biến CHROME_PATH trỏ tới chrome.exe'); process.exit(1); }
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
if (!opt.snap && spawnSync(ffmpeg, ['-version']).error) {
  console.error('Không chạy được ffmpeg. Cài ffmpeg (https://www.gyan.dev/ffmpeg/builds/) và thêm vào PATH, hoặc đặt FFMPEG_PATH.');
  process.exit(1);
}

const shim = readFileSync(join(ROOT, 'tools', 'virtual-clock.js'), 'utf8');
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* ---------- render 1 định dạng ---------- */
async function openPage(browser, fmt) {
  const { w, h, query } = FORMATS[fmt];
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('  [page error]', e.message));
  page.on('requestfailed', (r) => { if (/\/images\//.test(r.url()) && !/ERR_ABORTED/.test(r.failure()?.errorText || '')) console.warn('  ! thiếu ảnh (sẽ dùng hình thay thế):', decodeURIComponent(r.url().split('/images/')[1])); });
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) console.error('  [console]', m.text()); });
  await page.evaluateOnNewDocument(shim);
  const url = pathToFileURL(join(ROOT, pageFile)).href + `?format=${query}&data=${encodeURIComponent(dataFile)}`;
  await page.goto(url, { waitUntil: 'load' });
  if (documentaryPage && !preflightPayload) validateDocumentaryPayload(await page.evaluate(() => window.QUIZ_DATA));
  await page.evaluate(() => window.__quizReady);              // font + ảnh đã sẵn sàng
  const total = await page.evaluate(() => window.__quizTotalSeconds);
  const { audio, timeline, comedyDrops } = await page.evaluate(() => ({
    audio: window.QUIZ_DATA.audio || null, timeline: window.__quizTimeline, comedyDrops: window.QUIZ_DATA.doc?.comedyDrops || [],
  }));
  await page.evaluate(() => { window.__quizPlay(); });        // bắt đầu timeline (đồng hồ ảo đang dừng ở 0)
  return { page, total, w, h, audio, timeline, comedyDrops };
}

/* ---------- trộn âm thanh: SFX + thoại + nhạc nền (có ducking) ---------- */
const stereo = 'aresample=48000,aformat=channel_layouts=stereo';
class ShortsAudioError extends Error {}

function prepareShortsSfx(audio, seconds) {
  const events = opt['no-sfx'] ? [] : (audio?.shortsSfx || []).filter(({ t }) => t < seconds);
  if (!events.length) return [];

  const levels = new Map();
  function meanLevel(file) {
    if (!levels.has(file)) {
      const result = spawnSync(ffmpeg, ['-hide_banner', '-nostats', '-i', file, '-vn', '-af', `${stereo},volumedetect`, '-f', 'null', '-'], { encoding: 'utf8' });
      const level = Number(result.stderr?.match(/mean_volume:\s*(-?\d+(?:\.\d+)?) dB/)?.[1]);
      if (result.status !== 0 || !Number.isFinite(level)) throw new ShortsAudioError(`Không đo được mức âm thanh ${file}.`);
      levels.set(file, level);
    }
    return levels.get(file);
  }
  const voiceLevels = [];
  for (const voice of audio.voice || []) {
    const file = resolve(ROOT, voice.file);
    const gain = (audio.voiceVolume ?? 1) * (voice.volume ?? 1);
    if (gain > 0 && existsSync(file)) voiceLevels.push(meanLevel(file) + 20 * Math.log10(gain));
  }
  voiceLevels.sort((a, b) => a - b);
  const middle = (voiceLevels.length - 1) / 2;
  const voiceLevel = voiceLevels.length ? (voiceLevels[Math.floor(middle)] + voiceLevels[Math.ceil(middle)]) / 2 : -20;
  return events.map(({ file, t, db }) => {
    const path = resolve(ROOT, file);
    if (!existsSync(path)) throw new ShortsAudioError(`Thiếu SFX ${file}. Thêm đúng file WAV hoặc chạy --no-sfx để nghe nháp.`);
    const level = meanLevel(path);
    if (level <= -85) throw new ShortsAudioError(`SFX ${file} gần như im lặng.`);
    return { file: path, t, gainDb: (voiceLevel + db - level).toFixed(3) };
  });
}

function buildMix({ sfxWav, audio, timeline, seconds, total = seconds, shortsSfx, comedyDrops }) {
  const inputs = [], parts = [], mixIn = [];
  let n = 1;                                     // input 0 luôn là video
  const add = (args) => { inputs.push(...args); return n++; };
  const std = stereo;
  const A = audio || {};
  const find = (f) => { const p = resolve(ROOT, f); if (existsSync(p)) return p; console.warn('  ! không thấy file âm thanh:', f); return null; };

  if (sfxWav && !opt['no-sfx']) {
    const i = add(['-i', sfxWav]);
    parts.push(`[${i}:a]${std},volume=${A.sfxVolume ?? 0.7}[sfx]`); mixIn.push('[sfx]');
  }
  for (const [k, event] of shortsSfx.entries()) {
    const i = add(['-i', event.file]);
    parts.push(`[${i}:a]${std},volume=${event.gainDb}dB,adelay=${Math.round(event.t * 1000)}:all=1[shortfx${k}]`);
    mixIn.push(`[shortfx${k}]`);
  }

  const vl = [];
  for (const [k, v] of (opt['no-voice'] ? [] : (A.voice || [])).entries()) {
    const sc = timeline.find((s) => s.id === v.scene);
    if (!sc) { console.warn(`  ! thoại "${v.file}": không có cảnh "${v.scene}"`); continue; }
    const p = find(v.file); if (!p) continue;
    const at = sc.start + (v.delay ?? 0.1);
    const dur = Number(spawnSync(ffprobeOf(), ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).stdout) || 0;
    const sceneEnd = (timeline[timeline.indexOf(sc) + 1]?.start ?? total);
    if (at + dur > sceneEnd + 0.05) console.warn(`  ! thoại "${basename(p)}" dài ${dur.toFixed(2)}s, tràn ${(at + dur - sceneEnd).toFixed(2)}s sang cảnh sau (cảnh "${v.scene}" kết thúc ở ${sceneEnd.toFixed(1)}s)`);
    const i = add(['-i', p]);
    parts.push(`[${i}:a]${std},volume=${(A.voiceVolume ?? 1) * (v.volume ?? 1)},adelay=${Math.round(at * 1000)}:all=1[v${k}]`);
    vl.push(`[v${k}]`);
  }
  if (vl.length) {
    parts.push(`${vl.join('')}amix=inputs=${vl.length}:normalize=0:duration=longest,apad=whole_dur=${seconds}[voice]`);   // đệm im lặng: nếu không, ducking sẽ cắt nhạc khi hết thoại
    parts.push('[voice]asplit=2[vo][vsc]'); mixIn.push('[vo]');
  }

  const M = A.music, mp = M && !opt['no-music'] ? find(M.file) : null;
  if (mp) {
    const i = add(['-stream_loop', '-1', '-i', mp]);
    const fi = M.fadeIn ?? 0.5, fo = M.fadeOut ?? 2;
    // Mỗi BGM drop giữ 0,4 s im trước từ chốt, với fade cosine 70 ms hai phía.
    const fades = comedyDrops.map(({ t }) => `(0.5-0.5*cos(PI*clip(max((${t - 0.4}-t)/0.07,(t-${t})/0.07),0,1)))`);
    const drops = fades.length ? `,aeval='val(ch)*${fades.join('*')}':c=same` : '';
    parts.push(`[${i}:a]${std},atrim=start=${M.start ?? 0}:duration=${seconds},asetpts=PTS-STARTPTS,afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, seconds - fo)}:d=${fo},volume=${M.volume ?? 0.4}${M.filter ? ',' + M.filter : ''}${drops}[mus]`);
    // ducking: nhạc tự nhỏ đi ~9 dB mỗi khi có thoại, rồi nhẹ nhàng trở lại (chỉnh được bằng audio.duck trong file dữ liệu)
    const dk = { threshold: 0.04, ratio: 3, attack: 15, release: 400, ...(A.duck || {}) };
    if (vl.length) { parts.push(`[mus][vsc]sidechaincompress=threshold=${dk.threshold}:ratio=${dk.ratio}:attack=${dk.attack}:release=${dk.release}[duck]`); mixIn.push('[duck]'); }
    else mixIn.push('[mus]');
  }
  if (vl.length && !mp) parts.push('[vsc]anullsink');           // có thoại mà không có nhạc: nhánh sidechain bỏ trống thì ffmpeg báo lỗi
  if (!mixIn.length) return null;
  // audio.targetLufs (tuỳ chọn): chuẩn hoá độ to tổng, vd -16 (loudnorm 1 lượt) rồi giới hạn đỉnh
  const norm = A.targetLufs != null ? `loudnorm=I=${A.targetLufs}:TP=-1.5:LRA=9,aresample=48000,` : '';
  const padSfxTail = shortsSfx.length ? `apad=whole_dur=${seconds},` : '';
  parts.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0:duration=longest,${norm}alimiter=limit=0.95,${padSfxTail}atrim=0:${seconds}[a]`);
  return { inputs, filter: parts.join(';') };
}
const ffprobeOf = () => (process.env.FFPROBE_PATH || (ffmpeg.replace(/ffmpeg(.exe)?$/i, 'ffprobe$1') || 'ffprobe'));

const shot = (page, jpeg) => page.screenshot(jpeg
  ? { type: 'jpeg', quality: 93, captureBeyondViewport: false }
  : { type: 'png', captureBeyondViewport: false, optimizeForSpeed: true });

async function snapFormat(browser, fmt, seconds) {
  const { page, total } = await openPage(browser, fmt);
  const want = new Map(seconds.map((s) => [Math.round(s * fps), s]));
  const last = Math.max(...want.keys());
  // Trang dạng "hàm thuần của thời gian" (vd. video3) có __snapTo: nhảy thẳng tới mốc, không phải dựng từng khung ở giữa
  const direct = await page.evaluate(() => typeof window.__snapTo === 'function');
  for (let i = 0; i <= last; i++) {
    if (direct && !want.has(i)) continue;
    await page.evaluate((ms, d) => (d ? window.__snapTo(ms) : window.__stepTo(ms)), (i * 1000) / fps, direct);
    if (want.has(i)) {
      const file = join(outDir, `snap_${fmt}_${String(want.get(i)).replace('.', '_')}s.png`);
      writeFileSync(file, await page.screenshot({ type: 'png', captureBeyondViewport: false }));
      console.log('  saved', file);
    }
  }
  await page.close();
  return total;
}

async function audioOnly(browser, fmt) {
  const { page, total, audio, timeline, comedyDrops } = await openPage(browser, fmt);
  const seconds = opt.limit ? Math.min(total, Number(opt.limit)) : total;
  const shortsSfx = prepareShortsSfx(audio, seconds);
  for (let i = 0; i <= Math.round(seconds * fps); i++) await page.evaluate((ms) => window.__stepTo(ms), (i * 1000) / fps);
  const b64 = await page.evaluate(() => window.__quizAudio());
  await page.close();
  const sfxWav = join(outDir, `${slug}_sfx.wav`);
  if (b64) writeFileSync(sfxWav, Buffer.from(b64, 'base64'));      // trang không có SFX: __quizAudio() trả null
  const mix = buildMix({ sfxWav: b64 ? sfxWav : null, audio, timeline, seconds, total, shortsSfx, comedyDrops });
  const out = join(outDir, `${slug}_mix.wav`);
  const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `anullsrc=r=48000:cl=stereo`, ...mix.inputs,
    '-filter_complex', mix.filter, '-map', '[a]', '-t', String(seconds), out]);
  if (r.status !== 0) throw new Error('Trộn âm thanh lỗi: ' + r.stderr);
  console.log('  ✔', out);
}

/* Dấu vân tay của "đầu vào" video (dữ liệu, trang, CSS/JS, ảnh, thông số): đổi gì là phải render lại từ đầu */
function stateHash(fmt) {
  const h = createHash('sha1');
  const add = (f) => { try { h.update(readFileSync(join(ROOT, f))); } catch { /* bỏ qua */ } };
  [dataFile, pageFile, 'quiz/style.css', 'quiz/app.js', 'quiz/zoom-style.css', 'quiz/zoom-app.js', 'tools/virtual-clock.js'].forEach(add);
  const walk = (d) => { try { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) {
    const rel = d + '/' + e.name;
    if (e.isDirectory()) walk(rel); else { const st = statSync(join(ROOT, rel)); h.update(`${rel}:${st.size}:${st.mtimeMs}`); }
  } } catch { /* bỏ qua */ } };
  walk('images');
  const pageDir = dirname(pageFile);                           // trang nằm trong thư mục con (vd. promo/xlink/): băm cả thư mục đó
  if (pageDir && pageDir !== '.') walk(pageDir.replace(/\\/g, '/'));
  h.update(`${fmt}|${fps}|${crf}|${!!opt.fast}|${opt.limit || ''}|${PART}`);
  if (MBLUR > 1) h.update(`|mblur${MBLUR}@${SHUTTER}`);
  return h.digest('hex').slice(0, 10);
}

async function renderFormat(browser, fmt) {
  const { page, total, w, h, audio, timeline, comedyDrops } = await openPage(browser, fmt);
  const seconds = opt.limit ? Math.min(total, Number(opt.limit)) : total;
  const shortsSfx = prepareShortsSfx(audio, seconds);
  const frames = Math.round(seconds * fps);
  const jpeg = !!opt.fast;
  const base = join(outDir, `${slug}_${fmt}`);
  const silent = `${base}.silent.mp4`, finalMp4 = `${base}.mp4`, wav = `${base}_sfx.wav`;
  console.log(`\n▶ ${fmt} ${w}x${h} — ${frames} khung (${fmtTime(seconds)}) @${fps}fps`);

  // Render theo từng đoạn (PART khung): nếu Chrome/máy chết giữa chừng, chạy lại đúng lệnh sẽ tiếp tục từ đoạn dở dang.
  const hash = stateHash(fmt), partsDir = `${base}.parts-${hash}`;
  for (const e of readdirSync(outDir)) {                        // dọn đoạn cũ của lần render có đầu vào khác
    if (e.startsWith(`${basename(base)}.parts-`) && e !== basename(partsDir)) rmSync(join(outDir, e), { recursive: true, force: true });
  }
  mkdirSync(partsDir, { recursive: true });
  const nParts = Math.ceil(frames / PART);
  const partFile = (k) => join(partsDir, `p${String(k).padStart(4, '0')}.mp4`);
  const have = Array.from({ length: nParts }, (_, k) => existsSync(partFile(k)));
  if (have.some(Boolean)) console.log(`  ↻ tiếp tục: đã có ${have.filter(Boolean).length}/${nParts} đoạn`);

  const t0 = Date.now(); let rendered = 0, enc = null;
  const leftAfter = (k, i) => frames - (i + 1) - have.slice(k + 1).reduce((n, x, j) => n + (x ? Math.min(PART, frames - (k + 1 + j) * PART) : 0), 0);
  try {
    for (let k = 0; k < nParts; k++) {
      const a = k * PART, b = Math.min(frames, a + PART);
      if (have[k]) {                                            // đoạn đã xong: chỉ tua đồng hồ ảo (vẫn cần để dựng đúng SFX)
        await page.evaluate(async (from, to, f) => { for (let i = from; i < to; i++) await window.__stepTo((i * 1000) / f); }, a, b, fps);
        continue;
      }
      const tmp = partFile(k).replace(/\.mp4$/, '.tmp.mp4');
      // motion blur: N khung con/khung đổ vào ffmpeg ở fps×N, tmix trộn N khung liền nhau, giữ khung cuối của mỗi nhóm
      const blur = MBLUR > 1 ? `tmix=frames=${MBLUR},select='eq(mod(n\\,${MBLUR})\\,${MBLUR - 1})',setpts=PTS-STARTPTS,` : '';
      enc = spawn(ffmpeg, ['-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(fps * MBLUR), '-c:v', jpeg ? 'mjpeg' : 'png', '-i', 'pipe:0',
        '-vf', `${blur}scale=out_color_matrix=bt709:out_range=tv,format=yuv420p`,
        '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-r', String(fps), '-g', String(fps * 2),
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
      const encDone = new Promise((res, rej) => { enc.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg lỗi, mã ' + c)))); });
      encDone.catch(() => {});
      enc.stdin.on('error', () => {});
      for (let i = a; i < b; i++) {
        for (let k = 0; k < MBLUR; k++) {                       // khung con đặt đều trong màn trập, tâm tại khung i
          const off = MBLUR > 1 ? ((k + 0.5) / MBLUR - 0.5) * SHUTTER : 0;
          await page.evaluate((ms) => window.__stepTo(ms), Math.max(0, ((i + off) * 1000) / fps));
          const buf = await shot(page, jpeg);
          if (!enc.stdin.write(buf)) await new Promise((r) => enc.stdin.once('drain', r));
        }
        rendered++;
        if (rendered % 30 === 0 || i === frames - 1) {
          const el = (Date.now() - t0) / 1000, eta = (el / rendered) * Math.max(0, leftAfter(k, i));
          process.stdout.write(`\r  ${((i + 1) / frames * 100).toFixed(0).padStart(3)}%  khung ${i + 1}/${frames}  còn ~${fmtTime(eta)}   `);
        }
      }
      enc.stdin.end();
      await encDone;
      renameSync(tmp, partFile(k));                             // chỉ đổi tên khi đoạn đã xong hoàn toàn
      enc = null;
    }
  } catch (err) {
    try { enc?.kill(); } catch { /* bỏ qua */ }
    console.error(`\n\n✖ Render bị ngắt: ${err.message.split('\n')[0]} (các đoạn đã xong được giữ lại)`);
    throw err;
  }
  process.stdout.write('\n');

  // Ghép các đoạn thành một file (không mã hoá lại)
  const list = join(partsDir, 'list.txt');
  writeFileSync(list, Array.from({ length: nParts }, (_, k) => `file '${basename(partFile(k))}'`).join('\n'));
  const cat = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', silent]);
  if (cat.status !== 0) throw new Error('Ghép các đoạn lỗi: ' + cat.stderr);

  // Âm thanh: SFX đã được dựng offline theo đúng đồng hồ ảo
  const b64 = await page.evaluate(() => window.__quizAudio());
  await page.close();
  if (b64) writeFileSync(wav, Buffer.from(b64, 'base64'));
  const mix = buildMix({ sfxWav: b64 ? wav : null, audio, timeline, seconds, total, shortsSfx, comedyDrops });
  if (mix) {
    const r = spawnSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', silent, ...mix.inputs,
      '-filter_complex', mix.filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(seconds), finalMp4]);
    if (r.status !== 0) throw new Error('Ghép âm thanh lỗi: ' + r.stderr);
    rmSync(silent);
  } else {
    rmSync(finalMp4, { force: true });
    renameSync(silent, finalMp4);
  }
  rmSync(partsDir, { recursive: true, force: true });
  console.log(`  ✔ ${finalMp4}${b64 ? `\n  ✔ ${wav}` : ''}   (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
}

/* ---------- main ---------- */
const launch = () => puppeteer.launch({
  executablePath: chromePath, headless: true, protocolTimeout: 0,
  args: ['--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--font-render-hinting=none', '--allow-file-access-from-files',
    ...(opt['no-gpu'] ? ['--disable-gpu'] : [])],
});
const closeQuiet = async (b) => { try { await b.close(); } catch { /* Windows đôi khi báo EBUSY khi dọn profile Chrome: bỏ qua */ } };

// Nếu Chrome chết giữa chừng ("detached Frame", "Target closed"...): tự mở lại và tiếp tục từ đoạn dở (các đoạn xong đã lưu trên đĩa)
const MAX_TRIES = Number(opt.retries || 8);
for (const fmt of formats) {
  for (let attempt = 1; ; attempt++) {
    let browser = null;
    try {
      browser = await launch();
      if (opt['audio-only']) { console.log('\n▶ audio-only'); await audioOnly(browser, fmt); }
      else if (opt.snap) { console.log(`\n▶ snap ${fmt}`); await snapFormat(browser, fmt, String(opt.snap).split(',').map(Number)); }
      else await renderFormat(browser, fmt);
      await closeQuiet(browser);
      break;
    } catch (err) {
      if (browser) await closeQuiet(browser);
      if (attempt >= MAX_TRIES || opt.snap || opt['audio-only'] || err instanceof ShortsAudioError) throw err;
      console.error(`\n  ⚠ Lỗi (${err.message.split('\n')[0]}) — mở lại Chrome và tiếp tục (lần ${attempt}/${MAX_TRIES - 1})...`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  if (opt['audio-only']) break;
}
console.log('\nXong.');
