/* MobiWifi 5G — BẢN DỌC 9:16 (1080×1920, 30fps) của promo/mobiwifi/app.js: cùng kịch bản, mốc thời gian, VO, nhạc, SFX; CHỈ khác bố cục (toạ độ dọc).
   Trang: portrait.html + style-portrait.css; render: --formats=shorts. Vùng an toàn Shorts/Reels: giữ nội dung chính trong y ≈ 120–1580.
   (Gốc: motion graphic 30s 1920×1080 — BRIEF V2 + sửa theo phản hồi khách V5.)
   Một master timeline GSAP (paused) cho chữ/panel/thẻ + các hàm thuần theo t cho hook, cáp, sóng, số đếm, hạt, hộp quà; tất cả gọi từ renderAt(t).
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __snapTo (+ QUIZ_DATA ở mobiwifi-launch.js).
   Dữ liệu/chữ/token: mobiwifi-launch.js. Bản brief V1: promo/mobiwifi/archive/.

   Dòng thời gian (tuyệt đối):
   00–03 hook · 03–07 reveal+cắm điện · 07–10 tốc độ 400 · 10–13 đa thiết bị (nhà→văn phòng) · 13–16 giá 137.000Đ
   16–20 mượn/mua · 20–26 hộp quà + ưu đãi · 26–30 end frame.
   Nền: mesh gradient xanh đậm loang đậm–nhạt + aurora trôi chậm + halo quanh thiết bị; chữ trắng/cyan; logo sản phẩm MobiWifi 5G từ website MobiFone.
   Sau 27,1s chỉ giữ layout/chữ; ambient theo playhead để line và ánh CTA không bị đóng băng. */
