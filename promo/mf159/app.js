/* SIM MobiFone MF159 — TVC motion 30s (1920×1080, 30fps).
   Clip nhân vật 2D (AI, source/Mobifone Vid 2 → assets/clips/, chạy tools/prep-assets.mjs) + đồ hoạ chuyển động bằng HTML/CSS/canvas.
   renderAt(T) là hàm thuần của thời gian: tính đủ trạng thái tại mọi mốc (tua/nhảy cóc được), video được seek đúng khung (24fps nguồn).
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __snapTo, __stepTo chờ seek xong.

   Dòng thời gian dưới đây là THỜI GIAN THIẾT KẾ; bảng WARP ánh xạ sang thời gian thật theo VO (vd thiết kế 13,0 = thật 11,5 = drop nhạc).
   00–03  hook 3 cột (shipper / chủ shop / học sinh) · freeze 2,8–3,0
   03–07  shipper: bản đồ đứng hình, đơn bay khỏi xe, đếm lùi, tem HỦY ĐƠN       (zoom xuyên từ cột 1)
   07–10  chủ shop: cuộc gọi, "Alo chị ơi", tiền cước nhảy số, xu bay khỏi ví      (whip pan)
   10–12,5 học sinh: lớp online đứng hình, mờ, loading, dấu hỏi                    (slide)
   12,5–13 3 cột quay lại → luồng sáng xanh quét, icon đỏ hoá hạt sáng → hợp nhất
   13–16  SIM 5G 3D reveal + MF159 + "giải quyết mọi nỗi lo" trên clip hội tụ
   16–20  180GB / 6GB/ngày: panel xanh quét phải→trái, shipper chạy đơn → học sinh học mượt
   20–23,2 chủ shop: điện thoại chuyển xanh, MIỄN PHÍ, dưới 10 phút, +200 phút, tem CHỐT ĐƠN
   23,2–26 giá 159.000Đ/tháng (counter + scale) · 26–30 end frame (logo, SIM, MF159, CTA, URL). */
