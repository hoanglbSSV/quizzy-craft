// sub-kola-gfx.mjs — Editorial technical diagrams for Subsurface EP01 (Kola Superdeep Borehole & KTB)
// Pure deterministic time-based SVG/HTML craft (0% WebGL, 0% hand-typed geo polygons, 0% glass/border-left boxes).
// Palette: Subsurface (#060A10 obsidian, #F5F9FD ink, #38BDF8 ice cyan, #FB923C thermal amber, #EF4444 thermal red).

import { addText, easeOut, rgba, smooth } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

const INK = '#F5F9FD';
const MUTED = '#94A3B8';
const CYAN = '#38BDF8';
const AMBER = '#FB923C';
const RED = '#EF4444';
const BG_TOP = '#060A10';
const BG_BOT = '#0D1522';

function makeHeader(root, kicker, title, subtitle) {
  addText(
    root,
    kicker,
    112,
    72,
    `font:700 20px var(--family);letter-spacing:.22em;text-transform:uppercase;color:${CYAN}`,
  );
  addText(
    root,
    title,
    112,
    108,
    `max-width:1520px;font:700 54px/1.08 var(--family);letter-spacing:-.015em;color:${INK}`,
  );
  if (subtitle) {
    addText(
      root,
      subtitle,
      112,
      176,
      `max-width:1420px;font:400 24px/1.35 var(--family);color:${MUTED}`,
    );
  }
}

function makeFooter(root, text) {
  addText(
    root,
    text,
    112,
    1006,
    `width:1696px;font:500 18px var(--family);letter-spacing:.03em;color:${rgba(MUTED, 0.72)}`,
  );
}

function svgText(A, parent, attrs, content) {
  const t = A.svgEl('text', attrs, parent);
  t.textContent = content;
  return t;
}

