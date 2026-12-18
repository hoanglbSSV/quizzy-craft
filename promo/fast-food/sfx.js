// SFX tổng hợp bằng OfflineAudioContext (không cần file): whoosh, pop, impact, tick, thump, gulp, rise, beep, drop.
// Trả về WAV base64 cho tools/render.mjs (hợp đồng __quizAudio). Nhiễu dùng PRNG có seed → render lặp lại giống hệt.
const SR = 48000;

function noiseBuffer(ac, seconds, seed = 7) {
  const buf = ac.createBuffer(1, Math.ceil(seconds * SR), SR);
  const d = buf.getChannelData(0);
  let s = seed >>> 0;
  for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
  return buf;
}

export async function renderSfx(events, total) {
  const ac = new OfflineAudioContext(2, Math.ceil(total * SR), SR);
  const master = ac.createGain();
  master.gain.value = 0.9;
  const comp = ac.createDynamicsCompressor();
  master.connect(comp).connect(ac.destination);
  const noise = noiseBuffer(ac, 2.5);

  const out = (pan = 0) => {
    const p = ac.createStereoPanner();
    p.pan.value = pan;
    p.connect(master);
    return p;
  };
  const env = (g, t, a, d, peak) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  const osc = (type, f0, f1, t, dur, gain, dest, a = 0.004) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, a, dur, gain);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + a + dur + 0.05);
  };
  const burst = (t, dur, gain, type, f0, f1, q, dest, attack = 0.005) => {
    const src = ac.createBufferSource(); src.buffer = noise;
    const flt = ac.createBiquadFilter(); flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(f0, t);
    if (f1) flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); env(g, t, attack, dur, gain);
    src.connect(flt).connect(g).connect(dest);
    src.start(t, (t * 0.37) % 1.5); src.stop(t + attack + dur + 0.05);
  };

  const SYN = {
    whoosh({ t, dur = 0.5, pan = [0, 0], gain = 0.4, low = false }) {
      const p = ac.createStereoPanner();
      p.pan.setValueAtTime(pan[0], t); p.pan.linearRampToValueAtTime(pan[1], t + dur);
      p.connect(master);
      const src = ac.createBufferSource(); src.buffer = noise;
      const flt = ac.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 1.1;
      const [a, b, c] = low ? [180, 900, 220] : [400, 2600, 700];
      flt.frequency.setValueAtTime(a, t);
      flt.frequency.exponentialRampToValueAtTime(b, t + dur * 0.6);
      flt.frequency.exponentialRampToValueAtTime(c, t + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(flt).connect(g).connect(p);
      src.start(t, (t * 0.53) % 1.5); src.stop(t + dur + 0.05);
    },
    pop({ t, f = 500, gain = 0.3 }) {
      const d = out(0);
      osc('sine', f, f * 2.1, t, 0.09, gain, d);
      burst(t, 0.03, gain * 0.25, 'highpass', 3000, 0, 0.7, d);
    },
    impact({ t, gain = 0.9 }) {
      const d = out(0);
      osc('sine', 110, 38, t, 0.55, gain, d);
      burst(t, 0.22, gain * 0.7, 'lowpass', 2400, 300, 0.8, d, 0.002);
      osc('triangle', 520, 180, t, 0.12, gain * 0.25, d);
    },
    thump({ t, gain = 0.5 }) {
      const d = out(0);
      osc('sine', 90, 45, t, 0.32, gain, d);
      burst(t, 0.05, gain * 0.25, 'bandpass', 1800, 0, 1, d);
    },
    tick({ t, gain = 0.2 }) { osc('square', 2100, 0, t, 0.018, gain * 0.5, out(0.15), 0.001); },
    gulp({ t, f = 260, gain = 0.12 }) { osc('sine', f, f * 0.55, t, 0.11, gain, out(0.3)); },
    rise({ t, dur = 1, f0 = 200, f1 = 600, gain = 0.15 }) {
      const d = out(0);
      const o = ac.createOscillator(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      lfo.frequency.value = 7; lg.gain.value = f0 * 0.03; lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(d); o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    },
    beep({ t, f = 880, gain = 0.22 }) {
      const d = out(0);
      osc('sine', f, 0, t, 0.22, gain, d, 0.006);
      osc('sine', f * 2, 0, t, 0.12, gain * 0.2, d, 0.006);
    },
    drop({ t, gain = 0.7 }) {
      const d = out(0);
      osc('sine', 70, 32, t, 1.6, gain, d, 0.01);
      burst(t, 1.2, gain * 0.25, 'lowpass', 900, 120, 0.7, d, 0.01);
    },
  };
  for (const ev of events) if (ev.t >= 0 && ev.t < total) SYN[ev.type](ev);

  const buf = await ac.startRendering();
  const n = buf.length, ch = 2;
  const bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
  dv.setUint32(24, SR, true); dv.setUint32(28, SR * ch * 2, true); dv.setUint16(32, ch * 2, true);
  dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  for (let i = 0, o = 44; i < n; i++) {
    for (const s0 of [L[i], R[i]]) { const s = Math.max(-1, Math.min(1, s0)); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
