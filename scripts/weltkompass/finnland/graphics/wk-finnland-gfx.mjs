import { addText, at, easeOut, rgba, smooth } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

const el = (parent, css, text) => {
  const node = document.createElement('div');
  node.style.cssText = css;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
};

const shadow = 'text-shadow:0 2px 18px rgba(6,13,24,.72)';

function addFootnote(root, pal, text, right = false) {
  return addText(
    root,
    text,
    right ? 960 : 112,
    994,
    `width:848px;${right ? 'text-align:right;' : ''}font:500 20px var(--family);letter-spacing:.03em;color:${pal.muted};${shadow}`,
  );
}

// Accurate simplified cartographic polygons for Northern Europe / Finland (viewBox 0 0 1920 1080)
// Map centered around x=1120 (leaving clean left editorial space on 0..700)
const SWEDEN_POLY = 'M 710 210 L 820 120 L 920 175 L 970 280 L 930 430 L 895 570 L 870 725 L 785 830 L 685 785 L 650 615 L 690 420 Z';
const NORWAY_POLY = 'M 630 220 L 790 65 L 1045 35 L 1165 65 L 1125 130 L 1030 135 L 920 175 L 820 120 L 710 210 L 645 390 L 580 510 L 540 360 Z';
const FINLAND_POLY = 'M 1030 135 L 1125 130 L 1155 185 L 1185 280 L 1180 390 L 1235 495 L 1275 585 L 1225 685 L 1170 735 L 1055 752 L 990 738 L 962 670 L 968 585 L 1015 495 L 1055 415 L 1035 330 L 975 280 L 950 215 L 1005 170 Z';
const RUSSIA_POLY = 'M 1165 65 L 1780 65 L 1780 960 L 1255 960 L 1240 825 L 1275 765 L 1225 685 L 1275 585 L 1235 495 L 1180 390 L 1185 280 L 1155 185 L 1125 130 Z';
const ESTONIA_POLY = 'M 1015 805 L 1140 798 L 1225 812 L 1235 885 L 1125 910 L 1030 895 L 995 848 Z';
const EAST_BORDER_PATH = 'M 1125 130 L 1155 185 L 1185 280 L 1180 390 L 1235 495 L 1275 585 L 1225 685 L 1170 735';

