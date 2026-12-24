// Dựng nền nhạc Dark Tension + Foley SFX đồng bộ tuyệt đối theo mốc EDL & Whisper cho Grenzgang Doku.
//   node scripts/grenzgang-doku/tools/build-audio-bed.mjs <slug>
// - Đọc timeline đã căn từ out/grenzgang-doku/<slug>/<slug>.timeline.json (do build-short.mjs xuất).
// - Xuất 2 file PCM 48kHz stereo sạch 100% Content ID:
//     audio/grenzgang-doku/<slug>/music_bed.wav   (Dark Tension Drone + Heartbeat Pulse + Tense Strings + Hard Mute 0.4s)
//     audio/grenzgang-doku/<slug>/foley_sfx.wav   (Sub Drop + High-Altitude Wind + Wood Creak/Crack + Wind Gust + Heartbeat Double + Reveal Hit + Knife Scrape)
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const slug = process.argv[2];
if (!slug) {
  console.error('Dùng: node scripts/grenzgang-doku/tools/build-audio-bed.mjs <slug>');
  process.exit(1);
}

const tlPath = `out/grenzgang-doku/${slug}/${slug}.timeline.json`;
if (!existsSync(tlPath)) {
  console.error(`✖ Chưa có ${tlPath} — chạy build-short.mjs trước.`);
  process.exit(1);
}
const TL = JSON.parse(readFileSync(tlPath, 'utf8'));
const outDir = `audio/grenzgang-doku/${slug}`;
mkdirSync(outDir, { recursive: true });

const SR = 48000;
const TOTAL = TL.total;
const N = Math.ceil(TOTAL * SR);

// PRNG xác định (Mulberry32) để âm thanh luôn nhất quán 100%
let seed = 0x51a7b3c9;
function rand() {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
}

const clamp = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));
const dbToGain = (db) => Math.pow(10, db / 20);

function writeStereoWav(filePath, L, R) {
  const numSamples = L.length;
  const dataBytes = numSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);
  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    // Soft clip tanh nhẹ bảo vệ đỉnh
    const sl = Math.tanh(L[i]) * 32760;
    const sr = Math.tanh(R[i]) * 32760;
    buf.writeInt16LE(Math.round(clamp(sl, -32767, 32767)), off);
    buf.writeInt16LE(Math.round(clamp(sr, -32767, 32767)), off + 2);
    off += 4;
  }
  writeFileSync(filePath, buf);
}

// Đọc WAV PCM 16-bit (mono/stereo) đơn giản nếu muốn pha thêm từ assets/sfx/
function readWavMono(filePath) {
  if (!existsSync(filePath)) return null;
  const b = readFileSync(filePath);
  const channels = b.readUInt16LE(22);
  const sampleRate = b.readUInt32LE(24);
  const bits = b.readUInt16LE(34);
  if (bits !== 16) return null;
  let pos = 12;
  while (pos < b.length - 8) {
    const id = b.toString('ascii', pos, pos + 4);
    const sz = b.readUInt32LE(pos + 4);
    if (id === 'data') {
      const frames = Math.floor(sz / (channels * 2));
      const out = new Float32Array(frames);
      let p = pos + 8;
      for (let i = 0; i < frames; i++) {
        let sum = 0;
        for (let c = 0; c < channels; c++) { sum += b.readInt16LE(p) / 32768; p += 2; }
        out[i] = sum / channels;
      }
      // Resample tuyến tính nếu sampleRate khác 48kHz
      if (sampleRate === SR) return out;
      const ratio = sampleRate / SR;
      const res = new Float32Array(Math.floor(frames / ratio));
      for (let i = 0; i < res.length; i++) {
        const idx = i * ratio;
        const i0 = Math.floor(idx);
        const frac = idx - i0;
        res[i] = (out[i0] || 0) * (1 - frac) + (out[i0 + 1] || 0) * frac;
      }
      return res;
    }
    pos += 8 + sz + (sz % 2);
  }
  return null;
}

// Biquad bandpass / lowpass đơn giản (xử lý buffer 1 chiều)
function biquadFilter(input, type, freq, Q = 1.0) {
  const out = new Float32Array(input.length);
  const w0 = (2 * Math.PI * freq) / SR;
  const cos = Math.cos(w0), sin = Math.sin(w0);
  const alpha = sin / (2 * Q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lowpass') {
    b0 = (1 - cos) / 2; b1 = 1 - cos; b2 = (1 - cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cos) / 2; b1 = -(1 + cos); b2 = (1 + cos) / 2;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  } else { // bandpass
    b0 = alpha; b1 = 0; b2 = -alpha;
    a0 = 1 + alpha; a1 = -2 * cos; a2 = 1 - alpha;
  }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < input.length; i++) {
    const x0 = input[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    out[i] = y0;
    x2 = x1; x1 = x0; y2 = y1; y1 = y0;
  }
  return out;
}

function addStereo(L, R, atSec, mono, gainL, gainR = gainL) {
  const start = Math.round(atSec * SR);
  for (let i = 0; i < mono.length; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= N) continue;
    L[idx] += mono[i] * gainL;
    R[idx] += mono[i] * gainR;
  }
}

function makeNoise(sec) {
  const len = Math.round(sec * SR);
  const arr = new Float32Array(len);
  for (let i = 0; i < len; i++) arr[i] = rand();
  return arr;
}

