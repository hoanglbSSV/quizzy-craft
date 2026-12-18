// CẢNH 02 · CÁM DỖ (~17 → 30s)
// “Thế nhưng…” – không khí trầm xuống, bàn tiệc trôi khỏi khung, nhân vật bước vào.
// “thói quen tiêu thụ thường xuyên” – dòng thức ăn chảy liên tục vào miệng → dạ dày (lớp x-quang), lịch MỖI NGÀY chạy.
// Thức ăn hoá thành đường / muối / dầu mỡ, chữ ĐƯỜNG · MUỐI · CHẤT BÉO KHÔNG LÀNH MẠNH dựng cột trái.
// “mất cân bằng dinh dưỡng” – nhân vật béo dần; “nguy cơ … sức khỏe” – dạ dày báo đỏ.
import { C, burger, fries, soda, candy, sugarCube, saltGrains, fatDrop } from './art.js';
import { E, clamp, prog, lerp, ring, pop, el, group, tf, show, tint } from './motion.js';

const CHAR = { x: 1290, y: 960, s: 1.04 };
const MOUTH = { x: 0, y: -540 };              // toạ độ trong nhân vật
const STOMACH = { x: 14, y: -350 };

export function buildScene2(root, defs, cue) {
  const T = {};
  T.but = cue('thế nhưng').s;
  T.enter = cue('đằng sau').s + 0.1;
  T.stream = Math.min(cue('khi trở thành').s, T.enter + 0.85);
  T.habit = cue('thói quen').s;
  T.keys = cue('thường xuyên').e + 0.1;
  T.fat = cue('mất cân bằng').s - 0.2;
  T.warn = cue('nguy cơ').s;
  T.streamEnd = Math.max(T.warn + 0.6, cue('sức khỏe').s - 0.4);
  T.push = cue('sức khỏe').e + 0.1;

  const scene = el('g', {}, root);

  /* ---------- NHÂN VẬT (vẽ lại theo độ béo f mỗi khung) ---------- */
  const charG = el('g', {}, scene);
  const P = (fill, extra = {}) => el('path', { fill, ...extra }, charG);
  const legL = el('rect', { fill: C.pants, rx: 18 }, charG), legR = el('rect', { fill: C.pants, rx: 18 }, charG);
  const shoeL = el('rect', { fill: C.shoe, rx: 14, height: 30 }, charG), shoeR = el('rect', { fill: C.shoe, rx: 14, height: 30 }, charG);
  const hips = P(C.pants);
  const arms = [-1, 1].map((side) => {
    const g = el('g', {}, charG);
    return { side, g, sleeve: el('rect', { fill: C.shirt, rx: 20 }, g), fore: el('rect', { fill: C.skin, rx: 17 }, g), hand: el('circle', { fill: C.skin }, g) };
  });
  const torso = P(C.shirt);
  const torsoShade = P(C.shirtDk);
  const hem = P(C.shirtDk);
  el('rect', { x: -22, y: -524, width: 44, height: 48, rx: 10, fill: C.skinDk }, charG);
  const chin = P(C.skinDk);
  const ears = [-1, 1].map(() => el('circle', { r: 13, fill: C.skinDk }, charG));
  const head = el('circle', { cx: 0, cy: -574, fill: C.skin }, charG);
  const hair = P(C.hair);
  const cheeks = [-1, 1].map(() => el('circle', { r: 13, fill: C.coral }, charG));
  const eyes = [-1, 1].map(() => el('ellipse', { rx: 6.5, ry: 8.5, fill: C.ink }, charG));
  const brows = [-1, 1].map(() => el('line', { stroke: C.hair, 'stroke-width': 6, 'stroke-linecap': 'round' }, charG));
  const mouth = el('ellipse', { cx: MOUTH.x, cy: MOUTH.y, fill: '#5B1E22' }, charG);

  // dạ dày (lớp x-quang)
  el('path', { id: 'stomach-shape', d: 'M-30,-46 C10,-62 60,-42 58,0 C56,42 20,64 -18,60 C-52,56 -66,30 -52,10 C-42,-4 -22,0 -18,-14 C-14,-28 -46,-34 -30,-46Z' }, el('clipPath', { id: 'stomach-clip' }, defs));
  const xray = el('g', {}, charG);
  const gullet = el('path', { d: `M${MOUTH.x},${MOUTH.y + 20} C0,-470 -14,-440 ${STOMACH.x - 24},${STOMACH.y - 36}`, fill: 'none', stroke: C.coral, 'stroke-width': 5, 'stroke-dasharray': '6 9', 'stroke-linecap': 'round' }, xray);
  const stomachG = el('g', {}, xray);
  el('use', { href: '#stomach-shape', fill: C.slate, opacity: 0.85 }, stomachG);
  const fillG = el('g', { 'clip-path': 'url(#stomach-clip)' }, stomachG);
  const level = el('rect', { x: -80, width: 160, height: 200, fill: C.orange }, fillG);
  const levelTop = el('rect', { x: -80, width: 160, height: 8, fill: C.yellow }, fillG);
  const outline = el('use', { href: '#stomach-shape', fill: 'none', stroke: C.coral, 'stroke-width': 6 }, stomachG);
  const bites = Array.from({ length: 6 }, () => el('circle', { r: 7, fill: C.yellow }, xray));

  function drawCharacter(t, f, open, warn) {
    const S = 96 + 24 * f, B = 82 + 122 * f, H = 80 + 58 * f;
    const legW = 52 + 26 * f, legX = 36 + 28 * f;
    for (const [leg, shoe, sd] of [[legL, shoeL, -1], [legR, shoeR, 1]]) {
      leg.setAttribute('x', sd * legX - legW / 2); leg.setAttribute('y', -300); leg.setAttribute('width', legW); leg.setAttribute('height', 290);
      shoe.setAttribute('x', sd * legX - legW / 2 - 10 + sd * 8); shoe.setAttribute('y', -30); shoe.setAttribute('width', legW + 20);
    }
    hips.setAttribute('d', `M${-H},-300 H${H} V-236 Q${H},-226 ${H - 12},-226 H${-H + 12} Q${-H},-226 ${-H},-236Z`);
    const body = `M${-S + 28},-488 L${S - 28},-488 Q${S},-488 ${S},-460 C${S},-424 ${B},-414 ${B},-352 C${B},-304 ${H + 12 * f},-280 ${H},-266 L${-H},-266 C${-H - 12 * f},-280 ${-B},-304 ${-B},-352 C${-B},-414 ${-S},-424 ${-S},-460 Q${-S},-488 ${-S + 28},-488Z`;
    torso.setAttribute('d', body);
    torsoShade.setAttribute('d', `M${S * 0.45},-488 L${S - 28},-488 Q${S},-488 ${S},-460 C${S},-424 ${B},-414 ${B},-352 C${B},-304 ${H + 12 * f},-280 ${H},-266 L${H * 0.62},-266 C${B * 0.9},-300 ${B * 0.86},-420 ${S * 0.45},-488Z`);
    hem.setAttribute('d', `M${-H - 2},-284 H${H + 2} L${H},-266 H${-H}Z`);
    arms.forEach(({ side, g, sleeve, fore, hand }) => {
      const w1 = 46 + 16 * f, w2 = 34 + 18 * f;
      const swing = Math.sin(t * 2.2 + side) * 1.2;
      g.setAttribute('transform', `translate(${side * (S - 10)} -468) rotate(${(-side * (6 + 22 * f) + swing).toFixed(2)})`);
      sleeve.setAttribute('x', -w1 / 2); sleeve.setAttribute('y', -10); sleeve.setAttribute('width', w1); sleeve.setAttribute('height', 100);
      fore.setAttribute('x', -w2 / 2); fore.setAttribute('y', 78); fore.setAttribute('width', w2); fore.setAttribute('height', 140);
      hand.setAttribute('cx', 0); hand.setAttribute('cy', 222); hand.setAttribute('r', 22 + 6 * f);
    });
    const r = 62 + 10 * f;
    head.setAttribute('r', r);
    ears.forEach((e, i) => { e.setAttribute('cx', (i ? 1 : -1) * (r - 2)); e.setAttribute('cy', -566); });
    hair.setAttribute('d', `M${-r - 3},-570 A${r + 3},${r + 3} 0 0 1 ${r + 3},-570 Q${r - 6},-606 ${r * 0.3},-612 Q${-r * 0.2},-596 ${-r * 0.55},-610 Q${-r + 4},-604 ${-r - 3},-570Z`);
    chin.setAttribute('d', `M${-r * 0.62},-528 Q0,${-490 + 10 * f} ${r * 0.62},-528 Q0,${-506 + 4 * f} ${-r * 0.62},-528Z`);
    chin.style.opacity = f;
    cheeks.forEach((c, i) => { c.setAttribute('cx', (i ? 1 : -1) * (r * 0.58)); c.setAttribute('cy', -548); c.style.opacity = 0.18 + 0.4 * f; });
    eyes.forEach((e, i) => { e.setAttribute('cx', (i ? 1 : -1) * 24); e.setAttribute('cy', -582); e.setAttribute('ry', 8.5 - 2 * warn); });
    brows.forEach((b, i) => {
      const sd = i ? 1 : -1;
      b.setAttribute('x1', sd * 12); b.setAttribute('y1', -602 - 6 * warn);
      b.setAttribute('x2', sd * 36); b.setAttribute('y2', -604 + 6 * warn);
    });
    mouth.setAttribute('rx', 11 + 5 * open);
    mouth.setAttribute('ry', 3 + 14 * open);
    stomachG.setAttribute('transform', tf(STOMACH.x + 10 * f, STOMACH.y + 6 * f, 0.82 + 0.3 * f));
  }

  /* ---------- DÒNG THỨC ĂN ---------- */
  const streamPath = el('path', { fill: 'none' }, scene);
  const mouthWorld = { x: CHAR.x + MOUTH.x * CHAR.s, y: CHAR.y + MOUTH.y * CHAR.s };
  streamPath.setAttribute('d', `M-140,250 C340,20 760,40 ${mouthWorld.x - 260},${mouthWorld.y - 120} S${mouthWorld.x - 30},${mouthWorld.y - 6} ${mouthWorld.x},${mouthWorld.y}`);
  const pathLen = streamPath.getTotalLength();
  const trail = el('path', { d: streamPath.getAttribute('d'), fill: 'none', stroke: C.orange, 'stroke-width': 70, 'stroke-linecap': 'round', opacity: 0 }, scene);
  scene.insertBefore(trail, scene.firstChild);
  const center = (art, h) => `<g transform="translate(0 ${h / 2})">${art}</g>`;
  const FOOD = [center(burger(), 306), center(fries(), 252), center(soda(), 384), center(candy(C.pink, C.cream), 0)];
  const NUTR = [sugarCube(), saltGrains(), fatDrop()];
  const INTERVAL = 0.2, TRAVEL = 1.55;
  const particles = [];
  for (let k = 0, at = T.stream; at < T.streamEnd; k++, at = T.stream + k * INTERVAL) {
    const nutr = at > T.keys - 0.6 && k % 3 !== 0;
    const art = nutr ? NUTR[k % 3] : FOOD[k % 4];
    const sc = nutr ? 0.95 : [0.3, 0.32, 0.26, 0.6][k % 4];
    particles.push({ at, g: group(scene, art), sc, spin: (k % 2 ? 1 : -1) * (120 + (k * 37) % 160), wob: ((k * 53) % 40) - 20 });
  }
  scene.append(charG);   // nhân vật nằm trên dòng chảy

  /* ---------- CỘT CHỮ: ĐƯỜNG · MUỐI · CHẤT BÉO / KHÔNG LÀNH MẠNH ---------- */
  const KW = [
    { txt: 'ĐƯỜNG', icon: sugarCube(), y: 452 },
    { txt: 'MUỐI', icon: saltGrains(), y: 630 },
    { txt: 'CHẤT BÉO', icon: fatDrop(), y: 808 },
  ].map((k, i) => {
    const clip = el('clipPath', { id: `kw-${i}` }, defs);
    el('rect', { x: 120, y: k.y - 190, width: 900, height: 225 }, clip);
    const g = el('g', { 'clip-path': `url(#kw-${i})` }, scene);
    const text = el('text', { x: 300, y: k.y, 'font-family': 'Anton', 'font-size': 150, fill: C.cream }, g);
    text.textContent = k.txt;
    const icon = group(scene, k.icon);
    return { ...k, at: T.keys + i * 0.48, text, icon };
  });
  const rule = el('rect', { x: 300, y: 866, height: 6, rx: 3, fill: C.coral }, scene);
  const unhealthy = el('text', { x: 300, 'font-family': 'Plus Jakarta Sans', 'font-weight': 800, 'font-size': 50, 'letter-spacing': 7, fill: C.coral, y: 936 }, scene);
  unhealthy.textContent = 'KHÔNG LÀNH MẠNH';

  /* ---------- LỊCH MỖI NGÀY (thói quen lặp lại, không phải 1 bữa) ---------- */
  const habit = el('g', {}, scene);
  const habitLabel = el('text', { x: 1520, y: 132, 'font-family': 'Plus Jakarta Sans', 'font-weight': 800, 'font-size': 30, 'letter-spacing': 8, fill: C.cream }, habit);
  habitLabel.textContent = 'MỖI NGÀY';
  const DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const dots = DAYS.map((d, i) => {
    const x = 1536 + i * 50;
    const dot = el('circle', { cx: x, cy: 176, r: 17, fill: 'none', stroke: C.cream, 'stroke-width': 3 }, habit);
    const lab = el('text', { x, y: 226, 'text-anchor': 'middle', 'font-family': 'Plus Jakarta Sans', 'font-weight': 700, 'font-size': 19, fill: C.cream, opacity: 0.7 }, habit);
    lab.textContent = d;
    return dot;
  });

  /* ---------- cập nhật ---------- */
  function update(t) {
    const active = t >= T.but - 0.2;
    root.style.display = active ? '' : 'none';
    if (!active) return {};

    const enterP = E.out2(prog(t, T.enter, 1.25));
    const f = E.inOut(prog(t, T.fat, 2.3)) + ring(t, T.fat + 2.3, 2.5, 5) * 0.05;
    const warn = E.out(prog(t, T.warn, 0.35));
    const pulse = t >= T.warn ? 0.5 + 0.5 * Math.cos((t - T.warn) * Math.PI * 2 * 1.6) : 0;

    // dòng chảy
    let open = 0, arrived = 0;
    for (const p of particles) {
      const u = (t - p.at) / TRAVEL;
      const arrive = p.at + TRAVEL;
      open = Math.max(open, Math.exp(-(((t - arrive + 0.04) / 0.1) ** 2)));
      if (t >= arrive) arrived++;
      if (u <= 0 || u >= 1) { show(p.g, 0); continue; }
      const e = E.inOut(u);
      const pt = streamPath.getPointAtLength(e * pathLen);
      const shrink = 1 - E.in(prog(u, 0.82, 0.18));
      const grow = E.out(prog(u, 0, 0.12));
      const wob = Math.sin(u * Math.PI * 2) * p.wob;
      p.g.setAttribute('transform', tf(pt.x, pt.y + wob, p.sc * shrink * grow, p.spin * u));
      show(p.g, 1);
    }
    const streamOn = prog(t, T.stream, 0.4) * (1 - prog(t, T.streamEnd + TRAVEL - 0.3, 0.4));
    show(trail, 0.07 * streamOn);
    open *= streamOn > 0 ? 1 : 0;

    // nhân vật
    const bob = Math.sin(t * 2.6) * 2 * (1 - enterP * 0.5);
    const walk = (1 - enterP) * Math.abs(Math.sin(t * 9)) * 14;
    const push = 1 + 0.06 * E.inOut(prog(t, T.push, 2.2));
    charG.setAttribute('transform', tf(CHAR.x + (1 - enterP) * 900, CHAR.y + bob - walk, CHAR.s));
    show(charG, t >= T.enter ? 1 : 0);
    drawCharacter(t, clamp(f, 0, 1.08), open, warn);
    show(xray, E.out(prog(t, T.stream - 0.2, 0.5)));
    const total = particles.length || 1;
    const lv = clamp(arrived / total) * 0.88;
    level.setAttribute('y', 62 - lv * 124);
    levelTop.setAttribute('y', 62 - lv * 124);
    level.setAttribute('fill', tint(C.orange, C.coralDk, warn));
    outline.setAttribute('stroke', tint(C.coral, C.warn, warn));
    outline.setAttribute('stroke-width', 6 + 6 * pulse * warn);
    outline.style.filter = warn > 0 ? `drop-shadow(0 0 ${(14 * pulse * warn).toFixed(1)}px ${C.warn})` : '';
    gullet.setAttribute('stroke-dashoffset', -t * 60);
    bites.forEach((b, i) => {
      const k = Math.floor(((t - T.stream) / INTERVAL)) - i * 2;
      const pk = particles[k];
      const v = pk ? (t - pk.at - TRAVEL) / 0.45 : -1;
      if (v <= 0 || v >= 1) { show(b, 0); return; }
      const p = gullet.getPointAtLength(v * gullet.getTotalLength());
      b.setAttribute('cx', p.x); b.setAttribute('cy', p.y);
      show(b, 1 - v * 0.4);
    });

    // cột chữ
    KW.forEach((k, i) => {
      const p = E.expoOut(prog(t, k.at, 0.6));
      k.text.setAttribute('transform', `translate(0 ${((1 - p) * 240).toFixed(1)})`);
      show(k.text, t > k.at ? 1 : 0);
      k.text.setAttribute('fill', i === 2 ? C.yellow : C.cream);
      const ip = pop(t, k.at + 0.08, 0.5);
      k.icon.setAttribute('transform', tf(210, k.y - 56, 1.35 * Math.max(0, ip), ring(t, k.at + 0.4, 1.5, 3) * 12));
      show(k.icon, ip > 0 ? 1 : 0);
    });
    const uAt = T.keys + 3 * 0.48 + 0.1;
    const rp = E.expoOut(prog(t, uAt, 0.6));
    rule.setAttribute('width', 470 * rp);
    rule.setAttribute('fill', tint(C.coral, C.warn, warn));
    show(rule, rp > 0 ? 1 : 0);
    show(unhealthy, E.out(prog(t, uAt + 0.2, 0.4)));
    unhealthy.setAttribute('transform', `translate(${((1 - E.out(prog(t, uAt + 0.2, 0.5))) * -30).toFixed(1)} 0)`);
    unhealthy.setAttribute('fill', tint(C.coral, C.warn, warn));
    unhealthy.style.filter = warn > 0 ? `drop-shadow(0 0 ${(10 * pulse * warn).toFixed(1)}px ${C.warn})` : '';

    // lịch
    show(habit, E.out(prog(t, T.habit, 0.4)) * (1 - prog(t, T.push, 0.6)));
    const steps = Math.max(0, Math.floor((t - T.habit - 0.2) / 0.16));
    const day = steps % 7;
    dots.forEach((d, i) => {
      const on = t > T.habit + 0.2 && i <= day;
      d.setAttribute('fill', on ? C.coral : 'none');
      d.setAttribute('stroke', on ? C.coral : C.cream);
    });

    // đẩy máy nhẹ vào nhân vật ở giây cuối
    scene.setAttribute('transform', `translate(${CHAR.x} ${CHAR.y - 300}) scale(${push}) translate(${-CHAR.x} ${-(CHAR.y - 300)})`);
    return { warn: warn * (0.55 + 0.45 * pulse) };
  }

  const sfx = [
    { type: 'drop', t: T.but, gain: 0.7 },
    { type: 'whoosh', t: T.enter - 0.05, dur: 1.0, pan: [0.2, -0.6], gain: 0.4, low: true },
    ...particles.map((p, i) => ({ type: 'gulp', t: p.at + TRAVEL - 0.03, f: 240 + (i % 5) * 25, gain: 0.12 })),
    ...KW.map((k) => ({ type: 'thump', t: k.at + 0.05, gain: 0.55 })),
    { type: 'rise', t: T.fat, dur: 2.3, f0: 140, f1: 300, gain: 0.16 },
    { type: 'beep', t: T.warn, f: 880, gain: 0.22 },
    { type: 'beep', t: T.warn + 0.62, f: 880, gain: 0.22 },
    { type: 'beep', t: T.warn + 1.25, f: 880, gain: 0.2 },
  ];
  return { update, sfx, T };
}
