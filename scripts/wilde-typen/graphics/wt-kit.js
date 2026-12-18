/* Wilde Typen – bộ đồ hoạ kênh cho engine documentary/ (Short dọc 1080×1920).
   Một module "wt": shot kind "graphic" + bg = clip/ảnh, params.fx = danh sách lớp phủ, mỗi lớp có "type" và mốc "at" (giây tuyệt đối).
   type: pop (chữ nhấn) · boss (dải "Endgegner" + thanh máu) · card (tên đối thủ, bị gạch) · gameover · meter (thanh so sánh)
         clock (đồng hồ tua nhanh) · stat (con số lớn) · skin (minh hoạ xoay người trong da) · compare (khung ảnh so sánh) · end (màn kết)
   Hàm thuần của t: update chỉ đọc t + state dựng sẵn. Font cục bộ: Anton (chữ nhấn), Plus Jakarta Sans (chữ thường, phụ đề). */
(() => {
  const HONEY = '#FFB627', INK = '#FFF8EC', DARK = 'rgba(14,11,8,.82)';
  const style = document.createElement('style');
  style.textContent = `
    @font-face { font-family: Anton; src: url('../fonts/kinetic-editorial/anton-latin.woff2') format('woff2'); font-display: block; }
    @font-face { font-family: 'Plus Jakarta Sans'; src: url('../fonts/kinetic-editorial/plus-jakarta-sans-latin.woff2') format('woff2'); font-weight: 200 800; font-display: block; }
    .portrait #caps { inset: auto 70px 336px; }
    .portrait #caps > span {
      padding: 12px 26px 15px; border-radius: 14px; background: rgba(14, 11, 8, .80);
      font: 800 60px/1.13 'Plus Jakarta Sans', sans-serif; letter-spacing: -.005em; word-spacing: .1em; color: ${INK};
    }
    .portrait #caps .active-word { color: ${HONEY}; }
    .portrait .chip {
      top: 196px; left: 70px; padding: 8px 14px; border-radius: 8px; background: rgba(14,11,8,.78);
      font: 700 24px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .06em; color: ${INK}; text-transform: none;
    }
    .portrait .src {
      top: auto; bottom: 300px; right: 70px; max-width: 600px; padding: 0; background: none;
      font: 600 19px/1.2 'Plus Jakarta Sans', sans-serif; color: rgba(255,248,236,.78); text-shadow: 0 1px 6px rgba(0,0,0,.9);
    }
    .wt-top { position: absolute; inset: 0 0 auto; height: 760px; background: linear-gradient(180deg, rgba(10,8,6,.62), rgba(10,8,6,.30) 55%, transparent); }
    .wt-pop { position: absolute; left: 70px; right: 70px; text-align: center; opacity: 0; font: 400 150px/.92 Anton, Impact, sans-serif;
      letter-spacing: .005em; color: ${HONEY}; text-shadow: 0 6px 30px rgba(0,0,0,.55); }
    .wt-pop .w { color: ${INK}; }
    .wt-pop small { display: block; margin-bottom: 12px; font: 800 34px/1.1 'Plus Jakarta Sans', sans-serif; letter-spacing: .14em; color: ${INK}; }
    .wt-boss { position: absolute; left: 70px; right: 70px; top: 262px; opacity: 0; }
    .wt-boss-k { font: 800 30px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .32em; color: ${HONEY}; }
    .wt-boss-n { margin-top: 10px; font: 400 128px/.9 Anton, Impact, sans-serif; color: ${INK}; text-shadow: 0 6px 28px rgba(0,0,0,.6); }
    .wt-boss-row { display: flex; align-items: center; gap: 18px; margin-top: 20px; }
    .wt-boss-hp { font: 800 28px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .1em; color: ${INK}; }
    .wt-boss-bar { position: relative; flex: 1; height: 26px; border-radius: 13px; background: rgba(255,248,236,.18); overflow: hidden; }
    .wt-boss-bar i { position: absolute; inset: 0; transform-origin: left; background: linear-gradient(90deg, #E8401C, ${HONEY}); }
    .wt-boss-lv { font: 800 28px/1 'Plus Jakarta Sans', sans-serif; color: ${HONEY}; }
    .wt-card { position: absolute; left: 70px; right: 70px; top: 300px; text-align: center; opacity: 0; }
    .wt-card b { position: relative; display: inline-block; font: 400 190px/.95 Anton, Impact, sans-serif; color: ${INK}; text-shadow: 0 6px 30px rgba(0,0,0,.6); }
    .wt-card b i { position: absolute; left: -4%; right: -4%; top: 50%; height: 18px; margin-top: -9px; border-radius: 9px; background: ${HONEY}; transform-origin: left; transform: scaleX(0) rotate(-4deg); }
    .wt-card small { display: block; margin-top: 14px; font: 800 34px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .14em; color: ${HONEY}; }
    .wt-go { position: absolute; left: 0; right: 0; top: 640px; text-align: center; opacity: 0; font: 400 200px/.9 Anton, Impact, sans-serif; color: ${INK}; }
    .wt-go small { display: block; margin-top: 18px; font: 800 38px/1.1 'Plus Jakarta Sans', sans-serif; letter-spacing: .08em; color: ${HONEY}; }
    .wt-panel { position: absolute; left: 70px; right: 70px; padding: 40px 44px 44px; border-radius: 26px; background: ${DARK}; opacity: 0; }
    .wt-panel h3 { margin: 0 0 30px; font: 800 40px/1.12 'Plus Jakarta Sans', sans-serif; color: ${INK}; letter-spacing: -.01em; }
    .wt-row { margin-top: 26px; }
    .wt-row span { display: block; margin-bottom: 12px; font: 700 34px/1 'Plus Jakarta Sans', sans-serif; color: rgba(255,248,236,.86); }
    .wt-row.wt-hl span { color: ${HONEY}; }
    .wt-track { height: 46px; border-radius: 12px; background: rgba(255,248,236,.12); overflow: hidden; }
    .wt-track i { display: block; height: 100%; border-radius: 12px; background: rgba(255,248,236,.72); transform-origin: left; }
    .wt-row.wt-hl .wt-track i { background: ${HONEY}; }
    .wt-note { position: absolute; left: 70px; bottom: 470px; font: 600 22px/1.2 'Plus Jakarta Sans', sans-serif; color: rgba(255,248,236,.75); letter-spacing: .04em; }
    .wt-clock { position: absolute; left: 0; right: 0; top: 330px; text-align: center; opacity: 0; }
    .wt-clock svg { position: relative !important; width: 380px !important; height: 380px !important; left: auto !important; top: auto !important; }
    .wt-clock b { display: block; margin-top: 30px; font: 400 122px/.95 Anton, Impact, sans-serif; color: ${INK}; text-shadow: 0 6px 30px rgba(0,0,0,.6); }
    .wt-clock b em { font-style: normal; color: ${HONEY}; }
    .wt-stat { position: absolute; left: 70px; right: 70px; top: 250px; text-align: center; opacity: 0; }
    .wt-stat small { display: block; font: 800 36px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .2em; color: ${INK}; }
    .wt-stat b { display: block; margin-top: 6px; font: 400 330px/.9 Anton, Impact, sans-serif; color: ${HONEY}; text-shadow: 0 8px 36px rgba(0,0,0,.55); }
    .wt-stat b span { font-size: .42em; color: ${INK}; margin-left: 18px; }
    .wt-skin { position: absolute; inset: 0; }
    .wt-skin svg { position: absolute !important; left: 0 !important; top: 0 !important; width: 1080px !important; height: 1920px !important; }
    .wt-cmp { position: absolute; left: 70px; right: 70px; top: 250px; opacity: 0; }
    .wt-cmp-ph { position: relative; height: 520px; border-radius: 22px; overflow: hidden; box-shadow: 0 18px 60px rgba(0,0,0,.55); }
    .wt-cmp-ph img { position: absolute; left: 50%; top: 50%; min-width: 100%; min-height: 100%; transform: translate(-50%,-50%); }
    .wt-tag { position: absolute; left: 24px; bottom: 22px; padding: 10px 18px; border-radius: 10px; background: ${DARK}; font: 400 54px/1 Anton, Impact, sans-serif; color: ${INK}; letter-spacing: .02em; }
    .wt-tag.honey { color: ${HONEY}; }
    .wt-cmp-eq { margin: 18px 0 0; text-align: center; font: 400 120px/1 Anton, Impact, sans-serif; color: ${HONEY}; text-shadow: 0 6px 30px rgba(0,0,0,.6); }
    .wt-cmp-b { position: absolute; left: 70px; right: 70px; top: 950px; height: 500px; opacity: 0; }
    .wt-cmp-dog { position: absolute; left: 0; top: 1010px; opacity: 0; }
    .wt-cmp-cr { position: absolute; right: 18px; bottom: 14px; font: 600 17px/1 'Plus Jakarta Sans', sans-serif; color: rgba(255,248,236,.85); text-shadow: 0 1px 5px #000; }
    .wt-end { position: absolute; inset: 0; opacity: 0; background: linear-gradient(180deg, rgba(10,8,6,.30), rgba(10,8,6,.74) 34%, rgba(10,8,6,.74) 66%, rgba(10,8,6,.35)); }
    .wt-end-in { position: absolute; left: 70px; right: 70px; top: 520px; text-align: center; }
    .wt-end-q { font: 800 58px/1.14 'Plus Jakarta Sans', sans-serif; color: ${INK}; letter-spacing: -.015em; text-wrap: balance; }
    .wt-end-brand { margin-top: 70px; font: 400 150px/.9 Anton, Impact, sans-serif; color: ${HONEY}; }
    .wt-end-brand span { color: ${INK}; }
    .wt-end-sub { margin-top: 26px; display: inline-block; padding: 14px 30px; border-radius: 40px; background: ${HONEY}; color: #1a1208; font: 800 36px/1 'Plus Jakarta Sans', sans-serif; letter-spacing: .04em; }
  `;
  document.head.append(style);

  const add = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.append(e); return e; };
  const q = (A, t, at, d) => A.clamp((t - at) / d);

  const FX = {
    pop: {
      build(root, f) {
        const e = add(root, 'div', 'wt-pop');
        e.style.top = (f.y ?? 300) + 'px'; if (f.size) e.style.fontSize = f.size + 'px';
        if (f.kicker) add(e, 'small', '', f.kicker);
        for (const [i, part] of (f.parts || [[f.text, f.white ? 'w' : '']]).entries()) add(e, 'span', part[1] || '', (i ? '' : '') + part[0]);
        return { e };
      },
      update(S, t, A, f) { const k = (t - f.at) / 0.3; if (k < 0) { S.e.style.opacity = 0; return; } A.pop(S.e, k, { from: 0.55 }); },
    },
    boss: {
      build(root, f) {
        const e = add(root, 'div', 'wt-boss'); if (f.y) e.style.top = f.y + 'px';
        add(e, 'div', 'wt-boss-k', f.kicker || 'ENDGEGNER');
        add(e, 'div', 'wt-boss-n', f.name || 'HONIGDACHS');
        const row = add(e, 'div', 'wt-boss-row');
        add(row, 'span', 'wt-boss-hp', 'HP');
        const bar = add(add(row, 'div', 'wt-boss-bar'), 'i');
        add(row, 'span', 'wt-boss-lv', f.level || 'LV 99');
        return { e, bar };
      },
      update(S, t, A, f) {
        const k = (t - f.at) / 0.35; S.e.style.opacity = k < 0 ? 0 : 1; if (k >= 0) A.pop(S.e, k, { from: 0.9, dy: -30 });
        S.bar.style.transform = `scaleX(${A.ease('out', (t - f.at - 0.25) / 0.9)})`;
      },
    },
    card: {
      build(root, f) { const e = add(root, 'div', 'wt-card'); if (f.y) e.style.top = f.y + 'px'; const b = add(e, 'b', '', f.text); const line = add(b, 'i'); if (f.sub) add(e, 'small', '', f.sub); return { e, b, line }; },
      update(S, t, A, f) {
        const k = (t - f.at) / 0.25; if (k < 0) { S.e.style.opacity = 0; return; } A.pop(S.e, k, { from: 0.7 });
        if (f.strike != null) { const s = A.ease('out', (t - f.strike) / 0.22); S.line.style.transform = `scaleX(${s}) rotate(-4deg)`; S.b.style.color = s > 0.5 ? 'rgba(255,248,236,.55)' : ''; }
      },
    },
    gameover: {
      build(root, f) { const e = add(root, 'div', 'wt-go', f.text || 'GAME OVER'); if (f.sub) add(e, 'small', '', f.sub); return { e }; },
      update(S, t, A, f) { const k = A.clamp((t - f.at) / 0.5); S.e.style.opacity = k; S.e.style.letterSpacing = `${A.lerp(0.25, 0.02, A.ease('out', k))}em`; },
    },
    meter: {
      build(root, f) {
        const e = add(root, 'div', 'wt-panel'); e.style.top = (f.y ?? 300) + 'px';
        add(e, 'h3', '', f.title);
        const bars = f.rows.map((r) => { const row = add(e, 'div', 'wt-row' + (r.hl ? ' wt-hl' : '')); add(row, 'span', '', r.label); return add(add(row, 'div', 'wt-track'), 'i'); });
        const note = f.note ? add(root, 'div', 'wt-note', f.note) : null;
        return { e, bars, note };
      },
      update(S, t, A, f) {
        const k = (t - f.at) / 0.3; S.e.style.opacity = A.clamp(k * 2); if (S.note) S.note.style.opacity = A.clamp(k);
        S.bars.forEach((b, i) => { b.style.transform = `scaleX(${f.rows[i].v * A.ease('out', (t - f.at - 0.3 - i * 0.55) / 0.7)})`; });
      },
    },
    clock: {
      build(root, f, A) {
        const e = add(root, 'div', 'wt-clock');
        const svg = A.svgEl('svg', { viewBox: '0 0 380 380' }, e);
        A.svgEl('circle', { cx: 190, cy: 190, r: 170, fill: 'rgba(14,11,8,.78)', stroke: HONEY, 'stroke-width': 12 }, svg);
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; A.svgEl('line', { x1: 190 + Math.sin(a) * 140, y1: 190 - Math.cos(a) * 140, x2: 190 + Math.sin(a) * 156, y2: 190 - Math.cos(a) * 156, stroke: INK, 'stroke-width': i % 3 ? 5 : 9, 'stroke-linecap': 'round' }, svg); }
        const hr = A.svgEl('line', { x1: 190, y1: 190, x2: 190, y2: 100, stroke: INK, 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
        const mn = A.svgEl('line', { x1: 190, y1: 190, x2: 190, y2: 58, stroke: HONEY, 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
        A.svgEl('circle', { cx: 190, cy: 190, r: 14, fill: HONEY }, svg);
        const b = add(e, 'b'); b.append(f.lines[0]); b.append(document.createElement('br')); add(b, 'em', '', f.lines[1]);
        return { e, hr, mn };
      },
      update(S, t, A, f) {
        const k = (t - f.at) / 0.3; S.e.style.opacity = A.clamp(k * 2); if (k >= 0) A.pop(S.e, k, { from: 0.8 });
        const turns = 3 * A.ease('inOut', (t - f.at) / (f.spin || 1.6));   // ~3 giờ trôi qua
        S.mn.setAttribute('transform', `rotate(${turns * 360} 190 190)`); S.hr.setAttribute('transform', `rotate(${60 + turns * 30} 190 190)`);
      },
    },
    stat: {
      build(root, f) { const e = add(root, 'div', 'wt-stat'); add(e, 'small', '', f.kicker); const b = add(e, 'b', '', f.value); add(b, 'span', '', f.unit); if (f.sub) add(e, 'small', '', f.sub).style.marginTop = '10px'; return { e }; },
      update(S, t, A, f) { const k = (t - f.at) / 0.32; if (k < 0) { S.e.style.opacity = 0; return; } A.pop(S.e, k, { from: 0.6 }); },
    },
    // Minh hoạ: thú săn mồi ngoạm gáy → con lửng xoay người trong lớp da lỏng → cắn trả. Lớp da (viền nét đứt) đứng yên, thân xoay.
    skin: {
      build(root, f, A) {
        const wrap = add(root, 'div', 'wt-skin');
        const svg = A.svgEl('svg', { viewBox: '0 0 1080 1920' }, wrap);
        const cx = 540, cy = 860;
        const skin = A.svgEl('path', { d: `M ${cx - 330} ${cy - 30} C ${cx - 330} ${cy - 170}, ${cx + 300} ${cy - 175}, ${cx + 335} ${cy - 40} C ${cx + 360} ${cy + 70}, ${cx + 300} ${cy + 140}, ${cx + 120} ${cy + 140} L ${cx - 140} ${cy + 140} C ${cx - 300} ${cy + 140}, ${cx - 340} ${cy + 80}, ${cx - 330} ${cy - 30} Z`,
          fill: 'none', stroke: HONEY, 'stroke-width': 7, 'stroke-dasharray': '22 16', 'stroke-linecap': 'round' }, svg);
        const body = A.svgEl('g', {}, svg);
        const B = (tag, a) => A.svgEl(tag, a, body);
        B('rect', { x: cx - 270, y: cy - 110, width: 470, height: 200, rx: 100, fill: '#141210' });                       // thân
        B('path', { d: `M ${cx - 250} ${cy - 40} C ${cx - 200} ${cy - 120}, ${cx + 120} ${cy - 130}, ${cx + 260} ${cy - 70} L ${cx + 250} ${cy - 20} C ${cx + 120} ${cy - 70}, ${cx - 160} ${cy - 70}, ${cx - 250} ${cy - 10} Z`, fill: '#D8D3C8' });   // lưng xám trắng
        B('ellipse', { cx: cx + 250, cy: cy - 10, rx: 95, ry: 78, fill: '#141210' });                                       // đầu
        B('path', { d: `M ${cx + 200} ${cy - 78} C ${cx + 260} ${cy - 92}, ${cx + 320} ${cy - 70}, ${cx + 345} ${cy - 20} L ${cx + 330} ${cy - 8} C ${cx + 300} ${cy - 50}, ${cx + 250} ${cy - 62}, ${cx + 200} ${cy - 52} Z`, fill: '#D8D3C8' });   // mũ trắng trên đầu
        B('circle', { cx: cx + 285, cy: cy - 18, r: 9, fill: INK });                                                       // mắt
        B('path', { d: `M ${cx + 315} ${cy + 22} l 34 6 l -30 12 Z`, fill: INK });                                         // răng
        for (const x of [cx - 200, cx - 110, cx + 60, cx + 150]) B('rect', { x, y: cy + 60, width: 56, height: 90, rx: 22, fill: '#141210' });   // chân
        B('path', { d: `M ${cx - 265} ${cy - 30} q -70 -10 -88 -70`, stroke: '#141210', 'stroke-width': 26, fill: 'none', 'stroke-linecap': 'round' });   // đuôi
        // hàm thú săn mồi ngoạm ở gáy (phía đuôi khi lửng quay đầu)
        const jaw = A.svgEl('g', {}, svg);
        const J = (d) => A.svgEl('path', { d, fill: 'rgba(255,248,236,.92)' }, jaw);
        J(`M ${cx - 470} ${cy - 250} L ${cx - 140} ${cy - 160} L ${cx - 470} ${cy - 120} Z`);
        J(`M ${cx - 470} ${cy + 60} L ${cx - 150} ${cy - 10} L ${cx - 470} ${cy - 20} Z`);
        for (let i = 0; i < 4; i++) { J(`M ${cx - 420 + i * 70} ${cy - 142} l 26 60 l 22 -66 Z`); J(`M ${cx - 420 + i * 70} ${cy - 18} l 24 -58 l 24 60 Z`); }
        const label = add(wrap, 'div', 'wt-note', f.note || 'Illustration · vereinfacht');
        const lab1 = add(wrap, 'div', 'wt-pop'); lab1.style.top = '300px'; lab1.style.fontSize = '104px'; add(lab1, 'span', 'w', f.t1 || 'GEPACKT?');
        const lab2 = add(wrap, 'div', 'wt-pop'); lab2.style.top = '1110px'; lab2.style.fontSize = '120px'; add(lab2, 'span', '', f.t2 || 'UMDREHEN. ZUBEISSEN.');
        return { skin, body, jaw, label, lab1, lab2, cx, cy };
      },
      update(S, t, A, f) {
        const a = f.at, grab = A.ease('out', (t - a) / 0.35), turn = A.ease('inOut', (t - f.turn) / 0.7), bite = A.ease('out', (t - f.bite) / 0.25);
        S.jaw.setAttribute('transform', `translate(${A.lerp(-240, 0, grab) + 26 * bite} 0)`); S.jaw.style.opacity = A.clamp((t - a) / 0.2);
        // xoay trong da: lật ngang quanh tâm thân (cos), rồi lao về phía hàm khi cắn
        const sx = Math.cos(Math.PI * turn), dx = -60 * bite;
        S.body.setAttribute('transform', `translate(${S.cx + dx} ${S.cy}) scale(${sx === 0 ? 0.001 : sx} 1) translate(${-S.cx} ${-S.cy})`);
        S.skin.style.opacity = 0.5 + 0.5 * A.clamp((t - a) / 0.3);
        S.label.style.opacity = A.clamp((t - a) / 0.3);
        const k1 = (t - a) / 0.3; if (k1 < 0) S.lab1.style.opacity = 0; else A.pop(S.lab1, k1, { from: 0.7 });
        const k2 = (t - f.bite) / 0.3; if (k2 < 0) S.lab2.style.opacity = 0; else A.pop(S.lab2, k2, { from: 0.5 });
      },
    },
    compare: {
      build(root, f, A, shot) {
        const e = add(root, 'div', 'wt-cmp');
        const ph = add(e, 'div', 'wt-cmp-ph');
        const im = A.media(shot, 'photo'); if (im) { ph.append(im); im.style.width = '1000px'; }
        add(ph, 'div', 'wt-tag honey', f.a || 'HONIGDACHS');
        if (f.credit) add(ph, 'div', 'wt-cmp-cr', f.credit);
        const eq = add(e, 'div', 'wt-cmp-eq', f.eq || '≈');
        const imB = A.media(shot, 'photoB');
        if (imB) {   // hai khung ảnh xếp chồng: ảnh B (con chó) ở khung dưới
          const phB = add(root, 'div', 'wt-cmp-ph wt-cmp-b'); phB.append(imB); imB.style.width = '1000px';
          add(phB, 'div', 'wt-tag', f.b || 'DACKEL');
          return { e, eq, dog: phB };
        }
        const dog = add(root, 'div', 'wt-tag'); dog.classList.add('wt-cmp-dog'); dog.textContent = f.b || 'DACKEL'; dog.style.left = '94px'; dog.style.bottom = 'auto'; dog.style.top = '1010px';
        return { e, eq, dog };
      },
      update(S, t, A, f) {
        const k = (t - f.at) / 0.3; if (k < 0) S.e.style.opacity = 0; else A.pop(S.e, k, { from: 0.85, dy: -40 });
        const k2 = (t - f.at - 0.45) / 0.3; S.eq.style.opacity = A.clamp(k2 * 2);
        const k3 = (t - f.at - 0.75) / 0.3; if (k3 < 0) S.dog.style.opacity = 0; else A.pop(S.dog, k3, { from: 0.7 });
      },
    },
    end: {
      build(root, f) {
        const e = add(root, 'div', 'wt-end'); const inn = add(e, 'div', 'wt-end-in');
        add(inn, 'div', 'wt-end-q', f.q);
        const br = add(inn, 'div', 'wt-end-brand', 'WILDE '); add(br, 'span', '', 'TYPEN');
        add(inn, 'div', 'wt-end-sub', f.sub || 'Abonnieren für mehr');
        return { e };
      },
      update(S, t, A, f) { S.e.style.opacity = A.ease('out', (t - f.at) / 0.5); },
    },
  };

  window.DOC_GFX.wt = {
    build(root, p, A, shot) {
      if (p.top !== false && (p.fx || []).some((f) => ['pop', 'boss', 'card', 'stat', 'clock', 'compare'].includes(f.type))) add(root, 'div', 'wt-top');
      return { items: (p.fx || []).map((f) => ({ f, s: FX[f.type].build(root, f, A, shot) })) };
    },
    update(S, t, A) { for (const { f, s } of S.items) FX[f.type].update(s, t, A, f); },
  };
})();