// ============================================================================
// NHÁNH "curated-raw": RAW AUDIO SẠCH TỪNG CẢNH + NỀN GIÓ THẬT + EQ HISS + LOOP MƯỢT (0% VN, 0% SFX GIẢ)
// ============================================================================
if (TL.soundProfile === 'curated-raw') {
  const cfg = TL.curatedAudioConfig || {};
  const musL = new Float32Array(N);
  const musR = new Float32Array(N);

  const v01 = TL.voices[0];
  const introEnd = v01?.start ?? (TL.voiceIntroOffset ?? 0.55);
  const sbStart = TL.silenceBreak?.start ?? 18.0;
  const sbEnd = TL.silenceBreak?.end ?? 19.85;
  const tailMute = cfg.tailMusicMuteSeconds ?? 0.65;
  const tailStart = Math.max(sbEnd + 0.5, TOTAL - tailMute);

  // 1. Dark Tension Drone nhẹ (tắt ở mở đầu, tắt hẳn ở Khoảng lặng vàng #2, tắt hẳn tailMute cuối để nối loop s12→s01)
  let p1 = 0, p2 = 0, p3 = 0, p4 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let gate = 1.0;
    if (t < introEnd) gate = 0.0;
    else if (t < introEnd + 0.22) gate = (t - introEnd) / 0.22;
    else if (t >= sbStart - 0.06 && t <= sbEnd + 0.20) {
      if (t < sbStart) gate = (sbStart - t) / 0.06;
      else if (t <= sbEnd) gate = 0.0;
      else gate = (t - sbEnd) / 0.20;
    }
    if (t >= tailStart - 0.14) {
      if (t >= tailStart) gate = 0.0;
      else gate *= (tailStart - t) / 0.14;
    }
    const lfo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.17 * t);
    p1 += (2 * Math.PI * 36.71) / SR;
    p2 += (2 * Math.PI * 73.42) / SR;
    p3 += (2 * Math.PI * 110.0) / SR;
    p4 += (2 * Math.PI * 73.76) / SR;
    const sub = Math.sin(p1) * 0.38;
    const bodyL = (Math.sin(p2) * 0.28 + Math.sin(p3) * 0.14) * lfo;
    const bodyR = (Math.sin(p4) * 0.28 + Math.sin(p3 + 0.5) * 0.14) * lfo;
    musL[i] = (sub + bodyL) * gate;
    musR[i] = (sub + bodyR) * gate;
  }
  let mMax = 0.001;
  for (let i = 0; i < N; i++) mMax = Math.max(mMax, Math.abs(musL[i]), Math.abs(musR[i]));
  const mScale = 0.70 / mMax;
  for (let i = 0; i < N; i++) { musL[i] *= mScale; musR[i] *= mScale; }
  writeStereoWav(join(outDir, 'music_bed.wav'), musL, musR);
  console.log(`✔ ${join(outDir, 'music_bed.wav')} [curated-raw] (${TOTAL.toFixed(2)}s · mute #1 0–${introEnd.toFixed(2)}s · mute #2 ${sbStart.toFixed(2)}–${sbEnd.toFixed(2)}s · loop mute ${tailStart.toFixed(2)}–${TOTAL.toFixed(2)}s)`);

  const rawBedPath = join(outDir, 'raw_audio_bed.wav');
  const foleyOld = join(outDir, 'foley_sfx.wav');
  if (existsSync(foleyOld)) unlinkSync(foleyOld);

  function readWavStereoCur(filePath) {
    if (!filePath || !existsSync(filePath)) return null;
    const b = readFileSync(filePath);
    const ch = b.readUInt16LE(22);
    let pos = 12;
    while (pos < b.length - 8) {
      const id = b.toString('ascii', pos, pos + 4);
      const sz = b.readUInt32LE(pos + 4);
      if (id === 'data') {
        const frames = Math.floor(sz / (ch * 2));
        const L = new Float32Array(frames);
        const R = new Float32Array(frames);
        let p = pos + 8;
        for (let i = 0; i < frames; i++) {
          const v0 = b.readInt16LE(p) / 32768;
          const v1 = ch >= 2 ? b.readInt16LE(p + 2) / 32768 : v0;
          L[i] = v0; R[i] = v1;
          p += ch * 2;
        }
        return { L, R };
      }
      pos += 8 + sz + (sz % 2);
    }
    return null;
  }

  // Lớp nền gió rừng thật (lấy từ shot sạch ambientShotId, tile mượt xuyên suốt để không bị lỗ câm khi mute thoại VN)
  const rawL = new Float32Array(N);
  const rawR = new Float32Array(N);
  const ambShot = cfg.ambientShotId || 's06b';
  const ambWav = readWavStereoCur(join(outDir, `raw_${ambShot}.wav`));
  if (ambWav && ambWav.L.length > 4000) {
    // Lọc hiss + giữ thân ấm cho lớp gió nền
    const aL = biquadFilter(biquadFilter(ambWav.L, 'highpass', 85, 0.707), 'lowpass', 3600, 0.707);
    const aR = biquadFilter(biquadFilter(ambWav.R, 'highpass', 85, 0.707), 'lowpass', 3600, 0.707);
    let sq = 0;
    for (let i = 0; i < aL.length; i++) sq += aL[i] * aL[i] + aR[i] * aR[i];
    const rms = Math.sqrt(sq / (2 * aL.length)) || 1;
    const gAmb = (0.14 / rms) * dbToGain(cfg.ambientDb ?? -21);
    const xf = Math.min(Math.round(0.25 * SR), Math.floor(aL.length / 4));
    const step = aL.length - xf;
    let pos = 0;
    while (pos < N) {
      for (let k = 0; k < aL.length && pos + k < N; k++) {
        let w = 1.0;
        if (pos > 0 && k < xf) w = k / xf;
        else if (k >= step) w = (aL.length - k) / xf;
        rawL[pos + k] += aL[k] * w * gAmb;
        rawR[pos + k] += aR[k] * w * gAmb;
      }
      pos += step;
    }
  }

  // Phủ từng đoạn raw audio sạch theo cửa sổ shotRawWindows (chặn 100% thoại VN + lọc EQ hiss HP 85Hz / LP 4.6kHz)
  const windows = cfg.shotRawWindows || {};
  const rampSamples = Math.round(0.06 * SR);
  for (const s of TL.shots) {
    const win = windows[s.id];
    if (!win) continue;
    const wav = readWavStereoCur(join(outDir, `raw_${s.id}.wav`));
    if (!wav) continue;
    const fL = biquadFilter(biquadFilter(wav.L, 'highpass', 85, 0.707), 'lowpass', 4600, 0.707);
    const fR = biquadFilter(biquadFilter(wav.R, 'highpass', 85, 0.707), 'lowpass', 4600, 0.707);

    // Chuẩn hóa đỉnh từng đoạn sạch trước khi áp gain mục tiêu win.db
    const kFrom = Math.max(0, Math.round((win.start ?? 0) * SR));
    const kTo = Math.min(fL.length, Math.round(Math.min(s.duration, win.end ?? s.duration) * SR));
    if (kTo <= kFrom + 200) continue;
    let pk = 0.001;
    for (let k = kFrom; k < kTo; k++) pk = Math.max(pk, Math.abs(fL[k]), Math.abs(fR[k]));
    const norm = 0.78 / pk;
    const baseGain = dbToGain(win.db ?? -14);
    const iShotStart = Math.round(s.start * SR);

    for (let k = kFrom; k < kTo; k++) {
      const idx = iShotStart + k;
      if (idx < 0 || idx >= N) continue;
      let env = 1.0;
      if (k - kFrom < rampSamples) env = (k - kFrom) / rampSamples;
      else if (kTo - k < rampSamples) env = (kTo - k) / rampSamples;
      // Riêng s01: khi voice v01 bắt đầu ở introEnd, hạ mượt tiếng raw xuống -12dB để không đè lên giọng Đức
      let duck = 1.0;
      if (s.id === 's01') {
        const t = idx / SR;
        if (t > introEnd && t < introEnd + 0.18) {
          const u = (t - introEnd) / 0.18;
          duck = 1.0 * (1 - u) + dbToGain(-9) * u;
        } else if (t >= introEnd + 0.18) {
          duck = dbToGain(-9);
        }
      }
      rawL[idx] += fL[k] * norm * baseGain * env * duck;
      rawR[idx] += fR[k] * norm * baseGain * env * duck;
    }
  }

  let rMax = 0.001;
  for (let i = 0; i < N; i++) rMax = Math.max(rMax, Math.abs(rawL[i]), Math.abs(rawR[i]));
  const rScale = rMax > 0.88 ? 0.88 / rMax : 1.0;
  for (let i = 0; i < N; i++) { rawL[i] *= rScale; rawR[i] *= rScale; }
  writeStereoWav(rawBedPath, rawL, rawR);
  console.log(`✔ ${rawBedPath} [curated-raw] (${TOTAL.toFixed(2)}s · EQ HP 85Hz / LP 4.6kHz · 0% thoại VN · 0% SFX giả)`);
  process.exit(0);
}

