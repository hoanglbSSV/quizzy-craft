/* =====================================================================
   Minecraft Brain Challenge — engine cho video 5 phút có 3 thể loại câu hỏi, mỗi thể loại một phong cách:
     character = đoán nhân vật qua ảnh bị che bằng lưới 5x5 (xanh lam, thẻ chân dung, tim đếm ngược)
     odd       = tìm ô khác biệt trong lưới ảnh (vàng cam, ô inventory đánh số, thanh XP)
     memory    = nhớ block rồi tìm block vừa biến mất (tím hồng, thẻ bài, viên ngọc đếm ngược)
   Dữ liệu: videos/minecraft-mixed-quiz.js. Chỉ bản ngang 1920x1080.
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __quizDone.
   Quy tắc render xác định: không dùng Date/Math.random ngoài hàm có sẵn; mọi chờ đợi qua waitTo/later.
   ===================================================================== */
(() => {
  'use strict';
  const D = window.QUIZ_DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);
  const FLAG = (k) => params.get(k) === '1';
  const RENDER = !!window.__RENDER;
  const LAND = params.get('format') !== 'shorts';           // shorts = dọc 1080x1920, còn lại = ngang 1920x1080
  const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
  document.body.classList.add(LAND ? 'land' : 'port');
  const U = (p) => '../../' + p;                                  // đường dẫn dữ liệu tính từ thư mục gốc dự án
  const BLK = (n) => 'images/minecraft-blocks/' + n + '.png';

  /* ---------------- Scale stage vừa cửa sổ ---------------- */
  const stage = $('#stage');
  stage.style.setProperty('--w', W + 'px'); stage.style.setProperty('--h', H + 'px');
  const fit = () => stage.style.setProperty('--s', Math.min(innerWidth / W, innerHeight / H));
  addEventListener('resize', fit); fit();

  /* ---------------- SFX bằng WebAudio (dựng offline khi render) ---------------- */
  const sfx = (() => {
    let ac = null, master = null, muted = FLAG('mute'), offline = false;
    const nowS = () => (offline ? performance.now() / 1000 : ac.currentTime);
    const init = (totalSec = 60) => {
      try {
        if (!ac) {
          if (RENDER) { offline = true; ac = new OfflineAudioContext(2, Math.ceil(48000 * (totalSec + 1)), 48000); }
          else ac = new (window.AudioContext || window.webkitAudioContext)();
          master = ac.createGain(); master.gain.value = 0.8;
          const comp = ac.createDynamicsCompressor();
          master.connect(comp); comp.connect(ac.destination);
        }
        if (!offline && ac.state === 'suspended') ac.resume();
      } catch (err) { ac = null; console.warn('Audio unavailable:', err); }
    };
    const renderWav = async () => {
      if (!offline || !ac) return null;
      const buf = await ac.startRendering();
      const n = buf.length, ch = buf.numberOfChannels, sr = buf.sampleRate;
      const bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
      const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
      wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
      dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
      dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true);
      dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
      const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
      let o = 44;
      for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
        const s = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
      }
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      return btoa(bin);
    };
    const tone = (f, when, dur, o = {}) => {
      if (!ac || muted) return;
      const { type = 'sine', gain = 0.3, to = null } = o;
      const t = nowS() + when;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(master); osc.start(t); osc.stop(t + dur + 0.05);
    };
    const noise = (when, dur, o = {}) => {
      if (!ac || muted) return;
      const { gain = 0.2, type = 'bandpass', f = 1000, to = null, q = 1 } = o;
      const t = nowS() + when;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q;
      fl.frequency.setValueAtTime(f, t);
      if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
      const g = ac.createGain();
      g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(fl).connect(g).connect(master); src.start(t);
    };
    return {
      init, renderWav,
      toggleMute() { muted = !muted; return muted; },
      pop(w = 0) { tone(380, w, 0.11, { type: 'sine', gain: 0.35, to: 900 }); },
      tick(w = 0, hi = false) { tone(hi ? 1500 : 1000, w, 0.05, { type: 'square', gain: 0.1 }); },
      beat(w = 0) { tone(660, w, 0.16, { type: 'triangle', gain: 0.3 }); tone(990, w + 0.02, 0.12, { type: 'sine', gain: 0.12 }); },   // 4 nhịp rõ của cảnh nhớ
      whoosh(w = 0) { noise(w, 0.35, { gain: 0.22, f: 400, to: 3500, q: 0.8 }); },
      ding(w = 0) { tone(880, w, 0.6, { gain: 0.3 }); tone(1320, w + 0.07, 0.7, { gain: 0.22 }); },
      tada(w = 0) {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, w + i * 0.09, 0.28, { type: 'triangle', gain: 0.26 }));
        tone(1046, w + 0.4, 0.8, { type: 'triangle', gain: 0.28 }); tone(1318, w + 0.4, 0.8, { type: 'sine', gain: 0.16 });
      },
      done(w = 0) {                                           // âm hoàn thành cho câu cuối
        [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, w + i * 0.11, 0.4, { type: 'triangle', gain: 0.26 }));
        tone(1046, w + 0.7, 1.2, { type: 'sine', gain: 0.2 }); tone(2093, w + 0.7, 1.0, { type: 'sine', gain: 0.1 });
      },
      applause(w = 0, secs = 3) {
        for (let i = 0; i < 90; i++) noise(w + Math.random() * secs, 0.02 + Math.random() * 0.04, { type: 'highpass', f: 1200 + Math.random() * 1800, gain: 0.1 * (1 - i / 140) });
        noise(w, secs, { type: 'bandpass', f: 2500, q: 0.4, gain: 0.04 });
      }
    };
  })();

  /* ---------------- Confetti / pháo hoa (canvas) ---------------- */
  const cv = $('#fx'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
  let parts = [];
  const COLS = ['#ffe34d', '#5de3ff', '#ff7ad9', '#7dff8a', '#ff8a3d', '#ffffff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const CF = LAND ? { char: [520, 520], odd: [520, 540], mem: [960, 420] } : { char: [540, 640], odd: [540, 700], mem: [540, 700] };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function confetti(x, y, n = 100) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(10, 28);
      parts.push({ k: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.55, w: rnd(14, 28), h: rnd(8, 15), r: rnd(0, 6), vr: rnd(-0.3, 0.3), life: 0, max: rnd(70, 120), col: pick(COLS) });
    }
  }
  function firework(x, y) {
    const col = pick(COLS), n = 70;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, v = rnd(6, 18);
      parts.push({ k: 'f', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.25, w: rnd(8, 14), life: 0, max: rnd(45, 75), col: i % 3 ? col : pick(COLS) });
    }
  }
  function rain(n = 80) {
    for (let i = 0; i < n; i++) parts.push({ k: 'c', x: rnd(0, W), y: rnd(-400, -20), vx: rnd(-3, 3), vy: rnd(6, 14), g: 0.2, w: rnd(14, 26), h: rnd(8, 14), r: rnd(0, 6), vr: rnd(-0.25, 0.25), life: 0, max: 200, col: pick(COLS) });
  }
  let lastT = performance.now();
  (function loop(now) {
    const dt = Math.min(2.5, (now - lastT) / 16.667); lastT = now;
    cx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life < p.max && p.y < H + 200);
    for (const p of parts) {
      p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= p.k === 'f' ? 0.97 : 0.99;
      const alpha = Math.max(0, Math.min(1, (p.max - p.life) / 25));
      cx.globalAlpha = alpha; cx.fillStyle = p.col;
      if (p.k === 'c') { p.r += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore(); }
      else { const sz = Math.round(p.w * (0.5 + alpha * 0.6)); cx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz); }
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })(lastT);

  /* ---------------- Timeline helpers ---------------- */
  let runId = 0, t0 = 0;
  const CANCEL = Symbol('cancel');
  const sceneBox = $('#scene');
  const waitTo = (sec, id) => new Promise((res, rej) => {
    setTimeout(() => (id === runId ? res() : rej(CANCEL)), Math.max(0, t0 + sec * 1000 - performance.now()));
  });
  const later = (ms, fn) => { const id = runId; setTimeout(() => id === runId && fn(), ms); };
  const mount = (html) => { sceneBox.innerHTML = html; return sceneBox.firstElementChild; };
  const log = (name, sec) => { if (FLAG('debug')) console.log(`[${sec.toFixed(2)}s] ${name}`); };

  /* ---------------- Tiện ích ---------------- */
  const TM = D.timing, CNT = TM.count || 8, MEM = Object.assign({ label: 2, memorize: 4, guess: 4 }, TM.memory), ROUNDS = D.rounds, Q = D.questions, N = Q.length;
  const LETTERS = ['A', 'B', 'C'];
  const LETTER_COLORS = ['#e8453c', '#3b82f0', '#f0b400'];
  const per = (v, q) => (typeof v === 'object' ? v[q.type] : v);          // timing có thể là số hoặc { character, odd, memory }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const prng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
  const TYPE = {
    character: { label: 'GUESS THE CHARACTER', short: 'GUESS',    color: '#2ea8ff', icon: 'face' },
    odd:       { label: 'SPOT THE ODD ONE',    short: 'SPOT',     color: '#ffb800', icon: 'eye' },
    memory:    { label: 'MEMORY CHALLENGE',     short: 'REMEMBER', color: '#b45cff', icon: 'card' }
  };

  /* ---------------- Texture + icon pixel-art vẽ bằng canvas (không cần file) ---------------- */
  const cvURL = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return c.toDataURL(); };
  const grid = (rows, pal) => (g) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  const HEART = ['.###.###.', '#wwr#rrr#', '#wrrrrrr#', '#rrrrrrr#', '.#rrrrr#.', '..#rrr#..', '...#r#...', '....#....'];
  const ICON = {
    heart: cvURL(9, 8, grid(HEART, { '#': '#1a0a0a', r: '#ee2a35', w: '#ffb3b8' })),
    heartOff: cvURL(9, 8, grid(HEART, { '#': '#1a1a1a', r: '#4a4a4a', w: '#6a6a6a' })),
    face: cvURL(8, 8, grid(['hhhhhhhh', 'hhhhhhhh', 'hssssssh', 'ssssssss', 'swpsspws', 'ssssssss', 'sssbbsss', 'ssbbbbss'],
      { h: '#4a3220', s: '#c4906b', w: '#fff', p: '#3b2f8f', b: '#7a4f33' })),
    card: cvURL(8, 10, grid(['.######.', '#wwwwww#', '#wpppww#', '#wwwpww#', '#wwppww#', '#wwwwww#', '#wwppww#', '#wwwwww#', '#wwwwww#', '.######.'],
      { '#': '#2a1050', w: '#ffffff', p: '#8a2be2' })),
    eye: cvURL(11, 11, (g) => {
      for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
        const d = Math.hypot(x - 4, y - 4);
        if (d < 3.4) { g.fillStyle = (x === 2 || x === 3) && y === 2 ? '#fff' : '#9fe6ff'; g.fillRect(x, y, 1, 1); }
        else if (d < 4.6) { g.fillStyle = '#5a3a12'; g.fillRect(x, y, 1, 1); }
      }
      g.fillStyle = '#5a3a12'; [[7, 7], [8, 7], [7, 8], [8, 8], [9, 9], [10, 9], [9, 10], [10, 10], [8, 9], [9, 8]].forEach(([x, y]) => g.fillRect(x, y, 1, 1));
    }),
    gem: cvURL(8, 8, grid(['..####..', '.#wcccc#'.slice(0, 8), '#wccdccc', '#ccdccdc', '#cdccdcc', '.#cdcc#.', '..#cc#..', '...##...'],
      { '#': '#0a2a30', w: '#d8ffff', c: '#4be3f0', d: '#1fb5c4' }))
  };
  const ico = (n, cls = '') => `<img class="ico ${cls}" src="${ICON[n]}" alt="">`;

  function mkTex(name, base, o = {}) {
    const url = cvURL(16, 16, (g) => {
      const r = prng(hash(name)), b = rgbOf(base), v = o.v ?? 0.25, sp = o.spot && rgbOf(o.spot.c);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        let f = 1 - v / 2 + r() * v, col = b;
        if (sp && r() < o.spot.p) col = sp;
        if (o.band && y % o.band === 0) f *= o.bandF ?? 0.75;
        g.fillStyle = `rgb(${col.map((k) => clamp(Math.round(k * f), 0, 255)).join(',')})`; g.fillRect(x, y, 1, 1);
      }
    });
    stage.style.setProperty('--tx-' + name, `url(${url})`);
  }
  mkTex('grass', '#62b83c', { v: 0.35, spot: { c: '#43932a', p: 0.18 } });
  mkTex('dirt', '#8a6342', { v: 0.3, spot: { c: '#5e3f27', p: 0.2 } });
  mkTex('stone', '#8f8f8f', { v: 0.28, spot: { c: '#666', p: 0.12 } });
  mkTex('end', '#e6e9ac', { v: 0.2, spot: { c: '#c8cc84', p: 0.15 } });
  mkTex('obsidian', '#1a1030', { v: 0.3, spot: { c: '#4a22a0', p: 0.12 } });
  mkTex('planks', '#b88a50', { v: 0.14, band: 4, bandF: 0.72 });
  mkTex('tile', '#8c8c8c', { v: 0.3, spot: { c: '#6b6b6b', p: 0.16 } });

  /* ---------------- Nền ---------------- */
  const bgEl = $('#bg');
  const mk = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; bgEl.appendChild(e); return e; };
  mk('b-rays'); mk('b-checker');
  mk('b-spark', Array.from({ length: 26 }, (_, i) => {
    const r = prng(i * 977 + 5);
    return `<i style="left:${Math.round(r() * 1880)}px;top:${Math.round(r() * 1000)}px;--z:${8 + Math.round(r() * 3) * 6}px;--d:${(-r() * 4).toFixed(2)}s;--t:${(2.4 + r() * 2.4).toFixed(2)}s"></i>`;
  }).join(''));
  mk('b-clouds', [[70, 1, 90, 0], [300, 0.8, 70, -28], [560, 1.1, 110, -55], [180, 0.7, 60, -12]]
    .map(([y, k, t, d]) => `<div class="cloud" style="--y:${y}px;--k:${k};--t:${t}s;--d:${d}s"></div>`).join(''));
  const groundEl = mk('b-ground');
  const GROUND = { 1: ['grass', 'dirt'], 2: ['stone', 'stone'], 3: ['end', 'obsidian'] };
  // kind: character | odd | memory | sky | round1..3
  function applyBg(kind, round = 1) {
    bgEl.className = 'bg-' + kind;
    const g = GROUND[round] || GROUND[1];
    groundEl.style.backgroundImage = `var(--tx-${g[0]}),var(--tx-${g[1]})`;
    bgEl.dataset.round = round;
  }

  /* ---------------- Ảnh: preload + placeholder (thiếu file -> ô pixel màu) ---------------- */
  const imgCache = {};
  function visual(src, name) {
    const im = src && imgCache[src];
    if (im) { const e = im.cloneNode(); e.className = 'vi'; return e; }
    const c = document.createElement('canvas'); c.width = c.height = 16; c.className = 'vi';
    const g = c.getContext('2d'), r = prng(hash(name || src || 'x')), base = [140 + (hash(name || 'a') % 90), 120 + (hash(name || 'b') % 100), 130 + (hash(name || 'c') % 90)];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const f = 0.72 + r() * 0.5; g.fillStyle = `rgb(${base.map((v) => clamp(Math.round(v * f), 0, 255)).join(',')})`; g.fillRect(x, y, 1, 1); }
    return c;
  }
  const V = (src, name = '', style = '', cls = '') => `<span class="v ${cls}" data-src="${src || ''}" data-name="${esc(name)}" style="${style}"></span>`;
  const hydrate = (root) => { $$('.v', root).forEach((el) => { if (!el.firstChild) el.appendChild(visual(el.dataset.src, el.dataset.name)); }); return root; };
  const blockV = (n, style = '', cls = '') => V(BLK(n), n, style, cls);

  /* ---------------- Dựng timeline phẳng ---------------- */
  const items = [];
  items.push({ id: 'hook', kind: 'hook', dur: TM.hook });
  if (TM.round1Card) items.push({ id: 'round1', kind: 'round', round: 1, dur: TM.round1Card });
  { let prev = 1;
    Q.forEach((q, i) => {
      if (TM.round && q.round !== prev) { items.push({ id: 'round' + q.round, kind: 'round', round: q.round, dur: TM.round }); prev = q.round; }
      items.push({ id: 'q' + (i + 1), kind: 'q', q, i, dur: per(TM.question, q) });
      items.push({ id: 'a' + (i + 1), kind: 'a', q, i, dur: per(TM.answer, q) });
    }); }
  items.push({ id: 'outro', kind: 'outro', dur: TM.outro });
  let TOTAL = 0; items.forEach((it) => { it.start = TOTAL; TOTAL += it.dur; });
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = items.map((it) => ({ id: it.id, start: it.start }));

  /* ---------------- Kiểm tra dữ liệu (cảnh báo trong console) ---------------- */
  Q.forEach((q, i) => {
    const bad = (m) => console.error(`Câu ${i + 1}: ${m}`);
    if (q.type !== 'odd' && (q.choices.length !== 3 || !(q.correct >= 0 && q.correct < 3))) bad('cần đúng 3 lựa chọn và correct 0..2');
    if (q.type === 'odd') { const n = q.grid[0] * q.grid[1]; if (!(q.odd >= 1 && q.odd <= n)) bad(`ô lẻ ${q.odd} nằm ngoài lưới ${n} ô`); }
    if (q.type === 'memory') {
      const miss = q.set.filter((s) => !q.after.includes(s));
      if (miss.length !== 1 || q.after.length !== q.set.length - 1 || q.after.some((a) => !q.set.includes(a))) bad('bộ sau phải thiếu đúng 1 block của bộ trước');
      else if (q.choices[q.correct].toLowerCase().replace(/ /g, '-') !== miss[0] && q.choices[q.correct] !== miss[0]) {
        const norm = (s) => s.toLowerCase().replace(/block of /, 'block-of-').replace(/ /g, '-');
        if (norm(q.choices[q.correct]) !== miss[0]) bad(`đáp án "${q.choices[q.correct]}" không khớp block biến mất "${miss[0]}"`);
      }
    }
    if (q.type === 'character') {
      const o = q.mask.open, all = [...o[0], ...o[1]];
      if (new Set(all).size !== all.length) bad('mask: ô trùng nhau giữa 2 giai đoạn');
    }
  });

  /* ---------------- Thành phần dùng chung ---------------- */
  const chipHTML = (q) => {
    const T = TYPE[q.type], R = ROUNDS[q.round - 1];
    return `<div class="hd"><div class="tchip" style="--tc:${T.color}">${ico(T.icon)}<span>${T.label}</span></div>
      <div class="hr"><div class="rchip" style="--rc:${R.color}">ROUND ${q.round} · ${R.name}</div>
      <div class="qn">QUESTION ${pad2(Q.indexOf(q) + 1)}/${pad2(N)}</div></div></div>`;
  };
  const choicesHTML = (q, cls) => `<div class="choices ${cls}">${q.choices.map((c, i) =>
    `<div class="choice ${c.length > 11 ? 'sm' : ''}" data-i="${i}" style="--lc:${LETTER_COLORS[i]};--d:${0.35 + i * 0.12}s"><b>${LETTERS[i]}</b><span>${esc(c)}</span></div>`).join('')}</div>`;
  const timerHTML = (kind, n, withNum = true) => `<div class="tm ${kind}">${withNum ? `<div class="tn">${n}</div>` : ''}<div class="tps">${Array.from({ length: n }, (_, i) =>
    `<i class="tp" style="--i:${i}">${kind === 'hearts' ? `<img src="${ICON.heart}" alt="">` : kind === 'gems' ? `<img src="${ICON.gem}" alt="">` : ''}</i>`).join('')}</div></div>`;

  // đếm ngược n giây bắt đầu tại giây tuyệt đối `start`
  async function countdown(root, n, start, w) {
    const num = $('.tn', root), pips = $$('.tm .tp', root);
    for (let i = 0; i < n; i++) {
      await w(start + i);
      const left = n - i;
      if (num) { num.textContent = left; num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick'); }
      pips.forEach((p, k) => p.classList.toggle('off', k >= left));
      sfx.tick(0, true);
      if (left <= 3) sfx.tick(0.5);
    }
  }
  const markChoices = (root, q) => $$('.choice', root).forEach((c) => c.classList.add(+c.dataset.i === q.correct ? 'right' : 'wrong'));
  const sceneIn = (root, ...fx) => { sfx.whoosh(0); sfx.pop(0.1); fx.forEach((f) => f()); return root; };

  /* =====================================================================
     1) CHARACTER — thẻ chân dung + lưới che 5x5
     ===================================================================== */
  function charHTML(q) {
    const open0 = new Set(q.mask.open[0]);
    const tiles = Array.from({ length: 25 }, (_, k) => `<i class="t ${open0.has(k) ? 'gone' : ''}" data-k="${k}"><u>?</u></i>`).join('');
    return `<div class="zs q-char">${chipHTML(q)}
      <div class="pcard"><div class="pc-h">${ico('face')}<span>WHO AM I?</span></div>
        <div class="pc-img" style="--panel:${q.panel || '#d6ecff'}">${V(q.image, q.name)}<div class="mask">${tiles}</div></div>
        <div class="pc-f"><span class="nm">???</span></div><i class="pin"></i></div>
      <div class="cprompt">${esc(D.prompts.character)}</div>
      ${timerHTML('hearts', CNT)}
      ${choicesHTML(q, 'cc')}
      <div class="done18" style="display:none">${N}/${N} QUESTIONS COMPLETE</div></div>`;
  }
  async function charQ(it, T, w) {
    const q = it.q;
    const root = hydrate(mount(charHTML(q)));
    sceneIn(root, () => q.choices.forEach((_, i) => sfx.pop(0.35 + i * 0.12)));
    later((TM.countdownStart + CNT / 2) * 1000, () => {            // nửa thời gian đếm (landscape: giây 6): bỏ thêm ô che
      q.mask.open[1].forEach((k, j) => { const t = $(`.t[data-k="${k}"]`, root); if (t) { t.style.animationDelay = (j * 0.06) + 's'; t.classList.add('open'); } });
      sfx.pop(0); sfx.pop(0.12);
    });
    await countdown(root, CNT, T + TM.countdownStart, w);
  }
  function charA(it) {
    const q = it.q, root = $('.q-char');
    $$('.t', root).forEach((t, j) => { if (!t.classList.contains('gone') && !t.classList.contains('open')) { t.style.animationDelay = (j * 0.025) + 's'; t.classList.add('open'); } });
    markChoices(root, q); root.classList.add('revealed');
    $('.nm', root).textContent = q.name.toUpperCase();
    sfx.ding(); sfx.tada(0.05); confetti(CF.char[0], CF.char[1], 100);
    if (q.final) finalFx(root);
  }

  /* =====================================================================
     2) ODD — lưới ảnh, một ô khác
     ===================================================================== */
  const ODD_S = LAND ? { 3: 236, 4: 180 } : { 3: 250, 4: 200 };
  function oddHTML(q) {
    const [rows, cols] = q.grid, S = ODD_S[rows] || 180, n = rows * cols;
    const cells = Array.from({ length: n }, (_, k) => {
      const odd = k + 1 === q.odd;
      return `<div class="cell ${odd ? 'odd' : ''}" data-n="${k + 1}"><div class="im" style="width:${S}px;height:${S}px">${V(odd ? q.oddImage : q.image, odd ? 'odd' : 'base')}</div><div class="tag">${k + 1}</div></div>`;
    }).join('');
    const z = q.zoom, zs = `width:${z.k * 100}%;height:${z.k * 100}%;left:${(0.5 - z.x * z.k) * 100}%;top:${(0.5 - z.y * z.k) * 100}%`;
    const box = (src, label, cls) => `<div class="zb ${cls}"><div class="zbi">${V(src, label, zs)}${cls === 'bad' ? `<i class="ring" style="left:${(0.5 + ((z.mark ? z.mark.x : z.x) - z.x) * z.k) * 100}%;top:${(0.5 + ((z.mark ? z.mark.y : z.y) - z.y) * z.k) * 100}%"></i>` : ''}${q.guide ? '<i class="guide"></i>' : ''}</div><b>${label}</b></div>`;
    return `<div class="zs q-odd">${chipHTML(q)}
      <div class="gpanel"><div class="grid" style="grid-template-columns:repeat(${cols},${S}px)">${cells}</div></div>
      <div class="rcol">
        <div class="osign">${ico('eye')}<div><b>${esc(D.prompts.odd)}</b><span>WHICH NUMBER?</span></div></div>
        ${q.edited ? '<div class="onote">ONE PICTURE WAS EDITED</div>' : ''}
        ${timerHTML('xp', CNT)}
        <div class="oans"><div class="ok">FOUND IT!</div><div class="onum">NUMBER ${q.odd}</div></div>
        <div class="cmp">${box(q.oddImage, q.names[0], 'bad')}${box(q.image, q.names[1], 'good')}</div>
      </div></div>`;
  }
  async function oddQ(it, T, w) {
    const root = hydrate(mount(oddHTML(it.q)));
    sceneIn(root, () => { for (let i = 0; i < 5; i++) sfx.pop(0.3 + i * 0.08); });
    await countdown(root, CNT, T + TM.countdownStart, w);
  }
  function oddA(it) {
    const q = it.q, root = $('.q-odd');
    root.classList.add('revealed');
    sfx.ding(); sfx.tada(0.05);
    confetti(CF.odd[0], CF.odd[1], 90); firework(rnd(0.15 * W, 0.8 * W), rnd(0.15 * H, 0.4 * H));
    if (q.final) finalFx(root);
  }

  /* =====================================================================
     3) MEMORY — thẻ block trên kệ, rồi một block biến mất
     ===================================================================== */
  const nameOf = (s) => s.replace(/-/g, ' ').toUpperCase();
  function shelfHTML(names, { still = false, miss = null } = {}) {
    const n = names.length, six = n === 6, cs = LAND ? (six ? 250 : n === 5 ? 292 : 332) : (six ? 250 : n === 5 ? 250 : 330);
    return `<div class="shelf ${six ? 'two' : ''} ${still ? 'still' : ''}" style="--cs:${cs}px">${names.map((nm, i) =>
      `<div class="mcard ${miss === nm ? 'miss' : miss ? 'dim' : ''}" style="--d:${0.05 + i * 0.1}s">${blockV(nm)}${miss === nm ? '<em>?</em>' : ''}</div>`).join('')}</div>`;
  }
  function memHTML(q) {
    return `<div class="zs q-mem">${chipHTML(q)}
      <div class="mbanner big"><span>MEMORIZE!</span></div>
      <div class="shelfwrap"></div>
      ${timerHTML('gems', MEM.memorize, false)}
      ${choicesHTML(q, 'mc')}
      <div class="done18" style="display:none">${N}/${N} QUESTIONS COMPLETE</div></div>`;
  }
  async function memQ(it, T, w) {
    const q = it.q;
    const root = hydrate(mount(memHTML(q)));
    sceneIn(root);
    const wrap = $('.shelfwrap', root), banner = $('.mbanner', root);
    await w(T + MEM.label);                                       // hiện bộ block đầy đủ (landscape: giây 2, đúng 4 giây), không hiệu ứng thêm
    wrap.innerHTML = shelfHTML(q.set); hydrate(wrap);
    banner.classList.remove('big'); root.classList.add('memorize');
    sfx.pop(0); sfx.whoosh(0);
    for (let i = 0; i < MEM.memorize; i++) {
      await w(T + MEM.label + i);
      $$('.tm .tp', root).forEach((p, k) => p.classList.toggle('off', k >= MEM.memorize - i));
      sfx.beat(0);
    }
    const g0 = T + MEM.label + MEM.memorize;
    await w(g0);                                                  // đổi ngay sang bộ còn lại (chỉ pop + chữ)
    wrap.innerHTML = shelfHTML(q.after, { still: true }); hydrate(wrap);
    $('span', banner).textContent = "WHAT'S MISSING?";
    root.classList.remove('memorize'); root.classList.add('guess');
    if (MEM.guess !== MEM.memorize) $('.tm .tps', root).innerHTML = Array.from({ length: MEM.guess }, (_, i) => `<i class="tp" style="--i:${i}"><img src="${ICON.gem}" alt=""></i>`).join('');
    $$('.tm .tp', root).forEach((p) => p.classList.remove('off'));
    $('.tm', root).insertAdjacentHTML('afterbegin', `<div class="tn">${MEM.guess}</div>`);
    sfx.pop(0); q.choices.forEach((_, i) => sfx.pop(0.2 + i * 0.1));
    await countdown(root, MEM.guess, g0, w);
  }
  function memA(it) {
    const q = it.q, root = $('.q-mem');
    const wrap = $('.shelfwrap', root), miss = q.set.find((s) => !q.after.includes(s));
    wrap.innerHTML = shelfHTML(q.set, { still: true, miss }); hydrate(wrap);
    $('span', $('.mbanner', root)).textContent = q.choices[q.correct].toUpperCase();
    root.classList.add('revealed'); markChoices(root, q);
    sfx.ding(); sfx.tada(0.05); confetti(CF.mem[0], CF.mem[1], 100);
    if (q.final) finalFx(root);
  }

  function finalFx(root) {
    const d = $('.done18', root); if (d) d.style.display = '';
    sfx.applause(0.2, 3); sfx.done(0.1);
    later(500, () => rain(90)); later(1400, () => firework(rnd(0.15 * W, 0.85 * W), rnd(0.14 * H, 0.37 * H)));
  }

  /* ---------------- Thẻ chuyển vòng ---------------- */
  function roundScene(r) {
    const R = ROUNDS[r - 1], done = Q.filter((q) => q.round < r).length;
    applyBg('round' + r, r);
    const slots = Array.from({ length: N }, (_, i) => `<i class="${i < done ? 'on' : ''}"></i>`).join('');
    mount(`<div class="zs zround" style="--rc:${R.color}"><div class="zr-box">
      <div class="zr-l">ROUND ${r} — ${R.name}</div><div class="zr-s">${esc(R.sub)}</div>
      <div class="zr-w">ENTERING THE ${R.world.toUpperCase().replace(/^THE /, '')}...</div>
      <div class="zr-bar">${slots}</div><div class="zr-c">${done} / ${N}</div></div></div>`);
    sfx.whoosh(0); sfx.pop(0.15); sfx.pop(0.45); if (r > 1) sfx.tada(0.1);
    later(150, () => confetti(W / 2, H * 0.52, 80));
  }

  /* ---------------- Hook ---------------- */
  async function hookScene(T, w) {
    const Hk = D.hook, ts = D.title;
    applyBg('sky', 1);
    const open0 = new Set(Hk.villagerMask.open[0]);
    const tiles = Array.from({ length: 25 }, (_, k) => `<i class="t ${open0.has(k) ? 'gone' : ''}" data-k="${k}"><u>?</u></i>`).join('');
    const oddIdx = 4;
    const gcells = Array.from({ length: 9 }, (_, k) => `<div class="hc ${k === oddIdx ? 'odd' : ''}">${blockV(k === oddIdx ? 'sand' : 'dirt')}</div>`).join('');
    const bl = Hk.blocks.map((b, i) => `<div class="hm ${i === 2 ? 'gone-later' : ''}">${blockV(b)}</div>`).join('');
    const root = hydrate(mount(`<div class="zs zhook">
      <div class="htitle">${ts.map((t, i) => `<span class="zl" style="--c:${['#fff', '#a9f27d', '#ffd84a'][i]};--d:${i * 0.16}s">${t}</span>`).join('')}</div>
      <div class="hcards">
        <div class="hcard h1" style="--tc:#2ea8ff"><div class="hh">${ico('face')}<span>GUESS</span></div>
          <div class="hbody"><div class="pc-img sm" style="--panel:#d6ecff">${V(Hk.villager, 'villager')}<div class="mask">${tiles}</div></div></div></div>
        <div class="hcard h2" style="--tc:#ffb800"><div class="hh">${ico('eye')}<span>SPOT</span></div>
          <div class="hbody"><div class="hg">${gcells}</div></div></div>
        <div class="hcard h3" style="--tc:#b45cff"><div class="hh">${ico('card')}<span>REMEMBER</span></div>
          <div class="hbody"><div class="hms">${bl}</div></div></div>
      </div>
      <div class="hline"><span>${esc(Hk.line.split(' • ')[0])}</span><i>•</i><span>${esc(Hk.line.split(' • ')[1])}</span></div></div>`));
    sfx.whoosh(0); ts.forEach((_, i) => sfx.pop(i * 0.16));
    later(100, () => confetti(W / 2, LAND ? 400 : 700, 90));
    [0, 1.2, 2.4].forEach((s) => later(s * 1000, () => firework(rnd(0.1 * W, 0.9 * W), rnd(0.08 * H, 0.28 * H))));
    // thẻ hiện đúng lúc lời đọc nhắc tới (hook.mp3 vào 0,1s: "Guess the character," ~2,5s; "spot the odd one," ~3,7s; "remember what's missing" ~5,1s; "Eighteen questions." ~6,8s; "One point each." ~8,0s)
    const show = (cls, at) => later(at * 1000, () => { $('.' + cls, root).classList.add('in'); sfx.pop(0); sfx.whoosh(0); });
    const K = Hk.cues || { h1: 2.5, h2: 3.7, h3: 5.1, line1: 6.8, line2: 8, stage2: 11, odd: 12.5, vanish: 13.8, end: 14.3 };
    show('h1', K.h1); show('h2', K.h2); show('h3', K.h3);
    later(K.line1 * 1000, () => { $('.hline', root).classList.add('in'); sfx.tada(0); confetti(W / 2, LAND ? 960 : 1100, 60); });
    later(K.line2 * 1000, () => { $('.hline', root).classList.add('two'); sfx.pop(0); });
    // 10,5s → 15s: phần minh hoạ chạy tiếp cho không bị đứng hình
    if (K.stage2) later(K.stage2 * 1000, () => { Hk.villagerMask.open[1].forEach((k, j) => { const t = $(`.t[data-k="${k}"]`, root); if (t) { t.style.animationDelay = (j * 0.08) + 's'; t.classList.add('open'); } }); sfx.pop(0); sfx.pop(0.2); });
    if (K.odd) later(K.odd * 1000, () => { $('.hc.odd', root).classList.add('hit'); sfx.ding(); });
    if (K.vanish) later(K.vanish * 1000, () => { $('.hm.gone-later', root).classList.add('vanish'); sfx.pop(0); });
    if (K.end) later(K.end * 1000, () => { sfx.whoosh(0); });
  }

  /* ---------------- Outro ---------------- */
  async function outroScene(T, w) {
    applyBg('sky', 1);
    const O = D.outro.cues || { ranks: 2.3, try: 3.5, sub: 5.7, hand: 8, tap: 8.7, done: 8.95, gone: 9.4, cards: 10.5, final: 17 };
    const ranks = (D.outro.ranks || []).map((r, i) => `<div class="rank" style="--c:${r.color};--d:${i * 0.12}s"><div class="rb">${blockV(r.block)}</div>
      <div class="rt"><b>${r.range}</b><span>${r.name}</span></div></div>`).join('');
    const cards = Object.values(TYPE).map((t, i) => `<div class="ocard" style="--tc:${t.color};--d:${i * 0.15}s">${ico(t.icon)}<span>${t.short}</span></div>`).join('');
    const root = hydrate(mount(`<div class="zs zoutro">
      <div class="osc"><span class="sc1">YOUR SCORE: __ / ${N}</span></div>
      <div class="ranks">${ranks}</div>
      <div class="obanner">${D.outro.ranks ? '<span class="try">TRY AGAIN &amp; BEAT YOUR SCORE!</span>' : ''}<div class="ocards">${cards}</div></div>
      <div class="sub-wrap"><div class="sub-btn"><span class="play"></span><span>SUBSCRIBE</span></div><div class="hand">👆</div></div>
      <div class="ofinal">MORE MINECRAFT CHALLENGES?</div></div>`));
    sfx.whoosh(0); sfx.pop(0.05); sfx.tada(0.1); confetti(W / 2, LAND ? 360 : 500, 100);
    if (D.outro.ranks) {
      await w(T + O.ranks); root.classList.add('s-ranks'); sfx.whoosh(0); [0, 1, 2, 3].forEach((i) => sfx.pop(0.1 + i * 0.12));     // "Check your rank!"
      await w(T + O.try); root.classList.add('s-try'); sfx.pop(0);                                                                  // "Try again and beat your score."
    }
    await w(T + O.sub);                                                                                                           // "Subscribe for more Minecraft challenges!"
    if (!D.outro.ranks) { root.classList.add('s-cards'); sfx.whoosh(0); [0, 1, 2].forEach((i) => sfx.pop(0.1 + i * 0.12)); }
    const btn = $('.sub-btn', root), hand = $('.hand', root);
    btn.classList.add('show'); sfx.pop(0);
    await w(T + O.hand); hand.classList.add('show');
    await w(T + O.tap); hand.classList.remove('show'); hand.classList.add('tap'); sfx.tick(0, true);
    await w(T + O.done); btn.classList.remove('show'); btn.classList.add('done'); btn.innerHTML = '<span>SUBSCRIBED 🔔</span>'; sfx.ding(); confetti(W / 2, LAND ? 800 : 1150, 90);
    await w(T + O.gone); hand.classList.add('gone');
    if (D.outro.ranks) { await w(T + O.cards); root.classList.add('s-cards'); sfx.pop(0); [0, 1, 2].forEach((i) => sfx.pop(0.1 + i * 0.15)); }
    if (O.final) { await w(T + O.final); root.classList.add('s-final'); sfx.whoosh(0); sfx.pop(0.1); }                             // chỉ nhạc + chữ cuối
  }

  /* ---------------- Chạy toàn bộ video ---------------- */
  async function play() {
    const id = ++runId;
    await window.__quizReady;
    if (id !== runId) return;
    t0 = performance.now();
    window.__quizDone = false;
    document.body.classList.add('playing');
    $('#start').classList.add('hidden');
    parts = [];
    const w = (s) => waitTo(s, id);
    try {
      for (const it of items) {
        await w(it.start); log(it.id, it.start);
        if (it.kind === 'hook') await hookScene(it.start, w);
        else if (it.kind === 'round') roundScene(it.round);
        else if (it.kind === 'q') { applyBg(it.q.type, it.q.round); await ({ character: charQ, odd: oddQ, memory: memQ })[it.q.type](it, it.start, w); }
        else if (it.kind === 'a') ({ character: charA, odd: oddA, memory: memA })[it.q.type](it);
        else await outroScene(it.start, w);
      }
      await w(TOTAL); log('END', TOTAL);
      window.__quizDone = true;
      document.dispatchEvent(new Event('quizdone'));
      if (FLAG('loop')) { await new Promise((r) => setTimeout(r, 800)); if (id === runId) play(); }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  /* ---------------- Tải sẵn ảnh + font ---------------- */
  const srcs = new Set();
  Q.forEach((q) => { [q.image, q.oddImage].forEach((s) => s && srcs.add(s)); (q.set || []).concat(q.after || []).forEach((n) => srcs.add(BLK(n))); });
  D.hook.blocks.forEach((b) => srcs.add(BLK(b))); srcs.add(D.hook.villager);
  (D.outro.ranks || []).forEach((r) => srcs.add(BLK(r.block)));
  const preload = () => Promise.all([...srcs].map((src) => new Promise((res) => {
    const img = new Image();
    img.onload = () => { imgCache[src] = img; (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(res); };
    img.onerror = res;
    img.src = U(src);
  })));
  const fontsReady = document.fonts
    ? Promise.all(['40px "Press Start 2P"', 'bold 40px "Silkscreen"'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready) : null;
  window.__quizReady = Promise.all([preload(), fontsReady]);

  window.__quizPlay = () => { sfx.init(TOTAL); play(); };
  window.__quizAudio = () => sfx.renderWav();

  $('#startBtn').addEventListener('click', () => { sfx.init(TOTAL); play(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); sfx.init(TOTAL); play(); }
    if (e.key === 'm' || e.key === 'M') sfx.toggleMute();
  });
  applyBg('sky', 1);
  if (FLAG('autoplay') && !RENDER) { sfx.init(TOTAL); play(); }
  if (FLAG('debug')) {
    const d = document.createElement('div'); d.id = 'dbg'; stage.appendChild(d);
    setInterval(() => { d.textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's / ' + TOTAL + 's'; }, 100);
  }
})();