window.DOC_GFX['wk-finnland-gfx'] = {
  build(root, p, A, shot) {
    const { pal } = A;
    const mode = p.mode;

    /* ----------------------------------------------------------------------
     * 1. HELSINKI UNDERGROUND GRANITE CUTAWAY (v008)
     * ---------------------------------------------------------------------- */
    if (mode === 'helsinki-underground') {
      root.style.background = 'linear-gradient(180deg, #0b1626 0%, #13253c 36%, #0b1523 100%)';
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Subtle depth scale lines
      const depthG = A.svgEl('g', { stroke: rgba(pal.muted, 0.14), 'stroke-width': 1 }, svg);
      for (const [y, label] of [[390, '0 m'], [580, '−20 m'], [770, '−45 m']]) {
        A.svgEl('line', { x1: 112, y1: y, x2: 1808, y2: y, 'stroke-dasharray': '6 10' }, depthG);
        const t = A.svgEl('text', {
          x: 1796, y: y - 10, 'text-anchor': 'end', fill: rgba(pal.muted, 0.65),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 600,
        }, svg);
        t.textContent = label;
      }

      // Surface snow ground & Helsinki skyline silhouettes
      A.svgEl('rect', { x: 0, y: 390, width: 1920, height: 690, fill: '#152233' }, svg);
      // Granite bedrock layer
      A.svgEl('path', {
        d: 'M 0 432 Q 380 422 760 435 T 1520 428 L 1920 434 L 1920 1080 L 0 1080 Z',
        fill: '#1b2b3f', stroke: rgba(pal.muted, 0.35), 'stroke-width': 2,
      }, svg);
      // Snow surface strip
      A.svgEl('path', {
        d: 'M 0 388 Q 420 382 880 390 T 1920 386 L 1920 404 L 0 404 Z',
        fill: '#e6eef7',
      }, svg);

      // Helsinki buildings (including cathedral dome silhouette)
      const cityG = A.svgEl('g', { fill: '#223a57', stroke: rgba(pal.ink, 0.25), 'stroke-width': 1.5 }, svg);
      for (const [bx, bw, bh] of [
        [150, 74, 96], [240, 56, 72], [312, 88, 118], [418, 66, 84],
        [510, 96, 108], [1160, 82, 92], [1260, 108, 126], [1390, 72, 86], [1484, 92, 104], [1595, 76, 78],
      ]) {
        A.svgEl('rect', { x: bx, y: 388 - bh, width: bw, height: bh, rx: 2 }, cityG);
        // Warm glowing windows
        for (let wy = 388 - bh + 18; wy < 372; wy += 22) {
          for (let wx = bx + 12; wx < bx + bw - 14; wx += 18) {
            A.svgEl('rect', { x: wx, y: wy, width: 8, height: 11, fill: rgba('#ffd27a', 0.65), stroke: 'none' }, cityG);
          }
        }
      }
      // Helsinki Cathedral silhouette center-left
      A.svgEl('rect', { x: 820, y: 300, width: 170, height: 88, fill: '#274263', stroke: rgba(pal.ink, 0.35) }, svg);
      A.svgEl('path', { d: 'M 862 300 Q 905 220 948 300 Z', fill: '#2d4c72', stroke: rgba(pal.ink, 0.45), 'stroke-width': 2 }, svg);
      A.svgEl('line', { x1: 905, y1: 242, x2: 905, y2: 222, stroke: pal.ink, 'stroke-width': 3 }, svg);

      // Granite fissure lines for geological authenticity
      const cracks = A.svgEl('g', { stroke: rgba('#7fa0c4', 0.14), 'stroke-width': 1.5, fill: 'none' }, svg);
      A.svgEl('path', { d: 'M 140 500 L 260 545 L 340 530 M 1490 480 L 1640 540 L 1750 510 M 620 860 L 790 910 L 960 885 M 1180 870 L 1360 915' }, cracks);

      // Connecting tunnel network
      const tunnels = A.svgEl('path', {
        d: 'M 905 404 V 545 M 370 595 H 1510 M 640 595 V 745 H 1270 V 595 M 905 745 V 830',
        fill: 'none', stroke: rgba(pal.accent, 0.85), 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, svg);

      // 3 excavated granite caverns (Playground, Swimming Hall, Parking / Bunker)
      const caverns = [
        { x: 250, y: 540, w: 310, h: 122, title: 'SPIELPLATZ & SPORT', sub: 'Alltag geschützt vor −20 °C' },
        { x: 750, y: 525, w: 370, h: 138, title: 'FELSEN-SCHWIMMBAD', sub: 'z. B. Itäkeskus · bis 3.800 Plätze' },
        { x: 1290, y: 540, w: 340, h: 122, title: 'PARKHAUS & DEPOT', sub: 'Umbau zum Bunker in 72 Std.' },
      ];
      const cavNodes = caverns.map((c, idx) => {
        const g = A.svgEl('g', {}, svg);
        const arch = `M ${c.x} ${c.y + c.h} V ${c.y + 42} Q ${c.x + c.w / 2} ${c.y - 26} ${c.x + c.w} ${c.y + 42} V ${c.y + c.h} Z`;
        A.svgEl('path', { d: arch, fill: '#0d1a2b', stroke: pal.ink, 'stroke-width': 2.5 }, g);
        const glow = A.svgEl('path', { d: arch, fill: rgba('#ffb84d', 0.14), stroke: pal.accent, 'stroke-width': 3 }, g);
        const t1 = A.svgEl('text', {
          x: c.x + c.w / 2, y: c.y + 62, 'text-anchor': 'middle', fill: pal.ink,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.08em',
        }, g);
        t1.textContent = c.title;
        const t2 = A.svgEl('text', {
          x: c.x + c.w / 2, y: c.y + 96, 'text-anchor': 'middle', fill: pal.muted,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 500,
        }, g);
        t2.textContent = c.sub;
        return { g, glow, at: shot.start + 0.45 + idx * 0.5 };
      });

      // Blast door assembly in lower tunnel (locks shut on "72 Stunden")
      const doorLeft = A.svgEl('rect', { x: 840, y: 720, width: 58, height: 50, rx: 3, fill: '#c8d6e5', stroke: '#0b1523', 'stroke-width': 3 }, svg);
      const doorRight = A.svgEl('rect', { x: 912, y: 720, width: 58, height: 50, rx: 3, fill: '#c8d6e5', stroke: '#0b1523', 'stroke-width': 3 }, svg);
      const sealBadge = el(
        root,
        `position:absolute;left:725px;top:815px;width:470px;padding:14px 22px;border-left:5px solid ${pal.accent};background:${rgba(pal.desk, 0.92)};text-align:left;box-shadow:0 12px 34px rgba(0,0,0,.55)`,
      );
      el(sealBadge, `font:800 32px/1.1 var(--family);color:${pal.accent};letter-spacing:.04em`, '72 STUNDEN → SCHUTZRAUM');
      el(sealBadge, `margin-top:4px;font:500 20px/1.3 var(--family);color:${pal.ink}`, 'Stahltüren verriegelt · Luftfilter aktiv · Granitdecke');

      // Header top-left
      const kicker = addText(root, 'HELSINKI · UNTERGRUND-ARCHITEKTUR', 112, 72,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Zwei Städte übereinander', 112, 112,
        `font:700 58px/1.05 var(--family);letter-spacing:-.025em;color:${pal.ink};${shadow}`);

      addFootnote(root, pal, 'Illustration · nicht maßstabsgetreu · Stadt Helsinki Underground Master Plan');
      return { mode, tunnels, cavNodes, doorLeft, doorRight, sealBadge, kicker, title };
    }

    /* ----------------------------------------------------------------------
     * 2. DISTRICT HEATING UNDER PAVEMENT (v006)
     * ---------------------------------------------------------------------- */
    if (mode === 'district-heating') {
      root.style.background = 'linear-gradient(180deg, #0d1c30 0%, #152b44 45%, #0b1625 100%)';
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Left unheated snow vs Right heated Helsinki pavement
      A.svgEl('rect', { x: 112, y: 465, width: 1696, height: 42, fill: '#31475f', rx: 3 }, svg);
      // Paving stone joints
      for (let x = 152; x < 1780; x += 68) {
        A.svgEl('line', { x1: x, y1: 465, x2: x, y2: 507, stroke: rgba('#0c1726', 0.65), 'stroke-width': 2 }, svg);
      }
      // Subsurface soil / sand bed
      A.svgEl('rect', { x: 112, y: 507, width: 1696, height: 350, fill: '#132235' }, svg);
      A.svgEl('rect', { x: 112, y: 507, width: 1696, height: 350, fill: 'none', stroke: rgba(pal.muted, 0.25), 'stroke-width': 1.5 }, svg);

      // Snow bank on far left (unheated side)
      A.svgEl('path', { d: 'M 112 465 Q 250 400 420 442 Q 520 462 590 465 Z', fill: '#e8f1fb' }, svg);
      // Warm surface glow on heated pavement (x: 620..1760)
      const heatGlow = A.svgEl('rect', { x: 600, y: 425, width: 1160, height: 40, fill: rgba(pal.accent, 0.24), rx: 16 }, svg);

      // District heating pipes loop under pavement
      const pipeOutline = A.svgEl('path', {
        d: 'M 190 735 H 640 V 585 H 1680 V 665 H 640 V 735',
        fill: 'none', stroke: '#4c2b1a', 'stroke-width': 34, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
      }, svg);
      const pipeFlow = A.svgEl('path', {
        d: 'M 190 735 H 640 V 585 H 1680 V 665 H 640',
        fill: 'none', stroke: pal.accent, 'stroke-width': 18, 'stroke-linejoin': 'round', 'stroke-linecap': 'round',
        'stroke-dasharray': '28 18',
      }, svg);

      // Rising heat arrows through pavement
      const arrows = [];
      for (let x = 720; x <= 1620; x += 180) {
        const a = A.svgEl('path', {
          d: `M ${x} 555 V 485 M ${x - 12} 500 L ${x} 482 L ${x + 12} 500`,
          fill: 'none', stroke: '#ffb84d', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }, svg);
        arrows.push(a);
      }

      // Labels directly on diagram
      const labels = [
        [240, 388, 'LUFT: −15 °C', pal.muted, 24],
        [1180, 388, 'GEHWEG: SCHNEEFREI (> 0 °C)', '#ffd27a', 26],
        [360, 795, 'ABWÄRME AUS KRAFTWERK', pal.ink, 22],
        [1180, 745, 'FERNWÄRMEROHRE UNTER DEM PFLASTER', pal.accent, 24],
      ];
      for (const [x, y, txt, col, sz] of labels) {
        const t = A.svgEl('text', {
          x, y, 'text-anchor': 'middle', fill: col,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': sz, 'font-weight': 800, 'letter-spacing': '0.1em',
        }, svg);
        t.textContent = txt;
      }

      const kicker = addText(root, 'HELSINKI · WINTERINFRASTRUKTUR', 112, 86,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Beheizte Straßen mit Fernwärme', 112, 128,
        `font:700 58px/1.05 var(--family);letter-spacing:-.025em;color:${pal.ink};${shadow}`);

      addFootnote(root, pal, 'Illustration · nicht maßstabsgetreu · Fernwärmenetz Helsinki (Helen)');
      return { mode, pipeOutline, pipeFlow, heatGlow, arrows, kicker, title };
    }

    /* ----------------------------------------------------------------------
     * 3. EASTERN BORDER (1.340 km) & NATO 2023 MAP (v003 / v028)
     * ---------------------------------------------------------------------- */
    if (mode === 'border-hook' || mode === 'nato-2023') {
      const isNato = mode === 'nato-2023';
      root.style.background = `radial-gradient(ellipse at 60% 48%, ${isNato ? '#142a48' : '#13243b'}, ${pal.bg} 65%, ${pal.desk})`;
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Graticule
      const gridG = A.svgEl('g', { stroke: rgba(pal.muted, 0.11), 'stroke-width': 1, fill: 'none' }, svg);
      for (let x = 160; x < 1920; x += 160) A.svgEl('line', { x1: x, y1: 0, x2: x, y2: 1080 }, gridG);
      for (let y = 140; y < 1080; y += 140) A.svgEl('line', { x1: 0, y1: y, x2: 1920, y2: y }, gridG);

      const mapG = A.svgEl('g', { 'transform-origin': '1140px 480px' }, svg);
      const natoFill = isNato ? '#1d4c85' : '#192e47';
      const natoStroke = isNato ? rgba('#9ec5ff', 0.45) : rgba(pal.muted, 0.35);

      A.svgEl('path', { d: RUSSIA_POLY, fill: '#18212f', stroke: rgba(pal.muted, 0.28), 'stroke-width': 2 }, mapG);
      A.svgEl('path', { d: NORWAY_POLY, fill: natoFill, stroke: natoStroke, 'stroke-width': 2 }, mapG);
      A.svgEl('path', { d: SWEDEN_POLY, fill: natoFill, stroke: natoStroke, 'stroke-width': 2 }, mapG);
      A.svgEl('path', { d: ESTONIA_POLY, fill: natoFill, stroke: natoStroke, 'stroke-width': 2 }, mapG);

      const fiPath = A.svgEl('path', {
        d: FINLAND_POLY,
        fill: isNato ? '#2560a5' : '#244163',
        stroke: '#f4edda',
        'stroke-width': 3,
      }, mapG);

      // 1,340 km Eastern Border highlight line
      const borderLine = A.svgEl('path', {
        d: EAST_BORDER_PATH,
        fill: 'none', stroke: pal.accent, 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, mapG);
      const borderGlow = A.svgEl('path', {
        d: EAST_BORDER_PATH,
        fill: 'none', stroke: rgba(pal.accent, 0.32), 'stroke-width': 24, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, mapG);

      // Country labels
      for (const [name, x, y, col, sz] of [
        ['FINNLAND', 1124, 515, '#f4edda', 24],
        ['RUSSLAND', 1480, 470, rgba(pal.muted, 0.72), 26],
        ['SCHWEDEN', 805, 535, rgba(pal.muted, 0.65), 20],
        ['ESTLAND', 1120, 862, rgba(pal.muted, 0.7), 18],
      ]) {
        const lbl = A.svgEl('text', {
          x, y, 'text-anchor': 'middle', fill: col,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': sz, 'font-weight': 800, 'letter-spacing': '0.16em',
        }, mapG);
        lbl.textContent = name;
      }

      // Helsinki dot
      A.svgEl('circle', { cx: 1096, cy: 740, r: 8, fill: pal.accent, stroke: '#fff', 'stroke-width': 2.5 }, mapG);
      const hLbl = A.svgEl('text', {
        x: 1096, y: 720, 'text-anchor': 'middle', fill: pal.ink,
        'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700,
      }, mapG);
      hLbl.textContent = 'Helsinki';

      // Border callout right next to line
      const bLbl = A.svgEl('text', {
        x: 1298, y: 585, 'text-anchor': 'start', fill: pal.accent,
        'font-family': 'Inter, Arial, sans-serif', 'font-size': 30, 'font-weight': 800,
      }, mapG);
      bLbl.textContent = '1.340 km';

      // Left gradient scrim + floating editorial stats
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, ${rgba(pal.desk, 0.90)} 0%, ${rgba(pal.desk, 0.54)} 36%, transparent 56%)`);
      const kicker = addText(root, isNato ? 'ZEITENWENDE IM NORDEN' : 'GEOGRAFIE · NORDEUROPA', 112, 114,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, isNato ? 'NATO-Beitritt\n4. April 2023' : '1.340 Kilometer\nOstgrenze', 112, 158,
        `width:600px;white-space:pre-line;font:700 66px/1.05 var(--family);letter-spacing:-.03em;color:${pal.ink};${shadow}`);

      const facts = isNato
        ? [
            ['2023 · NATO', 'Jahrzehnte der militärischen Neutralität enden'],
            ['1.340 km', 'Längste NATO-Landgrenze zu Russland'],
            ['WEHRPFLICHT', 'Streng verankert · rund 50.000 Schutzräume'],
          ]
        : [
            ['< 6 STUNDEN', 'Tageslicht im Dezember in Helsinki'],
            ['1.340 km', 'Direkte Ostgrenze zu Russland'],
            ['PLATZ #1', 'Seit Jahren an der Spitze der Glücksstudie'],
          ];

      const badges = facts.map(([head, sub], i) => {
        const y = 395 + i * 118;
        const wrap = el(root, `position:absolute;left:112px;top:${y}px;width:480px;padding-left:20px;border-left:4px solid ${pal.accent}`);
        el(wrap, `font:800 32px/1.15 var(--family);color:${pal.ink};${shadow}`, head);
        el(wrap, `margin-top:4px;font:500 22px/1.3 var(--family);color:${pal.muted};${shadow}`, sub);
        return { wrap, at: shot.start + 0.55 + i * 0.7 };
      });

      addFootnote(root, pal, isNato ? 'Schematische Karte · NATO-Mitgliedschaft seit 4. April 2023 (Quelle: NATO / Raja)' : 'Schematische Karte · Finnische Ostgrenze (Quelle: Finnische Grenzbehörde)');
      return { mode, mapG, fiPath, borderLine, borderGlow, kicker, title, badges };
    }

    /* ----------------------------------------------------------------------
     * 4. SAUNA RATIO OVERLAY ON LIVE STEAM CLIP (v011)
     * ---------------------------------------------------------------------- */
    if (mode === 'sauna-ratio') {
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, ${rgba(pal.desk, 0.84)} 0%, ${rgba(pal.desk, 0.55)} 54%, ${rgba(pal.desk, 0.22)} 100%)`);
      const kicker = addText(root, 'FINNISCHE SAUNAKULTUR', 112, 165,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Mehr als 3 Millionen Saunen', 112, 208,
        `width:960px;font:700 62px/1.08 var(--family);letter-spacing:-.025em;color:${pal.ink};${shadow}`);

      const rows = [
        { label: 'EINWOHNER IN FINNLAND', val: '≈ 5,5 Mio.', pct: 1.0, col: rgba(pal.ink, 0.85) },
        { label: 'SAUNEN IM LAND', val: '> 3,0 Mio.', pct: 0.56, col: pal.accent },
      ].map((r, i) => {
        const y = 370 + i * 168;
        const box = el(root, `position:absolute;left:112px;top:${y}px;width:920px`);
        const top = el(box, 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px');
        el(top, `font:700 22px var(--family);letter-spacing:.14em;color:${pal.muted};${shadow}`, r.label);
        el(top, `font:800 54px/1 var(--family);color:${r.col};${shadow}`, r.val);
        const track = el(box, `height:18px;background:${rgba(pal.ink, 0.16)};border-radius:9px;overflow:hidden`);
        const bar = el(track, `height:100%;width:0%;background:${r.col};border-radius:9px`);
        return { box, bar, pct: r.pct, at: shot.start + 0.45 + i * 0.65 };
      });

      const sub = addText(root, 'Rechnerisch kommt auf fast jeden zweiten Einwohner eine eigene Sauna.', 112, 748,
        `width:860px;font:500 28px/1.4 var(--family);color:${pal.ink};padding-left:20px;border-left:4px solid ${pal.accent};${shadow}`);

      addFootnote(root, pal, 'Quellen: Statistics Finland · UNESCO-Kulturerbe (seit 2020)');
      return { mode, kicker, title, rows, sub };
    }

    /* ----------------------------------------------------------------------
     * 5. BUS STOP 2-METER RULE OVERLAY ON LIVE STREET CLIP (v014)
     * ---------------------------------------------------------------------- */
    if (mode === 'bus-stop-distance') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, rgba(10,20,34,.18) 0%, rgba(10,20,34,.35) 55%, rgba(10,20,34,.82) 100%)`);
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Architectural dimension arrows across lower third
      const g = A.svgEl('g', {}, svg);
      const pts = [360, 820, 1280, 1740];
      for (const px of pts) {
        // Minimal human pin marker
        A.svgEl('circle', { cx: px, cy: 760, r: 16, fill: pal.ink }, g);
        A.svgEl('path', { d: `M ${px - 22} 842 Q ${px - 22} 790 ${px} 790 Q ${px + 22} 790 ${px + 22} 842 Z`, fill: pal.ink }, g);
        A.svgEl('line', { x1: px, y1: 860, x2: px, y2: 912, stroke: rgba(pal.ink, 0.5), 'stroke-width': 2 }, g);
      }
      const spans = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = pts[i] + 28, x2 = pts[i + 1] - 28;
        const sg = A.svgEl('g', {}, svg);
        A.svgEl('line', { x1, y1: 886, x2, y2: 886, stroke: pal.accent, 'stroke-width': 4 }, sg);
        A.svgEl('path', { d: `M ${x1 + 14} 874 L ${x1} 886 L ${x1 + 14} 898 M ${x2 - 14} 874 L ${x2} 886 L ${x2 - 14} 898`, fill: 'none', stroke: pal.accent, 'stroke-width': 4 }, sg);
        const t = A.svgEl('text', {
          x: (x1 + x2) / 2, y: 868, 'text-anchor': 'middle', fill: pal.accent,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 34, 'font-weight': 800,
        }, sg);
        t.textContent = '2,0 m';
        spans.push({ sg, at: shot.start + 0.45 + i * 0.45 });
      }

      const kicker = addText(root, 'ALLTAG IN HELSINKI', 112, 622,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Zwei Meter Abstand · kein erzwungener Smalltalk', 112, 660,
        `font:700 44px/1.1 var(--family);color:${pal.ink};${shadow}`);

      return { mode, g, spans, kicker, title };
    }

    /* ----------------------------------------------------------------------
     * 6. EDITORIAL CONCEPT WORD ON LIVE CLIP (KALSARIKÄNNIT v016 / SISU v022)
     * ---------------------------------------------------------------------- */
    if (mode === 'word-editorial') {
      el(root, `position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%, ${rgba(pal.desk, 0.52)} 0%, ${rgba(pal.desk, 0.82)} 100%)`);
      const wrap = el(root, 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 140px');
      const k = el(wrap, `font:700 24px var(--family);letter-spacing:.28em;color:${pal.accent};text-transform:uppercase;${shadow}`, p.kicker || 'FINNISCHER BEGRIFF');
      const word = el(wrap, `margin-top:20px;font:800 ${p.size || 124}px/1 var(--family);letter-spacing:-.02em;color:${pal.ink};text-shadow:0 8px 34px rgba(0,0,0,.78)`, p.word || 'SISU');
      const rule = el(wrap, `margin:28px 0;height:5px;width:0px;background:${pal.accent};border-radius:3px`);
      const desc = el(wrap, `max-width:1120px;font:500 34px/1.38 var(--family);color:${pal.ink};${shadow}`, p.desc || '');
      const phonetic = p.phonetic ? el(wrap, `margin-top:18px;font:500 22px var(--family);letter-spacing:.12em;color:${pal.muted};${shadow}`, p.phonetic) : null;
      return { mode, k, word, rule, desc, phonetic };
    }

    /* ----------------------------------------------------------------------
     * 7. WORLD HAPPINESS REPORT – LEBENSZUFRIEDENHEIT (v017)
     * ---------------------------------------------------------------------- */
    if (mode === 'happiness-ladder') {
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, ${rgba(pal.desk, 0.88)} 0%, ${rgba(pal.desk, 0.64)} 58%, ${rgba(pal.desk, 0.28)} 100%)`);
      const kicker = addText(root, 'WORLD HAPPINESS REPORT · GALLUP & OXFORD', 112, 136,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);

      const strike = addText(root, 'Ständige Euphorie & Dauergrinsen', 112, 210,
        `font:600 44px/1.1 var(--family);color:${rgba(pal.muted, 0.65)};text-decoration:line-through;text-decoration-color:${pal.accent};text-decoration-thickness:4px;${shadow}`);

      const hero = addText(root, 'Lebenszufriedenheit', 112, 290,
        `font:800 84px/1.04 var(--family);letter-spacing:-.03em;color:${pal.ink};${shadow}`);

      // Cantril ladder 0..10 visual scale
      const scaleWrap = el(root, 'position:absolute;left:112px;top:450px;width:960px');
      const scaleTop = el(scaleWrap, 'display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px');
      el(scaleTop, `font:700 22px var(--family);letter-spacing:.16em;color:${pal.muted};${shadow}`, 'CANTRIL-LEITER (0 – 10)');
      el(scaleTop, `font:800 36px var(--family);color:${pal.accent};${shadow}`, '#1 FINNLAND · ≈ 7,7 / 10');
      const track = el(scaleWrap, `position:relative;height:22px;background:${rgba(pal.ink, 0.16)};border-radius:11px;overflow:hidden`);
      const fill = el(track, `height:100%;width:0%;background:linear-gradient(90deg, #ff8f3a, ${pal.accent});border-radius:11px`);

      const pillars = [
        ['SICHERHEIT', 'Stabiles soziales Netz gegen Existenzängste'],
        ['VERTRAUEN', 'Hohes Vertrauen in Institutionen & Nachbarn'],
        ['FREIHEIT', 'Eigenständige Lebensentscheidungen im Alltag'],
      ].map(([h, s], i) => {
        const box = el(root, `position:absolute;left:${112 + i * 340}px;top:595px;width:305px;padding-top:18px;border-top:3px solid ${pal.accent}`);
        el(box, `font:800 24px var(--family);letter-spacing:.08em;color:${pal.ink};${shadow}`, h);
        el(box, `margin-top:8px;font:500 20px/1.38 var(--family);color:${pal.muted};${shadow}`, s);
        return { box, at: shot.start + 1.0 + i * 0.45 };
      });

      addFootnote(root, pal, 'Quelle: World Happiness Report (Gallup / Oxford Wellbeing Research Centre)');
      return { mode, kicker, strike, hero, fill, pillars };
    }

    /* ----------------------------------------------------------------------
     * 8. HELSINKI LOST WALLET TEST 11/12 (v020)
     * ---------------------------------------------------------------------- */
    if (mode === 'wallet-experiment') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(pal.desk, 0.72)} 0%, ${rgba(pal.desk, 0.82)} 100%)`);
      const kicker = addText(root, 'INTERNATIONALER EHRLICHKEITSTEST · HELSINKI', 112, 130,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const big = addText(root, '11 von 12', 112, 178,
        `font:800 108px/1 var(--family);letter-spacing:-.03em;color:${pal.ink};${shadow}`);
      const sub = addText(root, 'verlorene Geldbörsen kamen vollständig zurück · Spitzenplatz weltweit', 112, 306,
        `font:500 32px/1.3 var(--family);color:${pal.muted};${shadow}`);

      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // 12 crisp wallet icons in a clean 6x2 editorial grid
      const wallets = [];
      for (let i = 0; i < 12; i++) {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const x = 140 + col * 276;
        const y = 450 + row * 215;
        const returned = i < 11;
        const wg = A.svgEl('g', {}, svg);
        // Wallet body
        A.svgEl('rect', {
          x, y, width: 210, height: 136, rx: 14,
          fill: returned ? rgba(pal.accent, 0.22) : rgba(pal.muted, 0.10),
          stroke: returned ? pal.accent : rgba(pal.muted, 0.35),
          'stroke-width': returned ? 4 : 2.5,
        }, wg);
        // Clasp
        A.svgEl('rect', {
          x: x + 150, y: y + 48, width: 64, height: 40, rx: 8,
          fill: returned ? pal.accent : rgba(pal.muted, 0.28),
        }, wg);
        // Check or X
        const mark = A.svgEl('text', {
          x: x + 76, y: y + 84, 'text-anchor': 'middle',
          fill: returned ? pal.ink : rgba(pal.muted, 0.55),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 46, 'font-weight': 800,
        }, wg);
        mark.textContent = returned ? '✓' : '×';
        const num = A.svgEl('text', {
          x: x + 105, y: y + 168, 'text-anchor': 'middle',
          fill: returned ? pal.ink : rgba(pal.muted, 0.5),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700,
        }, wg);
        num.textContent = returned ? `#${i + 1} ZURÜCK` : '#12 WEG';
        wallets.push({ wg, at: shot.start + 0.35 + i * 0.16 });
      }

      addFootnote(root, pal, "Quelle: Reader's Digest Global Lost Wallet Honesty Test (16 Großstädte weltweit)");
      return { mode, kicker, big, sub, wallets };
    }

    /* ----------------------------------------------------------------------
     * 9. INCOME-BASED SPEEDING FINE COMPARISON: 200 € vs > 120.000 € (v021)
     * ---------------------------------------------------------------------- */
    if (mode === 'speed-fine-compare') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(pal.desk, 0.72)} 0%, ${rgba(pal.desk, 0.88)} 100%)`);
      const kicker = addText(root, 'VERKEHRSSTRAFEN NACH EINKOMMEN (PÄIVÄSAKKO)', 112, 118,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Ein einziger Blitzer', 112, 160,
        `font:700 64px/1.05 var(--family);letter-spacing:-.025em;color:${pal.ink};${shadow}`);

      // Left column: Germany fixed fine
      const leftCard = el(root, `position:absolute;left:112px;top:360px;width:620px;padding:38px 42px;background:${rgba(pal.bgSoft, 0.82)};border-top:5px solid ${pal.muted};box-shadow:0 16px 40px rgba(0,0,0,.45)`);
      el(leftCard, `font:700 22px var(--family);letter-spacing:.18em;color:${pal.muted}`, 'DEUTSCHLAND · FESTBETRAG');
      el(leftCard, `margin-top:18px;font:800 84px/1 var(--family);color:${pal.ink}`, '≈ 200 €');
      el(leftCard, `margin-top:18px;font:500 24px/1.4 var(--family);color:${pal.muted}`, 'Unabhängig vom Einkommen – für Spitzenverdiener kaum spürbar.');

      // Right column: Finland day-fine record
      const rightCard = el(root, `position:absolute;left:820px;top:300px;width:988px;padding:44px 48px;background:${rgba('#1d2e45', 0.92)};border-top:6px solid ${pal.accent};box-shadow:0 22px 54px rgba(0,0,0,.6)`);
      el(rightCard, `font:700 22px var(--family);letter-spacing:.18em;color:${pal.accent}`, 'FINNLAND · EINKOMMENSABHÄNGIGER TAGESSATZ');
      const fineVal = el(rightCard, `margin-top:20px;font:800 108px/1 var(--family);letter-spacing:-.03em;color:${pal.accent};${shadow}`, '> 120.000 €');
      el(rightCard, `margin-top:20px;font:500 26px/1.42 var(--family);color:${pal.ink}`, 'Schwere Verstöße werden direkt am Netto-Tageseinkommen berechnet – damit Regeln für alle gleich stark wirken.');

      addFootnote(root, pal, 'Quelle: Poliisi Finland (Päiväsakko-System) · Rekordfall 2023: 121.000 €');
      return { mode, kicker, title, leftCard, rightCard, fineVal };
    }

    /* ----------------------------------------------------------------------
     * 10. HELSINKI ↔ TALLINN FERRY ROUTE MAP (v025)
     * ---------------------------------------------------------------------- */
    if (mode === 'helsinki-tallinn-ferry') {
      root.style.background = `radial-gradient(ellipse at 56% 52%, #132d4a, ${pal.bg} 66%, ${pal.desk})`;
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Subtle maritime grid
      const gridG = A.svgEl('g', { stroke: rgba(pal.muted, 0.11), 'stroke-width': 1 }, svg);
      for (let x = 160; x < 1920; x += 160) A.svgEl('line', { x1: x, y1: 0, x2: x, y2: 1080 }, gridG);
      for (let y = 140; y < 1080; y += 140) A.svgEl('line', { x1: 0, y1: y, x2: 1920, y2: y }, gridG);

      // Southern Finland coast (top, extends cleanly off-canvas left & right)
      A.svgEl('path', {
        d: 'M -40 -20 L 1960 -20 L 1960 265 Q 1680 310 1440 285 Q 1240 345 1040 310 Q 820 355 580 310 Q 280 285 -40 240 Z',
        fill: '#203854', stroke: rgba(pal.ink, 0.42), 'stroke-width': 2.5,
      }, svg);
      // Northern Estonia coast (bottom, extends cleanly off-canvas right)
      A.svgEl('path', {
        d: 'M 420 1120 Q 520 845 740 778 Q 980 785 1190 735 Q 1420 775 1670 745 L 1960 795 L 1960 1120 Z',
        fill: '#1b314a', stroke: rgba(pal.ink, 0.42), 'stroke-width': 2.5,
      }, svg);

      // Sea label
      const seaLbl = A.svgEl('text', {
        x: 1520, y: 552, 'text-anchor': 'middle', fill: rgba(pal.muted, 0.45),
        'font-family': 'Inter, Arial, sans-serif', 'font-size': 24, 'font-weight': 700, 'letter-spacing': '0.28em',
      }, svg);
      seaLbl.textContent = 'FINNISCHER MEERBUSEN';

      // Animated ferry route Helsinki (1150, 318) -> Tallinn (1130, 765)
      const route = A.svgEl('path', {
        d: 'M 1150 318 C 1175 460, 1110 610, 1130 765',
        fill: 'none', stroke: pal.accent, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': '16 14',
      }, svg);

      // Cities
      for (const [cx, cy, name, sub, ty] of [
        [1150, 318, 'HELSINKI', 'FINNLAND', 252],
        [1130, 765, 'TALLINN', 'ESTLAND', 850],
      ]) {
        A.svgEl('circle', { cx, cy, r: 13, fill: pal.accent, stroke: '#fff', 'stroke-width': 3.5 }, svg);
        const t1 = A.svgEl('text', {
          x: cx + 28, y: ty, fill: pal.ink,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 36, 'font-weight': 800, 'letter-spacing': '0.08em',
        }, svg);
        t1.textContent = name;
        const t2 = A.svgEl('text', {
          x: cx + 28, y: ty + 30, fill: pal.muted,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 600, 'letter-spacing': '0.16em',
        }, svg);
        t2.textContent = sub;
      }

      // Left editorial panel
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, ${rgba(pal.desk, 0.90)} 0%, ${rgba(pal.desk, 0.48)} 36%, transparent 56%)`);
      const kicker = addText(root, 'EINKAUFSTOURISMUS AUF SEE', 112, 165,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, 'Helsinki ↔ Tallinn', 112, 208,
        `font:700 64px/1.05 var(--family);letter-spacing:-.025em;color:${pal.ink};${shadow}`);

      const info = el(root, `position:absolute;left:112px;top:350px;width:460px;padding-left:22px;border-left:4px solid ${pal.accent}`);
      el(info, `font:800 44px/1.1 var(--family);color:${pal.accent};${shadow}`, '≈ 2 Stunden · 80 km');
      el(info, `margin-top:12px;font:500 24px/1.4 var(--family);color:${pal.ink};${shadow}`, 'Tägliche Großfähren über die Ostsee wegen deutlich niedrigerer Getränkesteuern in Estland.');

      addFootnote(root, pal, 'Schematische Seekarte · Port of Helsinki (Passagierverkehr Helsinki–Tallinn)');
      return { mode, route, kicker, title, info };
    }

    return { mode };
  },

  update(s, t, A, shot) {
    const dur = Math.max(0.01, (shot.end || 0) - (shot.start || 0));
    const elap = t - shot.start;
    const u = Math.max(0, Math.min(1, elap / dur));
    const mode = s.mode;

    if (mode === 'helsinki-underground') {
      const len = s.tunnels.getTotalLength ? s.tunnels.getTotalLength() : 2800;
      const draw = easeOut(Math.min(1, u * 2.1));
      s.tunnels.setAttribute('stroke-dasharray', `${len}`);
      s.tunnels.setAttribute('stroke-dashoffset', `${len * (1 - draw)}`);
      for (const c of s.cavNodes) {
        const p = easeOut((t - c.at) / 0.45);
        c.g.setAttribute('opacity', p.toFixed(3));
      }
      const lock = easeOut((u - 0.46) / 0.22);
      s.doorLeft.setAttribute('x', (840 + 28 * lock).toFixed(1));
      s.doorRight.setAttribute('x', (912 - 28 * lock).toFixed(1));
      const pSeal = easeOut((u - 0.54) / 0.18);
      s.sealBadge.style.opacity = pSeal.toFixed(3);
      s.sealBadge.style.transform = `translateY(${((1 - pSeal) * 18).toFixed(1)}px)`;
      return;
    }

    if (mode === 'district-heating') {
      s.pipeFlow.setAttribute('stroke-dashoffset', `${(-elap * 72).toFixed(1)}`);
      const pulse = 0.24 + 0.12 * Math.sin(u * Math.PI * 4);
      s.heatGlow.setAttribute('fill', `rgba(255,107,0,${pulse.toFixed(3)})`);
      for (let i = 0; i < s.arrows.length; i++) {
        const a = easeOut((elap - (0.3 + i * 0.15)) / 0.35);
        s.arrows[i].setAttribute('opacity', a.toFixed(3));
      }
      return;
    }

    if (mode === 'border-hook' || mode === 'nato-2023') {
      const scale = 1.0 + 0.055 * smooth(u);
      s.mapG.setAttribute('transform', `scale(${scale.toFixed(4)})`);
      const blen = s.borderLine.getTotalLength ? s.borderLine.getTotalLength() : 900;
      const bp = easeOut(u * 1.9);
      s.borderLine.setAttribute('stroke-dasharray', `${blen}`);
      s.borderLine.setAttribute('stroke-dashoffset', `${blen * (1 - bp)}`);
      s.borderGlow.setAttribute('opacity', (0.35 + 0.25 * Math.sin(u * Math.PI * 3)).toFixed(3));
      for (const b of s.badges) {
        const p = easeOut((t - b.at) / 0.45);
        b.wrap.style.opacity = p.toFixed(3);
        b.wrap.style.transform = `translateX(${((1 - p) * -22).toFixed(1)}px)`;
      }
      return;
    }

    if (mode === 'sauna-ratio') {
      for (const r of s.rows) {
        const p = easeOut((t - r.at) / 0.72);
        r.box.style.opacity = Math.min(1, p * 1.4).toFixed(3);
        r.bar.style.width = `${(r.pct * 100 * p).toFixed(1)}%`;
      }
      const sp = easeOut((elap - 1.3) / 0.5);
      s.sub.style.opacity = sp.toFixed(3);
      return;
    }

    if (mode === 'bus-stop-distance') {
      const base = easeOut((elap - 0.12) / 0.35);
      s.g.setAttribute('opacity', base.toFixed(3));
      for (const sp of s.spans) {
        sp.sg.setAttribute('opacity', easeOut((t - sp.at) / 0.35).toFixed(3));
      }
      return;
    }

    if (mode === 'word-editorial') {
      const p1 = easeOut((elap - 0.1) / 0.45);
      const p2 = easeOut((elap - 0.35) / 0.55);
      const p3 = easeOut((elap - 0.62) / 0.5);
      s.k.style.opacity = p1.toFixed(3);
      s.word.style.opacity = p1.toFixed(3);
      s.word.style.transform = `scale(${(0.95 + 0.05 * p1).toFixed(4)})`;
      s.rule.style.width = `${(180 * p2).toFixed(1)}px`;
      s.desc.style.opacity = p3.toFixed(3);
      s.desc.style.transform = `translateY(${((1 - p3) * 14).toFixed(1)}px)`;
      if (s.phonetic) s.phonetic.style.opacity = p3.toFixed(3);
      return;
    }

    if (mode === 'happiness-ladder') {
      const pFill = easeOut((elap - 0.4) / 0.85);
      s.fill.style.width = `${(77 * pFill).toFixed(1)}%`;
      for (const pil of s.pillars) {
        const p = easeOut((t - pil.at) / 0.45);
        pil.box.style.opacity = p.toFixed(3);
        pil.box.style.transform = `translateY(${((1 - p) * 16).toFixed(1)}px)`;
      }
      return;
    }

    if (mode === 'wallet-experiment') {
      for (const w of s.wallets) {
        const p = easeOut((t - w.at) / 0.28);
        w.wg.setAttribute('opacity', p.toFixed(3));
      }
      return;
    }

    if (mode === 'speed-fine-compare') {
      const pL = easeOut((elap - 0.2) / 0.45);
      const pR = easeOut((elap - 0.78) / 0.55);
      s.leftCard.style.opacity = pL.toFixed(3);
      s.leftCard.style.transform = `translateY(${((1 - pL) * 18).toFixed(1)}px)`;
      s.rightCard.style.opacity = pR.toFixed(3);
      s.rightCard.style.transform = `translateY(${((1 - pR) * 24).toFixed(1)}px)`;
      return;
    }

    if (mode === 'helsinki-tallinn-ferry') {
      const len = s.route.getTotalLength ? s.route.getTotalLength() : 500;
      const draw = easeOut(u * 1.8);
      s.route.setAttribute('stroke-dasharray', `${len}`);
      s.route.setAttribute('stroke-dashoffset', `${len * (1 - draw)}`);
      const pI = easeOut((elap - 0.42) / 0.5);
      s.info.style.opacity = pI.toFixed(3);
    }
  },
};
