// MF159 v3 — nhạc nền GỐC tổng hợp bằng code (không bản quyền bên thứ ba, không Content ID) → promo/mf159/audio/music-v3.mp3
// 120 BPM (1 ô nhịp = 2s). Hai trạng thái khớp kịch bản:
//   0–18s  NỖI ĐAU: La thứ (Am F Dm E), pad tối, tiếng tích tắc, pluck thưa; "whoosh" ở các mốc chuyển cảnh nỗi đau
//   16–18s riser → 18s cú bùng (đổi trạng thái)
//   18–45s GIẢI PHÁP: Đô trưởng (C G Am F), pad sáng, kick/clap nhẹ, arpeggio cao; hợp âm kết ở 43s
// Dải 300 Hz–3 kHz để thưa (pad lọc thấp, pluck cao) để không đè giọng đọc. Mốc phải trùng v3/mf159-v3.js (MF3.cuts).
// Chạy: node promo/mf159/tools/build-music-v3.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const OUT = join(ROOT, 'promo', 'mf159', 'audio', 'music-v3.mp3'), TMP = join(ROOT, 'out', 'mf159-music.wav');
const SR = 44100, TOTAL = 45, N = SR * TOTAL, DROP = 18, END = 43, CUTS = [4.9, 9.85, 13.85];
const L = new Float32Array(N), R = new Float32Array(N);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
const lpA = (fc) => 1 - Math.exp(-2 * Math.PI * fc / SR);
const add = (i, l, r = l) => { if (i >= 0 && i < N) { L[i] += l; R[i] += r; } };

// ---- nhạc cụ ----
function pad(t0, dur, notes, { gain = .05, fc = 900, atk = .6, rel = .9 } = {}) {
  const a = lpA(fc); let yl = 0, yr = 0; const ph = notes.flatMap(() => [rnd(), rnd(), rnd()]).map((x) => (x + 1) / 2);
  const n0 = Math.floor(t0 * SR), len = Math.floor((dur + rel) * SR);
  for (let k = 0; k < len; k++) {
    const t = k / SR, env = Math.min(1, t / atk) * (t > dur ? Math.max(0, 1 - (t - dur) / rel) : 1);
    let sl = 0, sr = 0;
    notes.forEach((m, j) => { const f = hz(m);
      for (let d = 0; d < 3; d++) { const det = [-0.11, 0, 0.12][d], p = (ph[j * 3 + d] + t * f * 2 ** (det / 12)) % 1, s = 2 * p - 1; if (d !== 2) sl += s; if (d !== 0) sr += s; } });
    yl += a * (sl - yl); yr += a * (sr - yr); add(n0 + k, yl * env * gain, yr * env * gain);
  }
}
function pluck(t0, m, { gain = .06, dec = .35, pan = 0, bright = .3 } = {}) {
  const f = hz(m), n0 = Math.floor(t0 * SR), len = Math.floor(dec * 5 * SR);
  for (let k = 0; k < len; k++) { const t = k / SR, e = Math.exp(-t / dec) * Math.min(1, t / .004);
    const s = (Math.sin(2 * Math.PI * f * t) + bright * Math.sin(4 * Math.PI * f * t) * Math.exp(-t / (dec * .4))) * e * gain;
    add(n0 + k, s * (1 - pan) , s * (1 + pan)); }
}
function bass(t0, dur, m, gain = .14) {
  const f = hz(m), n0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
  for (let k = 0; k < len; k++) { const t = k / SR, e = Math.min(1, t / .01) * Math.min(1, (dur - t) / .05);
    const s = Math.tanh(1.6 * Math.sin(2 * Math.PI * f * t)) * e * gain; add(n0 + k, s); }
}
function kick(t0, gain = .5, f0 = 110, f1 = 42, dec = .22) {
  const n0 = Math.floor(t0 * SR), len = Math.floor(dec * 4 * SR); let ph = 0;
  for (let k = 0; k < len; k++) { const t = k / SR, f = f1 + (f0 - f1) * Math.exp(-t / .035); ph += f / SR;
    add(n0 + k, Math.sin(2 * Math.PI * ph) * Math.exp(-t / dec) * gain); }
}
function noise(t0, dur, { gain = .05, hp = 0, lp = 1, atk = .001, rel = null, curve = 'exp' } = {}) {
  const n0 = Math.floor(t0 * SR), len = Math.floor(dur * SR); let y = 0, x1 = 0, h = 0;
  const a = typeof lp === 'number' && lp < 1 ? lp : 1;
  for (let k = 0; k < len; k++) { const t = k / SR, x = rnd();
    const aa = typeof lp === 'function' ? lp(t / dur) : a; y += aa * (x - y);
    h = hp ? (h + y - x1) * hp : y; x1 = y;
    const e = curve === 'exp' ? Math.exp(-t / (rel ?? dur / 4)) * Math.min(1, t / atk) : Math.sin(Math.PI * t / dur) ** 2;
    add(n0 + k, h * e * gain * (1 + rnd() * .05), h * e * gain * (1 - rnd() * .05)); }
}
const hat = (t, g = .022) => noise(t, .06, { gain: g, hp: .6, rel: .018 });
const clap = (t, g = .05) => { for (const o of [0, .011, .023]) noise(t + o, .14, { gain: g, hp: .9, lp: .35, rel: .045 }); };
const tick = (t, g = .03) => { noise(t, .025, { gain: g, hp: .3, lp: .6, rel: .006 }); pluck(t, 96, { gain: .012, dec: .02 }); };