// ============================================================================
// NHÁNH "clean-ambient": 0% GIỌNG VIỆT GỐC, 0% SFX GIẢ — CHỈ DÙNG DARK DRONE + GIÓ/ONG THẬT TỪ CLIP GỐC
// ============================================================================
if (TL.soundProfile === 'clean-ambient') {
  const musL = new Float32Array(N);
  const musR = new Float32Array(N);

  const v01 = TL.voices[0];
  const introEnd = v01?.start ?? (TL.voiceIntroOffset ?? 1.2);
  const sbStart = TL.silenceBreak?.start ?? 11.5;
  const sbEnd = TL.silenceBreak?.end ?? 13.5;
  const fadeOutDur = TL.ambientConfig?.fadeOutDuration ?? 0.50;
  const fadeOutMargin = TL.ambientConfig?.fadeOutMargin ?? 0.05;
  const fadeEnd = Math.max(sbEnd + 0.5, TOTAL - fadeOutMargin);
  const fadeStart = Math.max(sbEnd + 0.2, fadeEnd - fadeOutDur);
  const smoothFadeOut = (t) => {
    if (t < fadeStart) return 1.0;
    if (t >= fadeEnd) return 0.0;
    const u = (t - fadeStart) / Math.max(0.01, fadeEnd - fadeStart);
    return 0.5 * (1.0 + Math.cos(Math.PI * u));
  };

  // 1. Dark Drone / Minimal Tension: tắt hẳn ở 2 khoảng lặng vàng và fade-out cosine mượt 0.50s cuối về hẳn 0
  let p1 = 0, p2 = 0, p3 = 0, p4 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let gate = 1.0;
    if (t < introEnd) gate = 0.0;
    else if (t < introEnd + 0.22) gate = (t - introEnd) / 0.22;
    else if (t >= sbStart - 0.05 && t <= sbEnd + 0.20) {
      if (t < sbStart) gate = (sbStart - t) / 0.05;
      else if (t <= sbEnd) gate = 0.0;
      else gate = (t - sbEnd) / 0.20;
    }
    gate *= smoothFadeOut(t);
    const lfo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.17 * t);
    p1 += (2 * Math.PI * 36.71) / SR;
    p2 += (2 * Math.PI * 73.42) / SR;
    p3 += (2 * Math.PI * 110.0) / SR;
    p4 += (2 * Math.PI * 73.76) / SR;
    const sub = Math.sin(p1) * 0.38;
    const bodyL = (Math.sin(p2) * 0.28 + Math.sin(p3) * 0.14) * lfo;
    const bodyR = (Math.sin(p4) * 0.28 + Math.sin(p3 + 0.5) * 0.14) * lfo;
    musL[i] = (sub + bodyL) * gate;
    musR[i] = (sub + bodyR) * gate;
  }
  let mMax = 0.001;
  for (let i = 0; i < N; i++) mMax = Math.max(mMax, Math.abs(musL[i]), Math.abs(musR[i]));
  const mScale = 0.70 / mMax;
  for (let i = 0; i < N; i++) { musL[i] *= mScale; musR[i] *= mScale; }
  writeStereoWav(join(outDir, 'music_bed.wav'), musL, musR);
  console.log(`✔ ${join(outDir, 'music_bed.wav')} [clean-ambient] (${TOTAL.toFixed(2)}s · mute #1 0.00–${introEnd.toFixed(2)}s · mute #2 ${sbStart.toFixed(2)}–${sbEnd.toFixed(2)}s · fade ${fadeStart.toFixed(2)}–${fadeEnd.toFixed(2)}s)`);

  // 2. Ghép âm thanh gió rừng & ong vo ve 100% thật (đã kiểm chứng sạch lời VN) từ cùng clip nguồn
  const rawBedPath = join(outDir, 'raw_audio_bed.wav');
  const foleyOld = join(outDir, 'foley_sfx.wav');
  if (existsSync(foleyOld)) unlinkSync(foleyOld);

  function readWavStereoClean(filePath) {
    if (!filePath || !existsSync(filePath)) return null;
    const b = readFileSync(filePath);
    const ch = b.readUInt16LE(22);
    let pos = 12;
    while (pos < b.length - 8) {
      const id = b.toString('ascii', pos, pos + 4);
      const sz = b.readUInt32LE(pos + 4);
      if (id === 'data') {
        const frames = Math.floor(sz / (ch * 2));
        const L = new Float32Array(frames);
        const R = new Float32Array(frames);
        let p = pos + 8;
        for (let i = 0; i < frames; i++) {
          const v0 = b.readInt16LE(p) / 32768;
          const v1 = ch >= 2 ? b.readInt16LE(p + 2) / 32768 : v0;
          L[i] = v0; R[i] = v1;
          p += ch * 2;
        }
        return { L, R };
      }
      pos += 8 + sz + (sz % 2);
    }
    return null;
  }

  // Loop crossfade mượt một đoạn ambient sạch đủ độ dài N
  function tileAmbient(wav, targetLen) {
    const outL = new Float32Array(targetLen);
    const outR = new Float32Array(targetLen);
    if (!wav || wav.L.length < 2000) return { L: outL, R: outR };
    const xf = Math.min(Math.round(0.25 * SR), Math.floor(wav.L.length / 4));
    const step = wav.L.length - xf;
    let pos = 0;
    while (pos < targetLen) {
      for (let k = 0; k < wav.L.length && pos + k < targetLen; k++) {
        let w = 1.0;
        if (pos > 0 && k < xf) w = k / xf;
        else if (k >= step) w = (wav.L.length - k) / xf;
        outL[pos + k] += wav.L[k] * w;
        outR[pos + k] += wav.R[k] * w;
      }
      pos += step;
    }
    // Chuẩn hóa RMS đều giữa các lớp ambient
    let sumSq = 0;
    for (let i = 0; i < targetLen; i++) sumSq += outL[i] * outL[i] + outR[i] * outR[i];
    const rms = Math.sqrt(sumSq / (2 * targetLen)) || 1;
    const sc = 0.16 / rms;
    for (let i = 0; i < targetLen; i++) { outL[i] *= sc; outR[i] *= sc; }
    return { L: outL, R: outR };
  }

  const ac = TL.ambientConfig || {};
  const introWav = readWavStereoClean(ac.introClip);
  const bg1Wav = readWavStereoClean(ac.bg1Clip || ac.introClip);
  const silenceWav = readWavStereoClean(ac.silenceClip);
  const bg2Wav = readWavStereoClean(ac.bg2Clip || ac.silenceClip);

  const layerIntro = tileAmbient(introWav, N);
  const layerBg1 = tileAmbient(bg1Wav, N);
  const layerSil = tileAmbient(silenceWav, N);
  const layerBg2 = tileAmbient(bg2Wav, N);

  const rawL = new Float32Array(N);
  const rawR = new Float32Array(N);

  const gBg1 = dbToGain(ac.bg1Db ?? -12);     // với rawAudioDb=-2 => ~ -14 dB dưới voice
  const gBg2 = dbToGain(ac.bg2Db ?? -10);     // đoạn ong bay gần tổ dưới v02 rõ hơn một chút
  const gIntro = dbToGain(ac.introDb ?? 0);   // Khoảng lặng vàng #1: 0 dB thật
  const gSil = dbToGain(ac.silenceDb ?? 0);   // Khoảng lặng vàng #2: 0 dB ong vo ve thật

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let sL = 0, sR = 0;
    if (t < introEnd) {
      sL = layerIntro.L[i] * gIntro;
      sR = layerIntro.R[i] * gIntro;
    } else if (t < introEnd + 0.16) {
      const u = (t - introEnd) / 0.16;
      sL = layerIntro.L[i] * gIntro * (1 - u) + layerBg1.L[i] * gBg1 * u;
      sR = layerIntro.R[i] * gIntro * (1 - u) + layerBg1.R[i] * gBg1 * u;
    } else if (t < sbStart - 0.14) {
      sL = layerBg1.L[i] * gBg1;
      sR = layerBg1.R[i] * gBg1;
    } else if (t < sbStart) {
      const u = (t - (sbStart - 0.14)) / 0.14;
      sL = layerBg1.L[i] * gBg1 * (1 - u) + layerSil.L[i] * gSil * u;
      sR = layerBg1.R[i] * gBg1 * (1 - u) + layerSil.R[i] * gSil * u;
    } else if (t <= sbEnd) {
      sL = layerSil.L[i] * gSil;
      sR = layerSil.R[i] * gSil;
    } else if (t < sbEnd + 0.18) {
      const u = (t - sbEnd) / 0.18;
      sL = layerSil.L[i] * gSil * (1 - u) + layerBg2.L[i] * gBg2 * u;
      sR = layerSil.R[i] * gSil * (1 - u) + layerBg2.R[i] * gBg2 * u;
    } else {
      sL = layerBg2.L[i] * gBg2;
      sR = layerBg2.R[i] * gBg2;
    }
    const fo = smoothFadeOut(t);
    rawL[i] = sL * fo;
    rawR[i] = sR * fo;
  }

  // Giới hạn đỉnh sạch, tránh clip
  let rMax = 0.001;
  for (let i = 0; i < N; i++) rMax = Math.max(rMax, Math.abs(rawL[i]), Math.abs(rawR[i]));
  const rScale = rMax > 0.88 ? 0.88 / rMax : 1.0;
  for (let i = 0; i < N; i++) { rawL[i] *= rScale; rawR[i] *= rScale; }

  writeStereoWav(rawBedPath, rawL, rawR);
  console.log(`✔ ${rawBedPath} [clean-ambient] (${TOTAL.toFixed(2)}s · EQ sạch hiss · fade-out ${fadeStart.toFixed(2)}–${fadeEnd.toFixed(2)}s về -inf · 0% tiếng Việt)`);
  process.exit(0);
}

