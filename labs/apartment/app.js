/* Bộ dựng video căn hộ từ ảnh thật — 9:16, 1080×1920.
   Dữ liệu: window.QUIZ_DATA (manifest, xem .claude/skills/make-apartment-short/references/input-and-presets.md).
   Hợp đồng với tools/render.mjs: __quizReady, __quizTotalSeconds, __quizTimeline, __quizPlay, __quizAudio, __stepTo (bọc), __snapTo, QUIZ_DATA.audio.
   renderAt(t) là hàm thuần của t: seek tiến/lùi tới cùng mốc cho cùng hình. Không GSAP, không Date/Math.random.
   Chuyển động chỉ dùng transform/opacity (không display:none, chuyển cảnh không dùng clip-path) để mượt khi xem trực tiếp. */
(() => {
  'use strict';
  const D = window.QUIZ_DATA, G = window.AptGeo, PROFILES = window.APT_PROFILES;
  const RENDER = !!window.__RENDER;
  const Q = new URLSearchParams(location.search);
  const W = 1080, H = 1920;
  const ZONE = { x0: 72, x1: 960, y0: 150, y1: 1540 };     // vùng đọc cho chữ quan trọng; ảnh/trang trí được tràn khung. Đáy ~380px không chứa thông tin quyết định.
  const TW = ZONE.x1 - ZONE.x0;                              // 888
  const TRACK = { x0: 72, x1: 1008, y: 1800 };
  const clamp = G.clamp;
  const E = {
    out: (x) => 1 - Math.pow(1 - x, 3),
    out4: (x) => 1 - Math.pow(1 - x, 4),
    inout: (x) => 0.5 - Math.cos(Math.PI * x) / 2,         // sine: mượt hơn cubic, không dồn chuyển động vào vài khung
  };
  const seg = (t, a, d) => clamp((t - a) / d, 0, 1);
  const pad2 = (n) => String(n).padStart(2, '0');
  const $ = (s) => document.querySelector(s);
  const fail = (msg) => { throw new Error(msg); };
  const REPORT = { issues: [], photos: [], callouts: [], scenes: [] };
  window.__aptReport = REPORT;
  const issue = (level, msg) => { REPORT.issues.push({ level, msg }); if (level === 'error') console.error('[apartment] ' + msg); };

  /* ---------- manifest ---------- */
  if (!D) throw new Error('Không nạp được file dữ liệu (window.QUIZ_DATA trống). Kiểm tra tham số ?data=');
  const OUT = D.output || {};
  const DUR = Number(OUT.duration);
  window.__quizTotalSeconds = DUR;
  window.__quizTimeline = (D.scenes || []).map((s) => ({ id: s.id, start: s.start }));
  D.audio = D.audio || {};                                                  // render.mjs đọc QUIZ_DATA.audio (music/voice)
  const MODE = D.mode || 'demo';                                            // 'draft' cho phép placeholder khi thiếu ảnh; còn lại bắt buộc đủ ảnh
  const stage = $('#stage');
  const ROOT_URL = new URL('../../', location.href);                           // đường dẫn trong manifest tính từ gốc repo
  const urlOf = (f) => new URL(f, ROOT_URL).href;
  const DEFAULT_TR = 0.8;                                                   // chuyển cảnh mặc định (giây)
  const LEAD = 0.35;                                                        // nội dung cảnh mới bắt đầu hiện sớm khi cảnh trượt gần tới

  function validate() {
    if ((Q.get('format') || 'shorts') !== 'shorts') fail('Bộ dựng căn hộ v1 chỉ hỗ trợ khổ dọc: dùng --formats=shorts');
    if (D.version !== 1) fail('manifest.version phải là 1');
    if (OUT.width !== W || OUT.height !== H) fail(`output phải là ${W}×${H} (nhận ${OUT.width}×${OUT.height})`);
    if (!(DUR > 0)) fail('output.duration phải > 0');
    if (!PROFILES[D.profile]) fail(`Không có profile "${D.profile}" (có: ${Object.keys(PROFILES).join(', ')})`);
    if (!Array.isArray(D.assets) || !D.assets.length) fail('manifest.assets rỗng: cần ít nhất 1 ảnh');
    if (!Array.isArray(D.scenes) || !D.scenes.length) fail('manifest.scenes rỗng');
    let prev = 0;
    D.scenes.forEach((s, i) => {
      if (!s.id) fail(`Cảnh #${i + 1} thiếu id`);
      if (Math.abs(s.start - prev) > 1e-6) fail(`Cảnh "${s.id}" bắt đầu ${s.start}s nhưng cảnh trước kết thúc ${prev}s: timeline phải liên tục từ 0 đến ${DUR}s`);
      if (!(s.end > s.start)) fail(`Cảnh "${s.id}": end phải lớn hơn start`);
      prev = s.end;
    });
    if (Math.abs(prev - DUR) > 1e-6) fail(`Cảnh cuối kết thúc ${prev}s nhưng duration là ${DUR}s`);
  }

  /* ---------- tài nguyên ---------- */
  const assets = {};
  const loadImg = async (url) => { const img = new Image(); img.decoding = 'async'; img.src = url; await img.decode(); if (!img.naturalWidth) throw new Error('ảnh rỗng'); return img; };
  function placeholderUrl() { const c = document.createElement('canvas'); c.width = 64; c.height = 48; return c.toDataURL(); }
  async function loadAssets(brand) {
    const used = new Set(D.scenes.flatMap((s) => [s.asset, s.contextAsset].filter(Boolean)));
    for (const id of used) if (!D.assets.find((a) => a.id === id)) fail(`Cảnh dùng ảnh "${id}" nhưng manifest.assets không khai báo`);
    await Promise.all(D.assets.map(async (a) => {
      try {
        const img = await loadImg(urlOf(a.file));
        assets[a.id] = { id: a.id, ok: true, url: img.src, w: img.naturalWidth, h: img.naturalHeight, adjust: a.adjust, file: a.file };
      } catch (e) {
        if (!used.has(a.id)) { issue('warn', `Ảnh "${a.id}" (${a.file}) không tải được nhưng chưa cảnh nào dùng`); return; }
        if (MODE === 'draft') { issue('warn', `Ảnh "${a.id}" (${a.file}) không tải được: dùng placeholder (chế độ draft)`); assets[a.id] = { id: a.id, ok: false, url: placeholderUrl(), w: a.w || 2568, h: a.h || 1926, file: a.file }; return; }
        fail(`Ảnh "${a.id}" không tải được hoặc hỏng: ${a.file}`);
      }
    }));
    if (brand && brand.emblem) {
      try { brand._img = (await loadImg(urlOf(brand.emblem))).src; }
      catch (e) { if (MODE === 'draft') { issue('warn', `Biểu trưng ${brand.emblem} không tải được: bỏ qua (draft)`); brand.emblem = null; } else fail(`Biểu trưng không tải được: ${brand.emblem}`); }
    }
  }

  /* ---------- tiện ích dựng DOM ---------- */
  const div = (cls, parent, css) => { const d = document.createElement('div'); if (cls) d.className = cls; else d.style.position = 'absolute'; if (css) Object.assign(d.style, css); if (parent) parent.append(d); return d; };   // div không class = lớp trang trí tuyệt đối
  const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight']);
  const px = (o) => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'number' && !UNITLESS.has(k) ? o[k] + 'px' : o[k]; return r; };
  const linesOf = (v) => (Array.isArray(v) ? v : String(v == null ? '' : v).split('\n')).filter((s) => s !== '');
  const f2 = (n) => n.toFixed(2);

  /* ---------- dựng cảnh ---------- */
  let profile, brand;
  const SC = [];

  function newCtx(sc, i) {
    const th = profile.themes[sc.theme || 'dark'] || fail(`Cảnh "${sc.id}": theme "${sc.theme}" không có (dark|light)`);
    const layer = div('layer', stage, { background: th.bg, zIndex: i + 1, fontFamily: profile.fonts.sans, visibility: 'hidden' });
    return { sc, i, th, layer, anims: [], guards: [], start: sc.start, end: sc.end, dur: sc.end - sc.start, id: sc.id };
  }
  const guard = (c, label, el, critical = true) => c.guards.push({ label, el, critical });
  const fadeUp = (c, el, delay, dur = 0.7, dy = 28) => c.anims.push((lt) => { const p = E.out(seg(lt, delay, dur)); el.style.opacity = p; el.style.transform = `translate3d(0,${f2((1 - p) * dy)}px,0)`; });

  function addBrand(c) {
    if (!brand) return;
    const b = div('brand', c.layer, px({ left: ZONE.x0, top: 150 }));
    if (brand.emblem) { const im = new Image(); im.decoding = 'sync'; im.alt = ''; im.src = brand._img; b.append(im); }
    const n = div('brand-name', b, { color: c.th.text, fontFamily: profile.fonts.brand });
    n.textContent = brand.name;
    if (brand.sub) { const s = document.createElement('small'); s.textContent = brand.sub; s.style.color = c.th.brandSub; s.style.fontFamily = profile.fonts.sans; n.append(s); }
    if (c.i === 0) c.anims.push((lt) => { b.style.opacity = E.out(seg(lt, 0.1, 0.7)); }); else b.style.opacity = 1;
  }

  /* Chân khung: số cảnh + mã bộ ảnh + thanh tiến độ toàn video (vùng đáy, không chứa thông tin quyết định) */
  function addFooter(c) {
    const track = div('', c.layer, px({ left: TRACK.x0, top: TRACK.y, width: TRACK.x1 - TRACK.x0, height: 3, background: c.th.text, opacity: 0.18 }));
    const fill = div('', c.layer, px({ left: TRACK.x0, top: TRACK.y, width: TRACK.x1 - TRACK.x0, height: 3, background: `linear-gradient(90deg,${c.th.rail[0]},${c.th.rail[1]})`, transformOrigin: '0 50%' }));
    const l = div('folio', c.layer, px({ left: TRACK.x0, top: TRACK.y + 26, color: c.th.kicker }));
    l.textContent = `${pad2(c.i + 1)} / ${pad2(D.scenes.length)}`;
    const code = D.listing && D.listing.assetSetCode;
    let r = null; if (code) { r = div('folio', c.layer, px({ right: W - TRACK.x1, top: TRACK.y + 26, color: c.th.sub })); r.textContent = code; }
    c.anims.push((lt, t) => {
      const a = c.i === 0 ? E.out(seg(lt, 0.4, 0.8)) : 1;
      track.style.opacity = 0.18 * a; fill.style.opacity = a; l.style.opacity = a; if (r) r.style.opacity = a;
      fill.style.transform = `scaleX(${clamp(t / DUR, 0, 1).toFixed(5)})`;
    });
  }

  function addRail(c, x, y, w, delay = 0.2) {
    const r = div('rail', c.layer, px({ left: x, top: y, width: w, background: `linear-gradient(90deg,${c.th.rail[0]},${c.th.rail[1]})` }));
    c.anims.push((lt) => { r.style.transform = `scaleX(${E.out4(seg(lt, delay, 0.9)).toFixed(4)})`; });
    return r;
  }

  const scrim = (c, css) => div('', c.layer, Object.assign({ position: 'absolute', left: '0px', width: W + 'px', zIndex: 2, pointerEvents: 'none' }, css));
  const rgba = (rgb, a) => `rgba(${rgb},${a})`;

  function addKicker(c, text, y, delay) {
    const k = div('kicker', c.layer, px({ left: ZONE.x0, top: y, color: c.th.kicker, whiteSpace: 'nowrap' }));
    k.textContent = text; fadeUp(c, k, delay, 0.6, 16); guard(c, 'kicker', k, false); return k;
  }
  function addSmall(c, text, y, delay) {
    const k = div('smallprint', c.layer, px({ left: ZONE.x0, top: y, color: c.th.sub }));
    k.textContent = text; fadeUp(c, k, delay, 0.6, 12); return k;
  }

  /* Tiêu đề nhiều dòng, mỗi dòng trượt lên từ sau mặt nạ; tự thu cỡ chữ (không dưới minSize) cho vừa; trả handle .place(y) */
  function addHeadline(c, lines, { x = ZONE.x0, w = TW, size = 124, minSize = 76, delay = 0.45 } = {}) {
    const el = div('headline', c.layer, px({ left: x, top: 0, width: w, color: c.th.text, fontSize: size }));
    const spans = lines.map((ln, k) => { const l = div('line', el); const s = document.createElement('span'); s.textContent = ln; if (k === c.sc.accentLine) s.style.color = c.th.em; l.append(s); return { l, s }; });
    const widest = () => Math.max(...spans.map((o) => o.s.offsetWidth));
    let s = size; while (widest() > w && s > minSize) { s -= 2; el.style.fontSize = s + 'px'; }
    if (widest() > w + 1) issue('error', `Cảnh "${c.id}": tiêu đề "${lines.join(' / ')}" rộng hơn ${w}px ngay cả ở cỡ tối thiểu ${minSize}px: rút ngắn chữ`);
    else if (s < size) issue('info', `Cảnh "${c.id}": tiêu đề tự thu ${size}→${s}px cho vừa`);
    const h = { el, height: el.offsetHeight, bottom: 0, place(y) { el.style.top = y + 'px'; this.bottom = y + this.height; return this; } };
    c.anims.push((lt) => spans.forEach((o, k) => { const p = E.out4(seg(lt, delay + k * 0.14, 1.0)); o.s.style.transform = `translate3d(0,${f2((1 - p) * 118)}%,0)`; }));
    guard(c, 'tiêu đề', el);
    return h;
  }

  function addCaption(c, text, { x = ZONE.x0, w = TW, size = 48, delay = 1.0 } = {}) {
    const el = div('caption', c.layer, px({ left: x, top: 0, width: w, fontSize: size, color: c.th.sub, opacity: 0 }));
    linesOf(text).forEach((t, k) => { if (k) el.append(document.createElement('br')); el.append(document.createTextNode(t)); });
    const h = { el, height: el.offsetHeight, bottom: 0, place(y) { el.style.top = y + 'px'; this.bottom = y + this.height; return this; } };
    fadeUp(c, el, delay, 0.7, 20); guard(c, 'caption', el);
    return h;
  }

  /* Thông số thương mại — chỉ hiện mục người dùng đã cung cấp (khác null) và khi cảnh bật showFacts */
  function addFacts(c, y, delay) {
    const L = D.listing || {}, items = [];
    if (L.price != null) items.push([String(L.price), 'Giá']);
    if (L.areaM2 != null) items.push([`${L.areaM2} m²`, 'Diện tích']);
    if (L.bedrooms != null) items.push([String(L.bedrooms), 'Phòng ngủ']);
    if (L.bathrooms != null) items.push([String(L.bathrooms), 'Phòng tắm']);
    if (!c.sc.showFacts || !items.length) return null;
    const el = div('facts', c.layer, px({ left: ZONE.x0, top: y, opacity: 0 }));
    for (const [v, lab] of items) { const f = div('fact', el); const b = document.createElement('b'); b.textContent = v; b.style.color = c.th.text; const s = document.createElement('small'); s.textContent = lab; s.style.color = c.th.kicker; f.append(b, s); }
    fadeUp(c, el, delay, 0.7, 16); guard(c, 'thông số', el);
    return { el, bottom: y + el.offsetHeight };
  }

  const aspectOf = (A, crop) => { const cr = crop || [0, 0, 1, 1]; return (A.w * (cr[2] - cr[0])) / (A.h * (cr[3] - cr[1])); };

  /* Khung ảnh: bố cục (box), fit/crop/focal, pan/zoom (+ drift: trượt tiêu điểm trong ảnh rộng), kiểu reveal, chiếu anchor */
  function addPhoto(c, o) {
    const A = assets[o.asset] || fail(`Cảnh "${c.id}": ảnh "${o.asset}" chưa nạp`);
    const wrap = div('photo' + (A.ok ? '' : ' ph'), c.layer, px({ left: o.x, top: o.y, width: o.w, height: o.h, zIndex: o.z == null ? 1 : o.z }));
    const crop = o.crop || null;
    const motion = o.motion === false ? { from: 1, to: 1 } : Object.assign({ from: 1, to: 1.08 }, o.motion || {});
    const fit = o.fit || 'cover', f0 = (motion.drift && motion.drift[0]) || o.focal || [0.5, 0.5];
    const L = G.layoutImage({ srcW: A.w, srcH: A.h, box: { w: o.w, h: o.h }, fit, focal: f0, crop });
    let pan = motion.pan || [0, 0];
    if (motion.drift && fit === 'cover') { const L1 = G.layoutImage({ srcW: A.w, srcH: A.h, box: { w: o.w, h: o.h }, fit, focal: motion.drift[1], crop }); pan = [L1.ox - L.ox, L1.oy - L.oy]; }
    const org = motion.origin || L.origin;
    const mo = { from: motion.from, to: motion.to, pan, origin: org };
    const img = new Image(); img.decoding = 'sync'; img.alt = ''; img.src = A.url;
    Object.assign(img.style, px({ width: L.dw, height: L.dh, left: L.ox, top: L.oy }), { transformOrigin: `${org[0] - L.ox}px ${org[1] - L.oy}px` });
    if (A.adjust) img.style.filter = `brightness(${A.adjust.brightness ?? 1}) contrast(${A.adjust.contrast ?? 1}) saturate(${A.adjust.saturate ?? 1})`;
    wrap.append(img);
    if (!A.ok) { const lab = div('ph-label', wrap); lab.textContent = `THIẾU ẢNH\n${A.file}`; lab.style.whiteSpace = 'pre-line'; }
    const rv = Object.assign({ dir: 'down', delay: 0.15, dur: 1.0, settle: 0.1 }, o.reveal || {});
    const settle = (lt) => (rv.dir === 'none' ? 1 : 1 + rv.settle * (1 - E.out4(seg(lt, rv.delay, rv.dur + 0.5))));
    const stateAt = (lt) => { const m = G.motionAt(mo, lt / c.dur); m.z *= settle(lt); return m; };
    const project = (u, v, lt) => G.project(L, u, v, stateAt(lt));
    c.anims.push((lt) => {
      const st = stateAt(lt);
      img.style.transform = `translate3d(${f2(st.px)}px,${f2(st.py)}px,0) scale(${st.z.toFixed(5)})`;
      const p = rv.dir === 'none' ? 1 : E.out4(seg(lt, rv.delay, rv.dur));
      wrap.style.opacity = rv.dir === 'fade' ? p : (p > 0 ? 1 : 0);
      const r = ((1 - p) * 100).toFixed(2);
      wrap.style.clipPath = rv.dir === 'none' || rv.dir === 'fade' || p >= 1 ? 'none' : rv.dir === 'right' ? `inset(0 ${r}% 0 0)` : rv.dir === 'up' ? `inset(${r}% 0 0 0)` : `inset(0 0 ${r}% 0)`;
    });
    REPORT.photos.push({ scene: c.id, asset: o.asset, fit: L.fit, box: { x: o.x, y: o.y, w: o.w, h: o.h }, visibleStart: G.visible(L, G.motionAt(mo, 0)), visibleEnd: G.visible(L, stateAt(c.dur)), cropLoss: 1 - (o.w * o.h) / (L.dw * L.dh) });
    return { wrap, L, stateAt, project, visibleAt: (lt) => G.visible(L, stateAt(lt)) };
  }

  /* Callout: số trên ảnh (bám pan/zoom, có vòng xung) + chú giải xếp theo số trong panel; tối đa 2 cùng lúc */
  const ROW = 96;
  function addCallouts(c, photo, { x, y, w }) {
    const list = (c.sc.callouts || []).map((co, k) => Object.assign({}, co, { n: k + 1 }));
    if (!list.length) return { slots: 0, height: 0 };
    const slots = maxConcurrent(list);
    if (slots > 2) issue('error', `Cảnh "${c.id}": có lúc hiện ${slots} nhãn cùng lúc, tối đa 2: dời thời điểm hiện hoặc bớt nhãn`);
    for (const co of list) {
      if (!(co.anchor && co.anchor.length === 2 && co.show && co.show.length === 2)) fail(`Cảnh "${c.id}": callout "${co.text}" cần anchor [x,y] và show [bắt đầu, kết thúc]`);
      co.m = div('marker', photo.wrap, { background: profile.marker.bg, borderColor: profile.marker.border, color: profile.marker.text, opacity: 0, zIndex: 5 });
      co.m.textContent = pad2(co.n);
      co.pulse = div('pulse', co.m, { borderColor: profile.marker.border });
      co.row = div('legend-row', c.layer, px({ left: x, top: y, width: w, opacity: 0, color: c.th.text }));
      const b = document.createElement('b'); b.textContent = pad2(co.n); b.style.color = c.th.num; const sp = document.createElement('span'); sp.textContent = co.text; co.row.append(b, sp);
      guard(c, `chú giải "${co.text}"`, co.row);
      const inside = (lt) => { const p = photo.project(co.anchor[0], co.anchor[1], lt); return p.x >= 44 && p.y >= 44 && p.x <= photo.L.box.w - 44 && p.y <= photo.L.box.h - 44; };
      const t0 = co.show[0] - c.start, t1 = co.show[1] - c.start;
      const ok = [t0, (t0 + t1) / 2, t1].every(inside);
      REPORT.callouts.push({ scene: c.id, text: co.text, anchor: co.anchor, show: co.show, inside: ok });
      if (!ok) issue('error', `Cảnh "${c.id}": anchor callout "${co.text}" [${co.anchor}] nằm ngoài (hoặc sát mép) vùng ảnh nhìn thấy: chỉnh anchor/crop/zoom`);
    }
    c.anims.push((lt, t) => {
      let rank = 0;                                               // dòng chú giải xếp theo số; dòng phía trên biến mất thì các dòng dưới trượt lên mượt
      for (const co of list) {
        const [a, b] = co.show;
        if (t < a || t > b) { co.m.style.opacity = 0; co.row.style.opacity = 0; continue; }
        const inn = E.out(seg(t, a, 0.35)), al = Math.min(inn, 1 - seg(t, b - 0.25, 0.25));
        const p = photo.project(co.anchor[0], co.anchor[1], lt);
        co.m.style.transform = `translate3d(${f2(p.x)}px,${f2(p.y)}px,0) scale(${(0.5 + 0.5 * inn).toFixed(3)})`;
        co.m.style.opacity = al;
        const ph = ((t - a) % 1.6) / 1.6;                           // vòng xung lặp
        co.pulse.style.transform = `scale(${(1 + ph * 0.9).toFixed(3)})`; co.pulse.style.opacity = (0.7 * (1 - ph) * inn).toFixed(3);
        co.row.style.transform = `translate3d(${f2((inn - 1) * 30)}px,${f2(rank * ROW)}px,0)`; co.row.style.opacity = al; rank += al;
      }
    });
    return { slots, height: slots * ROW - 24 };
  }

  const sceneLines = (c) => linesOf(c.sc.headline);
  const hSize = (c, d) => c.sc.headlineSize || d;
  const driftOf = (sc, d) => sc.motion || d;

  const PRESETS = {
    /* Mở đầu: ảnh phủ toàn khung, lớp phủ màu, tiêu đề lớn ở dưới */
    'hero-reveal'(c) {
      const sc = c.sc, v = c.th.veil;
      const ph = addPhoto(c, { asset: sc.asset, x: 0, y: 0, w: W, h: H, fit: 'cover', focal: sc.focal || [0.5, 0.5], crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.1 }), reveal: { dir: 'fade', delay: 0, dur: 1.4, settle: 0.16 } });
      scrim(c, { top: '0px', height: '560px', background: `linear-gradient(180deg,${rgba(v, 0.82)},${rgba(v, 0)})` });
      scrim(c, { top: '640px', height: (H - 640) + 'px', background: `linear-gradient(180deg,${rgba(v, 0)} 0%,${rgba(v, 0.86)} 38%,${rgba(v, 0.96)} 100%)` });
      addBrand(c);
      const h = addHeadline(c, sceneLines(c), { size: hSize(c, 128), delay: 0.7 });
      const hy = 1380 - h.height; h.place(hy);
      if (sc.kicker) addKicker(c, sc.kicker, hy - 76, 0.5);
      addRail(c, ZONE.x0, 1412, TW, 0.5);
      if (sc.smallprint) addSmall(c, sc.smallprint, 1456, 1.6);
      addFooter(c);
      return ph;
    },

    /* Toàn cảnh: tiêu đề + ảnh rộng cao hết cỡ, trượt tiêu điểm qua ảnh (tiêu đề trên hoặc dưới) */
    'editorial-wide'(c) {
      const sc = c.sc, v = c.th.veil, pos = sc.titlePos || 'top';
      if (pos === 'bottom') {
        const h = addHeadline(c, sceneLines(c), { size: hSize(c, 128), delay: 0.6 });
        const cap = sc.caption ? addCaption(c, sc.caption, { delay: 1.2 }) : null;
        const photoH = Math.min(sc.photoH || 1110, ZONE.y1 - 62 - h.height - (cap ? cap.height + 18 : 0) - (sc.showFacts ? 130 : 0));   // chữ phải nằm trong vùng đọc
        const ph = addPhoto(c, { asset: sc.asset, x: 0, y: 0, w: W, h: photoH, fit: 'cover', focal: sc.focal || [0.5, 0.5], crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.08 }), reveal: { dir: sc.revealDir || 'fade', delay: 0, dur: 1.2, settle: 0.1 } });
        scrim(c, { top: '0px', height: '480px', background: `linear-gradient(180deg,${rgba(v, 0.8)},${rgba(v, 0)})` });
        addBrand(c);
        addRail(c, 0, photoH, W, 0.3);
        h.place(photoH + 62); if (cap) cap.place(h.bottom + 18);
        if (sc.showFacts) addFacts(c, (cap ? cap.bottom : h.bottom) + 30, 1.4);
        addFooter(c);
        return ph;
      }
      addBrand(c);
      let y = 306; if (sc.kicker) { addKicker(c, sc.kicker, 270, 0.2); y = 344; }
      const h = addHeadline(c, sceneLines(c), { size: hSize(c, 124), delay: 0.5 }).place(y);
      const cap = sc.caption ? addCaption(c, sc.caption, { delay: 1.0 }).place(h.bottom + 14) : null;
      const top = (cap ? cap.bottom : h.bottom) + 46, bot = sc.photoBottom || 1710;
      const ph = addPhoto(c, { asset: sc.asset, x: 0, y: top, w: W, h: bot - top, fit: 'cover', focal: sc.focal || [0.5, 0.5], crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.08 }), reveal: { dir: sc.revealDir || 'right', delay: 0.15, dur: 1.1 } });
      addRail(c, 0, top, W, 0.3);
      if (sc.showFacts) { scrim(c, { top: (bot - 360) + 'px', height: '360px', background: `linear-gradient(180deg,${rgba(v, 0)},${rgba(v, 0.9)})` }); addFacts(c, bot - 190, 1.5); }
      addFooter(c);
      return ph;
    },

    /* Ảnh toàn chiều rộng + điểm số bám ảnh + chú giải lớn bên dưới */
    'indexed-features'(c) {
      const sc = c.sc; addBrand(c);
      const A = assets[sc.asset];
      let y = 306; if (sc.kicker) { addKicker(c, sc.kicker, 270, 0.2); y = 344; }
      const h = addHeadline(c, sceneLines(c), { size: hSize(c, 124), delay: 0.45 }).place(y);
      const cap = sc.caption ? addCaption(c, sc.caption, { delay: 1.0 }).place(h.bottom + 14) : null;
      const top = (cap ? cap.bottom : h.bottom) + 44;
      const slots = Math.min(2, Math.max(1, maxConcurrent(sc.callouts || [])));
      const legendH = slots * ROW - 24;
      const avail = ZONE.y1 - top - 40 - legendH;
      const b = { w: W, h: Math.min(avail, W / aspectOf(A, sc.crop)) };   // luôn tràn ngang; thiếu chỗ thì cắt bớt chiều cao
      const ph = addPhoto(c, { asset: sc.asset, x: 0, y: top, w: b.w, h: b.h, fit: 'cover', focal: sc.focal, crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.07 }), reveal: { dir: 'right', delay: 0.15, dur: 1.1 } });
      addRail(c, 0, top + b.h, W, 0.3);
      addCallouts(c, ph, { x: ZONE.x0, y: top + b.h + 40, w: TW });
      addFooter(c);
      return ph;
    },

    /* Crop dọc lớn + ảnh toàn cảnh nhỏ từ cùng file (hai cách nhìn, không phải góc mới) */
    'detail-split'(c) {
      const sc = c.sc, CA = assets[sc.contextAsset || sc.asset]; addBrand(c);
      let y = 306; if (sc.kicker) { addKicker(c, sc.kicker, 270, 0.2); y = 344; }
      const h = addHeadline(c, sceneLines(c), { size: hSize(c, 112), delay: 0.5 }).place(y);
      const cap = sc.caption ? addCaption(c, sc.caption, { delay: 1.0 }).place(h.bottom + 14) : null;
      const top = (cap ? cap.bottom : h.bottom) + 46, bot = 1710, bigW = sc.bigWidth || W;
      const big = addPhoto(c, { asset: sc.asset, x: 0, y: top, w: bigW, h: bot - top, fit: 'cover', focal: sc.focal || [0.5, 0.5], crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.1 }), reveal: { dir: 'right', delay: 0.15, dur: 1.1 } });
      const cw = sc.contextWidth || 500, cb = G.fitBox(aspectOf(CA, null), cw, 9999), cx = W - cb.w, cy = bot - cb.h;
      const ring = div('', c.layer, px({ left: cx - 14, top: cy - 14, width: cb.w + 14, height: cb.h + 14, background: c.th.bg, zIndex: 2, opacity: 0 }));   // viền cùng màu nền tách ảnh nhỏ khỏi ảnh lớn
      c.anims.push((lt) => { ring.style.opacity = E.out(seg(lt, 0.65, 0.25)); });
      const ctx = addPhoto(c, { asset: sc.contextAsset || sc.asset, x: cx, y: cy, w: cb.w, h: cb.h, fit: 'contain', motion: false, reveal: { dir: 'down', delay: 0.7, dur: 0.9, settle: 0 }, z: 3 });
      if (!sc.contextAsset || sc.contextAsset === sc.asset) {           // khung vàng mảnh: vùng crop lớn nằm ở đâu trong toàn ảnh
        const ind = div('', ctx.wrap, { position: 'absolute', border: `3px solid ${c.th.em}`, zIndex: 3, boxSizing: 'border-box', opacity: 0 });
        c.anims.push((lt) => { const vv = big.visibleAt(lt); Object.assign(ind.style, px({ left: vv[0] * cb.w, top: vv[1] * cb.h, width: (vv[2] - vv[0]) * cb.w, height: (vv[3] - vv[1]) * cb.h })); ind.style.opacity = E.out(seg(lt, 1.4, 0.6)); });
      }
      addRail(c, 0, top, W, 0.3);
      addFooter(c);
      return big;
    },

    /* Kết: ảnh nền + lớp phủ màu, thương hiệu, lời mời, CTA, liên hệ (nếu có) */
    'brand-close'(c) {
      const sc = c.sc, v = c.th.veil;
      const bg = addPhoto(c, { asset: sc.asset, x: 0, y: 0, w: W, h: H, fit: 'cover', focal: sc.focal || [0.5, 0.5], crop: sc.crop, motion: driftOf(sc, { from: 1, to: 1.1 }), reveal: { dir: 'none' } });
      const veil = scrim(c, { top: '0px', height: H + 'px', background: `linear-gradient(180deg,${rgba(v, 0.9)} 0%,${rgba(v, 0.74)} 45%,${rgba(v, 0.96)} 88%)` });
      c.anims.push((lt) => { veil.style.opacity = E.out(seg(lt, 0.0, 1.0)); });
      addBrand(c);
      addRail(c, ZONE.x0, 360, TW, 0.5);
      const h = addHeadline(c, sceneLines(c), { size: hSize(c, 132), delay: 0.9 }).place(sc.headlineY || 560);
      let yy = h.bottom;
      if (sc.caption) { const cap = addCaption(c, sc.caption, { delay: 1.5 }).place(yy + 36); yy = cap.bottom; }
      const f = addFacts(c, yy + 40, 1.6); if (f) yy = f.bottom;
      const ctaTop = Math.max(sc.ctaY || 1160, yy + 70);
      const cg = profile.cta, ctaText = sc.cta || D.cta || 'Nhắn tin để tìm hiểu thêm';
      const cta = div('cta', c.layer, px({ left: ZONE.x0, top: ctaTop, width: TW, minHeight: 176, background: `linear-gradient(110deg,${cg.bg[0]},${cg.bg[1]})`, color: cg.text, opacity: 0 }));
      const ct = document.createElement('span'); ct.textContent = ctaText;
      const ar = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); ar.setAttribute('viewBox', '0 0 40 40'); ar.setAttribute('width', '60'); ar.setAttribute('height', '60');
      ar.innerHTML = '<path d="M9 31 31 9M13 9h18v18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square"/>';
      cta.append(ct, ar);
      const CTA_AT = 1.5, CTA_DUR = 0.7;
      c.anims.push((lt) => { const p = E.out4(seg(lt, CTA_AT, CTA_DUR)); cta.style.opacity = p; cta.style.transform = `translate3d(0,${f2((1 - p) * 40)}px,0)`; });
      guard(c, 'CTA', cta); REPORT.cta = { scene: c.id, doneAt: c.start + CTA_AT + CTA_DUR };
      let by = ctaTop + cta.offsetHeight;
      const contacts = linesOf(D.listing && D.listing.contact);
      if (contacts.length) {
        const ce = div('contact', c.layer, px({ left: ZONE.x0, top: by + 36, width: TW, color: c.th.text, opacity: 0 }));
        contacts.forEach((t, k) => { if (k) ce.append(document.createElement('br')); ce.append(document.createTextNode(t)); });
        fadeUp(c, ce, CTA_AT + 0.3, 0.6, 16); guard(c, 'liên hệ', ce); by = by + 36 + ce.offsetHeight;
      }
      if (sc.smallprint) addSmall(c, sc.smallprint, by + 46, 2.0);
      addFooter(c);
      return bg;
    },
  };

  function maxConcurrent(list) {
    const ev = []; for (const co of list) { ev.push([co.show[0], 1], [co.show[1], -1]); }
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);       // kết thúc trước khi bắt đầu nếu cùng mốc
    let cur = 0, mx = 0; for (const [, d] of ev) { cur += d; mx = Math.max(mx, cur); }
    return mx;
  }

  /* Kiểm tra bố cục sau khi dựng: chữ tràn ngang, ra ngoài vùng đọc, chồng nhau */
  function audit(c) {
    const rects = [];
    for (const g of c.guards) {
      const el = g.el, r = { label: g.label, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
      if (el.scrollWidth > el.clientWidth + 1) issue('error', `Cảnh "${c.id}": ${g.label} tràn ngang (${el.scrollWidth}px > ${el.clientWidth}px): rút ngắn chữ`);
      if (!g.critical) continue;
      if (r.y + r.h > ZONE.y1 + 2) issue('error', `Cảnh "${c.id}": ${g.label} chạm đáy ${Math.round(r.y + r.h)}px, vượt vùng đọc (${ZONE.y1}px)`);
      if (r.x + r.w > ZONE.x1 + 2 || r.x < ZONE.x0 - 2) issue('error', `Cảnh "${c.id}": ${g.label} ra ngoài lề ${ZONE.x0}–${ZONE.x1}px`);
      for (const o of rects) if (r.x < o.x + o.w - 4 && o.x < r.x + r.w - 4 && r.y < o.y + o.h - 4 && o.y < r.y + r.h - 4 && !(g.label.startsWith('chú giải') && o.label.startsWith('chú giải'))) issue('error', `Cảnh "${c.id}": ${g.label} chồng lên ${o.label}`);
      rects.push(r);
    }
  }

  function build() {
    D.scenes.forEach((sc, i) => {
      const c = newCtx(sc, i);
      const P = PRESETS[sc.preset] || fail(`Cảnh "${sc.id}": preset "${sc.preset}" không tồn tại (có: ${Object.keys(PRESETS).join(', ')})`);
      if (!assets[sc.asset]) fail(`Cảnh "${sc.id}" thiếu asset hợp lệ (asset="${sc.asset}")`);
      const tr = typeof sc.transition === 'string' ? { type: sc.transition } : (sc.transition || {});
      c.tr = { type: tr.type || 'wipe-up', dur: tr.dur ?? DEFAULT_TR };
      if (i > 0 && c.tr.dur > D.scenes[i - 1].end - D.scenes[i - 1].start) fail(`Cảnh "${sc.id}": thời gian chuyển cảnh dài hơn cảnh trước`);
      P(c); audit(c);
      // đường vàng ở mép đang trượt vào + lớp tối nhẹ phủ cảnh cũ (chiều sâu); cả hai chỉ đổi opacity theo tiến độ chuyển cảnh
      c.edge = null;
      if (i > 0 && c.tr.type !== 'fade') {
        const horiz = c.tr.type === 'wipe-left', col = `linear-gradient(${horiz ? 180 : 90}deg,${c.th.rail[0]},${c.th.rail[1]})`;
        c.edge = div('', c.layer, px(horiz ? { left: 0, top: 0, width: 6, height: H, background: col, zIndex: 60, opacity: 0 } : { left: 0, top: 0, width: W, height: 6, background: col, zIndex: 60, opacity: 0 }));
      }
      c.shade = div('', c.layer, { position: 'absolute', left: '0px', top: '0px', width: W + 'px', height: H + 'px', background: '#000', opacity: 0, zIndex: 50, pointerEvents: 'none' });
      SC.push(c);
      REPORT.scenes.push({ id: sc.id, preset: sc.preset, start: sc.start, end: sc.end });
    });
  }

  /* ---------- trạng thái tại thời điểm t ---------- */
  function renderAt(t) {
    t = clamp(t, 0, DUR);
    let k = 0; for (let i = 0; i < SC.length; i++) if (t >= SC[i].start) k = i;
    const nx = SC[k + 1], wiping = !!nx && t >= nx.start - nx.tr.dur;
    SC.forEach((c, j) => { c.layer.style.visibility = j === k || (j === k + 1 && wiping) ? 'visible' : 'hidden'; });
    const cur = SC[k], cs = cur.layer.style;
    cs.transform = 'none'; cs.opacity = 1; cur.shade.style.opacity = 0; if (cur.edge) cur.edge.style.opacity = 0;
    for (const a of cur.anims) a(t - cur.start + (cur.i > 0 ? LEAD : 0), t);
    if (wiping) {
      const p = E.inout(clamp((t - (nx.start - nx.tr.dur)) / nx.tr.dur, 0, 1)), ns = nx.layer.style, ty = nx.tr.type;
      ns.opacity = 1; ns.transform = 'none';
      if (ty === 'fade') ns.opacity = p;
      else if (ty === 'wipe-left') { ns.transform = `translate3d(${f2((1 - p) * W)}px,0,0)`; cs.transform = `translate3d(${f2(-p * W * 0.2)}px,0,0)`; }
      else { ns.transform = `translate3d(0,${f2((1 - p) * H)}px,0)`; cs.transform = `translate3d(0,${f2(-p * H * 0.16)}px,0)`; }
      if (ty !== 'fade') cur.shade.style.opacity = (p * 0.55).toFixed(3);
      if (nx.edge) nx.edge.style.opacity = (1 - seg(p, 0.8, 0.2)).toFixed(3);
      for (const a of nx.anims) a(t - nx.start + LEAD, t);
    }
    updateReview(t);
  }

  /* ---------- preview (ngoài render) ---------- */
  const rvBar = $('#rvBar'), rvTime = $('#rvTime'), rvPlay = $('#rvPlay');
  let scrubbing = false, playing = false, cur = 0, t0 = null;
  function updateReview(t) { if (RENDER) return; rvTime.textContent = `${t.toFixed(2)} / ${DUR.toFixed(2)}`; if (!scrubbing) rvBar.value = t; }
  const fit = () => { const hh = RENDER ? innerHeight : innerHeight - 56, k = Math.min(innerWidth / W, hh / H); stage.style.transform = `scale(${k})`; stage.style.left = (innerWidth - W * k) / 2 + 'px'; };

  function showError(e) {
    console.error('[apartment] ' + e.message);
    const el = $('#err'); el.hidden = false; el.textContent = 'Không dựng được video căn hộ:\n\n' + e.message + '\n\nChạy: node labs/apartment/tools/preflight.mjs <manifest>';
  }

  /* ---------- khởi tạo ---------- */
  async function init() {
    validate();
    profile = PROFILES[D.profile];
    brand = D.brand === false ? null : Object.assign({}, profile.brand || {}, D.brand || {});
    if (brand && !brand.name && !brand.emblem) brand = null;
    document.body.classList.toggle('render', RENDER);
    await Promise.all(['400', '500', '600'].map((w) => document.fonts.load(`${w} 40px Inter`, 'Ấ Ộ Ử Ữ ế ơ ư đ ạ ỉ ỵ ₫ 0123456789')));
    await document.fonts.ready;
    await loadAssets(brand);
    fit(); build();
    window.__aptReport.ready = true;
    renderAt(0);
    return true;
  }

  window.__quizReady = init();
  window.__quizReady.catch((e) => { showError(e); });
  window.__snapTo = (ms) => renderAt(ms / 1000);
  const origStep = window.__stepTo;                                    // đồng hồ ảo gọi __stepTo mỗi khung: dựng đúng cảnh tại mốc đó
  window.__stepTo = async (ms) => { if (origStep) await origStep(ms); renderAt(ms / 1000); };
  window.__quizAudio = () => { if (D.audio && D.audio.sfx && D.audio.sfx !== 'none') console.warn('[apartment] sfx v1 chưa có thư viện: bỏ qua, xuất không SFX'); return null; };

  const loop = (now) => { if (!playing) return; if (t0 == null) t0 = now - cur * 1000; cur = clamp((now - t0) / 1000, 0, DUR); renderAt(cur); if (cur >= DUR) { playing = false; rvPlay.textContent = '▶'; return; } window.requestAnimationFrame(loop); };
  const setPlaying = (p) => { playing = p; rvPlay.textContent = p ? '❚❚' : '▶'; if (p) { if (cur >= DUR) cur = 0; t0 = null; window.requestAnimationFrame(loop); } };
  window.__quizPlay = () => { if (!RENDER) setPlaying(true); };
  if (!RENDER) {
    addEventListener('resize', fit);
    rvBar.max = DUR; rvPlay.onclick = () => setPlaying(!playing);
    rvBar.oninput = () => { scrubbing = true; setPlaying(false); cur = +rvBar.value; renderAt(cur); };
    rvBar.onchange = () => { scrubbing = false; };
    const q = Q.get('t');
    window.__quizReady.then(() => { if (q != null) { cur = +q; renderAt(cur); } else setPlaying(true); }).catch(() => {});
  }
})();
