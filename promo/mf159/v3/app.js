/* SIM MobiFone MF159 — TVC v3, 45s 1920×1080 30fps.
   • Một GSAP master timeline PAUSED; renderAt(t) = tl.time(t) + vài chuyển động liên tục theo t → mọi khung tính lại từ t
     (tua/nhảy cóc/motion blur --mblur đều đúng). Mốc tuyệt đối theo giây, bám MF3.vo / MF3.cuts (mf159-v3.js).
   • Nhân vật: clip "packed alpha" (assets/clips-v3/, tools/key-clips.mjs) ghép bằng WebGL (clipgl.js); một video có thể vẽ ra nhiều
     canvas (data-rect = vùng cắt), chỉ seek clip đang có canvas hiển thị; renderer chờ 'seeked'.
   • Cảnh:  hook 0–4,9 · shipper –9,85 · chủ shop –13,85 · học sinh –17,5 | 18,0 đổi trạng thái (vòng xanh mở + chớp) |
            SIM MF159 –23,45 · data –28,4 · gọi + giá (32,1) –34,9 · end –45 */
(() => {
  const M = window.MF3, TX = M.text, TOTAL = M.total, C = M.cuts, V = M.vo;
  const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
  if (window.__RENDER) document.body.classList.add('render');
  gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin, CustomEase);
  for (const el of $$('[data-t]')) { const v = el.dataset.t.split('.').reduce((o, k) => (o == null ? o : o[k]), TX); if (v != null) el.innerHTML = v; }
  const vn = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ---------- bản đồ trong điện thoại shipper ---------- */
  const XS = [[-10, 26], [42, 138], [154, 244], [260, 300]], YS = [[-10, 52], [68, 164], [180, 282], [298, 370]];
  $('#blocks').innerHTML = XS.flatMap(([x0, x1]) => YS.map(([y0, y1]) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="7"/>`)).join('');

  /* ---------- hạt mịn chống dải màu ---------- */
  const grain = $('#grain').getContext('2d');
  let seed = 20261208; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const tiles = Array.from({ length: 6 }, () => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), d = x.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = rnd() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    x.putImageData(d, 0, 0); return grain.createPattern(c, 'repeat');
  });
  let lastGrain = -1;
  const drawGrain = (t) => {
    const f = Math.floor(t * 30); if (f === lastGrain) return; lastGrain = f;
    const h = ((f * 2654435761) >>> 0) / 4294967296;
    grain.setTransform(1, 0, 0, 1, Math.floor(h * 256), Math.floor(((h * 7919) % 1) * 256));
    grain.fillStyle = tiles[f % tiles.length]; grain.fillRect(-256, -256, 1920 + 512, 1080 + 512);
  };

  /* ---------- clip nhân vật ---------- */
  const pp = (x, len) => { const m = ((x % (2 * len)) + 2 * len) % (2 * len); return m < len ? m : 2 * len - m; };   // đi–về
  const CLIP_T = {
    hookShip: (t) => t + 0.2, hookShop: (t) => t + 0.2, hookStud: (t) => t + 0.2,
    shipper: (t) => t - C.ship + 0.4, shop: (t) => t - C.shop + 0.3, student: (t) => t - C.stud + 0.3,
    trio: (t) => (t < C.data ? t - 17.8 : t < C.call ? 1 + (t - C.data) * 0.9 : t < C.end ? 0.5 + (t - C.call) : 3 + pp(t - C.end, 4.85)),
  };
  const GRADE = { pain: { sat: 0.96, contrast: 1.02, lift: [0, 0.004, 0.018] }, sol: { sat: 1, contrast: 1.03, lift: [0, 0, 0.006] } };
  const CL = {};
  for (const cv of $$('canvas[data-clip]')) {
    const id = cv.dataset.clip;
    if (!CL[id]) {
      const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = `../assets/clips-v3/${id}.mp4`;
      $('#vids').appendChild(v); CL[id] = { v, idx: -1, cvs: [] };
    }
    const scene = cv.closest('.scene'), g = { ...(scene.classList.contains('sol') ? GRADE.sol : GRADE.pain) };
    if (cv.dataset.rect) g.rect = cv.dataset.rect.split(',').map(Number);
    CL[id].cvs.push({ cv, scene, gl: ClipGL(cv, CL[id].v, g), drawn: -1 });
  }
  let pending = [];
  const visible = (sc) => sc.style.visibility && sc.style.visibility !== 'hidden' && +sc.style.opacity !== 0;
  function updateClips(t) {
    for (const [id, c] of Object.entries(CL)) {
      const act = c.cvs.filter((x) => visible(x.scene));
      if (!act.length || c.v.readyState === 0) continue;
      const n = Math.max(1, Math.floor(c.v.duration * 30) - 1);
      const idx = Math.max(0, Math.min(n, Math.floor(CLIP_T[id](t) * 30 + 1e-4)));
      const draw = () => { for (const x of act) if (x.drawn !== c.idx) { x.gl.draw(); x.drawn = c.idx; } };
      if (idx === c.idx) { draw(); continue; }
      c.idx = idx;
      pending.push(new Promise((res) => c.v.addEventListener('seeked', () => { draw(); res(); }, { once: true })));
      c.v.currentTime = (idx + 0.5) / 30;
    }
  }
  const settle = () => { const p = pending; pending = []; return Promise.all(p); };

  /* ---------- master timeline ---------- */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'expo.out', duration: 1 } });
  const rv = (sel, at, st = 0.09, d = 1.05) => tl.fromTo(sel, { yPercent: 165 }, { yPercent: 0, duration: d, stagger: st }, at);
  const REST = { x: 0, y: 0, scale: 1 };                          // chỉ trả về đúng thuộc tính đã đẩy lệch (giữ translate -50% của phần tử căn giữa)
  const rise = (sel, at, d = 1, from = { y: 50 }) => tl.fromTo(sel, { ...from, autoAlpha: 0 },
    { ...Object.fromEntries(Object.keys(from).map((k) => [k, REST[k]])), autoAlpha: 1, duration: d }, at);
  const span = (sc, a, b) => {                                     // camera đẩy chậm + thị sai trong cảnh
    tl.fromTo(sc, { scale: 1 }, { scale: 1.035, duration: b - a + 0.4, ease: 'none' }, a - 0.2);
    const set = $(`${sc} .set`); if (set) tl.fromTo(set, { x: 18 }, { x: -18, duration: b - a + 0.4, ease: 'none' }, a - 0.2);
  };
  const push = (from, to, c) => {                                  // chuyển cảnh trượt ngang (motion blur khi render --mblur)
    const slide = { duration: 0.6, ease: 'power3.inOut' };
    tl.to(from, { ...slide, x: -280, autoAlpha: 0 }, c - 0.3)
      .fromTo(to, { x: 280, autoAlpha: 0 }, { ...slide, x: 0, autoAlpha: 1 }, c - 0.3);
    // Giữ biên clip sát mép phải khi phần đồ họa của cảnh trượt sang trái.
    const trioRight = $(`${from} .trioRight`);
    if (trioRight) tl.to(trioRight, { ...slide, x: 280 }, c - 0.3);
  };

  // HOOK — ba cột trồi lên đúng từng câu hỏi
  tl.set('#scHook', { autoAlpha: 1 }, 0);
  [V.v01 - 0.15, V.v01 + 1.22, V.v01 + 2.55].forEach((at, i) => {
    tl.fromTo(`#col${i}`, { yPercent: 100 }, { yPercent: 0, duration: 0.9 }, at);
    tl.fromTo(`#col${i} .ln`, { y: 22, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.09 }, at + 0.18);
  });
  tl.fromTo('#scHook', { scale: 1 }, { scale: 1.03, duration: 5, ease: 'none' }, 0);

  // SHIPPER — tuyến đường chạy rồi ĐỨNG IM, mất kết nối, khách hủy
  const S2 = C.ship, FREEZE = V.v02 + 1.85, LATE = V.v02 + 2.74, CANCEL = V.v02 + 3.72, RUN = 0.56;
  push('#scHook', '#scShip', S2); span('#scShip', S2, C.shop);
  rv('#shH .ln', S2 + 0.25);
  tl.fromTo('#scShip .coDot', { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.45, ease: 'power3.out' }, V.v02)
    .fromTo('#scShip .coLine', { drawSVG: '0% 0%' }, { drawSVG: '0% 100%', duration: 0.7, ease: 'power2.inOut' }, V.v02 + 0.05);
  rise('#phone', V.v02 + 0.12, 1.1, { y: 60 });
  tl.fromTo('#route', { drawSVG: '0% 0%' }, { drawSVG: `0% ${RUN * 100}%`, duration: FREEZE - V.v02 - 0.45, ease: 'none' }, V.v02 + 0.45)
    .fromTo('#rider', { motionPath: { path: '#route', start: 0, end: 0 } }, { motionPath: { path: '#route', start: 0, end: RUN }, duration: FREEZE - V.v02 - 0.45, ease: 'none' }, V.v02 + 0.45)
    .fromTo('#progFill', { scaleX: 0 }, { scaleX: RUN, duration: FREEZE - V.v02 - 0.45, ease: 'none' }, V.v02 + 0.45)
    .to('.bars i', { opacity: 0.16, duration: 0.22, stagger: { each: 0.07, from: 'end' }, ease: 'power2.out' }, FREEZE)
    .to('#dim', { opacity: 1, duration: 0.6, ease: 'power2.out' }, FREEZE + 0.05)
    .to('#route', { stroke: '#8F9BAB', duration: 0.6, ease: 'power2.out' }, FREEZE + 0.05)
    .to('#spin', { opacity: 1, duration: 0.4, ease: 'power2.out' }, FREEZE + 0.2)
    .fromTo('#toast', { y: -80, xPercent: -50 }, { y: 0, xPercent: -50, duration: 0.8 }, FREEZE + 0.12);
  rv('#shEq .eqLead .ln', LATE - 0.04, 0, 1);
  tl.fromTo('#shEq .eqSign i', { scaleX: 0 }, { scaleX: 1, duration: 0.55, stagger: 0.07, ease: 'power3.out' }, LATE + 0.22)
    .to('#ostA', { yPercent: -70, autoAlpha: 0, duration: 0.45, ease: 'power3.in' }, CANCEL - 0.05)
    .fromTo('#ostB', { yPercent: 70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7 }, CANCEL + 0.25)
    .to('#ostDot', { backgroundColor: '#8F9BAB', duration: 0.3, ease: 'none' }, CANCEL + 0.25)
    .to('#progFill', { backgroundColor: '#C3CCD6', duration: 0.4, ease: 'none' }, CANCEL + 0.2);
  rise('#shEq .b', CANCEL, 1, { y: 22 });

  // CHỦ SHOP — gọi liên tục, tiền cước nhảy số
  const S3 = C.shop, PAIN3 = V.v03 + 2.05;
  const CALL_COUNT_START = S3 + 0.6, CALL_COUNT_DURATION = C.stud - S3 - 0.7;
  push('#scShip', '#scShop', S3); span('#scShop', S3, C.stud);
  rv('#scShop .h .ln', S3 + 0.25);
  rise('#callCard', S3 + 0.45, 1.1, { y: 60 });
  tl.fromTo('#shopEq .mask:first-child .ln', { yPercent: 165 }, { yPercent: 0, duration: 1 }, PAIN3 - 0.05)
    .fromTo('#shopEq .eqSign i', { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.07, ease: 'power3.out' }, PAIN3 + 0.2);
  rise('#shopEq .b', PAIN3 + 0.45, 1, { y: 22 });

  // HỌC SINH — lớp online đứng hình
  const S4 = C.stud, LOST = V.v04 + 1.25, MISS = V.v04 + 2.11;
  push('#scShop', '#scStud', S4); span('#scStud', S4, 17.5);
  rv('#scStud .h .ln', S4 + 0.25);
  rise('#clsCard', S4 + 0.45, 1.1, { y: 60 });
  tl.fromTo('#seekFill', { scaleX: 0.12 }, { scaleX: 0.46, duration: LOST - S4 - 0.5, ease: 'none' }, S4 + 0.5)
    .to('#board', { filter: 'blur(7px)', duration: 0.5, ease: 'power2.out' }, LOST)
    .to('#clsLost', { opacity: 1, duration: 0.4, ease: 'power2.out' }, LOST + 0.1)
    .to('#seekFill', { backgroundColor: '#C3CCD6', duration: 0.4, ease: 'none' }, LOST + 0.1)
    .fromTo('#studEq .mask:first-child .ln', { yPercent: 165 }, { yPercent: 0, duration: 1 }, LOST + 0.25)
    .fromTo('#studEq .eqSign i', { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.07, ease: 'power3.out' }, LOST + 0.5);
  rise('#studEq .b', MISS, 1, { y: 22 });

  // ĐỔI TRẠNG THÁI 18,0 — cảnh nỗi đau lùi xa, vòng xanh MobiFone mở, chớp sáng
  tl.to('#scStud', { scale: 0.93, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 17.45)
    .fromTo('#bgSol', { clipPath: 'circle(0% at 960px 560px)' }, { clipPath: 'circle(140% at 960px 560px)', duration: 0.8, ease: 'expo.inOut' }, 17.5)
    .set('#flash', { opacity: 0.5 }, C.sol).to('#flash', { opacity: 0, duration: 0.8, ease: 'power2.out' }, C.sol)
    .fromTo('#bgSol .ring', { scale: 0.6 }, { scale: 1.15, duration: TOTAL - C.sol, ease: 'power1.out' }, C.sol - 0.1);

  // SIM MF159
  const S5 = C.sol;
  tl.set('#scSol', { autoAlpha: 1 }, S5 - 0.1); span('#scSol', S5, C.data);
  rise('#solL', S5 + 0.05, 1.1, { x: -220 }); rise('#solR', S5 + 0.12, 1.1, { x: 220 });
  rise('#solLabel', V.v05 + 0.05, 0.9, { y: 30 });
  tl.fromTo('#sim', { rotationY: -75, y: 50, autoAlpha: 0, transformPerspective: 1400 }, { rotationY: 0, y: 0, autoAlpha: 1, duration: 1.3 }, V.v05 + 0.3)
    .to('#sim', { y: -12, duration: 3.5, ease: 'sine.inOut' }, V.v05 + 1.6)
    .fromTo('#solMf', { scale: 0.7, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9 }, V.v05 + 2.45);
  rv('#solRib .ln', V.v05 + 3.5, 0, 1);
  tl.fromTo('#solRib', { '--u': 0 }, { '--u': 1, duration: 0.8, ease: 'power3.out' }, V.v05 + 3.75);

  // DATA 180GB / 6GB mỗi ngày
  const S6 = C.data;
  push('#scSol', '#scData', S6); span('#scData', S6, C.call);
  rise('#dataL', S6 + 0.05, 1.1, { x: -200 });
  rise('#dataBig', S6 + 0.15, 1, { y: 40 });
  rv('#dataSub .ln', S6 + 0.55, 0, 1);
  rise('#dataDay', V.v06 + 0.45, 0.9, { scale: 0.75 });
  rv('#dataLine .ln', V.v06 + 2.25, 0, 1);

  // GỌI MIỄN PHÍ → GIÁ
  const S7 = C.call, PR = C.price;
  push('#scData', '#scCall', S7); span('#scCall', S7, C.end);
  rise('#callR', S7 + 0.05, 1.1, { x: 220 });
  rise('#feat1', V.v07 + 0.05, 1, { x: -90 }); rise('#feat2', V.v07 + 1.88, 1, { x: -90 });
  tl.to(['#feat1', '#feat2'], { x: -70, autoAlpha: 0, duration: 0.45, stagger: 0.05, ease: 'power3.in' }, PR - 0.1);
  rise('#price', PR + 0.2, 1, { y: 50 });
  rise('#priceNote', V.v07 + 4.9, 0.8, { y: 16 });

  // END
  const S8 = C.end;
  push('#scCall', '#scEnd', S8); tl.fromTo('#scEnd', { scale: 1 }, { scale: 1.02, duration: TOTAL - S8, ease: 'none' }, S8);
  tl.to('#logo', { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, S8);
  rise('#endL', S8 + 0.05, 1.2, { x: -200 }); rise('#endR', S8 + 0.1, 1.2, { x: 200 });
  rise('#endLogo', V.v08 - 0.05, 1, { y: -30 });
  rv('#endH .mask:first-child .ln', V.v08 + 0.05, 0, 1); rv('#endH .mask:last-child .ln', V.v08 + 1.3, 0, 1);
  rise('#endRow', V.v08 + 2.0, 1, { y: 40 });
  rise('#cta', V.v08 + 2.9, 0.9, { scale: 0.85 });
  rise('#url', V.v08 + 3.4, 0.9, { y: 20 });
  rise('#endNote', V.v08 + 3.9, 0.8, { y: 10 });

  { const r = $('#route'), p = r.getPointAtLength(r.getTotalLength() * RUN); gsap.set('#spin', { x: p.x + 1 - 30, y: p.y - 30 }); }

  /* ---------- chuyển động liên tục theo t ---------- */
  const halo = $('#rider .halo'), arcs = $$('.spin .arc'), rip = $$('.ripple'), speed = $('#speed'), cta = $('#cta');
  const T = { callTime: $('#callTime'), callNo: $('#callNo'), cost: $('#costVal'), gb: $('#gbVal'), price: $('#priceVal') };
  const txt = (el, v) => { if (el.__v !== v) { el.__v = v; el.textContent = v; } };
  const progressAt = (t, start, duration) => gsap.utils.clamp(0, 1, (t - start) / duration);
  const costEase = gsap.parseEase('power2.in'), numberEase = gsap.parseEase('expo.out');
  function renderAt(t) {
    tl.time(Math.min(t, TOTAL), true);
    // Số và tư thế nhân vật giữ nguyên trong các mẫu motion blur của cùng một khung 30fps.
    const frameTime = Math.round(t * 30) / 30;
    const live = Math.max(0, Math.min(1, (FREEZE - t) / 0.25)), k = 1 + 0.35 * live * (0.5 + 0.5 * Math.sin(t * 7));
    halo.setAttribute('r', (13 * k).toFixed(2)); halo.style.fillOpacity = (0.18 * live).toFixed(3);
    for (const a of arcs) a.style.transform = `rotate(${(t * 400) % 360}deg)`;
    rip.forEach((r, i) => { const q = ((t * 1.3 + i * 0.5) % 1); r.style.transform = `scale(${1 + q * 0.6})`; r.style.opacity = (1 - q).toFixed(3); });
    const callProgress = progressAt(frameTime, CALL_COUNT_START, CALL_COUNT_DURATION);
    const cost = 215400 * costEase(callProgress);
    const gb = M.text.data.month * numberEase(progressAt(frameTime, S6 + 0.2, 1.4));
    const price = M.text.price.value * numberEase(progressAt(frameTime, V.v07 + 4.2, 1));
    txt(T.callTime, mmss(378 * callProgress));
    txt(T.callNo, String(Math.max(1, Math.min(12, 1 + Math.floor((frameTime - CALL_COUNT_START) / 0.33)))));
    txt(T.cost, `${vn(Math.round(cost / 100) * 100)}đ`);
    txt(T.gb, String(Math.round(gb)));
    txt(T.price, vn(Math.round(price / 1000) * 1000));
    speed.style.backgroundPosition = `${(-t * 900) % 420}px 0`;
    if (t > V.v08 + 3.8) { const q = Math.sin((t - V.v08 - 3.8) * 3.2); cta.style.scale = (1 + 0.025 * Math.max(0, q)).toFixed(4); }
    updateClips(frameTime);
    drawGrain(t);
  }

  /* ---------- xem trước (?t=20) ---------- */
  const stage = $('#stage'), rvBar = $('#rvBar'), rvTime = $('#rvTime'), rvPlay = $('#rvPlay');
  let playing = true, cur = 0, t0 = null, base = 0;
  if (!window.__RENDER) {
    rvBar.max = TOTAL;
    rvPlay.onclick = () => { playing = !playing; rvPlay.textContent = playing ? '❚❚' : '▶'; if (playing) { t0 = null; base = cur >= TOTAL ? 0 : cur; } };
    rvBar.oninput = () => { playing = false; rvPlay.textContent = '▶'; cur = base = +rvBar.value; renderAt(cur); };
  }
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = Math.min(TOTAL, (now - t0) / 1000); renderAt(cur); }
    else {
      if (playing) { if (t0 == null) t0 = now; cur = Math.min(TOTAL, base + (now - t0) / 1000); renderAt(cur); if (cur >= TOTAL) { playing = false; rvPlay.textContent = '▶'; } }
      rvBar.value = cur; rvTime.textContent = `${cur.toFixed(2)} / ${TOTAL.toFixed(2)}`;
    }
    requestAnimationFrame(loop);
  };
  const fit = () => {
    const h = window.__RENDER ? innerHeight : innerHeight - 48, k = Math.min(innerWidth / 1920, h / 1080);
    stage.style.transform = `scale(${k})`; stage.style.left = `${(innerWidth - 1920 * k) / 2}px`;
  };
  fit(); addEventListener('resize', fit);

  /* ---------- hợp đồng với tools/render.mjs ---------- */
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = Object.entries(V).map(([id, start]) => ({ id, start })).sort((a, b) => a.start - b.start);
  const fontsReady = Promise.all(['600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Inter`, 'HẾT DATA GIỮA ĐƯỜNG? ĐỨNG HÌNH CẦN GỌI KHÁCH CƯỚC ĐỘI LÊN GIÁN ĐOẠN THẢ GA Đ 0123456789 ễ ủ ợ ạ ố'))).then(() => document.fonts.ready);
  const vidReady = Promise.all(Object.entries(CL).map(([id, c]) => (c.v.readyState >= 2 ? 0 : new Promise((r) => {
    c.v.addEventListener('loadeddata', r, { once: true });
    c.v.addEventListener('error', () => { console.error(`Thiếu clip assets/clips-v3/${id}.mp4 — chạy: node promo/mf159/tools/key-clips.mjs ${id}`); r(); }, { once: true });
  }))));
  const imgReady = Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  window.__quizReady = Promise.all([fontsReady, vidReady, imgReady]).then(() => { renderAt(0); return settle(); });
  window.__quizPlay = () => { t0 = null; requestAnimationFrame(loop); };
  window.__quizAudio = async () => null;
  window.__snapTo = async (ms) => { renderAt(ms / 1000); await settle(); renderAt(ms / 1000); await settle(); };
  if (window.__RENDER && typeof window.__stepTo === 'function') {
    const step = window.__stepTo;
    window.__stepTo = async (ms) => { await step(ms); await settle(); };
  }
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => {
    if (q != null) { playing = false; rvPlay.textContent = '▶'; cur = base = +q; renderAt(cur); }
    window.__quizPlay();
  });
})();
