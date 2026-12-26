// tb-kola-gfx.mjs — Editorial technical diagrams for Tiefenblick Doku EP01 (Kola SG-3 & KTB Bayern)
// Pure deterministic time-based SVG/HTML craft (0% WebGL, 0% hand-typed geo polygons, 0% glass/border-left boxes).
// Palette: Tiefenblick Doku (#0C121B obsidian, #F8FAFD ink, #F0B840 amber gold, #E85D3F thermal red).

import { addText, at, easeOut, rgba, smooth } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

const INK = '#F8FAFD';
const MUTED = '#9FB0C4';
const GOLD = '#F0B840';
const RED = '#E85D3F';
const CYAN = '#4CC3D9';
const BG_TOP = '#0A1018';
const BG_BOT = '#111A28';

function makeHeader(root, kicker, title, subtitle) {
  addText(
    root,
    kicker,
    112,
    72,
    `font:700 20px var(--family);letter-spacing:.22em;text-transform:uppercase;color:${GOLD}`,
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
      `max-width:1360px;font:400 24px/1.35 var(--family);color:${MUTED}`,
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

window.DOC_GFX['tb-kola-gfx'] = {
  build(root, p, A) {
    const mode = p.mode;
    root.style.background = `linear-gradient(180deg, ${BG_TOP} 0%, ${BG_BOT} 100%)`;
    root.style.overflow = 'hidden';

    /* ======================================================================
     * 1. DEPTH CUTAWAY: KOLA 12.262 m vs MARIANA vs EVEREST + ZUGSPITZE (v002)
     * ====================================================================== */
    if (mode === 'depth-cutaway') {
      makeHeader(
        root,
        'TIEFENVERGLEICH · SENKRECHTE MARKE',
        '12.262 Meter tief in die Erdkruste',
        'Tiefer als der Marianengraben – und tiefer als Mount Everest und Zugspitze zusammen',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const topY = 265;
      const botY = 935;
      const maxM = 13000;
      const yOf = (m) => topY + (m / maxM) * (botY - topY);

      // Subtle geological depth ruler lines
      const gridG = A.svgEl('g', { stroke: rgba(MUTED, 0.16), 'stroke-width': 1 }, svg);
      for (const m of [0, 3000, 6000, 9000, 12000]) {
        const y = yOf(m);
        A.svgEl('line', { x1: 112, y1: y, x2: 1808, y2: y, 'stroke-dasharray': m === 0 ? '' : '6 10' }, gridG);
        svgText(A, svg, {
          x: 1808, y: y - 10, 'text-anchor': 'end', fill: rgba(MUTED, 0.7),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 600,
        }, m === 0 ? '0 m · Oberfläche' : `−${m.toLocaleString('de-DE')} m`);
      }

      // Surface hairline
      A.svgEl('line', { x1: 112, y1: topY, x2: 1808, y2: topY, stroke: rgba(INK, 0.55), 'stroke-width': 2 }, svg);

      // 3 Vertical depth columns:
      // Col 1: Marianengraben (10.984 m)
      // Col 2: Everest (8.849 m) + Zugspitze (2.962 m) = 11.811 m
      // Col 3: Kola SG-3 (12.262 m)
      const cols = [
        {
          cx: 410, depth: 10984, w: 260, color: CYAN,
          title: 'MARIANENGRABEN', val: '10.984 m', sub: 'Tiefster Punkt der Ozeane',
          atT: 0.15,
        },
        {
          cx: 910, depth: 11811, split: 8849, w: 260, color: '#8FA8C2', color2: '#C5D4E3',
          title: 'EVEREST + ZUGSPITZE', val: '11.811 m', sub: '8.849 m + 2.962 m gestapelt',
          atT: 0.40,
        },
        {
          cx: 1410, depth: 12262, w: 280, color: GOLD,
          title: 'KOLA-BOHRUNG SG-3', val: '12.262 m', sub: 'Tiefster Punkt der Menschheit · Ø 23 cm',
          atT: 0.05, highlight: true,
        },
      ];

      const colNodes = cols.map((c) => {
        const g = A.svgEl('g', {}, svg);
        const hFull = yOf(c.depth) - topY;
        const rect1 = A.svgEl('rect', {
          x: c.cx - c.w / 2, y: topY, width: c.w, height: 0,
          fill: rgba(c.color, c.highlight ? 0.24 : 0.16),
          stroke: c.color, 'stroke-width': c.highlight ? 3 : 2,
        }, g);

        let rect2 = null;
        let splitLine = null;
        let lblEverest = null;
        let lblZug = null;
        if (c.split) {
          const h1 = yOf(c.split) - topY;
          rect2 = A.svgEl('rect', {
            x: c.cx - c.w / 2, y: topY + h1, width: c.w, height: 0,
            fill: rgba(c.color2, 0.22), stroke: c.color2, 'stroke-width': 2,
          }, g);
          splitLine = A.svgEl('line', {
            x1: c.cx - c.w / 2, y1: topY + h1, x2: c.cx + c.w / 2, y2: topY + h1,
            stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '6 5', opacity: 0,
          }, g);
          lblEverest = svgText(A, g, {
            x: c.cx, y: topY + h1 / 2 + 6, 'text-anchor': 'middle', fill: INK, opacity: 0,
            'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700,
          }, 'Mount Everest · 8.849 m');
          lblZug = svgText(A, g, {
            x: c.cx, y: topY + h1 + (hFull - h1) / 2 + 6, 'text-anchor': 'middle', fill: INK, opacity: 0,
            'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700,
          }, '+ Zugspitze · 2.962 m');
        }

        // For Kola: draw crisp vertical laser shaft down the center
        let shaft = null;
        if (c.highlight) {
          shaft = A.svgEl('line', {
            x1: c.cx, y1: topY, x2: c.cx, y2: topY,
            stroke: GOLD, 'stroke-width': 5,
          }, g);
        }

        const labelG = A.svgEl('g', { opacity: 0 }, g);
        svgText(A, labelG, {
          x: c.cx, y: yOf(c.depth) + 34, 'text-anchor': 'middle', fill: c.highlight ? GOLD : INK,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': c.highlight ? 36 : 30, 'font-weight': 800,
        }, c.val);
        svgText(A, labelG, {
          x: c.cx, y: topY - 18, 'text-anchor': 'middle', fill: c.highlight ? GOLD : MUTED,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700, 'letter-spacing': '0.09em',
        }, c.title);
        svgText(A, labelG, {
          x: c.cx, y: yOf(c.depth) + 60, 'text-anchor': 'middle', fill: MUTED,
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 500,
        }, c.sub);

        return { c, hFull, rect1, rect2, splitLine, lblEverest, lblZug, shaft, labelG };
      });

      makeFooter(root, 'Illustration · Maßstab vertikal proportional · Quellen: Geological Survey / NOAA / USGS');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        for (const n of colNodes) {
          const pAnim = easeOut(smooth(rel, n.c.atT, n.c.atT + 0.34));
          if (n.c.split) {
            const h1Max = yOf(n.c.split) - topY;
            const h2Max = n.hFull - h1Max;
            const curH = n.hFull * pAnim;
            n.rect1.setAttribute('height', Math.min(curH, h1Max));
            n.rect2.setAttribute('height', Math.max(0, curH - h1Max));
            const sOp = smooth(rel, n.c.atT + 0.18, n.c.atT + 0.32);
            n.splitLine.setAttribute('opacity', sOp);
            n.lblEverest.setAttribute('opacity', smooth(rel, n.c.atT + 0.12, n.c.atT + 0.25));
            n.lblZug.setAttribute('opacity', smooth(rel, n.c.atT + 0.24, n.c.atT + 0.36));
          } else {
            n.rect1.setAttribute('height', n.hFull * pAnim);
          }
          if (n.shaft) n.shaft.setAttribute('y2', topY + n.hFull * pAnim);
          n.labelG.setAttribute('opacity', smooth(rel, n.c.atT + 0.10, n.c.atT + 0.28));
        }
      } };
    }

    /* ======================================================================
     * 2. TURBODRILL SCHEMATIC: SPAGHETTI STEEL ROD vs MUD TURBINE (v009)
     * ====================================================================== */
    if (mode === 'turbodrill') {
      makeHeader(
        root,
        'BOHRTECHNIK · SOWJETISCHE LÖSUNG',
        'Warum das Gestänge nicht mehr gedreht wurde',
        'Hochdruck-Bohrspülung treibt eine winzige Turbine direkt an der Bohrerspitze an',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      // Divider centerline
      A.svgEl('line', { x1: 960, y1: 255, x2: 960, y2: 940, stroke: rgba(MUTED, 0.25), 'stroke-width': 2, 'stroke-dasharray': '8 8' }, svg);

      // LEFT: Conventional rotary drill failing
      svgText(A, svg, { x: 480, y: 278, 'text-anchor': 'middle', fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KONVENTIONELL · VERSAGT AB ~10 KM');
      svgText(A, svg, { x: 480, y: 312, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20 }, 'Motor oben dreht hunderte Tonnen Stahlstrang');

      // Motor box top left
      A.svgEl('rect', { x: 356, y: 342, width: 248, height: 56, rx: 4, fill: '#182536', stroke: rgba(RED, 0.75), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: 480, y: 377, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'ROTIERENDER MOTOR');

      // Twisted steel shaft (spaghetti curve)
      const twistShaft = A.svgEl('path', {
        d: 'M 480 398 C 445 480, 518 540, 468 620 C 430 690, 525 745, 480 830',
        fill: 'none', stroke: RED, 'stroke-width': 12, 'stroke-linecap': 'round',
      }, svg);
      // Fracture flash mark
      const breakG = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('circle', { cx: 482, cy: 655, r: 42, fill: rgba(RED, 0.16), stroke: RED, 'stroke-width': 2.5 }, breakG);
      svgText(A, breakG, { x: 545, y: 650, fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 24, 'font-weight': 800 }, 'VERDREHUNG & ABRISS');
      svgText(A, breakG, { x: 545, y: 682, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19 }, 'Eigengewicht zerreißt das Rohr');

      // RIGHT: Kola Turbodrill (mud-driven tip turbine)
      svgText(A, svg, { x: 1420, y: 278, 'text-anchor': 'middle', fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KOLA SG-3 · BOHRTURBINE AN DER SPITZE');
      svgText(A, svg, { x: 1420, y: 312, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20 }, 'Rohr bleibt starr · Hochdruck-Spülung treibt Meißel');

      // Pump top right
      A.svgEl('rect', { x: 1300, y: 342, width: 240, height: 56, rx: 4, fill: '#182536', stroke: CYAN, 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: 1420, y: 377, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'HOCHDRUCK-PUMPE');

      // Stationary hollow pipe walls
      A.svgEl('rect', { x: 1396, y: 398, width: 48, height: 365, fill: '#142030', stroke: rgba(INK, 0.7), 'stroke-width': 2.5 }, svg);
      // Animated pressurized fluid dashes flowing down inside pipe
      const mudFlow = A.svgEl('line', {
        x1: 1420, y1: 408, x2: 1420, y2: 755,
        stroke: CYAN, 'stroke-width': 12, 'stroke-dasharray': '22 18', 'stroke-linecap': 'round',
      }, svg);

      // Labels for right side
      svgText(A, svg, { x: 1468, y: 505, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Starres Hohlrohr');
      svgText(A, svg, { x: 1468, y: 534, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'rotiert nicht mit');
      svgText(A, svg, { x: 1468, y: 625, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Schwere Bohrspülung');
      svgText(A, svg, { x: 1468, y: 654, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'extremer Druck nach unten');

      // Bottom turbine + spinning bit
      const turbG = A.svgEl('g', {}, svg);
      A.svgEl('rect', { x: 1384, y: 763, width: 72, height: 74, rx: 4, fill: rgba(GOLD, 0.22), stroke: GOLD, 'stroke-width': 3 }, turbG);
      const blades = A.svgEl('g', { stroke: GOLD, 'stroke-width': 3 }, turbG);
      for (const y of [782, 800, 818]) A.svgEl('line', { x1: 1394, y1: y, x2: 1446, y2: y }, blades);
      // Drill bit cone
      const bit = A.svgEl('polygon', {
        points: '1384,837 1456,837 1420,906',
        fill: GOLD, stroke: INK, 'stroke-width': 2,
      }, turbG);

      svgText(A, svg, { x: 1480, y: 805, fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, 'WINZIGE TURBINE');
      svgText(A, svg, { x: 1480, y: 836, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19 }, 'dreht nur den Bohrkopf im Granit');

      makeFooter(root, 'Illustration · Schematische Funktionsweise nicht maßstabsgetreu · Kola SG-3 Turbinenbohrverfahren');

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
     * 3. CRUST SURPRISE AT 7 KM: TEXTBOOK vs KOLA REALITY (v013)
     * ====================================================================== */
    if (mode === 'crust-surprise') {
      makeHeader(
        root,
        'GEOLOGISCHER SCHOCK · AB 7 KILOMETER TIEFE',
        'Kein Basalt, kein trockener Stein',
        'Was die Bohrkerne der Kola-Bohrung im Vergleich zu allen Lehrbüchern zeigten',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      // Left column: Lehrbuch vor 1970 (wide 240px center gutter so -7 KM MARKE never touches borders)
      const lx = 120, rx = 1080, cw = 720, topY = 290, midY = 585, botY = 890;

      svgText(A, svg, { x: lx, y: 266, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'ERWARTUNG VOR 1970 (SEISMIK-MODELL)');
      A.svgEl('rect', { x: lx, y: topY, width: cw, height: midY - topY, fill: '#223144', stroke: rgba(MUTED, 0.45), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: lx + cw / 2, y: topY + 135, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'GRANIT-SCHICHT');
      svgText(A, svg, { x: lx + cw / 2, y: topY + 175, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21 }, '0 bis ~7 km Tiefe');

      A.svgEl('rect', { x: lx, y: midY, width: cw, height: botY - midY, fill: '#121821', stroke: rgba(MUTED, 0.45), 'stroke-width': 2 }, svg);
      svgText(A, svg, { x: lx + cw / 2, y: midY + 135, 'text-anchor': 'middle', fill: '#889BB0', 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'BASALT (VERMUTET)');
      svgText(A, svg, { x: lx + cw / 2, y: midY + 175, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21 }, 'trocken · tot · scharfe Schichtgrenze');

      // Right column: Kola Reality
      const rightG = A.svgEl('g', { opacity: 0 }, svg);
      svgText(A, rightG, { x: rx, y: 266, fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'REALITÄT DER BOHRKERNE (KOLA SG-3)');
      A.svgEl('rect', { x: rx, y: topY, width: cw, height: botY - topY, fill: '#233447', stroke: GOLD, 'stroke-width': 3 }, rightG);
      // Metamorphic compression waves below 7 km
      A.svgEl('rect', { x: rx + 2, y: midY, width: cw - 4, height: botY - midY - 2, fill: rgba(RED, 0.16) }, rightG);
      svgText(A, rightG, { x: rx + cw / 2, y: topY + 135, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 32, 'font-weight': 700 }, 'GRANIT');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 95, 'text-anchor': 'middle', fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 34, 'font-weight': 800 }, 'IMMER NOCH GRANIT!');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 142, 'text-anchor': 'middle', fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'Durch Druck & Hitze umgewandelt (Metamorphose)');
      svgText(A, rightG, { x: rx + cw / 2, y: midY + 188, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 700 }, '+ Freies Wasser aus Kristallgittern · Mikrofossilien (6,7 km)');

      // 7 km dashed horizon line across both
      const line7 = A.svgEl('line', { x1: 112, y1: midY, x2: 1808, y2: midY, stroke: GOLD, 'stroke-width': 2.5, 'stroke-dasharray': '10 8' }, svg);
      svgText(A, svg, { x: 960, y: midY - 12, 'text-anchor': 'middle', fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800 }, '−7 KM MARKE');

      makeFooter(root, 'Illustration · Schematisches Schichtmodell · Quelle: Kozlovsky (1987) / Kola Superdeep Borehole');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        rightG.setAttribute('opacity', easeOut(smooth(rel, 0.22, 0.48)));
        line7.setAttribute('opacity', smooth(rel, 0.08, 0.24));
      } };
    }

    /* ======================================================================
     * 4. VBS BAYERN STRAIGHT vs KOLA CORKSCREW (v024)
     * ====================================================================== */
    if (mode === 'vbs-compare') {
      makeHeader(
        root,
        'DEUTSCHE INGENIEURSKUNST · VERTIKALBOHRSYSTEM (VBS)',
        'Korkenzieher gegen exaktes Lot',
        'Wie Sensoren hinter dem Meißel das bayerische Bohrloch bis 7,5 km schnurgerade hielten',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      const topY = 285, botY = 915;
      const yOfKm = (km) => topY + (km / 12.5) * (botY - topY);

      // Slanted geological strata background lines
      const strataG = A.svgEl('g', { stroke: rgba(MUTED, 0.11), 'stroke-width': 2 }, svg);
      for (let i = -2; i < 14; i++) {
        const y0 = topY + i * 58;
        A.svgEl('line', { x1: 112, y1: y0, x2: 1808, y2: y0 - 150 }, strataG);
      }

      // Depth guide lines
      for (const km of [0, 4, 7.5, 9.1, 12.3]) {
        const y = yOfKm(km);
        A.svgEl('line', { x1: 112, y1: y, x2: 1808, y2: y, stroke: rgba(MUTED, 0.2), 'stroke-width': 1, 'stroke-dasharray': '5 8' }, svg);
        svgText(A, svg, { x: 1808, y: y - 8, 'text-anchor': 'end', fill: rgba(MUTED, 0.72), 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 600 }, `${km.toString().replace('.', ',')} km`);
      }

      // LEFT: Kola corkscrew drift
      svgText(A, svg, { x: 520, y: 266, 'text-anchor': 'middle', fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KOLA SG-3 · ABWEICHUNG IM SCHRÄGGESTEIN');
      // Reference plumb line
      A.svgEl('line', { x1: 520, y1: topY, x2: 520, y2: yOfKm(12.26), stroke: rgba(MUTED, 0.35), 'stroke-width': 1.5, 'stroke-dasharray': '4 6' }, svg);
      // Winding path (deviating > 800 m laterally)
      const kolaPath = A.svgEl('path', {
        d: `M 520 ${topY} C 525 380, 470 460, 565 560 C 640 650, 505 740, 665 ${yOfKm(12.26)}`,
        fill: 'none', stroke: RED, 'stroke-width': 7, 'stroke-linecap': 'round',
      }, svg);
      svgText(A, svg, { x: 685, y: yOfKm(12.26) - 6, fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, '12.262 m · hohe Reibung');
      svgText(A, svg, { x: 685, y: yOfKm(12.26) + 22, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'mehrere abgezweigte Seitenarme');

      // RIGHT: KTB Bayern straight down to 7.5 km, slight curve to 9.101 km
      svgText(A, svg, { x: 1320, y: 266, 'text-anchor': 'middle', fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 800, 'letter-spacing': '0.1em' }, 'KTB BAYERN · AKTIVES VERTIKALBOHRSYSTEM');
      const ktbStraight = A.svgEl('line', {
        x1: 1320, y1: topY, x2: 1320, y2: topY,
        stroke: GOLD, 'stroke-width': 8, 'stroke-linecap': 'round',
      }, svg);
      const ktbLower = A.svgEl('path', {
        d: `M 1320 ${yOfKm(7.5)} Q 1332 ${yOfKm(8.4)} 1358 ${yOfKm(9.101)}`,
        fill: 'none', stroke: CYAN, 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0,
      }, svg);

      const vbsBadge = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('circle', { cx: 1320, cy: yOfKm(7.5), r: 10, fill: GOLD }, vbsBadge);
      svgText(A, vbsBadge, { x: 1352, y: yOfKm(7.5) - 6, fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 24, 'font-weight': 800 }, '7,5 km schnurgerade');
      svgText(A, vbsBadge, { x: 1352, y: yOfKm(7.5) + 22, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18 }, 'Sensoren korrigieren automatisch ins Lot');

      const ktbEnd = A.svgEl('g', { opacity: 0 }, svg);
      svgText(A, ktbEnd, { x: 1378, y: yOfKm(9.101) + 6, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 23, 'font-weight': 800 }, '9.101 m · 265 °C');

      makeFooter(root, 'Illustration · Seitliche Abweichung zur Lesbarkeit überhöht · Quellen: GFZ Potsdam / Emmermann & Lauterjung (1997)');

      return { fn: (t, s) => {
        const dur = Math.max(1, s.end - s.start);
        const rel = t / dur;
        const kLen = 780;
        kolaPath.setAttribute('stroke-dasharray', `${kLen}`);
        kolaPath.setAttribute('stroke-dashoffset', `${kLen * (1 - easeOut(smooth(rel, 0.04, 0.38)))}`);
        const pS = easeOut(smooth(rel, 0.22, 0.62));
        ktbStraight.setAttribute('y2', topY + (yOfKm(7.5) - topY) * pS);
        vbsBadge.setAttribute('opacity', smooth(rel, 0.45, 0.65));
        ktbLower.setAttribute('opacity', smooth(rel, 0.60, 0.78));
        ktbEnd.setAttribute('opacity', smooth(rel, 0.66, 0.84));
      } };
    }

    /* ======================================================================
     * 5. EARTH APPLE SCALE: 12,3 KM OF 6.371 KM = 0,2 % (v029 / v030)
     * ====================================================================== */
    if (mode === 'earth-apple') {
      makeHeader(
        root,
        'MAßSTAB UNSERES PLANETEN',
        'Nicht einmal die dünne Apfelschale durchstochen',
        '12,3 Kilometer entsprechen gerade einmal 0,2 Prozent des Erdradius',
      );
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080', style: 'position:absolute;inset:0;width:100%;height:100%' }, root);

      // Left: Earth cross-section concentric rings (cx=560, cy=610, R=325)
      const cx = 560, cy = 610, R = 325;
      // Crust thin outer line (35-40 km / 6371 km -> ~2 px visually, shown crisp)
      A.svgEl('circle', { cx, cy, r: R, fill: '#2D1A18', stroke: CYAN, 'stroke-width': 6 }, svg);
      // Mantle
      A.svgEl('circle', { cx, cy, r: R * 0.96, fill: '#7A281A' }, svg);
      // Outer core
      A.svgEl('circle', { cx, cy, r: R * 0.54, fill: '#D96426' }, svg);
      // Inner core
      A.svgEl('circle', { cx, cy, r: R * 0.19, fill: '#F7C948' }, svg);

      // Radius leader line
      A.svgEl('line', { x1: cx, y1: cy, x2: cx, y2: cy - R, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 5' }, svg);
      svgText(A, svg, { x: cx + 14, y: cy - 150, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 700 }, 'Radius: 6.371 km');
      svgText(A, svg, { x: cx, y: cy + 8, 'text-anchor': 'middle', fill: '#0C121B', 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 800 }, 'KERN');
      svgText(A, svg, { x: cx, y: cy + 235, 'text-anchor': 'middle', fill: rgba(INK, 0.85), 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700 }, 'ERDMANTEL');

      // Magnifier highlight ring on top edge of Earth crust
      A.svgEl('circle', { cx, cy: cy - R, r: 22, fill: 'none', stroke: GOLD, 'stroke-width': 3 }, svg);
      // Callout connector lines to zoomed crust bar on the right
      const zoomG = A.svgEl('g', { opacity: 0 }, svg);
      A.svgEl('line', { x1: cx + 20, y1: cy - R - 8, x2: 1050, y2: 340, stroke: rgba(GOLD, 0.55), 'stroke-width': 2, 'stroke-dasharray': '6 6' }, zoomG);
      A.svgEl('line', { x1: cx + 20, y1: cy - R + 8, x2: 1050, y2: 830, stroke: rgba(GOLD, 0.55), 'stroke-width': 2, 'stroke-dasharray': '6 6' }, zoomG);

      // Right zoomed bar: Continental crust = 40 km (height = 460 px)
      const bx = 1050, by = 340, bw = 180, bh = 460;
      A.svgEl('rect', { x: bx, y: by, width: bw, height: bh, fill: '#1E2D3E', stroke: CYAN, 'stroke-width': 3 }, zoomG);
      // Kola penetration = 12.262 / 40 = 30.65% of crust
      const kolaH = bh * (12.262 / 40);
      const kolaBar = A.svgEl('rect', { x: bx + 6, y: by, width: bw - 12, height: 0, fill: rgba(GOLD, 0.32), stroke: GOLD, 'stroke-width': 3 }, zoomG);

      // Right-side big editorial metrics
      svgText(A, zoomG, { x: 1280, y: 400, fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 92, 'font-weight': 800 }, '0,2 %');
      svgText(A, zoomG, { x: 1280, y: 446, fill: INK, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 26, 'font-weight': 700 }, 'des Weges zum Erdmittelpunkt');
      A.svgEl('line', { x1: 1280, y1: 478, x2: 1790, y2: 478, stroke: rgba(MUTED, 0.35), 'stroke-width': 1.5 }, zoomG);

      svgText(A, zoomG, { x: 1280, y: 545, fill: GOLD, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 38, 'font-weight': 800 }, '12,3 km · Kola SG-3');
      svgText(A, zoomG, { x: 1280, y: 582, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'kaum ein Drittel der kontinentalen Kruste');

      svgText(A, zoomG, { x: 1280, y: 675, fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 38, 'font-weight': 800 }, '35 – 40 km · Erdkruste');
      svgText(A, zoomG, { x: 1280, y: 712, fill: MUTED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 22 }, 'wie die hauchdünne Schale eines Apfels');

      svgText(A, zoomG, { x: bx + bw / 2, y: by - 16, 'text-anchor': 'middle', fill: CYAN, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 700 }, 'KRUSTE (40 KM)');
      svgText(A, zoomG, { x: bx + bw / 2, y: by + bh + 32, 'text-anchor': 'middle', fill: RED, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 19, 'font-weight': 700 }, '↓ ERDMANTEL');

      makeFooter(root, 'Illustration · Krustenausschnitt vergrößert · Quelle: USGS / NASA Earth Fact Sheet');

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
