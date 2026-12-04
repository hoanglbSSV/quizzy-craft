/* MobiWifi 5G — motion graphic 30s (1920×1080, 30fps).
   Một master timeline GSAP (paused) cho chữ/panel + các hàm thuần theo t cho cáp/sóng/số/hạt, tất cả được gọi từ renderAt(t).
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __snapTo (+ QUIZ_DATA ở mobiwifi-launch.js).
   Dữ liệu/chữ/token: mobiwifi-launch.js. Mốc hình tuyệt đối: theo scripts/mobiwifi-5g/timeline.json. */
(() => {
  const M = window.MOBI, TX = M.text, TOTAL = M.total, TAU = Math.PI * 2, NS = 'http://www.w3.org/2000/svg';
  const $ = (s, p = document) => p.querySelector(s);
  const stage = $('#stage'), ui = $('#ui');
  for (const [k, v] of Object.entries(M.tokens)) document.documentElement.style.setProperty('--' + k, v);
  if (window.__RENDER) document.body.classList.add('render');

  /* ---------- toán ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const lin = (k) => clamp(k);
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263 + M.seed) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000; };
  // nội suy theo bảng khoá [[t, v], ...]
  const kv = (t, a, e = eio) => {
    if (t <= a[0][0]) return a[0][1];
    for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return a[i][1] + (a[i + 1][1] - a[i][1]) * e((t - a[i][0]) / (a[i + 1][0] - a[i][0]));
    return a[a.length - 1][1];
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
  const f1 = (n) => n.toFixed(1);
  const mk = (html, parent = ui) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstElementChild; parent.appendChild(n); return n; };
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };

  /* ---------- sản phẩm: vị trí theo thời gian (tâm, hộp tối đa) ---------- */
  const PW = 1180, PH = 891;   // packshot wifi5g.png (cắt sát), ngang ~1,32:1 — hộp tối đa dưới đây đã đổi theo tỷ lệ này
  const PK = [ // t, cx, cy, boxW, boxH
    [5.85, 990, 640, 480, 363], [7.6, 990, 640, 480, 363], [8.5, 1320, 610, 540, 410],
    [15.0, 1320, 610, 540, 410], [15.6, 960, 650, 420, 318], [16.2, 960, 650, 420, 318],
    [17.3, 1030, 650, 420, 318], [19.0, 1030, 650, 420, 318], [19.55, 430, 640, 440, 333],
    [25.0, 430, 640, 440, 333], [25.75, 470, 630, 500, 378],
  ];
  const col = (i) => PK.map((r) => [r[0], r[i]]);
  const PKc = [col(1), col(2), col(3), col(4)];
  function prodState(t) {
    const cx = kv(t, PKc[0]), cy = kv(t, PKc[1]), bw = kv(t, PKc[2]), bh = kv(t, PKc[3]);
    const s = Math.min(bw / PW, bh / PH);
    return { cx, cy, s, gx: cx, gy: cy + (PH / 2 - 55) * s };   // gx,gy: tâm elip bóng dưới máy
  }

  /* ---------- dải/cáp: 13 điểm neo → 12 đoạn cubic (cùng topology để nội suy) ---------- */
  const N = 13, U = Array.from({ length: N }, (_, j) => j / (N - 1));
  const X0 = (u) => lerp(-80, 2000, u);
  const mixA = (A, B, k) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);
  const toD = (A) => {
    let d = `M${f1(A[0][0])} ${f1(A[0][1])}`;
    for (let i = 0; i < N - 1; i++) {
      const p0 = A[Math.max(i - 1, 0)], p1 = A[i], p2 = A[i + 1], p3 = A[Math.min(i + 2, N - 1)];
      d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d;
  };

  /* hình dạng */
  const KNOT = { x: 980, y: 650 };
  const straight = () => U.map((u) => [X0(u), KNOT.y]);
  const tangle = (i, kk, t) => U.map((u, j) => {
    const w = Math.exp(-Math.pow((u - .5) / .2, 2));
    const ang = (u - .5) * TAU * (1.6 + hash(i, 1) * 1.2) + hash(i, 2) * TAU;
    const rad = w * (110 + hash(i, 3) * 190) * kk;
    const jx = (hash(i * 31 + j, Math.floor(t * 10)) - .5) * 6 * w, jy = (hash(i * 17 + j, Math.floor(t * 10) + 99) - .5) * 6 * w;
    return [X0(u) + 20 + Math.cos(ang) * rad * 1.45 + jx, KNOT.y + (i - 3.5) * 6 * (1 - w) + Math.sin(ang) * rad * .62 + jy];
  });
  const sweep = (r) => U.map((u) => [X0(u), 640 + (r - 1) * 70 + 170 * Math.sin(TAU * u * .85 + r * 1.2) * (.35 + .65 * Math.sin(Math.PI * u))]);
  const FB = [790, 850, 905];
  const flow = (r, t, sp = 1, amp = 1) => U.map((u) => [X0(u), FB[r] - (r === 0 ? 110 * u : 0) + (50 + r * 6) * amp * Math.sin(TAU * u * 1.15 - t * 1.1 * sp + r * 1.4)]);
  const leadArc = () => U.map((u) => [lerp(150, 1250, eo(u)), lerp(470, 640, u) - 120 * Math.sin(Math.PI * u)]);
  const DEV = [{ x: 450, y: 640, ex: 520, ey: 640, bow: -60 }, { x: 1540, y: 600, ex: 1430, ey: 612, bow: -50 }, { x: 1330, y: 905, ex: 1310, ey: 850, bow: 30 }];
  const branch = (k, t) => {
    const P = prodState(t), sx = P.cx, sy = P.cy - 10, d = DEV[k];
    const dx = d.ex - sx, dy = d.ey - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    return U.map((u) => {
      const off = d.bow * Math.sin(Math.PI * u) + 7 * Math.sin(t * 2.2 + u * 7 + k * 2) * Math.sin(Math.PI * u);
      return [lerp(sx, d.ex, u) + nx * off, lerp(sy, d.ey, u) + ny * off];
    });
  };
  const rect = (k) => U.map((u) => k === 0 ? [900 + 850 * u, 250] : k === 1 ? [1750, 250 + 440 * u] : [1750 - 850 * u, 690]);
  const blockRect = (k) => U.map((u) => k === 0 ? [860 + 900 * u, 240] : k === 1 ? [1760, 240 + 640 * u] : [1760 - 900 * u, 880]);
  const BAND = [{ rx: 330, ry: 235, a0: -200, a1: -20 }, { rx: 370, ry: 262, a0: 25, a1: 205 }, { rx: 370, ry: 300, a0: -38, a1: 38 }];
  const band = (k, t) => {
    const P = prodState(t), b = BAND[k], dr = 5 * Math.sin(t * .5 + k) * Math.PI / 180;
    return U.map((u) => { const a = lerp(b.a0, b.a1, u) * Math.PI / 180 + dr; return [P.cx + b.rx * Math.cos(a), P.cy + b.ry * Math.sin(a)]; });
  };

  // khoá hình dạng cho từng dải: [[t, fn(t)]]
  const RIBKEYS = [0, 1, 2].map((k) => {
    const a = [[5.85, () => sweep(k)], [6.9, (t) => flow(k, t)]];
    if (k === 1) a.push([11.3, (t) => flow(1, t)], [11.75, leadArc], [12.4, leadArc], [12.41, (t) => branch(1, t)]);
    else a.push([14.2, (t) => flow(k, t, 2.2, 1.3)], [14.55, (t) => flow(k, t, 2.2, 1.3)], [14.56, (t) => branch(k, t)]);
    a.push([18.3, (t) => branch(k, t)], [19.0, () => rect(k)], [24.55, () => rect(k)], [24.56, () => blockRect(k)], [25.75, (t) => band(k, t)], [30, (t) => band(k, t)]);
    return a;
  });
  const ribShape = (k, t) => {
    const a = RIBKEYS[k];
    if (t <= a[0][0]) return a[0][1](t);
    for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return mixA(a[i][1](t), a[i + 1][1](t), eio((t - a[i][0]) / (a[i + 1][0] - a[i][0])));
    return a[a.length - 1][1](t);
  };
  const RIBOP = [
    [[5.8, 0], [6.1, 1], [14.3, 1], [14.55, 0], [14.7, 0], [14.8, 1], [19.2, 1], [19.6, 0], [24.5, 0], [24.8, 1], [30, 1]],
    [[5.8, 0], [6.1, 1], [11.95, 1], [12.4, 0], [14.7, 0], [14.8, 1], [19.2, 1], [19.6, 0], [24.5, 0], [24.8, 1], [30, 1]],
    [[5.8, 0], [6.1, 1], [14.3, 1], [14.55, 0], [14.7, 0], [14.8, 1], [19.2, 1], [19.6, 0], [24.5, 0], [24.8, 1], [30, 1]],
  ];
  const BR_START = [14.75, 14.9, 15.05], BR_END = [15.5, 15.65, 15.8];   // nhánh kết nối vẽ ra từ máy
  const ribHead = (k, t) => (t < 14.7 ? 1 : t < 15.9 ? eo(seg(t, BR_START[k], BR_END[k])) : 1);   // dải vẽ ra tới đâu (0..1) — chỉ khác 1 trong lúc nhánh S05 mọc
  const ribHeadAt = (k, t) => (t >= 14.7 && t < 18.3 ? ribHead(k, t) : 1);

  /* ---------- DOM: SVG ---------- */
  const back = $('#back'), front = $('#front');
  const defsF = svgEl('defs', {}, front);
  const rg = svgEl('radialGradient', { id: 'rgDot' }, defsF);
  [['0', '#fff', 1], ['.35', '#9BEBFF', .85], ['1', '#38CFFF', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, rg));
  const rgM = svgEl('radialGradient', { id: 'rgDotM' }, defsF);
  [['0', '#fff', 1], ['.35', '#F59BF0', .85], ['1', '#D946D8', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, rgM));
  const mkLg = (id, c0, c1) => { const g = svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 1 }, defsF); svgEl('stop', { offset: 0, 'stop-color': c0 }, g); svgEl('stop', { offset: 1, 'stop-color': c1 }, g); };
  mkLg('lgFront', '#27309E', '#0C1250'); mkLg('lgScreen', '#3D5BFF', '#38CFFF'); mkLg('lgBase', '#3B2FB5', '#1A1070');

  // cáp S01
  const cables = Array.from({ length: 8 }, (_, i) => {
    const g = svgEl('g', {}, $('#cables'));
    const body = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 7.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const core = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 2, 'stroke': 'rgba(255,255,255,.3)', 'stroke-linecap': 'round' }, g);
    const glint = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 5, 'stroke': '#8CEBFF', 'stroke-linecap': 'round' }, $('#glints'));
    return { g, body, core, glint };
  });
  const SLATE = ['#8582C4', '#6E6AB0', '#9A96D6', '#7873BA', '#8E8ACB', '#6760A8', '#A19DDC', '#7B77BD'];
  // dải sóng R0..R2 (sau sản phẩm)
  const ribs = [0, 1, 2].map((k) => {
    const g = svgEl('g', {}, $('#ribBack'));
    const mk3 = (w, stroke, extra = {}) => svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': w, stroke, 'stroke-linecap': 'round', ...extra }, g);
    const glow = mk3(26, k === 1 ? 'url(#gRibB)' : 'url(#gRib)', { filter: 'url(#blur14)', opacity: .55 });
    const body = mk3(8.5, k === 1 ? 'url(#gRibB)' : 'url(#gRib)');
    const core = mk3(2.6, 'rgba(255,255,255,.9)');
    return { g, paths: [glow, body, core], body };
  });
  // vòng sóng
  const rings = [0, 1, 2].map((k) => {
    const stroke = k === 2 ? '#D946D8' : '#38CFFF';
    const b = svgEl('path', { fill: 'none', stroke, 'stroke-width': 3, 'stroke-linecap': 'round' }, $('#ringsBack'));
    const fr = svgEl('path', { fill: 'none', stroke, 'stroke-width': 3, 'stroke-linecap': 'round' }, $('#ringsFront'));
    return { b, fr };
  });

  // đồ chơi S01: WiFi yếu + loading
  const s1ico = $('#devices');
  const wifiG = svgEl('g', {}, s1ico);
  svgEl('circle', { r: 62, fill: 'rgba(10,15,83,.88)', stroke: '#8582C4', 'stroke-width': 3 }, wifiG);
  [[44, .28], [31, .4], [18, 1]].forEach(([r, o], i) => svgEl('path', { d: `M${-r * .8} ${-r * .55 + 24}A${r} ${r} 0 0 1 ${r * .8} ${-r * .55 + 24}`, fill: 'none', stroke: i === 2 ? '#FF6B9E' : '#B7B3F0', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: o }, wifiG));
  svgEl('circle', { cx: 0, cy: 24, r: 5.5, fill: '#FF6B9E' }, wifiG);
  const loadG = svgEl('g', {}, s1ico);
  svgEl('circle', { r: 62, fill: 'rgba(10,15,83,.88)', stroke: '#8582C4', 'stroke-width': 3 }, loadG);
  const spin = svgEl('g', {}, loadG);
  svgEl('circle', { r: 30, fill: 'none', stroke: 'rgba(183,179,240,.25)', 'stroke-width': 8 }, spin);
  svgEl('path', { d: 'M0 -30A30 30 0 1 1 -26 15', fill: 'none', stroke: '#38CFFF', 'stroke-width': 8, 'stroke-linecap': 'round' }, spin);

  // thiết bị S05 (2.5D: mặt bên lệch +9,+9, cùng hướng sáng)
  const mkDev = (html) => { const g = svgEl('g', {}, s1ico); g.innerHTML = html; return g; };
  const sideC = '#150C6B';
  const devPhone = mkDev(`<rect x="-41" y="-76" width="100" height="170" rx="20" fill="${sideC}"/><rect x="-50" y="-85" width="100" height="170" rx="20" fill="url(#lgFront)" stroke="#38CFFF" stroke-width="3"/>
    <rect x="-41" y="-72" width="82" height="140" rx="10" fill="url(#lgScreen)" opacity=".5"/><rect x="-14" y="-78" width="28" height="6" rx="3" fill="#0A0F53"/>
    <path d="M-22 -8A30 30 0 0 1 22 -8M-14 2A19 19 0 0 1 14 2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="14" r="4.5" fill="#fff"/>
    <path d="M-47 -62V-30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`);
  const devLaptop = mkDev(`<path d="M-100 55h200l-10 14h-180z" fill="${sideC}"/><rect x="-85" y="-56" width="180" height="112" rx="12" fill="${sideC}"/>
    <rect x="-94" y="-65" width="180" height="112" rx="12" fill="url(#lgFront)" stroke="#38CFFF" stroke-width="3"/><rect x="-84" y="-55" width="160" height="92" rx="6" fill="url(#lgScreen)" opacity=".5"/>
    <path d="M-110 47h220l-12 16h-196z" fill="url(#lgBase)" stroke="#38CFFF" stroke-width="2.5"/><rect x="-18" y="49" width="36" height="5" rx="2.5" fill="#0A0F53"/>
    <path d="M-40 -14A52 52 0 0 1 40 -14M-26 2A32 32 0 0 1 26 2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="18" r="5" fill="#fff"/>`);
  const devTablet = mkDev(`<rect x="-81" y="-56" width="170" height="118" rx="18" fill="${sideC}"/><rect x="-90" y="-65" width="170" height="118" rx="18" fill="url(#lgFront)" stroke="#38CFFF" stroke-width="3"/>
    <rect x="-79" y="-54" width="148" height="96" rx="8" fill="url(#lgScreen)" opacity=".5"/><circle cx="-84" cy="-6" r="3" fill="#0A0F53"/>
    <path d="M-30 -10A44 44 0 0 1 30 -10M-20 4A27 27 0 0 1 20 4" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/><circle cx="0" cy="18" r="4.5" fill="#fff"/>`);
  const devs = [devPhone, devLaptop, devTablet];

  // bể chứa điểm sáng
  const dotPool = Array.from({ length: 26 }, () => {
    const g = svgEl('g', {}, $('#dots'));
    const halo = svgEl('circle', { r: 10, fill: 'url(#rgDot)' }, g);
    const core = svgEl('circle', { r: 3, fill: '#fff' }, g);
    return { g, halo, core, shown: false };
  });
  let dotN = 0;
  const dot = (x, y, r, a, mag) => {
    if (a <= .005 || dotN >= dotPool.length) return;
    const d = dotPool[dotN++];
    d.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); d.g.setAttribute('opacity', a.toFixed(3));
    d.halo.setAttribute('r', (r * 4).toFixed(1)); d.core.setAttribute('r', Math.min(r, 14).toFixed(1)); d.halo.setAttribute('fill', mag ? 'url(#rgDotM)' : 'url(#rgDot)');
    d.shown = true; d.g.style.display = '';
  };

  /* ---------- DOM: chữ, panel, logo ---------- */
  const tl = gsap.timeline({ paused: true });
  gsap.ticker.lagSmoothing(0);
  const kwBox = (html, css, cls = '') => { const b = mk(`<div class="kw ${cls}" style="${css}"><span>${html}</span></div>`); gsap.set(b.firstChild, { yPercent: 140 }); return b; };
  const kwIn = (b, t, d = .6) => tl.fromTo(b.firstChild, { yPercent: 140 }, { yPercent: 0, duration: d, ease: 'expo.out', immediateRender: false }, t);
  const kwOut = (b, t, d = .45) => tl.fromTo(b.firstChild, { yPercent: 0 }, { yPercent: -140, duration: d, ease: 'power3.in', immediateRender: false }, t);
  const fadeIn = (e, t, d = .5, from = {}, to = {}) => { gsap.set(e, { autoAlpha: 0, ...from }); tl.fromTo(e, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: d, ease: 'power3.out', immediateRender: false, ...to }, t); };
  const fadeOut = (e, t, d = .35, to = {}) => tl.fromTo(e, { autoAlpha: 1 }, { autoAlpha: 0, duration: d, ease: 'power2.in', immediateRender: false, ...to }, t);

  const E = {};
  let built = false;
  function build() {
    const S1 = TX.s1;
    // S01
    E.s1a = kwBox(S1.eyebrow, 'left:140px;top:140px;font-size:50px', 'eyebrow');
    E.s1b = kwBox(`${S1.lineA}<span class="mag">${S1.lineB}</span>${S1.lineC}`, 'left:140px;top:205px;font-size:96px', 'h');
    kwIn(E.s1a, .3, .55); kwIn(E.s1b, .45, .65); kwOut(E.s1a, 4.85, .4); kwOut(E.s1b, 4.9, .45);

    // tên sản phẩm (S02 giữa → S03 trái)
    E.name = kwBox(`MOBIWIFI <span class="cy">5G</span>`, 'left:140px;top:290px;font-size:96px', 'h');
    E.benefit = mk(`<div class="abs" style="left:140px;top:590px"><div class="pill"><i></i>${TX.benefit}</div></div>`);
    E.s3a = kwBox(TX.s3[0], 'left:140px;top:408px;font-size:62px', 'h');
    E.s3b = kwBox(`<span class="cy">${TX.s3[1]}</span>`, 'left:140px;top:488px;font-size:62px', 'h');
    // đo để căn giữa lúc S02
    const nw = E.name.offsetWidth, bw = E.benefit.firstChild.offsetWidth, bh = E.benefit.firstChild.offsetHeight;
    const nameDx = 960 - (140 + nw / 2), nameDy = 125 - 290;
    const benDx = 960 - (140 + bw / 2), benDy = 300 - (590 + bh / 2);
    gsap.set(E.name, { x: nameDx, y: nameDy, scale: 1.1, transformOrigin: '50% 50%' });
    kwIn(E.name, 5.9, .55);
    tl.fromTo(E.name, { x: nameDx, y: nameDy, scale: 1.1 }, { x: 0, y: 0, scale: 1, duration: .9, ease: 'power3.inOut', immediateRender: false }, 7.6);
    gsap.set(E.benefit, { x: benDx, y: benDy, autoAlpha: 0 });
    tl.fromTo(E.benefit, { autoAlpha: 0, x: benDx, y: benDy + 24 }, { autoAlpha: 1, x: benDx, y: benDy, duration: .4, ease: 'power3.out', immediateRender: false }, 6.35);
    tl.fromTo(E.benefit, { x: benDx, y: benDy }, { x: 0, y: 0, duration: .9, ease: 'power3.inOut', immediateRender: false }, 7.6);
    fadeOut(E.benefit, 10.0, .4);
    kwIn(E.s3a, 7.95, .65); kwIn(E.s3b, 8.1, .65);
    kwOut(E.name, 11.3, .4); kwOut(E.s3a, 11.35, .4); kwOut(E.s3b, 11.4, .4);

    // S04 tốc độ
    const SP = TX.speed;
    E.spLabel = kwBox(SP.label, 'left:140px;top:228px;font-size:50px;letter-spacing:.06em', 'h');
    E.spNum = mk(`<div class="abs h" style="left:140px;top:330px;font-size:250px;line-height:1;display:flex;align-items:baseline;gap:26px;letter-spacing:-.02em"><span id="num" style="display:inline-block;width:3.05ch;text-align:left">0</span><span style="font-size:84px;font-weight:700;letter-spacing:0" class="cy">${SP.unit}</span></div>`);
    E.num = $('#num');
    E.spNote = mk(`<div class="abs note" style="left:140px;top:640px">${SP.note}</div>`);
    kwIn(E.spLabel, 12.05, .5);
    fadeIn(E.spNum, 12.2, .25, { scale: .96 });
    fadeIn(E.spNote, 12.9, .5, { y: 12 });
    kwOut(E.spLabel, 14.75, .3); fadeOut(E.spNum, 14.7, .3, { y: -20 }); fadeOut(E.spNote, 14.7, .25);

    // S05 thiết bị
    const D = TX.devices;
    E.dvA = kwBox(D.a, 'left:140px;top:150px;font-size:76px', 'h');
    E.dvB = kwBox(`<span class="cy">${D.b}</span>`, 'left:140px;top:240px;font-size:76px', 'h');
    E.dvNote = mk(`<div class="abs note" style="left:140px;top:972px">${D.note}</div>`);
    kwIn(E.dvA, 15.05, .55); kwIn(E.dvB, 15.2, .55); fadeIn(E.dvNote, 15.9, .5, { y: 10 });
    kwOut(E.dvA, 18.4, .4); kwOut(E.dvB, 18.45, .4); fadeOut(E.dvNote, 18.4, .3);

    // S06 giá — panel
    const P = TX.price;
    E.pricePersp = mk(`<div class="persp" style="left:900px;top:250px;width:850px;height:440px"></div>`);
    E.panel = mk(`<div class="panel"><div class="clip"><div class="sheen"></div></div></div>`, E.pricePersp);
    E.pre = mk(`<div class="abs h cy" style="left:44px;top:32px;font-size:46px;letter-spacing:.16em;transform-origin:0 0">${P.pre}</div>`, E.panel);
    E.price = mk(`<div class="abs h" style="left:40px;top:92px;font-size:170px;line-height:1;transform-origin:0 0;letter-spacing:-.02em"><span>${P.value}</span><span style="font-size:80px;letter-spacing:0;margin-left:8px;font-weight:800">${P.cur}</span></div>`, E.panel);
    E.unit = mk(`<div class="abs h mag" style="left:44px;top:312px;font-size:62px;transform-origin:0 0;letter-spacing:.02em">${P.unit}</div>`, E.panel);
    E.sheen = $('.sheen', E.panel);
    E.pnote = mk(`<div class="abs note" style="left:860px;top:716px;width:900px;text-align:center">${P.note}</div>`);
    const pw = E.price.offsetWidth;
    // vào: perspective 14°→0°, scale .82→1
    gsap.set(E.pricePersp, { autoAlpha: 0 });
    tl.fromTo(E.pricePersp, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, ease: 'none', immediateRender: false }, 19.1);
    tl.fromTo(E.panel, { rotateY: 14, rotateZ: -4, scale: .82, transformOrigin: '50% 50%' }, { rotateY: 0, rotateZ: 0, scale: 1, duration: .6, ease: 'power3.out', immediateRender: false }, 19.1);
    [E.pre, E.price, E.unit].forEach((e, i) => { gsap.set(e, { autoAlpha: 0 }); tl.fromTo(e, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power3.out', immediateRender: false }, 19.25 + i * .1); });
    fadeIn(E.pnote, 19.7, .45, { y: 10 });
    // sheen một lần trên mép
    tl.fromTo(E.sheen, { x: -200, autoAlpha: 0 }, { x: 1000, autoAlpha: 1, duration: .9, ease: 'power1.inOut', immediateRender: false }, 20.5);
    tl.to(E.sheen, { autoAlpha: 0, duration: .05 }, 21.45);
    // thu panel: 21.7–22.2
    tl.fromTo(E.pricePersp, { top: 250, height: 440 }, { top: 240, height: 240, duration: .5, ease: 'power3.inOut', immediateRender: false }, 21.7);
    tl.fromTo(E.pre, { y: 0, scale: 1 }, { y: 4, scale: .72, duration: .5, ease: 'power3.inOut', immediateRender: false }, 21.7);
    tl.fromTo(E.price, { y: 0, scale: 1 }, { y: -10, scale: .66, duration: .5, ease: 'power3.inOut', immediateRender: false }, 21.7);
    tl.fromTo(E.unit, { x: 0, y: 0, scale: 1 }, { x: pw * .66 + 12, y: -162, scale: .66, duration: .5, ease: 'power3.inOut', immediateRender: false }, 21.7);
    tl.fromTo(E.pnote, { top: 716 }, { top: 905, duration: .5, ease: 'power3.inOut', immediateRender: false }, 21.7);

    // S07 ưu đãi
    const W = TX.offerWords;
    E.offers = TX.offers.map((o, i) => {
      const e = mk(`<div class="offer" style="left:860px;top:${560 + i * 175}px;width:900px;height:145px"><div class="reg">${W.reg} <b>${o.months}</b> ${W.month}</div><div class="arrow">→</div><div class="gift">${W.gift} <b>${o.gift}</b> ${W.month}</div></div>`);
      gsap.set(e, { autoAlpha: 0 });
      tl.fromTo(e, { autoAlpha: 0, x: 90, rotateY: -12, transformPerspective: 1400 }, { autoAlpha: 1, x: 0, rotateY: 0, duration: .3, ease: 'power3.out', immediateRender: false }, 22.0 + i * .15);
      return e;
    });
    // S07 → S08: các khối rời khung cùng hướng (về phía máy, bên trái)
    [E.pricePersp, ...E.offers, E.pnote].forEach((e, i) => tl.fromTo(e, { xPercent: 0, scale: 1, opacity: 1 }, { xPercent: -42, scale: .86, opacity: 0, duration: .5, ease: 'power3.in', immediateRender: false }, 24.95 + i * .05));

    // S08 end frame
    const EN = TX.end;
    E.logoPlate = mk(`<div class="logoPlate" style="left:910px;top:190px;width:630px;height:170px;border-radius:30px"><img src="assets/mobifone-logo.svg" width="590" height="130" alt="MobiFone"></div>`);
    E.cta = mk(`<div class="cta" style="left:930px;top:430px;width:820px;height:100px">${EN.cta}</div>`);
    E.cover = mk(`<div class="abs h" style="left:930px;top:552px;font-size:46px;font-weight:700">${EN.coverage}</div>`);
    E.url = mk(`<div class="abs" style="left:930px;top:680px"><div style="font-size:44px;font-weight:700;font-variant-numeric:normal;color:var(--cyan);letter-spacing:.01em;text-shadow:0 0 30px rgba(56,207,255,.45)">${EN.url}</div><div style="height:4px;margin-top:10px;border-radius:2px;background:linear-gradient(90deg,#38CFFF,#D946D8)"></div></div>`);
    E.endName = mk(`<div class="abs h" style="left:210px;width:520px;text-align:center;top:925px;font-size:56px">MobiWifi <span class="cy">5G</span></div>`);
    gsap.set(E.cta, { autoAlpha: 0, scale: .94, transformOrigin: '50% 50%' });
    gsap.set(E.logoPlate, { autoAlpha: 0 });
    fadeIn(E.logoPlate, 25.2, .5, { y: 24 }); fadeIn(E.cover, 25.55, .35, { y: 20 }); fadeIn(E.url, 25.6, .35, { y: 20 }); fadeIn(E.endName, 25.45, .45, { y: 16 });
    tl.fromTo(E.cta, { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'power3.out', immediateRender: false }, 25.45);
    tl.fromTo(E.cta, { scale: 1 }, { scale: 1.025, duration: .4, ease: 'sine.inOut', immediateRender: false }, 26.0);
    tl.fromTo(E.cta, { scale: 1.025 }, { scale: 1, duration: .4, ease: 'sine.inOut', immediateRender: false }, 26.4);

    // logo góc (an toàn x=1560,y=72,w≤264,h≤64): ẩn ở end frame
    E.corner = mk(`<div class="logoPlate" style="left:1560px;top:72px;width:205px;height:56px;border-radius:14px"><img src="assets/mobifone-logo.svg" width="181" height="40" alt="MobiFone"></div>`);
    fadeIn(E.corner, .35, .6);
    fadeOut(E.corner, 25.0, .35);

    built = true;
  }

  /* ---------- hạt thưa (≤45, seed cố định) ---------- */
  const fx = $('#fx').getContext('2d');
  const PART = Array.from({ length: 45 }, (_, i) => ({ x: hash(i, 1) * 1920, y: hash(i, 2) * 1080, r: 1.2 + hash(i, 3) * 2.4, s: 6 + hash(i, 4) * 22, ph: hash(i, 5) * TAU, a: .25 + hash(i, 6) * .5 }));
  const partAlpha = (t) => kv(t, [[5.0, 0], [6.0, .75], [24.8, .75], [25.75, .22], [30, .22]]);

  /* ---------- vòng sóng ---------- */
  const SPD = [[6.45, 1 / 1.8], [8.5, 1 / 2.0], [11.6, 1 / 2.0], [12.0, 1 / 1.1], [14.7, 1 / 1.1], [15.0, 1 / 2.4], [19, 1 / 2.4], [25.7, 1 / 4.2], [30, 1 / 4.2]];
  const PHI = (() => { const a = [0]; for (let i = 1; i <= 3600; i++) { const tt = 6.45 + (i - .5) * .01; a.push(a[i - 1] + kv(tt, SPD, lin) * .01); } return a; })();
  const phi = (t) => { const x = clamp((t - 6.45) / .01, 0, 3600), i = Math.floor(x); return lerp(PHI[i], PHI[Math.min(3600, i + 1)], x - i); };
  const RSTR = [[6.45, 0], [6.55, .8], [8.0, .8], [8.5, 1], [11.2, 1], [11.8, .5], [12.0, 1], [14.6, 1], [15.0, .35], [18.3, .35], [19.0, 0], [25.5, 0], [26.0, .28], [30, .28]];
  const RMAX = [[6.45, 520], [8.5, 700], [12, 820], [15, 520], [26, 700]];
  const RGATE = [[8.2, 0], [8.6, 1]];

  /* ---------- tick ---------- */
  const headFor = (t) => kv(t, [[0, 0], [.1, .14], [.18, .14], [.3, .3], [.38, .3], [.5, .43], [.55, .43], [.65, .5], [2.0, 1]], (k) => eo(k));

  function renderAt(t) {
    if (!built) return;
    t = clamp(t, 0, TOTAL);
    tl.time(t, true);
    dotN = 0; dotPool.forEach((d) => { d.shown = false; d.g.style.display = 'none'; });
    const P = prodState(t);
    stage.style.setProperty('--gx', P.cx + 'px'); stage.style.setProperty('--gy', (P.cy - 20) + 'px');

    /* nền */
    $('#bgEnd').style.opacity = eo(seg(t, 25.0, 25.75)).toFixed(3);
    $('#glow').style.opacity = kv(t, [[5.8, 0], [6.4, .75], [7.0, .55], [24.9, .55], [25.75, .8]]).toFixed(3);
    $('#grid').style.opacity = (.08 * kv(t, [[14.9, 0], [15.6, 1], [18.3, 1], [19.0, 0]])).toFixed(3);
    {
      const gscale = 1 + .02 * Math.sin(t * .4);
      $('#grid').style.transform = `perspective(1000px) rotateX(${54}deg) scale(${(1.7 * gscale).toFixed(3)}) translateY(${(t * 6 % 96).toFixed(1)}px)`;
    }

    /* cáp S01 → S02 */
    const head = t < 2.0 ? headFor(t) : 1;
    const kTight = t < 2.6 ? 1 : t < 3.3 ? lerp(1, .74, eo(seg(t, 2.6, 3.3))) : .74 + .03 * Math.sin(t * 5) * (1 - seg(t, 3.3, 4.6));
    const rel = eio(seg(t, 5.15, 5.85));
    cables.forEach((c, i) => {
      let A;
      const st = straight();
      if (t <= .65) A = st;
      else if (t < 2.6) A = mixA(st, tangle(i, 1, t), eo(seg(t, .65, 2.6)));
      else if (t < 5.15) A = tangle(i, kTight, t);
      else { const sw = sweep(i % 3).map((p, j) => [p[0], p[1] + Math.floor(i / 3) * 14 * (1 - seg(t, 5.5, 5.85)) * Math.sin(Math.PI * U[j])]); A = mixA(tangle(i, .74, 5.14), sw, rel); }
      const d = toD(A);
      const op = (i < 3 ? kv(t, [[5.8, 1], [6.15, 0]], lin) : kv(t, [[5.45, 1], [5.95, 0]], lin)) * (t < .05 ? 0 : 1);
      c.g.setAttribute('opacity', op.toFixed(3));
      c.body.setAttribute('d', d); c.core.setAttribute('d', d);
      c.body.setAttribute('stroke', mixHex(SLATE[i], i % 2 ? '#38CFFF' : '#D946D8', rel * .85));
      const dash = head >= .999 ? 'none' : `${head.toFixed(4)} 2`;
      c.body.setAttribute('stroke-dasharray', dash); c.core.setAttribute('stroke-dasharray', dash);
      c.body.setAttribute('stroke-width', (7.5 - i * .35).toFixed(2));
      // ánh cyan chạy dọc cáp 5.15–5.85
      const gs = seg(t, 5.15 + i * .02, 5.85), w = .22;
      c.glint.setAttribute('d', d);
      c.glint.setAttribute('stroke-dasharray', `${w} 3`); c.glint.setAttribute('stroke-dashoffset', (-(gs * (1 + w) - w)).toFixed(4));
      c.glint.setAttribute('opacity', (t > 5.15 && t < 6.0 ? op * Math.sin(Math.PI * gs) : 0).toFixed(3));
      c.visible = op > .01;
      // đầu cáp lúc đang chạy ngang (S01)
      if (i === 0 && t < 2.1 && t > .02) { const L = c.body.getTotalLength(); const pt = c.body.getPointAtLength(clamp(head, 0, 1) * L); dot(pt.x, pt.y, 5, .9); }
    });
    // điểm sáng tích tại nút (4.6 → 5.85)
    if (t > 4.5 && t < 6.2) { const a = kv(t, [[4.6, 0], [5.0, 1], [5.85, 1], [6.2, 0]], lin), r = kv(t, [[4.6, 6], [5.0, 18], [5.15, 20], [5.85, 60], [6.2, 80]]); dot(KNOT.x, KNOT.y, r, a); }

    // icon WiFi yếu + loading (S01)
    {
      const a1 = (t > 1.4 && t < 4.95) ? eo(seg(t, 1.4, 1.65)) * (1 - seg(t, 4.6, 4.95)) : 0, flick = (Math.floor(t * 3.2) % 3 === 2) ? .35 : 1;
      wifiG.setAttribute('transform', `translate(575 ${650 - 110}) scale(${(.6 + .4 * a1).toFixed(3)})`); wifiG.setAttribute('opacity', (a1 * flick).toFixed(3));
      const a2 = (t > 2.0 && t < 4.95) ? eo(seg(t, 2.0, 2.25)) * (1 - seg(t, 4.6, 4.95)) : 0;
      loadG.setAttribute('transform', `translate(1385 ${650 + 105}) scale(${(.6 + .4 * a2).toFixed(3)})`); loadG.setAttribute('opacity', a2.toFixed(3));
      spin.setAttribute('transform', `rotate(${((t * 420) % 360).toFixed(1)})`);
    }

    /* dải sóng R0..R2 */
    ribs.forEach((r, k) => {
      const A = ribShape(k, t), d = toD(A);
      const op = kv(t, RIBOP[k], lin);
      r.g.setAttribute('opacity', op.toFixed(3));
      r.paths.forEach((p) => p.setAttribute('d', d));
      const hp = ribHeadAt(k, t);
      const dash = hp >= .999 ? 'none' : `${hp.toFixed(4)} 2`;
      r.paths.forEach((p) => p.setAttribute('stroke-dasharray', dash));
      r.op = op; r.hp = hp;
    });

    /* điểm sáng theo dải */
    {
      const flowA = kv(t, [[8.6, 0], [9.2, 1], [14.2, 1], [14.5, 0]], lin);
      if (flowA > .01) [0, 2].forEach((k) => { const L = ribs[k].body.getTotalLength(), sp = t < 12 ? .16 : .42; for (let j = 0; j < 4; j++) { const s = ((t * sp + j / 4 + k * .13) % 1); const pt = ribs[k].body.getPointAtLength(s * L); if (Math.abs(pt.x - P.cx) < PW * P.s / 2 + 8 && Math.abs(pt.y - P.cy) < PH * P.s / 2 + 8) continue; dot(pt.x, pt.y, 4.5, flowA * Math.sin(Math.PI * s) * .95, k === 2); } });
      // điểm dẫn S03 → S04
      if (t > 11.5 && t < 12.65) {
        let x, y, r = 7, a = 1;
        if (t < 12.0) { const L = ribs[1].body.getTotalLength(), pt = ribs[1].body.getPointAtLength((1 - eo(seg(t, 11.5, 12.0))) * L); x = pt.x; y = pt.y; a = seg(t, 11.5, 11.65); }
        else if (t < 12.35) { const q = eo(seg(t, 12.0, 12.35)); x = lerp(150, 560, q); y = lerp(470, 480, q); }
        else { x = 560; y = 480; const q = seg(t, 12.35, 12.6); r = lerp(7, 14, q); a = 1 - q; }
        dot(x, y, r, a);
      }
      // nhánh S05: đầu nhánh + nút + hạt dữ liệu
      [0, 1, 2].forEach((k) => {
        if (t < 14.7 || t > 19.0) return;
        const rb = ribs[k], L = rb.body.getTotalLength();
        if (t < 15.95 && rb.hp < .999) { const pt = rb.body.getPointAtLength(rb.hp * L); dot(pt.x, pt.y, 6, clamp((rb.hp - .05) / .08), k === 1); }
        else if (t < 18.4) {
          const pe = rb.body.getPointAtLength(L), nA = kv(t, [[BR_END[k], 0], [BR_END[k] + .25, 1]], lin), pulse = .5 + .5 * Math.sin(t * 4 + k);
          dot(pe.x, pe.y, 7 + pulse * 3, nA * .9, k === 1);
          const dd = seg(t, 16.0, 16.3);
          for (let j = 0; j < 2; j++) { const s = ((t - 15.9) * .45 + j * .5) % 1, pt = rb.body.getPointAtLength(s * L); dot(pt.x, pt.y, 4, dd * Math.sin(Math.PI * s) * clamp((s - .2) / .2) * .9, k === 1); }
        }
      });
    }

    /* vòng sóng */
    {
      const S = kv(t, RSTR), mx = kv(t, RMAX), ph0 = phi(t);
      rings.forEach((rg, k) => {
        let a = 0, dB = '', dF = '';
        if (S > .005 && t >= 6.45) {
          const gate = k === 0 ? 1 : kv(t, RGATE), ph = (ph0 + k / 3) % 1;
          a = S * gate * Math.pow(1 - ph, 1.4) * clamp(ph * 8) * .85;
          const rx = lerp(PW * P.s * .55, mx, eo(ph)), ry = rx * .3;
          dB = `M${f1(P.gx - rx)} ${f1(P.gy)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(P.gx + rx)} ${f1(P.gy)}`;
          dF = `M${f1(P.gx + rx)} ${f1(P.gy)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(P.gx - rx)} ${f1(P.gy)}`;
          const sw = (1.6 + 2.6 * (1 - ph)).toFixed(2);
          rg.b.setAttribute('stroke-width', sw); rg.fr.setAttribute('stroke-width', sw);
        }
        rg.b.setAttribute('d', dB || 'M0 0'); rg.fr.setAttribute('d', dF || 'M0 0');
        rg.b.setAttribute('opacity', a.toFixed(3)); rg.fr.setAttribute('opacity', (a * .8).toFixed(3));
      });
    }

    /* sản phẩm */
    {
      const amp = kv(t, [[11.8, 1], [12.2, .4], [14.8, .4], [15.2, 1]]);
      const fl = 5 * Math.sin(TAU * t / 4.8) * amp, ry = 2.4 * Math.sin(TAU * t / 6 + 1);
      const prod = $('#prod'), p = seg(t, 5.85, 6.45), pr = eo(p);
      prod.style.transform = `translate(${f1(P.cx - PW / 2)}px,${f1(P.cy - PH / 2 + fl)}px) scale(${P.s.toFixed(4)}) rotateY(${ry.toFixed(2)}deg)`;
      prod.style.opacity = t < 5.85 ? 0 : Math.min(1, pr * 3).toFixed(3);
      prod.style.clipPath = pr >= 1 ? 'none' : `inset(0 ${((1 - pr) * 100).toFixed(2)}% 0 0)`;
      // màn sáng quét qua tâm lúc reveal
      const cur = $('#curtain'), w = PW * P.s;
      if (t > 5.8 && t < 6.5) { const x = (P.cx - w / 2) + pr * w; cur.style.opacity = (Math.pow(Math.sin(Math.PI * p), .6) * .9).toFixed(3); cur.style.transform = `translate(${f1(x - 130)}px,0) scaleX(${(.35 + .4 * Math.sin(Math.PI * p)).toFixed(3)})`; } else cur.style.opacity = 0;
      $('#flash').style.opacity = (kv(t, [[5.9, 0], [6.1, .55], [6.3, 0]], lin)).toFixed(3);
      // phích điện + đèn trạng thái (7.0–7.6)
      const cord = $('#cord'), pa = seg(t, 7.0, 7.1), pm = eo(seg(t, 7.0, 7.35));    // dây nguồn + đầu cắm trượt vào cạnh phải máy
      cord.style.opacity = pa.toFixed(3); $('#cordG').setAttribute('transform', `translate(${f1((1 - pm) * 200)} ${f1((1 - pm) * 30)})`);
      const sp = $('#spark'); sp.style.opacity = (kv(t, [[7.3, 0], [7.36, 1], [7.55, 0]], lin)).toFixed(3); sp.style.transform = `scale(${(.6 + 1.2 * seg(t, 7.3, 7.55)).toFixed(3)})`;
      document.querySelectorAll('.led').forEach((l, i) => { l.style.opacity = (eo(seg(t, 7.35 + i * .08, 7.6 + i * .08)) * (.8 + .2 * Math.sin(t * 3 + i))).toFixed(3); });
    }

    /* thiết bị S05 */
    {
      const T0 = [15.3, 15.45, 15.6], out = 1 - eo(seg(t, 18.3, 18.95));
      devs.forEach((g, k) => {
        const a = clamp(seg(t, T0[k], T0[k] + .35)) * out * out, d = DEV[k];
        const sc = (.7 + .3 * eo(seg(t, T0[k], T0[k] + .35))) * (1 - .2 * (1 - out));
        // khi thu về: bay về phía máy
        const bx = lerp(d.x, P.cx, (1 - out) * .22), by = lerp(d.y, P.cy, (1 - out) * .22) + 5 * Math.sin(t * 1.6 + k * 2) * out;
        g.setAttribute('transform', `translate(${f1(bx)} ${f1(by)}) scale(${sc.toFixed(3)})`); g.setAttribute('opacity', (t < T0[k] || out <= 0 ? 0 : a).toFixed(3));
      });
    }

    /* số 400 (đếm lên) */
    { const SPd = TX.speed; E.num.textContent = String(Math.round(SPd.value * eo(seg(t, 12.2, 12.85)))); }

    /* hạt */
    fx.clearRect(0, 0, 1920, 1080);
    const pa = partAlpha(t);
    if (pa > .005) for (const p of PART) {
      const x = (p.x + t * p.s * .6) % 1960 - 20, y = p.y + Math.sin(t * .6 + p.ph) * 18;
      fx.fillStyle = `rgba(${p.a > .55 ? '217,170,255' : '120,220,255'},${(p.a * pa * (.65 + .35 * Math.sin(t * 1.3 + p.ph))).toFixed(3)})`;
      fx.beginPath(); fx.arc(x, y, p.r, 0, TAU); fx.fill();
    }
    updateReview(t);
  }

  /* ---------- SFX (dựng offline theo mốc tuyệt đối) ---------- */
  const SFX = [];
  [.14, .3, .5].forEach((t) => SFX.push([t, 'click'])); [.9, 1.5, 2.1, 2.9].forEach((t) => SFX.push([t, 'tick']));
  SFX.push([1.4, 'glitch'], [2.0, 'glitch'], [3.1, 'pop']);
  SFX.push([4.3, 'riser', { d: 1.6 }], [5.15, 'whoosh', { d: .7 }], [5.9, 'hit'], [6.05, 'sparkle'], [6.4, 'pop']);
  SFX.push([7.05, 'whoosh', { d: .35 }], [7.33, 'click'], [7.5, 'ding'], [7.6, 'whoosh', { d: .8 }], [8.0, 'pop'], [8.15, 'pop']);
  SFX.push([11.45, 'whoosh', { d: .6 }], [12.0, 'whoosh', { d: .4 }]);
  for (let i = 0; i < 13; i++) SFX.push([12.2 + i * .05, 'tick']);
  SFX.push([12.85, 'hit'], [12.9, 'sparkle'], [14.65, 'whoosh', { d: .45 }]);
  SFX.push([15.3, 'pop'], [15.45, 'pop'], [15.6, 'pop'], [18.4, 'whoosh', { d: .6 }]);
  SFX.push([19.0, 'whoosh', { d: .5 }], [19.5, 'ding'], [20.5, 'sparkle'], [21.7, 'whoosh', { d: .4 }]);
  SFX.push([22.0, 'pop'], [22.15, 'pop'], [22.3, 'sparkle'], [24.95, 'whoosh', { d: .6 }], [25.54, 'hit'], [25.9, 'ding'], [26.0, 'pop']);
  const renderSfx = async () => {
    const sr = 48000, ac = new OfflineAudioContext(2, Math.ceil(sr * (TOTAL + 1)), sr);
    const master = ac.createGain(); master.gain.value = .8;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    let ns = 987654321; const nr = () => { ns = (ns * 1664525 + 1013904223) >>> 0; return ns / 4294967296; };
    const tone = (t, f, d, o = {}) => {
      const { type = 'sine', gain = .3, to = null, at = .012 } = o, osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t); if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      osc.connect(g).connect(master); osc.start(t); osc.stop(t + d + .05);
    };
    const noise = (t, d, o = {}) => {
      const { gain = .2, type = 'bandpass', f = 1000, to = null, q = 1, rise = 0 } = o;
      const len = Math.max(1, Math.floor(sr * d)), buf = ac.createBuffer(1, len, sr), dd = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      const g = ac.createGain();
      if (rise) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + d * rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      else { g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      src.connect(fl).connect(g).connect(master); src.start(t);
    };
    const V = {
      pop: (t) => tone(t, 420, .11, { gain: .26, to: 980 }),
      click: (t) => { tone(t, 1800, .04, { type: 'square', gain: .09 }); noise(t, .03, { gain: .14, f: 4000 }); },
      tick: (t) => tone(t, 1500, .03, { type: 'square', gain: .05 }),
      whoosh: (t, o) => noise(t, o.d || .55, { gain: .22, f: 400, to: 4200, q: .8, rise: .45 }),
      ding: (t) => { tone(t, 1320, .7, { gain: .2 }); tone(t + .02, 1980, .55, { gain: .12 }); },
      glitch: (t) => { noise(t, .07, { gain: .2, type: 'highpass', f: 3000 }); tone(t, 220, .08, { type: 'sawtooth', gain: .05, to: 90 }); },
      riser: (t, o) => noise(t, o.d || 1.4, { gain: .26, f: 250, to: 7000, q: .9, rise: .95 }),
      hit: (t) => { tone(t, 90, .8, { gain: .6, to: 40 }); noise(t, .5, { gain: .26, type: 'lowpass', f: 800 }); },
      sparkle: (t) => [2400, 3100, 4000].forEach((f, i) => tone(t + i * .05, f, .25, { gain: .055 })),
    };
    for (const [t, name, o] of SFX) if (V[name] && t >= 0 && t < TOTAL) V[name](t, o || {});
    const buf = await ac.startRendering(), n = buf.length, ch = buf.numberOfChannels;
    const bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  /* ---------- thanh review ngoài khung ---------- */
  let playing = true, scrubbing = false;
  const rvTime = $('#rvTime'), rvBar = $('#rvBar');
  function updateReview(t) { if (window.__RENDER) return; rvTime.textContent = `${t.toFixed(2)} / ${TOTAL.toFixed(2)}`; if (!scrubbing) rvBar.value = t; }
  if (!window.__RENDER) {
    $('#rvStatus').textContent = M.status.join(' · ');
    $('#rvJump').innerHTML = M.reviewTimes.map((v) => `<a data-t="${v}">${v}</a>`).join('');
    $('#rvJump').addEventListener('click', (e) => { const v = e.target.dataset?.t; if (v != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+v); } });
    $('#rvPlay').addEventListener('click', () => { playing = !playing; $('#rvPlay').textContent = playing ? '❚❚' : '▶'; if (playing) { t0 = null; base = cur; } });
    rvBar.addEventListener('input', () => { scrubbing = true; playing = false; $('#rvPlay').textContent = '▶'; seekTo(+rvBar.value); });
    rvBar.addEventListener('change', () => { scrubbing = false; });
  }

  /* ---------- hợp đồng với renderer ---------- */
  let cur = 0, t0 = null, base = 0;
  const seekTo = (t) => { cur = t; renderAt(t); };
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = clamp((now - t0) / 1000, 0, TOTAL); renderAt(cur); }
    else if (playing) { if (t0 == null) t0 = now; cur = clamp(base + (now - t0) / 1000, 0, TOTAL); renderAt(cur); if (cur >= TOTAL) { playing = false; $('#rvPlay').textContent = '▶'; } }
    window.requestAnimationFrame(loop);
  };
  const fit = () => {
    const h = window.__RENDER ? innerHeight : innerHeight - 56, k = Math.min(innerWidth / 1920, h / 1080);
    stage.style.transform = `scale(${k})`; stage.style.left = ((innerWidth - 1920 * k) / 2) + 'px';
  };
  fit(); addEventListener('resize', fit);

  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = M.voice.map((c) => ({ id: c.id, start: c.start }));     // mốc VO (dự kiến) — để renderer gắn file thoại theo id
  const fontsReady = Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Inter`, 'ĐĂNG KÝ TỐC ĐỘ PHỨC TẠP ẠỆỞỪ ấ ộ ử ữ ế ơ ư đ 0123 137.000'))).then(() => document.fonts.ready);
  const imgsReady = [$('#prodImg'), ...[...document.images]].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })));
  window.__quizReady = Promise.all([fontsReady, ...imgsReady]).then(() => { build(); const imgs2 = [...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })); return Promise.all(imgs2); }).then(() => { renderAt(0); });
  window.__quizPlay = () => { t0 = null; window.requestAnimationFrame(loop); };
  window.__quizAudio = () => renderSfx();
  window.__snapTo = (ms) => { renderAt(ms / 1000); };
  window.__renderAt = renderAt;
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => { if (q != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+q); } window.__quizPlay(); });
})();
