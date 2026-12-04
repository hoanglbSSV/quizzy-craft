/* S5 · THE IMPACT  03:55 – 04:25 — nền sáng; T5 circle reveal từ góc phải trên */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, show, kw, kwIn, kwOut, clamp, lerp, easeOut, easeIO, rnd, onTick, sfx, C } = X;
  const s5 = X.scene('s5', true);
  const [a0] = T.beat('s5a'), [b0] = T.beat('s5b'), [c0, c1] = T.beat('s5c');
  gsap.set(s5, { clipPath: 'circle(0px at 1920px 0px)' });
  tl.set(s5, { visibility: 'visible' }, 234.9).to(s5, { clipPath: 'circle(2400px at 1920px 0px)', duration: 1.0, ease: 'power3.inOut' }, 235.0);
  tl.set(s5, { visibility: 'hidden' }, 266.0);
  sfx(234.9, 'whoosh', { d: .9 });
  // nền sáng "thở": ẩn grain/vignette
  tl.to('#grain', { opacity: 0, duration: .8 }, 235).to('#vignette', { opacity: 0, duration: .8 }, 235);
  tl.to('#vignette', { opacity: .15, duration: .8 }, 265.2);

  C.chapter(s5, '03 — People Performance', 236.0, 264.2);
  const sub = el('<div style="position:absolute;left:96px;top:140px;width:1500px;font-size:34px;font-weight:500;line-height:1.35;color:var(--gray-600)">Từ quản trị nghiệp vụ đến nâng cao hiệu suất nguồn lực.</div>', s5);
  appear(sub, 236.4, { y: 16 }); vanish(sub, b0 + .2);

  /* ---- A · gọi lại S1: mảnh rời rạc → lưới gọn gàng ---- */
  const w34 = (p, o) => T.when('v34', p, o);
  const N = 12, COLS = 6, CW = 200, CH = 112, GX = 24, X0 = 960 - (COLS * CW + (COLS - 1) * GX) / 2, Y0 = 400;
  const tAlign = w34('sang quản trị', -.5);
  const pieces = Array.from({ length: N }, (_, i) => {
    const e = el(`<div class="piece"><div class="pb2"></div><p></p><p style="width:60%"></p></div>`, s5);
    const sx = 220 + rnd() * 1480, sy = 300 + rnd() * 400, rot = (rnd() - .5) * 40;
    const gx = X0 + (i % COLS) * (CW + GX), gy = Y0 + Math.floor(i / COLS) * (CH + GX);
    gsap.set(e, { x: sx, y: sy, rotation: rot, autoAlpha: 0 });
    tl.to(e, { autoAlpha: 1, duration: .4 }, 235.9 + i * .05);
    tl.to(e, { x: gx, y: gy, rotation: 0, duration: .8, ease: 'expo.out', onStart: () => e.classList.add('ok') }, tAlign + i * .05);
    tl.to(e, { autoAlpha: 0, scale: .9, duration: .5, ease: 'power2.in' }, b0 + .1);
    return e;
  });
  // chuyển màu cho ô khi đã xếp (không phụ thuộc onStart): thuần theo thời gian
  onTick((t) => pieces.forEach((e, i) => e.classList.toggle('ok', t >= tAlign + i * .05 + .1)));
  const kA1 = kw('Rời rạc', s5, 'left:0;top:236px;width:1920px;text-align:center;font-size:64px;font-weight:700;color:var(--gray-400)');
  const kA2 = kw('Có hệ thống', s5, 'left:0;top:222px;width:1920px;text-align:center;font-size:88px;font-weight:800;color:var(--ink-900);letter-spacing:-.02em');
  kwIn(kA1, 236.4); kwOut(kA1, tAlign + .2); kwIn(kA2, tAlign + .5); kwOut(kA2, b0 + .1);
  sfx(tAlign, 'whoosh', { d: .7 });

  /* ---- B · 4 khối giá trị ---- */
  const w35 = (p, o) => T.when('v35', p, o);
  const ICON = [
    '<svg viewBox="0 0 64 64"><path d="M10 14h44v10H10zM10 28h44v10H10zM10 42h30v10H10z"/><path d="M46 46l5 5 9-10"/></svg>',
    '<svg viewBox="0 0 64 64"><circle cx="14" cy="32" r="7"/><circle cx="50" cy="14" r="7"/><circle cx="50" cy="50" r="7"/><path d="M20 29l24-12M20 35l24 12"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M32 8l20 8v14c0 12-8 21-20 26C20 51 12 42 12 30V16z"/><path d="M23 31l7 7 12-14"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M8 54h48M12 44l12-12 10 8 18-22"/><path d="M42 18h10v10"/></svg>',
  ];
  const TT = [['Chuẩn hóa', 'quy trình', 'chuẩn hóa quy trình'], ['Kết nối', 'dữ liệu', 'kết nối dữ liệu'], ['Minh bạch', 'trách nhiệm', 'minh bạch trách nhiệm'], ['Quyết định', 'dựa trên dữ liệu', 'quyết định dựa trên dữ liệu']];
  const BW = 396, BX = (i) => 96 + i * (BW + 48), tB = TT.map((x) => w35(x[2], -.15));
  const blks = TT.map((tx, i) => {
    const b = el(`<div class="blk" style="left:${BX(i)}px"><div class="num">0${i + 1}</div>${ICON[i]}<h3>${tx[0]}<br>${tx[1]}</h3></div>`, s5);
    appear(b, tB[i], { y: 60 }, { duration: .7 }); sfx(tB[i], 'pop'); return b;
  });
  // khối thứ 4 chiếm giữa màn hình, mở ra biểu đồ tăng trưởng
  const tBig = tB[3] + .1;
  [0, 1, 2].forEach((i) => tl.to(blks[i], { autoAlpha: 0, y: -30, duration: .5, ease: 'power3.in' }, tBig));
  tl.to(blks[3], { left: 460, top: 250, width: 1000, height: 560, duration: .9, ease: 'power3.inOut' }, tBig);
  tl.to(blks[3].querySelector('h3'), { fontSize: '56px', duration: .9, ease: 'power3.inOut' }, tBig);
  tl.to(blks[3].querySelector('svg'), { autoAlpha: 0, duration: .3 }, tBig);
  const gsv = C.svg(blks[3], 1000, 560);
  const gp = C.path(gsv, 'M 60 480 C 200 470, 280 430, 380 380 S 600 300, 700 230 S 860 120, 930 90', { stroke: '#0D8C82', w: 8 });
  C.draw(gp, tBig + .9, 1.6, 'power2.out');
  const gar = C.path(gsv, 'M 900 80 L 940 86 L 930 126', { stroke: '#0D8C82', w: 8 }); C.draw(gar, tBig + 2.4, .4);
  tl.to(blks[3], { autoAlpha: 0, scale: .94, duration: .6, ease: 'power3.in' }, c0 + .0);
  sfx(tBig + .9, 'riser', { d: 1.6 });

  /* ---- C · "đang có" → "có thể trở thành" ---- */
  const w36 = (p, o) => T.when('v36', p, o);
  const cs = C.svg(s5);
  const cx = 960, cy = 640;
  const core = C.circle(cs, cx, cy, 44, { fill: '#17374A' });
  const tNow = w36('đang có', -.2), tBec = w36('có thể trở thành', -.3);
  gsap.set(core, { opacity: 0, transformOrigin: `${cx}px ${cy}px` });
  tl.fromTo(core, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .6, ease: 'back.out(1.6)', immediateRender: false, transformOrigin: `${cx}px ${cy}px` }, c0 + .4);
  [90, 150, 215].forEach((r, i) => {
    const ci = C.circle(cs, cx, cy, r, { stroke: '#1FA89E', w: 4 }); gsap.set(ci, { opacity: 0, transformOrigin: `${cx}px ${cy}px` });
    tl.fromTo(ci, { opacity: 0, scale: .3 }, { opacity: .8 - i * .2, scale: 1, duration: .9, ease: 'expo.out', immediateRender: false, transformOrigin: `${cx}px ${cy}px` }, tNow + .4 + i * .25);
  });
  const stair = C.path(cs, `M 360 860 L 360 790 L 560 790 L 560 710 L 760 710 L 760 630 L 960 630 L 960 550 L 1160 550 L 1160 470 L 1360 470 L 1360 410 L 1560 410`, { stroke: '#0D8C82', w: 7 });
  C.draw(stair, tBec - .2, 1.6, 'power2.inOut');
  const kNow = kw('đang có', s5, 'left:0;top:150px;width:1920px;text-align:center;font-size:56px;font-weight:700;color:var(--ink-900)');
  const kBec = kw('có thể trở thành', s5, 'left:0;top:226px;width:1920px;text-align:center;font-size:104px;font-weight:800;color:var(--teal-600);letter-spacing:-.02em');
  kwIn(kNow, tNow); kwIn(kBec, tBec);
  tl.fromTo(kBec.sp, { scale: .7, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.2, ease: 'expo.out', immediateRender: false }, tBec);
  // dòng chảy vươn ra góc phải trên
  const out = C.path(cs, 'M 1560 410 C 1700 360, 1800 200, 1980 -60', { stroke: '#45E6D3', w: 7 }); C.draw(out, tBec + 1.3, 1.1, 'power2.in');
  tl.to([core], { autoAlpha: 0, duration: .5 }, 264.2);
})();
