/* Player documentary – dùng chung cho mọi tập của kênh.
   Đọc window.QUIZ_DATA.doc (do documentary/tools/doc.mjs compile sinh ra). Không có logic riêng theo tập.
   Kiến trúc: renderAt(t) là HÀM THUẦN của thời gian (tính lại đủ trạng thái ở mọi mốc, seek tiến/lùi đều được).
   Hợp đồng với tools/render.mjs: __quizReady, __quizTotalSeconds, __quizTimeline, __quizPlay, __quizAudio, __snapTo (+ QUIZ_DATA.audio). */
(() => {
  const QD = window.QUIZ_DATA, D = QD && QD.doc;
  if (!D) {
    document.body.insertAdjacentHTML('afterbegin', '<pre style="color:#fff;font:16px monospace;padding:20px">Thiếu dữ liệu. Chạy: node documentary/tools/doc.mjs compile &lt;episode.json&gt;\nrồi mở ?data=out/documentary/&lt;ep&gt;/&lt;ep&gt;.js</pre>');
    return;
  }
  const portrait = D.portrait;
  const P = D.profile, W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080, TOTAL = D.total;
  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const EASE = {
    linear: (t) => t,
    inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    out: (t) => 1 - Math.pow(1 - t, 3),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  };
  const ease = (name, t) => (EASE[name] || EASE.inOutSine)(clamp(t));
  const stage = $('#stage'), shotsEl = $('#shots');
  if (portrait) stage.classList.add('portrait');
  if (P.look.editorial) stage.classList.add('editorial');
  if (window.__RENDER) document.body.classList.add('render');

  /* ---------- biến CSS từ profile ---------- */
  const rs = document.documentElement.style;
  for (const [k, v] of Object.entries(P.palette)) rs.setProperty('--' + k, v);
  rs.setProperty('--family', P.type.family);
  rs.setProperty('--sx', P.safe.x + 'px'); rs.setProperty('--sy', P.safe.y + 'px');
  rs.setProperty('--vig', P.look.vignette);
  for (const [k, v] of Object.entries(P.type)) {
    if (typeof v !== 'object') continue;
    for (const [pk, pv] of Object.entries(v)) rs.setProperty(`--${k}-${pk === 'maxWidth' ? 'max' : pk}`, typeof pv === 'number' && ['size', 'maxWidth'].includes(pk) ? pv + 'px' : pv);
  }

  /* ---------- font phụ + lớp phủ tuỳ chọn (profile.fonts / profile.overlays; profile cũ không có thì bỏ qua) ---------- */
  const FN = D.profile.fonts || null, OV = D.profile.overlays || null;
  if (FN) { if (FN.title) rs.setProperty('--titleFamily', FN.title); if (FN.mono) rs.setProperty('--monoFamily', FN.mono); }
  const ov = {};
  if (OV) {
    const root = document.createElement('div'); root.id = 'ov'; $('#stage').insertBefore(root, $('#badge'));
    const mkd = (cls, txt, parent = root) => { const e = document.createElement('div'); e.className = cls; if (txt != null) e.textContent = txt; parent.append(e); return e; };
    if (P.look.grain) {
      // hạt phim: ô nhiễu có seed, trượt theo số khung 12fps → hàm thuần của t
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d'), im = g.createImageData(256, 256); let ns = 777;
      for (let i = 0; i < im.data.length; i += 4) { ns = (ns * 1664525 + 1013904223) >>> 0; const v = ns >>> 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0);
      ov.grain = mkd(''); ov.grain.id = 'ov-grain';
      Object.assign(ov.grain.style, { backgroundImage: `url(${c.toDataURL()})`, backgroundSize: '256px 256px', opacity: P.look.grain });
    }
    if (OV.simulationChip) ov.chip = mkd('ov-chip', OV.simulationChip.text);
    if (OV.hud && OV.hud.enabled) ov.hud = mkd('ov-hud', '');
    if (OV.disclaimer) { ov.disc = mkd('ov-disc'); const sp = document.createElement('span'); sp.textContent = OV.disclaimer.text; ov.disc.append(sp); }
    if (OV.endCard) {
      ov.end = mkd('ov-end');
      if (OV.endCard.logo) { const im = new Image(); im.src = OV.endCard.logo; ov.end.append(im); ov.endImg = im; }
      (OV.endCard.lines || []).forEach((tx, i) => { const e = document.createElement(i === 0 ? 'b' : 'span'); e.textContent = tx; ov.end.append(e); });
    }
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  function overlaysAt(t) {
    if (!OV) return;
    if (ov.grain) { const f = Math.floor(t * 12), r = (k) => ((f * k) % 256); ov.grain.style.backgroundPosition = `${r(131)}px ${r(173)}px`; }
    if (ov.hud) { const s = Math.floor(t); ov.hud.textContent = `${OV.hud.prefix || 'T+'}${pad2(Math.floor(s / 3600))}:${pad2(Math.floor(s / 60) % 60)}:${pad2(s % 60)}`; }
    if (ov.disc) { const d = OV.disclaimer, f = d.fade; ov.disc.style.opacity = Math.min(clamp((t - d.from) / f), clamp((d.from + d.hold + f - t) / f)); }
    if (ov.end) { const e = OV.endCard, a = TOTAL - e.seconds; ov.end.style.opacity = clamp((t - a) / 1.2); const hide = t >= a + 0.6; if (ov.chip) ov.chip.style.opacity = 1; if (ov.hud) ov.hud.style.opacity = hide ? 0 : 1; }
  }

  /* ---------- dựng DOM (một lớp cho mỗi shot) ---------- */
  const mk = (cls, parent, text) => { const e = document.createElement('div'); e.className = cls; if (text != null) e.textContent = text; if (parent) parent.append(e); return e; };
  const newImg = (url) => { const i = new Image(); i.className = 'cam'; i.decoding = 'sync'; i.draggable = false; i.src = url; return i; };
  // video: KHÔNG play – mỗi khung đặt currentTime rồi chờ "seeked" (render xác định)
  const newVid = (url) => { const v = document.createElement('video'); v.className = 'cam'; v.muted = true; v.preload = 'auto'; v.playsInline = true; v.dataset.url = url; return v; };   // src gắn lười (loadVid): hàng trăm <video> cùng tải thì Chrome huỷ bớt → __quizReady treo
  const initVid = (L, v) => { L.vid = v; L.img = v; L.nat = { w: 1920, h: 1080 }; v.style.width = '1920px'; v.style.height = '1080px'; };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}, parent = null) => { const e = document.createElementNS(SVGNS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (parent) parent.append(e); return e; };
  const TEXT_POS = { title: 'top', subtitle: 'top2', kicker: 'top', pill: 'bottom', 'pill-warn': 'bottom', 'pill-ink': 'bottom', stamp: 'center', lower: 'lower', number: 'center', quote: 'center', note: 'bottomleft' };
  const LANG = (D.language || 'en').split('-')[0];
  const fmtNum = (n, dec = 0) => n.toLocaleString(LANG === 'en' ? 'en-US' : LANG === 'es' ? 'es-ES' : LANG, { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' });
  // "≈ 10.935 m" -> {pre:"≈ ", value:10935, dec:0, post:" m"} để chữ kiểu number đếm lên
  const parseNum = (txt) => { const m = String(txt).match(/^(.*?)(\d{1,3}(?:[.,\s]\d{3})+|\d+)(?:([.,])(\d+))?(.*)$/); if (!m) return null; const v = Number(m[2].replace(/[.,\s]/g, '')) + (m[4] ? Number('0.' + m[4]) : 0); return { pre: m[1], value: v, dec: m[4] ? m[4].length : 0, post: m[5] }; };
  const placeholder = (s, a) => {
    const e = mk('ph');
    const b = document.createElement('b'); b.textContent = 'PLACEHOLDER';
    const l1 = document.createElement('span'); l1.textContent = a ? `missing asset: ${s.asset}` : 'missing asset';
    const l2 = document.createElement('small'); l2.textContent = a ? `${a.file} · status: ${a.status}` : '';
    e.append(b, l1, l2);
    return e;
  };

  const layers = D.shots.map((s) => {
    const el = mk('shot k-' + s.kind, shotsEl);
    const a = s.asset ? D.assets[s.asset] : null;
    const L = { s, el, a, img: null, nat: null, ph: null, dur: s.end - s.start };
    const hasImg = !!(a && a.exists);
    if (s.kind === 'still' || s.kind === 'map') {
      if (hasImg) { L.img = newImg(a.url); el.append(L.img); } else { L.ph = placeholder(s, a); el.append(L.ph); }
      if (s.markers && s.markers.length) {
        L.mk = s.markers.map((m) => {
          const d = mk('mk', el);
          const ring = document.createElement('i'); ring.className = 'r'; const dot = document.createElement('i'); dot.className = 'd';
          d.append(ring, dot);
          let lab = null; if (m.label) { lab = document.createElement('b'); lab.textContent = m.label; d.append(lab); }
          return { m, d, ring, dot, lab };
        });
      }
      if (s.route) {
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('class', 'route'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
        const path = document.createElementNS(ns, 'path');
        path.setAttribute('pathLength', '1'); path.setAttribute('fill', 'none'); path.setAttribute('stroke', P.palette.accent);
        path.setAttribute('stroke-width', P.kinds.map.routeWidth); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
        path.setAttribute('stroke-dasharray', '1 2');
        svg.append(path); el.append(svg); L.route = { svg, path };
      }
    } else if (s.kind === 'document') {
      if (hasImg) {
        L.shadow = mk('docshadow', el); L.wrap = mk('docwrap', el);
        L.img = newImg(a.url); L.img.className = ''; L.wrap.append(L.img);
        if (s.region && s.highlight) { L.hl = mk('hl' + (s.highlightStyle === 'scan' ? ' hl-scan' : ''), L.wrap); if (s.highlightStyle === 'scan') { L.hlWash = mk('hl-wash', L.hl); L.hlBar = mk('hl-bar', L.hl); } }
      } else { L.ph = placeholder(s, a); el.append(L.ph); }
    } else if (s.kind === 'chapter' || s.kind === 'timeline') {
      if (hasImg) { L.img = newImg(a.url); el.append(L.img); const d = mk('dim', el); d.style.opacity = P.kinds.chapter.dimBackground + (s.kind === 'timeline' ? 0.25 : 0); }
      else if (s.asset) { L.ph = placeholder(s, a); el.append(L.ph); const d = mk('dim', el); d.style.opacity = 0.6; }
      if (s.kind === 'chapter') {
        const ch = mk('ch', el);
        L.kicker = s.kicker ? mk('ch-kicker', ch, s.kicker) : null;
        L.rule = mk('ch-rule', ch);
        L.title = mk('ch-title', ch, s.title);
        L.sub = s.subtitle ? mk('ch-sub', ch, s.subtitle) : null;
      } else {
        const N = s.items.length, x0 = P.safe.x + 120, x1 = W - P.safe.x - 120, y = 560, slot = (x1 - x0) / N;
        L.tl = { x0, x1, y, line: mk('tl-line', el), fill: mk('tl-fill', el), items: [] };
        Object.assign(L.tl.line.style, { left: x0 + 'px', top: y - 2 + 'px', width: x1 - x0 + 'px' });
        Object.assign(L.tl.fill.style, { left: x0 + 'px', top: y - 2 + 'px', width: '0px' });
        s.items.forEach((it, k) => {
          const cx = x0 + (k + 0.5) * slot, w = slot - 28;
          const box = mk('tl-item', el); Object.assign(box.style, { left: cx - w / 2 + 'px', top: '0px', width: w + 'px', height: H + 'px' });
          const dot = mk('tl-dot', box); Object.assign(dot.style, { left: w / 2 + 'px', top: y + 'px' });
          if (it.date) { const d = mk('tl-date', box, it.date); d.style.bottom = H - (y - 40) + 'px'; }
          if (it.label) { const d = mk('tl-label', box, it.label); d.style.top = y + 42 + 'px'; }
          if (it.text) { const d = mk('tl-text', box, it.text); d.style.top = y + (it.label ? 118 : 42) + 'px'; }
          L.tl.items.push({ it, box, cx });
        });
      }
    }
    if (s.kind === 'clip') {
      if (hasImg) { initVid(L, newVid(a.url)); el.append(L.vid); } else { L.ph = placeholder(s, a); el.append(L.ph); }
    }
    if (s.kind === 'graphic') {
      const b = s.bg ? D.assets[s.bg] : null;
      // nền: ảnh hoặc video (B-roll – seek theo khung như kind "clip")
      if (b && b.exists) {
        L.a = b;
        if (b.video) initVid(L, newVid(b.url)); else L.img = newImg(b.url);
        if (s.bgBlur) L.img.style.filter = `blur(${s.bgBlur}px)`;
        el.append(L.img);
        const dim = mk('dim', el);
        dim.style.opacity = s.bgDim;
      }
      // media phụ cho module (ảnh tư liệu của photo-card...): nạp + giải mã trước khi build
      if (s.media) { L.media = {}; for (const [k, m] of Object.entries(s.media)) if (m && m.exists && !m.video) L.media[k] = newImg(m.url); }
      L.gfx = mk('gfx', el);
      L.mod = window.DOC_GFX[s.graphic];
      if (!L.mod) { L.gfx.textContent = `graphic "${s.graphic}" chưa nạp`; L.gfx.className = 'gfx gfx-missing'; }
    }
    if (s.callouts) {
      L.co = { svg: svgEl('svg', { class: 'co', viewBox: `0 0 ${W} ${H}` }, el), items: [] };
      for (const c of s.callouts) {
        const col = `var(--${c.color === 'warn' ? 'warn' : c.color === 'ink' ? 'ink' : 'accent'})`;
        const g = svgEl('g', {}, L.co.svg);
        const path = svgEl('path', { fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', pathLength: 1, 'stroke-dasharray': '1 1' }, g);
        const head = c.type === 'arrow' ? svgEl('path', { fill: col }, g) : null;
        const dot = c.type === 'dot' ? svgEl('circle', { fill: col }, g) : null;
        let lab = null;
        if (c.text) { lab = mk('co-label', el, c.text); lab.style.borderColor = col; }
        L.co.items.push({ c, g, path, head, dot, lab });
      }
    }
    if (s.texts) {
      L.tx = s.texts.map((x) => {
        const pos = Array.isArray(x.pos) ? 'xy' : (x.pos || TEXT_POS[x.style] || 'bottom');
        const box = mk(`tx tx-${x.style} at-${pos}`, el);
        if (Array.isArray(x.pos)) { box.style.left = x.pos[0] * W + 'px'; box.style.top = x.pos[1] * H + 'px'; }
        if (x.color) box.style.setProperty('--tx', `var(--${x.color})`);
        const main = mk('tx-main', box, x.text);
        const sub = x.sub ? mk('tx-sub', box, x.sub) : null;
        const num = x.style === 'number' ? parseNum(x.text) : null;
        return { x, box, main, sub, num };
      });
    }
    if (s.label) L.chip = mk('chip', el, s.label);
    if (s.source) L.src = mk('src', el, (P.look.sourceLabel || 'Source') + ': ' + s.source);
    return L;
  });

  /* ---------- camera ---------- */
  // Ảnh phủ kín khung (cover), phóng z, đặt điểm (cx,cy) tương đối của ảnh ở giữa khung nhưng không để lộ mép.
  function placeCover(L, z, cx, cy) {
    if (!L.img || !L.nat) return { left: 0, top: 0, Wd: W, Hd: H };
    const { w, h } = L.nat, sc = Math.max(W / w, H / h) * (portrait ? Math.max(1, z) : z), Wd = w * sc, Hd = h * sc;
    const left = clamp(W / 2 - cx * Wd, W - Wd, 0), top = clamp(H / 2 - cy * Hd, H - Hd, 0);
    L.img.style.transform = `translate(${left}px,${top}px) scale(${sc})`;
    return { left, top, Wd, Hd };
  }
  function camCover(L, p, t) {
    const s = L.s, M = s.motion, e = ease(M.ease, p);
    let z = lerp(M.zoom[0], M.zoom[1], e);
    let fx = s.focalPoint[0] + lerp(M.from[0], M.to[0], e), fy = s.focalPoint[1] + lerp(M.from[1], M.to[1], e);
    // camera keyframes: đẩy/kéo tới chi tiết đúng lúc giọng đọc nói tới (nhân lên trên chuyển động nền)
    let zk = 1;
    for (const k of s.camera || []) {
      const q = ease(k.ease, (t - k.t) / k.dur);
      if (q <= 0) break;
      zk = lerp(zk, k.zoom, q); fx = lerp(fx, k.focal[0], q); fy = lerp(fy, k.focal[1], q);
    }
    const cover = placeCover(L, z * zk, clamp(fx), clamp(fy));
    if (L.near) {
      const depth = M.depth;
      const x = cover.left + (e - 0.5) * depth.x;
      const y = cover.top + (e - 0.5) * depth.y;
      L.near.style.transform = `translate(${x}px,${y}px) scale(${cover.Wd / L.nat.w})`;
    }
    return cover;
  }

  /* ---------- chữ nhấn (texts) ---------- */
  const back = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  function textsAt(L, t) {
    for (const o of L.tx || []) {
      const { x } = o, u = t - x.t0;
      if (u < 0 || (x.t1 != null && t > x.t1 + 0.35)) { o.box.style.opacity = 0; continue; }
      const out = x.t1 != null ? clamp((t - x.t1) / 0.35) : 0;
      const a = clamp(u / 0.45), k = back(a);
      let tf = '', op = clamp(u / 0.2) * (1 - out);
      const st = x.style;
      if (st === 'pill' || st === 'pill-warn' || st === 'pill-ink' || st === 'number') tf = `scale(${lerp(0.7, 1, k)})`;
      else if (st === 'stamp') { const s1 = lerp(1.6, 1, ease('out', clamp(u / 0.28))); tf = `scale(${s1}) rotate(${lerp(-3, 0, clamp(u / 0.28))}deg)`; op = clamp(u / 0.12) * (1 - out); }
      else if (st === 'lower') tf = `translateX(${lerp(-60, 0, ease('out', a))}px)`;
      else if (st === 'title' || st === 'kicker' || st === 'subtitle') tf = `translateY(${lerp(-26, 0, ease('out', a))}px)`;
      else tf = `translateY(${lerp(18, 0, ease('out', a))}px)`;
      if (out) tf += ` translateY(${-14 * out}px)`;
      o.box.style.opacity = op; o.box.style.setProperty('--tf', tf);
      if (o.num) { const v = o.num.value * ease('out', clamp(u / 1.1)); o.main.textContent = o.num.pre + fmtNum(v, o.num.dec) + o.num.post; }
      if (o.sub) { const b = clamp((u - 0.25) / 0.4); o.sub.style.opacity = b; o.sub.style.transform = `translateY(${(1 - ease('out', b)) * 10}px)`; }
    }
  }

  /* ---------- chú thích vẽ dần (callouts) ---------- */
  function calloutsAt(L, t, cam) {
    if (!L.co) return;
    for (const o of L.co.items) {
      const c = o.c, img = c.space === 'image' && cam;
      const P2 = (x, y) => (img ? [cam.left + x * cam.Wd, cam.top + y * cam.Hd] : [x * W, y * H]);
      const S1 = (v) => (img ? v * cam.Wd : v * W);
      const u = t - c.t0, out = c.t1 != null ? clamp((t - c.t1) / 0.35) : 0;
      const draw = ease('inOut', clamp(u / 0.6));
      o.g.style.opacity = (u < 0 ? 0 : 1) * (1 - out);
      const [px, py] = P2(c.x, c.y);
      let d = '', lx = px, ly = py;
      if (c.type === 'circle') { const r = S1(c.r || 0.05); d = `M ${px + r} ${py} A ${r} ${r} 0 1 1 ${px + r - 0.01} ${py - 1}`; lx = px + r * 0.75; ly = py - r * 0.75 - 10; }
      else if (c.type === 'box' || c.type === 'bracket') {
        const [x2, y2] = P2(c.x + (c.w || 0.1), c.y + (c.h || 0.1));
        d = c.type === 'box' ? `M ${px} ${py} H ${x2} V ${y2} H ${px} Z` : `M ${px + 24} ${py} H ${px} V ${y2} H ${px + 24} M ${x2 - 24} ${py} H ${x2} V ${y2} H ${x2 - 24}`;
        ly = py - 12;
      } else if (c.type === 'arrow' || c.type === 'line') {
        const [tx, ty] = P2(...(c.to || [c.x + 0.1, c.y]));
        d = `M ${px} ${py} L ${tx} ${ty}`;
        if (o.head) {
          const ang = Math.atan2(ty - py, tx - px), hl = 26, q = clamp((draw - 0.85) / 0.15);
          const hx = lerp(px, tx, draw), hy = lerp(py, ty, draw);
          o.head.setAttribute('d', `M ${hx} ${hy} L ${hx - hl * Math.cos(ang - 0.45)} ${hy - hl * Math.sin(ang - 0.45)} L ${hx - hl * Math.cos(ang + 0.45)} ${hy - hl * Math.sin(ang + 0.45)} Z`);
          o.head.style.opacity = draw > 0.02 ? 1 : 0; void q;
        }
      } else if (c.type === 'dot') {
        const R = 11, ph = u > 0 ? (u / 1.4) % 1 : 0, rr = R * (1 + 2.2 * ph);
        o.dot.setAttribute('cx', px); o.dot.setAttribute('cy', py); o.dot.setAttribute('r', R * ease('out', clamp(u / 0.3)));
        d = `M ${px + rr} ${py} A ${rr} ${rr} 0 1 1 ${px + rr - 0.01} ${py - 0.5}`; o.path.style.opacity = 1 - ph;
      }
      if (c.type !== 'label') { o.path.setAttribute('d', d); o.path.setAttribute('stroke-dashoffset', c.type === 'dot' ? 0 : String(1 - draw)); }
      if (o.lab) {
        const b = clamp((u - (c.type === 'label' ? 0 : 0.45)) / 0.35);
        o.lab.style.opacity = b * (1 - out);
        o.lab.style.transform = `translate(${lx}px, ${ly}px) translate(-50%, -100%) scale(${lerp(0.85, 1, back(b))})`;
      }
    }
  }

  /* ---------- API cho module đồ hoạ (documentary/graphics/*.js, <tập>/graphics/*.js) ---------- */
  const rngOf = (seed) => { let x = seed >>> 0 || 1; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
  const GAPI = {
    W, H, P, pal: P.palette, lang: LANG, clamp, lerp, ease, back, fmtNum, rng: rngOf, svgEl,
    titleFont: (FN && FN.title) || P.type.family, monoFont: (FN && FN.mono) || 'monospace', bodyFont: P.type.family,
    // tiến độ 0..1 của một pha bắt đầu ở giây t0 kéo dài d, có easing
    seg: (t, t0, d = 0.6, e = 'inOut') => ease(e, (t - t0) / d),
    el: (cls, parent, text) => mk(cls, parent, text),
    // vẽ dần nét SVG (path có pathLength=1)
    drawOn: (path, q) => { path.setAttribute('pathLength', '1'); path.setAttribute('stroke-dasharray', '1 1'); path.setAttribute('stroke-dashoffset', String(1 - clamp(q))); },
    // hiện bật (opacity + scale/dịch) cho phần tử HTML/SVG
    pop: (e, q, { from = 0.7, dy = 0, origin = 'center' } = {}) => { const k = back(clamp(q)); e.style.opacity = clamp(q * 3); e.style.transformOrigin = origin; e.style.transformBox = 'fill-box'; e.style.transform = `translateY(${(1 - clamp(q)) * dy}px) scale(${lerp(from, 1, k)})`; },
    fade: (e, q) => { e.style.opacity = clamp(q); },
    grid: (root, { step = 80, op = 0.07, color = '255,255,255' } = {}) => { const g = mk('gfx-grid', root); g.style.backgroundImage = `linear-gradient(rgba(${color},${op}) 1px, transparent 1px), linear-gradient(90deg, rgba(${color},${op}) 1px, transparent 1px)`; g.style.backgroundSize = `${step}px ${step}px`; return g; },
    // toàn bộ shot của tập (chỉ đọc) – cho module cần biết các shot khác, vd. camera 3D nối tiếp giữa các địa điểm
    shots: Object.freeze(D.shots.map((s) => Object.freeze({ id: s.id, kind: s.kind, start: s.start, end: s.end, graphic: s.graphic || null, params: s.params || null }))),
    // ảnh phụ của shot (shot.media.<tên>) đã giải mã sẵn: trả chính <img> đó (naturalWidth/Height có sẵn) hoặc null nếu thiếu file
    media: (shot, key) => { const L = layers.find((x) => x.s === shot || x.s.id === shot.id); const im = L && L.media && L.media[key]; if (!im || !im.naturalWidth) return null; im.className = ''; return im; },
  };
  function docCam(L, p) {
    if (!L.wrap || !L.nat) return;
    const s = L.s, dc = P.kinds.document, availW = W - 2 * dc.margin[0], availH = H - 2 * dc.margin[1], { w, h } = L.nat;
    const s0 = Math.min(availW / w, availH / h);
    let cx = 0.5, cy = 0.5, sc = s0, q = 0;
    if (s.region) {
      const [rx, ry, rw, rh] = s.region;
      const s1 = Math.min(availW / (rw * w), availH / (rh * h), s0 * dc.maxZoom);
      q = ease('inOutSine', (p - dc.zoomStart) / (dc.zoomEnd - dc.zoomStart));
      cx = lerp(0.5, rx + rw / 2, q); cy = lerp(0.5, ry + rh / 2, q);
      sc = Math.exp(lerp(Math.log(s0), Math.log(s1), q));
    }
    const M = s.motion; sc *= lerp(M.zoom[0], M.zoom[1], ease(M.ease, p));
    const Wd = w * sc, Hd = h * sc, left = W / 2 - cx * Wd, top = H / 2 - cy * Hd;
    for (const e of [L.shadow, L.wrap]) Object.assign(e.style, { left: left + 'px', top: top + 'px', width: Wd + 'px', height: Hd + 'px' });
    if (L.hl) {
      const [rx, ry, rw, rh] = s.region;
      Object.assign(L.hl.style, { left: rx * 100 + '%', top: ry * 100 + '%', width: rw * 100 + '%', height: rh * 100 + '%',
        boxShadow: `0 0 0 6000px rgba(0,0,0,${dc.highlightDim})`, opacity: clamp((p - dc.zoomEnd + 0.06) / 0.12) });
      if (L.hlBar) {   // quét cam: vệt sáng chạy ngang vùng nhấn, để lại lớp phủ cam nhạt phía sau
        const q = ease('inOut', (p - dc.zoomEnd + 0.02) / (dc.scan ?? 0.22));
        L.hlBar.style.left = q * 100 + '%'; L.hlBar.style.opacity = q > 0 && q < 1 ? 1 : 0;
        L.hlWash.style.width = q * 100 + '%';
      }
    }
  }

  /* ---------- overlay marker / route (bám camera) ---------- */
  function overlay(L, t, cam) {
    const at = (x, y) => [cam.left + x * cam.Wd, cam.top + y * cam.Hd];
    if (L.mk) {
      for (const o of L.mk) {
        const [px, py] = at(o.m.x, o.m.y), u = t - o.m.t, vis = ease('out', u / P.kinds.timeline.revealSeconds);
        const R = P.kinds.map.markerRadius, frac = u > 0 ? (u / 1.6) % 1 : 0;
        o.d.style.opacity = vis; o.d.style.transform = `translate(${px}px,${py}px)`;
        Object.assign(o.dot.style, { width: R * 2 + 'px', height: R * 2 + 'px', left: -R + 'px', top: -R + 'px' });
        const rr = R * (1 + 1.6 * frac);
        Object.assign(o.ring.style, { width: rr * 2 + 'px', height: rr * 2 + 'px', left: -rr + 'px', top: -rr + 'px', opacity: (1 - frac) * 0.9, boxSizing: 'border-box' });
        if (o.lab) { const right = o.m.x < 0.72; o.lab.style.left = right ? R + 14 + 'px' : 'auto'; o.lab.style.right = right ? 'auto' : R + 14 + 'px'; }
      }
    }
    if (L.route) {
      const r = L.s.route, prog = ease('inOutSine', (t - r.t0) / (r.t1 - r.t0));
      L.route.path.setAttribute('d', 'M' + r.points.map(([x, y]) => at(x, y).map((v) => v.toFixed(1)).join(' ')).join(' L'));
      L.route.path.setAttribute('stroke-dashoffset', String(1 - prog));
      L.route.path.style.opacity = prog > 0.001 ? 1 : 0;
    }
  }

  /* ---------- chapter / timeline ---------- */
  function chapterUpdate(L, u) {
    const out = (el, a, dy = 0) => { if (!el) return; const v = clamp((u - a) / 0.7); el.style.opacity = ease('out', v); el.style.transform = `translateY(${(1 - ease('out', v)) * dy}px)`; };
    out(L.kicker, 0.2, 16); out(L.title, 0.5, 34); out(L.sub, 0.95, 16);
    L.rule.style.transform = `scaleX(${ease('out', clamp((u - 0.3) / 1.0))})`;
  }
  function timelineUpdate(L, t) {
    const T = L.tl, rev = P.kinds.timeline.revealSeconds, ramp = P.kinds.timeline.lineRamp;
    let x = T.x0, fill = T.x0, done = false;
    for (let k = 0; k < T.items.length && !done; k++) {
      const { it, cx } = T.items[k], prevT = k ? T.items[k - 1].it.t : -1e9, a = Math.max(prevT, it.t - ramp);
      if (t <= a) { fill = x; done = true; }
      else if (t < it.t) { fill = lerp(x, cx, ease('inOutSine', (t - a) / (it.t - a))); done = true; }
      else x = fill = cx;
    }
    T.fill.style.width = fill - T.x0 + 'px';
    for (const o of T.items) { const v = ease('out', (t - o.it.t) / rev); o.box.style.opacity = v; o.box.style.transform = `translateY(${(1 - v) * 14}px)`; }
  }

  /* ---------- khung hình tại thời điểm t (hàm thuần) ---------- */
  let active = [];
  const starts = D.shots.map((s) => s.start);
  const shotIndexAt = (t) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= t) lo = mid; else hi = mid - 1; } return lo; };
  const BADGE = { 'asset-missing': 'PREVIEW · asset missing', 'vo-estimated': 'PREVIEW · estimated timing (no VO file)' };
  const capEl = $('#caps'), capSpan = $('#caps span'), badge = $('#badge'), fadeEl = $('#fade'), flashEl = $('#flash');
  const comedyDrops = D.comedyDrops || [];
  const reactionEl = comedyDrops.some((drop) => drop.reaction) ? mk('comedy-reaction', stage) : null;
  let capText = null;
  let phrase = null, phraseWords = [], highlighted = -1;
  const hook = portrait?.hook ? mk('portrait-hook', stage, portrait.hook) : null;
  let pendingSeeks = [];

  /* ---------- bụi trôi (look.dust): hạt nhỏ trôi chậm phủ toàn khung, hàm thuần của t – cho cảnh luôn có sự sống ---------- */
  const dustCv = $('#dust'), dust = P.look.dust || null, dctx = dustCv.getContext('2d');
  const dustPts = dust ? Array.from({ length: dust.count || 90 }, (_, k) => { const r = rngOf(9001 + k * 7919); return { x: r(), y: r(), s: 0.6 + r() * 2.2, v: 0.004 + r() * 0.012, ph: r() * 6.28, dx: (r() - 0.5) * 0.006 }; }) : [];
  function dustAt(t) {
    if (!dust) { dustCv.style.display = 'none'; return; }
    dctx.clearRect(0, 0, W, H);
    const dir = dust.dir === 'up' ? -1 : 1, col = dust.color || '200,225,255';
    for (const d of dustPts) {
      const y = (((d.y + dir * d.v * t) % 1) + 1) % 1, x = (((d.x + d.dx * t + 0.01 * Math.sin(t * 0.3 + d.ph)) % 1) + 1) % 1;
      const a = (dust.opacity ?? 0.35) * (0.5 + 0.5 * Math.sin(t * 0.8 + d.ph * 3));
      dctx.fillStyle = `rgba(${col},${a.toFixed(3)})`; dctx.beginPath(); dctx.arc(x * W, y * H, d.s, 0, 6.2832); dctx.fill();
    }
  }

  const loadedVids = new Set();
  let vidJustLoaded = false;   // video vừa nạp sau khi renderAt đã chạy → khung đó đặt vị trí khi chưa biết kích thước, cần vẽ lại
  function loadVid(L) {
    if (L.vidP) return L.vidP;
    const v = L.vid; loadedVids.add(L);
    return (L.vidP = new Promise((res) => {
      v.addEventListener('loadeddata', () => { L.nat = { w: v.videoWidth || 1920, h: v.videoHeight || 1080 }; L.vdur = v.duration; v.style.width = L.nat.w + 'px'; v.style.height = L.nat.h + 'px'; L.vidReady = true; vidJustLoaded = true; res(); }, { once: true });
      v.addEventListener('error', () => { if (!v.getAttribute('src')) return; console.error(`Không mở được video: ${L.a.file}`); v.remove(); L.vid = L.img = null; L.ph = placeholder(L.s, L.a); L.el.prepend(L.ph); res(); }, { once: true });
      v.src = v.dataset.url;
    }));
  }
  function unloadVid(L) { loadedVids.delete(L); if (!L.vid || !L.vidP) return; L.vid.removeAttribute('src'); L.vid.load(); L.vidP = null; L.vidReady = false; }
  function seekVideo(L, t) {
    const seek = L.vidReady
      ? doSeek(L, t)
      : loadVid(L).then(() => L.vidReady ? doSeek(L, t) : undefined);
    if (seek) pendingSeeks.push(seek);
  }
  function doSeek(L, t) {
    const s = L.s, v = L.vid, dur = L.vdur || s.vdur || v.duration || 0;
    let tt = s.clipFrom + (t - s.start) * s.rate;
    if (dur > 0) tt = s.loop ? tt % dur : Math.min(tt, dur - 0.04);
    tt = Math.max(0, Math.round(tt * 1000) / 1000);
    if (Math.abs(v.currentTime - tt) <= 1e-3 && !v.seeking) return;
    return new Promise((resolve) => {
      const timeout = AbortSignal.timeout(4000);
      const done = () => {
        timeout.removeEventListener('abort', done);
        resolve();
      };
      v.addEventListener('seeked', done, { once: true, signal: timeout });
      timeout.addEventListener('abort', done, { once: true });
      v.currentTime = tt;
    });
  }
  function updateLayer(L, t, op, tf = '') {
    const s = L.s, u = t - s.start, p = clamp(u / L.dur);
    L.el.style.display = 'block'; L.el.style.opacity = op;
    // rung khung (shake) theo mốc: dao động tắt dần, hàm thuần của t
    let sh = '';
    for (const k of s.shake || []) { const q = (t - k.at) / (k.dur || 0.5); if (q > 0 && q < 1) { const a = (k.amp || 12) * (1 - q); sh += ` translate(${Math.sin(q * 47) * a}px, ${Math.cos(q * 39) * a * 0.6}px)`; } }
    L.el.style.transform = (tf + sh).trim();
    if (L.img && !L.vid) active.push(L.img);
    let cam = null;
    if (s.kind === 'still' || s.kind === 'map') { cam = camCover(L, p, t); overlay(L, t, cam); }
    else if (s.kind === 'clip') { if (L.vid) { cam = camCover(L, p, t); seekVideo(L, t); } }
    else if (s.kind === 'document') docCam(L, p);
    else if (s.kind === 'chapter') { placeCover(L, 1, 0.5, 0.5); chapterUpdate(L, u); }
    else if (s.kind === 'timeline') { placeCover(L, 1, 0.5, 0.5); timelineUpdate(L, t); }
    else if (s.kind === 'graphic') {
      if (L.img) camCover(L, p, t);
      if (L.vid) {
        if (portrait) camCover(L, p, t);
        seekVideo(L, t);
      }
      if (L.mod && L.state !== undefined) L.mod.update(L.state, t, GAPI, s);
    }
    textsAt(L, t);
    calloutsAt(L, t, cam);
    const lv = clamp((u - P.labels.delay) / P.labels.fadeIn);
    if (L.chip) L.chip.style.opacity = lv;
    if (L.src) L.src.style.opacity = lv;
  }

  let curT = 0;
  function renderAt(t) {
    t = clamp(t, 0, TOTAL); curT = t; active = [];
    const i = shotIndexAt(t), L = layers[i], tr = L.s.transition;
    for (const l of [...loadedVids]) { const j = layers.indexOf(l); if (j < i - 2 || j > i + 2) unloadVid(l); }   // giữ ≤ 5 video trong bộ nhớ
    if (layers[i + 1] && layers[i + 1].vid) loadVid(layers[i + 1]);
    let prev = null, prevOp = 0, curOp = 1, prevTf = '', curTf = '', flash = 0;
    if (i > 0 && tr.type !== 'cut' && t - L.s.start < tr.duration) {
      const lin = clamp((t - L.s.start) / tr.duration), k = ease(tr.ease, lin);
      if (tr.type === 'dissolve') { prev = layers[i - 1]; prevOp = 1; curOp = k; }
      else if (tr.type === 'dip') { if (k < 0.5) { prev = layers[i - 1]; prevOp = 1 - 2 * k; curOp = 0; } else curOp = 2 * k - 1; }
      else if (tr.type === 'slide') { prev = layers[i - 1]; prevOp = 1; const dir = tr.dir === 'up' ? 'Y' : 'X', sg = tr.dir === 'right' ? -1 : 1, span = dir === 'X' ? W : H; curTf = `translate${dir}(${sg * (1 - k) * span}px)`; prevTf = `translate${dir}(${-sg * k * span * 0.4}px)`; }
      else if (tr.type === 'zoom') { prev = layers[i - 1]; prevOp = 1 - k; curOp = k; prevTf = `scale(${1 + 0.35 * k})`; curTf = `scale(${lerp(0.88, 1, k)})`; }
      else if (tr.type === 'flash') { if (lin < 0.5) { prev = layers[i - 1]; prevOp = 1; curOp = 0; } flash = 1 - Math.abs(lin - 0.5) * 2; }
    }
    for (const ft of L.s.flashAt || []) { const q = (t - ft) / 0.35; if (q >= 0 && q < 1) flash = Math.max(flash, 1 - q); }
    flashEl.style.opacity = flash * (P.look.flash ?? 0.85);
    layers.forEach((l, j) => { if (l !== L && l !== prev) l.el.style.display = 'none'; });
    if (prev) { prev.el.style.zIndex = 1; updateLayer(prev, t, prevOp, prevTf); }
    L.el.style.zIndex = 2; updateLayer(L, t, curOp, curTf);
    dustAt(t);

    if (comedyDrops.length) {
      const drop = comedyDrops.findLast(({ t: at }) => at <= t + 1e-6);
      const elapsed = drop ? t - drop.t : Infinity;
      const punch = drop && !drop.reaction && elapsed < 0.38;
      shotsEl.style.transform = punch ? `scale(${1 + 0.15 * (1 - ease('inOutSine', (elapsed - 0.075) / 0.305))})` : '';
      if (reactionEl) {
        const reaction = elapsed < 0.72 ? drop.reaction || '' : '';
        if (reactionEl.textContent !== reaction) reactionEl.textContent = reaction;
        reactionEl.style.opacity = reaction ? 1 - ease('inOutSine', (elapsed - 0.48) / 0.24) : 0;
      }
    }

    // phụ đề (nếu có)
    let cap = null;
    const caps = D.captions;
    if (caps.length) { let lo = 0, hi = caps.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (caps[mid].start <= t) lo = mid; else hi = mid - 1; } if (caps[lo].start <= t && t < caps[lo].end) cap = caps[lo]; }
    if (portrait) {
      if (phrase !== cap) {
        phrase = cap;
        highlighted = -1;
        phraseWords = (cap?.words || []).map(({ text }) => {
          const word = document.createElement('span');
          word.textContent = text;
          return word;
        });
        capSpan.replaceChildren(...(cap?.words ? phraseWords.flatMap((word, i) => i ? [' ', word] : [word]) : [cap?.text || '']));
      }
      if (cap?.words) {
        const next = cap.words.findLastIndex((word) => word.start <= t);
        if (next !== highlighted) {
          phraseWords[highlighted]?.classList.remove('active-word');
          phraseWords[next]?.classList.add('active-word');
          highlighted = next;
        }
      }
      capEl.style.opacity = cap ? 1 : 0;
      if (hook) hook.style.opacity = 1 - ease('out', (t - portrait.hookUntil) / 0.3);
    } else if (cap) {
      if (capText !== cap.text) { capSpan.textContent = cap.text; capText = cap.text; }
      const f = P.captions.fade; capEl.style.opacity = Math.min(clamp((t - cap.start) / f), clamp((cap.end - t) / f));
    } else { capEl.style.opacity = 0; if (capText !== '') { capSpan.textContent = ''; capText = ''; } }

    // nhãn preview (chỉ khi dùng placeholder/ước tính)
    const flag = D.mode === 'preview' ? L.s.flags[0] : null;
    badge.style.display = flag ? 'block' : 'none'; if (flag) badge.textContent = BADGE[flag];

    // fade từ/đến đen ở đầu và cuối video
    const a = P.timing.fadeIn ? 1 - ease('inOutSine', t / P.timing.fadeIn) : 0;
    const b = P.timing.fadeOut ? 1 - ease('inOutSine', (TOTAL - t) / P.timing.fadeOut) : 0;
    fadeEl.style.opacity = Math.max(a, b);
    overlaysAt(t);
    if (!window.__RENDER) updateReview(t);
  }

  /* ---------- tải font + ảnh ---------- */
  const settle0 = () => { const ps = pendingSeeks; pendingSeeks = []; return Promise.all([...active.map((i) => i.decode().catch(() => {})), ...ps]); };
  const settle = async () => { await settle0(); if (vidJustLoaded) { vidJustLoaded = false; renderAt(curT); await settle0(); } };
  const vidsReady = Promise.resolve();                         // video nạp lười theo shot (loadVid), chờ qua pendingSeeks/settle
  // dựng module đồ hoạ sau khi font sẵn sàng (module có thể đo chữ)
  const buildGfx = () => { for (const L of layers) if (L.mod && L.state === undefined) { try { L.state = L.mod.build(L.gfx, L.s.params || {}, GAPI, L.s) ?? null; } catch (e) { console.error(`graphic "${L.s.graphic}" (shot ${L.s.id}) lỗi build:`, e); L.mod = null; } } };
  const allText = JSON.stringify([D.shots.map((s) => [s.label, s.source, s.title, s.kicker, s.subtitle, s.items, s.markers, s.texts, s.callouts, s.params]), D.captions]);
  const sample = [...new Set('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,;:!?\'"’“”—–-…%&()/' + allText)].join('');
  const fontsReady = Promise.all(['400', '600', '700'].map((w) => document.fonts.load(`${w} 40px Inter`, sample))).then(() => Promise.all(((FN && FN.preload) || []).map((f) => document.fonts.load(f, sample)))).then(() => document.fonts.ready);
  const mediaReady = Promise.all(layers.filter((L) => L.media).flatMap((L) => Object.entries(L.media).map(([k, im]) => im.decode().catch(() => { console.error(`Không giải mã được media.${k} của shot ${L.s.id}`); delete L.media[k]; }))));
  const imgsReady = Promise.all(layers.filter((L) => L.img && !L.vid).map(async (L) => {
    try { await L.img.decode(); L.nat = { w: L.img.naturalWidth || 1920, h: L.img.naturalHeight || 1080 }; if (!L.img.naturalWidth) console.warn(`Ảnh không có kích thước tự nhiên (SVG thiếu width/height?): ${L.a.file} → giả định 1920×1080`); if (!L.wrap) { L.img.style.width = L.nat.w + 'px'; L.img.style.height = L.nat.h + 'px'; } }
    catch { console.error(`Không giải mã được ảnh: ${L.a.file}`); L.img.remove(); L.img = null; L.ph = placeholder(L.s, L.a); L.el.prepend(L.ph); }
    const depth = L.s.motion.depth;
    if (L.img && !L.wrap && depth) {
      const near = L.img.cloneNode();
      near.style.maskImage = depth.mask;
      L.img.after(near);
      try { await near.decode(); } catch { near.remove(); return; }
      L.img.classList.add('depth-background');
      L.near = near;
    }
  }));

  /* ---------- phát / xem thử ---------- */
  const rvBar = $('#rvBar'), rvTime = $('#rvTime'), rvPlay = $('#rvPlay');
  let playing = true, base = 0, startNow = null, scrubbing = false;
  function updateReview(t) { rvTime.textContent = `${t.toFixed(2)} / ${TOTAL.toFixed(2)}`; if (!scrubbing) rvBar.value = t; }
  rvBar.max = TOTAL;
  const seekTo = (x) => { base = x; startNow = null; renderAt(x); };
  if (!window.__RENDER) {
    rvPlay.onclick = () => { playing = !playing; rvPlay.textContent = playing ? '❚❚' : '▶'; base = curT; startNow = null; };
    rvBar.oninput = () => { scrubbing = true; seekTo(+rvBar.value); };
    rvBar.onchange = () => { scrubbing = false; };
    const fit = () => { const k = Math.min(innerWidth / W, (innerHeight - 56) / H); stage.style.transform = `scale(${k})`; stage.style.left = (innerWidth - W * k) / 2 + 'px'; };
    fit(); addEventListener('resize', fit);
  }
  const loop = (now) => {
    if (startNow == null) startNow = now - base * 1000;
    if (playing || window.__RENDER) renderAt(clamp((now - startNow) / 1000, 0, TOTAL));
    if (!window.__RENDER && curT >= TOTAL) { playing = false; rvPlay.textContent = '▶'; }
    window.requestAnimationFrame(loop);
  };

  /* ---------- hợp đồng với tools/render.mjs ---------- */
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = D.cues.map((c) => ({ id: c.id, start: c.start }));
  window.__quizReady = Promise.all([fontsReady, imgsReady, vidsReady, mediaReady]).then(() => { buildGfx(); renderAt(0); return settle(); });
  window.__quizPlay = () => { startNow = null; window.requestAnimationFrame(loop); };
  window.__snapTo = async (ms) => { renderAt(ms / 1000); await settle(); };
  // render.mjs gọi __stepTo (đồng hồ ảo) để dựng từng khung: chờ ảnh của khung đó giải mã xong rồi mới trả về
  if (window.__RENDER && typeof window.__stepTo === 'function') {
    const step = window.__stepTo;
    window.__stepTo = async (ms) => { await step(ms); await settle(); };
  }
  if (!window.__RENDER) {
    const q = new URLSearchParams(location.search).get('t');
    window.__quizReady.then(() => { if (q != null) { playing = false; rvPlay.textContent = '▶'; seekTo(+q); } window.__quizPlay(); });
  }

  /* ---------- SFX: tổng hợp offline từ công thức trong profile (seed cố định) ---------- */
  window.__quizAudio = async () => {
    const sr = 48000, recipes = P.sfx;
    let end = 0.5;
    for (const e of D.sfx) for (const st of recipes[e.id].steps) { const o = st.noise || st.tone; end = Math.max(end, e.t + (o.at || 0) + o.d + 0.25); }
    const ac = new OfflineAudioContext(1, Math.ceil(sr * end), sr);
    const master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    let ns = 20260101; const nr = () => { ns = (ns * 1664525 + 1013904223) >>> 0; return ns / 4294967296; };
    const tone = (t, o, g) => {
      const { f, d, to = null, type = 'sine', gain = 0.3, attack = 0.01 } = o, osc = ac.createOscillator(), gn = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t); if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(gain * g, t + attack); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(gn).connect(master); osc.start(t); osc.stop(t + d + 0.05);
    };
    const noise = (t, o, g) => {
      const { d, gain = 0.2, type = 'bandpass', f = 1000, to = null, q = 1, rise = 0 } = o;
      const len = Math.max(1, Math.floor(sr * d)), buf = ac.createBuffer(1, len, sr), dd = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      const gn = ac.createGain(), pk = gain * g;
      if (rise) { gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(pk, t + d * rise); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); }
      else { gn.gain.setValueAtTime(pk, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); }
      src.connect(fl).connect(gn).connect(master); src.start(t);
    };
    for (const e of D.sfx) {
      const r = recipes[e.id];
      for (const st of r.steps) { if (st.noise) noise(e.t + (st.noise.at || 0), st.noise, r.gain * e.g); else tone(e.t + (st.tone.at || 0), st.tone, r.gain * e.g); }
    }
    const buf = await ac.startRendering(), n = buf.length, ch = buf.getChannelData(0);
    const bytes = new Uint8Array(44 + n * 2), dv = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * 2, true);
    for (let i = 0, o = 44; i < n; i++, o += 2) { const v = Math.max(-1, Math.min(1, ch[i])); dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);   // luôn trả WAV hợp lệ (im lặng 0.5s nếu không có SFX) – render.mjs --audio-only không chấp nhận null
  };
})();
