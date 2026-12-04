/* Kinetic typography – thả chữ tạo hình ly. Hàm thuần của thời gian renderAt(t); layer = path vector từ labs/kinetic/out/layers.
   Chạy: node tools/render.mjs --page=labs/kinetic/index.html --data=labs/kinetic/milkshake-test.js --formats=shorts --fps=30 --snap=... */
(() => {
  const D = window.KT, ART = window.KT_ART, NS = 'http://www.w3.org/2000/svg';
  const params = new URLSearchParams(location.search), FORMAT = params.get('format') || 'shorts';
  if (window.__RENDER) document.body.classList.add('render');
  const SIZE = FORMAT === 'landscape' ? { w: 1920, h: 1080, k: 2.3, cy: 255 } : { w: 1080, h: 1920, k: 3.2, cy: 255 }; // k = px màn hình / px ảnh gốc
  const stage = document.getElementById('stage'), art = document.getElementById('art');
  stage.style.width = SIZE.w + 'px'; stage.style.height = SIZE.h + 'px';
  const CW = ART.canvas.width, CH = ART.canvas.height, aw = CW * SIZE.k, ah = CH * SIZE.k;
  const topPx = SIZE.h / 2 - SIZE.cy * SIZE.k; // y (px màn hình) của đỉnh ảnh gốc
  art.style.width = aw + 'px'; art.style.height = ah + 'px'; art.style.left = (SIZE.w - aw) / 2 + 'px'; art.style.top = topPx + 'px';
  stage.style.background = ART.canvas.background;
  const rng = (seed) => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const byName = Object.fromEntries(ART.layers.map(l => [l.name, l]));
  // lịch rơi
  let tcur = D.start;
  const items = D.order.map((name, i) => {
    const l = byName[name]; if (!l) throw new Error('thiếu layer ' + name);
    const fast = /^(STRAW|CHERRY)/.test(name);
    if (name === D.fastFrom) tcur += 0.1;
    const s = tcur; tcur += fast ? D.fastInterval : D.interval;
    const r = rng(1000 + i), [cx, cy] = l.center;
    const el = document.createElementNS(NS, 'path'); el.setAttribute('d', l.d); el.setAttribute('fill', l.fill || 'none'); el.setAttribute('fill-rule', 'evenodd');
    if (l.stroke) { el.setAttribute('stroke', l.stroke); el.setAttribute('stroke-width', l.sw); el.setAttribute('stroke-linecap', 'round'); el.setAttribute('stroke-linejoin', 'round'); }
    const g = document.createElementNS(NS, 'g'); g.appendChild(el); art.appendChild(g);
    const fromTop = (-(topPx + cy * SIZE.k) - 160) / SIZE.k; // vị trí bắt đầu: ngay trên mép màn hình (đơn vị ảnh gốc)
    return { name, g, s, cx, cy, bottom: l.bbox[3], dy0: fromTop - r() * 40, dx0: (r() - .5) * 70, r0: (r() < .5 ? -1 : 1) * (18 + r() * 40), stem: name === 'CHERRY_stem', cherry: name === 'CHERRY_body', wave: D.waveAt + i * 0.03 };
  });
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  function place(it, t) {
    const f = D.fall * (it.cherry ? 1.1 : 1), tt = t - it.s;
    if (tt < 0) { it.g.setAttribute('opacity', 0); return; }
    it.g.setAttribute('opacity', 1);
    if (it.stem) { // cuống mọc lên từ cherry
      const k = clamp((t - (it.s + 0.05)) / 0.5), e = 1 - (1 - k) ** 3, sy = Math.max(e, 0.0001);
      it.g.setAttribute('transform', `translate(${it.cx} ${it.bottom}) scale(1 ${sy}) translate(${-it.cx} ${-it.bottom})`); return;
    }
    let dx = 0, dy = 0, rot = 0, sx = 1, sy = 1, oy = it.cy;
    const tau = clamp(tt / f);
    if (tau < 1) { dy = it.dy0 * (1 - tau * tau); dx = it.dx0 * (1 - tau) ** 2; rot = it.r0 * (1 - tau) ** 2; }
    else {
      const tb = tt - f, amp = it.cherry ? 9 : 5, Db = it.cherry ? 0.34 : 0.26;
      if (tb < Db) { const u = tb / Db; dy = -amp * 4 * u * (1 - u); } else if (tb < Db * 1.7) { const u = (tb - Db) / (Db * .7); dy = -amp * .3 * 4 * u * (1 - u); }
      if (tb < 0.14) { const q = Math.sin(Math.PI * tb / 0.14); sy = 1 - (it.cherry ? .2 : .13) * q; sx = 1 + (it.cherry ? .13 : .09) * q; oy = it.bottom; }
    }
    const w = t - it.wave; if (w > 0 && w < 0.4) dy += -3.2 * Math.sin(Math.PI * w / 0.4);
    it.g.setAttribute('transform', `translate(${it.cx + dx} ${oy + dy}) rotate(${rot}) scale(${sx} ${sy}) translate(${-it.cx} ${-oy})`);
  }
  function renderAt(t) { items.forEach(it => place(it, t)); }
  window.__quizTotalSeconds = D.total; window.__quizTimeline = [{ id: 'kinetic', start: 0 }];
  window.__quizReady = Promise.resolve().then(() => renderAt(0));
  let t0 = null, playing = true, cur = 0; const sl = document.getElementById('sl'), tt = document.getElementById('tt'), pp = document.getElementById('pp');
  const fit = () => { const hh = window.__RENDER ? innerHeight : innerHeight - 40, k = Math.min(innerWidth / SIZE.w, hh / SIZE.h); stage.style.transform = `scale(${k})`; stage.style.left = ((innerWidth - SIZE.w * k) / 2) + 'px'; };
  addEventListener('resize', fit); fit(); sl.max = D.total;
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = clamp((now - t0) / 1000, 0, D.total); }
    else if (playing) { if (t0 == null) t0 = now - cur * 1000; cur = ((now - t0) / 1000) % D.total; sl.value = cur; }
    renderAt(cur); tt.textContent = cur.toFixed(2); requestAnimationFrame(loop);
  };
  window.__quizPlay = () => { t0 = null; requestAnimationFrame(loop); };
  window.__quizAudio = () => null;
  window.__snapTo = (ms) => renderAt(ms / 1000);
  pp.onclick = () => { playing = !playing; pp.textContent = playing ? '❚❚' : '▶'; t0 = null; };
  sl.oninput = () => { playing = false; pp.textContent = '▶'; cur = +sl.value; };
  if (params.get('t') != null) { cur = +params.get('t'); playing = false; }
  if (!window.__RENDER) window.__quizPlay();
})();