// ============================================================================
// NHÁNH "raw-audio": XÓA 100% SFX GIẢ — CHỈ DÙNG NHẠC NỀN DARK DRONE + RAW AUDIO GỐC TỪ CLIP
// ============================================================================
if (TL.soundProfile === 'raw-audio') {
  const musL = new Float32Array(N);
  const musR = new Float32Array(N);

  const v01 = TL.voices[0];
  const introEnd = v01?.start ?? (TL.voiceIntroOffset ?? 1.2);
  const sbStart = TL.silenceBreak?.start ?? 15.18;
  const sbEnd = TL.silenceBreak?.end ?? 17.68;

  // 1. Dark Tension Drone nhẹ (tắt hẳn trong 2 khoảng lặng vàng 0..introEnd và sbStart..sbEnd)
  let p1 = 0, p2 = 0, p3 = 0, p4 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let gate = 1.0;
    if (t < introEnd) gate = 0.0;
    else if (t < introEnd + 0.25) gate = (t - introEnd) / 0.25;
    else if (t >= sbStart - 0.06 && t <= sbEnd + 0.22) {
      if (t < sbStart) gate = (sbStart - t) / 0.06;
      else if (t <= sbEnd) gate = 0.0;
      else gate = (t - sbEnd) / 0.22;
    }
    const lfo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.17 * t);
    p1 += (2 * Math.PI * 36.71) / SR;
    p2 += (2 * Math.PI * 73.42) / SR;
    p3 += (2 * Math.PI * 110.0) / SR;
    p4 += (2 * Math.PI * 73.76) / SR;
    const sub = Math.sin(p1) * 0.38;
    const bodyL = (Math.sin(p2) * 0.28 + Math.sin(p3) * 0.14) * lfo;
    const bodyR = (Math.sin(p4) * 0.28 + Math.sin(p3 + 0.5) * 0.14) * lfo;
    musL[i] = (sub + bodyL) * gate;
    musR[i] = (sub + bodyR) * gate;
  }
  let mMax = 0.001;
  for (let i = 0; i < N; i++) mMax = Math.max(mMax, Math.abs(musL[i]), Math.abs(musR[i]));
  const mScale = 0.70 / mMax;
  for (let i = 0; i < N; i++) { musL[i] *= mScale; musR[i] *= mScale; }
  writeStereoWav(join(outDir, 'music_bed.wav'), musL, musR);
  console.log(`✔ ${join(outDir, 'music_bed.wav')} [raw-audio] (${TOTAL.toFixed(2)}s · mute #1 0.00–${introEnd.toFixed(2)}s · mute #2 ${sbStart.toFixed(2)}–${sbEnd.toFixed(2)}s)`);

  // 2. Ghép raw audio gốc theo từng phân đoạn EDL (nếu có raw_sNN.wav), KHÔNG chèn SFX ngoài!
  const rawBedPath = join(outDir, 'raw_audio_bed.wav');
  const foleyOld = join(outDir, 'foley_sfx.wav');
  if (existsSync(foleyOld)) unlinkSync(foleyOld);

  const hasAnyRaw = TL.shots.some((s) => existsSync(join(outDir, `raw_${s.id}.wav`)));
  if (!hasAnyRaw) {
    if (existsSync(rawBedPath)) unlinkSync(rawBedPath);
    console.warn(`⚠ Không có raw_sNN.wav (video nguồn hiện không có luồng audio). Đã xóa sạch toàn bộ SFX chèn ngoài!`);
    process.exit(0);
  }

  // Đọc stereo WAV 48kHz 16-bit
  function readWavStereo(filePath) {
    const b = readFileSync(filePath);
    const ch = b.readUInt16LE(22);
    let pos = 12;
    while (pos < b.length - 8) {
      const id = b.toString('ascii', pos, pos + 4);
      const sz = b.readUInt32LE(pos + 4);
      if (id === 'data') {
        const frames = Math.floor(sz / (ch * 2));
        const L = new Float32Array(frames);
        const R = new Float32Array(frames);
        let p = pos + 8;
        for (let i = 0; i < frames; i++) {
          const v0 = b.readInt16LE(p) / 32768;
          const v1 = ch >= 2 ? b.readInt16LE(p + 2) / 32768 : v0;
          L[i] = v0; R[i] = v1;
          p += ch * 2;
        }
        return { L, R };
      }
      pos += 8 + sz + (sz % 2);
    }
    return null;
  }

  const rawL = new Float32Array(N);
  const rawR = new Float32Array(N);
  const xfade = Math.round(0.015 * SR);

  for (const s of TL.shots) {
    const wf = join(outDir, `raw_${s.id}.wav`);
    if (!existsSync(wf)) continue;
    const wav = readWavStereo(wf);
    if (!wav) continue;
    const iStart = Math.round(s.start * SR);
    const iEnd = Math.min(N, Math.round(s.end * SR));
    const len = iEnd - iStart;
    for (let k = 0; k < len && k < wav.L.length; k++) {
      let env = 1.0;
      if (k < xfade) env = k / xfade;
      else if (k > len - xfade) env = (len - k) / xfade;
      rawL[iStart + k] += wav.L[k] * env;
      rawR[iStart + k] += wav.R[k] * env;
    }
  }

  // Chuẩn hoá raw audio trước khi áp automation mức nền (-14 dB khi có voice) vs 2 khoảng lặng (tự nhiên, không boost gắt)
  let rMax = 0.001;
  for (let i = 0; i < N; i++) rMax = Math.max(rMax, Math.abs(rawL[i]), Math.abs(rawR[i]));
  const normScale = 0.85 / rMax;
  const gVoiceBg = dbToGain(-12); // khi shortsSfx đặt db: -2 => tổng ~ -14 dB dưới voice!
  const gIntro = dbToGain(0);      // 00:00..00:01.2: tiếng búa thật rõ tự nhiên
  const gSilence = dbToGain(-3);   // 00:15.18..00:17.68: tiếng gió/thở thật tự nhiên, không boost gắt!

  for (let i = 0; i < N; i++) {
    const t = i / SR;
    let g = gVoiceBg;
    if (t < introEnd) {
      g = gIntro;
    } else if (t < introEnd + 0.14) {
      const u = (t - introEnd) / 0.14;
      g = gIntro * (1 - u) + gVoiceBg * u;
    } else if (t >= sbStart - 0.12 && t < sbStart) {
      const u = (t - (sbStart - 0.12)) / 0.12;
      g = gVoiceBg * (1 - u) + gSilence * u;
    } else if (t >= sbStart && t <= sbEnd) {
      g = gSilence;
    } else if (t > sbEnd && t < sbEnd + 0.14) {
      const u = (t - sbEnd) / 0.14;
      g = gSilence * (1 - u) + gVoiceBg * u;
    }
    rawL[i] *= normScale * g;
    rawR[i] *= normScale * g;
  }

  writeStereoWav(rawBedPath, rawL, rawR);
  console.log(`✔ ${rawBedPath} [raw-audio] (${TOTAL.toFixed(2)}s · 100% âm thanh gốc từ clip, 0 SFX giả)`);
  process.exit(0);
}

