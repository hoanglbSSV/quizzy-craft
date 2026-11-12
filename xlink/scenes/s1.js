/* S1 · THE CHALLENGE  00:00 – 00:35  — lạnh, rối, ngột ngạt */
(() => {
  const X = window.XL, { T, tl, el, hide, show, kw, kwIn, kwOut, rnd, hash, clamp, lerp, easeOut, sfx, onTick } = X;
  const s1 = X.scene('s1'); show(s1, 0, 35.4);
  const NSVG = 'http://www.w3.org/2000/svg';

  /* lưới nhân sự: 1 chấm → hàng chục chấm */
  const COLS = 14, ROWS = 6, dots = [], lines = [];
  const svg = document.createElementNS(NSVG, 'svg');
  svg.setAttribute('width', 1920); svg.setAttribute('height', 1080); svg.style.cssText = 'position:absolute;left:0;top:0'; s1.appendChild(svg);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = 170 + c * (1580 / (COLS - 1)) + (rnd() - .5) * 60, y = 120 + r * 100 + (rnd() - .5) * 40;
    const d = el('<div class="dot"></div>', s1); gsap.set(d, { x, y, autoAlpha: 0 });
    dots.push({ d, x, y, dx: (hash(r * 20 + c, 9) - .5) * 70, dy: (hash(r * 20 + c, 10) - .5) * 40, dist: Math.hypot(x - 960, y - 360), i: r * COLS + c });
  }
  const mid = dots[Math.floor(dots.length / 2) - 4]; mid.d.classList.add('t');
  for (let i = 0; i < dots.length; i++) {
    [i + 1, i + COLS, i + COLS + 1, Math.floor(rnd() * dots.length)].forEach((j, k) => {
      if (j >= dots.length || (i % COLS === COLS - 1 && k === 0) || rnd() < .25) return;
      const ln = document.createElementNS(NSVG, 'line');
      ln.setAttribute('stroke', '#9AA3B2'); ln.setAttribute('stroke-width', 1.6); ln.setAttribute('opacity', 0); svg.appendChild(ln);
      lines.push({ ln, a: dots[i], b: dots[j], i, broken: rnd() < .45, ord: rnd() });
    });
  }
  const tVO = T.at('v02');
  dots.forEach((o) => {
    const t0 = .8 + (o.dist / 1100) * 5.0;
    tl.fromTo(o.d, { autoAlpha: 0, scale: .2 }, { autoAlpha: 1, scale: 1, duration: .4, ease: 'expo.out', immediateRender: false }, o === mid ? .3 : t0);
    tl.to(o.d, { autoAlpha: .22, duration: .6 }, T.at('v05') - .2);
    tl.to(o.d, { autoAlpha: 0, duration: .8 }, 30.0);
  });
  // nhịp tim: chậm → nhanh
  { let t = .6, iv = 1.3; while (t < 18.6) { sfx(t, 'beat'); t += iv; iv = Math.max(.5, iv * .93); } }

  /* thẻ giấy tờ giả lập (lệch kênh màu, bão hoà thấp) */
  const xl = (n) => Array.from({ length: n }, (_, i) => `<span>${i % 5 === 0 ? '' : Math.round(hash(i, 3) * 90)}</span>`).join('');
  const cardDefs = [
    { html: `<div class="card1" style="width:300px"><div class="h">Bảng_chấm_công.xlsx</div><div class="xl">${xl(25)}</div></div>`, x0: 800, y0: 230, x1: 250, y1: 170 },
    { html: '<div class="card1" style="width:230px"><div class="h">Hợp đồng</div><div class="paper"><p></p><p style="width:80%"></p><p></p><p style="width:55%"></p><p></p></div></div>', x0: 900, y0: 270, x1: 1080, y1: 120 },
    { html: '<div class="card1 bubble" style="width:300px">Anh ơi, bảng công tháng này sao khác ạ?</div>', x0: 1000, y0: 300, x1: 1450, y1: 270 },
    { html: '<div class="card1" style="width:240px"><div class="h">Ghi chú</div><div class="paper"><p></p><p style="width:70%"></p><p style="width:90%"></p></div></div>', x0: 880, y0: 320, x1: 500, y1: 450 },
    { html: `<div class="card1" style="width:270px"><div class="h">Lịch ca</div><div class="xl">${xl(15).replace(/<span>\d*<\/span>/g, '<span></span>')}</div></div>`, x0: 960, y0: 300, x1: 1280, y1: 500 },
  ].map((c, i) => ({ ...c, i, e: el(c.html, s1) }));
  const t3 = T.at('v03'), t4 = T.at('v04'), t5 = T.at('v05'), t6 = T.at('v06'), t7 = T.at('v07');
  cardDefs.forEach((c, i) => {
    hide(c.e);
    tl.to(c.e, { autoAlpha: 1, duration: .35 }, t3 - 1.2 + i * .12);
    tl.to(c.e, { autoAlpha: 0, duration: .4 }, t5 - .3);
  });
  sfx(t3 - 1.2, 'paper'); sfx(t3, 'glitch'); sfx(t4, 'glitch'); sfx(t5, 'glitch');
  const warns = [[520, 130], [1190, 100], [1580, 380]].map(([x, y], i) => {
    const w = el('<div class="warn">!</div>', s1); gsap.set(w, { x, y }); hide(w);
    tl.to(w, { autoAlpha: 1, duration: .2 }, t3 + .8 + i * .25); tl.to(w, { autoAlpha: 0, duration: .4 }, t5 - .3); return w;
  });

  /* người quản lý bị vây quanh bởi thẻ dữ liệu + thác số */
  const mg = el('<svg viewBox="0 0 120 130" style="position:absolute;left:900px;top:300px;width:120px;height:130px"><circle cx="60" cy="34" r="26" fill="#8d97a8"/><path d="M8 126c0-34 22-52 52-52s52 18 52 52z" fill="#8d97a8"/></svg>', s1);
  hide(mg); tl.to(mg, { autoAlpha: 1, duration: .6 }, t5 + .2); tl.to(mg, { autoAlpha: 0, duration: .8 }, 30.0);
  const LAB = ['Excel', 'Email', 'Báo cáo', 'Zalo', 'Phiếu giấy', 'Bảng công', 'Hợp đồng', 'Nhắc việc', 'File Word', 'Duyệt tay', 'Tổng hợp', 'Số liệu'];
  const swarm = LAB.map((lb, i) => {
    const a = (i / LAB.length) * Math.PI * 2 + .3, rx = 330 + (i % 3) * 70, ry = 150 + (i % 2) * 70;
    const e = el(`<div class="card1" style="width:170px;border-radius:8px"><div class="h" style="height:28px;font-size:15px;padding:5px 10px">${lb}</div><div class="paper" style="padding:8px 10px"><p style="height:7px;margin:7px 0"></p><p style="height:7px;margin:7px 0;width:65%"></p></div></div>`, s1);
    hide(e);
    return { e, a, ex: 960 + Math.cos(a) * rx - 85, ey: 365 + Math.sin(a) * ry - 30, sx: 960 + Math.cos(a) * 1300, sy: 365 + Math.sin(a) * 900, d: i * .12 };
  });
  swarm.forEach((c) => { tl.to(c.e, { autoAlpha: 1, duration: .2 }, t5 + .1 + c.d); tl.to(c.e, { autoAlpha: 0, duration: .8 }, 30.0); });
  const falls = [150, 330, 1530, 1710].map((x, i) => {
    const f = el(`<div class="fall" style="left:${x}px"><div>${Array.from({ length: 40 }, (_, k) => Math.round(hash(i * 50 + k, 7) * 9999)).join('<br>')}</div></div>`, s1);
    hide(f); tl.to(f, { autoAlpha: .45, duration: 1 }, t5 + .3); tl.to(f, { autoAlpha: 0, duration: .8 }, 30.0); return f;
  });

  /* chữ khoá */
  const KS = 'left:96px;top:760px;font-size:120px;font-weight:800;letter-spacing:-.02em';
  const k1 = kw('Dữ liệu phân tán.', s1, KS), k2 = kw('Quy trình thiếu kết nối.', s1, KS), k3 = kw('Vận hành thủ công.', s1, KS);
  kwIn(k1, t3); kwOut(k1, t4 - .3); kwIn(k2, t4); kwOut(k2, t5 - .3); kwIn(k3, t5); kwOut(k3, t6 - .2);
  const mid7 = el('<div style="position:absolute;left:0;top:455px;width:1920px;text-align:center;font-size:64px;font-weight:600;letter-spacing:.01em">Đã đến lúc doanh nghiệp cần một cách tiếp cận mới.</div>', s1);
  hide(mid7); tl.fromTo(mid7, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power2.out', immediateRender: false }, t7 + .2); tl.to(mid7, { autoAlpha: 0, duration: .8 }, 34.0);
  const spark = el('<div style="position:absolute;left:954px;top:592px;width:12px;height:12px;border-radius:50%;background:var(--cyan-glow);box-shadow:0 0 30px 8px rgba(69,230,211,.7)"></div>', s1);
  hide(spark); tl.fromTo(spark, { autoAlpha: 0, scale: .1 }, { autoAlpha: 1, scale: 1.3, duration: 2.6, ease: 'power2.in', immediateRender: false }, 32.0);
  sfx(t7 + .3, 'riser', { d: 4.1 });

  /* grain + vignette mạnh ở S1 */
  tl.to('#grain', { opacity: .20, duration: .01 }, 0).to('#grain', { opacity: .05, duration: .4 }, 35.4);
  tl.to('#vignette', { opacity: .75, duration: .01 }, 0).to('#vignette', { opacity: .25, duration: .6 }, 35.4);

  onTick((t) => {
    if (t > 35.5) return;
    const jf = Math.floor(t * 12);
    const on = clamp((t - tVO) / 5.5), br = clamp((t - t4) / .9) , dim = t > t5 ? .35 : 1, off = 1 - clamp((t - 30) / .9);
    for (const l of lines) {
      const jx = (hash(l.i, jf) - .5) * 4, jy = (hash(l.i + 7, jf) - .5) * 4;
      const k = l.broken ? 1 - .62 * br : 1;
      const ax = l.a.x + l.a.dx * br * .6 + jx, ay = l.a.y + l.a.dy * br * .6 + jy, bx = l.b.x + l.b.dx * br * .6, by = l.b.y + l.b.dy * br * .6;
      l.ln.setAttribute('x1', ax); l.ln.setAttribute('y1', ay);
      l.ln.setAttribute('x2', ax + (bx - ax) * k); l.ln.setAttribute('y2', ay + (by - ay) * k);
      l.ln.setAttribute('opacity', (clamp(on * 1.6 - l.ord * .6) * off * dim * (l.broken && br > 0 ? .45 : .35)).toFixed(3));
    }
    if (t >= t4 - 1 && t < t5 + 1) for (const o of dots) gsap.set(o.d, { x: o.x + o.dx * br * .6, y: o.y + o.dy * br * .6 });
    for (const c of cardDefs) {
      const k = easeOut((t - (t3 + .2)) / .8);
      gsap.set(c.e, { x: lerp(c.x0, c.x1, k) + Math.sin(t * .9 + c.i * 1.7) * 10, y: lerp(c.y0, c.y1, k) + Math.cos(t * .7 + c.i) * 8, rotation: lerp(0, (c.i - 2) * 4, k) });
    }
    if (t > t5 - .5 && t < 30.9) {
      // thẻ ùa vào rồi "đóng băng" ở ~85% đoạn đường
      for (const c of swarm) {
        const k = .85 * easeOut((t - t5 - c.d) / 2.0);
        const fr = t > t6 + 2.4 ? 0 : 1;      // sau khi đóng băng: không còn rung
        gsap.set(c.e, { x: lerp(c.sx, c.ex, k) + fr * Math.sin(t * 2 + c.a * 3) * 3, y: lerp(c.sy, c.ey, k) + fr * Math.cos(t * 2.3 + c.a) * 3, rotation: (c.a * 57 % 8) - 4 });
      }
      falls.forEach((f, i) => { f.firstChild.style.transform = `translateY(${-((t * 90 + i * 140) % 600)}px)`; });
    }
    const sat = 1 - clamp((t - t5) / 11) * .75;
    s1.style.filter = `saturate(${sat.toFixed(2)})`;
  });
})();
