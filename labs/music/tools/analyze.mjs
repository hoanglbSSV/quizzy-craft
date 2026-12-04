// Phân tích tín hiệu: MP3 -> PCM đầy đủ 44,1 kHz mono -> energy/bass/mid/high @100Hz -> labs/music/data/<slug>/features.json
// Dùng: node labs/music/tools/analyze.mjs [slug]
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, loadManifest } from './common.mjs';

const slug = process.argv[2] || 'violent-storm';
const man = loadManifest(slug);
const SR = 44100, WIN = 4096, HOP = 441;                       // hop 10 ms -> 100 Hz
const BANDS = { bass: [30, 180], mid: [180, 2000], high: [2000, 10000] };

const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-v', 'error', '-i', resolve(ROOT, man.audio.path), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'],
  { maxBuffer: 1 << 30 });
if (r.status !== 0) throw new Error(String(r.stderr));
const pcm = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.byteLength / 4));
const duration = pcm.length / SR;
console.log(`PCM ${pcm.length} mẫu = ${duration.toFixed(6)} s`);

// FFT radix-2
const N = WIN, cosT = new Float64Array(N / 2), sinT = new Float64Array(N / 2);
for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
const rev = new Uint32Array(N); for (let i = 0, b = Math.log2(N); i < N; i++) { let x = i, y = 0; for (let k = 0; k < b; k++) { y = (y << 1) | (x & 1); x >>= 1; } rev[i] = y; }
const hann = new Float64Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1)));
const re = new Float64Array(N), im = new Float64Array(N);
function fft() {
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let size = 2; size <= N; size <<= 1) {
    const half = size >> 1, step = N / size;
    for (let s = 0; s < N; s += size) for (let k = 0, t = 0; k < half; k++, t += step) {
      const a = s + k, b = a + half, xr = re[b] * cosT[t] - im[b] * sinT[t], xi = re[b] * sinT[t] + im[b] * cosT[t];
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}
const frames = Math.ceil(duration * 100);
const raw = { energy: new Float64Array(frames), bass: new Float64Array(frames), mid: new Float64Array(frames), high: new Float64Array(frames) };
const binHz = SR / N, idx = Object.fromEntries(Object.entries(BANDS).map(([k, [a, b]]) => [k, [Math.ceil(a / binHz), Math.floor(b / binHz)]]));
for (let f = 0; f < frames; f++) {
  const c = Math.round(f * HOP + HOP / 2) , s0 = c - N / 2;     // cửa sổ căn giữa khung
  let e = 0;
  for (let i = 0; i < N; i++) { const v = (pcm[s0 + i] ?? 0); re[i] = v * hann[i]; im[i] = 0; e += v * v; }
  raw.energy[f] = Math.sqrt(e / N);
  fft();
  for (const k of Object.keys(BANDS)) { let p = 0; const [a, b] = idx[k]; for (let i = a; i <= b; i++) p += re[i] * re[i] + im[i] * im[i]; raw[k][f] = Math.sqrt(p) / N; }
}
// chuẩn hoá: dB, phân vị 10–95 của toàn bài -> [0,1]; dưới phân vị 10 (noise floor) = 0
const norm = (arr) => {
  const db = Array.from(arr, (v) => 20 * Math.log10(Math.max(v, 1e-7)));
  const s = [...db].sort((a, b) => a - b), q = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))];
  const lo = q(0.10), hi = q(0.95);
  return { v: db.map((d) => Math.min(1, Math.max(0, (d - lo) / (hi - lo)))), lo, hi };
};
const out = { schemaVersion: 1, algorithm: 'music-features-v1', slug, sampleRate: SR, window: WIN, hop: HOP, rate: 100, frames, duration,
  bands: BANDS, normalization: 'dB, phân vị 10–95 toàn bài, clamp [0,1]; dưới p10 = 0', percentilesDb: {}, audioSha256: createHash('sha256').update(readFileSync(resolve(ROOT, man.audio.path))).digest('hex') };
for (const k of Object.keys(raw)) { const { v, lo, hi } = norm(raw[k]); out[k] = v.map((x) => +x.toFixed(3)); out.percentilesDb[k] = [+lo.toFixed(2), +hi.toFixed(2)]; }
writeFileSync(join(ROOT, man.dataDir, 'features.json'), JSON.stringify(out));
console.log('✔ features.json', frames, 'khung @100Hz; phân vị dB', JSON.stringify(out.percentilesDb));
