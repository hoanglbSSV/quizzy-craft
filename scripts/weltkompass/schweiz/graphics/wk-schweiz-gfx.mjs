import { addText, at, easeOut, rgba, smooth } from '../../../../documentary/profiles/weltkompass/graphics/wk-kit.mjs';

const el = (parent, css, text) => {
  const node = document.createElement('div');
  node.style.cssText = css;
  if (text != null) node.textContent = text;
  parent.append(node);
  return node;
};

const shadow = 'text-shadow:0 2px 18px rgba(6,13,24,.65)';

function addFootnote(root, pal, text, right = false) {
  return addText(
    root,
    text,
    right ? 960 : 120,
    992,
    `width:840px;${right ? 'text-align:right;' : ''}font:500 20px var(--family);letter-spacing:.03em;color:${pal.muted};${shadow}`,
  );
}

// Accurate simplified SVG polygons (viewBox 0 0 1920 1080) for Central Europe & Switzerland
const CH_POLY = 'M 862 560 L 892 544 L 932 532 L 972 528 L 1018 532 L 1054 544 L 1076 566 L 1068 592 L 1038 606 L 1004 612 L 966 620 L 928 614 L 892 618 L 864 606 L 854 584 Z';
const DE_POLY = 'M 770 210 L 920 170 L 1090 195 L 1165 300 L 1130 435 L 1065 522 L 1018 530 L 972 526 L 932 530 L 892 542 L 852 540 L 820 465 L 760 400 L 740 290 Z';
const FR_POLY = 'M 420 350 L 650 280 L 760 400 L 820 465 L 852 540 L 860 560 L 852 586 L 862 608 L 835 675 L 810 755 L 620 795 L 430 720 L 370 530 Z';
const IT_POLY = 'M 835 675 L 862 608 L 892 620 L 928 616 L 966 622 L 1004 614 L 1038 608 L 1072 595 L 1140 618 L 1185 675 L 1125 785 L 1185 910 L 1095 965 L 995 835 L 925 755 L 810 755 Z';
const AT_POLY = 'M 1065 522 L 1130 435 L 1280 445 L 1365 510 L 1320 605 L 1185 618 L 1140 618 L 1072 595 L 1078 566 L 1054 544 Z';
const NEIGHBORS_EXTRA = [
  'M 650 280 L 770 210 L 740 290 L 760 400 Z', // Benelux
  'M 1165 300 L 1350 270 L 1450 385 L 1365 510 L 1280 445 L 1130 435 Z', // CZ/PL
  'M 1365 510 L 1540 520 L 1530 695 L 1320 605 Z', // HU/SI
];

