/* Thành phần dùng chung: chip, khung máy tính/điện thoại, con trỏ, nhãn chương, chấm tiến trình,
   và các component dựng lại (cây tổ chức, lịch sử công tác, bản đồ GPS, lịch ca, duyệt đơn, bảng lương,
   kanban tuyển dụng, cây mục tiêu, thẻ đánh giá, lộ trình học, báo cáo, Hỏi AI...). Dữ liệu minh họa. */
(() => {
  const X = window.XL, { el, tl } = X;
  const { hide, appear, vanish, clamp, lerp, easeOut, sfx } = X;
  const C = {};

  /* ---------- chip / chữ ---------- */
  C.chip = (parent, text, x, y, o = {}) => {
    const c = el(`<div class="chip ${o.navy ? 'navy' : ''}" style="left:${x}px;top:${y}px;${o.css || ''}"><i></i>${text}</div>`, parent);
    return c;
  };
  C.chipIn = (c, t, o = {}) => {
    appear(c, t, { y: 24, scale: .85 }, { ease: 'back.out(1.4)', duration: .45 });
    sfx(t, 'pop');
    if (o.out != null) vanish(c, o.out);
    return c;
  };
  C.chapter = (parent, text, t0, t1) => {
    const c = el(`<div class="chapter">${text}</div>`, parent);
    appear(c, t0, { x: -30 }, { duration: .7 }); if (t1 != null) vanish(c, t1); return c;
  };
  C.label = (parent, html, x, y, css = '') => el(`<div style="position:absolute;left:${x}px;top:${y}px;${css}">${html}</div>`, parent);

  /* ---------- khung máy tính ---------- */
  // trả về {wrap, desk, spot, spotTo(t, l,t,w,h, dur), W, H}
  C.desk = (parent, src, x, y, W, o = {}) => {
    const H = Math.round(W * 0.625);
    const wrap = el(`<div class="devwrap" style="left:${x}px;top:${y}px;width:${W}px"><div class="desk"><div class="bar"><b></b><b></b><b></b></div><div class="shot"><img src="${src}"><div class="spot"></div></div></div></div>`, parent);
    const desk = wrap.querySelector('.desk'), spot = wrap.querySelector('.spot');
    gsap.set(spot, { autoAlpha: 0, left: '10%', top: '10%', width: '30%', height: '20%' });
    hide(wrap);
    const d = { wrap, desk, spot, W, H, rx: o.rx != null ? o.rx : 3.5, ry: o.ry != null ? o.ry : -7, t0: 0, t1: 0 };
    d.spotTo = (t, l, tp, w, h, dur = .6) => {
      tl.to(spot, { autoAlpha: 1, duration: .3 }, t);
      tl.to(spot, { left: l + '%', top: tp + '%', width: w + '%', height: h + '%', duration: dur, ease: 'power3.inOut' }, t);
    };
    d.spotOff = (t) => tl.to(spot, { autoAlpha: 0, duration: .35 }, t);
    X.onTick((t) => { // trôi nhẹ 3D trong khoảng hiện
      if (t >= d.t0 && t <= d.t1) gsap.set(desk, { rotationY: d.ry + Math.sin(t * .55 + x) * 1.5, rotationX: d.rx + Math.cos(t * .4) * .6, transformPerspective: 1600 });
    });
    return d;
  };
  C.phone = (parent, src, x, y, w) => {
    const p = el(`<div class="phone" style="left:${x}px;top:${y}px;width:${w}px"><img src="${src}"></div>`, parent);
    hide(p); return p;
  };

  /* ---------- con trỏ ---------- */
  C.cursor = (parent, x0, y0) => {
    const cur = el('<svg class="cursor" viewBox="0 0 44 44"><path d="M8 4 L8 34 L16 27 L22 40 L28 37 L22 25 L33 25 Z" fill="#fff" stroke="#11172B" stroke-width="2.5" stroke-linejoin="round"/></svg>', parent);
    hide(cur); gsap.set(cur, { x: x0, y: y0 });
    const api = {
      el: cur,
      show: (t) => tl.to(cur, { autoAlpha: 1, duration: .3 }, t),
      hide: (t) => tl.to(cur, { autoAlpha: 0, duration: .3 }, t),
      // di chuyển tới (x,y) từ t trong dur, đến nơi thì click (sau dur)
      go: (t, x, y, dur = .6) => tl.to(cur, { x: x - 6, y: y - 4, duration: dur, ease: 'power2.inOut' }, t),
      click: (t, x, y) => {
        const r = el('<div class="ripple"></div>', parent); hide(r); gsap.set(r, { x, y });
        tl.fromTo(r, { autoAlpha: .85, scale: .2 }, { autoAlpha: 0, scale: 1.9, duration: .55, ease: 'power2.out', immediateRender: false }, t);
        tl.to(cur, { scale: .88, duration: .08, yoyo: true, repeat: 1, transformOrigin: '8px 4px' }, t - .02);
        sfx(t, 'click');
      },
    };
    return api;
  };

  /* ---------- chấm tiến trình module ---------- */
  C.progress = (parent, t0, t1) => {
    const bar = el('<div class="dots">' + '<i></i>'.repeat(7) + '</div>', parent);
    hide(bar); tl.to(bar, { autoAlpha: 1, duration: .5 }, t0); if (t1) vanish(bar, t1);
    const ds = [...bar.querySelectorAll('i')];
    return { bar, set: (k) => ds.forEach((d, i) => { d.style.background = i === k ? 'var(--teal-400)' : 'rgba(255,255,255,.25)'; d.style.boxShadow = i === k ? '0 0 14px var(--teal-400)' : 'none'; d.style.transform = i === k ? 'scale(1.35)' : 'none'; }) };
  };

  /* ---------- thẻ giao diện sáng (dựng lại) ---------- */
  C.uiCard = (parent, x, y, w, h, title, body) => {
    const c = el(`<div class="uicard" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="uh"><b></b><b></b><b></b><span>${title}</span></div><div class="ub">${body}</div></div>`, parent);
    hide(c); return c;
  };

  /* ---------- SVG helper ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  C.svg = (parent, w = 1920, h = 1080, css = '') => {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;' + css; parent.appendChild(s); return s;
  };
  C.path = (svg, d, attrs = {}) => {
    const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d);
    p.setAttribute('fill', attrs.fill || 'none'); p.setAttribute('stroke', attrs.stroke || '#7ADBD0'); p.setAttribute('stroke-width', attrs.w || 3);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); if (attrs.opacity != null) p.setAttribute('opacity', attrs.opacity);
    svg.appendChild(p); const len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p._len = len; return p;
  };
  C.draw = (p, t, dur = .8, ease = 'power2.inOut') => tl.to(p, { strokeDashoffset: 0, duration: dur, ease }, t);
  C.circle = (svg, cx, cy, r, attrs = {}) => {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', cy); c.setAttribute('r', r);
    c.setAttribute('fill', attrs.fill || 'none'); c.setAttribute('stroke', attrs.stroke || 'none'); c.setAttribute('stroke-width', attrs.w || 0);
    svg.appendChild(c); return c;
  };

  X.C = C;
})();
