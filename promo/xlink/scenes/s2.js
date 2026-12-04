/* S2 · THE SOLUTION  00:35 – 01:05  — T1 spark → line sweep, logo, 7 module node, 3 cụm giá trị, T2 mở sang S3 */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, show, kw, kwIn, kwOut, clamp, onTick, sfx, C } = X;
  const s2 = X.scene('s2'); show(s2, 34.9, 66.0);

  /* ui-01 "bộ não" nền (T2 sẽ nở từ thẻ này) */
  const brain = C.desk(s2, 'assets/ui/ui-01.png', 560, 150, 800, { ry: -9, rx: 4 });
  brain.t0 = 56; brain.t1 = 64.5;
  tl.fromTo(brain.wrap, { autoAlpha: 0, x: 80 }, { autoAlpha: .2, x: 0, duration: 1.4, immediateRender: false }, 56);
  tl.to(brain.wrap, { autoAlpha: .5, duration: 3.5, ease: 'power1.inOut' }, 60.5);
  tl.to(brain.wrap, { scale: 2.5, duration: 1.3, ease: 'power3.in', transformOrigin: '50% 45%' }, 64.2);
  tl.to(brain.wrap, { autoAlpha: 0, duration: .4 }, 65.3);

  const c2 = el('<div style="position:absolute;left:0;top:0;width:1920px;height:1080px"></div>', s2);
  tl.to(c2, { autoAlpha: 0, x: -220, duration: .8, ease: 'power3.inOut' }, 64.2);

  /* T1: tia sáng giãn thành vệt quét, nền đổi navy-teal */
  const line = el('<div style="position:absolute;left:0;top:596px;width:1920px;height:5px;border-radius:3px;background:linear-gradient(90deg,rgba(69,230,211,0),#7ADBD0 8%,#1FA89E 50%,#45E6D3 92%,rgba(69,230,211,0));box-shadow:0 0 24px rgba(69,230,211,.8)"></div>', c2);
  hide(line); gsap.set(line, { scaleX: 0, transformOrigin: '50% 50%' });
  tl.set(line, { autoAlpha: 1 }, 34.9);
  tl.to(line, { scaleX: 1, duration: .8, ease: 'power3.inOut' }, 35.0);
  tl.set('#bgBrand', { clipPath: 'inset(0% 50% 0% 50%)' }, 0);
  tl.to('#bgBrand', { clipPath: 'inset(0% 0% 0% 0%)', duration: .8, ease: 'power3.inOut' }, 35.0);
  tl.to('#flash', { opacity: .75, duration: .03 }, 35.35).to('#flash', { opacity: 0, duration: .2 }, 35.45);
  tl.to('#s1', { opacity: 0, duration: .5 }, 35.0);
  sfx(34.85, 'whoosh', { d: .7 }); sfx(35.35, 'hit');

  /* logo: hiện bằng mask quét + light sweep, rồi thu về góc phải trên */
  const logo = el('<div class="logoBox" style="left:660px;top:250px;width:600px;height:246px"><img src="assets/logo/logo-dark.png"><div class="sweep"></div></div>', c2);
  hide(logo); gsap.set(logo, { transformOrigin: '0 0' });
  tl.set(logo, { autoAlpha: 1 }, 36.0);
  tl.fromTo(logo.firstChild, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .9, ease: 'power3.out', immediateRender: false }, 36.0);
  gsap.set(logo.firstChild, { clipPath: 'inset(0 100% 0 0)' });
  tl.fromTo(logo.lastChild, { backgroundPositionX: '-150%' }, { backgroundPositionX: '250%', duration: 1.1, ease: 'power2.inOut', immediateRender: false }, 36.4);
  sfx(36.0, 'sparkle');
  const tN = T.at('v09');
  tl.to(logo, { x: 864, y: -154, scale: .5, duration: .9, ease: 'power3.inOut' }, tN);

  /* chữ chương + thông điệp 01 */
  C.chapter(c2, '01 — One-Stop HRTech', tN + .9);
  const km = kw('Một hệ thống', c2, 'left:96px;top:170px;font-size:104px;font-weight:800;letter-spacing:-.02em');
  kwIn(km, tN + 1.1);
  const ks = el('<div style="position:absolute;left:100px;top:312px;font-size:38px;font-weight:500;color:var(--teal-300)">Kết nối toàn bộ nghiệp vụ nhân sự.</div>', c2);
  appear(ks, tN + 1.6, { y: 20 });

  /* 7 node = 7 module */
  const NODES = [['Hồ sơ', 'hồ sơ'], ['Chấm công', 'chấm công'], ['Tiền lương', 'tiền lương'], ['Tuyển dụng', 'tuyển dụng'], ['KPI', 'KPI'], ['Đánh giá', 'đánh giá'], ['Đào tạo', 'đào tạo']];
  const nodes = NODES.map(([name, ph], i) => {
    const x = 210 + i * 250, tl_ = T.when('v10', ph, -.1);
    const n = el(`<div style="position:absolute;left:${x - 15}px;top:584px;width:30px;height:30px;border-radius:50%;background:#0A1020;border:5px solid var(--teal-300)"></div>`, c2);
    const c = C.chip(c2, name, x, 662, { css: 'height:56px;font-size:26px;transform:translateX(-50%)' });
    gsap.set(c, { xPercent: -50, x: 0 });
    hide(n);
    tl.fromTo(n, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'back.out(1.8)', immediateRender: false }, tN + 2.0 + i * .2);
    sfx(tN + 2.0 + i * .2, 'pop');
    C.chipIn(c, tl_);
    return { n, c, t: tl_ };
  });
  X.onTick((t) => {
    if (t < tN + 2 || t > 64.5) return;
    const act = nodes.reduce((a, o, i) => (t >= o.t - .05 ? i : a), -1);
    nodes.forEach((o, i) => {
      const on = i === act, past = i < act || (act === 6 && t > nodes[6].t + 1.5);
      const dimmed = act >= 0 && t < 54.8 && !on;
      o.n.style.boxShadow = `0 0 ${on ? 40 : 22}px rgba(69,230,211,${on ? 1 : .7})`;
      o.n.style.transform = `scale(${on ? 1.35 : 1})`;
      o.c.style.opacity = dimmed ? .55 : 1;
      if (t >= 54.8) { o.c.style.opacity = 1; o.n.style.transform = 'scale(1)'; }
    });
  });

  /* 3 cụm giá trị theo VO v11 */
  const row = el('<div style="position:absolute;left:0;top:782px;width:1920px;text-align:center;font-size:38px;font-weight:800;letter-spacing:.02em;white-space:nowrap"></div>', c2);
  [['Chuẩn hóa quy trình', 'chuẩn hóa quy trình'], ['Kết nối dữ liệu', 'kết nối dữ liệu'], ['Nâng cao hiệu quả quản trị', 'nâng cao hiệu quả']].forEach(([tx, ph], i) => {
    if (i) el('<span style="color:var(--teal-400);padding:0 26px">·</span>', row);
    const s = el(`<span style="display:inline-block;text-transform:uppercase">${tx}</span>`, row);
    appear(s, T.when('v11', ph, -.05), { y: 28 }, { duration: .6 }); sfx(T.when('v11', ph, -.05), 'pop');
  });
  // dòng chảy chạy ngang: xung sáng chạy trên đường
  const pulse = el('<div style="position:absolute;left:0;top:593px;width:120px;height:11px;border-radius:6px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff,rgba(255,255,255,0));filter:blur(2px)"></div>', c2);
  hide(pulse);
  X.onTick((t) => { if (t > tN + 4 && t < 64) { gsap.set(pulse, { autoAlpha: .8, x: ((t - tN) * 520) % 2100 - 150 }); } else gsap.set(pulse, { autoAlpha: 0 }); });
  sfx(64.1, 'whoosh', { d: .9 }); sfx(54.9, 'riser', { d: 3.4 });

  // nền: bgBrand → ink khi sang S3 (T2)
  const bgInk = el('<div class="layer" style="background:linear-gradient(160deg,#11172B,#0A1020);opacity:0"></div>');
  X.stage.insertBefore(bgInk, X.$('#bgBrand')); X.bgInk = bgInk;
  tl.to('#bgBrand', { opacity: 0, duration: 1 }, 64.6); tl.to(bgInk, { opacity: 1, duration: 1 }, 64.6);
})();
