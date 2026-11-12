/* =====================================================================
   Zoom Quiz (A/B/C) – engine cho video "ảnh phóng to → chọn A/B/C → mở ảnh → công bố"
   Dùng chung khung với app.js (nền, SFX WebAudio, confetti, đồng hồ ảo của tools/render.mjs).
   Dữ liệu: videos/minecraft-zoom-30.js (bản dài) và videos/minecraft-zoom-short.js (bản Shorts).
   Hợp đồng với render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __quizDone.
   ===================================================================== */
(() => {
  'use strict';
  const D = window.QUIZ_DATA;
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const FLAG = (k) => params.get(k) === '1';
  const TITLE_COLORS = ['#ffe34d', '#5de3ff', '#ff7ad9'];

  /* ---------------- Định dạng: shorts 1080x1920 | landscape 1920x1080 ---------------- */
  const RENDER = !!window.__RENDER;               // true khi chạy dưới tools/render.mjs (đồng hồ ảo)
  const LAND = params.get('format') === 'landscape';
  const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
  document.body.classList.toggle('land', LAND);

  /* ---------------- Scale stage vừa cửa sổ ---------------- */
  const stage = $('#stage');
  stage.style.setProperty('--w', W + 'px');
  stage.style.setProperty('--h', H + 'px');
  function fit() {
    stage.style.setProperty('--s', Math.min(innerWidth / W, innerHeight / H));
  }
  addEventListener('resize', fit); fit();

  /* ---------------- Nền: khối vuông bay lên ---------------- */
  (function makeBlocks() {
    const cols = ['#ffe34d', '#5de3ff', '#ff7ad9', '#7dff8a', '#ffffff'];
    const box = $('#blocks');
    for (let i = 0; i < 18; i++) {
      const b = document.createElement('div');
      const size = 70 + Math.random() * 130;
      b.className = 'blk';
      b.style.cssText = `width:${size}px;height:${size}px;left:${Math.random() * (W - 80)}px;` +
        `background:${cols[i % cols.length]};animation-duration:${9 + Math.random() * 9}s;` +
        `animation-delay:${-Math.random() * 18}s`;
      box.appendChild(b);
    }
  })();

  /* ---------------- SFX bằng WebAudio (không cần file) ---------------- */
  const sfx = (() => {
    // Khi render: dùng OfflineAudioContext + đồng hồ ảo => file WAV khớp từng khung hình
    let ac = null, master = null, muted = FLAG('mute'), offline = false;
    const nowS = () => (offline ? performance.now() / 1000 : ac.currentTime);
    const init = (totalSec = 60) => {
      try {
        if (!ac) {
          if (RENDER) { offline = true; ac = new OfflineAudioContext(2, Math.ceil(48000 * (totalSec + 1)), 48000); }
          else ac = new (window.AudioContext || window.webkitAudioContext)();
          master = ac.createGain(); master.gain.value = 0.8;
          const comp = ac.createDynamicsCompressor();          // chống vỡ tiếng khi nhiều âm chồng nhau
          master.connect(comp); comp.connect(ac.destination);
        }
        if (!offline && ac.state === 'suspended') ac.resume();
      } catch (err) { ac = null; console.warn('Audio unavailable:', err); }   // không có audio vẫn chạy hình
    };
    // Xuất toàn bộ SFX đã lên lịch thành WAV (base64) – chỉ dùng khi render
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
      tick(w = 0, hi = false) { tone(hi ? 1500 : 1000, w, 0.05, { type: 'square', gain: 0.12 }); },
      whoosh(w = 0) { noise(w, 0.35, { gain: 0.25, f: 400, to: 3500, q: 0.8 }); },
      ding(w = 0) { tone(880, w, 0.6, { gain: 0.3 }); tone(1320, w + 0.07, 0.7, { gain: 0.22 }); },
      tada(w = 0) {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, w + i * 0.09, 0.28, { type: 'triangle', gain: 0.28 }));
        tone(1046, w + 0.4, 0.8, { type: 'triangle', gain: 0.3 });
        tone(1318, w + 0.4, 0.8, { type: 'sine', gain: 0.18 });
      },
      applause(w = 0, secs = 3) {
        for (let i = 0; i < 90; i++) {
          noise(w + Math.random() * secs, 0.02 + Math.random() * 0.04,
            { type: 'highpass', f: 1200 + Math.random() * 1800, gain: 0.12 * (1 - i / 140) });
        }
        noise(w, secs, { type: 'bandpass', f: 2500, q: 0.4, gain: 0.05 });
      }
    };
  })();

  /* ---------------- Confetti / pháo hoa (canvas) ---------------- */
  const cv = $('#fx'); cv.width = W; cv.height = H; const cx = cv.getContext('2d');
  let parts = [];
  const COLS = ['#ffe34d', '#5de3ff', '#ff7ad9', '#7dff8a', '#ff8a3d', '#ffffff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function confetti(x, y, n = 110) {
    for (let i = 0; i < n; i++) {
      const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(10, 30);
      parts.push({ k: 'c', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.55, w: rnd(14, 30), h: rnd(8, 16),
        r: rnd(0, 6), vr: rnd(-0.3, 0.3), life: 0, max: rnd(70, 120), col: pick(COLS) });
    }
  }
  function firework(x, y) {
    const col = pick(COLS), n = 70;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, v = rnd(6, 18);
      parts.push({ k: 'f', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.25, w: rnd(8, 14),
        life: 0, max: rnd(45, 75), col: i % 3 ? col : pick(COLS) });
    }
  }
  function rain(n = 80) {
    for (let i = 0; i < n; i++) {
      parts.push({ k: 'c', x: rnd(0, W), y: rnd(-400, -20), vx: rnd(-3, 3), vy: rnd(6, 14), g: 0.2,
        w: rnd(14, 28), h: rnd(8, 14), r: rnd(0, 6), vr: rnd(-0.25, 0.25), life: 0, max: 200, col: pick(COLS) });
    }
  }
  let lastT = performance.now();
  (function loop(now) {
    const dt = Math.min(2.5, (now - lastT) / 16.667); lastT = now;
    cx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life < p.max && p.y < H + 200);
    for (const p of parts) {
      p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= p.k === 'f' ? 0.97 : 0.99;
      const alpha = Math.max(0, Math.min(1, (p.max - p.life) / 25));
      cx.globalAlpha = alpha; cx.fillStyle = p.col;
      if (p.k === 'c') {
        p.r += p.vr * dt;
        cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
      } else {
        const sz = Math.round(p.w * (0.5 + alpha * 0.6)); cx.fillRect(Math.round(p.x - sz / 2), Math.round(p.y - sz / 2), sz, sz);
      }
    }
    cx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })(lastT);

  /* ---------------- Timeline helpers ---------------- */
  let runId = 0, t0 = 0;
  const CANCEL = Symbol('cancel');
  const sceneBox = $('#scene');

  // đợi tới giây thứ `sec` của video (tính từ lúc Play)
  const waitTo = (sec, id) => new Promise((res, rej) => {
    setTimeout(() => (id === runId ? res() : rej(CANCEL)), Math.max(0, t0 + sec * 1000 - performance.now()));
  });
  const later = (ms, fn) => { const id = runId; setTimeout(() => id === runId && fn(), ms); };
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const mount = (html) => { sceneBox.innerHTML = html; return sceneBox.firstElementChild; };
  const log = (name, sec) => { if (FLAG('debug')) console.log(`[${sec.toFixed(2)}s] ${name}`); };

  /* ---------------- Dữ liệu & tiện ích ---------------- */
  const TM = D.timing || {};
  const ROUNDS = D.rounds;
  const LETTERS = ['A', 'B', 'C'];
  const LETTER_COLORS = ['#e8453c', '#3b82f0', '#f0b400'];
  const LOGO_COLORS = ['#ffffff', '#a9f27d', '#ffd84a'];
  const N = D.questions.length;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const answerOf = (q) => q.choices[q.correct];
  const CFX = W / 2, CFY = LAND ? 340 : 770;       // tâm confetti ≈ tâm khung ảnh
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));

  const imgCache = {};
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const prng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------------- Texture kiểu Minecraft (vẽ bằng canvas 16x16, không cần file) ---------------- */
  function mkTex(name, base, o = {}) {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = c.getContext('2d'), r = prng(hash(name)), b = rgbOf(base), v = o.v ?? 0.25, sp = o.spot && rgbOf(o.spot.c);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      let f = 1 - v / 2 + r() * v, col = b;
      if (sp && r() < o.spot.p) col = sp;
      if (o.band && y % o.band === 0) f *= o.bandF ?? 0.75;
      g.fillStyle = `rgb(${col.map((k) => clamp(Math.round(k * f), 0, 255)).join(',')})`; g.fillRect(x, y, 1, 1);
    }
    stage.style.setProperty('--tx-' + name, `url(${c.toDataURL()})`);
  }
  mkTex('grass', '#5fa23a', { v: 0.35, spot: { c: '#3f7d2a', p: 0.18 } });
  mkTex('dirt', '#86603f', { v: 0.3, spot: { c: '#5a3d26', p: 0.2 } });
  mkTex('stone', '#858585', { v: 0.28, spot: { c: '#5f5f5f', p: 0.12 } });
  mkTex('logo', '#cfcfcf', { v: 0.22, spot: { c: '#9a9a9a', p: 0.15 } });
  mkTex('sand', '#e0d098', { v: 0.15 });
  mkTex('sandstone', '#d8c488', { v: 0.12, band: 4, bandF: 0.85 });
  mkTex('nether', '#7a2f2f', { v: 0.4, spot: { c: '#4f1a1a', p: 0.2 } });
  mkTex('end', '#e0e4a6', { v: 0.2, spot: { c: '#c4c880', p: 0.15 } });
  mkTex('obsidian', '#140c22', { v: 0.3, spot: { c: '#3a1a6e', p: 0.1 } });
  mkTex('planks', '#a47e48', { v: 0.14, band: 4, bandF: 0.7 });

  // Mỗi vòng = một "thế giới" (rounds[].theme): màu trời, hàng đất mặt + đất nền, hoa văn phủ mờ
  const THEMES = {
    sky:    { sky: ['#4c9bff', '#b9e1ff'], row: 'grass', body: 'dirt', clouds: true },
    cave:   { sky: ['#161c26', '#364254'], row: 'stone', body: 'stone', pat: 'stone' },
    desert: { sky: ['#ff9a3c', '#ffe3a1'], row: 'sand', body: 'sandstone', clouds: true },
    nether: { sky: ['#2a0606', '#8f2410'], row: 'nether', body: 'nether', pat: 'nether' },
    end:    { sky: ['#07040f', '#26104a'], row: 'end', body: 'end', pat: 'obsidian' }
  };
  const bgEl = $('#bg');
  const mk = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; bgEl.appendChild(e); return e; };
  const patEl = mk('zpat');
  const cloudsEl = mk('zclouds', [[60, 1, 90, 0], [300, 0.8, 70, -28], [560, 1.1, 110, -55], [160, 0.7, 60, -12]]
    .map(([y, k, t, d]) => `<div class="zcloud" style="--y:${y}px;--k:${k};--t:${t}s;--d:${d}s"></div>`).join(''));
  const groundEl = mk('zground');
  function applyBg(r) {
    const th = THEMES[r ? ROUNDS[r - 1].theme : 'sky'] || THEMES.sky;
    bgEl.style.backgroundImage = `linear-gradient(180deg,${th.sky[0]},${th.sky[1]})`;
    patEl.style.backgroundImage = th.pat ? `var(--tx-${th.pat})` : 'none';
    cloudsEl.style.display = th.clouds ? '' : 'none';
    groundEl.style.backgroundImage = `var(--tx-${th.row}),var(--tx-${th.body})`;
  }

  // Ảnh: thiếu file -> ô pixel ngẫu nhiên (seed theo tên) để vẫn xem được bố cục
  function visual(src, name, color) {
    const im = src && imgCache[src];
    if (im) { const e = im.cloneNode(); e.className = 'zimg'; return e; }
    const c = document.createElement('canvas'); c.width = c.height = 16; c.className = 'zimg';
    const g = c.getContext('2d'), r = prng(hash(name || 'x')), base = rgbOf('#' + (color || '#888888').replace('#', ''));
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const f = 0.72 + r() * 0.5;
      g.fillStyle = `rgb(${base.map((v) => clamp(Math.round(v * f), 0, 255)).join(',')})`; g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  // placeholder trong HTML -> thay bằng ảnh thật/ô pixel sau khi mount
  const V = (o, style = '') => `<div class="zv" data-src="${o.image || ''}" data-name="${esc(o.name || (o.choices ? answerOf(o) : ''))}" data-color="${o.color || ''}" style="${style}"></div>`;
  const hydrate = (root) => root.querySelectorAll('.zv').forEach((el) => {
    if (!el.firstChild) el.appendChild(visual(el.dataset.src, el.dataset.name, el.dataset.color));
  });

  // Khung nhìn: `area` = diện tích ảnh đang hiện (0..1), tâm (x,y) chuẩn hoá. area>=1 = toàn ảnh.
  function cropT(c, area) {
    const s = Math.sqrt(Math.min(1, area)), k = 1 / s;
    const cx = clamp(c.x ?? 0.5, s / 2, 1 - s / 2), cy = clamp(c.y ?? 0.5, s / 2, 1 - s / 2);
    return `translate(${((0.5 - k * cx) * 100).toFixed(3)}%, ${((0.5 - k * cy) * 100).toFixed(3)}%) scale(${k.toFixed(4)})`;
  }
  const areasOf = (q) => q.areas || ROUNDS[q.round - 1].areas;

  /* ---------------- Dựng timeline phẳng ---------------- */
  const items = [];
  D.hook.segments.forEach((s, i) => items.push({ id: 'hook' + (i + 1), kind: 'hook', seg: s, dur: s.dur }));
  { let prev = 0;
    D.questions.forEach((q, i) => {
      if (TM.round && prev && q.round !== prev) items.push({ id: 'round' + q.round, kind: 'round', round: q.round, dur: TM.round });
      prev = q.round;
      items.push({ id: 'q' + (i + 1), kind: 'q', q, i, dur: q.questionSeconds ?? TM.question });
      items.push({ id: 'a' + (i + 1), kind: 'a', q, i, dur: q.answerSeconds ?? TM.answer });
    }); }
  D.outro.segments.forEach((s, i) => items.push({ id: 'outro' + (i + 1), kind: 'outro', seg: s, dur: s.dur }));
  let TOTAL = 0; items.forEach((it) => { it.start = TOTAL; TOTAL += it.dur; });
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = items.map((it) => ({ id: it.id, start: it.start }));

  D.questions.forEach((q, i) => {
    if (q.choices.length !== 3 || !(q.correct >= 0 && q.correct < 3)) console.error(`Câu ${i + 1}: cần đúng 3 lựa chọn và correct 0..2`);
  });

  /* ---------------- Bảng câu hỏi (dùng cho cả câu thật và demo) ---------------- */
  function board(q, o = {}) {
    const R = ROUNDS[q.round - 1];
    const same = D.questions.filter((x) => x.round === q.round), pos = same.indexOf(q);
    // hotbar: ô đã trả lời hiện icon block, ô hiện tại có viền trắng (chỉ bản ngang)
    const slots = same.length > 1 && pos >= 0
      ? `<div class="zdots">${same.map((x, k) => `<div class="zslot ${k === pos ? 'cur' : ''}">${k < pos ? V(x) : ''}</div>`).join('')}</div>` : '';
    const timer = o.countdown
      ? `<div class="ztimer"><div class="num">${Math.ceil(o.countdown.len)}</div>
           <div class="xp">${'<i></i>'.repeat(Math.ceil(o.countdown.len))}</div></div>` : '';
    const choices = q.choices.map((c, i) =>
      `<div class="choice ${c.length > 12 ? 'sm' : ''}" data-i="${i}" style="--lc:${LETTER_COLORS[i]};--d:${0.35 + i * 0.12}s"><b>${LETTERS[i]}</b><span>${esc(c)}</span></div>`).join('');
    const nm = answerOf(q);
    return `<div class="zs zq ${o.demo ? 'demo' : ''}" style="--accent:${R.color}">
      <div class="zbadge">${o.badge || R.badge}</div>
      <div class="zqnum ${o.small ? 'small' : ''}">${o.qnum}</div>
      <div class="zprompt">${esc(q.prompt)}</div>
      ${slots}${timer}
      <div class="zframe">${V(q, 'transform:' + cropT(q, areasOf(q)[0]))}</div>
      <div class="zans"><div class="zok">${o.demo ? 'CORRECT!' : 'CORRECT! +1'}</div><div class="ztip ${nm.length > 14 ? 'sm' : ''}">${esc(nm)}</div></div>
      <div class="zchoices">${choices}</div></div>`;
  }

  function zoomTo(q, n) {
    const v = sceneBox.querySelector('.zq .zframe .zv');
    if (!v) return;
    v.style.transform = cropT(q, areasOf(q)[n] ?? 1);
    sfx.pop(0);
  }

  function reveal(q, big) {
    const root = sceneBox.querySelector('.zq');
    if (!root) return;
    root.querySelector('.zframe .zv').style.transform = cropT(q, 1);
    root.classList.add('revealed');
    root.querySelectorAll('.choice').forEach((c) => c.classList.add(+c.dataset.i === q.correct ? 'right' : 'wrong'));
    const t = root.querySelector('.ztimer'); if (t) t.classList.add('gone');
    root.querySelector('.zans').classList.add('show');
    sfx.ding(); sfx.tada(0.05);
    confetti(CFX, CFY, big ? 140 : 90);
    if (big) { confetti(W * 0.2, H * 0.52, 70); confetti(W * 0.8, H * 0.52, 70); firework(rnd(0.18 * W, 0.82 * W), rnd(0.13 * H, 0.31 * H)); }
  }

  /* ---------------- Các cảnh ---------------- */
  async function questionScene(it, T, w) {
    const q = it.q, qs = it.dur, st = TM.countdownStart ?? 2, len = qs - st, cnt = Math.ceil(len);
    applyBg(q.round);
    hydrate(mount(board(q, { qnum: `QUESTION ${pad2(it.i + 1)}`, countdown: { len, start: st } })));
    sfx.whoosh(0); sfx.pop(0.1);
    q.choices.forEach((_, i) => sfx.pop(0.35 + i * 0.12));
    later((st + len * 0.4) * 1000, () => zoomTo(q, 1));      // zoom ra lần 1 (12s: giây 6)
    later((st + len * 0.7) * 1000, () => zoomTo(q, 2));      // zoom ra lần 2 (12s: giây 9)
    const num = sceneBox.querySelector('.ztimer .num'), cells = [...sceneBox.querySelectorAll('.ztimer .xp i')];
    for (let i = 0; i < cnt; i++) {
      await w(T + st + i);
      const left = cnt - i;
      num.textContent = left;
      cells.forEach((c, k) => c.classList.toggle('off', k >= left));   // thanh XP cạn dần từ phải sang trái
      num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick');
      sfx.tick(0, true);
      if (left <= 3) sfx.tick(0.5);                          // 3 giây cuối: tíc dồn dập hơn
    }
  }

  async function answerScene(it) {
    reveal(it.q, !!it.q.final);
    if (it.q.final) { sfx.applause(0.2, 3); later(500, () => rain(90)); later(1400, () => firework(rnd(0.18 * W, 0.82 * W), rnd(0.13 * H, 0.36 * H))); }
  }

  // Chuyển vòng = màn hình "loading" khi sang thế giới mới
  function roundScene(r) {
    const R = ROUNDS[r - 1];
    const done = D.questions.filter((q) => q.round < r).length;
    applyBg(r);
    mount(`<div class="scene zround">
      <div class="zr-box"><div class="zr-l">${R.label}</div><div class="zr-n">${R.name}</div>
      <div class="zr-w">ENTERING ${R.world}...</div>
      ${r > 1 ? `<div class="zr-s">SCORE CHECK: __ / ${done}</div>` : ''}
      <div class="zr-bar"><i style="--p:${done / N}"></i><span>${done} / ${N}</span></div></div></div>`);
    sfx.whoosh(0); sfx.pop(0.15); sfx.pop(0.45); if (r > 1) sfx.tada(0.1);
    later(150, () => confetti(W / 2, H * 0.5, 80));
  }

  function hookScene(seg) {
    if (seg.type === 'title') {
      applyBg(0);
      const lines = D.title.map((t, i) => `<span class="zl" style="--c:${LOGO_COLORS[i % 3]};--d:${i * 0.18}s">${t}</span>`).join('');
      const tiles = (seg.montage || []).map((m, i) =>
        `<div class="zmt" style="--d:${0.7 + i * 0.2}s;--r:${[-3, 2, -2][i % 3]}deg">${V(m, 'transform:' + cropT(m, m.area ?? 0.3))}</div>`).join('');
      const deco = (seg.deco || []).map((d, i) => `<div class="zdeco d${i}">${V(d)}</div>`).join('');
      hydrate(mount(`<div class="scene hook zh1">${deco}<div class="zlogo">${lines}</div>
        ${seg.sub ? `<div class="zsub">${seg.sub}</div>` : ''}<div class="zmont">${tiles}</div></div>`));
      D.title.forEach((_, i) => sfx.pop(i * 0.18));
      sfx.whoosh(0); [0.7, 0.9, 1.1].forEach((s) => sfx.pop(s));
      [0, 0.6, 1.3, 2.2].forEach((s) => later(s * 1000, () => firework(rnd(0.15 * W, 0.85 * W), rnd(0.12 * H, 0.4 * H))));
      later(100, () => confetti(W / 2, H * 0.5, 110));
    } else if (seg.type === 'rules') {
      applyBg(0);
      const worlds = ROUNDS.map((R, i) => `<div class="zworld" style="--d:${0.3 + i * 0.12}s">
        <div class="zw-sw" style="background-image:var(--tx-${THEMES[R.theme].body})"></div><span>${R.name}</span></div>`).join('');
      const cards = LETTERS.map((l, i) => `<div class="zabc" style="--lc:${LETTER_COLORS[i]};--d:${0.9 + i * 0.18}s">${l}</div>`).join('');
      mount(`<div class="scene hook zrules"><div class="zr-big">${seg.text}</div><div class="zworlds">${worlds}</div>
        <div class="zabcs">${cards}</div><div class="zsub" style="animation-delay:1.4s">${seg.sub || ''}</div></div>`);
      sfx.whoosh(0); sfx.pop(0.05); ROUNDS.forEach((_, i) => sfx.pop(0.3 + i * 0.12)); [0, 1, 2].forEach((i) => sfx.pop(0.9 + i * 0.18));
      later(400, () => confetti(W / 2, H * 0.55, 80));
    } else if (seg.type === 'demo') {
      applyBg(0);
      const q = seg.q;
      hydrate(mount(board(q, { demo: true, badge: 'HOW TO PLAY', qnum: 'DEMO — NO POINTS', small: true })));
      sfx.whoosh(0); sfx.pop(0.1); q.choices.forEach((_, i) => sfx.pop(0.35 + i * 0.12));
      later(1500, () => zoomTo(q, 1)); later(3000, () => zoomTo(q, 2)); later(4500, () => reveal(q, false));
    } else if (seg.type === 'round') {
      roundScene(seg.round);
    }
  }

  async function outroScene(seg, T, w) {
    applyBg(0);
    const subBtn = async () => {
      const btn = sceneBox.querySelector('.sub-btn'), hand = sceneBox.querySelector('.hand');
      await w(T + 2.0); btn.classList.add('show'); sfx.pop();
      await w(T + 3.0); hand.classList.add('show');
      await w(T + 3.7); hand.classList.remove('show'); hand.classList.add('tap'); sfx.tick(0, true);
      await w(T + 3.95);
      btn.classList.remove('show'); btn.classList.add('done');
      btn.innerHTML = '<span>SUBSCRIBED 🔔</span>'; sfx.ding(); confetti(W / 2, H * 0.6, 90);
    };
    if (seg.type === 'score') {
      const th = seg.previews.map((qi, k) => `<div class="zthumb" style="--i:${k}">${V(D.questions[qi])}</div>`).join('');
      hydrate(mount(`<div class="scene zscore"><div class="zs-title">YOUR SCORE: __ / ${N}</div>
        <div class="zinv"><div class="zprev">${th}</div></div></div>`));
      sfx.whoosh(0); sfx.pop(0.05); seg.previews.forEach((_, k) => sfx.pop(0.5 + k * 0.2));
      later(100, () => confetti(W / 2, H * 0.45, 100));
    } else if (seg.type === 'tiers') {
      const tiers = seg.tiers.map((t) => `<div class="ztier" style="--c:${t.color}"><div class="zi">${V(t.icon)}</div>
        <div class="zt"><b>${t.range}</b><span>${t.name}</span></div></div>`).join('');
      hydrate(mount(`<div class="scene ztiers"><div class="zs-title">${seg.title || 'YOUR TITLE'}</div><div class="zt-grid">${tiers}</div></div>`));
      sfx.whoosh(0); sfx.pop(0.35); sfx.tada(0.4);
    } else if (seg.type === 'end') {
      mount(`<div class="scene outro zend"><div class="zsign"><div class="zs-t">${seg.title.replace('{N}', N)}</div>
        ${seg.sub ? `<div class="zs-s">${seg.sub}</div>` : ''}</div>
        <div class="sub-wrap"><div class="sub-btn"><span class="play"></span><span>SUBSCRIBE</span></div><div class="hand">👆</div></div></div>`);
      sfx.whoosh(0); sfx.pop(0.05);
      await subBtn();
    }
  }

  /* ---------------- Chạy toàn bộ video ---------------- */
  async function play() {
    const id = ++runId;
    await window.__quizReady;                    // đợi font + ảnh tải xong rồi mới tính giờ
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
        if (it.kind === 'hook') hookScene(it.seg);
        else if (it.kind === 'round') roundScene(it.round);
        else if (it.kind === 'q') await questionScene(it, it.start, w);
        else if (it.kind === 'a') await answerScene(it);
        else await outroScene(it.seg, it.start, w);
      }
      await w(TOTAL); log('END', TOTAL);
      window.__quizDone = true;
      document.dispatchEvent(new Event('quizdone'));
      if (FLAG('loop')) { await new Promise((r) => setTimeout(r, 800)); if (id === runId) play(); }
    } catch (e) { if (e !== CANCEL) throw e; }
  }

  /* ---------------- Tải sẵn ảnh + font ---------------- */
  const srcs = new Set();
  const addSrc = (o) => o && o.image && srcs.add(o.image);
  D.questions.forEach(addSrc);
  D.hook.segments.forEach((s) => { (s.montage || []).forEach(addSrc); (s.deco || []).forEach(addSrc); addSrc(s.q); });
  D.outro.segments.forEach((s) => (s.tiers || []).forEach((t) => addSrc(t.icon)));
  const preload = () => Promise.all([...srcs].map((src) => new Promise((res) => {
    const img = new Image();
    img.onload = () => { imgCache[src] = img; (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(res); };
    img.onerror = res;                           // thiếu ảnh -> dùng ô pixel thay thế
    img.src = src;
  })));
  const fontsReady = document.fonts
    ? Promise.all(['40px "Press Start 2P"', 'bold 40px "Silkscreen"'].map((f) => document.fonts.load(f))).then(() => document.fonts.ready) : null;
  window.__quizReady = Promise.all([preload(), fontsReady]);

  // Cổng cho tools/render.mjs
  window.__quizPlay = () => { sfx.init(TOTAL); play(); };
  window.__quizAudio = () => sfx.renderWav();

  /* ---------------- Điều khiển ---------------- */
  $('#startBtn').addEventListener('click', () => { sfx.init(TOTAL); play(); });
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); sfx.init(TOTAL); play(); }
    if (e.key === 'm' || e.key === 'M') sfx.toggleMute();
  });
  applyBg(0);
  if (FLAG('autoplay') && !RENDER) { sfx.init(TOTAL); play(); }
  if (FLAG('debug')) {
    const d = document.createElement('div'); d.id = 'dbg'; stage.appendChild(d);
    setInterval(() => { d.textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's / ' + TOTAL + 's'; }, 100);
  }
})();
