#!/usr/bin/env node
// Tiện ích dùng chung cho pool săn video đa nguồn (Pixabay, Pexels, Wikimedia Commons):
// - Bộ lọc tag rủi ro (soft focus, focus pull, bokeh, blurred, out of focus, timelapse + --exclude-tags).
// - Chấm điểm độ nét (Laplacian variance) + chuyển động (frame-diff) từng giây qua ffmpeg (không cần OpenCV).
// - Trích dải strip theo thời gian (1.5–2s/khung) có chấm điểm & gợi ý mốc `start` sắc nét nhất.
//
// CLI trực tiếp:
//   node documentary/tools/video-pool-utils.mjs inspect <video.mp4> [--step=1.5] [--dur=3.0] [--strip=out.jpg] [--crop-cinema]
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const AI_BLOCKED_TAGS = [
  'ai',
  'ai generated',
  'ai-generated',
  'generative',
  'generative ai',
  '3d render',
  '3d-render',
  '3d animation',
  'cgi',
  'illustration',
  'artificial intelligence',
];

export const HARD_RISKY_TAGS = [
  'soft focus',
  'focus pull',
  'blurred',
  'out of focus',
  'timelapse',
  'time lapse',
  'time-lapse',
];

export const WARN_RISKY_TAGS = [
  'bokeh',
  'shallow depth of field',
  'defocused',
  'blurry',
];