// ============================================================================
// NHÁNH RIÊNG CHO EP02 ("nail-climb"): BÚA ĐẬP ĐINH + THỞ DỒN DẬP + 2 KHOẢNG LẶNG VÀNG
// ============================================================================
if (TL.soundProfile === 'nail-climb') {
  const musL = new Float32Array(N);
  const musR = new Float32Array(N);
  const sfxL = new Float32Array(N);
  const sfxR = new Float32Array(N);

  const shotMap = Object.fromEntries(TL.shots.map((s) => [s.id, s]));
  const v01 = TL.voices[0];
  const v02 = TL.voices[1];
  const introEnd = v01?.start ?? (TL.voiceIntroOffset ?? 1.2);
  const sbStart = TL.silenceBreak?.start ?? 12.5;
  const sbEnd = TL.silenceBreak?.end ?? 15.0;
  const s02Start = shotMap.s02?.start ?? introEnd;
  const s03Start = shotMap.s03?.start ?? (introEnd + 2.0);
  const s04Start = shotMap.s04?.start ?? (introEnd + 3.8);
  const s05Start = shotMap.s05?.start ?? (introEnd + 6.3);
  const s06Start = shotMap.s06?.start ?? (introEnd + 8.8);
  const s09Start = shotMap.s09?.start ?? sbEnd;
  const s10Start = shotMap.s10?.start ?? (sbEnd + 3.0);
  const s11Start = shotMap.s11?.start ?? (sbEnd + 6.0);
  const s12Start = shotMap.s12?.start ?? (sbEnd + 8.0);

  // 1. MUSIC BED: Dark Drone / Tension Ambient cực trầm, MUTE 100% trong 2 khoảng lặng vàng!
  let p1 = 0, p2 = 0, p3 = 0, p4 = 0, p5 = 0;
  let str1 = 0, str2 = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    // Mute hoàn toàn ở Khoảng lặng vàng #1 (0..introEnd) và Khoảng lặng vàng #2 (sbStart..sbEnd)
    let gate = 1.0;
    if (t < introEnd) {
      gate = 0.0;
    } else if (t < introEnd + 0.25) {
      gate = (t - introEnd) / 0.25;
    } else if (t >= sbStart - 0.04 && t <= sbEnd + 0.20) {
      if (t < sbStart) gate = (sbStart - t) / 0.04;
      else if (t <= sbEnd) gate = 0.0;
      else gate = (t - sbEnd) / 0.20;
    }

    const lfo = 0.86 + 0.14 * Math.sin(2 * Math.PI * 0.19 * t);
    const tension = t < sbStart
      ? 0.72 + 0.35 * clamp((t - introEnd) / Math.max(1, sbStart - introEnd), 0, 1)
      : 0.78 + 0.18 * clamp((t - sbEnd) / Math.max(1, TOTAL - sbEnd), 0, 1);

    p1 += (2 * Math.PI * 36.71) / SR; // D1
    p2 += (2 * Math.PI * (73.42 * (1 + 0.002 * Math.sin(t * 0.45)))) / SR; // D2
    p3 += (2 * Math.PI * 110.0) / SR; // A2
    p4 += (2 * Math.PI * 73.78) / SR; // detuned D2
    const revealBlend = clamp((t - sbEnd) / 0.8, 0, 1);
    const fCol = 146.83 * (1 - revealBlend) + 174.61 * revealBlend;
    p5 += (2 * Math.PI * fCol) / SR;

    str1 += (2 * Math.PI * 293.66) / SR;
    str2 += (2 * Math.PI * (311.13 * (1 - revealBlend * 0.45) + 349.23 * (revealBlend * 0.45))) / SR;
    const strEnv = (t >= s04Start && t < sbStart) ? 0.18 : (t >= sbEnd ? 0.14 : 0.06);

    const sub = Math.sin(p1) * 0.38;
    const bodyL = (Math.sin(p2) * 0.28 + Math.sin(p3) * 0.15 + Math.sin(p5) * 0.09) * lfo;
    const bodyR = (Math.sin(p4) * 0.28 + Math.sin(p3 + 0.5) * 0.15 + Math.sin(p5 + 0.4) * 0.09) * lfo;
    const str = (Math.sin(str1) * 0.6 + Math.sin(2 * str1) * 0.2 + Math.sin(str2) * 0.45) * strEnv;

    const g = gate * tension;
    musL[i] = (sub + bodyL + str) * g;
    musR[i] = (sub + bodyR + str * 0.88) * g;
  }

  let mMax = 0.001;
  for (let i = 0; i < N; i++) mMax = Math.max(mMax, Math.abs(musL[i]), Math.abs(musR[i]));
  const mScale = 0.72 / mMax;
  for (let i = 0; i < N; i++) { musL[i] *= mScale; musR[i] *= mScale; }
  writeStereoWav(join(outDir, 'music_bed.wav'), musL, musR);
  console.log(`✔ ${join(outDir, 'music_bed.wav')} [nail-climb] (${TOTAL.toFixed(2)}s · mute #1 0.00–${introEnd.toFixed(2)}s · mute #2 ${sbStart.toFixed(2)}–${sbEnd.toFixed(2)}s · Zero Outro)`);

  // 2. FOLEY & RAW-STYLE AUDIO (Tiếng búa đập đinh + Tiếng thở dồn dập + Gió núi + Cành khô)
  // Helper: Tiếng búa thép đập đinh sắt cắm vào thân cây gỗ khô ("CỐP!" sắc, đanh, có độ nặng gỗ)
  function addHammerNailHit(atSec, gain = 1.0, pitchMul = 1.0, pan = 0.0) {
    const dur = 0.42;
    const len = Math.round(dur * SR);
    const raw = makeNoise(dur);
    const metalHi = biquadFilter(raw, 'bandpass', 4200 * pitchMul, 3.2);
    const metalMid = biquadFilter(raw, 'bandpass', 1850 * pitchMul, 2.4);
    const woodBody = biquadFilter(raw, 'bandpass', 340 * pitchMul, 2.0);
    const out = new Float32Array(len);
    let pM1 = 0, pM2 = 0, pM3 = 0, pW = 0, pSub = 0;
    const fM1 = 1080 * pitchMul;
    const fM2 = 2460 * pitchMul;
    const fM3 = 3890 * pitchMul;
    for (let i = 0; i < len; i++) {
      const dt = i / SR;
      const atk = Math.min(1, dt / 0.0012);
      // 1) Transient đập kim loại cực sắc (0..22ms)
      const transEnv = Math.exp(-95 * dt) * atk;
      // 2) Tiếng đinh sắt rung ngắn sắc (ring ngắn khi cắm sâu vào gỗ: 0..160ms)
      pM1 += (2 * Math.PI * fM1) / SR;
      pM2 += (2 * Math.PI * fM2) / SR;
      pM3 += (2 * Math.PI * fM3) / SR;
      const ring = (Math.sin(pM1) * 0.45 * Math.exp(-28 * dt)
        + Math.sin(pM2) * 0.55 * Math.exp(-36 * dt)
        + Math.sin(pM3) * 0.35 * Math.exp(-52 * dt)) * atk;
      // 3) Cộng hưởng thân cây khô bị dội búa (160..320Hz thud)
      const fW = (260 - 95 * Math.min(1, dt / 0.08)) * pitchMul;
      pW += (2 * Math.PI * fW) / SR;
      const woodThump = Math.sin(pW) * Math.exp(-22 * dt) * atk;
      // 4) Sub punch
      const fSub = 92 * Math.exp(-16 * dt) + 42;
      pSub += (2 * Math.PI * fSub) / SR;
      const sub = Math.sin(pSub) * Math.exp(-26 * dt) * atk;

      out[i] = (
        (metalHi[i] * 2.4 + metalMid[i] * 1.9) * transEnv
        + ring * 0.62
        + (woodBody[i] * 2.2 + woodThump * 0.85) * Math.exp(-14 * dt)
        + sub * 0.58
      );
    }
    const gL = gain * (1 - Math.max(0, pan) * 0.3);
    const gR = gain * (1 + Math.min(0, pan) * 0.3);
    addStereo(sfxL, sfxR, atSec, out, gL, gR);
  }

  // Helper: Tiếng gỗ khô kêu cót két / nứt sắc
  function addDryWoodCrack(atSec, gain = 0.72) {
    const creakDur = 0.38;
    const cLen = Math.round(creakDur * SR);
    const creak = new Float32Array(cLen);
    let ph = 0;
    for (let i = 0; i < cLen; i++) {
      const dt = i / SR;
      const f = 105 + 65 * Math.sin((dt / creakDur) * Math.PI);
      ph += (2 * Math.PI * f) / SR;
      creak[i] = Math.pow(Math.max(0, Math.sin(ph)), 5) * (0.7 + 0.3 * rand()) * Math.sin((dt / creakDur) * Math.PI);
    }
    const creakF = biquadFilter(creak, 'bandpass', 520, 2.2);
    addStereo(sfxL, sfxR, Math.max(0, atSec - 0.14), creakF, gain * 0.75, gain * 0.68);

    const raw = makeNoise(0.24);
    const hi = biquadFilter(raw, 'bandpass', 2450, 1.5);
    const mid = biquadFilter(raw, 'bandpass', 840, 2.0);
    const snap = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i++) {
      const dt = i / SR;
      const env = Math.exp(-34 * dt) + 0.42 * Math.exp(-58 * Math.max(0, dt - 0.03)) * (dt > 0.03 ? 1 : 0);
      snap[i] = (hi[i] * 1.45 + mid[i] * 1.15) * env;
    }
    addStereo(sfxL, sfxR, atSec, snap, gain, gain * 0.94);
  }

  // Helper: Tiếng thở dồn dập nặng nề chân thực (hít vào + thở hắt ra qua vocal-tract formants)
  function addHeavyBreathCycle(atSec, inhaleDur, exhaleDur, gain = 0.95) {
    const gap = 0.07;
    // Pha hít vào (âm cao, thoáng, hơi rít mũi/miệng)
    {
      const n = makeNoise(inhaleDur);
      const f1 = biquadFilter(n, 'bandpass', 920, 2.8);
      const f2 = biquadFilter(n, 'bandpass', 2250, 3.2);
      const f3 = biquadFilter(n, 'bandpass', 3600, 2.5);
      const out = new Float32Array(n.length);
      for (let i = 0; i < n.length; i++) {
        const u = i / n.length;
        const env = Math.pow(Math.sin(u * Math.PI), 0.75) * (0.78 + 0.22 * Math.sin(u * 14));
        out[i] = (f1[i] * 0.85 + f2[i] * 1.25 + f3[i] * 0.75) * env;
      }
      addStereo(sfxL, sfxR, atSec, out, gain * 0.72, gain * 0.76);
    }
    // Pha thở hắt ra nặng nhọc (âm trầm hơn, ấm khoang họng + chest sigh)
    {
      const n = makeNoise(exhaleDur);
      const f1 = biquadFilter(n, 'bandpass', 480, 2.4);
      const f2 = biquadFilter(n, 'bandpass', 1180, 2.8);
      const f3 = biquadFilter(n, 'bandpass', 2400, 3.0);
      const out = new Float32Array(n.length);
      let throatPh = 0;
      for (let i = 0; i < n.length; i++) {
        const dt = i / SR;
        const u = i / n.length;
        // Nở nhanh ở đầu hơi thở ra rồi kéo dài mệt mỏi
        const env = Math.pow(Math.min(1, u / 0.18), 0.9) * Math.exp(-2.3 * Math.max(0, u - 0.14));
        throatPh += (2 * Math.PI * (128 - 24 * u)) / SR;
        const subtleVoice = Math.sin(throatPh) * 0.045 * Math.exp(-3.2 * u);
        out[i] = (f1[i] * 1.45 + f2[i] * 1.15 + f3[i] * 0.65 + subtleVoice) * env;
      }
      addStereo(sfxL, sfxR, atSec + inhaleDur + gap, out, gain * 1.0, gain * 0.96);
    }
  }

  // Helper: Tiếng dao tách rễ lan rừng trên vỏ cây
  function addKnifeBarkScrape(atSec, durSec = 0.55, gain = 0.34) {
    const n = makeNoise(durSec);
    const metal = biquadFilter(n, 'bandpass', 3300, 5.0);
    const bark = biquadFilter(n, 'bandpass', 1100, 2.4);
    const out = new Float32Array(n.length);
    for (let i = 0; i < n.length; i++) {
      const dt = i / SR;
      const env = Math.sin((dt / durSec) * Math.PI) * (0.65 + 0.35 * Math.sin(dt * 62));
      out[i] = (metal[i] * 1.0 + bark[i] * 0.9) * env;
    }
    addStereo(sfxL, sfxR, atSec, out, gain * 0.92, gain);
  }

  // 2A. Nền gió rừng trên cao xuyên suốt — đẩy cao rõ ở 2 khoảng lặng vàng, hạ nhẹ dưới voice (-15 dB)
  {
    const rawL = makeNoise(TOTAL);
    const rawR = makeNoise(TOTAL);
    const lowL = biquadFilter(rawL, 'bandpass', 280, 1.7);
    const lowR = biquadFilter(rawR, 'bandpass', 315, 1.7);
    const airL = biquadFilter(rawL, 'bandpass', 1180, 2.8);
    const airR = biquadFilter(rawR, 'bandpass', 1320, 2.8);
    const leafL = biquadFilter(rawL, 'bandpass', 2600, 1.8);
    const leafR = biquadFilter(rawR, 'bandpass', 2800, 1.8);

    for (let i = 0; i < N; i++) {
      const t = i / SR;
      // Foreground gió mạnh trong 2 khoảng lặng vàng; nền dịu -15dB khi có voice; hạ nhẹ cuối câu chốt
      let g = 0.14;
      if (t < introEnd) {
        g = 0.42; // Khoảng lặng vàng #1
      } else if (t < introEnd + 0.20) {
        g = 0.42 - 0.28 * ((t - introEnd) / 0.20);
      } else if (t >= sbStart && t <= sbEnd) {
        // Khoảng lặng vàng #2: gió rít mạnh quật qua thân cây chết
        const u = (t - sbStart) / Math.max(0.5, sbEnd - sbStart);
        g = 0.56 * (0.82 + 0.28 * Math.sin(u * Math.PI));
      } else if (t > sbStart - 0.18 && t < sbStart) {
        g = 0.14 + 0.34 * ((t - (sbStart - 0.18)) / 0.18);
      } else if (t > sbEnd && t < sbEnd + 0.25) {
        g = 0.48 - 0.34 * ((t - sbEnd) / 0.25);
      } else if (t >= s12Start + 1.0) {
        g = 0.08;
      }
      const swell = 0.70 + 0.30 * Math.sin(2 * Math.PI * 0.45 * t + Math.sin(t * 0.8));
      sfxL[i] += (lowL[i] * 1.45 + airL[i] * 0.55 + leafL[i] * 0.22) * g * swell;
      sfxR[i] += (lowR[i] * 1.45 + airR[i] * 0.55 + leafR[i] * 0.22) * g * swell;
    }
  }

  // 2B. KHOẢNG LẶNG VÀNG #1 (0:00.0 – 0:01.2): 2 tiếng búa đập đinh CỐP! CỐP! cực sắc & đanh (foreground 0 dB)
  addHammerNailHit(0.14, 1.18, 1.00, 0.08);
  addHammerNailHit(0.66, 1.25, 1.06, -0.05);

  // 2C. Lót nền xuyên suốt phần leo cây (v01 — mức -14..-16 dB dưới voice)
  addHammerNailHit(s02Start + 0.45, 0.36, 0.98, 0.12);
  addHammerNailHit(s03Start + 0.35, 0.40, 1.04, -0.10);
  addHammerNailHit(s03Start + 1.05, 0.34, 1.01, 0.06);
  addHammerNailHit(s04Start + 0.55, 0.38, 0.96, -0.08);
  addHammerNailHit(s05Start + 0.42, 0.44, 1.08, 0.05);
  addHammerNailHit(s05Start + 1.18, 0.38, 1.03, -0.06);

  // 2D. Cảnh căng thẳng s06 ("lockerer Nagel" / "loose nail"): tiếng gỗ khô rắc + đinh lỏng
  const crackAt = TL.sfxMarkers?.wood_creak_crack ?? (s06Start + 0.65);
  addDryWoodCrack(crackAt, 0.56);

  // 2E. KHOẢNG LẶNG VÀNG #2 (sbStart → sbEnd, 2.50s): Tiếng thở dồn dập nặng nề + cành cây khô rắc (foreground!)
  addHeavyBreathCycle(sbStart + 0.08, 0.34, 0.44, 1.05);
  addHeavyBreathCycle(sbStart + 0.95, 0.32, 0.42, 1.12);
  addDryWoodCrack(sbStart + 1.32, 0.72); // cành khô rắc rợn người khi ôm chặt thân cây!
  addHeavyBreathCycle(sbStart + 1.78, 0.30, 0.36, 0.96);

  // 2F. Phần 2 (Giải mã mục tiêu & tụt xuống — lót -15 dB dưới voice)
  addKnifeBarkScrape(s09Start + 0.45, 0.55, 0.34);
  addKnifeBarkScrape(s10Start + 0.35, 0.60, 0.38);
  addKnifeBarkScrape(s10Start + 1.45, 0.50, 0.32);
  addDryWoodCrack(s11Start + 0.45, 0.34);
  addHammerNailHit(s12Start + 0.25, 0.28, 0.92, 0.0);

  let sMax = 0.001;
  for (let i = 0; i < N; i++) sMax = Math.max(sMax, Math.abs(sfxL[i]), Math.abs(sfxR[i]));
  const sScale = 0.88 / sMax;
  for (let i = 0; i < N; i++) { sfxL[i] *= sScale; sfxR[i] *= sScale; }
  writeStereoWav(join(outDir, 'foley_sfx.wav'), sfxL, sfxR);
  console.log(`✔ ${join(outDir, 'foley_sfx.wav')} [nail-climb] (${TOTAL.toFixed(2)}s · hammer @0.14s,0.66s · crack @${crackAt.toFixed(2)}s · breath ${sbStart.toFixed(2)}–${sbEnd.toFixed(2)}s)`);
  process.exit(0);
}

