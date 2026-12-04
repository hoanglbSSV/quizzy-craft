/* Lõi dựng video XLINK: một master timeline GSAP (paused) + các hàm tick(t) thuần theo thời gian.
   Mọi ngẫu nhiên dùng PRNG có seed; âm thanh SFX được lên lịch theo mốc tuyệt đối rồi dựng offline. */
(() => {
  const T = window.XL_TL;
  const $ = (s, p = document) => p.querySelector(s);
  const stage = $('#stage');
  gsap.ticker.lagSmoothing(0);
  const tl = gsap.timeline({ paused: true });

  let seed = 20261112;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000; };
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const easeIO = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const el = (html, parent) => {
    const d = document.createElement('div'); d.innerHTML = html.trim();
    const n = d.firstElementChild; [...d.children].forEach((c) => (parent || stage).appendChild(c)); return n;   // nhiều phần tử gốc: gắn hết, trả về cái đầu
  };
  const hide = (...els) => els.flat().forEach((e) => gsap.set(e, { autoAlpha: 0 }));
  // hiện: from → trạng thái bình thường (x,y,scale = 0/1 trừ khi `to` ghi đè)
  const appear = (e, t, from = {}, to = {}) => {
    hide(e);
    tl.fromTo(e, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: .6, ease: 'expo.out', immediateRender: false, ...to }, t);
  };
  const vanish = (e, t, to = {}) => tl.to(e, { autoAlpha: 0, duration: .4, ease: 'power2.in', ...to }, t);
  const show = (e, t0, t1) => { gsap.set(e, { visibility: 'hidden' }); tl.set(e, { visibility: 'visible' }, t0); if (t1 != null) tl.set(e, { visibility: 'hidden' }, t1); };
  // chữ trượt lên trong khung ẩn (kinetic type)
  const kw = (text, parent, css) => {
    const box = el(`<div class="kw" style="position:absolute;${css || ''}"><span>${text}</span></div>`, parent);
    gsap.set(box.firstChild, { yPercent: 140 }); box.sp = box.firstChild; return box;
  };
  const kwIn = (k, t, d = .7) => tl.fromTo(k.sp, { yPercent: 140 }, { yPercent: 0, duration: d, ease: 'expo.out', immediateRender: false }, t);
  const kwOut = (k, t) => tl.to(k.sp, { yPercent: -140, duration: .45, ease: 'power3.in' }, t);

  /* ---------- cảnh ---------- */
  const scene = (id, light) => {
    const s = document.createElement('section'); s.id = id; s.className = 'scene' + (light ? ' light' : '');
    stage.insertBefore(s, $('#grain')); return s;
  };

  /* ---------- tick ---------- */
  const ticks = [];
  const onTick = (fn) => ticks.push(fn);

  /* ---------- SFX (lên lịch tuyệt đối, dựng offline) ---------- */
  const SFX = [];
  const sfx = (t, name, o) => { SFX.push({ t, name, o: o || {} }); };
  const renderSfx = async () => {
    const sr = 48000, ac = new OfflineAudioContext(2, Math.ceil(sr * (T.TOTAL + 1)), sr);
    const master = ac.createGain(); master.gain.value = 0.8;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    let ns = 987654321; const nr = () => { ns = (ns * 1664525 + 1013904223) >>> 0; return ns / 4294967296; };
    const tone = (t, f, d, o = {}) => {
      const { type = 'sine', gain = .3, to = null, at = .012 } = o;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t); if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      osc.connect(g).connect(master); osc.start(t); osc.stop(t + d + .05);
    };
    const noise = (t, d, o = {}) => {
      const { gain = .2, type = 'bandpass', f = 1000, to = null, q = 1, rise = 0 } = o;
      const len = Math.max(1, Math.floor(sr * d)), buf = ac.createBuffer(1, len, sr), dd = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
      if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      const g = ac.createGain();
      if (rise) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + d * rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      else { g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      src.connect(fl).connect(g).connect(master); src.start(t);
    };
    const V = {
      pop: (t) => tone(t, 380, .11, { gain: .30, to: 900 }),
      click: (t) => { tone(t, 1800, .04, { type: 'square', gain: .10 }); noise(t, .03, { gain: .15, f: 4000 }); },
      tick: (t) => tone(t, 1300, .03, { type: 'square', gain: .06 }),
      whoosh: (t, o) => noise(t, o.d || .55, { gain: .24, f: 400, to: 4200, q: .8, rise: .45 }),
      ding: (t) => { tone(t, 1320, .7, { gain: .22 }); tone(t + .02, 1980, .55, { gain: .14 }); },
      glitch: (t) => { noise(t, .07, { gain: .22, type: 'highpass', f: 3000 }); tone(t, 220, .08, { type: 'sawtooth', gain: .06, to: 90 }); },
      paper: (t) => { for (let i = 0; i < 4; i++) noise(t + i * .07, .12, { gain: .09, f: 3200 + i * 300, q: .6 }); },
      riser: (t, o) => noise(t, o.d || 4, { gain: .30, f: 250, to: 7000, q: .9, rise: .95 }),
      hit: (t) => { tone(t, 90, .9, { gain: .7, to: 38 }); noise(t, .6, { gain: .30, type: 'lowpass', f: 800 }); },
      sparkle: (t) => [2400, 3100, 4000].forEach((f, i) => tone(t + i * .05, f, .25, { gain: .06 })),
      beat: (t) => tone(t, 70, .22, { gain: .35, to: 48 }),
    };
    for (const e of SFX) if (V[e.name] && e.t >= 0 && e.t < T.TOTAL) V[e.name](e.t, e.o);
    const buf = await ac.startRendering();
    const n = buf.length, ch = buf.numberOfChannels;
    const bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  // vị trí/kích thước (bỏ qua transform) của phần tử so với `root`
  const pos = (e, root) => { let x = 0, y = 0, n = e; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y, w: e.offsetWidth, h: e.offsetHeight, cx: x + e.offsetWidth / 2, cy: y + e.offsetHeight / 2 }; };
  window.XL = { pos, T, tl, stage, $, el, rnd, hash, clamp, lerp, easeOut, easeIO, fmt, hide, appear, vanish, show, kw, kwIn, kwOut, scene, ticks, onTick, sfx, renderSfx, SFX };
})();
