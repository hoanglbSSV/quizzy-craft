/* S6 · BRAND REVEAL  04:25 – 04:50 — nền --grad-brand, vòng tròn nở từ góc phải trên, logo trắng, khẩu hiệu */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, show, kw, kwIn, kwOut, clamp, lerp, easeOut, easeIO, rnd, hash, onTick, sfx, C } = X;
  const s6 = X.scene('s6');
  const [a0] = T.beat('s6a'), [b0] = T.beat('s6b'), [c0] = T.beat('s6c'), [d0] = T.beat('s6d'), [e0] = T.beat('s6e');
  gsap.set(s6, { clipPath: 'circle(0px at 1920px 0px)' });
  tl.set(s6, { visibility: 'visible' }, 264.9).to(s6, { clipPath: 'circle(2400px at 1920px 0px)', duration: 1.0, ease: 'power3.inOut' }, 265.0);
  sfx(264.9, 'whoosh', { d: .9 });
  el('<div style="position:absolute;inset:0;background:var(--grad-brand)"></div>', s6);
  el('<div class="circ" style="left:1180px;top:-420px;width:1100px;height:1100px;background:rgba(255,255,255,.07)"></div>', s6);
  el('<div class="circ" style="left:-500px;top:780px;width:2400px;height:1200px;background:linear-gradient(120deg,rgba(34,168,158,.55),rgba(23,55,74,0));border-radius:50%"></div>', s6);
  // hạt cyan
  const cv = el('<canvas width="1920" height="1080" style="position:absolute;left:0;top:0"></canvas>', s6), cx2 = cv.getContext('2d');
  const P = Array.from({ length: 80 }, () => ({ x: rnd() * 1920, y: rnd() * 1080, r: 1 + rnd() * 2.8, s: 8 + rnd() * 24, ph: rnd() * 6.28, a: .3 + rnd() * .5 }));
  onTick((t) => {
    if (t < 265) return;
    cx2.clearRect(0, 0, 1920, 1080);
    for (const p of P) { const x = (p.x + t * p.s * .6) % 1960 - 20, y = p.y + Math.sin(t * .6 + p.ph) * 18; cx2.fillStyle = `rgba(190,255,248,${(p.a * (.55 + .45 * Math.sin(t * 1.2 + p.ph))).toFixed(3)})`; cx2.beginPath(); cx2.arc(x, y, p.r, 0, 6.283); cx2.fill(); }
  });

  /* ---- A · dòng chảy cuộn lại, 3 hạt hội tụ ---- */
  const sv = C.svg(s6);
  const flow = C.path(sv, 'M -40 540 C 300 540, 560 540, 760 540 C 960 540, 1100 470, 1080 410 C 1060 340, 940 350, 940 440 C 940 520, 1040 540, 1060 480', { stroke: '#fff', w: 6 });
  flow.style.filter = 'drop-shadow(0 0 10px rgba(180,255,248,.9))';
  C.draw(flow, 265.9, 1.8, 'power2.inOut');
  const dots = [['#fff', 160, 140], ['#45E6D3', 1760, 160], ['#B8FFF5', 960, 980]].map(([col, x, y], i) => {
    const d = el(`<div style="position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:${col};box-shadow:0 0 22px 6px ${col}"></div>`, s6); hide(d);
    tl.set(d, { autoAlpha: 1, x, y }, 267.2 + i * .1);
    tl.to(d, { x: 960, y: 440, duration: 1.3, ease: 'power3.in' }, 267.4 + i * .1);
    tl.to(d, { autoAlpha: 0, duration: .3 }, 268.8 + i * .1); return d;
  });
  tl.to(sv, { opacity: 0, duration: .5 }, 269.3);
  const ka = [kw('XLINK – không chỉ là một', s6, 'left:0;top:630px;width:1920px;text-align:center;font-size:56px;font-weight:700'), kw('phần mềm quản trị nhân sự.', s6, 'left:0;top:712px;width:1920px;text-align:center;font-size:56px;font-weight:700')];
  ka.forEach((k, i) => { kwIn(k, T.at('v37', .05 + i * .25)); kwOut(k, b0 + .2); });

  /* ---- B · Công nghệ · Quy trình · Con người nối thành vòng ---- */
  const w38 = (p, o) => T.when('v38', p, o);
  const ring = el('<div style="position:absolute;left:0;top:0;width:1920px;height:1080px"></div>', s6); hide(ring);
  tl.to(ring, { autoAlpha: 1, duration: .6 }, b0 + .1); tl.to(ring, { autoAlpha: 0, scale: .4, transformOrigin: '960px 500px', duration: .7, ease: 'power3.in' }, c0 - .5);
  const rs = C.svg(ring); const RR = 230, HX = 960, HY = 500;
  const rc = C.circle(rs, HX, HY, RR, { stroke: 'rgba(255,255,255,.55)', w: 3 }); const Ln = 2 * Math.PI * RR; rc.style.strokeDasharray = Ln; rc.style.strokeDashoffset = Ln;
  tl.to(rc, { strokeDashoffset: 0, duration: 2.4, ease: 'power1.inOut' }, b0 + .5);
  C.circle(rs, HX, HY, 46, { fill: 'rgba(255,255,255,.16)', stroke: '#fff', w: 3 });
  const IC = [
    ['Công nghệ', 'công nghệ', '<svg viewBox="0 0 64 64"><rect x="16" y="16" width="32" height="32" rx="4"/><path d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"/></svg>'],
    ['Quy trình', 'quy trình', '<svg viewBox="0 0 64 64"><rect x="8" y="10" width="16" height="12" rx="3"/><rect x="40" y="10" width="16" height="12" rx="3"/><rect x="24" y="42" width="16" height="12" rx="3"/><path d="M24 16h16M16 22v10h32V22M32 32v10"/></svg>'],
    ['Con người', 'con người', '<svg viewBox="0 0 64 64"><circle cx="32" cy="20" r="10"/><path d="M10 56c0-13 10-22 22-22s22 9 22 22"/></svg>'],
  ];
  const orb = IC.map(([n, ph, svg], i) => {
    const g = el(`<div class="orb"><div class="oi">${svg}</div><div class="ol">${n}</div></div>`, ring); hide(g);
    const t = w38(ph, -.2); tl.fromTo(g, { autoAlpha: 0, scale: .3 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'back.out(1.8)', immediateRender: false }, t); sfx(t, 'pop');
    return { g, i };
  });
  onTick((t) => {
    if (t < b0 || t > c0) return;
    const rot = (t - b0) * .32;
    orb.forEach(({ g, i }) => { const a = -Math.PI / 2 + (i / 3) * Math.PI * 2 + rot; gsap.set(g, { x: HX + Math.cos(a) * RR - 70, y: HY + Math.sin(a) * RR - 70 }); });
  });

  /* ---- C · vệt cong vẽ ra → logo ---- */
  const w39 = T.at('v39');
  const logo = el('<div class="logoBox" style="left:660px;top:250px;width:600px;height:246px"><img src="assets/logo/logo-white.png"><div class="sweep"></div></div>', s6);
  hide(logo);
  const sw = C.path(sv, 'M 640 470 C 800 250, 1100 190, 1300 260', { stroke: '#fff', w: 9 }); sv.style.opacity = 1;
  tl.set(sv, { opacity: 1 }, c0 - .2); tl.set(flow, { autoAlpha: 0 }, c0 - .3);
  C.draw(sw, c0 - .1, .7, 'power2.out'); tl.to(sw, { autoAlpha: 0, duration: .2 }, w39 + .1);
  tl.set(logo, { autoAlpha: 1 }, w39);
  tl.fromTo(logo, { scale: .88, transformOrigin: '50% 50%' }, { scale: 1, duration: 1.0, ease: 'expo.out', immediateRender: false }, w39);
  tl.fromTo(logo.firstChild, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .5, ease: 'power3.out', immediateRender: false }, w39 - .05);
  gsap.set(logo.firstChild, { clipPath: 'inset(0 100% 0 0)' });
  tl.fromTo(logo.lastChild, { backgroundPositionX: '-150%' }, { backgroundPositionX: '250%', duration: 1.3, ease: 'power2.inOut', immediateRender: false }, w39 + .3);
  tl.to('#flash', { opacity: .7, duration: .03 }, w39).to('#flash', { opacity: 0, duration: .25 }, w39 + .1);
  sfx(c0 - 1.6, 'riser', { d: 1.6 }); sfx(w39, 'hit'); sfx(w39 + .05, 'sparkle');
  for (let k = 0; k < 26; k++) {
    const p = el('<div style="position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:#CFFFF8"></div>', s6); hide(p);
    const a = (k / 26) * Math.PI * 2, r = 300 + (k % 5) * 90;
    tl.fromTo(p, { autoAlpha: 1, x: 960, y: 372, scale: 1 }, { autoAlpha: 0, x: 960 + Math.cos(a) * r, y: 372 + Math.sin(a) * r * .6, scale: .3, duration: 1.1, ease: 'power2.out', immediateRender: false }, w39 + .02);
  }
  // viền sáng thở quanh logo (giữ đến hết)
  const glow = el('<div style="position:absolute;left:380px;top:60px;width:1160px;height:620px;background:radial-gradient(ellipse at center,rgba(190,255,248,.28),rgba(190,255,248,0) 68%)"></div>', s6); hide(glow);
  tl.to(glow, { autoAlpha: 1, duration: .8 }, w39 + .2);
  onTick((t) => { if (t > w39 + .2) glow.style.opacity = (.75 + .25 * Math.sin((t - w39) * 1.8)).toFixed(3); });

  /* ---- D · khẩu hiệu ---- */
  const row = el('<div style="position:absolute;left:0;top:640px;width:1920px;text-align:center;font-size:44px;font-weight:600;letter-spacing:.04em;white-space:nowrap"></div>', s6);
  [['Kết nối công nghệ', 'kết nối công nghệ'], ['Tối ưu nhân tài', 'tối ưu nhân tài'], ['Nâng tầm năng suất.', 'nâng tầm năng suất']].forEach(([tx, ph], i) => {
    if (i) { const d = el('<span style="display:inline-block;padding:0 22px;color:var(--teal-300)">–</span>', row); appear(d, T.when('v40', ph, -.1), { x: -20 }, { duration: .4 }); }
    const s = el(`<span style="display:inline-block">${tx}</span>`, row); const t = T.when('v40', ph, -.05);
    appear(s, t, { x: 60 }, { duration: .5 }); sfx(t, 'pop');
  });
  /* ---- E · The future of HR starts here. ---- */
  const fu = el('<div style="position:absolute;left:0;top:742px;width:1920px;text-align:center;font-size:36px;font-weight:500;color:var(--teal-300);letter-spacing:.02em">The future of HR starts here.</div>', s6);
  hide(fu); tl.fromTo(fu, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'expo.out', immediateRender: false }, T.at('v41', 0));
})();