// ============================================================================
// 1. MUSIC BED: Dark Tension / Cinematic Drone + Slow Heartbeat Pulse + Tense Strings (EP01 default)
// ============================================================================
const musL = new Float32Array(N);
const musR = new Float32Array(N);

const shotMap = Object.fromEntries(TL.shots.map((s) => [s.id, s]));
const s03Start = shotMap.s03?.start ?? 5.0;
const s04Start = shotMap.s04?.start ?? 7.5;
const s05Start = shotMap.s05?.start ?? 10.5;
const s07Start = shotMap.s07?.start ?? 15.5;
const s07End = shotMap.s07?.end ?? 18.0;
const s08Start = shotMap.s08?.start ?? 18.0;
const s09Start = shotMap.s09?.start ?? 21.5;
const s10Start = shotMap.s10?.start ?? 25.0;
const s10End = shotMap.s10?.end ?? 28.0;
const s11Start = shotMap.s11?.start ?? 28.0;
const s12Start = shotMap.s12?.start ?? 31.5;
const muteDur = TL.silenceBreak?.musicMuteDuration ?? 0.4;
const muteEnd = s07Start + muteDur;

// 1A. Continuous Dark Cinematic Drone (D1 36.7Hz + D2 73.4Hz + A2 110Hz + dark detuned fifth + airy texture)
let p1 = 0, p2 = 0, p3 = 0, p4 = 0, p5 = 0;
let str1 = 0, str2 = 0, str3 = 0;
let cur1 = 0, cur2 = 0;

for (let i = 0; i < N; i++) {
  const t = i / SR;

  // Bao hình cường độ nhạc theo cấu trúc EDL:
  // - 0..s03: Drone trầm nhẹ (-20 dB tương đối)
  // - s03..s05: tăng nhẹ tension
  // - s05..s07: tense strings căng dần
  // - s07..s07+0.4s: NGẮT TRẮNG NHẠC HOÀN TOÀN (hard mute 0.4s với ramp 18ms chống click!)
  // - s07+0.4..s08: thả sub/drone vào mạnh hơn (-14 dB trong khoảng lặng)
  // - s08..s09: chuyển tông kịch tính + tò mò
  // - s09..s10End: đẩy cao trào nhẹ (-15 dB)
  // - s11..s12: hạ nhẹ độ dồn (-18 dB)
  // - Kết thúc: ZERO OUTRO (cắt cụt tại TOTAL, không fade out!)
  let env = 0.65;
  if (t < 0.35) env = 0.25 + 0.40 * (t / 0.35);
  else if (t >= s04Start && t < s07Start) env = 0.65 + 0.25 * clamp((t - s04Start) / Math.max(0.5, s07Start - s04Start), 0, 1);
  else if (t >= muteEnd && t < s08Start) env = 1.15; // đẩy cao lên -14 dB trong đoạn im voice Shot 07
  else if (t >= s08Start && t < s09Start) env = 0.85;
  else if (t >= s09Start && t < s11Start) env = 1.05; // cao trào nhẹ ở Shot 09-10
  else if (t >= s11Start) env = 0.72;

  // Hard mute 0.40s ở s07Start (fade 15ms mỗi đầu tránh click DC)
  let muteMul = 1.0;
  if (t >= s07Start && t <= muteEnd) {
    const fin = clamp((t - s07Start) / 0.015, 0, 1);
    const fout = clamp((muteEnd - t) / 0.018, 0, 1);
    muteMul = 1.0 - Math.min(fin, fout);
  }

  // Slow organic LFO breathing
  const lfo = 0.88 + 0.12 * Math.sin(2 * Math.PI * 0.17 * t);
  const fD1 = 36.71;
  const fD2 = 73.42;
  const fA2 = 110.0;
  // Sang Shot 08 (lộ cây lan) hơi chuyển hòa âm sang D minor / F (tò mò + kịch tính)
  const revealBlend = clamp((t - s08Start) / 0.6, 0, 1);
  const fColor = 146.83 * (1 - revealBlend) + 174.61 * revealBlend; // D3 -> F3

  p1 += (2 * Math.PI * fD1) / SR;
  p2 += (2 * Math.PI * (fD2 * (1 + 0.002 * Math.sin(t * 0.4)))) / SR;
  p3 += (2 * Math.PI * (fA2 * (1 - 0.0025 * Math.sin(t * 0.31)))) / SR;
  p4 += (2 * Math.PI * (fD2 * 1.0045)) / SR;
  p5 += (2 * Math.PI * fColor) / SR;

  const sub = Math.sin(p1) * 0.36;
  const bodyL = (Math.sin(p2) * 0.28 + Math.sin(p3) * 0.16 + Math.sin(p5) * 0.10) * lfo;
  const bodyR = (Math.sin(p4) * 0.28 + Math.sin(p3 + 0.6) * 0.16 + Math.sin(p5 + 0.4) * 0.10) * lfo;

  // Tense Strings layer: đẩy vào từ Shot 05 (brüchig) đến trước Shot 07 mute, và trở lại dịu hơn ở Shot 08-10
  let strEnv = 0;
  if (t >= s05Start && t < s07Start) {
    strEnv = clamp((t - s05Start) / 1.4, 0, 1) * 0.24;
  } else if (t >= s08Start && t < s11Start) {
    strEnv = clamp((t - s08Start) / 0.8, 0, 1) * 0.19;
  } else if (t >= s11Start) {
    strEnv = 0.09;
  }

  // Bowed tension interval: A4 (440) + Bb4 (466.16) dissonant minor 2nd -> resolves slightly to C5/A4 on reveal
  const fStrA = 293.66; // D4
  const fStrB = 311.13 * (1 - revealBlend * 0.5) + 349.23 * (revealBlend * 0.5); // Eb4 -> F4
  const fStrC = 440.0;  // A4
  str1 += (2 * Math.PI * (fStrA * (1 + 0.003 * Math.sin(t * 4.2)))) / SR;
  str2 += (2 * Math.PI * (fStrB * (1 + 0.0035 * Math.sin(t * 4.7)))) / SR;
  str3 += (2 * Math.PI * (fStrC * (1 + 0.002 * Math.sin(t * 3.8)))) / SR;

  // Soft sawtooth-like bowed timbre (fundamental + 2nd + 3rd harmonics)
  const bow1 = Math.sin(str1) * 0.6 + Math.sin(2 * str1) * 0.25 + Math.sin(3 * str1) * 0.12;
  const bow2 = Math.sin(str2) * 0.55 + Math.sin(2 * str2) * 0.22;
  const bow3 = Math.sin(str3) * 0.45 + Math.sin(2 * str3) * 0.18;

  // Curious rhythmic shimmer pulse ở Shot 08-10 (tông kịch tính + tò mò)
  let curSig = 0;
  if (t >= s08Start && t < s11Start) {
    const curPulse = Math.pow(Math.max(0, Math.sin(Math.PI * ((t - s08Start) * 2.0))), 6);
    cur1 += (2 * Math.PI * 587.33) / SR; // D5
    cur2 += (2 * Math.PI * 698.46) / SR; // F5
    curSig = (Math.sin(cur1) * 0.5 + Math.sin(cur2) * 0.35) * curPulse * 0.08;
  }

  const g = env * muteMul;
  musL[i] = (sub + bodyL + (bow1 + bow2 * 0.8 + bow3 * 0.5) * strEnv + curSig) * g;
  musR[i] = (sub + bodyR + (bow1 * 0.8 + bow2 + bow3 * 0.6) * strEnv - curSig * 0.7) * g;
}