(() => {
  const PL = 1.3;   // dời cảnh cắm điện (cáp, phích, tia lửa, LED, SFX) cho khớp lời "chỉ cần cắm điện" (V5, v02 dài hơn)
  const M = window.MOBI, TX = M.text, TOTAL = M.total, TAU = Math.PI * 2, NS = 'http://www.w3.org/2000/svg';
  const $ = (s, p = document) => p.querySelector(s);
  const stage = $('#stage'), ui = $('#ui'), blobs = [...document.querySelectorAll('#aurora .blob')];
  for (const [k, v] of Object.entries(M.tokens)) document.documentElement.style.setProperty('--' + k, v);
  if (window.__RENDER) document.body.classList.add('render');

  /* ---------- toán ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const lin = (k) => clamp(k);
  const eoBack = (k) => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const bounce = (x) => { x = clamp(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) { x -= 1.5 / d; return n * x * x + .75; } if (x < 2.5 / d) { x -= 2.25 / d; return n * x * x + .9375; } x -= 2.625 / d; return n * x * x + .984375; };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263 + M.seed) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000; };
  const kv = (t, a, e = eio) => {
    if (t <= a[0][0]) return a[0][1];
    for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return a[i][1] + (a[i + 1][1] - a[i][1]) * e((t - a[i][0]) / (a[i + 1][0] - a[i][0]));
    return a[a.length - 1][1];
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixHex = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
  const f1 = (n) => n.toFixed(1);
  const fmtVN = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const mk = (html, parent = ui) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstElementChild; parent.appendChild(n); return n; };
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };


  /* ---------- WARP: thời gian thiết kế → thời gian thật (V6, bản thu liền mạch vo3/) ----------
     Mọi hằng số thời gian trong file này là THỜI GIAN THIẾT KẾ (nhịp cũ, cảnh cắt ở 3/7/10/13/16/20/26). Bảng dưới ánh xạ sang thời gian thật
     để từng cảnh bám câu thoại (mốc thật = lúc từ khoá được đọc, đo từ audio/vo2/new voice.m4a). Cắt cảnh thật nằm trên phách 0,5s của nhạc:
     3,0 · 8,5 · 10,5 · 13,5 · 16,5 · 20,0 · 25,0. Ghi chú [thiết kế, thật]. Sửa bảng ở CẢ app.js và app-portrait.js. */
  const WARP = [
    [0, 0], [.1, .15], [1.0, 1.55], [2.0, 2.4], [2.8, 2.8], [3.0, 3.0],   // hook: “Mạng chậm” .2 · “kéo cáp” 1.6 · “khoan tường” 2.5 · freeze 2.8–3.0
    [3.6, 4.05], [6.3, 7.2],                                              // reveal: “đã có MobiWifi 5G…” 4.15 · cắm điện 6.9–7.4
    [7.0, 8.5], [8.4, 9.4], [9.2, 9.9], [10.0, 10.5],                     // tốc độ: “Tốc độ” 8.8 · “400” 9.44–9.84
    [11.3, 12.05], [12.85, 13.4], [13.0, 13.5],                           // đa thiết bị: “nhiều thiết bị” 11.4 · “linh hoạt mọi vị trí” 12.3–13.44
    [13.45, 14.3], [14.15, 15.6], [16.0, 16.5],                           // giá: “137.000” 14.4–15.7 · “mỗi tháng” 15.9
    [19.7, 19.95], [21.0, 20.9], [22.7, 22.3], [25.65, 24.7], [26.0, 25.0], // mượn/mua (mượn 18.56 · mua 19.28) · “6 tháng” 20.3 · “12 tháng” 22.4 · hết ưu đãi 24.9
    [27.6, 26.6], [31, 30],                                               // kết: “Đăng ký ngay hôm nay” 25.1 · “kiểm tra vùng phủ” 26.3
  ];
  const warpMap = (x, from, to) => {
    if (x <= WARP[0][from]) return WARP[0][to];
    for (let i = 0; i < WARP.length - 1; i++) {
      const a = WARP[i], b = WARP[i + 1];
      if (x < b[from]) return a[to] + (b[to] - a[to]) * (x - a[from]) / (b[from] - a[from]);
    }
    return WARP[WARP.length - 1][to] + (x - WARP[WARP.length - 1][from]);
  };
  const toDesign = (real) => warpMap(real, 1, 0), toReal = (design) => warpMap(design, 0, 1);

  /* ---------- sản phẩm: vị trí theo thời gian ---------- */
  const PW = 1180, PH = 891;   // packshot wifi5g.png (cắt sát), ngang ~1,32:1
  const PK = [ // t, cx, cy, boxW, boxH
    [3.4, 540, 990, 600, 453], [7.0, 540, 990, 600, 453], [7.6, 540, 1330, 520, 392], [9.7, 540, 1330, 520, 392],
    [10.4, 540, 1050, 480, 362], [13.0, 540, 1050, 480, 362], [13.6, 540, 1230, 440, 332], [15.9, 540, 1230, 440, 332],
    [16.7, 540, 565, 250, 189], [19.7, 540, 565, 250, 189], [20.25, 540, 800, 200, 151], [26.0, 540, 740, 480, 362],
  ];
  const col = (i) => PK.map((r) => [r[0], r[i]]);
  const PKc = [col(1), col(2), col(3), col(4)];
  function prodState(t) {
    const cx = kv(t, PKc[0]), cy = kv(t, PKc[1]), bw = kv(t, PKc[2]), bh = kv(t, PKc[3]);
    const s = Math.min(bw / PW, bh / PH);
    return { cx, cy, s, gx: cx, gy: cy + (PH / 2 - 55) * s };
  }

  /* ---------- dải/cáp: 13 điểm neo → 12 đoạn cubic (cùng topology để nội suy) ---------- */
  const N = 13, U = Array.from({ length: N }, (_, j) => j / (N - 1));
  const X0 = (u) => lerp(-80, 1160, u);
  const mixA = (A, B, k) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * k, p[1] + (B[i][1] - p[1]) * k]);
  const toD = (A) => {
    let d = `M${f1(A[0][0])} ${f1(A[0][1])}`;
    for (let i = 0; i < N - 1; i++) {
      const p0 = A[Math.max(i - 1, 0)], p1 = A[i], p2 = A[i + 1], p3 = A[Math.min(i + 2, N - 1)];
      d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d;
  };

  /* hình dạng cáp (hook) */
  const KNOT = { x: 560, y: 1150 };
  const straight = () => U.map((u) => [X0(u), KNOT.y]);
  const tangle = (i, kk, t) => U.map((u, j) => {
    const w = Math.exp(-Math.pow((u - .5) / .17, 2));
    const ang = (u - .5) * TAU * (1.6 + hash(i, 1) * 1.2) + hash(i, 2) * TAU;
    const rad = w * (90 + hash(i, 3) * 140) * kk;
    const jx = (hash(i * 31 + j, Math.floor(t * 10)) - .5) * 6 * w, jy = (hash(i * 17 + j, Math.floor(t * 10) + 99) - .5) * 6 * w;
    return [X0(u) + 20 + Math.cos(ang) * rad * 1.45 + jx, KNOT.y + (i - 3.5) * 7 * (1 - w) + Math.sin(ang) * rad * .66 + jy];
  });
  // tt = thời gian đã "đóng băng" (Freeze Frame 2,8→3,0s)
  const cableShape = (i, tt) => {
    if (tt <= .12) return straight();
    if (tt < 1.4) return mixA(straight(), tangle(i, 1, tt), eo(seg(tt, .12, 1.4)));
    const kk = tt < 2.0 ? lerp(1, .74, eo(seg(tt, 1.4, 2.0))) : .74 + .03 * Math.sin(tt * 7) * (1 - seg(tt, 2.0, 2.8));
    return tangle(i, kk, tt);
  };

  /* hình dạng dải sóng R0..R2 */
  const toNumber = (k, t) => U.map((u) => [540 + (k - 1) * 70 + (k - 1) * 150 * Math.sin(Math.PI * u) + 10 * Math.sin(t * 3 + u * 8 + k) * Math.sin(Math.PI * u), lerp(830, 1250, u)]);
  const DEV = [{ x: 220, y: 800, ex: 285, ey: 855, bow: -50 }, { x: 540, y: 1470, ex: 540, ey: 1400, bow: 50 }, { x: 850, y: 760, ex: 775, ey: 825, bow: -40 }];   // điện thoại · laptop · TV
  const DEV_SC = 1.1, HUB = { x: 540, y: 640 };   // thiết bị phóng 1,1×; điểm hội tụ sang thẻ giá
  const branch = (k, t) => {
    const P = prodState(t), sx = P.cx, sy = P.cy - 10, d = DEV[k];
    const dx = d.ex - sx, dy = d.ey - sy, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    return U.map((u) => { const off = d.bow * Math.sin(Math.PI * u) + 7 * Math.sin(t * 2.2 + u * 7 + k * 2) * Math.sin(Math.PI * u); return [lerp(sx, d.ex, u) + nx * off, lerp(sy, d.ey, u) + ny * off]; });
  };
  const collapse = (k) => U.map((u) => [lerp(DEV[k].ex, HUB.x, u), lerp(DEV[k].ey, HUB.y, u)]);
  const rect = (k) => U.map((u) => k === 0 ? [150 + 780 * u, 480] : k === 1 ? [930, 480 + 340 * u] : [930 - 780 * u, 820]);
  const blockRect = (k) => U.map((u) => k === 0 ? [110 + 860 * u, 888] : k === 1 ? [970, 888 + 434 * u] : [970 - 860 * u, 1322]);
  const BAND = [{ rx: 330, ry: 235, a0: -200, a1: -20 }, { rx: 350, ry: 205, a0: 25, a1: 205 }, { rx: 370, ry: 300, a0: -38, a1: 38 }];
  const band = (k, t) => { const P = prodState(t), b = BAND[k], dr = 5 * Math.sin(t * .5 + k) * Math.PI / 180; return U.map((u) => { const a = lerp(b.a0, b.a1, u) * Math.PI / 180 + dr; return [P.cx + b.rx * Math.cos(a), P.cy + b.ry * Math.sin(a)]; }); };
  const RIBKEYS = [0, 1, 2].map((k) => [
    [7.0, (t) => toNumber(k, t)], [9.0, (t) => toNumber(k, t)], [10.0, (t) => branch(k, t)], [12.85, (t) => branch(k, t)],
    [13.1, () => collapse(k)], [13.5, () => rect(k)], [16.0, () => rect(k)], [25.0, () => blockRect(k)], [26.0, (t) => band(k, t)], [30, (t) => band(k, t)],
  ]);
  const ribShape = (k, t) => {
    const a = RIBKEYS[k];
    if (t <= a[0][0]) return a[0][1](t);
    for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return mixA(a[i][1](t), a[i + 1][1](t), eio((t - a[i][0]) / (a[i + 1][0] - a[i][0])));
    return a[a.length - 1][1](t);
  };
  const RIBOP = [0, 1, 2].map((k) => [[7.0, 0], [7.08 + k * .06, 1], [8.5, 1], [8.9, 0], [10.1, 0], [10.2, 1], [13.1, 1], [13.45, 1], [13.9, 0], [24.9, 0], [25.4, 1], [27.0, 1], [27.8, .55], [30, .55]]);
  const BR = [10.1, 10.25, 10.4];
  const ribWin = (k, t) => {   // đoạn path được vẽ [a,b]
    if (t < 9.5) { const h = eo(seg(t, 7.05 + .08 * k, 7.95 + .08 * k)); return [1 - h, 1]; }   // từ máy chạy về phía số 400
    if (t < 13.1) return [0, eo(seg(t, BR[k], BR[k] + .7))];                                       // nhánh mọc ra từ máy
    return [0, 1];
  };

  /* ---------- DOM: nền V1 tăng tươi, cùng một dải xanh đêm–chàm ---------- */
  // Nhà và văn phòng dùng chung một bảng màu kiến trúc (xanh nhạt, alpha thấp), cùng hướng sáng và mặt sàn.
  const AR = (a) => `rgba(228,244,255,${Math.min(1, a * 1.05).toFixed(3)})`;
  const FLOOR = `<rect y="1380" width="1080" height="540" fill="${AR(.12)}"/><rect y="1372" width="1080" height="10" fill="${AR(.16)}"/>`;
  const HOME = `<svg viewBox="0 0 1080 1920">${FLOOR}
    <g><rect x="70" y="520" width="330" height="400" rx="10" fill="${AR(.07)}" stroke="${AR(.24)}" stroke-width="8"/><path d="M235 520V920M70 720H400" stroke="${AR(.2)}" stroke-width="6"/>
      <polygon points="70,920 400,920 640,1380 -80,1380" fill="${AR(.04)}"/></g>
    <g fill="${AR(.13)}"><rect x="70" y="1190" width="620" height="190" rx="36"/><rect x="110" y="1100" width="540" height="150" rx="34"/><rect x="40" y="1170" width="80" height="210" rx="34"/><rect x="640" y="1170" width="80" height="210" rx="34"/></g>
    <g><path d="M940 910V1380" stroke="${AR(.2)}" stroke-width="8"/><path d="M880 910L1000 910L972 825L908 825Z" fill="${AR(.16)}"/><circle cx="940" cy="880" r="170" fill="${AR(.04)}"/></g>
    <g fill="${AR(.14)}"><path d="M740 1340L840 1340L826 1420L754 1420Z"/><ellipse cx="790" cy="1280" rx="26" ry="70" transform="rotate(-18 790 1280)"/><ellipse cx="840" cy="1270" rx="24" ry="66" transform="rotate(20 840 1270)"/><ellipse cx="790" cy="1240" rx="22" ry="62"/></g></svg>`;
  const OFFICE = `<svg viewBox="0 0 1080 1920">${FLOOR}
    <path d="M60 1388V1580M1020 1388V1580" stroke="${AR(.16)}" stroke-width="14"/>
    <g fill="${AR(.08)}" stroke="${AR(.24)}" stroke-width="5"><rect x="70" y="1120" width="300" height="200" rx="12"/><rect x="410" y="1150" width="260" height="170" rx="12"/><path d="M210 1320H230V1370H210ZM530 1320H550V1370H530Z" stroke="none" fill="${AR(.2)}"/></g>
    <g><rect x="580" y="520" width="440" height="380" fill="${AR(.07)}" stroke="${AR(.24)}" stroke-width="6"/><g stroke="${AR(.14)}" stroke-width="10"><path d="M580 575H1020M580 635H1020M580 695H1020M580 755H1020M580 815H1020M580 875H1020"/></g></g>
    <g fill="${AR(.15)}"><rect x="700" y="1000" width="290" height="12"/><rect x="720" y="950" width="26" height="50"/><rect x="754" y="938" width="22" height="62"/><rect x="784" y="956" width="28" height="44"/><rect x="830" y="944" width="24" height="56"/><circle cx="900" cy="970" r="28"/></g></svg>`;
  const BG = [];
  const mkBg = (css, from, to, inner = '') => { const d = document.createElement('div'); d.className = 'bgl'; d.style.background = css; d.innerHTML = inner; $('#bgs').appendChild(d); const o = { d, from, to, fade: .35 }; BG.push(o); return o; };
  // Nền mesh dạng dọc: cùng màu/độ sáng với M.surfaces (bản ngang), bán kính elip quy đổi theo khung 1080×1920.
  const SURFACE = (() => {
    const mesh = (a, b, c) => [
      `radial-gradient(ellipse 96% 40% at ${a},rgba(30,128,255,0.58),transparent 72%)`,
      `radial-gradient(ellipse 64% 28% at ${b},rgba(56,207,255,0.24),transparent 70%)`,
      `radial-gradient(ellipse 84% 34% at ${c},rgba(112,64,235,0.30),transparent 72%)`,
      'linear-gradient(160deg,#040A3E 0%,#0A1E8E 52%,#061266 100%)',
    ].join(',');
    return {
      hook: mesh('60% 62%', '90% 36%', '6% 94%'), hero: mesh('50% 56%', '82% 84%', '4% 96%'), studio: mesh('50% 58%', '84% 24%', '8% 92%'),
      price: mesh('50% 44%', '24% 74%', '94% 96%'), options: mesh('50% 52%', '50% 14%', '6% 92%'), offers: mesh('50% 44%', '26% 72%', '94% 94%'), end: mesh('50% 38%', '80% 18%', '96% 92%'),
    };
  })();
  mkBg(SURFACE.hook, 0, 3.0).fade = .6;
  const sweepBg = mkBg(SURFACE.hero, 3.0, 7.0);       // hero tối, máy trắng nổi rõ
  mkBg(SURFACE.hero, 7.0, 10.0);                      // giữ nguyên studio cho cảnh tốc độ
  const lifestyleBg = mkBg(SURFACE.studio, 10.0, 11.9, HOME);
  const officeBg = mkBg(SURFACE.studio, 11.3, 13.0, OFFICE);
  mkBg(SURFACE.price, 13.0, 16.0);
  mkBg(SURFACE.options, 16.0, 20.0);
  mkBg(SURFACE.offers, 20.0, 25.8);
  const endBg = mkBg(SURFACE.end, 25.7, 31); endBg.fade = .6;

  /* Mạch nền nằm ở mép khung, không phủ lên chữ / máy; chuyển động luôn tính từ thời gian tuyệt đối. */
  const TECH_PATHS = [
    'M-80 164H226L310 80H730', 'M-80 191H246L330 107H632', 'M-80 218H266L350 134H536',
    'M440 58H690L868 236H1160', 'M540 85H678L856 263H1160', 'M640 112H666L844 290H1160',
    'M-80 1788H202L390 1600H700', 'M-80 1820H224L412 1632H660', 'M-80 1852H246L434 1664H610',
    'M320 1848H648L856 1640H1160', 'M410 1876H668L876 1668H1160', 'M500 1904H688L896 1696H1160',
  ];
  const techLines = TECH_PATHS.map((d, i) => {
    const g = svgEl('g', {}, $('#tech'));
    svgEl('path', { d, fill: 'none', stroke: '#E4F4FF', 'stroke-width': 1.5, opacity: .22, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const pulse = svgEl('path', { d, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.2, opacity: .38, pathLength: 1, 'stroke-dasharray': '.045 .955', 'stroke-linecap': 'round' }, g);
    return { pulse, phase: i * .137 };
  });

  /* ---------- DOM: SVG ---------- */
  const back = $('#back'), front = $('#front');
  const defsF = svgEl('defs', {}, front);
  const mkRg = (id, c) => { const g = svgEl('radialGradient', { id }, defsF); [['0', '#fff', 1], ['.35', c[0], .85], ['1', c[1], 0]].forEach(([o, col, a]) => svgEl('stop', { offset: o, 'stop-color': col, 'stop-opacity': a }, g)); };
  mkRg('rgDot', ['#9BEBFF', '#38CFFF']); mkRg('rgDotM', ['#F59BF0', '#D946D8']);
  const mkLg = (id, c0, c1) => { const g = svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 1 }, defsF); svgEl('stop', { offset: 0, 'stop-color': c0 }, g); svgEl('stop', { offset: 1, 'stop-color': c1 }, g); };
  mkLg('lgFront', '#087CC1', '#004B8D'); mkLg('lgScreen', '#27B8EF', '#77D9FA'); mkLg('lgBase', '#0061AF', '#004B8D');
  mkLg('lgGiftF', '#F23840', '#D41624'); mkLg('lgGiftL', '#F64C50', '#ED1C24');
  // hào quang quanh thiết bị / hộp quà (cyan → azure → trong suốt)
  { const g = svgEl('radialGradient', { id: 'rgHalo' }, defsF); [['0', '#A8E8FF', .85], ['.45', '#3C9BFF', .45], ['1', '#1E6EFF', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); }
  // dây hook dùng cùng bảng màu cyan–tím–magenta với dải sóng phía sau (gRib/gRibB ở #back), thêm 2 biến thể để các sợi không trùng màu
  [['gRibC', ['#38CFFF', '#2E7BFF', '#A783FF']], ['gRibD', ['#A783FF', '#38CFFF', '#D946D8']]].forEach(([id, cs]) => {
    const g = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1080, y2: 0 }, defsF);
    cs.forEach((c, i) => svgEl('stop', { offset: i / 2, 'stop-color': c }, g));
  });
  { const f = svgEl('filter', { id: 'blurCab', filterUnits: 'userSpaceOnUse', x: -200, y: -200, width: 2400, height: 2400 }, defsF); svgEl('feGaussianBlur', { stdDeviation: 8 }, f); }
  const clipCab = svgEl('clipPath', { id: 'cabClip' }, defsF), clipRect = svgEl('rect', { x: -200, y: -200, width: 2400, height: 2400 }, clipCab);
  $('#cables').setAttribute('clip-path', 'url(#cabClip)');

  // cáp hook: 8 sợi; chẵn lao vào từ trái, lẻ lao vào từ phải
  const cables = Array.from({ length: 8 }, (_, i) => {
    const g = svgEl('g', {}, $('#cables'));
    const grad = `url(#${['gRib', 'gRibB', 'gRibC', 'gRibD'][i % 4]})`;
    const glow = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 20, stroke: grad, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#blurCab)', opacity: .5 }, g);
    const body = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 7.5, stroke: grad, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const core = svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': 2, stroke: 'rgba(235,250,255,.85)', 'stroke-linecap': 'round' }, g);
    return { g, glow, body, core };
  });
  const tmpPath = svgEl('path', { fill: 'none' }, $('#glints'));
  // dải sóng R0..R2 (sau sản phẩm)
  const ribs = [0, 1, 2].map((k) => {
    const g = svgEl('g', {}, $('#ribBack'));
    const mk3 = (w, stroke, extra = {}) => svgEl('path', { pathLength: 1, fill: 'none', 'stroke-width': w, stroke, 'stroke-linecap': 'round', ...extra }, g);
    const glow = mk3(26, k === 1 ? 'url(#gRibB)' : 'url(#gRib)', { filter: 'url(#blur14)', opacity: .55 });
    const body = mk3(8.5, k === 1 ? 'url(#gRibB)' : 'url(#gRib)');
    const core = mk3(2.6, 'rgba(255,255,255,.9)');
    // Hai lớp runner + đầu sáng cùng nằm sau ảnh máy, tránh hạt sáng lướt qua mặt sản phẩm.
    const runnerGlow = mk3(17, '#8BDFFF', { class: 'orbitRunnerGlow', filter: 'url(#blur14)', opacity: 0 });
    const runner = mk3(4, '#FFFFFF', { class: 'orbitRunner', opacity: 0 });
    const headHalo = svgEl('circle', { r: 14, fill: 'url(#rgDot)', opacity: 0 }, g);
    const head = svgEl('circle', { r: 3.6, fill: '#FFFFFF', class: 'orbitHead', opacity: 0 }, g);
    return { g, paths: [glow, body, core], body, runnerGlow, runner, headHalo, head };
  });
  // vòng sóng
  const rings = [0, 1, 2].map((k) => {
    const stroke = '#E4F6FF';   // đồng bộ với setSignalColors
    return { b: svgEl('path', { fill: 'none', stroke, 'stroke-width': 3, 'stroke-linecap': 'round' }, $('#ringsBack')), fr: svgEl('path', { fill: 'none', stroke, 'stroke-width': 3, 'stroke-linecap': 'round' }, $('#ringsFront')) };
  });

  // ổ điện + dây nguồn (toạ độ màn hình)
  const OUT = { x: 960, y: 1290 }, PLUG_END = { x: 864, y: 1295 };
  const outletG = $('#outletG');
  outletG.innerHTML = `<g transform="translate(${OUT.x} ${OUT.y})"><rect x="-44" y="-58" width="88" height="116" rx="16" fill="#f7fafd" stroke="#9db4c8" stroke-width="3"/><rect x="-44" y="-58" width="88" height="116" rx="16" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"/>
    <rect x="-22" y="-26" width="9" height="26" rx="3" fill="#6b7a8c"/><rect x="13" y="-26" width="9" height="26" rx="3" fill="#6b7a8c"/><circle cx="0" cy="30" r="5" fill="#b0bccb"/></g>`;
  // dây nguồn nằm ở lớp SAU máy: đầu dây chui ra từ mép/sau thân máy nên không bao giờ lơ lửng hay "đứt"; ổ + phích nằm lớp trước
  const cordG = svgEl('g', { opacity: 0 }, back);
  const cordOut = svgEl('path', { pathLength: 1, fill: 'none', stroke: '#6f8297', 'stroke-width': 12, 'stroke-linecap': 'round' }, cordG);
  const cordBody = svgEl('path', { pathLength: 1, fill: 'none', stroke: '#eef4fa', 'stroke-width': 7, 'stroke-linecap': 'round' }, cordG);
  const plugG = svgEl('g', {}, outletG);
  plugG.innerHTML = `<rect x="0" y="-21" width="52" height="42" rx="9" fill="#f4f8fc" stroke="#9db4c8" stroke-width="3"/><rect x="52" y="-13" width="16" height="7" rx="2" fill="#c3d0de"/><rect x="52" y="6" width="16" height="7" rx="2" fill="#c3d0de"/>`;

  // wifi yếu + loading (hook)
  const s1ico = $('#devices');
  const wifiG = svgEl('g', {}, s1ico);
  svgEl('circle', { r: 62, fill: 'rgba(40,52,140,.78)', stroke: '#C9C5F6', 'stroke-width': 3 }, wifiG);
  const wArcs = [[44, .28], [31, .4], [18, 1]].map(([r, o], i) => svgEl('path', { d: `M${-r * .8} ${-r * .55 + 24}A${r} ${r} 0 0 1 ${r * .8} ${-r * .55 + 24}`, fill: 'none', stroke: i === 2 ? '#ED1C24' : '#DCE2FA', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: o }, wifiG));
  const wDot = svgEl('circle', { cx: 0, cy: 24, r: 5.5, fill: '#ED1C24' }, wifiG);
  const loadG = svgEl('g', {}, s1ico);
  svgEl('circle', { r: 62, fill: 'rgba(40,52,140,.78)', stroke: '#C9C5F6', 'stroke-width': 3 }, loadG);
  const spin = svgEl('g', {}, loadG);
  svgEl('circle', { r: 30, fill: 'none', stroke: 'rgba(220,226,250,.3)', 'stroke-width': 8 }, spin);
  svgEl('path', { d: 'M0 -30A30 30 0 1 1 -26 15', fill: 'none', stroke: '#ED1C24', 'stroke-width': 8, 'stroke-linecap': 'round' }, spin);

  // thiết bị S4 (2.5D: mặt bên lệch +9,+9, cùng hướng sáng)
  const mkDev = (html) => { const g = svgEl('g', {}, s1ico); g.innerHTML = `<circle r="185" fill="url(#rgHalo)"/>` + html; return g; };
  const sideC = '#004B8D';
  const devPhone = mkDev(`<rect x="-41" y="-76" width="100" height="170" rx="20" fill="${sideC}"/><rect x="-50" y="-85" width="100" height="170" rx="20" fill="url(#lgFront)" stroke="#78C9EF" stroke-width="3"/>
    <rect x="-41" y="-72" width="82" height="140" rx="10" fill="url(#lgScreen)" opacity=".5"/><rect x="-14" y="-78" width="28" height="6" rx="3" fill="#003D70"/>
    <path d="M-22 -8A30 30 0 0 1 22 -8M-14 2A19 19 0 0 1 14 2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="14" r="4.5" fill="#fff"/><path d="M-47 -62V-30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/>`);
  const devLaptop = mkDev(`<path d="M-100 55h200l-10 14h-180z" fill="${sideC}"/><rect x="-85" y="-56" width="180" height="112" rx="12" fill="${sideC}"/>
    <rect x="-94" y="-65" width="180" height="112" rx="12" fill="url(#lgFront)" stroke="#78C9EF" stroke-width="3"/><rect x="-84" y="-55" width="160" height="92" rx="6" fill="url(#lgScreen)" opacity=".5"/>
    <path d="M-110 47h220l-12 16h-196z" fill="url(#lgBase)" stroke="#78C9EF" stroke-width="2.5"/><rect x="-18" y="49" width="36" height="5" rx="2.5" fill="#003D70"/>
    <path d="M-40 -14A52 52 0 0 1 40 -14M-26 2A32 32 0 0 1 26 2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="18" r="5" fill="#fff"/>`);
  const devTV = mkDev(`<rect x="-100" y="-62" width="220" height="136" rx="12" fill="${sideC}"/><rect x="-110" y="-72" width="220" height="136" rx="12" fill="url(#lgFront)" stroke="#78C9EF" stroke-width="3"/>
    <rect x="-100" y="-62" width="200" height="116" rx="6" fill="url(#lgScreen)" opacity=".5"/><path d="M-30 64H30L40 86H-40Z" fill="url(#lgBase)" stroke="#78C9EF" stroke-width="2.5"/><rect x="-60" y="84" width="120" height="8" rx="4" fill="${sideC}"/>
    <path d="M-44 -14A56 56 0 0 1 44 -14M-28 4A34 34 0 0 1 28 4" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><circle cx="0" cy="22" r="5.5" fill="#fff"/>`);
  const devs = [devPhone, devLaptop, devTV];
  devs.forEach((g) => g.setAttribute('opacity', 0));

  // hộp quà đỏ nguyên bản, ruy băng trắng (2.5D)
  const giftG = $('#giftG');
  giftG.innerHTML = `<g id="gBox"><circle id="gGlow" cx="20" cy="-20" r="360" fill="url(#rgHalo)" opacity="0"/>
    <polygon points="-110,-10 110,-10 150,-45 -70,-45" fill="#A40F19"/><polygon id="gMouth" points="-110,-10 110,-10 150,-45 -70,-45" fill="#E4F4FF" opacity="0"/>
    <rect x="-110" y="-10" width="220" height="160" fill="url(#lgGiftF)" stroke="rgba(255,255,255,.35)" stroke-width="2"/><polygon points="110,-10 150,-45 150,115 110,150" fill="#B81220"/>
    <rect x="-20" y="-10" width="40" height="160" fill="#FFFFFF"/><polygon points="110,-10 150,-45 150,115 110,150" fill="none"/>
    <g id="gLid"><rect x="-122" y="-70" width="244" height="60" fill="url(#lgGiftL)" stroke="rgba(255,255,255,.4)" stroke-width="2"/><polygon points="122,-70 162,-105 162,-45 122,-10" fill="#C31928"/><polygon points="-122,-70 122,-70 162,-105 -82,-105" fill="#FF676D"/>
      <rect x="-20" y="-70" width="40" height="60" fill="#FFFFFF"/><polygon points="-20,-70 20,-70 60,-105 20,-105" fill="#E7F3FA"/>
      <g id="gBow" transform="translate(20 -87)">
        <ellipse id="gBowShadow" cx="2" cy="8" rx="66" ry="9" fill="#7A0A14" opacity=".38"/>
        <g id="gBowTails">
          <path d="M-5 2 L-50 17 L-40 26 L-47 33 L-1 14 Z" fill="url(#lgBowT)" stroke="#B4D3E8" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M5 2 L50 17 L41 26 L48 33 L1 14 Z" fill="url(#lgBowT)" stroke="#B4D3E8" stroke-width="1.6" stroke-linejoin="round"/>
        </g>
        <g id="gBowL"><path d="M-3 -2 C-12 -46 -64 -70 -90 -48 C-108 -32 -84 6 -3 4 Z" fill="url(#lgBow)" stroke="#B4D3E8" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M-12 -3 C-26 -30 -58 -48 -80 -38 C-66 -18 -40 -6 -12 1 Z" fill="#D9EAF7" opacity=".9"/><path d="M-20 -22 C-40 -42 -66 -50 -84 -46" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".95"/></g>
        <g id="gBowR"><path d="M-3 -2 C-12 -46 -64 -70 -90 -48 C-108 -32 -84 6 -3 4 Z" fill="url(#lgBow)" stroke="#B4D3E8" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M-12 -3 C-26 -30 -58 -48 -80 -38 C-66 -18 -40 -6 -12 1 Z" fill="#D9EAF7" opacity=".9"/><path d="M-20 -22 C-40 -42 -66 -50 -84 -46" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".95"/></g>
        <g id="gBowKnot"><rect x="-17" y="-24" width="34" height="34" rx="12" fill="url(#lgBowK)" stroke="#B4D3E8" stroke-width="2.4"/><path d="M-9 -15 C-3 -19 5 -19 10 -15" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>
        <path id="gSparkA" d="M0-14Q2-2 14 0Q2 2 0 14Q-2 2-14 0Q-2-2 0-14Z" fill="#FFFFFF" transform="translate(-92 -58) scale(0)"/>
        <path id="gSparkB" d="M0-14Q2-2 14 0Q2 2 0 14Q-2 2-14 0Q-2-2 0-14Z" fill="#9DEBFF" transform="translate(92 -52) scale(0)"/>
      </g></g></g>`;
  { const mk2 = (id, a, b) => { const g = svgEl('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defsF); svgEl('stop', { offset: 0, 'stop-color': a }, g); svgEl('stop', { offset: 1, 'stop-color': b }, g); }; mk2('lgBow', '#FFFFFF', '#E3F0FA'); mk2('lgBowT', '#FFFFFF', '#D6E8F5'); mk2('lgBowK', '#FFFFFF', '#DCEBF7'); }
  { const g = svgEl('radialGradient', { id: 'rgGold' }, defsF); [['0', '#FFFFFF', .95], ['.4', '#27B8EF', .4], ['1', '#27B8EF', 0]].forEach(([o, c, a]) => svgEl('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, g)); }
  const gBox = $('#gBox'), gLid = $('#gLid'), gGlow = $('#gGlow'), gMouth = $('#gMouth');
  const gBow = $('#gBow'), gBowL = $('#gBowL'), gBowR = $('#gBowR'), gBowKnot = $('#gBowKnot'), gBowTails = $('#gBowTails'), gBowShadow = $('#gBowShadow'), gSparkA = $('#gSparkA'), gSparkB = $('#gSparkB');

  // bể chứa điểm sáng
  const dotPool = Array.from({ length: 30 }, () => {
    const g = svgEl('g', {}, $('#dots'));
    const halo = svgEl('circle', { r: 10, fill: 'url(#rgDot)' }, g), core = svgEl('circle', { r: 3, fill: '#fff' }, g);
    return { g, halo, core };
  });
  let dotN = 0;
  const dot = (x, y, r, a, mag) => {
    if (a <= .005 || dotN >= dotPool.length) return;
    const d = dotPool[dotN++];
    d.g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`); d.g.setAttribute('opacity', a.toFixed(3));
    d.halo.setAttribute('r', (r * 4).toFixed(1)); d.core.setAttribute('r', Math.min(r, 14).toFixed(1)); d.halo.setAttribute('fill', mag ? 'url(#rgDotM)' : 'url(#rgDot)'); d.g.style.display = '';
  };

  /* ---------- DOM: chữ, panel, thẻ, logo (GSAP) ---------- */
  const tl = gsap.timeline({ paused: true });
  gsap.ticker.lagSmoothing(0);
  const kwBox = (html, css, cls = '') => { const b = mk(`<div class="kw ${cls}" style="${css}"><span>${html}</span></div>`); gsap.set(b.firstChild, { yPercent: 140 }); return b; };
  const kwIn = (b, t, d = .55) => tl.fromTo(b.firstChild, { yPercent: 140 }, { yPercent: 0, duration: d, ease: 'expo.out', immediateRender: false }, t);
  const kwOut = (b, t, d = .35) => tl.fromTo(b.firstChild, { yPercent: 0 }, { yPercent: -140, duration: d, ease: 'power3.in', immediateRender: false }, t);
  const fadeIn = (e, t, d = .45, from = {}, to = {}) => { gsap.set(e, { autoAlpha: 0, ...from }); tl.fromTo(e, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: d, ease: 'power3.out', immediateRender: false, ...to }, t); };
  const fadeOut = (e, t, d = .3, to = {}) => tl.fromTo(e, { autoAlpha: 1 }, { autoAlpha: 0, duration: d, ease: 'power2.in', immediateRender: false, ...to }, t);
  const popUp = (e, t, d = .5, s0 = .4) => { gsap.set(e, { autoAlpha: 0, scale: s0 }); tl.fromTo(e, { autoAlpha: 0, scale: s0 }, { autoAlpha: 1, scale: 1, duration: d, ease: 'back.out(1.8)', immediateRender: false }, t); };

  const E = { hk: [] }, HK_T = [.1, 1.0, 2.0];
  let built = false;

  function build() {
    // ---- S1 hook: ba cụm chữ (điều khiển bằng hàm thuần trong renderAt)
    TX.hook.forEach((w, i) => { E.hk.push(mk(`<div class="hk${i === 2 ? ' m' : ''}" style="top:${330 + i * 112}px">${w}<span class="q">?</span></div>`)); });

    // ---- S2: tên + lợi ích
    const logo = M.productLogo;
    const productLogo = () => `<img src="${logo.file}" width="${logo.width}" height="${logo.height}" alt="${TX.product}">`;
    E.name = mk(`<div class="abs productBrand heroProductBrand">${productLogo()}</div>`);
    E.benefit = mk(`<div class="abs heroBenefit" style="left:0;width:1080px;text-align:center;top:478px;transform-origin:50% 50%"><div class="pill"><i></i>${TX.benefit}</div></div>`);
    popUp(E.name, 3.6, .5); popUp(E.benefit, 6.3, .45, .5);
    fadeOut(E.name, 6.95, .3, { y: -40 }); fadeOut(E.benefit, 7.0, .3, { y: -30 });

    // ---- S3: tốc độ
    const SP = TX.speed;
    E.spLabel = kwBox(SP.label, 'left:0;width:1080px;text-align:center;top:425px;font-size:44px;letter-spacing:.06em', 'h on-dark');
    E.spNum = mk(`<div class="abs h on-dark" style="left:0;width:1080px;justify-content:center;top:500px;font-size:230px;line-height:1;display:flex;align-items:baseline;gap:26px;letter-spacing:-.02em"><span id="num" class="speedValue" style="display:inline-block;text-align:left">0</span><span style="font-size:76px;font-weight:700;letter-spacing:0" class="cy speedUnit">${SP.unit}</span></div>`);
    E.num = $('#num'); E.num.textContent = String(SP.value); E.num.style.width = E.num.offsetWidth + 'px'; E.num.textContent = '0';   // khoá độ rộng đúng bằng '400' để Mbps sát số
    kwIn(E.spLabel, 7.95, .45); fadeIn(E.spNum, 8.2, .2, { scale: .97 });
    kwOut(E.spLabel, 9.85, .3); fadeOut(E.spNum, 9.85, .3, { y: -20 });

    // ---- S4: đa thiết bị
    const D = TX.devices;
    E.dvA = kwBox(D.a, 'left:0;width:1080px;text-align:center;top:245px;font-size:54px', 'h on-dark');
    E.dvB = kwBox(`<span class="cy">${D.b}</span>`, 'left:0;width:1080px;text-align:center;top:313px;font-size:54px', 'h on-dark');
    kwIn(E.dvA, 10.28, .45); kwIn(E.dvB, 10.38, .45); kwOut(E.dvA, 12.75, .3); kwOut(E.dvB, 12.8, .3);

    // ---- S5: giá
    const P = TX.price;
    E.pricePersp = mk(`<div class="persp" style="left:150px;top:480px;width:780px;height:340px"></div>`);
    E.panel = mk(`<div class="panel"><div class="clip"><div class="sheen"></div></div></div>`, E.pricePersp);
    E.pre = mk(`<div class="abs h cy" style="left:40px;top:26px;font-size:34px;letter-spacing:.16em">${P.pre}</div>`, E.panel);
    E.price = mk(`<div class="abs h cardNum" style="left:36px;top:70px;font-size:128px;line-height:1;letter-spacing:-.02em;transform-origin:0 60%"><span id="priceNum" style="display:inline-block;text-align:right">${fmtVN(P.value)}</span><span style="font-size:60px;letter-spacing:0;margin-left:6px">${P.cur}</span></div>`, E.panel);
    E.priceNum = $('#priceNum'); E.priceNum.style.width = E.priceNum.offsetWidth + 'px'; E.priceNum.textContent = '0';
    E.unit = mk(`<div class="abs h mag" style="left:40px;top:232px;font-size:46px;letter-spacing:.02em">${P.unit}</div>`, E.panel);
    E.sheen = $('.sheen', E.panel);
    gsap.set(E.pricePersp, { autoAlpha: 0 });
    tl.fromTo(E.pricePersp, { autoAlpha: 0 }, { autoAlpha: 1, duration: .25, ease: 'none', immediateRender: false }, 13.3);
    tl.fromTo(E.panel, { rotateY: 14, rotateZ: -4, scale: .82, transformOrigin: '50% 50%' }, { rotateY: 0, rotateZ: 0, scale: 1, duration: .55, ease: 'power3.out', immediateRender: false }, 13.3);
    fadeIn(E.pre, 13.4, .35, { y: 20 });
    gsap.set(E.price, { autoAlpha: 0 }); tl.fromTo(E.price, { autoAlpha: 0, scale: .72 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.7)', immediateRender: false }, 13.45);
    fadeIn(E.unit, 14.15, .35, { y: 22 });
    tl.fromTo(E.sheen, { x: -200, autoAlpha: 0 }, { x: 1000, autoAlpha: 1, duration: .8, ease: 'power1.inOut', immediateRender: false }, 14.85);
    tl.to(E.sheen, { autoAlpha: 0, duration: .05 }, 15.65);
    tl.fromTo(E.pricePersp, { xPercent: 0, yPercent: 0, scale: 1 }, { xPercent: 0, yPercent: -20, scale: .6, duration: .4, ease: 'power3.in', immediateRender: false }, 15.9);
    tl.fromTo(E.pricePersp, { opacity: 1 }, { opacity: 0, duration: .25, ease: 'none', immediateRender: false }, 16.05);

    // ---- S6: mượn / mua
    const O = TX.options;
    E.opHead1 = kwBox(O.head[0], 'left:0;width:1080px;text-align:center;top:240px;font-size:62px', 'h on-dark');
    E.opHead2 = kwBox(`<span class="cy">${O.head[1]}</span>`, 'left:0;width:1080px;text-align:center;top:318px;font-size:62px', 'h on-dark');
    kwIn(E.opHead1, 16.05, .5); kwIn(E.opHead2, 16.18, .5); kwOut(E.opHead1, 19.7, .3); kwOut(E.opHead2, 19.75, .3);
    const router = (c) => `<g transform="translate(0 -50)"><rect x="22" y="104" width="166" height="66" rx="16" fill="#E6F0F8" stroke="#A9CDE6" stroke-width="3"/><circle cx="62" cy="137" r="6" fill="${c}"/><circle cx="84" cy="137" r="6" fill="${c}"/><circle cx="106" cy="137" r="6" fill="#2BD48F"/><path d="M130 124a22 22 0 0 1 36 0M138 133a12 12 0 0 1 20 0" fill="none" stroke="#7a8aa0" stroke-width="5" stroke-linecap="round"/></g>`;
    const icoBorrow = `<svg class="oi" viewBox="0 0 210 140">${router('#0061AF')}<path d="M105 6A66 66 0 0 1 170 62" fill="none" stroke="#0061AF" stroke-width="9" stroke-linecap="round"/><path d="M178 44l-2 36-30-18z" fill="#0061AF"/><path d="M105 134A66 66 0 0 1 40 78" fill="none" stroke="#0061AF" stroke-width="9" stroke-linecap="round"/><path d="M32 96l2-36 30 18z" fill="#0061AF"/></svg>`;
    const icoBuy = `<svg class="oi" viewBox="0 0 210 140">${router('#ED1C24')}<g transform="translate(128 0) rotate(14)"><path d="M0 22L22 0H62V40L40 62H0Z" fill="#ED1C24" stroke="#FFFFFF" stroke-width="3"/><circle cx="46" cy="16" r="6" fill="#A40F19"/></g></svg>`;
    E.optL = mk(`<div class="opt L" style="left:150px;top:720px;width:780px;height:300px"><div class="tag">${O.borrow.tag}</div>${icoBorrow}<div class="ot">${O.borrow.title}</div><div class="os">${O.borrow.sub}</div></div>`);
    E.optR = mk(`<div class="opt R" style="left:150px;top:1060px;width:780px;height:300px"><div class="tag">${O.buy.tag}</div>${icoBuy}<div class="ot">${O.buy.title}</div><div class="os">${O.buy.sub}</div></div>`);
    gsap.set([E.optL, E.optR], { autoAlpha: 0 });
    tl.fromTo(E.optL, { autoAlpha: 0, x: -420 }, { autoAlpha: 1, x: 0, duration: .55, ease: 'expo.out', immediateRender: false }, 16.35);
    tl.fromTo(E.optR, { autoAlpha: 0, x: 420 }, { autoAlpha: 1, x: 0, duration: .55, ease: 'expo.out', immediateRender: false }, 16.85);
    // Nhắc “mượn” / “mua”: lần lượt nâng và phóng nhẹ đúng thẻ, sáng viền cyan rồi trả về.
    // Giữ trong master timeline để tua tới/lùi và render từng khung cho cùng một trạng thái.
    const optionVoice = M.voice.find((v) => v.id === 'v06');
    [[E.optL, M.optionCues.borrow], [E.optR, M.optionCues.buy]].forEach(([card, cue]) => {
      const at = toDesign(optionVoice.start + cue);   // mốc thật trong lời → thời gian thiết kế
      tl.fromTo(card, { y: 0, scale: 1, '--option-focus': 0 }, { y: -18, scale: 1.025, '--option-focus': 1, duration: .12, ease: 'power2.out', immediateRender: false }, at);
      tl.fromTo(card, { y: -18, scale: 1.025, '--option-focus': 1 }, { y: 0, scale: 1, '--option-focus': 0, duration: .30, ease: 'power2.inOut', immediateRender: false }, at + .18);
    });
    [E.optL, E.optR].forEach((e, i) => tl.fromTo(e, { x: 0, y: 0, scale: 1, opacity: 1 }, { x: 0, y: i ? -440 : -90, scale: .3, opacity: 0, duration: .55, ease: 'power3.in', immediateRender: false }, 19.7 + i * .04));

    // ---- S7: thẻ ưu đãi
    const W = TX.offerWords;
    E.offers = TX.offers.map((o, i) => {
      const e = mk(`<div class="offer" style="left:120px;top:${900 + i * 220}px;width:840px;height:190px"><div class="reg">${W.reg} <b>${o.months}</b> ${W.month}</div><div class="arrow">→</div><div class="gift">${W.gift} <b>+${o.gift}</b> ${W.month}</div></div>`);
      gsap.set(e, { autoAlpha: 0 });
      const t0 = i ? 22.7 : 21.0;   // thẻ 2 vào đúng lúc đọc “Đăng ký 12 tháng”
      tl.fromTo(e, { autoAlpha: 0, x: -140, scale: .8, transformPerspective: 1400, rotateY: 14 }, { autoAlpha: 1, x: 0, scale: 1, rotateY: 0, duration: .5, ease: 'back.out(1.5)', immediateRender: false }, t0);
      const b = $('.gift b', e); gsap.set(b, { scale: 0 });
      tl.fromTo(b, { scale: 0 }, { scale: 1, duration: .7, ease: 'elastic.out(1.2,0.4)', immediateRender: false }, t0 + .3);   // Pop Bounce
      tl.fromTo(e, { xPercent: 0, scale: 1, opacity: 1 }, { xPercent: -30, scale: .86, opacity: 0, duration: .4, ease: 'power3.in', immediateRender: false }, 25.65 + i * .05);
      return e;
    });

    // ---- S8: một cột rộng 820px, chung trục x=1340 cho logo / CTA / chữ / URL.
    const EN = TX.end;
    E.endColumn = mk('<div class="endColumn"></div>');
    E.logo = mk(`<div class="brandLockup endLogo"><img class="logoImg" src="assets/mobifone-logo-white-red.png" width="698" height="129" alt="MobiFone"></div>`);
    E.cta = mk(`<div class="endCtaRow"><div class="cta"><span class="ctaLabel">${EN.cta}</span><span class="ctaArrow" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M6 16H25M17 7L26 16L17 25" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></div>`, E.endColumn);
    E.ctaFace = $('.cta', E.cta);
    E.cover = mk(`<div class="endCoverage">${EN.coverage}</div>`, E.endColumn);
    E.url = mk(`<div class="endUrl"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="12" stroke="currentColor" stroke-width="1.8"/><ellipse cx="16" cy="16" rx="5.5" ry="12" stroke="currentColor" stroke-width="1.5"/><path d="M4 16H28M6.5 9.5H25.5M6.5 22.5H25.5" stroke="currentColor" stroke-width="1.4"/></svg><span>${EN.url.replace(/\/+$/, '')}</span></div>`, E.endColumn);
    E.endName = mk(`<div class="abs productBrand endProductBrand">${productLogo()}</div>`);
    E.endBen = mk(`<div class="abs" style="left:0;width:1080px;text-align:center;top:962px"><div class="pill" style="font-size:28px;height:54px">${EN.benefit}</div></div>`);
    gsap.set(E.cta, { autoAlpha: 0, scale: .94, transformOrigin: '50% 50%' });
    fadeIn(E.logo, 26.05, .4, { y: 20 }); fadeIn(E.endName, 26.15, .35, { y: 16 }); fadeIn(E.endBen, 26.25, .35, { y: 16 });
    tl.fromTo(E.cta, { autoAlpha: 0, scale: .94 }, { autoAlpha: 1, scale: 1, duration: .4, ease: 'power3.out', immediateRender: false }, 26.3);
    fadeIn(E.cover, 27.05, .3, { y: 18 }); fadeIn(E.url, 27.1, .3, { y: 18 });   // hiện ngay trước “kiểm tra vùng phủ miễn phí” (thật ≈ 26,05)
    tl.fromTo(E.cta, { scale: 1 }, { scale: 1.03, duration: .2, ease: 'sine.inOut', immediateRender: false }, 26.7);   // Pulse nhẹ đúng một lần, xong 27,1s
    tl.fromTo(E.cta, { scale: 1.03 }, { scale: 1, duration: .2, ease: 'sine.inOut', immediateRender: false }, 26.9);

    // Logo góc 302px đặt thẳng lên nền (vùng xanh sâu góc phải trên); wrapper trong suốt, chỉ để fade.
    E.corner = mk(`<div class="brandLockup cornerLogo"><img class="logoImg" src="assets/mobifone-logo-white-red.png" width="698" height="129" alt="MobiFone"></div>`);
    fadeIn(E.corner, .35, .5); fadeOut(E.corner, 25.7, .25);
    built = true;
  }

  /* ---------- canvas ---------- */
  const fx = $('#fx').getContext('2d'), fxT = $('#fxTop').getContext('2d');
  const PART = Array.from({ length: 45 }, (_, i) => ({ x: hash(i, 1) * 1080, y: hash(i, 2) * 1920, r: 1.2 + hash(i, 3) * 2.4, s: 6 + hash(i, 4) * 22, ph: hash(i, 5) * TAU, a: .25 + hash(i, 6) * .5 }));
  const partAlpha = (t) => kv(t, [[3.0, 0], [4.0, .7], [25.6, .7], [26.5, .15], [30, .15]]);
  const SPEED = Array.from({ length: 16 }, (_, i) => ({ y: 200 + hash(i, 11) * 1500, len: 160 + hash(i, 12) * 380, sp: 1100 + hash(i, 13) * 1100, ph: hash(i, 14) * 1500, m: hash(i, 15) > .55 }));
  const star = (c, x, y, r, a, col) => { if (a <= .01) return; c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.globalAlpha = 1; };
  // điểm dọc theo cáp (cho hạt sáng) — tính một lần từ hình đã đóng băng
  let cabPts = null;
  const ensureCabPts = () => {
    if (cabPts) return cabPts;
    cabPts = cables.map((c, i) => { tmpPath.setAttribute('d', toD(cableShape(i, 2.8))); const L = tmpPath.getTotalLength(); return Array.from({ length: 12 }, (_, j) => { const u = (j + hash(i, j + 50) * .8) / 12, p = tmpPath.getPointAtLength(u * L); return { x: p.x, y: p.y }; }); });
    return cabPts;
  };

  /* ---------- vòng sóng ---------- */
  const SPD = [[4.25, 1 / 1.3], [7.0, 1 / 1.3], [7.2, 1 / .95], [10.0, 1 / .95], [10.4, 1 / 2.2], [13.0, 1 / 2.2], [26.0, 1 / 4.2], [30, 1 / 4.2]];
  const PHI = (() => { const a = [0]; for (let i = 1; i <= 2600; i++) a.push(a[i - 1] + kv(4.25 + (i - .5) * .01, SPD, lin) * .01); return a; })();
  const phi = (t) => { const x = clamp((t - 4.25) / .01, 0, 2600), i = Math.floor(x); return lerp(PHI[i], PHI[Math.min(2600, i + 1)], x - i); };
  const RSTR = [[4.25, 0], [4.3, .7], [5.0, 1], [10.0, 1], [10.4, .35], [12.8, .35], [13.2, 0], [26.6, 0], [27.0, .22], [30, .22]];
  const RMAX = [[4.25, 420], [5.0, 780], [7.2, 780], [10.4, 480], [26, 520]];
  const RGATE = [[4.9, 0], [5.3, 1]];

  /* ---------- tín hiệu V1: cyan ↔ magenta, lõi trắng ---------- */
  const SIG = {
    gRib: [['#38CFFF', '#38CFFF'], ['#A783FF', '#A783FF'], ['#D946D8', '#D946D8']],
    gRibB: [['#D946D8', '#D946D8'], ['#A783FF', '#A783FF'], ['#38CFFF', '#38CFFF']],
  };
  let sigK = -1;
  const setSignalColors = (k) => {
    k = Math.round(k * 50) / 50; if (k === sigK) return; sigK = k;
    for (const id in SIG) document.querySelectorAll(`#${id} stop`).forEach((n, i) => n.setAttribute('stop-color', mixHex(SIG[id][i][0], SIG[id][i][1], k)));
    const ring = '#38CFFF';
    rings.forEach((rg) => { rg.b.setAttribute('stroke', ring); rg.fr.setAttribute('stroke', ring); });
  };

  /* ---------- tick ---------- */
  const easeCount = (k) => eo(k);

  function renderAt(t) {
    if (!built) return;
    const playhead = clamp(t, 0, TOTAL);
    const ambientTime = playhead < 3 ? Math.min(playhead, 2.8) : playhead; // tôn trọng freeze 0,2s cuối hook
    t = Math.min(toDesign(playhead), M.endLayoutHold);  // giữ bố cục đọc; hiệu ứng nền / line vẫn dùng playhead
    tl.time(t, true);
    dotN = 0; dotPool.forEach((d) => { d.g.style.display = 'none'; });
    const P = prodState(t), tt = Math.min(t, 2.8);
    stage.style.setProperty('--gx', P.cx + 'px'); stage.style.setProperty('--gy', (P.cy - 20) + 'px');
    const beamK = eo(seg(t, 3.0, 3.5)), beamX = lerp(-100, 1180, beamK);
    stage.dataset.surface = t < 25.75 ? 'v1-indigo' : 'brand';

    /* nền theo cảnh */
    BG.forEach((b, i) => {
      const vis = t >= b.from - 1e-6 && t < b.to + b.fade;
      b.d.style.display = (i === 0 ? t < b.to + b.fade : vis) ? '' : 'none';
      if (b === sweepBg) { b.d.style.opacity = 1; b.d.style.clipPath = beamK >= 1 ? 'none' : `inset(0 ${f1(Math.max(0, 1080 - beamX))}px 0 0)`; }
      else if (b === lifestyleBg) { const p = eo(seg(t, 10, 10.28)); b.d.style.opacity = 1; b.d.style.clipPath = `inset(0 0 0 ${f1((1 - p) * 1080)}px)`; }
      else if (b === endBg) { const r = 1400 * eo(seg(t, 25.75, 26.5)); b.d.style.opacity = 1; b.d.style.clipPath = r >= 1400 ? 'none' : `circle(${f1(r)}px at 540px 740px)`; }   // nền xanh mở ra từ chỗ máy, không pha trộn xám
      else if (b === officeBg) { const p = eio(seg(t, 11.3, 11.9)); b.d.style.opacity = 1; b.d.style.clipPath = p >= 1 ? 'none' : `inset(0 ${((1 - p) * 100).toFixed(2)}% 0 0)`; }
      else b.d.style.opacity = i === 0 ? 1 : lin(seg(t, b.from, b.from + b.fade)).toFixed(3);
    });
    // aurora: ba vầng sáng lớn trôi chậm theo thời gian → nền loang đậm–nhạt, không đứng yên (xác định theo playhead)
    {
      const A = ambientTime;   // đứng yên trong đoạn đóng băng 2,8–3,0s của hook
      const pos = [[540 + 300 * Math.sin(A * .21), 960 + 450 * Math.sin(A * .17 + 1)], [200 + 250 * Math.sin(A * .15 + 2), 520 + 420 * Math.sin(A * .23)], [900 + 200 * Math.sin(A * .19 + 4), 1500 + 300 * Math.sin(A * .14 + 3)]];
      blobs.forEach((e, i) => { e.style.transform = `translate(${f1(pos[i][0])}px,${f1(pos[i][1])}px)`; });
    }
    $('#vignette').style.opacity = '.62';
    $('#tech').style.opacity = (t < 3 ? .52 : t < 26 ? .72 : .60).toFixed(2);
    techLines.forEach((l) => { l.pulse.setAttribute('stroke-dashoffset', (-((ambientTime * .045 + l.phase) % 1)).toFixed(5)); });
    // vệt sáng quét ở mép chuyển nhà → văn phòng
    {
      const c = $('#curtain'), p = seg(t, 11.3, 11.9);
      if (p > 0 && p < 1) { c.style.opacity = (Math.sin(Math.PI * p) * .75).toFixed(3); c.style.transform = `translate(${f1(eio(p) * 1080 - 130)}px,0)`; } else c.style.opacity = 0;
    }

    /* ---- S1 hook ---- */
    {
      let flash = 0;
      E.hk.forEach((e, i) => {
        const dt = tt - HK_T[i], out = t < 3.45 ? 1 : 0;
        if (dt < 0 || out <= 0) { e.style.opacity = 0; return; }
        const k = clamp(dt / .28), sc = dt < .28 ? eoBack(k) : 1, sh = t < 2.8 && dt < .5 ? (1 - dt / .5) * 8 : 0, fr = Math.floor(tt * 60);
        const jx = (hash(fr, i * 7 + 1) - .5) * 2 * sh, jy = (hash(fr, i * 7 + 2) - .5) * 2 * sh * .6;
        const gl = t < 2.8 && (dt < .32 || hash(Math.floor(tt * 20) + i * 13, 5) > .955), gx = gl ? 4 + hash(fr, i + 9) * 4 : 0;   // glitch cyan–tím lệch nhẹ khi chữ vào; freeze 2,8–3,0s = chữ sạch
        e.style.opacity = out.toFixed(3);
        e.style.transform = `translate(${f1(jx)}px,${f1(jy)}px) scale(${sc.toFixed(3)})`;
        e.style.textShadow = gl ? `${f1(gx)}px 0 rgba(39,184,239,.85),${f1(-gx)}px 0 rgba(167,131,255,.85)` : 'none';
        e.style.clipPath = t >= 3.0 ? `inset(0 0 0 ${f1(Math.max(0, beamX - 140))}px)` : (dt < .32 && hash(fr, i + 31) > .55 ? `inset(${f1(hash(fr, i + 3) * 30)}% 0 ${f1(hash(fr, i + 4) * 30)}% 0)` : 'none');   // sau 3,0s: chữ bị luồng sáng quét đi
        if (t < 2.8) flash = Math.max(flash, Math.max(0, 1 - dt / .14) * .1);
      });
      $('#beat').style.opacity = flash.toFixed(3);
    }

    /* cáp: lao vào, xoắn nút thắt, đóng băng 2,8–3,0s, rồi bị luồng sáng xuyên qua */
    clipRect.setAttribute('x', t < 3.0 ? -200 : f1(beamX));
    cables.forEach((c, i) => {
      const d = toD(cableShape(i, tt)), h = eo(seg(tt, i * .04, .7 + i * .04));
      c.g.setAttribute('opacity', (t < .02 || t > 3.55 ? 0 : 1).toString());
      c.glow.setAttribute('d', d); c.body.setAttribute('d', d); c.core.setAttribute('d', d);
      c.body.setAttribute('stroke-width', (7.5 - i * .35).toFixed(2));
      const a = i % 2 ? 1 - h : 0, b = i % 2 ? 1 : h, dash = h >= .999 ? 'none' : `${Math.max(0, b - a).toFixed(4)} 2`;
      [c.glow, c.body, c.core].forEach((p) => { p.setAttribute('stroke-dasharray', dash); p.setAttribute('stroke-dashoffset', h >= .999 ? 0 : (-a).toFixed(4)); });
      if (i < 2 && t > .02 && h < .995 && t < 1.2) { const L = c.body.getTotalLength(), pt = c.body.getPointAtLength((i % 2 ? a : b) * L); dot(pt.x, pt.y, 5, .95, i === 1); }
    });
    // luồng sáng + hạt sáng (canvas trên)
    fxT.clearRect(0, 0, 1080, 1920);
    if (t >= 3.0 && t < 4.3) {
      const cp = ensureCabPts(), a = 1 - seg(t, 3.5, 3.9);
      if (a > 0) {
        const g = fxT.createLinearGradient(beamX - 520, 0, beamX, 0); g.addColorStop(0, 'rgba(127,227,255,0)'); g.addColorStop(.8, 'rgba(127,227,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,1)');
        fxT.globalAlpha = a; fxT.fillStyle = g; fxT.fillRect(beamX - 520, KNOT.y - 7, 520, 14);
        const g2 = fxT.createLinearGradient(beamX - 520, 0, beamX, 0); g2.addColorStop(0, 'rgba(160,150,235,0)'); g2.addColorStop(1, 'rgba(160,150,235,.35)'); fxT.fillStyle = g2; fxT.fillRect(beamX - 520, KNOT.y - 38, 520, 76); fxT.globalAlpha = 1;
      }
      cp.forEach((arr, i) => arr.forEach((p, j) => {
        const k = clamp((p.x + 100) / 2120), s = 1 - Math.pow(1 - k, 1 / 3), tb = 3.0 + .5 * s, age = t - tb;
        if (age < 0 || age > 1.0) return;
        const ang = Math.atan2(p.y - KNOT.y, p.x - KNOT.x) + (hash(i, j + 70) - .5) * 1.4, sp = 120 + hash(i, j + 80) * 260;
        const x = p.x + Math.cos(ang) * sp * age, y = p.y + Math.sin(ang) * sp * age - 40 * age * age;
        fxT.globalAlpha = (1 - age) * .95; fxT.fillStyle = hash(i, j + 90) > .5 ? '#7FE3FF' : '#B3A6EE'; fxT.beginPath(); fxT.arc(x, y, 2 + hash(i, j + 60) * 3.2 * (1 - age * .5), 0, TAU); fxT.fill(); fxT.globalAlpha = 1;
      }));
    }
    // icon WiFi yếu + loading (hook)
    {
      const vis = (t > .5 && t < 3.4) ? eo(seg(t, .5, .75)) * (1 - seg(t, 3.0, 3.25)) : 0, bl = Math.floor(tt * 4) % 2 === 0;
      wifiG.setAttribute('transform', `translate(330 860) scale(${(.5 + .7 * vis).toFixed(3)})`); wifiG.setAttribute('opacity', (vis * (bl ? 1 : .35)).toFixed(3));
      wArcs[2].setAttribute('stroke', bl ? '#ED1C24' : '#A9A4E0'); wDot.setAttribute('fill', bl ? '#ED1C24' : '#A9A4E0');
      const v2 = (t > 1.1 && t < 3.4) ? eo(seg(t, 1.1, 1.35)) * (1 - seg(t, 3.1, 3.35)) : 0;
      loadG.setAttribute('transform', `translate(750 860) scale(${(.5 + .6 * v2).toFixed(3)})`); loadG.setAttribute('opacity', v2.toFixed(3));
      spin.setAttribute('transform', `rotate(${((tt * 520) % 360).toFixed(1)})`);
    }

    /* ---- sản phẩm (reveal 3D → hạ xuống mặt bàn) ---- */
    {
      const kd = clamp((t - 3.4) / .85), e = bounce(kd), dy = -(1 - e) * 900;
      const rx = 46 * (1 - eo(kd)), ry0 = -58 * (1 - eo(kd));
      const q = Math.sin(Math.PI * seg(t, 4.25, 4.55));
      const ampF = kv(t, [[7.0, 1], [7.3, .3], [9.9, .3], [10.4, 1]]), fl = 5 * Math.sin(TAU * t / 4.8) * ampF;
      const ry = ry0 + 2.4 * Math.sin(TAU * t / 6 + 1) + 16 * Math.sin(TAU * seg(t, 7.0, 10.0)) + 38 * Math.sin(Math.PI * seg(t, 15.9, 16.8));
      const vis = (t < 3.4 ? 0 : clamp((t - 3.4) / .12)) * (t < 19.9 ? 1 : t < 20.25 ? 1 - seg(t, 19.9, 20.25) : t < 25.95 ? 0 : seg(t, 25.95, 26.35));
      const grow = t >= 26.0 ? .88 + .12 * eo(seg(t, 26.0, 26.6)) : 1, s = P.s * grow;
      const prod = $('#prod'), ce = $('#contactE');
      prod.style.transform = `translate(${f1(P.cx - PW / 2)}px,${f1(P.cy - PH / 2 + fl + dy)}px) scale(${(s * (1 + .03 * q)).toFixed(4)},${(s * (1 - .05 * q)).toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      prod.style.opacity = vis.toFixed(3);
      // hào quang quanh máy ở MỌI cảnh có máy (tâm/kích thước theo máy, nhịp thở nhẹ)
      { const hw = PW * s * .5, hh = PH * s * .5;
        stage.style.setProperty('--gw', f1(hw * 2.0) + 'px'); stage.style.setProperty('--gh', f1(hh * 1.8) + 'px');
        $('#glow').style.opacity = (vis * eo(seg(t, 3.6, 4.3)) * (.9 + .1 * Math.sin(TAU * t / 3.2))).toFixed(3); }
      // bóng tiếp xúc dưới chân máy (tách máy trắng khỏi nền sáng)
      { const lk = t < 3.4 ? 0 : eo(seg(t, 3.9, 4.3)), crx = PW * s * .5 * 1.04;
        ce.setAttribute('cx', f1(P.cx)); ce.setAttribute('cy', f1(P.cy + (PH / 2 - 44) * s)); ce.setAttribute('rx', f1(crx)); ce.setAttribute('ry', f1(crx * .075));
        ce.setAttribute('opacity', (lk * vis).toFixed(3)); }
      // mặt bàn (S2–S3)
      const ta = kv(t, [[3.6, 0], [4.1, 1], [9.7, 1], [10.2, 0]]), te = $('#tableE');
      const rxT = PW * P.s * .6 + 90;
      te.setAttribute('cx', f1(P.cx)); te.setAttribute('cy', f1(P.cy + (PH / 2 - 38) * P.s)); te.setAttribute('rx', f1(rxT * eo(seg(t, 3.6, 4.2)))); te.setAttribute('ry', f1(rxT * .17 * eo(seg(t, 3.6, 4.2))));
      $('#tableG').setAttribute('opacity', ta.toFixed(3));
      $('#flash').style.opacity = Math.max(kv(t, [[3.2, 0], [3.35, .6], [3.7, 0]], lin), kv(t, [[4.22, 0], [4.28, .35], [4.5, 0]], lin)).toFixed(3);
      // đèn LED
      document.querySelectorAll('.led').forEach((l, i) => { l.style.opacity = (eo(seg(t, 5.0 + PL + i * .08, 5.3 + PL + i * .08)) * (.8 + .2 * Math.sin(t * 3 + i))).toFixed(3); });
    }

    /* ---- dây nguồn + ổ điện ---- */
    {
      const oa = kv(t, [[4.2, 0], [4.4, 1], [9.7, 1], [10.2, 0]], lin);
      outletG.setAttribute('opacity', oa.toFixed(3)); cordG.setAttribute('opacity', oa.toFixed(3));
      if (oa > .01) {
        // đầu dây neo vào mép phải THỰC của máy (đã tính xoay/nghiêng/thu phóng) lùi vào trong 34px → chui ra từ sau thân máy
        const sr = stage.getBoundingClientRect(), pr = $('#prod').getBoundingClientRect(), kS0 = sr.width / 1080;
        const A = { x: (pr.right - sr.left) / kS0 - 34, y: (pr.top - sr.top) / kS0 + (pr.height / kS0) * .7 };
        const pm = eo(seg(t, 4.7 + PL, 5.0 + PL)), E0 = { x: PLUG_END.x - 150, y: PLUG_END.y + 110 };
        const Ep = { x: lerp(E0.x, PLUG_END.x, pm), y: lerp(E0.y, PLUG_END.y, pm) };
        const dx = Ep.x - A.x, kd = clamp(dx / 380, .35, 1), sag = 55 * (1 - pm * .6) * kd, drop = 40 * kd;   // máy sát ổ điện (cảnh tốc độ) → dây chùng ít hơn
        const d = `M${f1(A.x)} ${f1(A.y)}C${f1(A.x + 110)} ${f1(A.y + 40 + sag)} ${f1(Ep.x - 130)} ${f1(Ep.y + sag * .25)} ${f1(Ep.x)} ${f1(Ep.y)}`;   // dọc: dây rủ từ mép máy xuống ổ điện phía dưới-phải
        const g = eo(seg(t, 4.3 + PL, 4.7 + PL)), dash = g >= .999 ? 'none' : `${g.toFixed(4)} 2`;
        [cordOut, cordBody].forEach((p) => { p.setAttribute('d', d); p.setAttribute('stroke-dasharray', dash); });
        // phích cắm đi đầu dây (không bao giờ có đoạn dây hở đầu) rồi trượt vào ổ
        const head = g >= .999 ? Ep : (() => { const L = cordBody.getTotalLength(), q = cordBody.getPointAtLength(g * L); return { x: q.x, y: q.y }; })();
        plugG.setAttribute('transform', `translate(${f1(head.x)} ${f1(head.y)})`); plugG.setAttribute('opacity', Math.min(1, g * 40).toFixed(3));
      }
      // tia lửa khi cắm điện
      if (t > 4.95 + PL && t < 5.4 + PL) { const a = 1 - seg(t, 4.95 + PL, 5.4 + PL), r = 10 + 60 * seg(t, 4.95 + PL, 5.4 + PL); fxT.globalAlpha = a; for (let k = 0; k < 8; k++) { const an = k * TAU / 8 + .4; star(fxT, PLUG_END.x + 60 + Math.cos(an) * r, PLUG_END.y + Math.sin(an) * r, 9 * a + 3, 1, '#BFEFFF'); } fxT.globalAlpha = 1; star(fxT, PLUG_END.x + 60, PLUG_END.y, 34 * (1 - seg(t, 4.95 + PL, 5.3 + PL)) + 4, a, '#FFFFFF'); }
    }

    /* ---- dải sóng R0..R2 + điểm sáng ---- */
    setSignalColors(1);
    ribs.forEach((r, k) => {
      const orbitTime = t >= 26 ? playhead : t;
      const d = toD(ribShape(k, orbitTime)), op = kv(t, RIBOP[k], lin), [wa, wb] = ribWin(k, t);
      r.g.setAttribute('opacity', (wb - wa < .004 ? 0 : op).toFixed(3));
      const dash = wb - wa >= .999 ? 'none' : `${(wb - wa).toFixed(4)} 2`, off = wb - wa >= .999 ? 0 : (-wa).toFixed(4);
      r.paths.forEach((p) => { p.setAttribute('d', d); p.setAttribute('stroke-dasharray', dash); p.setAttribute('stroke-dashoffset', off); });
      const orbit = eo(seg(t, 25.85, 26.65));
      r.paths.forEach((p, i) => { p.style.opacity = lerp(i === 0 ? .55 : 1, i === 0 ? .26 : .46, orbit).toFixed(3); });
      const u = ((playhead - 25.85) / 2.8 + k * .31) % 1;
      const runnerA = orbit * clamp(u * 12) * clamp((1 - u) * 12);
      [r.runnerGlow, r.runner].forEach((p) => { p.setAttribute('d', d); p.setAttribute('stroke-dasharray', '.11 .89'); p.setAttribute('stroke-dashoffset', (-u + .11).toFixed(5)); p.setAttribute('opacity', (runnerA * (p === r.runnerGlow ? .8 : 1)).toFixed(3)); });
      if (orbit > .001) {
        const pt = r.body.getPointAtLength(clamp(u) * r.body.getTotalLength());
        [r.headHalo, r.head].forEach((p) => { p.setAttribute('cx', f1(pt.x)); p.setAttribute('cy', f1(pt.y)); p.setAttribute('opacity', runnerA.toFixed(3)); });
      } else [r.headHalo, r.head].forEach((p) => p.setAttribute('opacity', 0));
      r.op = op; r.wa = wa; r.wb = wb;
    });
    {
      // S3: hạt dữ liệu chạy từ máy về con số
      if (t > 7.2 && t < 8.9) ribs.forEach((rb, k) => { const L = rb.body.getTotalLength(); for (let j = 0; j < 3; j++) { const s = 1 - ((t * 1.1 + j / 3 + k * .2) % 1) * (rb.wb - rb.wa) - (1 - rb.wb); if (s < rb.wa || s > rb.wb) continue; const pt = rb.body.getPointAtLength(s * L); dot(pt.x, pt.y, 4.5, rb.op * .9, k === 1); } });
      // S4: đầu nhánh + nút kết nối + hạt dữ liệu
      [0, 1, 2].forEach((k) => {
        if (t < 10.1 || t > 13.0) return;
        const rb = ribs[k], L = rb.body.getTotalLength();
        if (rb.wb < .999) { const pt = rb.body.getPointAtLength(rb.wb * L); dot(pt.x, pt.y, 6, clamp((rb.wb - .05) / .08), k === 1); }
        else {
          const pe = rb.body.getPointAtLength(L), pulse = .5 + .5 * Math.sin(t * 4 + k);
          dot(pe.x, pe.y, 7 + pulse * 3, .9 * (1 - seg(t, 12.85, 13.1)), k === 1);
          for (let j = 0; j < 2; j++) { const s = ((t - 10.8) * .5 + j * .5) % 1, pt = rb.body.getPointAtLength(s * L); dot(pt.x, pt.y, 4, Math.sin(Math.PI * s) * clamp((s - .2) / .2) * .9, k === 1); }
        }
      });
    }

    /* ---- vòng sóng ---- */
    {
      const S = kv(t, RSTR), mx = kv(t, RMAX), ph0 = phi(t >= 26 ? playhead : t), cy0 = P.cy + (PH / 2 - 45) * P.s;
      rings.forEach((rg, k) => {
        let a = 0, dB = '', dF = '';
        if (S > .005 && t >= 4.25) {
          const gate = k === 0 ? 1 : kv(t, RGATE), ph = (ph0 + k / 3) % 1;
          a = S * gate * Math.pow(1 - ph, 1.4) * clamp(ph * 8) * .85;
          const rx = lerp(PW * P.s * .55, mx, eo(ph)), ry = rx * .3;
          dB = `M${f1(P.gx - rx)} ${f1(cy0)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(P.gx + rx)} ${f1(cy0)}`;
          dF = `M${f1(P.gx + rx)} ${f1(cy0)}A${f1(rx)} ${f1(ry)} 0 0 1 ${f1(P.gx - rx)} ${f1(cy0)}`;
          const sw = (1.6 + 2.6 * (1 - ph)).toFixed(2); rg.b.setAttribute('stroke-width', sw); rg.fr.setAttribute('stroke-width', sw);
        }
        rg.b.setAttribute('d', dB || 'M0 0'); rg.fr.setAttribute('d', dF || 'M0 0');
        rg.b.setAttribute('opacity', a.toFixed(3)); rg.fr.setAttribute('opacity', (a * .8).toFixed(3));
      });
    }

    /* ---- số 400 (đếm + blur chuyển động + Light Sweep) ---- */
    {
      const SPd = TX.speed, k = seg(t, 8.4, 9.2), v = Math.round(SPd.value * easeCount(k)), n = E.num;
      n.textContent = String(v);
      const sp = k > 0 && k < 1 ? Math.pow(1 - k, 1.5) : 0, sw = seg(t, 9.25, 9.75);
      n.style.filter = sp > .02 ? `blur(${(sp * 5).toFixed(2)}px)` : 'none';
      n.style.textShadow = sp > .02 ? `${f1(-22 * sp)}px 0 rgba(155,222,255,.3),${f1(-44 * sp)}px 0 rgba(255,255,255,.24)` : 'none';
      if (sw > 0 && sw < 1) { n.style.backgroundImage = 'linear-gradient(105deg,#F7FAFF 0 40%,#9BDEFF 46%,#FFFFFF 50%,#9BDEFF 54%,#F7FAFF 60% 100%)'; n.style.backgroundSize = '300% 100%'; n.style.backgroundPosition = `${f1(lerp(100, 0, eio(sw)))}% 0`; n.style.webkitBackgroundClip = 'text'; n.style.backgroundClip = 'text'; n.style.color = 'transparent'; }
      else { n.style.backgroundImage = ''; n.style.backgroundSize = ''; n.style.backgroundPosition = ''; n.style.color = ''; }
    }
    /* ---- số 137.000 (Counter Up) ---- */
    E.priceNum.textContent = fmtVN(TX.price.value * eo(seg(t, 13.45, 14.15)));

    /* ---- thiết bị S4 ---- */
    {
      const T0 = [10.35, 10.55, 10.75], out = eio(seg(t, 12.85, 13.35));
      devs.forEach((g, k) => {
        const d = DEV[k], pe = eoBack(seg(t, T0[k], T0[k] + .4)), a = (t < T0[k] ? 0 : clamp((t - T0[k]) / .15)) * (1 - out);
        const bx = lerp(d.x, HUB.x, out), by = lerp(d.y, HUB.y, out) + 5 * Math.sin(t * 1.6 + k * 2) * (1 - out);
        g.setAttribute('transform', `translate(${f1(bx)} ${f1(by)}) scale(${(Math.max(.01, pe) * DEV_SC * (1 - .7 * out)).toFixed(3)})`); g.setAttribute('opacity', a.toFixed(3));
      });
      // nền nhà ↔ văn phòng: thiết bị luôn ở giữa (máy giữ vai trò trung tâm)
    }

    /* ---- hộp quà (S7) ---- */
    {
      const ga = t < 19.95 ? 0 : t < 25.65 ? 1 : 1 - seg(t, 25.65, 26.05);
      giftG.setAttribute('opacity', ga.toFixed(3));
      if (ga > .005) {
        const ap = eoBack(seg(t, 19.95, 20.5)), mv = eio(seg(t, 20.95, 21.65)), o = eo(seg(t, 20.45, 20.95));
        const pulse = (tc) => { const x = seg(t, tc, tc + .35); return Math.sin(Math.PI * x) * .08; };
        const sc = lerp(1.5, 1.05, mv) * Math.max(.001, ap) * (1 + pulse(21.0) + pulse(22.7));
        const cx = 540, cy = lerp(800, 620, mv) + (t > 22.1 ? 7 * Math.sin((t - 22.1) * 3) : 0);
        gBox.setAttribute('transform', `translate(${f1(cx)} ${f1(cy)}) scale(${sc.toFixed(3)})`);
        // nắp hé mở: nhấc lên và nghiêng quanh mép trái, vẫn nằm trên hộp (không bay đi, không mờ)
        gLid.setAttribute('transform', `translate(${f1(-10 * o)} ${f1(-26 * o)}) rotate(${f1(-17 * o)} -122 -10)`); gLid.setAttribute('opacity', 1);
        /* nơ: nút thắt bật ra trước, hai vòng bung theo sau, lắc tắt dần khi nắp mở, rồi thở nhẹ + lấp lánh */
        {
          const pop = (d) => Math.max(.001, eoBack(seg(t, 20.1 + d, 20.55 + d)));
          const k0 = pop(0), k1 = pop(.08), k2 = pop(.15);
          const dt = t - 20.45, wob = dt > 0 ? Math.sin(dt * 13) * Math.exp(-dt * 4.2) : 0;
          const kick = (tc) => { const d = t - tc; return d > 0 ? Math.sin(d * 16) * Math.exp(-d * 6) : 0; };
          const sw = wob * 9 + kick(21.0) * 4 + kick(22.7) * 4;
          const br = t > 21.7 ? Math.sin((t - 21.7) * 3.2) : 0;
          const lw = wob * 7 + br * 2.2;
          gBow.setAttribute('transform', `translate(20 -87) rotate(${f1(sw)})`);
          gBowShadow.setAttribute('transform', `translate(2 8) scale(${k1.toFixed(3)} ${k1.toFixed(3)}) translate(-2 -8)`);
          gBowKnot.setAttribute('transform', `scale(${k0.toFixed(3)})`);
          gBowTails.setAttribute('transform', `scale(${k2.toFixed(3)} ${(k2 * (1 + .03 * br)).toFixed(3)})`);
          gBowL.setAttribute('transform', `rotate(${f1(-lw)}) scale(${(k1 * (1 + .025 * br)).toFixed(3)} ${(k1 * (1 - .03 * br)).toFixed(3)})`);
          gBowR.setAttribute('transform', `rotate(${f1(lw)}) scale(${(-k1 * (1 + .025 * br)).toFixed(3)} ${(k1 * (1 - .03 * br)).toFixed(3)})`);
          const spark = (el, x, y, t0) => { const ph = t > t0 ? ((t - t0) % 1.7) / .55 : 1, s = ph < 1 ? Math.sin(Math.PI * ph) : 0; el.setAttribute('transform', `translate(${x} ${y}) rotate(${f1(ph * 60)}) scale(${(s * 1.05).toFixed(3)})`); };
          spark(gSparkA, -92, -58, 20.7); spark(gSparkB, 92, -52, 22.75);
        }
        const burst = seg(t, 20.5, 20.8) * (1 - seg(t, 20.9, 21.7));
        // hào quang quanh hộp: bùng lúc mở, rồi GIỮ sáng đều đến hết cảnh (miệng hộp vẫn phát sáng)
        const steady = eo(seg(t, 20.4, 20.95));
        gGlow.setAttribute('opacity', Math.max(steady * .9, burst).toFixed(3)); gMouth.setAttribute('opacity', Math.max(steady * .42, burst * .6).toFixed(3));
        // một đợt 12 hạt xanh–trắng bung ra lúc hộp mở (không rải sao suốt cảnh)
        if (t > 20.5 && t < 21.7) {
          const kk = seg(t, 20.5, 21.7), bx = 540, by = lerp(800, 620, mv) - 100;
          for (let i = 0; i < 12; i++) {
            const an = (i / 12) * TAU + hash(i, 210) * .5, sp = 150 + hash(i, 211) * 230, r0 = 4 + hash(i, 212) * 5, e2 = eo(kk);
            const x = bx + Math.cos(an) * sp * e2, y = by + Math.sin(an) * sp * e2 * .8 - 90 * kk * (1 - kk) * 2;
            fxT.globalAlpha = (1 - kk) * .95; fxT.fillStyle = i % 2 ? '#FFFFFF' : '#9DEBFF'; fxT.strokeStyle = '#B7A9F0'; fxT.lineWidth = 2.5;
            fxT.beginPath(); fxT.arc(x, y, r0 * (1 - kk * .4), 0, TAU); fxT.fill(); if (i % 2) fxT.stroke();
          }
          fxT.globalAlpha = 1;
        }
      }
    }

    /* ---- ánh CTA: layout đứng yên, chỉ ánh lướt / bóng thở và mũi tên chuyển động rất nhẹ ---- */
    {
      const age = Math.max(0, playhead - 26.7), cycle = age % 3.2;
      const sweep = cycle < 1.05 ? lerp(-220, 1050, cycle / 1.05) : -220;
      const breathe = .5 - .5 * Math.cos(age * TAU / 3.2);
      E.ctaFace.style.setProperty('--cta-sweep', f1(sweep) + 'px');
      E.ctaFace.style.setProperty('--cta-glow', (.08 + .14 * breathe).toFixed(3));
      E.ctaFace.style.setProperty('--cta-arrow', f1(2.5 * breathe) + 'px');
    }

    /* ---- hạt nền + tia tốc độ (S3) ---- */
    fx.clearRect(0, 0, 1080, 1920);
    const pa = partAlpha(t);
    if (pa > .005) for (const p of PART) {
      const x = (p.x + ambientTime * p.s * .6) % 1120 - 20, y = p.y + Math.sin(ambientTime * .6 + p.ph) * 18;
      fx.fillStyle = `rgba(${t >= 26 ? '255,255,255' : p.a > .55 ? '214,200,255' : '200,240,255'},${(p.a * pa * (t >= 26 ? 1 : .55) * (.65 + .35 * Math.sin(t * 1.3 + p.ph))).toFixed(3)})`;
      fx.beginPath(); fx.arc(x, y, p.r, 0, TAU); fx.fill();
    }
    {
      const sa = kv(t, [[7.1, 0], [7.5, 1], [9.6, 1], [10.0, 0]], lin);
      if (sa > .01) for (const l of SPEED) {
        const x = 1200 - ((l.ph + (t - 7) * l.sp) % 1500);
        const g = fx.createLinearGradient(x, 0, x + l.len, 0); const col = l.m ? '190,170,245' : '200,240,255';
        g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${(.5 * sa).toFixed(3)})`); fx.fillStyle = g; fx.fillRect(x, l.y, l.len, 3);
      }
    }
    updateReview(playhead);
  }

  /* ---------- SFX (dựng offline, bám nhạc 120 BPM: mọi mốc cảnh nằm trên phách 0,5s) ---------- */
  const SFX = [];
  const S = (t, n, o) => SFX.push([toReal(t), n, o]);   // t = thời gian thiết kế
  S(.1, 'glitch'); S(.1, 'pop'); S(1.0, 'glitch'); S(1.0, 'pop'); S(2.0, 'glitch'); S(2.0, 'pop'); S(2.2, 'riser', { d: .8 }); S(2.8, 'tick');
  [.45, .6, .75, 1.45, 1.6, 1.75, 2.45, 2.6, 2.75].forEach((t) => S(t, 'click'));
  S(3.0, 'whoosh', { d: .55 }); S(3.0, 'hit'); S(3.3, 'sparkle'); S(3.6, 'pop'); S(4.25, 'hit'); S(4.4, 'tick'); S(4.95 + PL, 'click'); S(5.0 + PL, 'ding'); S(5.0 + PL, 'whoosh', { d: .6 }); S(4.95 + PL, 'pop');
  S(7.0, 'whoosh', { d: .5 }); for (let i = 0; i < 20; i++) S(8.4 + i * .04, 'tick'); S(9.2, 'hit'); S(9.25, 'sparkle'); S(9.3, 'whoosh', { d: .5 });
  S(10.35, 'pop'); S(10.55, 'pop'); S(10.75, 'pop'); S(11.3, 'whoosh', { d: .6 });
  S(12.85, 'whoosh', { d: .45 }); S(13.3, 'whoosh', { d: .4 }); for (let i = 0; i < 14; i++) S(13.45 + i * .05, 'tick'); S(14.15, 'hit'); S(14.2, 'sparkle'); S(14.85, 'sparkle');
  S(15.9, 'whoosh', { d: .5 }); S(16.35, 'whoosh', { d: .4 }); S(16.85, 'whoosh', { d: .4 }); S(16.85, 'pop');
  S(19.7, 'whoosh', { d: .55 }); S(20.0, 'pop'); S(20.5, 'hit'); S(20.55, 'sparkle');
  S(21.0, 'pop'); S(21.3, 'pop'); S(21.35, 'sparkle'); S(22.7, 'pop'); S(23.0, 'pop'); S(23.05, 'sparkle');
  S(25.65, 'whoosh', { d: .65 }); S(26.0, 'hit'); S(26.15, 'sparkle'); S(26.3, 'pop'); S(26.7, 'pop');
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
      click: (t) => { tone(t, 1800, .04, { type: 'square', gain: .08 }); noise(t, .03, { gain: .12, f: 4000 }); },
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
  let playing = true, scrubbing = false, cur = 0, t0 = null, base = 0;
  const rvTime = $('#rvTime'), rvBar = $('#rvBar');
  function updateReview(t) { if (window.__RENDER) return; rvTime.textContent = `${t.toFixed(2)} / ${TOTAL.toFixed(2)}`; if (!scrubbing) rvBar.value = t; }
  const seekTo = (t) => { cur = t; renderAt(t); };
  if (!window.__RENDER) {
    $('#rvStatus').textContent = M.status.join(' · ');
    $('#rvJump').innerHTML = M.reviewTimes.map((v) => `<a data-t="${v}">${v}</a>`).join('');
    $('#rvJump').addEventListener('click', (e) => { const v = e.target.dataset?.t; if (v != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+v); } });
    $('#rvPlay').addEventListener('click', () => { playing = !playing; $('#rvPlay').textContent = playing ? '❚❚' : '▶'; if (playing) { t0 = null; base = cur; } });
    rvBar.addEventListener('input', () => { scrubbing = true; playing = false; $('#rvPlay').textContent = '▶'; seekTo(+rvBar.value); });
    rvBar.addEventListener('change', () => { scrubbing = false; });
  }

  /* ---------- hợp đồng với renderer ---------- */
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = clamp((now - t0) / 1000, 0, TOTAL); renderAt(cur); }
    else if (playing) { if (t0 == null) t0 = now; cur = clamp(base + (now - t0) / 1000, 0, TOTAL); renderAt(cur); if (cur >= TOTAL) { playing = false; $('#rvPlay').textContent = '▶'; } }
    window.requestAnimationFrame(loop);
  };
  const fit = () => { const h = window.__RENDER ? innerHeight : innerHeight - 56, k = Math.min(innerWidth / 1080, h / 1920); stage.style.transform = `scale(${k})`; stage.style.left = ((innerWidth - 1080 * k) / 2) + 'px'; };
  fit(); addEventListener('resize', fit);

  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = M.voice.map((c) => ({ id: c.id, start: c.start }));
  const fontsReady = Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Inter`, 'ĐĂNG KÝ TỐC ĐỘ MẠNG CHẬM KHOAN TƯỜNG ƯU ĐÃI ẠỆỞỪ ấ ộ ử ữ ế ơ ư đ 0123 137.000'))).then(() => document.fonts.ready);
  const waitImgs = () => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  window.__quizReady = Promise.all([fontsReady, waitImgs()]).then(() => { build(); return waitImgs(); }).then(() => renderAt(0));
  window.__quizPlay = () => { t0 = null; window.requestAnimationFrame(loop); };
  window.__quizAudio = () => renderSfx();
  window.__snapTo = (ms) => { renderAt(ms / 1000); };
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => { if (q != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+q); } window.__quizPlay(); });
})();
