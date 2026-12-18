// CẢNH 01 · FAST + FOOD (0 → ~17s)
// FAST/FOOD lao vào va chạm → cụm chữ uốn thành vòng → kim đồng hồ quét lộ pizza (“thời gian quý giá”)
// → pizza lật thành miếng thịt, hamburger xếp tầng → máy lùi: bàn tiệc lộ ra, từng món bay vào đúng lúc VO gọi tên
// → DELICIOUS? / CONVENIENT? (chữ vẽ nét rồi tô).
import { C, burger, pizza, pizzaBox, fries, soda, bucket, donuts, candy } from './art.js';
import { E, clamp, prog, lerp, ring, pop, el, group, tf, show } from './motion.js';
import { makeWord, lineLayout, ringLayout, ringSize, place } from './letters.js';

const CX = 960, CY = 540;
const RING_R = 332, PIZZA_R = 292;
const Z0 = 1.85;                       // độ phóng khi hamburger chiếm khung, trước khi máy lùi
const BURGER = { x: 960, y: 868, cy: 715 };

export function buildScene1(root, defs, cue) {
  /* ---------- mốc thời gian (bám VO) ---------- */
  const T = {};
  T.collide = 0.72;
  T.ring = 1.22;
  T.handStart = Math.max(2.35, cue('thời gian').s);
  T.handEnd = Math.max(T.handStart + 1.3, cue('fast food').e);
  T.flip = Math.max(T.handEnd + 0.75, cue('lựa chọn quen thuộc').s);
  T.pull = Math.max(T.flip + 1.45, cue('hamburger').s - 0.15);
  T.items = {
    pizzaBox: cue('pizza').s, fries: cue('khoai tây chiên').s, bucket: cue('gà rán').s,
    soda: cue('nước ngọt').s, donuts: cue('bánh kẹo').s,
  };
  T.items.candyA = T.items.donuts + 0.16;
  T.items.candyB = T.items.donuts + 0.3;
  T.delicious = cue('hương vị đậm đà').s;
  T.convenient = cue('sự tiện lợi').s;
  T.but = cue('thế nhưng').s;           // hồi 2 bắt đầu
  T.exit = cue('đằng sau').s;

  /* ---------- defs ---------- */
  el('path', { id: 'wedge-path' }, el('clipPath', { id: 'pizza-wedge' }, defs));
  const wedge = defs.querySelector('#wedge-path');

  /* ---------- THẾ GIỚI: bàn tiệc + món ăn (biến đổi khi máy lùi) ---------- */
  const world = el('g', {}, root);
  const table = group(world, `
    <path fill="${C.creamDk}" d="M250,800 H1670 L1790,915 H130Z"/>
    <path fill="${C.cream}" opacity="0.55" d="M250,800 H1670 L1680,810 H240Z"/>
    <rect x="130" y="915" width="1660" height="36" fill="${C.creamDeep}"/>
    <rect x="130" y="951" width="1660" height="22" fill="#000" opacity="0.18"/>`);
  const items = {};
  const ITEM = {
    soda: { art: soda(), x: 300, y: 838, s: 0.95, from: [-520, -420], spin: -40, shadow: 70 },
    pizzaBox: { art: pizzaBox(), x: 575, y: 846, s: 0.95, from: [-760, 120], spin: -18, shadow: 160 },
    fries: { art: fries(), x: 1340, y: 846, s: 1.0, from: [120, -760], spin: 25, shadow: 70 },
    bucket: { art: bucket(), x: 1610, y: 840, s: 0.95, from: [640, -160], spin: 30, shadow: 100 },
    donuts: { art: donuts(), x: 700, y: 912, s: 0.9, from: [-260, 420], spin: -30, shadow: 95 },
    candyA: { art: candy(C.yellow, C.coral), x: 1185, y: 916, s: 0.95, from: [340, 380], spin: 120, shadow: 50 },
    candyB: { art: candy(C.pink, C.cream), x: 1268, y: 930, s: 0.8, from: [520, 260], spin: -140, shadow: 40 },
  };
  // thứ tự vẽ: hàng sau → hamburger → hàng trước
  const order = ['soda', 'pizzaBox', 'fries', 'bucket', 'burger', 'donuts', 'candyA', 'candyB'];
  let burgerG, burgerShadow;
  for (const k of order) {
    if (k === 'burger') {
      burgerShadow = el('ellipse', { cx: BURGER.x, cy: BURGER.y + 2, rx: 175, ry: 14, fill: '#000', opacity: 0.16 }, world);
      burgerG = group(world, burger(), { transform: `translate(${BURGER.x} ${BURGER.y})` });
      continue;
    }
    const d = ITEM[k];
    const shadow = el('ellipse', { cx: d.x, cy: d.y + 2, rx: d.shadow * d.s, ry: 12 * d.s, fill: '#000', opacity: 0.16 }, world);
    const g = group(world, d.art);
    items[k] = { ...d, g, shadow, at: T.items[k] };
  }
  const B = Object.fromEntries([...burgerG.querySelectorAll('[data-part]')].map((n) => [n.dataset.part, n]));

  /* ---------- PIZZA + đồng hồ (giữa khung) ---------- */
  const disc = el('circle', { cx: CX, cy: CY, r: PIZZA_R, fill: C.navyLt }, root);
  const pizzaG = el('g', {}, root);
  const pizzaClip = group(pizzaG, pizza(PIZZA_R), { 'clip-path': 'url(#pizza-wedge)' });
  const peps = [...pizzaClip.querySelectorAll('[data-pep]')].map((n) => ({ n, base: n.getAttribute('transform') }));
  const greens = [...pizzaClip.querySelectorAll('[data-green]')];
  const slices = [...pizzaClip.querySelectorAll('[data-slice]')];
  slices.forEach((s) => { s.setAttribute('stroke-dasharray', '300'); });
  const ticks = el('g', {}, root);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 ? 304 : 300, r2 = 318;
    el('line', { x1: CX + r1 * Math.sin(a), y1: CY - r1 * Math.cos(a), x2: CX + r2 * Math.sin(a), y2: CY - r2 * Math.cos(a),
      stroke: C.cream, 'stroke-width': i % 3 ? 4 : 7, 'stroke-linecap': 'round', opacity: i % 3 ? 0.55 : 1 }, ticks);
  }
  const hand = group(root, `<line x1="0" y1="24" x2="0" y2="-268" stroke="${C.cream}" stroke-width="12" stroke-linecap="round"/>
    <circle r="20" fill="${C.coral}"/><circle r="7" fill="${C.cream}"/>`);

  /* ---------- va chạm: sóng xung kích + tia ---------- */
  const shock = el('circle', { cx: CX, cy: CY, r: 10, fill: 'none', stroke: C.coral }, root);
  const rays = group(root, Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    return `<line data-a="${a}" stroke="${C.yellow}" stroke-width="10" stroke-linecap="round"/>`;
  }).join(''));

  /* ---------- CHỮ ---------- */
  const textG = el('g', {}, root);
  const RING_TEXT = 'FAST FOOD • FAST FOOD • FAST FOOD • ';
  const word = makeWord(textG, RING_TEXT, { fill: C.cream });
  word.letters.forEach((l, i) => {
    if (!l.node) return;
    const k = i % 12;
    l.node.setAttribute('fill', l.ch === '•' ? C.coral : k >= 5 && k <= 8 ? C.yellow : C.cream);
  });
  const hero = word.letters.slice(0, 9);
  const heroWord = { letters: hero, width: (size, tr = 0) => hero.reduce((a, l) => a + l.w * size / 200 + tr, -tr) };
  const LINE_SIZE = 250;
  const lineBase = lineLayout(heroWord, CX, CY + 92, LINE_SIZE, 6);
  const titleBase = lineLayout(heroWord, CX, 336, 186, 4);
  const rSize = ringSize(word, RING_R, 2);
  const heroArc = hero.reduce((a, l) => a + l.w * rSize / 200 + 2, 0);
  const theta0 = -heroArc / 2 / RING_R;

  const eyebrow = el('text', { x: CX, y: 150, 'text-anchor': 'middle', 'font-family': 'Plus Jakarta Sans', 'font-weight': 800,
    'font-size': 34, 'letter-spacing': 14, fill: C.yellow }, textG);
  eyebrow.textContent = 'FAST FOOD';
  const Q_SIZE = 168, Q_GAP = 64;
  const qWords = ['DELICIOUS?', 'CONVENIENT?'].map((txt, wi) => {
    const w = makeWord(textG, txt, { fill: wi ? C.cream : C.yellow });
    w.letters.forEach((l) => {
      if (!l.node) return;
      if (l.ch === '?') l.node.setAttribute('fill', C.coral);
      l.node.setAttribute('stroke', l.ch === '?' ? C.coral : wi ? C.cream : C.yellow);
      l.node.setAttribute('stroke-width', 2.2);
      l.node.setAttribute('stroke-dasharray', '1400');
      l.node.setAttribute('paint-order', 'stroke');
    });
    return { w };
  });
  {
    const [a, b] = qWords.map((q) => q.w.width(Q_SIZE, 4));
    const x0 = CX - (a + Q_GAP + b) / 2;
    qWords[0].base = lineLayout(qWords[0].w, x0 + a / 2, 336, Q_SIZE, 4);
    qWords[1].base = lineLayout(qWords[1].w, x0 + a + Q_GAP + b / 2, 336, Q_SIZE, 4);
  }

  /* ---------- cập nhật theo thời gian ---------- */
  function update(t) {
    const active = t < T.exit + 1.4;
    root.style.display = active ? '' : 'none';
    if (!active) return { shake: [0, 0] };

    /* rung màn khi va chạm */
    const sh = ring(t, T.collide, 9, 9) * 22;
    const shake = [sh, ring(t, T.collide + 0.02, 7, 9) * 10];

    /* sóng xung kích + tia */
    const sp = prog(t, T.collide, 0.6);
    shock.setAttribute('r', 40 + 720 * E.out(sp));
    shock.setAttribute('stroke-width', 34 * (1 - sp));
    show(shock, sp > 0 && sp < 1 ? 0.9 * (1 - sp) : 0);
    const rp = prog(t, T.collide, 0.42);
    show(rays, rp > 0 && rp < 1 ? 1 : 0);
    for (const ln of rays.children) {
      const a = Number(ln.dataset.a), r1 = 170 + 260 * E.out(rp), r2 = r1 + 120 * (1 - rp);
      ln.setAttribute('x1', CX + r1 * Math.cos(a)); ln.setAttribute('y1', CY + r1 * Math.sin(a) * 0.8);
      ln.setAttribute('x2', CX + r2 * Math.cos(a)); ln.setAttribute('y2', CY + r2 * Math.sin(a) * 0.8);
    }

    /* vòng chữ quay chậm */
    const spin = theta0 + Math.max(0, t - T.ring) * 0.32;
    const ringPos = ringLayout(word, CX, CY, RING_R, spin, rSize, 2);
    const pullP = E.expoInOut(prog(t, T.pull, 1.05));

    /* 9 chữ FAST FOOD: lao vào → va chạm → uốn vòng → bay lên làm tiêu đề → rơi khi DELICIOUS? */
    hero.forEach((l, i) => {
      if (!l.node) return;
      const left = i < 4;
      // 1) lao vào
      const inP = prog(t, 0, T.collide) ** 1.35;
      const off = (1 - inP) * (left ? -1250 : 1250);
      const skew = (1 - inP) * (left ? 18 : -18);
      const imp = ring(t, T.collide, 5, 8);
      let s = { x: lineBase[i].x + off, y: lineBase[i].y, r: 0, s: lineBase[i].s, sx: 1 + 0.14 * imp, sy: 1 - 0.16 * imp, skew };
      // 2) uốn thành vòng
      const rP = E.inOut3(prog(t, T.ring + Math.abs(i - 4) * 0.035, 0.9));
      if (rP > 0) {
        const g = ringPos[i];
        s = { x: lerp(s.x, g.x, rP), y: lerp(s.y, g.y, rP), r: lerp(0, g.r, rP), s: lerp(s.s, g.s, rP), sx: lerp(s.sx, 1, rP), sy: lerp(s.sy, 1, rP), skew: 0 };
      }
      // 3) bay lên làm tiêu đề khi máy lùi
      const tP = E.inOut3(prog(t, T.pull + 0.1 + i * 0.03, 0.85));
      if (tP > 0) {
        const g = titleBase[i];
        let r0 = s.r; while (r0 > 180) r0 -= 360; while (r0 < -180) r0 += 360;
        s = { x: lerp(s.x, g.x, tP), y: lerp(s.y, g.y, tP) - Math.sin(tP * Math.PI) * 60, r: lerp(r0, 0, tP), s: lerp(s.s, g.s, tP) };
      }
      // 4) rơi khỏi khung tiêu đề khi DELICIOUS?
      const dP = E.in(prog(t, T.delicious - 0.12 + i * 0.022, 0.32));
      s.y += dP * 90;
      s.o = 1 - dP;
      place(l, s);
    });

    /* các chữ phụ của vòng: bật vào sau khi vòng khép, văng ra khi máy lùi */
    word.letters.slice(9).forEach((l, k) => {
      if (!l.node) return;
      const g = ringPos[k + 9];
      const a = pop(t, T.ring + 0.55 + k * 0.022, 0.4);
      const outP = E.in(prog(t, T.pull + k * 0.008, 0.45));
      const push = 1 + outP * 0.5;
      place(l, { x: CX + (g.x - CX) * push, y: CY + (g.y - CY) * push, r: g.r, s: g.s * clamp(a, 0, 1.3), o: clamp(a) * (1 - outP) });
    });

    /* đĩa tròn + vạch đồng hồ + kim quét */
    const discIn = E.out(prog(t, T.ring + 0.5, 0.6));
    const flipP = E.inOut3(prog(t, T.flip, 0.42));
    show(disc, discIn * (1 - prog(t, T.handEnd, 0.3)));
    disc.setAttribute('r', PIZZA_R * (0.6 + 0.4 * discIn));
    show(ticks, E.out(prog(t, T.ring + 0.8, 0.4)) * (1 - prog(t, T.flip, 0.25)));
    const hp = E.inOut(prog(t, T.handStart, T.handEnd - T.handStart));
    const angle = hp * 360;
    hand.setAttribute('transform', tf(CX, CY, 1, angle));
    show(hand, E.out(prog(t, T.ring + 0.9, 0.3)) * (1 - prog(t, T.handEnd, 0.25)));

    /* pizza lộ ra theo kim (nêm cắt) */
    const R = PIZZA_R + 10;
    if (angle >= 359.5) wedge.setAttribute('d', `M0,${-R} A${R},${R} 0 1 1 0,${R} A${R},${R} 0 1 1 0,${-R}Z`);
    else {
      const a = (angle * Math.PI) / 180;
      wedge.setAttribute('d', `M0,0 L0,${-R} A${R},${R} 0 ${angle > 180 ? 1 : 0} 1 ${(R * Math.sin(a)).toFixed(2)},${(-R * Math.cos(a)).toFixed(2)}Z`);
    }
    peps.forEach(({ n, base }, i) => {
      const p = pop(t, T.handEnd - 0.1 + i * 0.035, 0.38);
      n.setAttribute('transform', `${base} scale(${Math.max(0, p).toFixed(3)})`);
    });
    greens.forEach((g, i) => show(g, prog(t, T.handEnd + 0.2 + i * 0.03, 0.15)));
    slices.forEach((s, i) => s.setAttribute('stroke-dashoffset', 300 * (1 - E.out(prog(t, T.handEnd + 0.35 + i * 0.04, 0.35)))));
    // lật pizza thành miếng thịt (khớp tâm với miếng thịt của hamburger đang phóng to)
    const pattyY = CY + (BURGER.y - 88 - BURGER.cy) * Z0;
    const breathe = 1 + 0.012 * Math.sin(t * 5) * prog(t, T.handEnd, 0.5);
    pizzaG.setAttribute('transform', tf(CX, lerp(CY, pattyY, flipP), lerp(1, 1.115, flipP) * breathe, 0, lerp(1, 0.17, flipP) * breathe));
    show(pizzaG, t < T.handStart ? 0 : 1 - prog(t, T.flip + 0.36, 0.08));

    /* hamburger xếp tầng (trong thế giới đang phóng to) */
    const bt = T.flip + 0.38;
    const layer = (n, at, dy, bounce = 0.1) => {
      const p = prog(t, at, 0.34);
      const y = (1 - E.in(p)) * dy;
      const sq = ring(t, at + 0.34, 4, 9) * bounce;
      n.setAttribute('transform', `translate(0 ${y.toFixed(1)}) scale(${1 + sq} ${1 - sq})`);
      show(n, p > 0 ? 1 : 0);
    };
    show(B.patty, t >= bt ? 1 : 0);
    layer(B.bunBottom, bt + 0.02, 260, 0.05);
    layer(B.cheese, bt + 0.18, -260);
    layer(B.lettuce, bt + 0.32, -300);
    layer(B.tomato, bt + 0.46, -320);
    layer(B.bunTop, bt + 0.62, -420, 0.16);
    const settle = ring(t, bt + 0.96, 3, 6) * 0.03;
    const idle = (ph) => Math.sin((t * 0.9 + ph) * Math.PI * 2) * 3 * prog(t, T.pull + 1.2, 0.6);
    burgerG.setAttribute('transform', `translate(${BURGER.x} ${BURGER.y + idle(0)}) scale(${1 + settle} ${1 - settle})`);
    show(burgerShadow, t >= bt ? 0.16 : 0);

    /* máy lùi: thế giới thu từ Z0 → 1, bàn tiệc lộ ra */
    const z = lerp(Z0, 1, pullP);
    const exitP = E.inOut3(prog(t, T.exit, 1.1));
    world.setAttribute('transform', `translate(${(CX - 1700 * exitP).toFixed(1)} ${lerp(CY, BURGER.cy, pullP).toFixed(1)}) scale(${z.toFixed(4)}) translate(${-BURGER.x} ${-BURGER.cy})`);
    show(world, t >= bt - 0.05 ? 1 : 0);
    const tableIn = E.out(prog(t, T.pull + 0.5, 0.6));
    table.setAttribute('transform', `translate(0 ${(1 - tableIn) * 160})`);
    show(table, tableIn);
    const dim = E.inOut(prog(t, T.but, 0.8));
    world.style.filter = dim > 0 ? `saturate(${1 - 0.55 * dim}) brightness(${1 - 0.35 * dim})` : '';

    /* món ăn bay vào từ các mép khung đúng lúc VO gọi tên */
    for (const it of Object.values(items)) {
      const p = prog(t, it.at - 0.08, 0.5);
      const fly = E.backSoft(p);
      const land = ring(t, it.at + 0.42, 4, 8) * 0.08;
      const x = it.x + it.from[0] * (1 - fly), y = it.y + it.from[1] * (1 - fly) + (p >= 1 ? idleOf(t, it.x) : 0);
      it.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(it.spin * (1 - E.out(p))).toFixed(1)}) scale(${(it.s * (1 + land)).toFixed(4)} ${(it.s * (1 - land)).toFixed(4)})`);
      show(it.g, p > 0 ? 1 : 0);
      show(it.shadow, 0.16 * E.out(prog(t, it.at + 0.2, 0.3)));
    }

    /* DELICIOUS? → CONVENIENT? (vẽ nét rồi tô) */
    show(eyebrow, E.out(prog(t, T.delicious + 0.1, 0.4)) * (1 - prog(t, T.but, 0.4)));
    const wordState = (qw, inAt, outAt, outKind) => {
      qw.w.letters.forEach((l, i) => {
        if (!l.node) return;
        const at = inAt + i * 0.04;
        const draw = E.out(prog(t, at, 0.5));
        const fill = prog(t, at + 0.22, 0.25);
        const isQ = l.ch === '?';
        const q = isQ ? pop(t, at + 0.2, 0.5) : 1;
        const o = E.in(prog(t, outAt + i * 0.025, 0.3));
        const b = qw.base[i];
        l.node.setAttribute('stroke-dashoffset', 1400 * (1 - draw));
        l.node.setAttribute('fill-opacity', fill);
        place(l, { x: b.x, y: b.y + (1 - E.out(prog(t, at, 0.45))) * 34 + (outKind === 'up' ? -70 : 90) * o, s: b.s * (isQ ? Math.max(0, q) : 1), r: isQ ? ring(t, at + 0.5, 2, 3) * 10 : 0, o: (t >= at ? 1 : 0) * (1 - o) });
      });
    };
    wordState(qWords[0], T.delicious, T.but, 'down');
    wordState(qWords[1], T.convenient, T.but + 0.08, 'down');

    return { shake };
  }
  function idleOf(t, seed) { return Math.sin((t * 0.8 + seed * 0.013) * Math.PI * 2) * 3; }

  /* ---------- SFX ---------- */
  const sfx = [
    { type: 'whoosh', t: 0.05, dur: 0.75, pan: [-1, -0.1], gain: 0.55 },
    { type: 'whoosh', t: 0.05, dur: 0.75, pan: [1, 0.1], gain: 0.55 },
    { type: 'impact', t: T.collide, gain: 0.95 },
    { type: 'rise', t: T.ring, dur: 1.0, f0: 260, f1: 720, gain: 0.18 },
    ...Array.from({ length: 24 }, (_, i) => ({ type: 'tick', t: T.handStart + (T.handEnd - T.handStart) * E.inOut(i / 24) + 0.01, gain: i % 6 ? 0.18 : 0.32 })),
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ type: 'pop', t: T.handEnd + i * 0.07, f: 520 + i * 60, gain: 0.22 })),
    { type: 'whoosh', t: T.flip - 0.05, dur: 0.4, pan: [0, 0], gain: 0.35 },
    ...[0.02, 0.18, 0.32, 0.46, 0.62].map((d, i) => ({ type: 'pop', t: T.flip + 0.38 + d + 0.34, f: 300 + i * 70, gain: i === 4 ? 0.45 : 0.28 })),
    { type: 'whoosh', t: T.pull, dur: 1.0, pan: [0, 0], gain: 0.45, low: true },
    ...Object.values(items).map((it, i) => ({ type: 'pop', t: it.at + 0.38, f: 380 + (i % 4) * 90, gain: 0.34 })),
    ...Object.values(items).map((it) => ({ type: 'whoosh', t: it.at - 0.1, dur: 0.42, pan: [Math.sign(it.from[0]) * 0.8, 0], gain: 0.16 })),
    { type: 'thump', t: T.delicious + 0.15, gain: 0.5 },
    { type: 'thump', t: T.convenient + 0.15, gain: 0.5 },
  ];
  return { update, sfx, T };
}