// 1B. Heartbeat / Tick-Tock tension drum pulse từ Shot 03 -> Shot 11 (tăng nhịp & lực về Shot 10)
const tickWav = readWavMono('assets/sfx/tick.wav');
function addTensionDrum(tAt, intensity, withTick = true) {
  // Deep cinematic taiko/heartbeat thump (62Hz -> 36Hz)
  const dLen = Math.round(0.32 * SR);
  const drum = new Float32Array(dLen);
  let ph = 0;
  for (let i = 0; i < dLen; i++) {
    const dt = i / SR;
    const freq = 64 - 28 * Math.min(1, dt / 0.14);
    ph += (2 * Math.PI * freq) / SR;
    const env = Math.exp(-11 * dt) * Math.min(1, dt / 0.004);
    drum[i] = Math.sin(ph) * env * 0.55;
  }
  addStereo(musL, musR, tAt, drum, intensity, intensity);
  if (withTick && tickWav) {
    addStereo(musL, musR, tAt, tickWav.subarray(0, Math.min(tickWav.length, Math.round(0.18 * SR))), intensity * 0.22, intensity * 0.22);
  }
}

// Tạo lưới nhịp trống chậm ở Shot 03, dày dần ở Shot 04-06, ngắt hẳn ở Shot 07, quay lại dồn lên đỉnh ở Shot 09-10!
let pulseT = s03Start;
while (pulseT < s07Start - 0.15) {
  const prog = clamp((pulseT - s03Start) / Math.max(1, s07Start - s03Start), 0, 1);
  const step = 0.85 - 0.25 * prog; // 70 BPM -> 100 BPM
  const lvl = 0.34 + 0.30 * prog;
  addTensionDrum(pulseT, lvl, true);
  pulseT += step;
}
// Shot 08-11: nhịp kịch tính tăng lên đỉnh ở cuối Shot 10 (~27.5-28.1s), giảm ở Shot 11
pulseT = s08Start + 0.5;
while (pulseT < s12Start - 0.15) {
  const isPeak = pulseT >= s10Start && pulseT <= s10End;
  const isWindDown = pulseT >= s11Start;
  const step = isPeak ? 0.46 : isWindDown ? 0.72 : 0.62;
  const lvl = isPeak ? 0.72 : isWindDown ? 0.32 : 0.48;
  addTensionDrum(pulseT, lvl, !isWindDown);
  pulseT += step;
}

// Chuẩn hoá music_bed.wav về khoảng -16 dBFS peak headroom sạch (sau đó render.mjs chỉnh volume & sidechain ducking)
let mMax = 0.001;
for (let i = 0; i < N; i++) mMax = Math.max(mMax, Math.abs(musL[i]), Math.abs(musR[i]));
const mScale = 0.72 / mMax;
for (let i = 0; i < N; i++) { musL[i] *= mScale; musR[i] *= mScale; }
writeStereoWav(join(outDir, 'music_bed.wav'), musL, musR);
console.log(`✔ ${join(outDir, 'music_bed.wav')} (${TOTAL.toFixed(2)}s, mute ${s07Start.toFixed(2)}–${muteEnd.toFixed(2)}s, Zero Outro)`);

// ============================================================================
// 2. FOLEY & CINEMATIC SFX TRACK (khớp từng cảnh EDL & từ khoá Whisper)
// ============================================================================
const sfxL = new Float32Array(N);
const sfxR = new Float32Array(N);

// 2A. High-Altitude Wind (liên tục từ 0.00s đến s12Start — "Gió lặng đột ngột" ngay đầu Shot 12!)
{
  const wDur = Math.max(1, s12Start);
  const rawL = makeNoise(wDur);
  const rawR = makeNoise(wDur);
  const lowL = biquadFilter(rawL, 'bandpass', 320, 1.8);
  const lowR = biquadFilter(rawR, 'bandpass', 360, 1.8);
  const highL = biquadFilter(rawL, 'bandpass', 1150, 3.2);
  const highR = biquadFilter(rawR, 'bandpass', 1280, 3.2);
  for (let i = 0; i < lowL.length && i < N; i++) {
    const t = i / SR;
    // Gió rít mạnh hơn ở Shot 04 & Shot 06, dịu nhẹ ở Shot 08-09, cắt đột ngột ở s12Start (ramp 45ms)
    let wGain = 0.24;
    if (t >= s04Start && t < s05Start) wGain = 0.42;
    else if (t >= (shotMap.s06?.start ?? 13.0) && t < s07Start) wGain = 0.54;
    else if (t >= s07Start && t < s08Start) wGain = 0.28;
    else if (t >= s10Start && t < s11Start) wGain = 0.44;
    const swell = 0.65 + 0.35 * Math.sin(2 * Math.PI * 0.42 * t + Math.sin(t * 0.9));
    const cutOut = t > wDur - 0.045 ? clamp((wDur - t) / 0.045, 0, 1) : 1;
    const cutIn = t < 0.2 ? t / 0.2 : 1;
    const g = wGain * swell * cutIn * cutOut;
    sfxL[i] += (lowL[i] * 1.4 + highL[i] * 0.55) * g;
    sfxR[i] += (lowR[i] * 1.4 + highR[i] * 0.55) * g;
  }
}

// 2B. 00:00.00 Riser + Bass Sub Drop (đập ngay giây đầu chặn phản xạ vuốt)
{
  const thudWav = readWavMono('assets/sfx/thud.wav');
  const dLen = Math.round(1.45 * SR);
  const sub = new Float32Array(dLen);
  let ph = 0;
  for (let i = 0; i < dLen; i++) {
    const dt = i / SR;
    // 0..0.06s micro-riser -> 0.06s massive sub drop 76Hz -> 28Hz
    if (dt < 0.06) {
      sub[i] = rand() * (dt / 0.06) * 0.25;
    } else {
      const u = dt - 0.06;
      const f = 76 * Math.exp(-3.2 * u) + 28;
      ph += (2 * Math.PI * f) / SR;
      sub[i] = Math.sin(ph) * Math.exp(-2.4 * u) * 0.95;
    }
  }
  addStereo(sfxL, sfxR, 0.0, sub, 0.85, 0.85);
  if (thudWav) addStereo(sfxL, sfxR, 0.05, thudWav, 0.65, 0.65);
}