window.DOC_GFX['sub-kola-gfx'] = {
  build(root, p, A) {
    const mode = p.mode;
    root.style.background = `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOT} 100%)`;
    root.style.overflow = 'hidden';

    /* ======================================================================
     * 1. DEPTH CUTAWAY: KOLA 40,230 FT vs MARIANA vs EVEREST (v004)
     * ====================================================================== */
    if (mode === 'depth-cutaway') {
      makeHeader(
        root,
        'VERTICAL DEPTH COMPARISON · IMPERIAL SCALE',
        '40,230 Feet Into Solid Rock',
        'Deeper than the Mariana Trench—and deeper than Mount Everest with over two miles left over',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const topY = 270;
      const botY = 925;
      const maxFt = 43000;
      const yOf = (ft) => topY + (ft / maxFt) * (botY - topY);

      const gridG = A.svgEl('g', { stroke: rgba(MUTED, 0.16), 'stroke-width': 1 }, svg);
      for (const ft of [0, 10000, 20000, 30000, 40000]) {
        const y = yOf(ft);
        A.svgEl('line', { x1: 112, y1: y, x2: 1808, y2: y, 'stroke-dasharray': ft === 0 ? '' : '6 10' }, gridG);
        svgText(A, svg, {
          x: 1808, y: y - 10, 'text-anchor': 'end', fill: rgba(MUTED, 0.72),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 600,
        }, ft === 0 ? '0 ft · Surface' : `−${ft.toLocaleString('en-US')} ft`);
      }

      A.svgEl('line', { x1: 112, y1: topY, x2: 1808, y2: topY, stroke: rgba(INK, 0.55), 'stroke-width': 2 }, svg);

      const cols = [
        {
          cx: 410, depth: 29032, w: 268, color: '#94A3B8',
          title: 'MOUNT EVEREST', val: '29,032 ft', sub: '5.5 miles · Highest peak on Earth',
          atT: 0.12,
        },
        {
          cx: 910, depth: 36037, w: 268, color: CYAN,
          title: 'MARIANA TRENCH', val: '36,037 ft', sub: '6.8 miles · Challenger Deep',
          atT: 0.28,
        },
        {
          cx: 1410, depth: 40230, w: 292, color: AMBER,
          title: 'KOLA BOREHOLE SG-3', val: '40,230 ft', sub: '7.6 miles · 9-inch bottom shaft',
          atT: 0.04, highlight: true,
        },
      ];

      const colNodes = cols.map((c) => {
        const g = A.svgEl('g', {}, svg);
        const hFull = yOf(c.depth) - topY;
        const rect1 = A.svgEl('rect', {
          x: c.cx - c.w / 2, y: topY, width: c.w, height: 0,
          fill: rgba(c.color, c.highlight ? 0.22 : 0.14),
          stroke: c.color, 'stroke-width': c.highlight ? 3 : 2,
        }, g);

        let shaft = null;
        if (c.highlight) {
          shaft = A.svgEl('line', {
            x1: c.cx, y1: topY, x2: c.cx, y2: topY,
            stroke: AMBER, 'stroke-width': 5,
          }, g);
        }

        const labelG = A.svgEl('g', { opacity: 0 }, g);
        svgText(A, labelG, {
          x: c.cx, y: yOf(c.depth) + 38, 'text-anchor': 'middle', fill: c.highlight ? AMBER : INK,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': c.highlight ? 38 : 32, 'font-weight': 800,
        }, c.val);
        svgText(A, labelG, {
          x: c.cx, y: topY - 18, 'text-anchor': 'middle', fill: c.highlight ? AMBER : MUTED,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700, 'letter-spacing': '0.09em',
        }, c.title);
        svgText(A, labelG, {
          x: c.cx, y: yOf(c.depth) + 66, 'text-anchor': 'middle', fill: MUTED,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 500,
        }, c.sub);

        return { c, hFull, rect1, shaft, labelG };
      });

      makeFooter(root, 'Illustration · Vertically proportional scale · Sources: Geological Survey / NOAA / USGS');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        for (const n of colNodes) {
          const pAnim = easeOut(smooth(rel, n.c.atT, n.c.atT + 0.36));
          n.rect1.setAttribute('height', n.hFull * pAnim);
          if (n.shaft) n.shaft.setAttribute('y2', topY + n.hFull * pAnim);
          n.labelG.setAttribute('opacity', smooth(rel, n.c.atT + 0.10, n.c.atT + 0.28));
        }
      } };
    }

    /* ======================================================================
     * 2. TURBODRILL SCHEMATIC: SPAGHETTI STEEL PIPE vs MUD TURBINE (v013)
     * ====================================================================== */
    if (mode === 'turbodrill') {
      makeHeader(
        root,
        'DRILLING ENGINEERING · THE SOVIET SOLUTION',
        'Why Engineers Stopped Spinning the Pipe',
        'Pressurized drilling mud powered a compact turbine directly at the granite tip',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      A.svgEl('line', { x1: 960, y1: 255, x2: 960, y2: 940, stroke: rgba(MUTED, 0.25), 'stroke-width': 2, 'stroke-dasharray': '8 8' }, svg);

      // LEFT: Conventional rotary drill failing
      svgText(A, svg, { x: 480, y: 278, 'text-anchor': 'middle', fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'CONVENTIONAL ROTARY · FAILS PAST ~5 MI');
      svgText(A, svg, { x: 480, y: 312, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20 }, 'Surface motor spins hundreds of tons of steel pipe');

      A.svgEl('rect', { x: 344, y: 342, width: 272, height: 56, rx: 4, fill: '#121D2D', stroke: rgba(RED, 0.78), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: 480, y: 377, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'SURFACE ROTARY MOTOR');

      const twistShaft = A.svgEl('path', {
        d: 'M 480 398 C 445 480, 518 540, 468 620 C 430 690, 525 745, 480 830',
        fill: 'none', stroke: RED, 'stroke-width': 12, 'stroke-linecap': 'round',
      }, svg);
      const breakG = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('circle', { cx: 482, cy: 655, r: 42, fill: rgba(RED, 0.16), stroke: RED, 'stroke-width': 2.5 }, breakG);
      svgText(A, breakG, { x: 545, y: 650, fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 24, 'font-weight': 800 }, 'TWISTS & SNAPS');
      svgText(A, breakG, { x: 545, y: 682, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19 }, 'Pipe fails under its own weight');

      // RIGHT: Kola Turbodrill
      svgText(A, svg, { x: 1420, y: 278, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KOLA SG-3 · DOWNHOLE TURBODRILL');
      svgText(A, svg, { x: 1420, y: 312, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20 }, 'Pipe stays stationary · pressurized mud spins the bit');

      A.svgEl('rect', { x: 1264, y: 342, width: 312, height: 56, rx: 4, fill: '#121D2D', stroke: CYAN, 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: 1420, y: 377, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'HIGH-PRESSURE MUD PUMP');

      A.svgEl('rect', { x: 1396, y: 398, width: 48, height: 365, fill: '#0F1A28', stroke: rgba(INK, 0.7), 'stroke-width': 2.5 }, svg);
      const mudFlow = A.svgEl('line', {
        x1: 1420, y1: 408, x2: 1420, y2: 755,
        stroke: CYAN, 'stroke-width': 12, 'stroke-dasharray': '22 18', 'stroke-linecap': 'round',
      }, svg);

      svgText(A, svg, { x: 1468, y: 505, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Stationary hollow pipe');
      svgText(A, svg, { x: 1468, y: 534, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'barely rotates at all');
      svgText(A, svg, { x: 1468, y: 625, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Pressurized drilling mud');
      svgText(A, svg, { x: 1468, y: 654, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'pumped down the core');

      const turbG = A.svgEl('g', {}, svg);
      A.svgEl('rect', { x: 1384, y: 763, width: 72, height: 74, rx: 4, fill: rgba(AMBER, 0.22), stroke: AMBER, 'stroke-width': 3 }, turbG);
      const blades = A.svgEl('g', { stroke: AMBER, 'stroke-width': 3 }, turbG);
      for (const y of [782, 800, 818]) A.svgEl('line', { x1: 1394, y1: y, x2: 1446, y2: y }, blades);
      const bit = A.svgEl('polygon', {
        points: '1384,837 1456,837 1420,906',
        fill: AMBER, stroke: INK, 'stroke-width': 2,
      }, turbG);

      svgText(A, svg, { x: 1480, y: 805, fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, 'DOWNHOLE TURBINE');
      svgText(A, svg, { x: 1480, y: 836, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19 }, 'spins only the drill bit against granite');

      makeFooter(root, 'Illustration · Schematic not to scale · Kola SG-3 downhole turbodrill system');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        const len = 520;
        twistShaft.setAttribute('stroke-dasharray', `${len}`);
        twistShaft.setAttribute('stroke-dashoffset', `${len * (1 - easeOut(smooth(rel, 0.04, 0.40)))}`);
        breakG.setAttribute('opacity', smooth(rel, 0.28, 0.46));
        mudFlow.setAttribute('stroke-dashoffset', `${-t * 115}`);
        const pulse = 0.85 + 0.15 * Math.sin(t * 14);
        bit.setAttribute('opacity', `${pulse.toFixed(3)}`);
      } };
    }

    /* ======================================================================
     * 3. CRUST SURPRISE AT 4.5 MILES: TEXTBOOK vs KOLA REALITY (v017)
     * ====================================================================== */
    if (mode === 'crust-surprise') {
      makeHeader(
        root,
        'GEOLOGICAL SHOCK · 4.5 MILES DOWN',
        'No Basalt. Still Granite.',
        'What Kola core samples showed compared to decades of indirect seismic textbooks',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const lx = 120, rx = 1080, cw = 720, topY = 290, midY = 585, botY = 890;

      svgText(A, svg, { x: lx, y: 266, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'TEXTBOOK MODEL BEFORE 1970 (SEISMIC)');
      A.svgEl('rect', { x: lx, y: topY, width: cw, height: midY - topY, fill: '#1A2738', stroke: rgba(MUTED, 0.45), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: lx + cw / 2, y: topY + 135, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'GRANITE LAYER');
      svgText(A, svg, { x: lx + cw / 2, y: topY + 175, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21 }, '0 to ~4.5 miles down');

      A.svgEl('rect', { x: lx, y: midY, width: cw, height: botY - midY, fill: '#0F151E', stroke: rgba(MUTED, 0.45), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: lx + cw / 2, y: midY + 135, 'text-anchor': 'middle', fill: '#889BB0', 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'BASALT (PREDICTED)');
      svgText(A, svg, { x: lx + cw / 2, y: midY + 175, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21 }, 'dry · dense · sharp rock transition');

      const rightG = A.svgEl('g', { opacity: 0 }, svg);
      svgText(A, rightG, { x: rx, y: 266, fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'ACTUAL CORE SAMPLES (KOLA SG-3)');
      A.svgEl('rect', { x: rx, y: topY, width: cw, height: botY - topY, fill: '#1B2A3D', stroke: AMBER, 'stroke-width': 3 }, rightG);
      A.svgEl('rect', { x: rx + 2, y: midY, width: cw - 4, height: botY - midY - 2, fill: rgba(RED, 0.16) }, rightG);
      svgText(A, rightG, { x: rx + cw / 2, y: topY + 135, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'GRANITE');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 95, 'text-anchor': 'middle', fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 34, 'font-weight': 800 }, 'STILL GRANITE!');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 142, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'Metamorphosed into denser rock by heat & pressure');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 188, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 700 }, '+ Trapped liquid water · 2-billion-year fossils (4.2 mi)');

      const line7 = A.svgEl('line', { x1: 112, y1: midY, x2: 1808, y2: midY, stroke: AMBER, 'stroke-width': 2.5, 'stroke-dasharray': '10 8' }, svg);
      svgText(A, svg, { x: 960, y: midY - 12, 'text-anchor': 'middle', fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800 }, '−4.5 MILE MARK');

      makeFooter(root, 'Illustration · Schematic crust model · Source: Kozlovsky (1987) / Kola Superdeep Borehole');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        rightG.setAttribute('opacity', easeOut(smooth(rel, 0.22, 0.48)));
        line7.setAttribute('opacity', smooth(rel, 0.08, 0.24));
      } };
    }

    /* ======================================================================
     * 4. VBS SELF-STEERING STRAIGHT vs KOLA CORKSCREW (v027)
     * ====================================================================== */
    if (mode === 'vbs-compare') {
      makeHeader(
        root,
        'GERMAN ENGINEERING · SELF-STEERING VERTICAL DRILL',
        'Corkscrew Drift vs. Arrow-Straight Shaft',
        'Real-time sensors behind the bit automatically nudged the KTB drill back to dead center',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const topY = 285, botY = 915;
      const yOfMi = (mi) => topY + (mi / 8.0) * (botY - topY);

      const strataG = A.svgEl('g', { stroke: rgba(MUTED, 0.11), 'stroke-width': 2 }, svg);
      for (let i = -2; i < 14; i++) {
        const y0 = topY + i * 58;
        A.svgEl('line', { x1: 112, y1: y0, x2: 1808, y2: y0 - 150 }, strataG);
      }

      for (const mi of [0, 2.5, 4.7, 5.65, 7.6]) {
        const y = yOfMi(mi);
        A.svgEl('line', { x1: 112, y1: y, x2: 1808, y2: y, stroke: rgba(MUTED, 0.2), 'stroke-width': 1, 'stroke-dasharray': '5 8' }, svg);
        svgText(A, svg, { x: 1808, y: y - 8, 'text-anchor': 'end', fill: rgba(MUTED, 0.72), 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 600 }, `${mi} mi`);
      }

      // LEFT: Kola corkscrew drift
      svgText(A, svg, { x: 520, y: 266, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KOLA SG-3 · CORKSCREW DRIFT');
      A.svgEl('line', { x1: 520, y1: topY, x2: 520, y2: yOfMi(7.62), stroke: rgba(MUTED, 0.35), 'stroke-width': 1.5, 'stroke-dasharray': '4 6' }, svg);
      const kolaPath = A.svgEl('path', {
        d: `M 520 ${topY} C 525 380, 470 460, 565 560 C 640 650, 505 740, 665 ${yOfMi(7.62)}`,
        fill: 'none', stroke: RED, 'stroke-width': 7, 'stroke-linecap': 'round',
      }, svg);
      svgText(A, svg, { x: 685, y: yOfMi(7.62) - 6, fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, '40,230 ft · extreme friction');
      svgText(A, svg, { x: 685, y: yOfMi(7.62) + 22, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'twisted through tilted rock layers');

      // RIGHT: KTB self-steering straight down to ~4.7 mi, slight curve to 5.65 mi
      svgText(A, svg, { x: 1320, y: 266, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KTB BAVARIA · SELF-STEERING VBS');
      const ktbStraight = A.svgEl('line', {
        x1: 1320, y1: topY, x2: 1320, y2: topY,
        stroke: CYAN, 'stroke-width': 8, 'stroke-linecap': 'round',
      }, svg);
      const ktbLower = A.svgEl('path', {
        d: `M 1320 ${yOfMi(4.66)} Q 1332 ${yOfMi(5.2)} 1358 ${yOfMi(5.65)}`,
        fill: 'none', stroke: AMBER, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0,
      }, svg);

      const vbsBadge = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('circle', { cx: 1320, cy: yOfMi(4.66), r: 10, fill: CYAN }, vbsBadge);
      svgText(A, vbsBadge, { x: 1352, y: yOfMi(4.66) - 6, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 24, 'font-weight': 800 }, 'Nearly 5 miles arrow-straight');
      svgText(A, vbsBadge, { x: 1352, y: yOfMi(4.66) + 22, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'active sensors correct drift in real time');

      const ktbEnd = A.svgEl('g', { opacity: 0 }, svg);
      svgText(A, ktbEnd, { x: 1378, y: yOfMi(5.65) + 6, fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, '29,859 ft · 509°F');

      makeFooter(root, 'Illustration · Lateral deviation exaggerated for readability · Sources: GFZ Potsdam / Emmermann & Lauterjung (1997)');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        const kLen = 780;
        kolaPath.setAttribute('stroke-dasharray', `${kLen}`);
        kolaPath.setAttribute('stroke-dashoffset', `${kLen * (1 - easeOut(smooth(rel, 0.04, 0.38)))}`);
        const pS = easeOut(smooth(rel, 0.22, 0.62));
        ktbStraight.setAttribute('y2', topY + (yOfMi(4.66) - topY) * pS);
        vbsBadge.setAttribute('opacity', smooth(rel, 0.45, 0.65));
        ktbLower.setAttribute('opacity', smooth(rel, 0.60, 0.78));
        ktbEnd.setAttribute('opacity', smooth(rel, 0.66, 0.84));
      } };
    }

    /* ======================================================================
     * 5. EARTH APPLE SCALE: 7.6 MI OF 3,959 MI = 0.2% (v031)
     * ====================================================================== */
    if (mode === 'earth-apple') {
      makeHeader(
        root,
        'PLANETARY SCALE · HUMBLING REALITY',
        'Not Even Through the Apple’s Skin',
        'Our absolute record of 7.6 miles is barely 0.2 percent of the journey to Earth’s center',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const cx = 560, cy = 610, R = 325;
      A.svgEl('circle', { cx, cy, r: R, fill: '#261816', stroke: CYAN, 'stroke-width': 6 }, svg);
      A.svgEl('circle', { cx, cy, r: R * 0.96, fill: '#7A281A' }, svg);
      A.svgEl('circle', { cx, cy, r: R * 0.54, fill: '#D96426' }, svg);
      A.svgEl('circle', { cx, cy, r: R * 0.19, fill: '#F7C948' }, svg);

      A.svgEl('line', { x1: cx, y1: cy, x2: cx, y2: cy - R, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, svg);
      svgText(A, svg, { x: cx + 14, y: cy - 150, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Radius: 3,959 mi');
      svgText(A, svg, { x: cx, y: cy + 8, 'text-anchor': 'middle', fill: '#060A10', 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 800 }, 'CORE');
      svgText(A, svg, { x: cx, y: cy + 235, 'text-anchor': 'middle', fill: rgba(INK, 0.85), 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'MANTLE');

      A.svgEl('circle', { cx, cy: cy - R, r: 22, fill: 'none', stroke: AMBER, 'stroke-width': 3 }, svg);
      const zoomG = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('line', { x1: cx + 20, y1: cy - R - 8, x2: 1050, y2: 340, stroke: rgba(AMBER, 0.55), 'stroke-width': 2, 'stroke-dasharray': '6 6' }, zoomG);
      A.svgEl('line', { x1: cx + 20, y1: cy - R + 8, x2: 1050, y2: 830, stroke: rgba(AMBER, 0.55), 'stroke-width': 2, 'stroke-dasharray': '6 6' }, zoomG);

      const bx = 1050, by = 340, bw = 180, bh = 460;
      A.svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: '#182636', stroke: CYAN, 'stroke-width': 3 }, zoomG);
      // Kola penetration = 7.62 / 25 = 30.48% of continental crust
      const kolaH = bh * (7.62 / 25);
      const kolaBar = A.svgEl('rect', { x: bx + 6, y: by, width: bw - 12, height: 0, fill: rgba(AMBER, 0.34), stroke: AMBER, 'stroke-width': 3 }, zoomG);

      svgText(A, zoomG, { x: 1280, y: 400, fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 92, 'font-weight': 800 }, '0.2%');
      svgText(A, zoomG, { x: 1280, y: 446, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 26, 'font-weight': 700 }, 'of the distance to Earth’s center');
      A.svgEl('line', { x1: 1280, y1: 478, x2: 1790, y2: 478, stroke: rgba(MUTED, 0.35), 'stroke-width': 1.5 }, zoomG);

      svgText(A, zoomG, { x: 1280, y: 545, fill: AMBER, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 38, 'font-weight': 800 }, '7.6 mi · Kola SG-3');
      svgText(A, zoomG, { x: 1280, y: 582, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'less than a third of continental crust');

      svgText(A, zoomG, { x: 1280, y: 675, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 38, 'font-weight': 800 }, '22–25 mi · Crust');
      svgText(A, zoomG, { x: 1280, y: 712, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'thin as the skin of an ordinary apple');

      svgText(A, zoomG, { x: bx + bw / 2, y: by - 16, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 700 }, 'CRUST (25 MI)');
      svgText(A, zoomG, { x: bx + bw / 2, y: by + bh + 32, 'text-anchor': 'middle', fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 700 }, '↓ MANTLE');

      makeFooter(root, 'Illustration · Crust section enlarged · Sources: USGS / NASA Earth Fact Sheet');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        zoomG.setAttribute('opacity', easeOut(smooth(rel, 0.12, 0.34)));
        kolaBar.setAttribute('height', kolaH * easeOut(smooth(rel, 0.25, 0.62)));
      } };
    }

    return { fn: () => {} };
  },
  update(state, t, A, s) {
    if (state && typeof state.fn === 'function') {
      state.fn(Math.max(0, t - s.start), s);
    }
  },
};