window.DOC_GFX['wk-schweiz-gfx'] = {
  build(root, p, A, shot) {
    const { pal } = A;
    const mode = p.mode;

    if (mode === 'europe-landlocked' || mode === 'eu-island') {
      const isEU = mode === 'eu-island';
      root.style.background = `radial-gradient(ellipse at 52% 52%, ${isEU ? '#152b47' : '#162940'}, ${pal.bg} 66%, ${pal.desk})`;
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Subtle cartographic graticule
      const gridG = A.svgEl('g', { stroke: rgba(pal.muted, 0.11), 'stroke-width': 1, fill: 'none' }, svg);
      for (let x = 160; x < 1920; x += 160) A.svgEl('line', { x1: x, y1: 0, x2: x, y2: 1080 }, gridG);
      for (let y = 140; y < 1080; y += 140) A.svgEl('line', { x1: 0, y1: y, x2: 1920, y2: y }, gridG);

      const mapOuter = A.svgEl('g', { transform: 'translate(220, 0)' }, svg);
      const mapG = A.svgEl('g', { 'transform-origin': '965px 575px' }, mapOuter);
      const euFill = isEU ? '#1e4e8c' : '#1b314a';
      const euStroke = isEU ? rgba('#9ec5ff', 0.42) : rgba(pal.muted, 0.35);

      for (const d of NEIGHBORS_EXTRA) {
        A.svgEl('path', { d, fill: isEU ? '#1a447a' : '#162a40', stroke: euStroke, 'stroke-width': 1.5 }, mapG);
      }
      for (const d of [DE_POLY, FR_POLY, IT_POLY, AT_POLY]) {
        A.svgEl('path', { d, fill: euFill, stroke: euStroke, 'stroke-width': 2 }, mapG);
      }

      // Country labels on map
      const mapLabels = [
        ['DEUTSCHLAND', 955, 360],
        ['FRANKREICH', 625, 570],
        ['ITALIEN', 1020, 760],
        ['ÖSTERREICH', 1210, 540],
      ];
      for (const [name, x, y] of mapLabels) {
        const lbl = A.svgEl('text', {
          x, y, 'text-anchor': 'middle',
          fill: isEU ? rgba('#d9e8ff', 0.72) : rgba(pal.muted, 0.65),
          'font-family': 'Inter, Arial, sans-serif', 'font-size': 22, 'font-weight': 700, 'letter-spacing': '0.18em',
        }, mapG);
        lbl.textContent = isEU ? `${name} · EU` : name;
      }

      // Switzerland highlight
      const chFill = isEU ? pal.ink : pal.accent;
      const chStroke = isEU ? pal.accent : '#fff7eb';
      const chPath = A.svgEl('path', {
        d: CH_POLY, fill: chFill, stroke: chStroke, 'stroke-width': isEU ? 4.5 : 3.5,
      }, mapG);

      const chLabel = A.svgEl('text', {
        x: 966, y: 583, 'text-anchor': 'middle',
        fill: isEU ? pal.bg : '#122237',
        'font-family': 'Inter, Arial, sans-serif', 'font-size': 21, 'font-weight': 800, 'letter-spacing': '0.14em',
      }, mapG);
      chLabel.textContent = 'SCHWEIZ';

      // Left editorial header panel (no box slide look — clean floating typography over vignette)
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, ${rgba(pal.desk, 0.88)} 0%, ${rgba(pal.desk, 0.52)} 34%, transparent 56%)`);
      const kicker = addText(root, p.kicker || (isEU ? 'EUROPAPOLITIK' : 'GEOGRAFIE · MITTELEUROPA'), 112, 118,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent};${shadow}`);
      const title = addText(root, p.title || (isEU ? 'Eine Insel mitten\nin der EU' : 'Eingeklemmt zwischen\nGroßmächten'), 110, 162,
        `width:620px;white-space:pre-line;font:700 62px/1.08 var(--family);letter-spacing:-.03em;color:${pal.ink};${shadow}`);

      const badges = (p.badges || []).map(([head, sub], i) => {
        const y = 390 + i * 116;
        const wrap = el(root, `position:absolute;left:112px;top:${y}px;width:440px;padding-left:20px;border-left:4px solid ${pal.accent}`);
        el(wrap, `font:700 32px/1.15 var(--family);color:${pal.ink};${shadow}`, head);
        el(wrap, `margin-top:4px;font:500 22px/1.3 var(--family);color:${pal.muted};${shadow}`, sub);
        return { wrap, at: shot.start + 0.55 + i * 0.72 };
      });

      addFootnote(root, pal, isEU ? 'Schematische Karte · EU-Mitgliedstaaten (blau) und Schweiz' : 'Schematische Karte · Binnenlage in Mitteleuropa');
      return { mode, mapG, chPath, kicker, title, badges };
    }

    if (mode === 'reduit-cross-section') {
      root.style.background = `linear-gradient(180deg, #0f1e31 0%, #152942 46%, #0c1726 100%)`;
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Subtle elevation axis lines (labels drawn on top after mountain path)
      const axisG = A.svgEl('g', { stroke: rgba(pal.muted, 0.14), 'stroke-width': 1 }, svg);
      const elevRows = [[320, '3.500 m'], [470, '2.000 m'], [620, '500 m']];
      for (const [y] of elevRows) {
        A.svgEl('line', { x1: 110, y1: y, x2: 1810, y2: y, 'stroke-dasharray': '6 10' }, axisG);
      }

      // Mittelland (flat north) + Alpine granite massif cutaway
      A.svgEl('path', {
        d: 'M 0 655 L 540 650 L 660 622 L 770 500 L 905 335 L 1040 430 L 1220 265 L 1410 385 L 1575 290 L 1760 465 L 1920 515 L 1920 1080 L 0 1080 Z',
        fill: '#1b2c40', stroke: rgba(pal.ink, 0.45), 'stroke-width': 2.5,
      }, svg);
      // Snow peaks accent
      A.svgEl('path', {
        d: 'M 860 390 L 905 335 L 955 372 L 925 385 L 902 365 Z M 1165 320 L 1220 265 L 1278 302 L 1240 315 L 1218 292 Z M 1530 335 L 1575 290 L 1625 336 L 1592 340 L 1573 318 Z',
        fill: rgba(pal.ink, 0.72),
      }, svg);
      // Granite cutaway cross-hatching region inside Alps
      A.svgEl('path', {
        d: 'M 710 640 L 905 405 L 1220 345 L 1575 370 L 1750 560 L 1750 930 L 710 930 Z',
        fill: '#101d2d', stroke: rgba(pal.muted, 0.25), 'stroke-width': 1.5, 'stroke-dasharray': '4 6',
      }, svg);

      // Mittelland city silhouettes (abandoned in emergency)
      const cityG = A.svgEl('g', { fill: rgba(pal.muted, 0.42) }, svg);
      for (const [bx, bw, bh] of [[150, 38, 62], [198, 28, 44], [234, 48, 78], [292, 34, 52], [355, 44, 66], [408, 30, 46]]) {
        A.svgEl('rect', { x: bx, y: 652 - bh, width: bw, height: bh, rx: 2 }, cityG);
      }

      // Retreat route arrow (Mittelland -> Alpen-Réduit)
      const retreat = A.svgEl('path', {
        d: 'M 250 560 C 440 520, 620 530, 815 620',
        fill: 'none', stroke: pal.accent, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-dasharray': '14 10',
      }, svg);

      // Underground tunnel network inside mountain
      const tunnels = A.svgEl('path', {
        d: 'M 815 640 H 1580 M 960 640 V 790 H 1460 V 640 M 1190 640 V 485 H 1265 M 1460 720 H 1645',
        fill: 'none', stroke: pal.accent, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }, svg);

      // Underground chambers
      const rooms = [
        ['MUNITIONSLAGER', 960, 790],
        ['LAZARETT', 1200, 790],
        ['KRAFTWERK', 1460, 790],
        ['ARTILLERIE', 1265, 485],
        ['KOMMANDO', 1645, 720],
      ].map(([label, cx, cy], i) => {
        const g = A.svgEl('g', { opacity: 0 }, svg);
        A.svgEl('rect', { x: cx - 18, y: cy - 14, width: 36, height: 28, rx: 4, fill: pal.accent }, g);
        const txt = A.svgEl('text', {
          x: cx, y: cy + (cy < 550 ? -24 : 44), 'text-anchor': 'middle',
          fill: pal.ink, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 700, 'letter-spacing': '0.1em',
        }, g);
        txt.textContent = label;
        return { g, at: shot.start + 0.55 + i * 0.28 };
      });
      for (const [y, label] of elevRows) {
        const t = A.svgEl('text', {
          x: 1816, y: y - 10, 'text-anchor': 'end',
          fill: rgba(pal.muted, 0.72), 'font-family': 'Inter, Arial, sans-serif', 'font-size': 18, 'font-weight': 600,
        }, svg);
        t.textContent = label;
      }

      addText(root, 'STRATEGIE · ZWEITER WELTKRIEG', 112, 92,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent}`);
      addText(root, 'Das Schweizer Réduit', 110, 134,
        `font:700 66px/1.05 var(--family);letter-spacing:-.03em;color:${pal.ink}`);
      addText(root, 'MITTELLAND · STÄDTE\nIm Ernstfall geräumt', 148, 700,
        `white-space:pre-line;font:600 24px/1.35 var(--family);color:${pal.muted}`);
      addText(root, 'ALPEN-FESTUNG · GRANIT & STAHLBETON', 830, 885,
        `font:700 24px var(--family);letter-spacing:.14em;color:${pal.accent}`);
      addFootnote(root, pal, 'Illustration · nicht maßstabsgetreu · Prinzipskizze nach HLS');
      return { mode, retreat, tunnels, rooms };
    }

    if (mode === 'chf-stability') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(pal.bg, 0.78)}, ${rgba(pal.desk, 0.88)})`);
      const svg = A.svgEl('svg', {
        viewBox: '0 0 1920 1080',
        style: 'position:absolute;inset:0;width:100%;height:100%',
      }, root);

      // Chart grid
      const x0 = 150, x1 = 1750, y0 = 330, y1 = 830;
      for (let i = 0; i <= 4; i++) {
        const y = y0 + (y1 - y0) * (i / 4);
        A.svgEl('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: rgba(pal.muted, 0.2), 'stroke-width': 1.5 }, svg);
      }

      // Crisis era shaded bands
      for (const [bx, bw, label] of [[420, 170, '1914–1945 · Kriege'], [1140, 120, '2008 · Finanzkrise'], [1480, 120, '2020er · Inflation']]) {
        A.svgEl('rect', { x: bx, y: y0, width: bw, height: y1 - y0, fill: rgba(pal.accent, 0.08) }, svg);
        const t = A.svgEl('text', {
          x: bx + bw / 2, y: y1 + 36, 'text-anchor': 'middle',
          fill: pal.muted, 'font-family': 'Inter, Arial, sans-serif', 'font-size': 20, 'font-weight': 600,
        }, svg);
        t.textContent = label;
      }

      // Turbulent comparator line (volatile European currencies)
      const euroLine = A.svgEl('path', {
        d: 'M 150 560 C 310 565, 390 650, 520 740 C 660 760, 820 695, 1020 670 C 1140 710, 1240 745, 1420 735 C 1540 770, 1650 780, 1750 790',
        fill: 'none', stroke: rgba(pal.muted, 0.72), 'stroke-width': 4, 'stroke-dasharray': '10 8',
      }, svg);
      // Steady strong CHF line
      const chfLine = A.svgEl('path', {
        d: 'M 150 560 C 320 552, 460 520, 620 495 C 840 462, 1020 432, 1180 412 C 1360 390, 1550 370, 1750 355',
        fill: 'none', stroke: pal.accent, 'stroke-width': 7, 'stroke-linecap': 'round',
      }, svg);

      const lblChf = addText(root, 'SCHWEIZER FRANKEN (CHF) · Sicherer Hafen', 1240, 305,
        `font:700 24px var(--family);color:${pal.accent};${shadow}`);
      const lblOther = addText(root, 'Vergleich: Historische Währungsschwankungen in Europa', 1140, 622,
        `font:500 22px var(--family);color:${pal.muted};${shadow}`);

      addText(root, 'BEWAFFNETE NEUTRALITÄT SEIT 1815', 150, 112,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent}`);
      addText(root, 'Stabilität zieht Kapital an', 148, 156,
        `font:700 66px/1.06 var(--family);letter-spacing:-.03em;color:${pal.ink}`);
      addFootnote(root, pal, 'Illustration · schematische Darstellung der langfristigen Währungsstabilität');
      return { mode, euroLine, chfLine, lblChf, lblOther };
    }

    if (mode === 'zurich-receipt') {
      // Video shows on left, crisp translucent editorial vignette + paper receipt on right
      el(root, `position:absolute;inset:0;background:linear-gradient(90deg, transparent 22%, ${rgba(pal.desk, 0.72)} 58%, ${rgba(pal.desk, 0.90)} 100%)`);
      const card = el(root,
        `position:absolute;right:126px;top:164px;width:620px;padding:52px 54px 48px;`
        + `background:${pal.paper};color:${pal.bg};border-radius:4px;`
        + `box-shadow:0 32px 72px rgba(0,0,0,.55);border-top:8px solid ${pal.accent}`);
      el(card, `font:700 20px var(--family);letter-spacing:.22em;color:${pal.accent}`, 'QUITTUNG · ZÜRICH');
      el(card, `margin-top:6px;font:700 38px/1.12 var(--family);letter-spacing:-.02em;color:${pal.bg}`, 'Normales Lokal');
      el(card, `margin:26px 0 22px;height:2px;background:${rgba(pal.bg, 0.18)}`);

      const rows = [
        ['1× Pizza Margherita', '24.00 CHF', at('@Pizza', shot, 0.6)],
        ['1× Glas Wasser', '6.00 CHF', at('@Wasser', shot, 1.5)],
      ].map(([item, price, tAt]) => {
        const r = el(card, `display:flex;justify-content:space-between;align-items:baseline;margin:18px 0;font:600 32px/1.25 var(--family);font-variant-numeric:tabular-nums`);
        el(r, '', item);
        el(r, `font-weight:700`, price);
        return { node: r, at: tAt };
      });

      const totalWrap = el(card, `margin-top:28px;padding-top:24px;border-top:3px dashed ${rgba(pal.bg, 0.35)}`);
      const totalRow = el(totalWrap, `display:flex;justify-content:space-between;align-items:baseline;font-variant-numeric:tabular-nums`);
      el(totalRow, `font:700 28px var(--family);letter-spacing:.1em;color:${rgba(pal.bg, 0.72)}`, 'TOTAL');
      el(totalRow, `font:800 58px/1 var(--family);letter-spacing:-.03em;color:${pal.bg}`, '30.00 CHF');
      el(totalWrap, `margin-top:10px;text-align:right;font:700 26px var(--family);color:${pal.accent}`, '≈ mehr als 30 EUR');

      return { mode, card, rows, totalWrap, totalAt: at('@dreißig', shot, 2.5) };
    }

    if (mode === 'price-compare') {
      el(root, `position:absolute;inset:0;background:linear-gradient(135deg, ${rgba(pal.bg, 0.84)}, ${rgba(pal.desk, 0.90)})`);
      addText(root, 'HOCHPREISINSEL SCHWEIZ · ALLTAGSKOSTEN', 132, 110,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent}`);
      addText(root, 'Was der Alltag in der Schweiz kostet', 130, 152,
        `font:700 62px/1.08 var(--family);letter-spacing:-.03em;color:${pal.ink}`);

      const items = [
        { label: '1 kg Rindfleisch', ch: '≈ 50 CHF', de: '≈ 20 EUR (DE)', chW: 0.86, deW: 0.36, at: at('@Rindfleisch', shot, 0.4) },
        { label: 'Haarschnitt', ch: '≈ 2× Preis', de: 'Basis Deutschland', chW: 0.78, deW: 0.39, at: at('@Haarschnitt', shot, 1.5) },
        { label: 'Kita-Vollzeitplatz / Monat', ch: '≈ 2.500 CHF', de: '≈ 300–500 EUR (DE)', chW: 0.98, deW: 0.18, at: at('@Kindertagesstätte', shot, 2.8) },
      ];

      const blocks = items.map((it, i) => {
        const y = 310 + i * 212;
        const box = el(root, `position:absolute;left:132px;top:${y}px;width:1620px`);
        const topRow = el(box, `display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px`);
        el(topRow, `font:700 36px var(--family);color:${pal.ink}`, it.label);
        el(topRow, `font:800 44px var(--family);color:${pal.accent};font-variant-numeric:tabular-nums`, it.ch);

        // CH bar
        const trackCh = el(box, `height:22px;width:100%;border-radius:4px;background:${rgba(pal.ink, 0.12)};overflow:hidden`);
        const fillCh = el(trackCh, `height:100%;width:${Math.round(it.chW * 100)}%;background:${pal.accent};transform-origin:left`);
        // DE bar
        const rowDe = el(box, `display:flex;align-items:center;gap:22px;margin-top:12px`);
        const trackDe = el(rowDe, `height:14px;flex:1;border-radius:3px;background:${rgba(pal.ink, 0.08)};overflow:hidden`);
        const fillDe = el(trackDe, `height:100%;width:${Math.round(it.deW * 100)}%;background:${pal.muted};transform-origin:left`);
        el(rowDe, `width:320px;text-align:right;font:500 24px var(--family);color:${pal.muted}`, it.de);

        return { box, fillCh, fillDe, at: it.at };
      });
      addFootnote(root, pal, 'Richtwerte · Großraum Zürich im Vergleich zu Deutschland');
      return { mode, blocks };
    }

    if (mode === 'social-contract') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(pal.bg, 0.80)}, ${rgba(pal.desk, 0.90)})`);
      addText(root, 'DER GESELLSCHAFTSVERTRAG', 132, 108,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent}`);
      addText(root, 'Weniger Staat, mehr Eigenverantwortung', 130, 152,
        `font:700 62px/1.08 var(--family);letter-spacing:-.03em;color:${pal.ink}`);

      const leftCol = el(root, `box-sizing:border-box;position:absolute;left:132px;top:300px;width:760px;padding:44px 48px;background:${rgba(pal.bgSoft, 0.78)};border-top:5px solid ${pal.accent};border-radius:4px`);
      el(leftCol, `font:700 24px var(--family);letter-spacing:.16em;color:${pal.accent}`, 'ENTLASTUNG · STEUERN');
      el(leftCol, `margin-top:16px;font:800 72px/1 var(--family);color:${pal.ink}`, '≈ ½ Steuersatz');
      el(leftCol, `margin-top:16px;font:500 30px/1.35 var(--family);color:${pal.muted}`, 'Einkommenssteuer je nach Kanton oft nur halb so hoch wie in Deutschland.');

      const rightCol = el(root, `box-sizing:border-box;position:absolute;right:132px;top:300px;width:760px;padding:44px 48px;background:${rgba(pal.bgSoft, 0.78)};border-top:5px solid ${pal.ink};border-radius:4px`);
      el(rightCol, `font:700 24px var(--family);letter-spacing:.16em;color:${pal.ink}`, 'EIGENVERANTWORTUNG');
      el(rightCol, `margin-top:16px;font:800 72px/1 var(--family);color:${pal.ink}`, '100 % selbst');
      el(rightCol, `margin-top:16px;font:500 30px/1.35 var(--family);color:${pal.muted}`, 'Krankenkasse ohne Arbeitgeberanteil · kürzerer Kündigungsschutz.');

      addFootnote(root, pal, 'Systemvergleich · Schweiz vs. Deutschland (kantonale Unterschiede)');
      return { mode, leftCol, rightCol, leftAt: shot.start + 0.35, rightAt: at('@Krankenversicherung', shot, 1.8) };
    }

    if (mode === 'referendum-2012') {
      el(root, `position:absolute;inset:0;background:linear-gradient(180deg, ${rgba(pal.bg, 0.78)}, ${rgba(pal.desk, 0.88)})`);
      addText(root, 'EIDGENÖSSISCHE VOLKSABSTIMMUNG · 11. MÄRZ 2012', 140, 114,
        `font:700 22px var(--family);letter-spacing:.22em;color:${pal.accent}`);
      addText(root, '„6 Wochen Ferien für alle“', 138, 158,
        `font:700 72px/1.06 var(--family);letter-spacing:-.03em;color:${pal.ink}`);

      // Large editorial vote numbers
      const statsRow = el(root, `position:absolute;left:140px;top:340px;width:1640px;display:flex;justify-content:space-between;align-items:flex-end`);
      const noBox = el(statsRow, '');
      el(noBox, `font:700 28px var(--family);letter-spacing:.18em;color:${pal.accent}`, 'ABGELEHNT · NEIN');
      const noNum = el(noBox, `font:800 184px/0.96 var(--family);letter-spacing:-.05em;color:${pal.ink};font-variant-numeric:tabular-nums`, '0,0 %');

      const yesBox = el(statsRow, 'text-align:right');
      el(yesBox, `font:700 28px var(--family);letter-spacing:.18em;color:${pal.muted}`, 'DAFÜR · JA');
      const yesNum = el(yesBox, `font:700 120px/0.96 var(--family);letter-spacing:-.04em;color:${pal.muted};font-variant-numeric:tabular-nums`, '0,0 %');

      // Full-width split vote bar with 50% threshold tick
      const barWrap = el(root, `position:absolute;left:140px;top:635px;width:1640px`);
      const barTrack = el(barWrap, `position:relative;height:68px;width:100%;border-radius:6px;background:${rgba(pal.ink, 0.14)};overflow:hidden;display:flex`);
      const noFill = el(barTrack, `height:100%;width:66.5%;background:${pal.accent};transform-origin:left`);
      const yesFill = el(barTrack, `height:100%;width:33.5%;background:${rgba(pal.muted, 0.55)};transform-origin:right;margin-left:auto`);
      // 50% majority marker
      el(barWrap, `position:absolute;left:50%;top:-18px;width:3px;height:104px;background:${pal.ink}`);
      el(barWrap, `position:absolute;left:50%;top:100px;transform:translateX(-50%);font:600 22px var(--family);color:${pal.ink}`, '50 % Mehrheit');

      addText(root, 'Stimmbeteiligung: 45,2 % · Alle Kantone stimmten mit Nein', 140, 820,
        `font:500 30px var(--family);color:${pal.muted}`);
      addFootnote(root, pal, 'Quelle: Schweizerische Bundeskanzlei · Vorlage Nr. 557');
      return { mode, noNum, yesNum, noFill, yesFill, t0: at('@sechsundsechzig', shot, 0.45) };
    }

    return { mode };
  },

  update(S, t, A, shot) {
    const u = t - shot.start;
    if (S.mode === 'europe-landlocked' || S.mode === 'eu-island') {
      const dur = Math.max(3, (shot.end || 0) - (shot.start || 0));
      const z = 1 + 0.10 * smooth(u / dur);
      S.mapG.setAttribute('transform', `scale(${z.toFixed(4)})`);
      for (const b of S.badges) {
        const q = easeOut((t - b.at) / 0.55);
        b.wrap.style.opacity = q;
        b.wrap.style.transform = `translateY(${(1 - q) * 18}px)`;
      }
    } else if (S.mode === 'reduit-cross-section') {
      A.drawOn(S.retreat, easeOut((u - 0.25) / 1.1));
      A.drawOn(S.tunnels, easeOut((u - 0.8) / 1.4));
      for (const r of S.rooms) {
        r.g.setAttribute('opacity', easeOut((t - r.at) / 0.45));
      }
    } else if (S.mode === 'chf-stability') {
      A.drawOn(S.euroLine, easeOut((u - 0.2) / 1.5));
      A.drawOn(S.chfLine, easeOut((u - 0.4) / 1.8));
      S.lblChf.style.opacity = easeOut((u - 1.4) / 0.5);
      S.lblOther.style.opacity = easeOut((u - 1.2) / 0.5);
    } else if (S.mode === 'zurich-receipt') {
      const qCard = easeOut(u / 0.55);
      S.card.style.opacity = qCard;
      S.card.style.transform = `translateY(${(1 - qCard) * 28}px)`;
      for (const r of S.rows) {
        const q = easeOut((t - r.at) / 0.4);
        r.node.style.opacity = q;
        r.node.style.transform = `translateX(${(1 - q) * 16}px)`;
      }
      const qTot = easeOut((t - S.totalAt) / 0.45);
      S.totalWrap.style.opacity = qTot;
      S.totalWrap.style.transform = `scale(${0.95 + 0.05 * qTot})`;
    } else if (S.mode === 'price-compare') {
      for (const b of S.blocks) {
        const q = easeOut((t - b.at) / 0.65);
        b.box.style.opacity = easeOut((t - b.at) / 0.35);
        b.fillCh.style.transform = `scaleX(${q})`;
        b.fillDe.style.transform = `scaleX(${q})`;
      }
    } else if (S.mode === 'social-contract') {
      const ql = easeOut((t - S.leftAt) / 0.55);
      const qr = easeOut((t - S.rightAt) / 0.55);
      S.leftCol.style.opacity = ql;
      S.leftCol.style.transform = `translateY(${(1 - ql) * 22}px)`;
      S.rightCol.style.opacity = qr;
      S.rightCol.style.transform = `translateY(${(1 - qr) * 22}px)`;
    } else if (S.mode === 'referendum-2012') {
      const q = easeOut((t - S.t0) / 1.1);
      S.noNum.textContent = `${(66.5 * q).toFixed(1).replace('.', ',')} %`;
      S.yesNum.textContent = `${(33.5 * q).toFixed(1).replace('.', ',')} %`;
      S.noFill.style.transform = `scaleX(${q})`;
      S.yesFill.style.transform = `scaleX(${q})`;
    }
  },
};