// 2C. Shot 02: wood_scrape (vỏ cây sột soạt khi tay bám cành khô)
function addWoodScrape(atSec, durSec = 0.75, gain = 0.45) {
  const n = makeNoise(durSec);
  const f1 = biquadFilter(n, 'bandpass', 620, 2.5);
  const f2 = biquadFilter(n, 'bandpass', 1850, 3.0);
  const out = new Float32Array(n.length);
  for (let i = 0; i < n.length; i++) {
    const dt = i / SR;
    const env = Math.sin((dt / durSec) * Math.PI) * (0.55 + 0.45 * Math.sin(dt * 42));
    out[i] = (f1[i] * 1.1 + f2[i] * 0.7) * env;
  }
  addStereo(sfxL, sfxR, atSec, out, gain, gain * 0.92);
}
addWoodScrape((shotMap.s02?.start ?? 2.35) + 0.25, 0.85, 0.48);

// 2D. Shot 03: whoosh nhẹ khi chỉ tay ra đầu cành
{
  const whooshWav = readWavMono('assets/sfx/whoosh.wav');
  if (whooshWav) {
    const soft = biquadFilter(whooshWav, 'lowpass', 2200, 0.8);
    addStereo(sfxL, sfxR, (shotMap.s03?.start ?? 5.35) + 0.05, soft, 0.42, 0.36);
  }
}

// 2E. Shot 04: tay ma sát gỗ trượt trên thân cành
addWoodScrape((shotMap.s04?.start ?? 7.95) + 0.45, 0.95, 0.50);
addWoodScrape((shotMap.s04?.start ?? 7.95) + 1.65, 0.70, 0.42);

// 2F. Shot 05: wood_creak_crack ĐÚNG CHỮ "brüchig"!
function addWoodCreakCrack(atSec, gain = 0.85) {
  // Phần 1: tiếng gỗ kêu cót két kéo dài 0.35s ngay trước nhát nứt
  const creakLen = Math.round(0.45 * SR);
  const creak = new Float32Array(creakLen);
  let ph = 0;
  for (let i = 0; i < creakLen; i++) {
    const dt = i / SR;
    // Stick-slip wood groan: xung răng cưa tần số thay đổi 85 -> 165 -> 110 Hz
    const f = 95 + 75 * Math.sin((dt / 0.45) * Math.PI);
    ph += (2 * Math.PI * f) / SR;
    const impulse = Math.pow(Math.max(0, Math.sin(ph)), 5) * (0.7 + 0.3 * rand());
    const env = Math.sin((dt / 0.45) * Math.PI);
    creak[i] = impulse * env;
  }
  const creakWood = biquadFilter(creak, 'bandpass', 480, 2.2);
  addStereo(sfxL, sfxR, Math.max(0, atSec - 0.16), creakWood, gain * 0.9, gain * 0.8);

  // Phần 2: nhát nứt sắc ("snap / crack") ngay tại atSec
  const snapLen = Math.round(0.28 * SR);
  const raw = makeNoise(0.28);
  const hi = biquadFilter(raw, 'bandpass', 2400, 1.4);
  const mid = biquadFilter(raw, 'bandpass', 780, 2.0);
  const snap = new Float32Array(snapLen);
  for (let i = 0; i < snapLen; i++) {
    const dt = i / SR;
    const env = Math.exp(-32 * dt) + 0.45 * Math.exp(-55 * Math.max(0, dt - 0.035)) * (dt > 0.035 ? 1 : 0);
    snap[i] = (hi[i] * 1.4 + mid[i] * 1.1) * env;
  }
  addStereo(sfxL, sfxR, atSec, snap, gain * 1.15, gain * 1.05);
}
const bruechigAt = TL.sfxMarkers?.wood_creak_crack ?? ((shotMap.s05?.start ?? 10.8) + 1.55);
addWoodCreakCrack(bruechigAt, 0.92);

// 2G. Shot 06: wind_gust mạnh quật vào mic (low-end buffeting)
{
  const gustAt = (shotMap.s06?.start ?? 13.35) + 0.25;
  const raw = makeNoise(1.65);
  const rumble = biquadFilter(raw, 'lowpass', 190, 0.9);
  const air = biquadFilter(raw, 'bandpass', 680, 1.4);
  const gust = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    const dt = i / SR;
    const env = Math.pow(Math.sin((dt / 1.65) * Math.PI), 1.4) * (0.75 + 0.25 * Math.sin(dt * 18));
    gust[i] = (rumble[i] * 2.1 + air[i] * 0.65) * env;
  }
  addStereo(sfxL, sfxR, gustAt, gust, 0.72, 0.68);
}

// 2H. Shot 07 (tắt voice 2.5s): heartbeat_double + tiếng cành rắc nhẹ ngay sau 0.4s ngắt nhạc!
function addHeartbeatDouble(atSec, gain = 0.92) {
  const len = Math.round(0.75 * SR);
  const hb = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const dt = i / SR;
    // Lub tại 0.00s (58 -> 38 Hz), Dub tại 0.27s (50 -> 34 Hz)
    let v = 0;
    if (dt < 0.26) v += Math.sin(2 * Math.PI * (58 - 20 * (dt / 0.26)) * dt) * Math.exp(-16 * dt) * Math.min(1, dt / 0.008);
    if (dt >= 0.26) {
      const u = dt - 0.26;
      v += 0.82 * Math.sin(2 * Math.PI * (52 - 18 * Math.min(1, u / 0.24)) * u) * Math.exp(-15 * u) * Math.min(1, u / 0.008);
    }
    hb[i] = v;
  }
  const warm = biquadFilter(hb, 'lowpass', 145, 0.8);
  addStereo(sfxL, sfxR, atSec, warm, gain, gain);
}
addHeartbeatDouble(muteEnd + 0.02, 0.95);
addWoodCreakCrack(muteEnd + 0.68, 0.58); // tiếng cành rắc nhẹ rợn người giữa khoảng lặng
addHeartbeatDouble(muteEnd + 1.18, 0.68);

// 2I. Shot 08: reveal_hit nhẹ khi lộ cây lan rừng
{
  const revLen = Math.round(1.1 * SR);
  const rev = new Float32Array(revLen);
  let pA = 0, pB = 0;
  for (let i = 0; i < revLen; i++) {
    const dt = i / SR;
    pA += (2 * Math.PI * (92 * Math.exp(-2.8 * dt) + 48)) / SR;
    pB += (2 * Math.PI * 587.33) / SR; // D5 subtle glass/chime shimmer
    const boom = Math.sin(pA) * Math.exp(-3.4 * dt) * 0.72;
    const shimmer = Math.sin(pB) * Math.exp(-2.6 * dt) * 0.14;
    rev[i] = boom + shimmer;
  }
  addStereo(sfxL, sfxR, s08Start, rev, 0.72, 0.72);
}

// 2J. Shot 09: knife_scrape_wood (lưỡi dao dài cạo tách gốc lan khỏi vỏ cây)
function addKnifeScrape(atSec, durSec = 0.55, gain = 0.58) {
  const n = makeNoise(durSec);
  const metal = biquadFilter(n, 'bandpass', 3400, 5.5);
  const bark = biquadFilter(n, 'bandpass', 1150, 2.4);
  const out = new Float32Array(n.length);
  for (let i = 0; i < n.length; i++) {
    const dt = i / SR;
    const env = Math.sin((dt / durSec) * Math.PI) * (0.65 + 0.35 * Math.sin(dt * 68));
    out[i] = (metal[i] * 1.1 + bark[i] * 0.9) * env;
  }
  addStereo(sfxL, sfxR, atSec, out, gain * 0.9, gain);
}
addKnifeScrape(s09Start + 0.35, 0.58, 0.56);
addKnifeScrape(s09Start + 1.45, 0.62, 0.52);

// 2K. Shot 10: gió vù qua tai (whoosh + đỉnh nhịp trống)
{
  const whooshWav = readWavMono('assets/sfx/whoosh.wav');
  if (whooshWav) {
    const air = biquadFilter(whooshWav, 'bandpass', 850, 1.0);
    addStereo(sfxL, sfxR, s10Start + 0.15, air, 0.52, 0.62);
  }
  // Đỉnh nhịp trống mạnh gần cuối Shot 10
  const peakAt = Math.min(s10End - 0.35, s10Start + 2.2);
  const thudWav = readWavMono('assets/sfx/thud.wav');
  if (thudWav) addStereo(sfxL, sfxR, peakAt, thudWav, 0.58, 0.58);
}

// 2L. Shot 11: gỗ kêu kẽo kẹt nhẹ khi bò giật lùi 1 tay
addWoodCreakCrack(s11Start + 0.55, 0.42);

// Chuẩn hoá foley_sfx.wav về mức đỉnh sạch 0.85 (không méo)
let sMax = 0.001;
for (let i = 0; i < N; i++) sMax = Math.max(sMax, Math.abs(sfxL[i]), Math.abs(sfxR[i]));
const sScale = 0.84 / sMax;
for (let i = 0; i < N; i++) { sfxL[i] *= sScale; sfxR[i] *= sScale; }
writeStereoWav(join(outDir, 'foley_sfx.wav'), sfxL, sfxR);
console.log(`✔ ${join(outDir, 'foley_sfx.wav')} (${TOTAL.toFixed(2)}s · brüchig crack @${bruechigAt.toFixed(2)}s · heartbeat @${(muteEnd + 0.02).toFixed(2)}s · wind cut @${s12Start.toFixed(2)}s)`);