export const ALL_RISKY_TAGS = [...AI_BLOCKED_TAGS, ...HARD_RISKY_TAGS, ...WARN_RISKY_TAGS];

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function parseExcludeTags(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
  return String(raw).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

/**
 * Kiểm tra chuỗi tag/mô tả của clip với bộ lọc chặn cứng AI + tag rủi ro mặc định + exclude-tags theo bối cảnh tập.
 * - aiHits: LUÔN chặn cứng (không được vượt qua kể cả allowRisky=true)
 * - hardRisky: tự động loại trừ (trừ khi allowRisky=true)
 * - warnRisky: gắn cờ cảnh báo riskyTags (loại trừ nếu strictRisky=true)
 * - excluded: luôn loại trừ vì trái bối cảnh tập (vd. snow, winter, cage, zoo)
 */
export function inspectRiskTags(text, { excludeTags = [], allowRisky = false, strictRisky = false } = {}) {
  const haystack = String(text || '').toLowerCase();
  const matchTag = (tag) => {
    const clean = String(tag || '').trim().toLowerCase();
    if (!clean) return false;
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(clean)}($|[^\\p{L}\\p{N}])`, 'iu');
    return re.test(haystack);
  };
  const aiHits = AI_BLOCKED_TAGS.filter(matchTag);
  const hardHits = HARD_RISKY_TAGS.filter(matchTag);
  const warnHits = WARN_RISKY_TAGS.filter(matchTag);
  const excludedHits = parseExcludeTags(excludeTags).filter(matchTag);
  const riskyTags = [...new Set([...aiHits, ...hardHits, ...warnHits])];
  const rejected = aiHits.length > 0 || excludedHits.length > 0 || (!allowRisky && (hardHits.length > 0 || (strictRisky && warnHits.length > 0)));
  return { aiHits, hardHits, warnHits, excludedHits, riskyTags, rejected };
}

export function isAiTagged(text) {
  return inspectRiskTags(text).aiHits.length > 0;
}

export function getEnvValue(root, key) {
  if (process.env[key]) return process.env[key].trim();
  const envFile = join(root, '.env');
  if (existsSync(envFile)) {
    const re = new RegExp(`^\\s*${escapeRegex(key)}\\s*=\\s*(\\S+)`);
    for (const line of readFileSync(envFile, 'utf8').split(/\r?\n/)) {
      const m = line.match(re);
      if (m) return m[1].replace(/^['"]|['"]$/g, '');
    }
  }
  return null;
}

export function findFfmpeg() {
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const ffprobe = process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH
    ? process.env.FFMPEG_PATH.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1')
    : 'ffprobe');
  return { ffmpeg, ffprobe };
}

export function probeVideo(filePath) {
  const { ffprobe } = findFfmpeg();
  const r = spawnSync(ffprobe, [
    '-v', 'error', '-show_streams', '-show_format', '-of', 'json', filePath,
  ], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  try {
    const j = JSON.parse(r.stdout);
    const v = (j.streams || []).find((s) => s.codec_type === 'video');
    if (!v) return null;
    const [n, d] = String(v.avg_frame_rate || v.r_frame_rate || '0/1').split('/').map(Number);
    let w = Number(v.width) || 0;
    let h = Number(v.height) || 0;
    const rot = Math.abs(Number(v.tags?.rotate || v.side_data_list?.find((x) => x.rotation != null)?.rotation || 0));
    if (rot === 90 || rot === 270) [w, h] = [h, w];
    return {
      w,
      h,
      fps: d ? n / d : 0,
      dur: Number(j.format?.duration) || Number(v.duration) || 0,
      codec: v.codec_name || '',
      comment: j.format?.tags?.comment || v.tags?.comment || '',
    };
  } catch {
    return null;
  }
}

/**
 * Tính Laplacian variance (độ nét cạnh) trên ảnh grayscale 8-bit kích thước w x h.
 * Dùng nhân 3x3 chuẩn [0,1,0; 1,-4,1; 0,1,0] (bỏ viền 1px).
 */
export function computeLaplacianVariance(buf, w, h, offset = 0) {
  if (w < 4 || h < 4) return 0;
  let sum = 0;
  let sumSq = 0;
  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    const row = offset + y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = row + x;
      const lap = buf[idx - w] + buf[idx + w] + buf[idx - 1] + buf[idx + 1] - 4 * buf[idx];
      sum += lap;
      sumSq += lap * lap;
      count++;
    }
  }
  if (!count) return 0;
  const mean = sum / count;
  return Math.max(0, sumSq / count - mean * mean);
}

/**
 * Tính Mean Absolute Difference (0..255) giữa 2 khung hình grayscale kề nhau để đo chuyển động thật.
 */
export function computeFrameDiff(buf, frameBytes, offsetA, offsetB) {
  let acc = 0;
  for (let i = 0; i < frameBytes; i++) {
    acc += Math.abs(buf[offsetB + i] - buf[offsetA + i]);
  }
  return frameBytes > 0 ? acc / frameBytes : 0;
}

/**
 * Trích mẫu khung hình grayscale bằng ffmpeg và đo Laplacian variance + frame-diff theo thời gian.
 * Hỗ trợ cắt vùng ROI (ví dụ cropCinema: true cho vùng 1044x588 tại y=632 trên khung dọc 1080x1920).
 */
export function sampleVideoMetrics(videoPath, {
  start = 0,
  duration = null,
  step = 0.5,
  sampleW = 348,
  sampleH = 196,
  cropFilter = null,
} = {}) {
  const { ffmpeg } = findFfmpeg();
  const info = probeVideo(videoPath);
  if (!info) throw new Error(`Không đọc được thông tin video: ${videoPath}`);

  const totalDur = duration != null ? Math.min(duration, Math.max(0.1, info.dur - start)) : Math.max(0.1, info.dur - start);
  const fpsVal = (1 / step).toFixed(4);
  const vfParts = [`fps=${fpsVal}`];
  if (cropFilter) vfParts.push(cropFilter);
  vfParts.push(`scale=${sampleW}:${sampleH}:flags=bilinear`, 'format=gray');

  const args = ['-v', 'error'];
  if (start > 0) args.push('-ss', String(start));
  if (duration != null) args.push('-t', String(totalDur));
  args.push('-i', videoPath, '-an', '-vf', vfParts.join(','), '-f', 'rawvideo', '-pix_fmt', 'gray', 'pipe:1');

  const res = spawnSync(ffmpeg, args, { maxBuffer: 256 * 1024 * 1024 });
  if (res.status !== 0 && !res.stdout?.length) {
    throw new Error(`ffmpeg lỗi khi phân tích ${videoPath}: ${String(res.stderr || '').slice(0, 300)}`);
  }
  const raw = res.stdout;
  const frameBytes = sampleW * sampleH;
  const nFrames = Math.floor(raw.length / frameBytes);
  const samples = [];
  for (let i = 0; i < nFrames; i++) {
    const off = i * frameBytes;
    const lap = computeLaplacianVariance(raw, sampleW, sampleH, off);
    const diff = i > 0 ? computeFrameDiff(raw, frameBytes, (i - 1) * frameBytes, off) : null;
    samples.push({
      t: Math.round((start + i * step) * 1000) / 1000,
      lap: Math.round(lap * 10) / 10,
      diff: diff == null ? null : Math.round(diff * 100) / 100,
    });
  }
  return { info, totalDur, samples };
}

/**
 * Phân tích video gốc trong raw-media/ để tự gợi ý mốc `start` sắc nét nhất (cấm cắt cứng start: 1.0).
 */
export function analyzeRawVideo(videoPath, {
  step = 1.0,
  windowDur = 3.0,
  blurThreshold = 55,
  motionThreshold = 1.2,
  cropFilter = null,
} = {}) {
  const { info, samples } = sampleVideoMetrics(videoPath, {
    start: 0,
    step,
    sampleW: 348,
    sampleH: 196,
    cropFilter,
  });
  if (!samples.length) {
    return { info, samples: [], bestStart: 0, bestScore: 0, blurryTimes: [], warning: 'Không trích được khung hình.' };
  }
  const winCount = Math.max(1, Math.round(windowDur / step));
  let bestStart = 0;
  let bestScore = -1;
  let bestWindow = null;

  for (let i = 0; i <= Math.max(0, samples.length - winCount); i++) {
    const slice = samples.slice(i, i + winCount);
    const minLap = Math.min(...slice.map((s) => s.lap));
    const avgLap = slice.reduce((a, s) => a + s.lap, 0) / slice.length;
    const diffs = slice.map((s) => s.diff).filter((d) => d != null);
    const avgDiff = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 2.0;
    // Ưu tiên mạnh cửa sổ không có khung mờ (minLap cao) + có chuyển động thật
    const motionFactor = Math.min(1.3, 0.5 + avgDiff / Math.max(1, motionThreshold * 2));
    const blurPenalty = minLap < blurThreshold ? 0.15 : 1.0;
    const score = (minLap * 0.65 + avgLap * 0.35) * motionFactor * blurPenalty;
    if (score > bestScore) {
      bestScore = score;
      bestStart = slice[0].t;
      bestWindow = {
        start: slice[0].t,
        end: Math.round((slice[0].t + windowDur) * 100) / 100,
        minLap: Math.round(minLap * 10) / 10,
        avgLap: Math.round(avgLap * 10) / 10,
        avgDiff: Math.round(avgDiff * 100) / 100,
      };
    }
  }
  const blurryTimes = samples.filter((s) => s.lap < blurThreshold).map((s) => s.t);
  return {
    info,
    samples,
    bestStart,
    bestScore: Math.round(bestScore * 10) / 10,
    bestWindow,
    blurryTimes,
    blurThreshold,
  };
}

/**
 * Tạo dải contact strip theo thời gian (mỗi 1.5–2s một khung) kèm điểm Laplacian/diff và gợi ý mốc `start`.
 */
export function generateTimeStrip(videoPath, outPath, {
  step = 1.5,
  windowDur = 3.0,
  blurThreshold = 55,
  cols = 5,
  maxFrames = 25,
} = {}) {
  const { ffmpeg } = findFfmpeg();
  const analysis = analyzeRawVideo(videoPath, { step, windowDur, blurThreshold });
  const dir = dirname(outPath);
  mkdirSync(dir, { recursive: true });
  const tmpDir = join(dir, `_strip_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  mkdirSync(tmpDir, { recursive: true });

  const picked = analysis.samples.slice(0, maxFrames);
  const items = [];
  for (let i = 0; i < picked.length; i++) {
    const s = picked[i];
    const jpg = join(tmpDir, `f_${String(i).padStart(3, '0')}.jpg`);
    spawnSync(ffmpeg, [
      '-y', '-v', 'error', '-ss', String(s.t), '-i', videoPath,
      '-frames:v', '1', '-vf', 'scale=360:-2', '-q:v', '4', jpg,
    ]);
    if (existsSync(jpg)) {
      items.push({
        file: jpg,
        t: s.t,
        lap: s.lap,
        diff: s.diff,
        blurry: s.lap < blurThreshold,
        inBest: analysis.bestWindow && s.t >= analysis.bestWindow.start && s.t <= analysis.bestWindow.end,
      });
    }
  }

  const py = `
import json, sys
from PIL import Image, ImageDraw, ImageFont

meta = json.load(open(sys.argv[1], encoding='utf8'))
items = meta['items']
if not items:
    sys.exit(1)
try:
    font = ImageFont.truetype('arial.ttf', 18)
    font_h = ImageFont.truetype('arial.ttf', 22)
except Exception:
    font = ImageFont.load_default()
    font_h = font

cols = meta['cols']
W, H = 360, 204
header_h = 56
rows = (len(items) + cols - 1) // cols
canvas = Image.new('RGB', (cols * W, header_h + rows * (H + 34)), (18, 20, 26))
draw = ImageDraw.Draw(canvas)
draw.rectangle([0, 0, cols * W, header_h], fill=(12, 16, 24))
draw.text((14, 14), meta['title'], fill=(255, 220, 80), font=font_h)

for i, it in enumerate(items):
    x = (i % cols) * W
    y = header_h + (i // cols) * (H + 34)
    bar_col = (180, 42, 42) if it['blurry'] else ((32, 128, 64) if it['inBest'] else (36, 42, 54))
    draw.rectangle([x + 2, y + 2, x + W - 2, y + 30], fill=bar_col)
    diff_s = '-' if it['diff'] is None else f"{it['diff']:.1f}"
    tag = 'BLUR!' if it['blurry'] else ('BEST' if it['inBest'] else 'OK')
    draw.text((x + 8, y + 6), f"{it['t']:.1f}s | lap:{it['lap']:.0f} | d:{diff_s} | {tag}", fill=(255, 255, 255), font=font)
    im = Image.open(it['file']).convert('RGB')
    im.thumbnail((W - 6, H - 4))
    ox = x + (W - im.width) // 2
    oy = y + 32 + (H - im.height) // 2
    canvas.paste(im, (ox, oy))

canvas.save(meta['out'], quality=88)
`;
  const metaPath = join(tmpDir, '_meta.json');
  const pyPath = join(tmpDir, '_build.py');
  const bw = analysis.bestWindow;
  const title = `${basename(videoPath)} (${analysis.info.w}x${analysis.info.h}, ${analysis.info.dur.toFixed(1)}s) | SUGGESTED start=${analysis.bestStart}s (minLap=${bw?.minLap ?? 0}, diff=${bw?.avgDiff ?? 0})`;
  writeFileSync(metaPath, JSON.stringify({ items, cols, out: outPath, title }));
  writeFileSync(pyPath, py);
  const pyBin = process.platform === 'win32' ? 'python' : 'python3';
  const r = spawnSync(pyBin, ['-X', 'utf8', pyPath, metaPath], { encoding: 'utf8' });
  // Dọn file tạm
  for (const it of items) { try { unlinkSync(it.file); } catch {} }
  try { unlinkSync(metaPath); unlinkSync(pyPath); } catch {}
  try { spawnSync(process.platform === 'win32' ? 'cmd' : 'rm', process.platform === 'win32' ? ['/c', 'rmdir', tmpDir] : ['-rf', tmpDir]); } catch {}

  if (r.status !== 0) {
    throw new Error(`Không ghép được strip ảnh (Pillow): ${r.stderr || r.stdout}`);
  }
  return analysis;
}

// Chạy CLI trực tiếp nếu được gọi từ dòng lệnh
const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const argv = process.argv.slice(2);
  const cmd = argv[0];
  const opt = {};
  const pos = [];
  for (let i = 1; i < argv.length; i++) {
    const m = argv[i].match(/^--([^=]+)(?:=(.*))?$/);
    if (m) opt[m[1]] = m[2] ?? true;
    else pos.push(argv[i]);
  }
  if (cmd !== 'inspect' || !pos[0]) {
    console.log('Dùng: node documentary/tools/video-pool-utils.mjs inspect <video.mp4> [--step=1.5] [--dur=3.0] [--blur=55] [--strip=out.jpg]');
    process.exit(cmd ? 1 : 0);
  }
  const file = resolve(pos[0]);
  if (!existsSync(file)) { console.error(`✖ Không thấy file: ${pos[0]}`); process.exit(1); }
  const step = Number(opt.step || 1.5);
  const windowDur = Number(opt.dur || 3.0);
  const blurThreshold = Number(opt.blur || 55);
  const res = opt.strip
    ? generateTimeStrip(file, resolve(String(opt.strip)), { step, windowDur, blurThreshold })
    : analyzeRawVideo(file, { step, windowDur, blurThreshold });

  console.log(`Video: ${basename(file)} (${res.info.w}x${res.info.h}, ${res.info.dur.toFixed(2)}s, ${res.info.fps.toFixed(1)}fps)`);
  for (const s of res.samples) {
    const flag = s.lap < blurThreshold ? '  <-- OUT-FOCUS!' : '';
    console.log(`  t=${String(s.t.toFixed(1)).padStart(5)}s | lap=${String(s.lap.toFixed(1)).padStart(7)} | diff=${String(s.diff == null ? '-' : s.diff.toFixed(2)).padStart(5)}${flag}`);
  }
  console.log(`✔ Gợi ý mốc start sắc nét nhất (cửa sổ ${windowDur}s): start=${res.bestStart}s (minLap=${res.bestWindow?.minLap}, avgDiff=${res.bestWindow?.avgDiff})`);
  if (res.blurryTimes.length) console.log(`! Các mốc bị mờ (<${blurThreshold}): ${res.blurryTimes.map((t) => `${t}s`).join(', ')}`);
  if (opt.strip) console.log(`✔ Đã lưu strip: ${opt.strip}`);
}
