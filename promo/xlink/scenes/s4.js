/* S4 · SMART & CONNECTED  03:15 – 03:55 — hub XLINK, 3 vai trò (HR · Quản lý · Nhân viên), dòng chảy hợp nhất */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, show, kw, kwIn, kwOut, clamp, lerp, easeOut, onTick, sfx, C, pos } = X;
  const s4 = X.scene('s4'); show(s4, 193.4, 235.6);
  const [a0] = T.beat('s4a'), [b0] = T.beat('s4b'), [c0] = T.beat('s4c'), [d0] = T.beat('s4d'), [e0, e1] = T.beat('s4e');
  C.chapter(s4, '02 — Smart & Connected', 196.0, 234.2);
  const w27 = (p, o) => T.when('v27', p, o);

  /* ---- "thế giới" (camera): hub + 3 vai trò + đường nối ---- */
  const world = el('<div style="position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0"></div>', s4);
  gsap.set(world, { scale: 1.6, x: -500, y: -250, autoAlpha: 0, transformOrigin: '0 0' });
  tl.to(world, { scale: 1, x: 0, y: 0, autoAlpha: 1, duration: 1.3, ease: 'power3.out' }, 194.4);   // T4: node cuối thành hub
  const HUB = { x: 960, y: 300 }, ND = [{ x: 420, n: 'HR' }, { x: 960, n: 'Nhà quản lý' }, { x: 1500, n: 'Nhân viên' }], NY = 660;
  const sv = C.svg(world);
  const lines = ND.map((n) => {
    const p = C.path(sv, `M ${HUB.x} ${HUB.y + 90} C ${HUB.x} ${HUB.y + 220}, ${n.x} ${NY - 230}, ${n.x} ${NY - 66}`, { stroke: '#45E6D3', w: 5 });
    C.draw(p, a0 + 1.5 + ND.indexOf(n) * .15, .9); p.style.filter = 'drop-shadow(0 0 8px rgba(69,230,211,.7))'; return p;
  });
  const hub = el(`<div class="hub" style="left:${HUB.x - 100}px;top:${HUB.y - 100}px"><img src="assets/logo/logo-white.png"></div>`, world);
  const ICON = [
    '<svg viewBox="0 0 64 64"><circle cx="32" cy="22" r="10"/><path d="M12 54c0-12 9-20 20-20s20 8 20 20"/><path d="M46 14l4 4 7-8"/></svg>',
    '<svg viewBox="0 0 64 64"><path d="M10 50h44M16 40l10-12 8 6 14-18"/><circle cx="48" cy="16" r="5"/></svg>',
    '<svg viewBox="0 0 64 64"><rect x="18" y="6" width="28" height="52" rx="6"/><path d="M28 12h8M32 50h.1"/><path d="M24 26l6 6 10-12"/></svg>',
  ];
  const nodes = ND.map((n, i) => {
    const e = el(`<div class="role" style="left:${n.x - 70}px;top:${NY - 70}px">${ICON[i]}</div>`, world);
    const l = el(`<div class="rlab" style="left:${n.x - 160}px;top:${NY + 84}px">${n.n}</div>`, world);
    hide(e, l); tl.fromTo(e, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(1.8)', immediateRender: false }, a0 + 2.1 + i * .2);
    appear(l, a0 + 2.2 + i * .2, { y: 14 }); sfx(a0 + 2.1 + i * .2, 'pop'); return { e, l, x: n.x };
  });
  gsap.set(hub, { autoAlpha: 0 }); tl.fromTo(hub, { autoAlpha: 0, scale: .4 }, { autoAlpha: 1, scale: 1, duration: .8, ease: 'back.out(1.4)', immediateRender: false }, 194.9);
  // xung dữ liệu chạy dọc đường nối
  const pulses = lines.map((p) => [0, 1, 2].map((k) => { const c = C.circle(sv, 0, 0, 7, { fill: '#fff' }); c.style.filter = 'drop-shadow(0 0 8px #45E6D3)'; c.setAttribute('opacity', 0); return { c, p, k }; })).flat();
  // thông điệp 02
  const km = kw('Một nền tảng', s4, 'left:96px;top:176px;font-size:80px;font-weight:800;letter-spacing:-.02em');
  kwIn(km, w27('không chỉ', .2)); kwOut(km, b0 - .3);
  const ks = el('<div style="position:absolute;left:100px;top:290px;width:640px;font-size:34px;font-weight:500;line-height:1.35;color:var(--teal-300)">Kết nối HR, nhà quản lý và nhân viên.</div>', s4);
  appear(ks, w27('kết nối mọi', -.2), { y: 18 }); vanish(ks, b0 - .3);

  /* ---- camera: thu nhỏ sang trái khi xem từng vai trò; về lại toàn cảnh ở S4e ---- */
  const SM = { scale: .55, x: -120, y: 170 };
  tl.to(world, { ...SM, duration: .9, ease: 'power3.inOut' }, b0 - .2);
  tl.to(world, { scale: 1, x: 0, y: 0, duration: 1.0, ease: 'power3.inOut' }, e0 - .1);
  const setFocus = (k) => nodes.forEach((n, i) => { n.e.style.opacity = k < 0 || i === k ? 1 : .35; n.l.style.opacity = k < 0 || i === k ? 1 : .35; });
  const lineEls = lines; const lastOf = [b0, c0, d0, e0];
  X.onTick((t) => {
    if (t < b0 - .2) return;
    const k = t < e0 - .1 ? (t < c0 ? 0 : t < d0 ? 1 : 2) : -1;
    nodes.forEach((n, i) => { const on = k < 0 || i === k; gsap.set(n.e, { opacity: on ? 1 : .3 }); gsap.set(n.l, { opacity: on ? 1 : .3 }); });
    lineEls.forEach((p, i) => { p.style.opacity = k < 0 || i === k ? 1 : .25; });
  });
  X.onTick((t) => {
    if (t < a0 + 2.6 || t > e0 + 1) { pulses.forEach((o) => o.c.setAttribute('opacity', 0)); return; }
    const speed = t > e0 ? .55 : .22;
    pulses.forEach((o) => {
      const f = (((t - a0) * speed + o.k / 3) % 1), L = o.p._len, pt = o.p.getPointAtLength(f * L);
      o.c.setAttribute('cx', pt.x); o.c.setAttribute('cy', pt.y); o.c.setAttribute('opacity', (Math.sin(f * Math.PI) * .95).toFixed(2));
    });
  });

  /* ---- B · HR: ui-04 + spotlight "Nhóm quyền & phạm vi" ---- */
  const chipSlot = (txt, t, out, navy) => { const c = C.chip(s4, txt, 96, 790, { navy }); C.chipIn(c, t, { out }); return c; };
  {
    const d = C.desk(s4, 'assets/ui/ui-04.png', 920, 130, 880, { ry: -6, rx: 2 });
    d.t0 = b0; d.t1 = c0;
    tl.fromTo(d.wrap, { autoAlpha: 0, x: 200 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, b0 + .3);
    tl.to(d.wrap, { autoAlpha: 0, x: -60, duration: .5, ease: 'power3.in' }, c0 - .1);
    d.spotTo(T.when('v28', 'kiểm soát', -.4), 46, 27, 18, 72, .7);
    chipSlot('HR · Quản lý & kiểm soát nghiệp vụ tập trung', b0 + 1.0, c0 - .1);
  }
  /* ---- C · Quản lý: duyệt đơn + KPI nhóm + báo cáo công việc ---- */
  {
    const w29 = (p, o) => T.when('v29', p, o);
    const L = el('<div class="glass approve" style="left:930px;top:150px;width:520px;height:410px"></div>', s4); hide(L);
    L.innerHTML = `<div class="sh-h">DUYỆT ĐƠN</div><div class="lv-t">Đơn nghỉ phép năm</div><div class="lv-s">Nguyễn Thị Lan · 20–21/11/2026</div><div class="lv-st"><em id="ap-st">Chờ duyệt</em></div>
      <div class="lv-btn"><u id="ap-ok">Duyệt</u><u class="no">Từ chối</u></div>`;
    const K = el('<div class="glass approve" style="left:1480px;top:150px;width:340px;height:410px"></div>', s4); hide(K);
    K.innerHTML = '<div class="sh-h">KPI NHÓM</div><div id="kr" style="position:absolute;left:50px;top:80px"></div><div id="kp" style="position:absolute;left:0;top:300px;width:340px;text-align:center;font-size:54px;font-weight:800">0%</div><div style="position:absolute;left:0;top:362px;width:340px;text-align:center;font-size:22px;color:rgba(255,255,255,.6)">Tiến độ mục tiêu</div>';
    const rg = (() => { const sv = C.svg(K.querySelector('#kr'), 240, 240); C.circle(sv, 120, 120, 96, { stroke: 'rgba(255,255,255,.14)', w: 20 }); const c = C.circle(sv, 120, 120, 96, { stroke: '#45E6D3', w: 20 }); const Ln = 2 * Math.PI * 96; c.setAttribute('stroke-linecap', 'round'); c.style.strokeDasharray = Ln; c.style.strokeDashoffset = Ln; c.setAttribute('transform', 'rotate(-90 120 120)'); return { c, Ln }; })();
    const d14 = C.desk(s4, 'assets/ui/ui-14.png', 930, 590, 400, { ry: -4, rx: 1 }); d14.t0 = c0; d14.t1 = d0;
    [L, K].forEach((e, i) => tl.fromTo(e, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', immediateRender: false }, c0 + .3 + i * .15));
    tl.fromTo(d14.wrap, { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', immediateRender: false }, c0 + .6);
    tl.to([L, K, d14.wrap], { autoAlpha: 0, x: -60, duration: .5, ease: 'power3.in' }, d0 - .1);
    const okp = pos(L.querySelector('#ap-ok'), s4), tOk = w29('phê duyệt', .3);
    const cur = C.cursor(s4, 1250, 560); cur.show(tOk - 1.2); cur.go(tOk - 1.2, okp.cx, okp.cy, 1.0); cur.click(tOk, okp.cx, okp.cy); cur.hide(tOk + .7);
    tl.to(rg.c, { strokeDashoffset: rg.Ln * .18, duration: 1.6, ease: 'power2.out' }, w29('đánh giá', -.2));
    X.onTick((t) => {
      const d = t >= tOk, st = L.querySelector('#ap-st'); st.textContent = d ? 'Đã duyệt' : 'Chờ duyệt'; st.className = d ? 'ok' : '';
      L.querySelector('#ap-ok').style.opacity = d ? .5 : 1;
      if (t > c0) K.querySelector('#kp').textContent = Math.round(82 * easeOut((t - w29('đánh giá', -.2)) / 1.6)) + '%';
    });
    chipSlot('Theo dõi · Phê duyệt · Đánh giá hiệu suất', c0 + 1.0, d0 - .1, true);
  }
  /* ---- D · Nhân viên: quạt điện thoại, lần lượt sáng theo VO ---- */
  {
    const w30 = (p, o) => T.when('v30', p, o);
    const SRC = ['ui-18a', 'ui-18c', 'ui-18b', 'ui-19a'], PW = 262, PX = [930, 1130, 1330, 1530], ROT = [-9, -3, 3, 9], PYy = [190, 150, 150, 190];
    const ph = SRC.map((s, i) => { const p = C.phone(s4, `assets/ui/${s}.png`, PX[i], PYy[i], PW); gsap.set(p, { rotation: ROT[i] }); tl.fromTo(p, { autoAlpha: 0, y: 120, rotation: ROT[i] * 2 }, { autoAlpha: 1, y: 0, rotation: ROT[i], duration: .8, ease: 'expo.out', immediateRender: false }, d0 + .3 + i * .12); tl.to(p, { autoAlpha: 0, y: -40, duration: .5, ease: 'power3.in' }, e0 - .15); return p; });
    const ACT = [['Chấm công', 0, 'chấm công'], ['Đăng ký nghỉ phép', 1, 'đăng ký nghỉ phép'], ['Theo dõi lịch làm', 2, 'theo dõi lịch làm'], ['Xác nhận bảng công', 2, 'xác nhận bảng công'], ['Xem phiếu lương', 3, 'xem phiếu lương'], ['Cập nhật thông tin cá nhân', 0, 'cập nhật thông tin']];
    const tA = ACT.map((x) => w30(x[2], -.1));
    ACT.forEach(([n, k], i) => { const c = C.chip(s4, n, 96, 790, { css: 'font-size:30px' }); C.chipIn(c, tA[i], { out: i < ACT.length - 1 ? tA[i + 1] : e0 - .15 }); });
    X.onTick((t) => {
      if (t < d0 || t > e0) return;
      const act = tA.reduce((r, tt, i) => (t >= tt ? i : r), -1), k = act >= 0 ? ACT[act][1] : -1;
      ph.forEach((p, i) => { const on = i === k; gsap.set(p, { scale: on ? 1.13 : .94, filter: on ? 'brightness(1)' : 'brightness(.62)', zIndex: on ? 5 : 1, y: on ? -26 : 0 }); });
    });
    const ap = C.chip(s4, 'Dùng ngay trên điện thoại, không cần tải từ App Store hay CH Play', 930, 800, { navy: true, css: 'font-size:24px;height:54px' });
    C.chipIn(ap, w30('ngay trên điện thoại', .2), { out: e0 - .15 });
  }
  /* ---- E · các đường hợp nhất thành một dòng chảy ---- */
  {
    const w = (id, p, o) => T.when(id, p, o);
    tl.to(world, { autoAlpha: 0, duration: .6 }, e0 + .5);
    const fl = el('<div style="position:absolute;left:0;top:536px;width:1920px;height:6px;border-radius:3px;background:linear-gradient(90deg,rgba(69,230,211,0),#7ADBD0 8%,#1FA89E 50%,#45E6D3 92%,rgba(69,230,211,0));box-shadow:0 0 28px rgba(69,230,211,.9)"></div>', s4);
    hide(fl); gsap.set(fl, { scaleX: 0, transformOrigin: '50% 50%' });
    tl.set(fl, { autoAlpha: 1 }, e0 + .4); tl.to(fl, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, e0 + .4); sfx(e0 + .4, 'whoosh', { d: .9 });
    const pulse2 = el('<div style="position:absolute;left:0;top:531px;width:220px;height:16px;border-radius:8px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff,rgba(255,255,255,0));filter:blur(2px)"></div>', s4);
    X.onTick((t) => { if (t > e0 + 1.2 && t < e1) { const sp = 900 + (t - e0) * 160; gsap.set(pulse2, { autoAlpha: .9, x: (((t - e0) * sp) % 2300) - 250 }); } else gsap.set(pulse2, { autoAlpha: 0 }); });
    const k1 = kw('Một hệ thống.', s4, 'left:0;top:200px;width:1920px;text-align:center;font-size:104px;font-weight:800;letter-spacing:-.02em');
    const k2 = kw('Nhiều vai trò.', s4, 'left:0;top:340px;width:1920px;text-align:center;font-size:104px;font-weight:800;letter-spacing:-.02em;color:var(--teal-300)');
    const k3 = kw('Một dòng chảy dữ liệu xuyên suốt.', s4, 'left:0;top:660px;width:1920px;text-align:center;font-size:76px;font-weight:800;letter-spacing:-.02em');
    [k1, k2, k3].forEach((k, i) => { kwIn(k, T.at('v3' + (i + 1), -.05)); kwOut(k, 234.4); });
    sfx(T.at('v33'), 'riser', { d: 1.6 });
  }
})();
