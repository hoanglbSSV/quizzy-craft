// Phân tích đa stem (music + vocals) -> signals.json @ 60Hz cho Abstract MV (thuần Node + ffmpeg, không cần Python/numpy).
// Dùng: node labs/mv-abstract/tools/analyze-stems.mjs [--slug=violent-storm]
import { spawnSync } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadManifest } from './common.mjs';

const opt = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}
const slug = String(opt.slug || 'violent-storm');
const man = loadManifest(slug);
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';

const SR = 22050;
const RATE = 60;
const NFFT = 2048;

function probeDuration(relPath) {
  const p = join(ROOT, relPath);
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe lỗi (${relPath}): ${r.stderr}`);
  return parseFloat(r.stdout.trim());
}

function decodeMono(relPath) {
  const p = join(ROOT, relPath);
  if (!existsSync(p)) throw new Error(`Thiếu file âm thanh: ${p}`);
  const r = spawnSync(ffmpeg, ['-v', 'error', '-i', p, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], {
    maxBuffer: 1024 * 1024 * 128,
  });
  if (r.status !== 0) throw new Error(`ffmpeg decode lỗi (${relPath}): ${r.stderr?.toString()}`);
  const buf = r.stdout;
  return new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
}

// Radix-2 Cooley-Tukey FFT in-place (N = 2048)
const REV = new Uint32Array(NFFT);
const COS = new Float32Array(NFFT / 2);
const SIN = new Float32Array(NFFT / 2);
const HANN = new Float32Array(NFFT);
{
  const bits = Math.round(Math.log2(NFFT));
  for (let i = 0; i < NFFT; i++) {
    let r = 0, x = i;
    for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; }
    REV[i] = r;
    HANN[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (NFFT - 1)));
  }
  for (let i = 0; i < NFFT / 2; i++) {
    const ang = (-2 * Math.PI * i) / NFFT;
    COS[i] = Math.cos(ang);
    SIN[i] = Math.sin(ang);
  }
}

function fftMag(samples, center, re, im, mag) {
  const start = center - (NFFT >> 1);
  const len = samples.length;
  for (let i = 0; i < NFFT; i++) {
    const idx = start + i;
    const v = idx >= 0 && idx < len ? samples[idx] : 0;
    const j = REV[i];
    re[j] = v * HANN[i];
    im[j] = 0;
  }
  for (let size = 2; size <= NFFT; size <<= 1) {
    const half = size >> 1;
    const step = NFFT / size;
    for (let i = 0; i < NFFT; i += size) {
      for (let j = 0; j < half; j++) {
        const k = j * step;
        const wr = COS[k], wi = SIN[k];
        const a = i + j, b = a + half;
        const tr = wr * re[b] - wi * im[b];
        const ti = wr * im[b] + wi * re[b];
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
  const bins = NFFT >> 1;
  for (let i = 0; i <= bins; i++) {
    mag[i] = Math.hypot(re[i], im[i]) / NFFT;
  }
}

function bandEnergy(mag, hzLo, hzHi) {
  const b0 = Math.max(1, Math.floor((hzLo * NFFT) / SR));
  const b1 = Math.min(NFFT >> 1, Math.ceil((hzHi * NFFT) / SR));
  let sum = 0;
  for (let i = b0; i <= b1; i++) sum += mag[i] * mag[i];
  return Math.sqrt(sum / Math.max(1, b1 - b0 + 1));
}

function percentileNorm(arr, pct = 0.985) {
  const copy = Float32Array.from(arr);
  copy.sort();
  const ref = copy[Math.min(copy.length - 1, Math.floor(copy.length * pct))] || 1e-6;
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = Math.min(1, Math.max(0, arr[i] / ref));
  return out;
}

function quantize(arr) {
  const out = new Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = Math.round(Math.min(1, Math.max(0, arr[i])) * 1000);
  return out;
}

function estimateTempoAndBeats(onset, rate) {
  const n = onset.length;
  // Normalize onset
  let mean = 0;
  for (let i = 0; i < n; i++) mean += onset[i];
  mean /= n;
  let std = 0;
  for (let i = 0; i < n; i++) std += (onset[i] - mean) ** 2;
  std = Math.sqrt(std / n) + 1e-6;
  const z = new Float32Array(n);
  for (let i = 0; i < n; i++) z[i] = Math.max(0, (onset[i] - mean) / std);

  // Autocorrelation for BPM in [75, 175]
  const lagMin = Math.floor((60 * rate) / 175);
  const lagMax = Math.ceil((60 * rate) / 75);
  let bestLag = Math.round((60 * rate) / 120);
  let bestScore = -1;
  for (let lag = lagMin; lag <= lagMax; lag++) {
    let s = 0;
    for (let i = 0; i < n - lag; i++) s += z[i] * z[i + lag];
    const bpm = (60 * rate) / lag;
    const prior = Math.exp(-0.5 * (Math.log2(bpm / 128) / 0.55) ** 2);
    const sc = (s / (n - lag)) * prior;
    if (sc > bestScore) { bestScore = sc; bestLag = lag; }
  }
  const bpm = Number(((60 * rate) / bestLag).toFixed(2));
  const period = (60 * rate) / bpm;

  // Ellis DP beat tracker
  const score = new Float32Array(n);
  const prev = new Int32Array(n).fill(-1);
  const lo = Math.round(period * 0.55), hi = Math.round(period * 1.65);
  const tightness = 80;
  for (let i = 0; i < n; i++) {
    let best = 0, bj = -1;
    const a = Math.max(0, i - hi), b = i - lo;
    for (let j = a; j <= b; j++) {
      const pen = -tightness * Math.log((i - j) / period) ** 2;
      const cand = score[j] + pen;
      if (cand > best) { best = cand; bj = j; }
    }
    score[i] = z[i] + best;
    prev[i] = bj;
  }
  // Backtrack from best point in last 10%
  let endIdx = n - 1, maxSc = -1;
  for (let i = Math.floor(n * 0.9); i < n; i++) {
    if (score[i] > maxSc) { maxSc = score[i]; endIdx = i; }
  }
  const beats = [];
  for (let i = endIdx; i >= 0; i = prev[i]) beats.push(Number((i / rate).toFixed(3)));
  beats.reverse();
  return { bpm, beats };
}

function detectDrops(onset, sub, bass, energy, rate) {
  const n = onset.length;
  const drops = [];
  // Khoảng cách tối thiểu 1.5s để bắt đủ mọi cú đập lớn trong cao trào (0:45+, 1:44+, 2:42+)
  const minGap = Math.round(1.5 * rate);
  let last = -minGap;
  for (let i = 10; i < n - 10; i++) {
    let prevE = 0, nextE = 0;
    for (let k = 1; k <= 24; k++) {
      prevE += energy[Math.max(0, i - k)];
      nextE += energy[Math.min(n - 1, i + k)];
    }
    prevE /= 24; nextE /= 24;
    const jump = Math.max(0, nextE - prevE);
    // Phát hiện cả cú chuyển yên->mạnh LẪN cú trống/sub lớn giữa cao trào đang rền vang
    const sustainedHit = onset[i] * 0.58 + sub[i] * 0.28 + bass[i] * 0.14;
    const impact = Math.min(1, sustainedHit + jump * 1.15);
    const localPeak = onset[i] >= onset[i - 1] && onset[i] >= onset[i + 1] && onset[i] >= onset[i - 2];
    if (localPeak && impact > 0.54 && (sub[i] > 0.22 || jump > 0.15) && i - last >= minGap) {
      drops.push({ t: Number((i / rate).toFixed(3)), strength: Number(impact.toFixed(3)) });
      last = i;
    }
  }
  return drops;
}

console.log(`▶ Phân tích đa stem cho "${slug}"...`);
const duration = probeDuration(man.audio.master);
const frames = Math.ceil(duration * RATE);

const musicPcm = decodeMono(man.audio.music || man.audio.master);
const vocalPcm = man.audio.vocals && existsSync(join(ROOT, man.audio.vocals)) ? decodeMono(man.audio.vocals) : null;
console.log(`  duration=${duration.toFixed(3)}s, frames@${RATE}Hz=${frames}, vocals=${vocalPcm ? 'stem riêng' : 'không có'}`);

const re = new Float32Array(NFFT), im = new Float32Array(NFFT), mag = new Float32Array((NFFT >> 1) + 1);
const prevMag = new Float32Array((NFFT >> 1) + 1);

const rawSub = new Float32Array(frames);
const rawBass = new Float32Array(frames);
const rawMid = new Float32Array(frames);
const rawHigh = new Float32Array(frames);
const rawEnergy = new Float32Array(frames);
const rawOnset = new Float32Array(frames);

const rawVox = new Float32Array(frames);
const rawVoxHigh = new Float32Array(frames);
const rawVoxCent = new Float32Array(frames);

for (let f = 0; f < frames; f++) {
  const center = Math.round(((f + 0.5) / RATE) * SR);
  fftMag(musicPcm, center, re, im, mag);
  rawSub[f] = bandEnergy(mag, 28, 90);
  rawBass[f] = bandEnergy(mag, 90, 240);
  rawMid[f] = bandEnergy(mag, 240, 2000);
  rawHigh[f] = bandEnergy(mag, 2000, 9000);
  rawEnergy[f] = bandEnergy(mag, 28, 9000);

  let flux = 0;
  for (let b = 2; b < 320; b++) {
    const d = Math.log1p(mag[b] * 400) - Math.log1p(prevMag[b] * 400);
    if (d > 0) flux += d;
    prevMag[b] = mag[b];
  }
  rawOnset[f] = flux;

  if (vocalPcm) {
    fftMag(vocalPcm, center, re, im, mag);
    const vFull = bandEnergy(mag, 120, 4500);
    const vHi = bandEnergy(mag, 1400, 5500);
    rawVox[f] = vFull;
    rawVoxHigh[f] = vHi;

    let wSum = 0, fSum = 0;
    const b0 = Math.floor((140 * NFFT) / SR);
    const b1 = Math.ceil((3800 * NFFT) / SR);
    for (let b = b0; b <= b1; b++) {
      const p = mag[b] * mag[b];
      wSum += p;
      fSum += p * ((b * SR) / NFFT);
    }
    const cent = wSum > 1e-10 ? fSum / wSum : 500;
    rawVoxCent[f] = Math.min(1, Math.max(0, (cent - 350) / 2200));
  }
}

const sub = percentileNorm(rawSub, 0.985);
const bass = percentileNorm(rawBass, 0.985);
const mid = percentileNorm(rawMid, 0.985);
const high = percentileNorm(rawHigh, 0.985);
const energy = percentileNorm(rawEnergy, 0.985);
const onset = percentileNorm(rawOnset, 0.99);
const vox = vocalPcm ? percentileNorm(rawVox, 0.98) : new Float32Array(frames);
const voxHigh = vocalPcm ? percentileNorm(rawVoxHigh, 0.98) : new Float32Array(frames);

// Kênh kick chuyên biệt (biến thiên dương của dải sub+bass kết hợp onset) -> bắt chuẩn từng cú trống trong drop
const rawKick = new Float32Array(frames);
for (let f = 1; f < frames; f++) {
  const lowNow = sub[f] * 0.65 + bass[f] * 0.35;
  const lowPrev = sub[f - 1] * 0.65 + bass[f - 1] * 0.35;
  const diff = Math.max(0, lowNow - lowPrev);
  rawKick[f] = Math.min(1, diff * 3.8 + onset[f] * lowNow * 1.15);
}
const kick = percentileNorm(rawKick, 0.985);

const { bpm, beats } = estimateTempoAndBeats(onset, RATE);
const drops = detectDrops(onset, sub, bass, energy, RATE);

const out = {
  schemaVersion: 2,
  slug,
  duration: Number(duration.toFixed(4)),
  rate: RATE,
  frames,
  bpm,
  hasVocalStem: Boolean(vocalPcm),
  beats,
  drops,
  scale: 1000,
  sub: quantize(sub),
  bass: quantize(bass),
  mid: quantize(mid),
  high: quantize(high),
  energy: quantize(energy),
  onset: quantize(onset),
  kick: quantize(kick),
  vox: quantize(vox),
  voxHigh: quantize(voxHigh),
  voxCent: quantize(rawVoxCent),
};

const outPath = join(ROOT, man.dataDir, 'signals.json');
writeFileSync(outPath, JSON.stringify(out));
console.log(`✔ Đã lưu ${outPath}`);
console.log(`  BPM ước lượng: ${bpm} | ${beats.length} phách | ${drops.length} cú drop mạnh`);
console.log(`  Top drops (s): ${drops.slice(0, 12).map((d) => `${d.t}s(${d.strength})`).join(', ')}`);