(() => {
  const M = window.MF, TX = M.text, TOTAL = M.total, TAU = Math.PI * 2;
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const stage = $('#stage');
  if (window.__RENDER) document.body.classList.add('render');
  for (const el of $$('[data-t]')) { const v = el.dataset.t.split('.').reduce((o, k) => (o == null ? o : o[k]), TX); if (v != null) el.innerHTML = v; }

  /* ---------- toán ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const eoX = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
  const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const eoBack = (k, s = 1.70158) => { k = clamp(k); return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); };
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263 + M.seed) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) % 10000) / 10000; };
  const fmtVN = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const mmss = (s) => `${String(Math.floor(s / 60) % 100).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  // pop: 0 trước t0, nảy quá 1 rồi về 1
  const pop = (t, t0, d = .34, s = 2.2) => (t < t0 ? 0 : eoBack((t - t0) / d, s));
  const fade = (t, a, d = .12) => seg(t, a, a + d);
  // rung tắt dần (shake / wobble)
  const wob = (t, t0, amp, f = 38, damp = 7) => (t < t0 ? 0 : amp * Math.sin((t - t0) * f) * Math.exp(-(t - t0) * damp));

  /* ---------- đặt style có cache (tránh ghi DOM thừa mỗi khung) ---------- */
  const S = (el, k, v) => { const c = el.__c || (el.__c = {}); if (c[k] === v) return; c[k] = v; if (k[0] === '-') el.style.setProperty(k, v); else el.style[k] = v; };
  const show = (el, on) => S(el, 'display', on ? 'block' : 'none');
  const html = (el, v) => { if (el.__h !== v) { el.__h = v; el.innerHTML = v; } };
  const cls = (el, c, on) => { const k = '__cl_' + c; if (el[k] !== on) { el[k] = on; el.classList.toggle(c, on); } };
  const vis = (el, op, tf) => { S(el, 'opacity', op <= 0.001 ? '0' : op >= .999 ? '1' : op.toFixed(3)); if (tf != null) S(el, 'transform', tf); };

  /* ---------- WARP: thời gian thiết kế → thời gian thật (khi có VO thật: kéo các mốc theo lời đọc) ---------- */
  // [thiết kế, thật] — mốc thật lấy từ lời đọc (audio/vo-fit, ×1,32; xem bảng in ra của tools/fit-voice.mjs + căn từ whisper).
  //   hook: 3 cột rơi đúng "Hết data" / "gọi khách" (0,85) / "đang học" (1,7) · mỗi cảnh nỗi đau bắt đầu cùng câu thoại của nó
  //   drop nhạc + luồng sáng hợp nhất = 11,5 (phách 120 BPM) · "MF159" đọc ở ~13,0 · "giải quyết" ~14,05
  //   "6 ghi-ga" ~15,7 · "chạy đơn" ~17,3 · "học online" ~17,8 · "200 phút" ~20,3 · "chỉ với" ~21,4 · "159 nghìn" ~22,0–22,7 · "mỗi tháng" ~23,0
  //   end frame vào cùng "Chọn SIM data" (23,5) · URL hiện lúc đọc "website" (~24,9) · CTA pulse 25,6 · giữ khung tới 30.
  const WARP = [[0, 0], [1, .85], [2, 1.7], [2.8, 2.72], [3.2, 3.08], [7.1, 6.44], [10.1, 9.15], [12.5, 11.05], [13, 11.5], [14.1, 13.0], [14.9, 14.05],
    [16.1, 15.35], [16.9, 15.95], [17.75, 17.3], [18.75, 17.8], [20.1, 18.83], [21.75, 20.3], [23.0, 21.15], [23.42, 21.4], [24.3, 22.7], [24.5, 23.0],
    [26.0, 23.5], [27.0, 24.9], [27.6, 25.6], [30, 30]];
  const warpMap = (x, from, to) => {
    if (x <= WARP[0][from]) return WARP[0][to];
    for (let i = 0; i < WARP.length - 1; i++) { const a = WARP[i], b = WARP[i + 1]; if (x < b[from]) return a[to] + (b[to] - a[to]) * (x - a[from]) / (b[from] - a[from]); }
    return WARP[WARP.length - 1][to] + (x - WARP[WARP.length - 1][from]);
  };
  const toDesign = (real) => warpMap(real, 1, 0), toReal = (design) => warpMap(design, 0, 1);

  /* ---------- clip video: seek đúng khung (nguồn 24fps), renderer chờ 'seeked' ---------- */
  const NF = { '1a': 72, '1b': 72, '1c': 72, shipper: 94, shop: 72, student: 72, hoitu: 94, ride: 119, study: 119, shopwin: 143, end: 119 };
  const CL = {};
  for (const v of $$('video[data-clip]')) {
    const id = v.dataset.clip; v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = `assets/clips/${id}.mp4`;
    CL[id] = { el: v, n: NF[id], idx: -1 };
  }
  let pending = [];
  const seekClip = (id, sec) => {
    const c = CL[id], idx = Math.max(0, Math.min(c.n - 1, Math.floor(sec * 24 + 1e-4)));
    const v = c.el;
    if (idx === c.idx || v.error || v.readyState === 0) return;
    c.idx = idx;
    pending.push(new Promise((res) => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); }));
    v.currentTime = (idx + .5) / 24;
  };
  const settle = () => { const p = pending; pending = []; return Promise.all(p); };

  /* ---------- phần tử ---------- */
  const world = $('#world'), flashEl = $('#flash'), corner = $('#cornerLogo');
  const fx = $('#fx').getContext('2d');
  const scHook = $('#scHook'), scShip = $('#scShip'), scShop = $('#scShop'), scStud = $('#scStud'), scSol = $('#scSol'), scData = $('#scData'), scCall = $('#scCall'), scPrice = $('#scPrice'), scEnd = $('#scEnd');
  const hbg = { hb0: $('#hb0g'), hb1: $('#hb1g'), vb0: $('#vb0g') };
  // nhoè ngang (whip/slide) bằng SVG filter: mỗi filter chỉ gán cho một cảnh tại một thời điểm
  const hblur = (el, id, px, vertical = false) => {
    if (px < .6) { S(el, 'filter', 'none'); return; }
    const v = vertical ? `0 ${px.toFixed(1)}` : `${px.toFixed(1)} 0`;
    if (hbg[id].__v !== v) { hbg[id].__v = v; hbg[id].setAttribute('stdDeviation', v); }
    S(el, 'filter', `url(#${id})`);
  };

  /* ---------- hiệu ứng toàn khung: rung máy, chớp sáng ---------- */
  const SHAKES = [[0.02, .25, 9], [1.0, .25, 9], [2.0, .25, 9], [4.75, .3, 6], [5.65, .22, 10], [5.83, .22, 10], [6.01, .26, 13], [12.5, .2, 6], [13.02, .4, 12], [16.85, .25, 6], [17.55, .2, 5], [21.65, .22, 6], [24.3, .25, 6]];
  const FLASHES = [[2.8, .14, .55], [13.02, .3, .9], [16.12, .16, .25], [18.38, .14, .2], [23.42, .22, .55], [26.25, .25, .3]];
  function camera(t) {
    let x = 0, y = 0, r = 0;
    for (const [a, d, amp] of SHAKES) { const q = (t - a) / d; if (q > 0 && q < 1) { const k = amp * (1 - q); x += Math.sin(q * 47) * k; y += Math.cos(q * 39) * k * .7; r += Math.sin(q * 31) * k * .04; } }
    S(world, 'transform', x || y ? `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)` : 'none');
    let f = 0; for (const [a, d, amp] of FLASHES) if (t >= a && t < a + d) f = Math.max(f, amp * (1 - (t - a) / d));
    S(flashEl, 'opacity', f.toFixed(3));
  }

  /* =====================================================================
     1. HOOK 0–3s · gọi lại 12,4–13,35s (3 cột + luồng sáng)
     ===================================================================== */
  const H = { E: [0, 1, 2], FZ: [2.8, 3.0], BK: [12.5, 12.56, 12.62], SW: [12.7, 13.05], MG: [13.0, 13.32] };
  const cols = [0, 1, 2].map((i) => {
    const c = $('#col' + i);
    return { el: c, vid: $('video', c), tint: $('.colTint', c), badge: $('.badge', c), batt: $('.batt', c), bb: $('.badge b', c), txt: $('.hkT', c), plates: $$('.plate', c), left: i * 640 };
  });
  const dv = [$('#dv1'), $('#dv2')], sweep = $('#sweep'), hkBg = $('#hkBg');
  const SWW = 420, swX = (t) => lerp(-SWW - 120, 1920 + 120, seg(t, H.SW[0], H.SW[1]));       // mép trái dải sáng
  const swHit = (cx) => H.SW[0] + (H.SW[1] - H.SW[0]) * ((cx - SWW / 2 + SWW + 120) / (1920 + 240 + SWW));   // lúc tâm dải sáng qua x=cx
  function hook(t) {
    const fwd = t < 3.45, back = t >= H.BK[0] - .02 && t < H.MG[1] + .03;
    show(scHook, fwd || back); if (!fwd && !back) return;
    S(scHook, 'zIndex', '20');
    if (fwd) {
      const ft = t < H.FZ[0] ? t : t < H.FZ[1] ? H.FZ[0] : t - (H.FZ[1] - H.FZ[0]);     // thời gian "đóng băng" 2,8–3,0
      const frz = t >= H.FZ[0] && t < H.FZ[1];
      show(hkBg, true); show(sweep, false);
      // thoát: cột 2,3 văng phải, cột 1 nở toàn khung rồi zoom xuyên sang cảnh shipper
      const grow =eio(seg(t, 3.02, 3.28)), zt = seg(t, 3.22, 3.42);
      cols.forEach((c, i) => {
        const e = H.E[i], land = seg(ft, e, e + .22), on = ft >= e;
        show(c.el, on); if (!on) return;
        seekClip(['1a', '1b', '1c'][i], Math.min(ft, 2.98));
        let tx = i === 0 ? 0 : 1500 * eo(seg(t, 3.0 + (2 - i) * .04, 3.26));
        const y = -1100 * (1 - eo(land));
        S(c.el, 'left', (c.left + tx) + 'px');
        S(c.el, 'width', (i === 0 ? lerp(640, 1920, grow) : 640) + 'px');
        S(c.el, 'transform', `translateY(${y.toFixed(1)}px)`);
        S(c.el, 'filter', land > 0 && land < 1 ? `blur(${(10 * (1 - land)).toFixed(1)}px)` : 'none');
        // zoom "đấm" khi cột rơi xuống + glitch lệch khung ngắn (cột học sinh glitch mạnh hơn)
        const vs = 1 + .2 * (1 - eo(seg(ft, e, e + .6)));
        const gq = ft - e - .18, gl = gq > 0 && gq < (i === 2 ? .3 : .14) && !frz ? (hash(i * 7 + 1, Math.floor(ft * 30)) - .5) * (i === 2 ? 34 : 18) : 0;
        S(c.vid, 'left', (i === 0 ? lerp(-640, 0, grow) : -640) + 'px');
        S(c.vid, 'transform', `translateX(${gl.toFixed(1)}px) scale(${vs.toFixed(4)})`);
        S(c.vid, 'filter', frz ? 'saturate(.55) contrast(1.15)' : gl ? 'hue-rotate(-12deg) saturate(1.3)' : 'none');
        vis(c.tint, 0);
        // nhãn 0 MB + pin cạn nhấp nháy đỏ
        const bp = pop(ft, e + .3, .3), blink = Math.floor((ft - e - .3) * 6) % 2 === 0;
        const hideTxt = i === 0 ? 1 - seg(t, 3.0, 3.1) : 1;
        vis(c.badge, Math.min(fade(ft, e + .3, .06), hideTxt), `scale(${bp.toFixed(3)}) rotate(${wob(ft, e + .3, 8, 30, 6).toFixed(2)}deg)`);
        S(c.batt, 'opacity', blink ? '1' : '.25');
        S(c.bb, 'opacity', blink ? '1' : '.55');
        // 2 dòng chữ: pop + lắc + glitch RGB
        c.plates.forEach((p, j) => {
          const t0 = e + .1 + j * .12, s = pop(ft, t0, .3), g = ft - t0;
          const rot = wob(ft, t0, 4, 42, 7);                                  // chỉ rung khi bật lên, không nghiêng tĩnh
          const gx = g > 0 && g < .22 && !frz ? (hash(i * 13 + j, Math.floor(ft * 30)) - .5) * 22 : 0;
          vis(p, Math.min(fade(ft, t0, .05), hideTxt), `translateX(${gx.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(3)})`);
          S(p, 'textShadow', gx ? `${(gx * .6).toFixed(1)}px 0 rgba(0,229,255,.8),${(-gx * .6).toFixed(1)}px 0 rgba(255,0,90,.8)` : '');
        });
      });
      dv.forEach((d, k) => vis(d, ft >= H.E[k + 1] ? (1 - seg(t, 3.0, 3.08)) : 0, `scaleY(${eo(seg(ft, H.E[k + 1], H.E[k + 1] + .2)).toFixed(3)})`));
      // đóng băng: sắc giảm + đẩy nhẹ; thoát: zoom xuyên
      const zs = 1 + (frz ? .025 : 0) + .7 * eo(zt);
      S(scHook, 'transform', `scale(${zs.toFixed(4)})`);
      S(scHook, 'opacity', (1 - seg(t, 3.26, 3.42)).toFixed(3));
      S(scHook, 'filter', zt > 0 ? `blur(${(12 * zt).toFixed(1)}px)` : 'none');
      return;
    }
    // ---- gọi lại: 3 cột (khung hoảng hốt) rơi xuống, dải sáng xanh quét, icon đỏ hoá hạt sáng, hợp nhất về giữa ----
    show(hkBg, false);
    S(scHook, 'filter', 'none');
    const mg = eio(seg(t, H.MG[0], H.MG[1]));
    S(scHook, 'transform', `scale(${(1 + .06 * mg).toFixed(4)})`);
    S(scHook, 'opacity', (1 - seg(t, H.MG[0] + .1, H.MG[1])).toFixed(3));
    const bx = swX(t);
    show(sweep, t >= H.SW[0] && t < H.SW[1] + .05);
    S(sweep, 'left', bx.toFixed(1) + 'px'); S(sweep, 'opacity', '1');
    cols.forEach((c, i) => {
      const b = H.BK[i], land = seg(t, b, b + .18), on = t >= b;
      show(c.el, on); if (!on) return;
      seekClip(['1a', '1b', '1c'][i], [2.75, 2.75, 2.9][i]);
      const mx = (1 - i) * 640 * mg;                                   // hợp nhất: 2 cột ngoài trượt vào giữa
      S(c.el, 'left', (c.left + mx) + 'px'); S(c.el, 'width', '640px');
      S(c.el, 'transform', `translateY(${(-1100 * (1 - eo(land))).toFixed(1)}px) scale(${(1 - .12 * mg).toFixed(3)})`);
      S(c.el, 'filter', 'none');
      S(c.vid, 'left', '-640px'); S(c.vid, 'transform', 'none');
      const lit = clamp((bx + SWW / 2 - c.left) / 640);                // phần đã được quét sáng
      S(c.vid, 'filter', `saturate(${(1 - .4 * lit).toFixed(2)}) brightness(${(1 + .12 * lit).toFixed(2)})`);
      vis(c.tint, lit);
      const hit = swHit(c.left + 320), gone = seg(t, hit, hit + .1);
      vis(c.badge, fade(t, b + .04, .06) * (1 - gone), `scale(${(pop(t, b + .04, .25) * (1 + .4 * gone)).toFixed(3)})`);
      const blink = Math.floor((t - b) * 6) % 2 === 0;
      S(c.batt, 'opacity', blink ? '1' : '.25'); S(c.bb, 'opacity', blink ? '1' : '.55');
      c.plates.forEach((p) => vis(p, 0));
    });
    dv.forEach((d, k) => vis(d, t >= H.BK[k + 1] ? 1 - mg : 0, 'none'));
  }

  /* =====================================================================
     2. SHIPPER 3–7s
     ===================================================================== */
  const sh = { clip: $('#shClip'), h: $$('#shH .plate'), phone: $('#shPhone'), route: $('#shRoute'), me: $('#shMe'), dim: $('#shDim'), spin: $('#shSpin'), lost: $('#shLost'),
    od: [0, 1, 2].map((i) => { const o = $('#od' + i); return { el: o, st: $('.stamp', o), sub: $('small', o) }; }), timer: $('#shTimer'), ring: $('#shRing'), clock: $('#shClock'), eq: $$('#shEq > *') };
  const ROUTE = [[60, 540], [60, 432], [130, 432], [130, 157], [210, 157], [210, 60]];
  const RLEN = ROUTE.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]), 0);
  sh.route.setAttribute('stroke-dasharray', `${RLEN} ${RLEN}`);
  const along = (P, d) => { for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L) { const k = d / L; return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; } d -= L; } return P[P.length - 1]; };
  const OD_T = [3.85, 4.02, 4.19], ST_T = [5.65, 5.83, 6.01];
  // tiêu đề: vạch đỏ kéo ra rồi từng dòng trượt vào (không xoay); phương trình: hai khối nảy liền nhau thành một thanh
  function plates(list, t0, step, dx = 90, t) {
    const hl = list[0] && list[0].parentNode;
    if (hl) S(hl, '--bar', eo(seg(t, t0 - .08, t0 + .2)).toFixed(3));
    list.forEach((p, j) => { const a = t0 + j * step, k = seg(t, a, a + .3); vis(p, fade(t, a, .06), `translateX(${((1 - eoX(k)) * dx).toFixed(1)}px) scale(${pop(t, a, .3, 1.2).toFixed(3)})`); });
  }
  function eqPop(list, t0, t) { list.forEach((p, j) => { const a = t0 + j * .08; vis(p, fade(t, a, .05), `scale(${pop(t, a, .3, 1.8).toFixed(3)})`); }); }
  function ship(t) {
    const on = t >= 3.2 && t < 7.2; show(scShip, on); if (!on) return;
    seekClip('shipper', clamp(t - 3.25, 0, 3.9));
    const zin = seg(t, 3.22, 3.46), wp = eio(seg(t, 6.85, 7.15));
    S(scShip, 'opacity', fade(t, 3.22, .14).toFixed(3));
    S(scShip, 'transform', `translateX(${(-1920 * wp).toFixed(1)}px) scale(${(1.28 - .28 * eo(zin)).toFixed(4)})`);
    if (wp > 0) hblur(scShip, 'hb0', 70 * Math.sin(Math.PI * wp)); else S(scShip, 'filter', zin < 1 ? `blur(${(10 * (1 - zin)).toFixed(1)}px)` : 'none');
    S(sh.clip, 'transform', `scale(${(1 + .05 * seg(t, 3.4, 6.9)).toFixed(4)})`); S(sh.clip, 'transformOrigin', '28% 55%');
    S(sh.clip, 'filter', 'saturate(.8) contrast(1.04)');
    plates(sh.h, 3.45, .1, 90, t);
    // điện thoại: bản đồ chạy → đứng im (4,3) → loading → MẤT KẾT NỐI (4,75)
    const pk = seg(t, 3.6, 3.95);
    vis(sh.phone, fade(t, 3.6, .08), `translateY(${(620 * (1 - eoBack(pk, 1.2))).toFixed(1)}px) rotate(${(wob(t, 4.75, 4, 40, 6) + (1 - eo(pk)) * 8).toFixed(2)}deg)`);
    const draw = eo(seg(t, 3.7, 4.3));
    S(sh.route, 'strokeDashoffset', (RLEN * (1 - draw)).toFixed(1));
    const me = along(ROUTE, RLEN * .42 * eo(seg(t, 3.75, 4.3)));
    S(sh.me, 'transform', `translate(${me[0].toFixed(1)}px,${me[1].toFixed(1)}px)`);
    S(sh.me, 'opacity', t > 4.3 && Math.floor((t - 4.3) * 4) % 2 ? '.35' : '1');
    vis(sh.dim, seg(t, 4.3, 4.45));
    vis(sh.spin, seg(t, 4.3, 4.42), `rotate(${(Math.max(0, t - 4.3) * 620).toFixed(1)}deg)`);
    vis(sh.lost, fade(t, 4.75, .06), `translateY(${(-90 * (1 - eoBack(seg(t, 4.75, 5.0), 2.4))).toFixed(1)}px) translateX(${wob(t, 4.8, 10, 50, 8).toFixed(1)}px)`);
    // đơn hàng bay khỏi thùng xe → xếp cột phải; sau đó bị đóng dấu HỦY ĐƠN
    sh.od.forEach((o, i) => {
      const a = OD_T[i], k = seg(t, a, a + .55), e = eo(k);
      const x = lerp(150, 1360, e), y = lerp(470, 312 + i * 114, e) - 240 * Math.sin(Math.PI * k);
      const s = lerp(.3, 1, eo(k)), r = lerp(-20, 0, eoBack(k)) + wob(t, ST_T[i], 3, 44, 7);
      vis(o.el, fade(t, a, .08), `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`);
      const st = ST_T[i], sk = seg(t, st, st + .12);
      vis(o.st, fade(t, st, .04), `rotate(-12deg) scale(${(t < st ? 2.6 : lerp(2.6, 1, eo(sk)) + wob(t, st + .12, .06, 40, 9)).toFixed(3)})`);
      cls(o.el, 'cancel', t >= st);
      html(o.sub, t >= st ? TX.ship.orderCancel : TX.ship.orderSub);
    });
    // đồng hồ đếm lùi đỏ chạy nhanh
    const rem = 1 - seg(t, 4.45, 5.6);
    vis(sh.timer, fade(t, 4.35, .06), `scale(${pop(t, 4.35, .3, 1.6).toFixed(3)}) translateX(${wob(t, 5.6, 8, 40, 6).toFixed(1)}px)`);
    S(sh.ring, 'strokeDashoffset', (465 * (1 - rem)).toFixed(1));
    html(sh.clock, mmss(Math.ceil(30 * rem)));
    S(sh.clock, 'opacity', rem <= 0 && Math.floor((t - 5.6) * 6) % 2 ? '.3' : '1');
    eqPop(sh.eq, 5.25, t);
  }

  /* =====================================================================
     3. CHỦ SHOP 7–10s
     ===================================================================== */
  const sp = { clip: $('#spClip'), vid: $('#spClip video'), h: $$('#spH .plate'), call: $('#spCall'), rings: $$('#spCall .rings i'), name: $('#spName'), clock: $('#spClock'),
    cost: $('#spCost'), costN: $('#spCostN'), up: $('#spCost .up'), wallet: $('#spWallet'), b: [0, 1].map((i) => $('#spB' + i)), eq: $$('#spEq > *') };
  const COINS = 15, coinBox = $('#spCoins');
  for (let i = 0; i < COINS; i++) { const c = document.createElement('div'); c.className = 'coin'; c.textContent = 'đ'; coinBox.appendChild(c); }
  const coins = $$('.coin', coinBox);
  const BUB = [[1100, 128, 7.45], [1050, 520, 8.15]];        // hai bong bóng cạnh nhân vật (không chen vào cột đồ hoạ bên trái)
  function shop(t) {
    const on = t >= 6.8 && t < 10.25; show(scShop, on); if (!on) return;
    seekClip('shop', clamp((t - 6.85) * .92, 0, 2.98));
    S(sp.vid, 'transform', 'translateX(140px)');
    const wi = eio(seg(t, 6.85, 7.15)), so = eo(seg(t, 9.85, 10.2));
    S(scShop, 'transform', `translateX(${(1920 * (1 - wi) - 760 * so).toFixed(1)}px)`);
    if (wi < 1) hblur(scShop, 'hb1', 70 * Math.sin(Math.PI * wi)); else S(scShop, 'filter', so > 0 ? `brightness(${(1 - .35 * so).toFixed(3)})` : 'none');
    plates(sp.h, 7.2, .1, -90, t);
    // thẻ cuộc gọi: đổi khách liên tục, phút gọi chạy nhanh
    const ck = seg(t, 7.3, 7.62);
    vis(sp.call, fade(t, 7.3, .08), `translateY(${(420 * (1 - eoBack(ck, 1.3))).toFixed(1)}px) rotate(${(wob(t, 8.95, 2.5, 34, 5)).toFixed(2)}deg)`);
    sp.rings.forEach((r, j) => { const q = (((t - 7.3) / .8 + j / 3) % 1 + 1) % 1; vis(r, (t > 7.3 ? .7 : 0) * (1 - q), `scale(${(1 + 1.3 * q).toFixed(3)})`); });
    html(sp.name, `${TX.shop.caller} ${String(Math.min(24, 1 + Math.floor(Math.max(0, t - 7.3) * 7))).padStart(2, '0')}`);
    html(sp.clock, mmss(Math.max(0, Math.pow(Math.max(0, t - 7.4), 1.35) * 230)));
    // tiền cước nhảy số (Counter Up, tăng tốc dần) + mũi tên đỏ
    vis(sp.cost, fade(t, 7.55, .1), `translateY(${(30 * (1 - eo(seg(t, 7.55, 7.85)))).toFixed(1)}px)`);
    const cv = 485000 * Math.pow(seg(t, 7.6, 9.7), 1.6);
    html(sp.costN, fmtVN(Math.round(cv / 100) * 100) + 'đ');
    S(sp.costN, 'transform', `scale(${(1 + .06 * Math.abs(Math.sin((t - 7.6) * 9)) * seg(t, 8.6, 9.7)).toFixed(3)})`); S(sp.costN, 'transformOrigin', '0 60%');
    S(sp.up, 'transform', `translateY(${(-10 * Math.abs(Math.sin((t - 7.6) * 6))).toFixed(1)}px)`);
    // ví + đồng xu bay khỏi ví
    vis(sp.wallet, fade(t, 7.9, .08), `scale(${pop(t, 7.9, .3).toFixed(3)}) rotate(${(t > 8 ? 4 * Math.sin((t - 8) * 18) * seg(t, 8, 8.3) : 0).toFixed(2)}deg)`);
    coins.forEach((c, j) => {
      const s0 = 8.0 + j * .125, q = (t - s0) / .9;
      if (q <= 0 || q >= 1) { S(c, 'opacity', '0'); return; }
      const vx = 240 + 360 * hash(j, 3), vy = -(560 + 260 * hash(j, 5)), g = 1500, u = q * .9;   // vồng thấp: không bay chéo qua số tiền cước
      const x = 630 + vx * u * (hash(j, 7) > .3 ? 1 : -.5), y = 680 + vy * u + g * u * u;
      S(c, 'opacity', (1 - seg(q, .7, 1)).toFixed(3));
      S(c, 'transform', `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${Math.cos(u * 14 + j).toFixed(3)}) scale(${(.7 + .5 * q).toFixed(3)})`);
    });
    // bong bóng "Alo chị ơi!"
    sp.b.forEach((b, i) => { const [x, y, a] = BUB[i]; vis(b, fade(t, a, .06), `translate(${x}px,${(y + 6 * Math.sin((t - a) * 5)).toFixed(1)}px) scale(${pop(t, a, .32, 2.2).toFixed(3)}) rotate(${wob(t, a, 4, 30, 5).toFixed(2)}deg)`); });
    eqPop(sp.eq, 8.6, t);
  }

  /* =====================================================================
     4. HỌC SINH 10–12,5s
     ===================================================================== */
  const st = { h: $$('#stH .plate'), cls: $('#stCls'), view: $('#stView'), dim: $('#stDim'), spin: $('#stSpin'), lost: $('#stLost'), live: $('#stLive'), arm: $('#stArm'), mouth: $('#stMouth'),
    board: $$('#stBoard path'), nb: $('#stNb'), pen: $('#stPen'), sig: $$('#stSig i'), q: [0, 1, 2].map((i) => $('#stQ' + i)), eq: $$('#stEq > *') };
  st.board.forEach((p) => { p.setAttribute('pathLength', '1'); p.setAttribute('stroke-dasharray', '1 1'); });
  const FRZ = 11.2, QM = [[548, 120, 11.35], [668, 52, 11.5], [790, 130, 11.65]];
  function stud(t) {
    const on = t >= 9.8 && t < 12.75; show(scStud, on); if (!on) return;
    seekClip('student', clamp((t - 9.9) * .95, 0, 2.98));   // học sinh vẫn cử động; chỉ lớp học đứng hình
    const si = eoX(seg(t, 9.85, 10.2));
    S(scStud, 'transform', `translateX(${(1920 * (1 - si)).toFixed(1)}px)`);
    if (si < 1) hblur(scStud, 'hb0', 40 * Math.sin(Math.PI * si)); else S(scStud, 'filter', 'none');
    plates(st.h, 10.25, .1, 90, t);
    vis(st.cls, fade(t, 10.38, .08), `translateY(${(40 * (1 - eo(seg(t, 10.38, 10.7)))).toFixed(1)}px) scale(${(.9 + .1 * eoBack(seg(t, 10.38, 10.7))).toFixed(3)})`);
    // cô giáo giảng (tay, miệng, bảng viết dần) → đứng hình ở 11,2s
    const lt = Math.min(t, FRZ);
    st.arm.setAttribute('transform', `rotate(${(10 * Math.sin(lt * 5.5)).toFixed(2)} 70 -90)`);
    st.mouth.setAttribute('d', Math.floor(lt * 7) % 2 ? 'M-12-170q12 14 24 0' : 'M-12-170q12 4 24 0');
    st.board.forEach((p, j) => S(p, 'strokeDashoffset', (1 - seg(lt, 10.45 + j * .16, 10.6 + j * .16)).toFixed(3)));
    const fz = seg(t, FRZ, FRZ + .3);
    S(st.view, 'filter', fz > 0 ? `blur(${(9 * fz).toFixed(1)}px) grayscale(${(.6 * fz).toFixed(2)})` : 'none');
    vis(st.dim, .55 * fz); vis(st.spin, fz, `rotate(${(Math.max(0, t - FRZ) * 620).toFixed(1)}deg)`);
    vis(st.lost, fade(t, FRZ + .2, .1));
    cls(st.live, 'off', t >= FRZ);
    st.sig.forEach((s, j) => S(s, 'background', t < FRZ ? '#0066B3' : j === 0 && Math.floor((t - FRZ) * 5) % 2 ? '#ED1C24' : '#C7D0DA'));
    S(st.cls, 'filter', 'none');
    S(st.cls, 'rotate', `${wob(t, FRZ, 1.6, 40, 6).toFixed(2)}deg`);
    // vở + bút nảy theo nhịp (0,5s)
    const bb = (o) => Math.abs(Math.sin(Math.PI * (t - 10 + o) / .5));
    S(st.nb, 'transform', `translateY(${(-12 * bb(0)).toFixed(1)}px)`); S(st.pen, 'transform', `translateY(${(-12 * bb(.25)).toFixed(1)}px) rotate(-30deg)`);
    // dấu hỏi bay lên trên đầu nhân vật
    st.q.forEach((q, i) => { const [x, y, a] = QM[i]; vis(q, fade(t, a, .06), `translate(${x}px,${(y - 26 * Math.max(0, t - a)).toFixed(1)}px) scale(${pop(t, a, .3, 2.6).toFixed(3)}) rotate(${(12 * Math.sin((t - a) * 4 + i)).toFixed(2)}deg)`); });
    eqPop(st.eq, 11.7, t);
  }

  /* =====================================================================
     5. GIẢI PHÁP 13–16s
     ===================================================================== */
  const so = { clip: $('#soClip'), shade: $('#soShade'), glow: $('#soGlow'), label: $('#soLabel'), sim: $('#soSim'), card: $('#soSim .simCard'), gloss: $('#soSim .gloss'), name: $('#soName'), nameS: $('#soName span'), rib: $('#soRib') };
  const SOW = 500, SOH = Math.round(500 * 919 / 1400), SOX = 905, SOY = 404;
  S(so.sim, 'left', (SOX - SOW / 2) + 'px'); S(so.sim, 'top', (SOY - SOH / 2) + 'px'); S(so.sim, 'width', SOW + 'px');
  function sol(t) {
    const on = t >= 12.98 && t < 16.4; show(scSol, on); if (!on) return;
    seekClip('hoitu', clamp(t - 13.0, 0, 3.9));
    const zi = eo(seg(t, 13.0, 13.6));
    S(scSol, 'opacity', fade(t, 12.98, .1).toFixed(3));
    S(scSol, 'transform', `scale(${(1.14 - .14 * zi).toFixed(4)})`);
    S(so.clip, 'filter', 'saturate(1.12) contrast(1.05)');
    vis(so.shade, fade(t, 13.1, .35));
    vis(so.glow, fade(t, 13.2, .3) * (.75 + .25 * Math.sin(t * 3)));
    // SIM 5G: 3D reveal (xoay từ cạnh, hạ xuống tâm) rồi lơ lửng
    const k = seg(t, 13.2, 13.85), land = t - 13.85;
    const ry = -110 * (1 - eoBack(k, 1.4)) + (land > 0 ? 7 * Math.sin(land * 1.7) : 0);
    const rx = 18 * (1 - eo(k)) + (land > 0 ? 3 * Math.sin(land * 1.3 + 1) : 0);
    const y = -300 * (1 - eo(k)) + (land > 0 ? 8 * Math.sin(land * 2.2) : 0);
    vis(so.sim, fade(t, 13.2, .1));
    S(so.card, 'transform', `translateY(${y.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(.55 + .45 * eoBack(k, 1.2)).toFixed(3)})`);
    S(so.gloss, '--gx', `${lerp(-150, 480, seg(t, 13.8, 14.35)).toFixed(1)}%`);
    vis(so.label, fade(t, 13.4, .08), `translateX(-50%) scale(${pop(t, 13.4, .32).toFixed(3)})`);
    vis(so.name, fade(t, 14.1, .06), `translateX(-50%) scale(${(t < 14.1 ? .2 : lerp(.2, 1, eoBack(seg(t, 14.1, 14.5), 2.2))).toFixed(3)})`);
    S(so.nameS, '--sw', `${lerp(-30, 130, seg(t, 14.45, 15.0)).toFixed(1)}%`);
    vis(so.rib, fade(t, 14.9, .06), `translateX(-50%) translateY(${(40 * (1 - eoBack(seg(t, 14.9, 15.25), 1.6))).toFixed(1)}px)`);
  }

  /* =====================================================================
     6. DATA 16–20s · panel xanh quét
     ===================================================================== */
  const dd = { ride: $('#dRide'), study: $('#dStudy'), panel: $('#dPanel'), pfx: $('#dPanelFx'), content: $('#dContent'), streams: $$('#dStreams path'), sim: $('#dContent .dSim'), num: $('#dNumN'), numW: $('#dContent .dNum'),
    lbl: $('#dContent .dLbl'), day: $('#dDay'), chA: $('#dChA'), chB: $('#dChB'), map: $('#dMap'), route: $('#dRoute'), dot: $('#dDot'), stamp: $('#dStamp'), live: $('#dLive') };
  const DR = [[30, 170], [90, 170], [90, 70], [230, 70], [230, 30]], DRL = 60 + 100 + 140 + 40;
  dd.route.setAttribute('stroke-dasharray', `${DRL} ${DRL}`);
  // L, R = tâm mép trái/phải của panel (mép chéo ±60px)
  function panelEdges(t) {
    let L = 2100, R = 2100;
    if (t < 16.12) { L = lerp(2100, -200, eio(seg(t, 15.9, 16.12))); R = 2100; }
    else if (t < 18.2) { L = lerp(-200, 1110, eoX(seg(t, 16.12, 16.5))); R = 2100; }
    else if (t < 18.38) { L = lerp(1110, -200, eio(seg(t, 18.2, 18.38))); R = 2100; }
    else if (t < 19.85) { L = -200; R = lerp(2100, 830, eoX(seg(t, 18.38, 18.75))); }
    else { L = -200; R = lerp(830, 2100, eio(seg(t, 19.85, 20.05))); }
    return [L, R];
  }
  const contentX = (t) => {
    if (t < 16.12) return 960;
    if (t < 18.2) return lerp(960, 1515, eoX(seg(t, 16.12, 16.5)));
    if (t < 18.38) return lerp(1515, 960, eio(seg(t, 18.2, 18.38)));
    return lerp(960, 405, eoX(seg(t, 18.38, 18.75)));
  };
  function data(t) {
    const on = t >= 15.9 && t < 20.3; show(scData, on); if (!on) return;
    const [L, R] = panelEdges(t);
    S(dd.panel, 'clipPath', `polygon(${(L + 60).toFixed(1)}px 0,${(R + 60).toFixed(1)}px 0,${(R - 60).toFixed(1)}px 1080px,${(L - 60).toFixed(1)}px 1080px)`);
    S(dd.pfx, '--px', `${(contentX(t) / 19.2).toFixed(1)}%`);
    const rideOn = t >= 16.1 && t < 18.38, studyOn = t >= 18.36;
    show(dd.ride, rideOn); show(dd.study, studyOn);
    if (rideOn) { seekClip('ride', clamp(t - 16.0, 0, 4.9)); S(dd.ride, 'transform', `scale(${(1.08 - .08 * eo(seg(t, 16.12, 16.7))).toFixed(4)})`); }
    if (studyOn) { seekClip('study', clamp(t - 18.3, 0, 4.9)); S(dd.study, 'transform', `scale(${(1.08 - .08 * eo(seg(t, 18.38, 19.0))).toFixed(4)})`); }
    // cảnh shipper: bản đồ chạy mượt + tem GIAO THÀNH CÔNG
    vis(dd.map, rideOn ? fade(t, 16.45, .08) : 0, `scale(${pop(t, 16.45, .32).toFixed(3)}) rotate(-3deg)`);
    const dp = ((t - 16.45) / 1.1) % 1, pt = along(DR, DRL * eio(Math.max(0, dp)));
    S(dd.route, 'strokeDashoffset', (DRL * (1 - eo(seg(t, 16.5, 17.3)))).toFixed(1));
    dd.dot.setAttribute('cx', pt[0].toFixed(1)); dd.dot.setAttribute('cy', pt[1].toFixed(1));
    vis(dd.stamp, rideOn ? fade(t, 17.55, .04) : 0, `translate(570px,170px) rotate(-9deg) scale(${(t < 17.55 ? 2.4 : lerp(2.4, 1, eo(seg(t, 17.55, 17.67)))).toFixed(3)})`);
    S(dd.stamp, 'left', '0'); S(dd.stamp, 'top', '0');
    vis(dd.live, studyOn ? fade(t, 18.85, .08) : 0, `scale(${pop(t, 18.85, .32).toFixed(3)})`);
    // nội dung panel
    const cx = contentX(t), out = seg(t, 19.82, 20.0);
    vis(dd.content, 1 - out, `translateX(${cx.toFixed(1)}px) scale(${(1 - .15 * out).toFixed(3)})`);
    const sk = seg(t, 16.1, 16.45);
    vis(dd.sim, fade(t, 16.1, .06), `translateY(${(-220 * (1 - eoBack(sk, 1.5)) + 6 * Math.sin(t * 2.4)).toFixed(1)}px) rotate(${(-14 * (1 - eo(sk)) + 2 * Math.sin(t * 1.6)).toFixed(2)}deg)`);
    dd.streams.forEach((p, i) => { S(p, 'strokeDashoffset', (-(t * 260) - i * 17).toFixed(1)); S(p, 'opacity', (seg(t, 16.3, 16.6) * (.55 + .45 * Math.sin(t * 6 + i))).toFixed(3)); });
    const nk = seg(t, 16.2, 16.82);
    html(dd.num, String(Math.round(TX.data.month * eo(nk))));
    vis(dd.numW, fade(t, 16.18, .06), `scale(${(t < 16.85 ? .82 + .18 * eo(nk) : 1 + .1 * Math.exp(-(t - 16.85) * 9) * Math.cos((t - 16.85) * 30)).toFixed(4)})`);
    vis(dd.lbl, fade(t, 16.45, .12), `translateY(${(20 * (1 - eo(seg(t, 16.45, 16.75)))).toFixed(1)}px)`);
    vis(dd.day, fade(t, 16.9, .04), `scale(${(t < 16.9 ? 0 : 1 + (eoBack(seg(t, 16.9, 17.25), 3) - 1) + wob(t, 17.2, .05, 30, 6)).toFixed(3)}) rotate(${wob(t, 16.9, 6, 26, 5).toFixed(2)}deg)`);
    vis(dd.chA, fade(t, 17.75, .08), `translateX(-50%) translateY(${(36 * (1 - eoBack(seg(t, 17.75, 18.05)))).toFixed(1)}px)`);
    vis(dd.chB, fade(t, 18.75, .08), `translateX(-50%) translateY(${(36 * (1 - eoBack(seg(t, 18.75, 19.05)))).toFixed(1)}px)`);
  }

  /* =====================================================================
     7. GỌI MIỄN PHÍ 20–23,2s
     ===================================================================== */
  const cc = { clip: $('#cClip'), bub: $('#cBub'), stamp: $('#cStamp'), phone: $('#cPhone'), red: $('#cRed'), tag: $('#cTag'), clock: $('#cClock'), b1: $('#cB1'), b2: $('#cB2'), streak: $('#cStreak') };
  const toward = (t, el, cx, cy) => {   // thu về đường sáng giữa khung (23,0–23,3)
    const k = eio(seg(t, 23.0, 23.28)); return { k, tf: k > 0 ? `translate(${((960 - cx) * k).toFixed(1)}px,${((540 - cy) * k).toFixed(1)}px) scale(${(1 - .85 * k).toFixed(3)},${(1 - .97 * k).toFixed(3)})` : '' };
  };
  function call(t) {
    const on = t >= 19.98 && t < 23.5; show(scCall, on); if (!on) return;
    seekClip('shopwin', clamp(t - 20.0, 0, 5.9));
    S(scCall, 'opacity', fade(t, 19.98, .22).toFixed(3));
    const out = seg(t, 23.1, 23.4);
    S(cc.clip, 'transform', `scale(${(1.06 - .06 * eo(seg(t, 20.0, 20.5)) + .05 * out).toFixed(4)})`);
    S(cc.clip, 'filter', out > 0 ? `blur(${(10 * out).toFixed(1)}px) brightness(${(1 - .3 * out).toFixed(2)})` : 'none');
    S(cc.clip, 'opacity', (1 - out).toFixed(3));
    let w = toward(t, cc.bub, 840, 140);
    vis(cc.bub, fade(t, 20.3, .06) * (1 - w.k), `${w.tf} scale(${pop(t, 20.3, .32, 2.4).toFixed(3)}) translateY(${(5 * Math.sin(t * 4)).toFixed(1)}px)`);
    // điện thoại: màn hình xám → xanh MobiFone (quét từ trên xuống), tag MIỄN PHÍ
    w = toward(t, cc.phone, 1100, 514);
    const pk = seg(t, 20.35, 20.7);
    vis(cc.phone, fade(t, 20.35, .08) * (1 - w.k), `${w.tf} translateX(${(560 * (1 - eoBack(pk, 1.2))).toFixed(1)}px) rotate(${(6 * (1 - eo(pk)) + wob(t, 20.95, 3, 36, 6)).toFixed(2)}deg)`);
    S(cc.red, 'clipPath', `inset(${(100 * eio(seg(t, 20.6, 20.9))).toFixed(1)}% 0 0 0)`);
    html(cc.clock, mmss(Math.max(0, t - 20.4) * 1));
    vis(cc.tag, fade(t, 20.95, .05), `translateX(-50%) scale(${pop(t, 20.95, .3, 2.6).toFixed(3)})`);
    w = toward(t, cc.b1, 1560, 330);
    vis(cc.b1, fade(t, 20.55, .06) * (1 - w.k), `${w.tf} translateX(${(700 * (1 - eoX(seg(t, 20.55, 20.95)))).toFixed(1)}px)`);
    w = toward(t, cc.b2, 1560, 650);
    vis(cc.b2, fade(t, 21.75, .06) * (1 - w.k), `${w.tf} translateX(${(700 * (1 - eoX(seg(t, 21.75, 22.15)))).toFixed(1)}px)`);
    // tem CHỐT ĐƠN đóng lên hộp đúng lúc chị đóng dấu (clip 1,65s)
    vis(cc.stamp, fade(t, 21.65, .04) * (1 - out), `rotate(-9deg) scale(${(t < 21.65 ? 2.5 : lerp(2.5, 1, eo(seg(t, 21.65, 21.77))) + wob(t, 21.77, .05, 40, 9)).toFixed(3)})`);
    const sk = seg(t, 23.02, 23.3), sh2 = seg(t, 23.3, 23.45);
    vis(cc.streak, sk > 0 ? 1 - sh2 * .8 : 0, `scaleX(${(eo(sk) * (1 - .95 * eio(sh2))).toFixed(3)}) scaleY(${(1 + 2 * sh2).toFixed(2)})`);
  }

  /* =====================================================================
     8. GIÁ 23,2–26s
     ===================================================================== */
  const pp = { rays: $('#pRays'), sim: $('#pSim'), card: $('#pSim .simCard'), gloss: $('#pSim .gloss'), block: $('#pBlock'), kids: $$('#pBlock > *'), num: $('#pNum'), val: $('#pVal'), sheen: $('#pVal .pSheen'), note: $('#pNote') };
  const PS = { x: 170, y: 540 - Math.round(620 * 919 / 1400) / 2, w: 620 }, ES = { x: 1010, y: 220, w: 400 };
  S(pp.sim, 'left', PS.x + 'px'); S(pp.sim, 'top', PS.y + 'px'); S(pp.sim, 'width', PS.w + 'px'); S(pp.sim, 'transformOrigin', '0 0');
  function price(t) {
    const on = t >= 23.15 && t < 26.4; show(scPrice, on); if (!on) return;
    S(scPrice, 'opacity', fade(t, 23.15, .2).toFixed(3));
    S(pp.rays, 'transform', `rotate(${(t * 7).toFixed(2)}deg)`); S(pp.rays, 'transformOrigin', '576px 540px');
    // SIM trượt từ trái, nghiêng 3D; 25,8–26,3 bay về vị trí ở end frame
    const k = seg(t, 23.35, 23.9), m = eio(seg(t, 25.8, 26.3)), fl = t - 23.9;
    const tx = -760 * (1 - eoX(k)) + (ES.x - PS.x) * m, ty = (ES.y - PS.y) * m, sc = lerp(1, ES.w / PS.w, m);
    vis(pp.sim, fade(t, 23.35, .08), `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${sc.toFixed(4)})`);
    const ry = lerp(55 * (1 - eo(k)) + 16 + (fl > 0 ? 5 * Math.sin(fl * 1.6) : 0), -8, m);
    S(pp.card, 'transform', `rotateY(${ry.toFixed(2)}deg) rotateZ(${lerp(-4, -3, m).toFixed(2)}deg) translateY(${(fl > 0 ? 8 * Math.sin(fl * 2.1) * (1 - m) : 0).toFixed(1)}px)`);
    S(pp.gloss, '--gx', `${lerp(-150, 480, seg(t, 24.35, 24.9)).toFixed(1)}%`);
    // khối giá: tag → CHỈ → 159.000Đ (counter + scale) → /THÁNG ; thu nhỏ khi sang end frame
    const ex = eio(seg(t, 25.8, 26.15));
    S(pp.block, 'transform', `translate(${(320 * ex).toFixed(1)}px,${(-150 * ex).toFixed(1)}px) scale(${(1 - .6 * ex).toFixed(3)})`);
    S(pp.block, 'opacity', (1 - ex).toFixed(3));
    const [tag, pre, val, unit] = pp.kids;
    vis(tag, fade(t, 23.45, .06), `translateX(-50%) scale(${pop(t, 23.45, .3).toFixed(3)})`);
    vis(pre, fade(t, 23.55, .08), `translateX(-50%) translateY(${(24 * (1 - eo(seg(t, 23.55, 23.85)))).toFixed(1)}px)`);
    const ck = seg(t, 23.6, 24.3);
    html(pp.num, fmtVN(Math.round(TX.price.value * eo(ck) / 1000) * 1000));
    vis(val, fade(t, 23.6, .06), `translateX(-50%) scale(${(t < 24.3 ? lerp(.55, 1, eoBack(seg(t, 23.6, 24.0), 1.4)) : 1 + .08 * Math.exp(-(t - 24.3) * 9) * Math.cos((t - 24.3) * 28)).toFixed(4)})`);
    S(pp.sheen, '--ps', `${lerp(-300, 1100, seg(t, 24.35, 24.9)).toFixed(1)}px`);
    vis(unit, fade(t, 24.5, .05), `translateX(-50%) scale(${pop(t, 24.5, .32, 2.6).toFixed(3)}) rotate(${wob(t, 24.5, 4, 30, 6).toFixed(2)}deg)`);
    vis(pp.note, fade(t, 24.7, .2) * (1 - seg(t, 25.8, 26.0)));
  }

  /* =====================================================================
     9. END FRAME 26–30s (bố cục đứng yên từ ~27,9s; ánh CTA, SIM lơ lửng, hạt sáng chạy tới hết)
     ===================================================================== */
  const ee = { clip: $('#eClip'), glow: $('#eGlow'), logo: $('#eLogo'), sim: $('#eSim'), card: $('#eSim .simCard'), gloss: $('#eSim .gloss'), name: $('#eName'), head: $$('#eHead > div'), cta: $('#eCta'), ring: $('#eRing'), url: $('#eUrl'), note: $('#eNote') };
  S(ee.sim, 'width', ES.w + 'px');
  function end(t) {
    const on = t >= 25.82; show(scEnd, on); if (!on) return;
    seekClip('end', clamp(t - 25.85, 0, 4.9));
    const rv = eio(seg(t, 25.85, 26.3));
    S(ee.clip, 'clipPath', `inset(0 ${(100 * (1 - rv)).toFixed(2)}% 0 0)`);
    vis(ee.glow, fade(t, 26.1, .4) * (.8 + .2 * Math.sin(t * 1.8)));
    vis(ee.logo, fade(t, 26.25, .08), `scale(${pop(t, 26.25, .4, 1.8).toFixed(3)})`);
    const fl = t - 26.3;
    vis(ee.sim, t >= 26.3 ? 1 : 0);
    S(ee.card, 'transform', `rotateY(${(-8 + 6 * Math.sin(fl * 1.4) * seg(fl, 0, .6)).toFixed(2)}deg) rotateZ(-3deg) translateY(${(7 * Math.sin(fl * 2) * seg(fl, 0, .6)).toFixed(1)}px)`);
    const gp = ((t - 26.5) % 2.2 + 2.2) % 2.2;
    S(ee.gloss, '--gx', `${(t < 26.5 ? -150 : lerp(-150, 480, seg(gp, 0, .7))).toFixed(1)}%`);
    vis(ee.name, fade(t, 26.3, .12), `translateX(${(60 * (1 - eoX(seg(t, 26.3, 26.65)))).toFixed(1)}px)`);
    ee.head.forEach((h, i) => { const a = 26.5 + i * .15; vis(h, fade(t, a, .08), `translateX(-50%) translateY(${(40 * (1 - eoBack(seg(t, a, a + .35)))).toFixed(1)}px)`); });
    // CTA: vào ở 26,85, pulse đúng MỘT lần ở 27,6, sau đó chỉ ánh lướt
    const pu = seg(t, 27.6, 28.0), pulse = Math.sin(Math.PI * pu) * .08;
    vis(ee.cta, fade(t, 26.85, .08), `scale(${((t < 27.6 ? pop(t, 26.85, .36) : 1) + pulse).toFixed(4)})`);
    vis(ee.ring, pu > 0 && pu < 1 ? .9 * (1 - pu) : 0, `scale(${(1 + .25 * pu).toFixed(3)},${(1 + .7 * pu).toFixed(3)})`);
    const cs = ((t - 27.2) % 1.6 + 1.6) % 1.6;
    S(ee.cta, '--cs', `${(t < 27.2 ? -40 : lerp(-40, 140, seg(cs, 0, .8))).toFixed(1)}%`);
    vis(ee.url, fade(t, 27.0, .1), `translateY(${(30 * (1 - eo(seg(t, 27.0, 27.35)))).toFixed(1)}px)`);
    vis(ee.note, fade(t, 26.6, .3));
  }

  /* ---------- logo góc (giai đoạn giải pháp, trên nền xanh) ---------- */
  function cornerLogo(t) {
    const a = fade(t, 13.55, .25) * (1 - fade(t, 18.15, .12)) + fade(t, 20.35, .25) * (1 - fade(t, 25.7, .15));
    S(corner, 'opacity', clamp(a).toFixed(3));
  }

  /* ---------- hạt sáng (canvas, hàm thuần của t) ---------- */
  const BURSTS = [];
  [0, 1, 2].forEach((i) => BURSTS.push({ t: swHit(i * 640 + 320), x: i * 640 + 320, y: 80, n: 34, sp: 520, life: .9, c: ['127,208,255', '255,255,255'] }));
  BURSTS.push({ t: 13.02, x: 960, y: 540, n: 70, sp: 1100, life: 1.0, c: ['255,255,255', '127,208,255'] });
  BURSTS.push({ t: 13.6, x: SOX, y: SOY, n: 46, sp: 640, life: 1.0, c: ['255,255,255', '160,220,255'] });
  BURSTS.push({ t: 14.2, x: SOX, y: 760, n: 40, sp: 620, life: .9, c: ['255,255,255', '255,214,90'] });
  BURSTS.push({ t: 16.85, x: 1515, y: 445, n: 44, sp: 620, life: .9, c: ['255,255,255', '127,208,255'] });
  BURSTS.push({ t: 16.95, x: 1515, y: 700, n: 30, sp: 480, life: .8, c: ['255,255,255', '255,120,120'] });
  BURSTS.push({ t: 21.65, x: 730, y: 880, n: 20, sp: 360, life: .6, c: ['255,255,255', '255,214,90'] });
  BURSTS.push({ t: 24.3, x: 1330, y: 480, n: 56, sp: 820, life: 1.0, c: ['255,255,255', '255,214,90'] });
  BURSTS.push({ t: 26.3, x: 1220, y: 360, n: 40, sp: 560, life: .9, c: ['255,255,255', '127,208,255'] });
  BURSTS.push({ t: 27.6, x: 1440, y: 777, n: 36, sp: 520, life: .8, c: ['255,255,255', '255,214,90'] });
  const AMB = [[13.05, 16.0], [16.1, 20.0], [23.2, 30.01]];
  const star = (x, y, r, a, col) => {
    fx.fillStyle = `rgba(${col},${a.toFixed(3)})`;
    fx.beginPath(); fx.moveTo(x, y - r); fx.quadraticCurveTo(x, y, x + r, y); fx.quadraticCurveTo(x, y, x, y + r); fx.quadraticCurveTo(x, y, x - r, y); fx.quadraticCurveTo(x, y, x, y - r); fx.fill();
  };
  function particles(t) {
    fx.clearRect(0, 0, 1920, 1080);
    fx.globalCompositeOperation = 'lighter';
    for (const b of BURSTS) {
      const q = (t - b.t) / b.life; if (q <= 0 || q >= 1) continue;
      for (let j = 0; j < b.n; j++) {
        const a = hash(j, Math.round(b.t * 100)) * TAU, v = b.sp * (.35 + .65 * hash(j + 99, Math.round(b.t * 100))), e = eo(q);
        const x = b.x + Math.cos(a) * v * e * .6, y = b.y + Math.sin(a) * v * e * .6 + 120 * q * q;
        const r = (2 + 5 * hash(j, 7)) * (1 - q * .6), al = (1 - q) * (.6 + .4 * hash(j, 11));
        if (j % 3 === 0) star(x, y, r * 3, al, b.c[1]);
        else { fx.fillStyle = `rgba(${b.c[j % 2]},${al.toFixed(3)})`; fx.beginPath(); fx.arc(x, y, r, 0, TAU); fx.fill(); }
      }
    }
    // lấp lánh nền ở các cảnh giải pháp
    for (const [a, b] of AMB) {
      if (t < a || t >= b) continue;
      const w = seg(t, a, a + .4) * (1 - seg(t, b - .3, b));
      for (let j = 0; j < 22; j++) {
        const x = 60 + hash(j, 21) * 1800, y = 40 + hash(j, 23) * 1000, ph = hash(j, 25) * TAU;
        const al = w * Math.max(0, Math.sin(t * (1.6 + hash(j, 27) * 2) + ph)) * .55;
        if (al > .02) star(x, y + Math.sin(t * .8 + ph) * 10, 6 + 10 * hash(j, 29), al, '255,255,255');
      }
    }
    // vệt tốc độ khi shipper chạy (vùng trái panel)
    if (t >= 16.12 && t < 18.38) {
      const w = seg(t, 16.12, 16.4) * (1 - seg(t, 18.2, 18.38));
      for (let j = 0; j < 16; j++) {
        const y = 120 + hash(j, 31) * 860, len = 140 + hash(j, 33) * 260, sp = 1400 + hash(j, 35) * 1400;
        const x = 1200 - ((hash(j, 37) * 1800 + (t - 16) * sp) % 1800);
        const g = fx.createLinearGradient(x, 0, x + len, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${(.55 * w).toFixed(3)})`);
        fx.fillStyle = g; fx.fillRect(x, y, len, 3);
      }
    }
    fx.globalCompositeOperation = 'source-over';
  }

  /* ---------- khung tổng ---------- */
  function renderAt(T) {
    const t = toDesign(clamp(T, 0, TOTAL));
    camera(t);
    hook(t); ship(t); shop(t); stud(t); sol(t); data(t); call(t); price(t); end(t);
    cornerLogo(t);
    particles(t);
    updateReview(T);
  }

  /* ---------- SFX (dựng offline; mốc = thời gian thiết kế → thật qua WARP) ---------- */
  const SFX = [];
  const A = (t, n, o) => SFX.push([toReal(t), n, o || {}]);
  H.E.forEach((e) => { A(e + .01, 'slam'); A(e + .1, 'glitch'); A(e + .12, 'pop'); A(e + .24, 'pop', { f: 520 }); A(e + .3, 'buzz'); });
  A(2.8, 'shutter'); A(3.0, 'whoosh', { d: .35 }); A(3.2, 'whoosh', { d: .4 });
  A(3.45, 'pop'); A(3.55, 'pop'); A(3.6, 'whoosh', { d: .3 }); OD_T.forEach((a) => { A(a, 'whoosh', { d: .25, g: .12 }); A(a + .5, 'pop', { f: 600 }); });
  A(4.3, 'glitch'); A(4.75, 'buzz'); for (let i = 0; i < 12; i++) A(4.45 + i * .1, 'tick');
  A(5.25, 'pop'); A(5.35, 'pop'); A(5.45, 'pop'); ST_T.forEach((a) => A(a, 'stamp')); A(6.85, 'whoosh', { d: .35 });
  A(7.2, 'pop'); A(7.3, 'pop'); [7.35, 8.15, 8.95].forEach((a) => A(a, 'ring')); BUB.forEach((b) => A(b[2], 'pop', { f: 560 }));
  for (let i = 0; i < 16; i++) A(7.62 + i * .13, 'tick', { g: .035 }); for (let i = 0; i < COINS; i++) A(8.0 + i * .125, 'coin');
  A(8.6, 'pop'); A(8.7, 'pop'); A(8.8, 'pop'); A(9.85, 'whoosh', { d: .35 });
  A(10.25, 'pop'); A(10.35, 'pop'); A(10.4, 'whoosh', { d: .25, g: .12 }); A(FRZ, 'glitch'); A(FRZ + .02, 'buzz'); QM.forEach((q) => A(q[2], 'pop', { f: 700 }));
  A(11.7, 'pop'); A(11.8, 'pop'); A(11.9, 'pop');
  A(12.2, 'riser', { d: .8 }); H.BK.forEach((b) => A(b, 'slam', { g: .4 })); A(12.7, 'whoosh', { d: .45 }); [0, 1, 2].forEach((i) => A(swHit(i * 640 + 320), 'sparkle'));
  A(13.02, 'boom'); A(13.2, 'whoosh', { d: .5 }); A(13.62, 'sparkle'); A(13.4, 'pop'); A(14.1, 'hit', { g: .35 }); A(14.12, 'sparkle'); A(14.9, 'whoosh', { d: .35 });
  A(15.9, 'whoosh', { d: .4 }); A(16.12, 'whoosh', { d: .35 }); for (let i = 0; i < 12; i++) A(16.22 + i * .05, 'tick'); A(16.85, 'hit', { g: .45 }); A(16.9, 'pop', { f: 480 }); A(16.92, 'sparkle');
  A(17.55, 'stamp'); A(17.58, 'ding'); A(17.75, 'pop'); A(18.2, 'whoosh', { d: .45 }); A(18.75, 'pop'); A(18.85, 'ding'); A(19.85, 'whoosh', { d: .4 });
  A(20.3, 'pop'); A(20.35, 'whoosh', { d: .3 }); A(20.55, 'whoosh', { d: .3 }); A(20.65, 'sparkle'); A(20.95, 'pop', { f: 600 }); A(21.65, 'stamp'); A(21.68, 'ding'); A(21.75, 'whoosh', { d: .3 });
  A(23.0, 'whoosh', { d: .35 }); A(23.42, 'hit', { g: .5 }); A(23.45, 'pop'); for (let i = 0; i < 14; i++) A(23.6 + i * .05, 'tick'); A(24.3, 'hit', { g: .4 }); A(24.32, 'sparkle'); A(24.5, 'pop', { f: 480 });
  A(25.8, 'whoosh', { d: .5 }); A(26.25, 'hit', { g: .35 }); A(26.28, 'sparkle'); A(26.5, 'pop'); A(26.65, 'pop'); A(26.85, 'pop'); A(27.0, 'whoosh', { d: .3, g: .12 }); A(27.6, 'pop', { f: 520 }); A(27.62, 'sparkle');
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
      const len = Math.max(1, Math.floor(sr * d)), buf = ac.createBuffer(1, len, sr), dd2 = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd2[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      const g = ac.createGain();
      if (rise) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + d * rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      else { g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      src.connect(fl).connect(g).connect(master); src.start(t);
    };
    const V = {
      pop: (t, o) => tone(t, o.f || 420, .11, { gain: .26, to: (o.f || 420) * 2.3 }),
      tick: (t, o) => tone(t, 1500, .03, { type: 'square', gain: o.g || .05 }),
      whoosh: (t, o) => noise(t, o.d || .55, { gain: o.g || .22, f: 400, to: 4200, q: .8, rise: .45 }),
      ding: (t) => { tone(t, 1320, .7, { gain: .2 }); tone(t + .02, 1980, .55, { gain: .12 }); },
      glitch: (t) => { noise(t, .07, { gain: .22, type: 'highpass', f: 3000 }); tone(t, 220, .08, { type: 'sawtooth', gain: .06, to: 90 }); noise(t + .09, .04, { gain: .15, type: 'highpass', f: 5000 }); },
      riser: (t, o) => noise(t, o.d || 1.4, { gain: .26, f: 250, to: 7000, q: .9, rise: .95 }),
      hit: (t, o) => { tone(t, 90, .7, { gain: .6 * (o.g ? o.g / .5 : 1), to: 40 }); noise(t, .4, { gain: .24 * (o.g ? o.g / .5 : 1), type: 'lowpass', f: 800 }); },
      boom: (t) => { tone(t, 70, 1.3, { gain: .75, to: 32 }); noise(t, .9, { gain: .3, type: 'lowpass', f: 1200, to: 200 }); noise(t, .5, { gain: .12, type: 'highpass', f: 6000 }); },
      slam: (t, o) => { tone(t, 110, .3, { gain: .45 * (o.g ? o.g / .5 : 1), to: 45 }); noise(t, .14, { gain: .3, type: 'lowpass', f: 2200 }); },
      sparkle: (t) => [2400, 3100, 4000].forEach((f, i) => tone(t + i * .05, f, .25, { gain: .055 })),
      buzz: (t) => { tone(t, 150, .26, { type: 'sawtooth', gain: .09 }); tone(t, 157, .26, { type: 'square', gain: .05 }); },
      stamp: (t) => { tone(t, 130, .25, { gain: .55, to: 48 }); noise(t, .12, { gain: .38, type: 'lowpass', f: 1600 }); noise(t, .03, { gain: .2, type: 'highpass', f: 4000 }); },
      coin: (t) => { tone(t, 2350, .16, { type: 'triangle', gain: .07 }); tone(t + .035, 3520, .22, { gain: .05 }); },
      ring: (t) => { for (let k = 0; k < 10; k++) tone(t + k * .045, k % 2 ? 1250 : 1000, .045, { type: 'square', gain: .03, at: .004 }); },
      shutter: (t) => { noise(t, .05, { gain: .32, type: 'highpass', f: 2500 }); noise(t + .07, .04, { gain: .22, type: 'highpass', f: 3000 }); },
    };
    for (const [t, name, o] of SFX) if (V[name] && t >= 0 && t < TOTAL) V[name](t, o);
    const buf = await ac.startRendering(), n = buf.length, ch = buf.numberOfChannels;
    const bytes = new Uint8Array(44 + n * ch * 2), dv2 = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv2.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv2.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv2.setUint32(16, 16, true); dv2.setUint16(20, 1, true); dv2.setUint16(22, ch, true);
    dv2.setUint32(24, sr, true); dv2.setUint32(28, sr * ch * 2, true); dv2.setUint16(32, ch * 2, true); dv2.setUint16(34, 16, true); wr(36, 'data'); dv2.setUint32(40, n * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); dv2.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  /* ---------- thanh review ngoài khung ---------- */
  let playing = true, scrubbing = false, cur = 0, t0 = null, base = 0;
  const rvTime = $('#rvTime'), rvBar = $('#rvBar');
  function updateReview(t) { if (window.__RENDER) return; rvTime.textContent = `${t.toFixed(2)} / ${TOTAL.toFixed(2)}`; if (!scrubbing) rvBar.value = t; }
  const seekTo = (t) => { cur = t; base = t; renderAt(t); };
  if (!window.__RENDER) {
    $('#rvStatus').textContent = M.status.join(' · ');
    $('#rvJump').innerHTML = M.reviewTimes.map((v) => `<a data-t="${v}">${v}</a>`).join('');
    $('#rvJump').addEventListener('click', (e) => { const v = e.target.dataset?.t; if (v != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+v); } });
    $('#rvPlay').addEventListener('click', () => { playing = !playing; $('#rvPlay').textContent = playing ? '❚❚' : '▶'; if (playing) { t0 = null; base = cur >= TOTAL ? 0 : cur; } });
    rvBar.addEventListener('input', () => { scrubbing = true; playing = false; $('#rvPlay').textContent = '▶'; seekTo(+rvBar.value); });
    rvBar.addEventListener('change', () => { scrubbing = false; });
  }

  /* ---------- hợp đồng với renderer ---------- */
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = clamp((now - t0) / 1000, 0, TOTAL); renderAt(cur); }
    else if (playing) { if (t0 == null) t0 = now; cur = clamp(base + (now - t0) / 1000, 0, TOTAL); renderAt(cur); if (cur >= TOTAL) { playing = false; $('#rvPlay').textContent = '▶'; } }
    window.requestAnimationFrame(loop);
  };
  const fit = () => { const h = window.__RENDER ? innerHeight : innerHeight - 56, k = Math.min(innerWidth / 1920, h / 1080); stage.style.transform = `scale(${k})`; stage.style.left = ((innerWidth - 1920 * k) / 2) + 'px'; };
  fit(); addEventListener('resize', fit);

  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = M.voice.map((c) => ({ id: c.id, start: c.start }));     // voice[].start đã là thời gian thật
  const fontsReady = Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Inter`, 'HẾT DATA GIỮA ĐƯỜNG? GỌI KHÁCH TỐN CƯỚC ĐỨNG HÌNH ỨỞỘỄẢ ấ ộ ử ữ ế ơ ư đ 0123 159.000Đ'))).then(() => document.fonts.ready);
  const waitImgs = () => Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  const waitVids = () => Promise.all(Object.entries(CL).map(([id, c]) => (c.el.readyState >= 2 ? 0 : new Promise((r) => {
    c.el.addEventListener('loadeddata', r, { once: true });
    c.el.addEventListener('error', () => { console.error(`Thiếu clip assets/clips/${id}.mp4 — chạy: node promo/mf159/tools/prep-assets.mjs`); r(); }, { once: true });
  }))));
  window.__quizReady = Promise.all([fontsReady, waitImgs(), waitVids()]).then(() => { renderAt(0); return settle(); });
  window.__quizPlay = () => { t0 = null; window.requestAnimationFrame(loop); };
  window.__quizAudio = () => renderSfx();
  window.__snapTo = async (ms) => { renderAt(ms / 1000); await settle(); };
  if (window.__RENDER && typeof window.__stepTo === 'function') {
    const step = window.__stepTo;
    window.__stepTo = async (ms) => { await step(ms); await settle(); };
  }
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => { if (q != null) { playing = false; $('#rvPlay').textContent = '▶'; seekTo(+q); } window.__quizPlay(); });
})();