// ---- phần NỖI ĐAU (La thứ) ----
const PAIN = [[[57, 60, 64], 45], [[53, 57, 60], 41], [[50, 53, 57], 38], [[52, 56, 59], 40]];
for (let b = 0; b < 9; b++) {
  const t = b * 2, [ch, root] = PAIN[b % 4], last = b === 8;
  pad(t, 2, ch.map((m) => m - 12), { gain: .03, fc: 520 + b * 30, atk: .5, rel: .5 });
  bass(t, .9, root, .09); if (!last) bass(t + 1, .9, root, .07);
  for (let q = 0; q < 4; q++) tick(t + q * .5, q % 2 ? .02 : .032);              // tích tắc: áp lực thời gian
  if (b >= 1 && !last) [0, 2, 1, 2, 0, 2, 1, 2].forEach((ix, e) => { if (e % 2 === 0 || b >= 4) pluck(t + e * .25, ch[ix] + 12, { gain: .022, dec: .22, pan: e % 2 ? .3 : -.3, bright: .15 }); });
  if (b >= 2 && !last) kick(t, .22, 80, 40, .18);                                  // nhịp tim trầm
}
for (const c of CUTS) noise(c - .3, .55, { gain: .05, lp: (u) => .02 + .25 * Math.sin(Math.PI * u), curve: 'swell' });
// riser 16→18 + cú bùng 18
noise(16, 2, { gain: .09, lp: (u) => .01 + .5 * u ** 2, curve: 'swell' });
{ const n0 = 16 * SR, len = 2 * SR; let ph = 0; for (let k = 0; k < len; k++) { const u = k / len; ph += (180 + 900 * u ** 2) / SR; add(n0 + k, Math.sin(2 * Math.PI * ph) * .025 * u ** 2); } }
kick(DROP, .75, 140, 34, .6); noise(DROP, 2.2, { gain: .07, hp: .85, rel: .5 });

// ---- phần GIẢI PHÁP (Đô trưởng) ----
const SOL = [[[60, 64, 67], 36], [[55, 59, 62], 43], [[57, 60, 64], 45], [[53, 57, 60], 41]];
for (let b = 0; b < 13; b++) {
  const t = DROP + b * 2, [ch, root] = SOL[b % 4], fin = t >= END;
  if (fin) { pad(END, 1.2, ch, { gain: .045, fc: 1800, atk: .02, rel: .9 }); bass(END, 1.6, root, .12); kick(END, .55); noise(END, 1.6, { gain: .04, hp: .85, rel: .4 });
    [0, 1, 2].forEach((ix, e) => pluck(END + e * .06, ch[ix] + 24, { gain: .03, dec: .6, pan: (e - 1) * .4 })); break; }
  pad(t, 2, ch, { gain: .034, fc: 1500, atk: .08, rel: .3 });
  for (let q = 0; q < 4; q++) { kick(t + q * .5, q % 2 ? .3 : .38); bass(t + q * .5 + .25, .22, root + 12 * (q === 3), .085); hat(t + q * .5 + .25); }
  clap(t + .5); clap(t + 1.5);
  [0, 1, 2, 1, 0, 2, 1, 2].forEach((ix, e) => pluck(t + e * .25, ch[ix] + 24, { gain: .026, dec: .2, pan: e % 2 ? .35 : -.35, bright: .35 }));
}

// ---- xuất ----
let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
const g = .89 / peak, buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(Math.tanh(L[i] * g) * 32000), 44 + i * 4); buf.writeInt16LE(Math.round(Math.tanh(R[i] * g) * 32000), 46 + i * 4); }
mkdirSync(dirname(TMP), { recursive: true }); writeFileSync(TMP, buf);
const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', TMP,
  '-af', 'aecho=0.8:0.6:47|83|131:0.22|0.16|0.1,equalizer=f=1800:t=q:w=1.2:g=-3,afade=t=out:st=44.2:d=0.8,loudnorm=I=-16:TP=-1.5',
  '-ar', '48000', '-c:a', 'libmp3lame', '-q:a', '2', OUT], { encoding: 'utf8' });
if (r.status) throw Error(r.stderr);
console.log('✔ promo/mf159/audio/music-v3.mp3', TOTAL + 's');
