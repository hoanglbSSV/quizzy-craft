// geo-map (v2 – Cartographic Print Craft)
// Module bản đồ địa lý chuẩn dùng chung (d3-geo + topojson-client + world-atlas + GSAP Timeline + design-tokens).
// Thẩm mỹ bản đồ in biên tập (atlas-editorial / field-journal / archival-dark):
//   - Đường đồng mức ven bờ (coastal echo contours) + hạt giấy mịn 3–4%
//   - Pin chấm mực + đường dẫn gấp khúc 45° (leader line 1.2px) + chữ trần gạch chân mảnh (0 hộp nền)
//   - Nhãn khoảng cách tuyến bay uốn cong dọc đường bay bằng SVG <textPath>
//   - Vạch chia kinh/vĩ độ ở mép khung + thước tỷ lệ ô đen/trắng cổ điển + hoa gió phương Bắc tối giản
//   - Hỗ trợ đầy đủ 1920×1080 (16:9) & 1080×1920 (9:16, cờ safeZone: "shorts" + debugSafeZone)

import { geoContains, geoInterpolate, geoMercator, geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json';
import countries110m from 'world-atlas/countries-110m.json';
import {
  EASES,
  countNumber,
  createTimeline,
  drawPath,
  gsap,
  localTime,
  revealStagger,
} from './lib/timeline-kit.mjs';
import {
  FONTS,
  SHORTS_SAFE_ZONE,
  addPaperGrain,
  createLeaderCallout,
  ensureEditorialFonts,
  renderShortsSafeOverlay,
  resolveTheme,
  svgNode,
} from './lib/design-tokens.mjs';
import { svgIconGroup } from './lib/icon-kit.mjs';

// Bảng quy đổi ISO alpha-2 / alpha-3 → ISO 3166-1 numeric dùng trong world-atlas
const ISO_MAP = {
  FI: '246', FIN: '246', SE: '752', SWE: '752', NO: '578', NOR: '578', DK: '208', DNK: '208',
  IS: '352', ISL: '352', EE: '233', EST: '233', LV: '428', LVA: '428', LT: '440', LTU: '440',
  RU: '643', RUS: '643', DE: '276', DEU: '276', CH: '756', CHE: '756', AT: '040', AUT: '040',
  FR: '250', FRA: '250', IT: '380', ITA: '380', ES: '724', ESP: '724', PT: '620', PRT: '620',
  GB: '826', GBR: '826', UK: '826', IE: '372', IRL: '372', NL: '528', NLD: '528', BE: '056', BEL: '056',
  LU: '442', LUX: '442', PL: '616', POL: '616', CZ: '203', CZE: '203', SK: '703', SVK: '703',
  HU: '348', HUN: '348', RO: '642', ROU: '642', BG: '100', BGR: '100', GR: '300', GRC: '300',
  UA: '804', UKR: '804', BY: '112', BLR: '112', HR: '191', HRV: '191', SI: '705', SVN: '705',
  RS: '688', SRB: '688', TR: '792', TUR: '792',
  US: '840', USA: '840', CA: '124', CAN: '124', MX: '484', MEX: '484',
  CO: '170', COL: '170', VE: '862', VEN: '862', EC: '218', ECU: '218', PE: '604', PER: '604',
  BR: '076', BRA: '076', AR: '032', ARG: '032', CL: '152', CHL: '152', BO: '068', BOL: '068',
  PY: '600', PRY: '600', UY: '858', URY: '858', PA: '591', PAN: '591', CR: '188', CRI: '188',
  CU: '192', CUB: '192', GT: '320', GTM: '320', HN: '340', HND: '340', NI: '558', NIC: '558',
  DO: '214', DOM: '214', HT: '332', HTI: '332', JM: '388', JAM: '388', GL: '304', GRL: '304',
  JP: '392', JPN: '392', KR: '410', KOR: '410', KP: '408', PRK: '408', CN: '156', CHN: '156',
  TW: '158', TWN: '158', VN: '704', VNM: '704', TH: '764', THA: '764', ID: '360', IDN: '360',
  MY: '458', MYS: '458', PH: '608', PHL: '608', SG: '702', SGP: '702', KH: '116', KHM: '116',
  LA: '418', LAO: '418', MM: '104', MMR: '104', IN: '356', IND: '356', PK: '586', PAK: '586',
  BD: '050', BGD: '050', NP: '524', NPL: '524', MN: '496', MNG: '496', KZ: '398', KAZ: '398',
  SA: '682', SAU: '682', AE: '784', ARE: '784', IR: '364', IRN: '364', IQ: '368', IRQ: '368',
  IL: '376', ISR: '376', AU: '036', AUS: '036', NZ: '554', NZL: '554',
  NA: '516', NAM: '516', ZA: '710', ZAF: '710', BW: '072', BWA: '072', ZW: '716', ZWE: '716',
  MZ: '508', MOZ: '508', AO: '024', AGO: '024', EG: '818', EGY: '818', MA: '504', MAR: '504',
  DZ: '012', DZA: '012', NG: '566', NGA: '566', KE: '404', KEN: '404', TZ: '834', TZA: '834',
  ET: '231', ETH: '231', CD: '180', COD: '180', MG: '450', MDG: '450',
};

export function resolveIso(code) {
  if (code == null) return null;
  const s = String(code).trim().toUpperCase();
  if (/^\d{1,3}$/.test(s)) return s.padStart(3, '0');
  return ISO_MAP[s] || null;
}

const topoCache = new Map();
function getWorld(detail = '50m') {
  const key = detail === '110m' ? '110m' : '50m';
  if (topoCache.has(key)) return topoCache.get(key);
  const topo = key === '110m' ? countries110m : countries50m;
  const countries = feature(topo, topo.objects.countries);
  const byId = new Map(countries.features.map((f) => [String(f.id).padStart(3, '0'), f]));
  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
  const coast = mesh(topo, topo.objects.countries, (a, b) => a === b);
  const entry = { topo, countries, byId, borders, coast };
  topoCache.set(key, entry);
  return entry;
}

function hexToRgbTuple(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return '200,218,224';
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
}

function mkDiv(parent, css, text = null) {
  const el = document.createElement('div');
  el.style.cssText = css;
  if (text != null) el.textContent = text;
  if (parent) parent.append(el);
  return el;
}

function makeProjection(name, rotate) {
  const proj = name === 'naturalEarth' ? geoNaturalEarth1() : geoMercator();
  if (Array.isArray(rotate) && rotate.length >= 2) proj.rotate(rotate);
  return proj;
}

function collectFitObject(p, world) {
  if (Array.isArray(p.bounds) && p.bounds.length === 2) {
    const [[w, s], [e, n]] = p.bounds;
    return {
      type: 'Feature',
      geometry: { type: 'MultiPoint', coordinates: [[w, s], [e, n], [(w + e) / 2, (s + n) / 2]] },
    };
  }
  const features = [];
  for (const h of p.highlights || []) {
    if (h.fit === false) continue;
    const f = world.byId.get(resolveIso(h.iso));
    if (f) features.push(f);
  }
  const pts = [];
  for (const pin of p.pins || []) if (Array.isArray(pin.coords)) pts.push(pin.coords);
  for (const rt of p.routes || []) {
    if (Array.isArray(rt.from)) pts.push(rt.from);
    if (Array.isArray(rt.to)) pts.push(rt.to);
  }
  if (pts.length) features.push({ type: 'Feature', geometry: { type: 'MultiPoint', coordinates: pts } });
  return features.length ? { type: 'FeatureCollection', features } : world.countries;
}

function computeCameraBox(frame, projection, pathGen, world, W, H, mapFrame) {
  const aspect = W / H;
  const zoom = Number(frame?.zoom) > 0 ? Number(frame.zoom) : 1;
  const offsetFracX = (mapFrame.cx - W / 2) / W;
  const offsetFracY = (mapFrame.cy - H / 2) / H;

  if (Array.isArray(frame?.bounds) && frame.bounds.length === 2) {
    const [[w, s], [e, n]] = frame.bounds;
    const p1 = projection([w, n]);
    const p2 = projection([e, s]);
    if (p1 && p2) {
      const minX = Math.min(p1[0], p2[0]);
      const maxX = Math.max(p1[0], p2[0]);
      const minY = Math.min(p1[1], p2[1]);
      const maxY = Math.max(p1[1], p2[1]);
      const pad = frame.padding ?? 0.10;
      let bw = Math.max(80, (maxX - minX) * (1 + pad * 2));
      let bh = Math.max(80, (maxY - minY) * (1 + pad * 2));
      if (bw / bh > aspect) bh = bw / aspect;
      else bw = bh * aspect;
      const wScaled = bw / zoom;
      const hScaled = bh / zoom;
      return {
        cx: (minX + maxX) / 2 - offsetFracX * wScaled,
        cy: (minY + maxY) / 2 - offsetFracY * hScaled,
        w: wScaled,
        h: hScaled,
      };
    }
  }

  if (Array.isArray(frame?.center) && frame.center.length === 2) {
    const pt = projection(frame.center);
    if (pt) {
      const wScaled = W / zoom;
      const hScaled = H / zoom;
      return {
        cx: pt[0] - offsetFracX * wScaled,
        cy: pt[1] - offsetFracY * hScaled,
        w: wScaled,
        h: hScaled,
      };
    }
  }

  if (frame?.iso) {
    const feat = world.byId.get(resolveIso(frame.iso));
    if (feat) {
      const [[x0, y0], [x1, y1]] = pathGen.bounds(feat);
      const pad = frame.padding ?? 0.22;
      let bw = Math.max(90, (x1 - x0) * (1 + pad * 2));
      let bh = Math.max(90, (y1 - y0) * (1 + pad * 2));
      if (bw / bh > aspect) bh = bw / aspect;
      else bw = bh * aspect;
      const wScaled = bw / zoom;
      const hScaled = bh / zoom;
      return {
        cx: (x0 + x1) / 2 - offsetFracX * wScaled,
        cy: (y0 + y1) / 2 - offsetFracY * hScaled,
        w: wScaled,
        h: hScaled,
      };
    }
  }

  return { cx: W / 2, cy: H / 2, w: W / zoom, h: H / zoom };
}

const NICE_KM = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 4000];
function pickScaleKm(kmPerPx, targetPx = 180) {
  const raw = kmPerPx * targetPx;
  let best = NICE_KM[0];
  for (const n of NICE_KM) if (n <= raw * 1.25) best = n;
  return { km: best, px: Math.max(88, Math.min(260, best / kmPerPx)) };
}

function pickDegStep(spanDeg) {
  if (spanDeg <= 6) return 2;
  if (spanDeg <= 16) return 5;
  if (spanDeg <= 36) return 10;
  if (spanDeg <= 75) return 15;
  return 30;
}

function fmtCoord(deg, isLat) {
  const abs = Math.round(Math.abs(deg));
  if (abs === 0) return '0°';
  const dir = isLat ? (deg > 0 ? 'N' : 'S') : (deg > 0 ? 'E' : 'W');
  return `${abs}°${dir}`;
}

// Hoa gió phương Bắc nét mảnh tối giản (kiểu bản đồ in biên tập)
function buildCompassRose(parent, x, y, r, T) {
  const g = svgNode('g', { transform: `translate(${x} ${y})` }, parent);
  svgNode('circle', { r, fill: 'none', stroke: T.hairline, 'stroke-width': 1.1 }, g);
  // Kim Bắc tô đặc nửa phải, rỗng nửa trái — cổ điển bản đồ địa lý
  const tip = r * 0.78;
  const wing = r * 0.24;
  svgNode('polygon', { points: `0,${-tip} ${wing},0 0,${tip * 0.55}`, fill: T.ink }, g);
  svgNode('polygon', { points: `0,${-tip} ${-wing},0 0,${tip * 0.55}`, fill: 'none', stroke: T.ink, 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g);
  svgNode('line', { x1: -r * 0.55, y1: 0, x2: r * 0.55, y2: 0, stroke: T.hairline, 'stroke-width': 1 }, g);
  const n = svgNode('text', {
    x: 0,
    y: -(r + 8),
    'text-anchor': 'middle',
    fill: T.ink,
    'font-family': FONTS.mono,
    'font-size': 15,
    'font-weight': 700,
    'letter-spacing': '0.1em',
  }, g);
  n.textContent = 'N';
  return g;
}

// Thước tỷ lệ chia 4 ô đen/trắng cổ điển
function buildScaleBar(parent, T, isPortrait) {
  const g = svgNode('g', {}, parent);
  const barH = isPortrait ? 10 : 7;
  const mono = T.monoFont || FONTS.mono;
  const segs = [0, 1, 2, 3].map((i) => svgNode('rect', {
    x: 0,
    y: 0,
    width: 30,
    height: barH,
    fill: i % 2 === 0 ? T.scaleDark : T.scaleLight,
    stroke: T.scaleDark,
    'stroke-width': 1.2,
  }, g));
  const t0 = svgNode('text', { x: 0, y: -8, fill: T.ink, 'font-family': mono, 'font-size': isPortrait ? 17 : 14, 'font-weight': 700 }, g);
  t0.textContent = '0';
  const tMid = svgNode('text', { x: 60, y: -8, 'text-anchor': 'middle', fill: T.ink, opacity: 0.78, 'font-family': mono, 'font-size': isPortrait ? 16 : 13, 'font-weight': 700 }, g);
  const tEnd = svgNode('text', { x: 120, y: -8, 'text-anchor': 'end', fill: T.ink, 'font-family': mono, 'font-size': isPortrait ? 17 : 14, 'font-weight': 700 }, g);
  return {
    g,
    update(x, y, km, px, fmtNum) {
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const sw = px / 4;
      segs.forEach((s, i) => {
        s.setAttribute('x', (i * sw).toFixed(1));
        s.setAttribute('width', sw.toFixed(1));
      });
      tMid.setAttribute('x', (px / 2).toFixed(1));
      tMid.textContent = px >= (isPortrait ? 168 : 148) ? fmtNum(Math.round(km / 2)) : '';
      tEnd.setAttribute('x', px.toFixed(1));
      tEnd.textContent = `${fmtNum(km)} km`;
    },
  };
}

// Né va chạm nhãn pin 45° theo thứ tự ưu tiên (xác định 100%, không rung)
function choosePinLayout(pinStates, bounds, forbiddenBoxes = []) {
  const placed = [...forbiddenBoxes];
  const overlaps = (a, b) => !(a.x + a.w + 10 < b.x || b.x + b.w + 10 < a.x || a.y + a.h + 8 < b.y || b.y + b.h + 8 < a.y);
  const inside = (r) => r.x >= bounds.left && r.x + r.w <= bounds.right && r.y >= bounds.top && r.y + r.h <= bounds.bottom;

  for (const ps of pinStates) {
    const pref = ps.pin.dir || (ps.pin.align === 'left' ? 'tl' : ps.pin.align === 'right' ? 'tr' : null);
    const dirs = [...new Set([pref, 'tr', 'tl', 'br', 'bl', 'r', 'l'].filter(Boolean))];
    const arm = ps.pin.arm ?? (ps.isPortrait ? 30 : 28);
    const shelf = ps.pin.shelf ?? 16;

    let chosenBox = null;
    for (const dir of dirs) {
      const box = ps.callout.layout(ps.sx, ps.sy, dir, arm, shelf);
      if (inside(box) && !placed.some((b) => overlaps(box, b))) {
        chosenBox = box;
        break;
      }
    }
    if (!chosenBox) {
      chosenBox = ps.callout.layout(ps.sx, ps.sy, dirs[0], arm, shelf);
    }
    placed.push(chosenBox);
  }
}

window.DOC_GFX['geo-map'] = {
  build(root, p, A, shot) {
    ensureEditorialFonts();
    const W = A.W || 1920;
    const H = A.H || 1080;
    const portrait = H > W;
    const shortsSafe = p.safeZone === 'shorts' || (portrait && p.safeZone !== false);
    const dur = Math.max(0.1, (shot.end ?? 6) - (shot.start ?? 0));
    const T = resolveTheme(p.theme, A.P?.channelId || '', p.themeOverrides);
    const displayFont = T.displayFont || FONTS.display;
    const sansFont = T.sansFont || FONTS.sans;
    const monoFont = T.monoFont || FONTS.mono;

    // Ẩn nhãn `.src` tự động của player để nguồn bản đồ chỉ xuất hiện ĐÚNG 1 lần duy nhất
    if (p.note || p.source) {
      root.parentElement?.querySelector(':scope > .src')?.style.setProperty('display', 'none');
    }

    root.style.background = `radial-gradient(ellipse at 58% 45%, ${T.ocean} 0%, ${T.oceanDeep} 100%)`;
    root.style.overflow = 'hidden';

    // Khung bản đồ an toàn (né vùng tiêu đề & Shorts UI)
    const hasLeftPanel = !portrait && Boolean(p.title || p.kicker || (p.stats || p.badges || []).length);
    const framePad = portrait
      ? { left: shortsSafe ? SHORTS_SAFE_ZONE.left : 56, right: shortsSafe ? SHORTS_SAFE_ZONE.rightLower : W - 56, top: shortsSafe ? SHORTS_SAFE_ZONE.top : 72, bottom: shortsSafe ? SHORTS_SAFE_ZONE.bottom : H - 96 }
      : { left: 68, right: W - 68, top: 56, bottom: H - 56 };

    const mapFrame = portrait
      ? { x0: framePad.left + 20, y0: framePad.top + 225, x1: framePad.right - 20, y1: framePad.bottom - 220, cx: (framePad.left + framePad.right) / 2, cy: (framePad.top + framePad.bottom) / 2 + 25 }
      : hasLeftPanel
        ? { x0: 610, y0: 88, x1: W - 96, y1: H - 96, cx: 1245, cy: 536 }
        : { x0: 96, y0: 88, x1: W - 96, y1: H - 96, cx: W / 2, cy: H / 2 };

    const world = getWorld(p.detail || '50m');
    const projection = makeProjection(p.projection || 'mercator', p.rotate);
    projection.fitExtent([[mapFrame.x0, mapFrame.y0], [mapFrame.x1, mapFrame.y1]], collectFitObject(p, world));
    const pathGen = geoPath(projection);

    // 1) SVG BẢN ĐỒ IN CHÍNH
    const mapSvg = svgNode('svg', {
      viewBox: `0 0 ${W} ${H}`,
      preserveAspectRatio: 'xMidYMid meet',
      'aria-hidden': 'true',
    }, root);
    mapSvg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;overflow:hidden;`;

    // 1a) Coastal echo contours (2–3 đường đồng mức ven bờ độ mờ giảm dần — vẽ trước đất liền nên chỉ lộ ngoài đại dương)
    const coastPathD = pathGen(world.coast);
    const echoWidths = [22, 12, 5];
    const echoGroup = svgNode('g', {}, mapSvg);
    const echoPaths = T.coastalEcho.map((col, idx) => {
      const w = echoWidths[idx] ?? 5;
      const el = svgNode('path', {
        d: coastPathD,
        fill: 'none',
        stroke: col,
        'stroke-width': w,
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
      }, echoGroup);
      return { el, baseW: w };
    });

    // 1b) Lớp đất liền ngữ cảnh & biên giới mảnh
    const landGroup = svgNode('g', {}, mapSvg);
    for (const feat of world.countries.features) {
      svgNode('path', {
        d: pathGen(feat),
        fill: T.land,
        stroke: 'none',
      }, landGroup);
    }
    svgNode('path', {
      d: pathGen(world.borders),
      fill: 'none',
      stroke: T.border,
      'stroke-width': 0.85,
      'stroke-linejoin': 'round',
      'vector-effect': 'non-scaling-stroke',
    }, mapSvg);
    svgNode('path', {
      d: coastPathD,
      fill: 'none',
      stroke: T.coast,
      'stroke-width': 1.1,
      'stroke-linejoin': 'round',
      'vector-effect': 'non-scaling-stroke',
    }, mapSvg);

    const kit = createTimeline({ duration: dur, ease: EASES.editorial });

    // 1c) Quốc gia highlight theo ISO (lưu danh sách feature focus để tăng tương phản nhãn pin nằm bên trên)
    const hlGroup = svgNode('g', {}, mapSvg);
    const focusFeatures = [];
    const countryLabels = [];
    for (const [idx, h] of (p.highlights || []).entries()) {
      const id = resolveIso(h.iso);
      const feat = id ? world.byId.get(id) : null;
      if (!feat) continue;
      if (h.emphasis || h.role !== 'context') focusFeatures.push(feat);
      const fill = h.role === 'context' ? (h.color || T.landContext) : (h.color || T.focus);
      const stroke = h.stroke || (h.emphasis ? T.ink : T.border);
      const targetOp = h.opacity ?? (h.emphasis ? 0.94 : 0.92);
      const node = svgNode('path', {
        d: pathGen(feat),
        fill,
        stroke,
        'stroke-width': h.strokeWidth ?? (h.emphasis ? 1.6 : 0.9),
        'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke',
      }, hlGroup);

      const hAt = localTime(h.at, shot, 0.1 + idx * 0.12);
      gsap.set(node, { opacity: h.immediate ? targetOp : 0 });
      if (!h.immediate) {
        kit.tl.fromTo(
          node,
          { opacity: 0 },
          { opacity: targetOp, duration: h.duration ?? 0.55, ease: EASES.editorial, immediateRender: false },
          hAt,
        );
      }

      if (h.label) {
        const pt = Array.isArray(h.labelCoords) ? projection(h.labelCoords) : pathGen.centroid(feat);
        if (pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
          countryLabels.push({
            text: String(h.label),
            basePt: pt,
            color: h.labelColor || (h.emphasis ? T.ink : T.countryLabel),
            halo: h.emphasis ? fill : T.haloLand,
            size: h.labelSize || (portrait ? 21 : 18),
            at: hAt + 0.12,
            emphasis: Boolean(h.emphasis),
          });
        }
      }
    }

    // 1d) Biên giới chung chính xác giữa 2 quốc gia (topojson.mesh)
    const borderItems = [];
    for (const [idx, bl] of (p.borderLines || []).entries()) {
      if (!Array.isArray(bl.between) || bl.between.length !== 2) continue;
      const aId = resolveIso(bl.between[0]);
      const bId = resolveIso(bl.between[1]);
      if (!aId || !bId) continue;
      const pair = new Set([aId, bId]);
      const shared = mesh(world.topo, world.topo.objects.countries, (a, b) => {
        if (a === b) return false;
        const ia = String(a.id).padStart(3, '0');
        const ib = String(b.id).padStart(3, '0');
        return pair.has(ia) && pair.has(ib);
      });
      const d = pathGen(shared);
      if (!d) continue;
      const col = bl.color || T.focus;
      const bAt = localTime(bl.at, shot, 0.35 + idx * 0.2);
      const bDur = bl.duration ?? 1.4;
      const baseW = bl.width ?? 4.2;

      const line = svgNode('path', {
        d,
        fill: 'none',
        stroke: col,
        'stroke-width': baseW,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }, mapSvg);
      drawPath(kit, line, { at: bAt, duration: bDur, ease: EASES.editorial });

      const pt = Array.isArray(bl.labelCoords) ? projection(bl.labelCoords) : pathGen.centroid(shared);
      borderItems.push({ label: bl.label || null, basePt: pt, color: col, at: bAt + bDur * 0.55, line, baseW });
    }

    // 1e) Tuyến bay / hành trình cong great-circle + nhãn uốn cong dọc đường bay (<textPath>)
    const routeStates = [];
    for (const [idx, rt] of (p.routes || []).entries()) {
      if (!Array.isArray(rt.from) || !Array.isArray(rt.to)) continue;
      const interp = geoInterpolate(rt.from, rt.to);
      const steps = 72;
      const rawPts = [];
      for (let i = 0; i <= steps; i++) {
        const pt = projection(interp(i / steps));
        if (pt) rawPts.push(pt);
      }
      if (rawPts.length < 2) continue;

      const arcAmt = Number(rt.arc ?? 0);
      const pStart = rawPts[0];
      const pEnd = rawPts[rawPts.length - 1];
      const dx = pEnd[0] - pStart[0];
      const dy = pEnd[1] - pStart[1];
      const basePts = arcAmt
        ? rawPts.map((pt, i) => {
            const u = i / (rawPts.length - 1);
            const lift = Math.sin(Math.PI * u) * arcAmt;
            return [pt[0] - dy * lift, pt[1] + dx * lift];
          })
        : rawPts;

      const d = 'M' + basePts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join('L');
      const col = rt.color || T.route;
      const rAt = localTime(rt.at, shot, 0.45 + idx * 0.3);
      const rDur = rt.duration ?? 1.8;
      const baseW = rt.width ?? 3.2;

      const line = svgNode('path', {
        d,
        fill: 'none',
        stroke: col,
        'stroke-width': baseW,
        'stroke-linecap': 'round',
        'stroke-dasharray': rt.dashed ? '8 7' : null,
      }, mapSvg);

      if (!rt.dashed) {
        drawPath(kit, line, { at: rAt, duration: rDur, ease: EASES.editorial });
      } else {
        gsap.set(line, { opacity: 0 });
        kit.tl.fromTo(line, { opacity: 0 }, { opacity: 0.9, duration: Math.min(0.4, rDur * 0.35), ease: EASES.editorial, immediateRender: false }, rAt);
      }

      const prog = { q: 0 };
      kit.tl.fromTo(prog, { q: 0 }, { q: 1, duration: rDur, ease: EASES.editorial, immediateRender: false }, rAt);
      routeStates.push({
        id: `gm-rt-${shot.id}-${idx}`,
        rt,
        col,
        prog,
        basePts,
        at: rAt,
        dur: rDur,
        line,
        baseW,
      });
    }

    // 1f) Lớp fade dịu cùng màu nền theme dưới vùng header để đường bay/đường bờ không cắt ngang chữ tiêu đề khi zoom
    const fadeRgb = hexToRgbTuple(T.ocean);
    if (portrait && (p.title || p.kicker)) {
      const fadeH = framePad.top + (p.subtitle ? 268 : 206);
      mkDiv(
        root,
        `position:absolute;left:0;right:0;top:0;height:${fadeH}px;pointer-events:none;background:linear-gradient(180deg, rgba(${fadeRgb},0.97) 0%, rgba(${fadeRgb},0.92) 64%, rgba(${fadeRgb},0.56) 84%, rgba(${fadeRgb},0) 100%);`,
      );
    } else if (hasLeftPanel) {
      mkDiv(
        root,
        `position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg, rgba(${fadeRgb},0.94) 0%, rgba(${fadeRgb},0.78) 24%, rgba(${fadeRgb},0) 39%);`,
      );
    }

    // 2) SVG OVERLAY MÀN HÌNH (vạch chia kinh/vĩ độ mép khung, nhãn textPath cong theo tuyến, pin 45°, hoa gió, thước tỷ lệ)
    const ovSvg = svgNode('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, root);
    ovSvg.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;pointer-events:none;overflow:visible;`;
    const ovDefs = svgNode('defs', {}, ovSvg);

    // 2a) Khung viền mảnh + nhóm vạch chia kinh/vĩ độ (graticule ticks) ở mép khung
    const ticksGroup = svgNode('g', {}, ovSvg);
    const frameX0 = portrait ? 28 : 34;
    const frameY0 = portrait ? (shortsSafe ? SHORTS_SAFE_ZONE.top - 16 : 34) : 28;
    const frameX1 = W - (portrait ? 28 : 34);
    const frameY1 = portrait ? (shortsSafe ? SHORTS_SAFE_ZONE.bottom + 14 : H - 34) : H - 28;
    if (p.frameTicks !== false) {
      svgNode('rect', {
        x: frameX0,
        y: frameY0,
        width: frameX1 - frameX0,
        height: frameY1 - frameY0,
        fill: 'none',
        stroke: T.hairline,
        'stroke-width': 1,
      }, ovSvg);
    }

    // 2b) Nhãn quốc gia in hoa giãn rộng
    const cLabelNodes = countryLabels.map((item) => {
      const text = svgNode('text', {
        x: 0,
        y: 0,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: item.color,
        'font-family': FONTS.sans,
        'font-size': item.size,
        'font-weight': item.emphasis ? 800 : 700,
        'letter-spacing': '0.22em',
        'paint-order': 'stroke',
        stroke: item.halo,
        'stroke-width': 4,
        'stroke-linejoin': 'round',
      }, ovSvg);
      text.textContent = item.text.toUpperCase();
      gsap.set(text, { opacity: 0 });
      kit.tl.fromTo(text, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: EASES.editorial, immediateRender: false }, item.at);
      return { item, node: text };
    });

    // 2c) Nhãn biên giới trần (số mono + gạch chân mảnh, 0 hộp nền)
    const borderLabelNodes = borderItems.filter((item) => item.label && item.basePt).map((item) => {
      const g = svgNode('g', {}, ovSvg);
      const tx = svgNode('text', {
        x: 0,
        y: 0,
        'text-anchor': 'middle',
        fill: item.color,
        'font-family': FONTS.mono,
        'font-size': 21,
        'font-weight': 700,
        'letter-spacing': '0.03em',
        'paint-order': 'stroke',
        stroke: T.haloLand,
        'stroke-width': 5,
        'stroke-linejoin': 'round',
      }, g);
      tx.textContent = item.label;
      gsap.set(g, { opacity: 0 });
      kit.tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: EASES.snappy, immediateRender: false }, item.at);
      return { item, node: g };
    });

    // 2d) Route <textPath> uốn cong theo tuyến + icon máy bay/tàu mờ dần khi hạ cánh + vòng xung đích
    for (const rs of routeStates) {
      if (rs.rt.label) {
        const tpPath = svgNode('path', { id: rs.id, d: 'M 0 0 L 1 1', fill: 'none' }, ovDefs);
        const textEl = svgNode('text', {
          fill: T.ink,
          'font-family': monoFont,
          'font-size': portrait ? 23 : 18,
          'font-weight': 800,
          'letter-spacing': '0.06em',
          'paint-order': 'stroke',
          stroke: T.haloOcean,
          'stroke-width': portrait ? 6 : 5,
          'stroke-linejoin': 'round',
        }, ovSvg);
        const textPath = svgNode('textPath', {
          href: `#${rs.id}`,
          startOffset: '50%',
          'text-anchor': 'middle',
        }, textEl);
        textPath.textContent = rs.rt.label;
        gsap.set(textEl, { opacity: 0 });
        kit.tl.fromTo(textEl, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: EASES.editorial, immediateRender: false }, rs.at + rs.dur * 0.45);
        rs.tpPath = tpPath;
        rs.tpText = textEl;
      }

      if (rs.rt.icon !== null) {
        const iconName = rs.rt.icon || 'plane';
        const headG = svgNode('g', {}, ovSvg);
        if (iconName === 'dot') {
          svgNode('circle', { r: 5.5, fill: T.focus, stroke: T.haloOcean, 'stroke-width': 2 }, headG);
        } else {
          // Icon chức năng tối giản (không hộp tròn nặng nền — chỉ nét mực có halo mảnh)
          const ic = svgIconGroup(iconName, {
            size: portrait ? 28 : 24,
            color: T.ink,
            strokeWidth: 2.2,
            fill: T.isDark ? T.ocean : T.scaleLight,
            centered: true,
          });
          if (ic) headG.append(ic);
        }
        rs.headG = headG;
        rs.iconName = iconName;

        // Vòng xung đồng tâm mảnh khi hạ cánh tại điểm đích
        const arriveG = svgNode('g', {}, ovSvg);
        const r1 = svgNode('circle', { r: 10, fill: 'none', stroke: T.focus, 'stroke-width': 1.4, opacity: 0 }, arriveG);
        const r2 = svgNode('circle', { r: 18, fill: 'none', stroke: T.focus, 'stroke-width': 1.0, opacity: 0 }, arriveG);
        rs.arriveG = arriveG;
        rs.arriveRings = [r1, r2];
      }
    }

    // 2e) Pin thành phố: chấm mực + leader line 45° + chữ trần (0 hộp nền, tự tăng tương phản halo sáng nếu nằm trên vùng focus cam)
    const pinStates = [];
    for (const [idx, pin] of (p.pins || []).entries()) {
      const basePt = Array.isArray(pin.coords) ? projection(pin.coords) : null;
      if (!basePt) continue;
      const isPrimary = pin.primary !== false;
      const pAt = localTime(pin.at, shot, 0.22 + idx * 0.2);
      const onFocus = focusFeatures.some((feat) => geoContains(feat, pin.coords));
      const crispHalo = onFocus
        ? (T.isDark ? '#141617' : '#FAF6EE')
        : (pin.halo || T.haloLand);
      const pinColor = pin.color || (onFocus ? T.ink : (isPrimary ? T.focus : T.ink));
      const pinSpec = onFocus && pin.arm == null ? { ...pin, arm: portrait ? 40 : 34 } : pin;
      const callout = createLeaderCallout(ovSvg, {
        name: pin.name,
        sub: pin.sub || '',
        theme: T,
        color: pinColor,
        fontSize: portrait ? (isPrimary ? 30 : 25) : (isPrimary ? 23 : 19),
        subSize: portrait ? 18 : 14,
        primary: isPrimary,
        haloColor: crispHalo,
        strongSub: portrait || onFocus,
      });
      const stateObj = { vis: 0 };
      kit.tl.fromTo(stateObj, { vis: 0 }, { vis: 1, duration: 0.42, ease: EASES.snappy, immediateRender: false }, pAt);
      pinStates.push({ pin: pinSpec, basePt, callout, stateObj, at: pAt, isPortrait: portrait });
    }

    // 2f) Hoa gió phương Bắc & thước tỷ lệ cổ điển
    const compassX = portrait ? framePad.right - 26 : W - 92;
    const compassY = portrait ? framePad.top + 62 : 112;
    if (p.compass !== false) buildCompassRose(ovSvg, compassX, compassY, portrait ? 24 : 26, T);
    const scaleBar = p.scaleBar !== false ? buildScaleBar(ovSvg, T, portrait) : null;

    // 3) LỚP CHỮ BIÊN TẬP TRẦN (0 hộp, 0 border-left dày, chỉ dùng hairline 1px + chữ phân cấp + số monospace)
    const uiNodes = [];
    const headerX = portrait ? framePad.left : 86;
    const headerY = portrait ? framePad.top + 14 : 74;
    const headerW = portrait ? (framePad.right - framePad.left - 80) : 500;

    if (p.kicker || p.title || p.subtitle) {
      const header = mkDiv(root, `position:absolute;left:${headerX}px;top:${headerY}px;width:${headerW}px;pointer-events:none;`);
      if (p.kicker) {
        const kEl = mkDiv(
          header,
          `font:750 ${portrait ? 21 : 16}px/1.1 ${monoFont};letter-spacing:.18em;text-transform:uppercase;color:${T.focus};`,
          p.kicker,
        );
        uiNodes.push(kEl);
      }
      if (p.title) {
        const tEl = mkDiv(
          header,
          `margin-top:${p.kicker ? 8 : 0}px;white-space:pre-line;font:700 ${portrait ? 68 : 64}px/0.98 ${displayFont};letter-spacing:-.01em;text-transform:uppercase;color:${T.ink};`,
          p.title,
        );
        uiNodes.push(tEl);
      }
      if (p.subtitle) {
        const sEl = mkDiv(
          header,
          `margin-top:10px;padding-top:10px;border-top:1px solid ${T.hairline};font:600 ${portrait ? 24 : 19}px/1.32 ${sansFont};color:${T.ink};opacity:0.82;max-width:${portrait ? 760 : 440}px;`,
          p.subtitle,
        );
        uiNodes.push(sEl);
      }
      revealStagger(kit, uiNodes, { at: 0.06, duration: 0.5, stagger: 0.08, y: 14, ease: EASES.editorial });
    }

    // Thống kê trần ngăn bằng 1 đường kẻ tóc 1px (tương thích ngược với params.stats và params.badges).
    // Trên 9:16 mặc định xếp cột trái gọn trên vùng biển trống trong safe-zone (tránh đè ranh giới vùng highlight bên phải).
    const statsList = Array.isArray(p.stats) ? p.stats : (Array.isArray(p.badges) ? p.badges : []);
    const portraitStatsMode = p.statsPosition || 'left-stack';
    const statBoxForCollision = [];
    if (statsList.length) {
      let statWrapCss;
      if (portrait) {
        if (portraitStatsMode === 'row') {
          const topY = framePad.bottom - 182;
          statWrapCss = `position:absolute;left:${framePad.left}px;width:${framePad.right - framePad.left}px;top:${topY}px;display:grid;grid-template-columns:repeat(${Math.min(2, statsList.length)}, minmax(0,1fr));gap:26px;pointer-events:none;`;
          statBoxForCollision.push({ x: framePad.left, y: topY - 10, w: framePad.right - framePad.left, h: 170 });
        } else {
          // Xếp cột gọn trên vùng đại dương trống bên trái (hoặc phải nếu statsPosition === 'right-stack')
          const colW = p.statsWidth ?? 372;
          const colX = portraitStatsMode === 'right-stack' ? framePad.right - colW : framePad.left;
          const estH = statsList.length * 112 + 12;
          const topY = framePad.bottom - 52 - estH;
          statWrapCss = `position:absolute;left:${colX}px;width:${colW}px;top:${topY}px;display:flex;flex-direction:column;gap:20px;pointer-events:none;`;
          statBoxForCollision.push({ x: colX - 10, y: topY - 12, w: colW + 20, h: estH + 20 });
        }
      } else {
        statWrapCss = `position:absolute;left:86px;top:${p.subtitle ? 330 : 284}px;width:430px;display:flex;flex-direction:column;gap:22px;pointer-events:none;`;
      }
      const statWrap = mkDiv(root, statWrapCss);
      statsList.forEach((b, i) => {
        const row = mkDiv(statWrap, `padding-top:12px;border-top:1px solid ${T.hairline};`);
        const valCol = b.color || (i === 0 ? T.focus : T.ink);
        const textHalo = T.isDark
          ? 'text-shadow:0 1px 10px rgba(24,26,27,0.85);'
          : `text-shadow:0 0 10px ${T.haloOcean}, 0 0 4px ${T.haloLand};`;
        const headEl = mkDiv(
          row,
          `font:700 ${portrait ? 44 : 38}px/1.02 ${monoFont};letter-spacing:-.03em;color:${valCol};font-variant-numeric:tabular-nums;${textHalo}`,
          b.head || '',
        );
        if (b.sub) {
          mkDiv(row, `margin-top:5px;font:600 ${portrait ? 20 : 17}px/1.28 ${sansFont};color:${T.ink};opacity:0.84;${textHalo}`, b.sub);
        }
        const bAt = localTime(b.at, shot, 0.3 + i * 0.25);
        revealStagger(kit, row, { at: bAt, duration: 0.46, y: 12, ease: EASES.editorial });
        if (typeof b.countTo === 'number') {
          countNumber(kit, headEl, {
            from: b.countFrom ?? 0,
            to: b.countTo,
            at: bAt,
            duration: b.countDuration ?? 0.85,
            format: (v) => `${b.countPre || ''}${A.fmtNum(Math.round(v))}${b.countPost || ''}`,
          });
        }
      });
    }

    // Duy nhất 1 dòng nguồn trần cỡ nhỏ ở góc
    const sourceText = p.note || p.source || '';
    if (sourceText) {
      mkDiv(
        root,
        portrait
          ? `position:absolute;left:${framePad.left}px;top:${framePad.bottom - 36}px;max-width:${framePad.right - framePad.left - 240}px;font:600 17px/1.2 ${monoFont};color:${T.ink};opacity:0.74;pointer-events:none;`
          : `position:absolute;left:86px;bottom:48px;max-width:760px;font:500 15px/1.2 ${monoFont};color:${T.muted};pointer-events:none;`,
        sourceText,
      );
    }

    // 4) CAMERA KEYFRAMES
    const rawCams = Array.isArray(p.camera) && p.camera.length ? p.camera : [{ zoom: 1 }, { zoom: 1.07 }];
    const camBoxes = rawCams.map((c) => ({ spec: c, box: computeCameraBox(c, projection, pathGen, world, W, H, mapFrame) }));
    const camState = { ...camBoxes[0].box };
    if (camBoxes.length >= 2) {
      for (let i = 1; i < camBoxes.length; i++) {
        const prev = camBoxes[i - 1].box;
        const next = camBoxes[i].box;
        const spec = camBoxes[i].spec;
        const defaultAt = ((i - 1) / (camBoxes.length - 1)) * dur * 0.85;
        const cAt = localTime(spec.at, shot, defaultAt);
        const cDur = spec.duration ?? Math.max(0.6, (dur - cAt) / (camBoxes.length - i));
        kit.tl.fromTo(
          camState,
          { cx: prev.cx, cy: prev.cy, w: prev.w, h: prev.h },
          { cx: next.cx, cy: next.cy, w: next.w, h: next.h, duration: cDur, ease: spec.ease || EASES.camera, immediateRender: false },
          cAt,
        );
      }
    }

    const safeLabelBounds = portrait
      ? { left: framePad.left, right: framePad.right - 12, top: framePad.top + 195, bottom: framePad.bottom - 205 }
      : { left: hasLeftPanel ? 560 : 80, right: W - 80, top: 76, bottom: H - 104 };

    // 5) SYNC HOOK THUẦN: viewBox + vạch kinh/vĩ độ + textPath tuyến + pin 45° + thước tỷ lệ
    kit.onSync((localT) => {
      const vx = camState.cx - camState.w / 2;
      const vy = camState.cy - camState.h / 2;
      const unitPerPx = camState.w / W;
      mapSvg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${camState.w.toFixed(2)} ${camState.h.toFixed(2)}`);

      // Giữ độ dày coastal echoes, đường biên và tuyến bay ổn định theo pixel màn hình
      for (const ep of echoPaths) ep.el.setAttribute('stroke-width', (ep.baseW * unitPerPx).toFixed(2));
      for (const bi of borderItems) bi.line.setAttribute('stroke-width', (bi.baseW * unitPerPx).toFixed(2));
      for (const rs of routeStates) {
        rs.line.setAttribute('stroke-width', (rs.baseW * unitPerPx).toFixed(2));
        if (rs.rt.dashed) rs.line.setAttribute('stroke-dasharray', `${(8 * unitPerPx).toFixed(2)} ${(7 * unitPerPx).toFixed(2)}`);
      }

      const toScreen = ([bx, by]) => [((bx - vx) / camState.w) * W, ((by - vy) / camState.h) * H];
      const toBase = ([sx, sy]) => [vx + (sx / W) * camState.w, vy + (sy / H) * camState.h];

      const fadeInView = (sx, sy, pad = 32) => {
        const fx = Math.min(1, Math.max(0, (sx - (safeLabelBounds.left - pad)) / pad), Math.max(0, ((safeLabelBounds.right + pad) - sx) / pad));
        const fy = Math.min(1, Math.max(0, (sy - (safeLabelBounds.top - pad)) / pad), Math.max(0, ((safeLabelBounds.bottom + pad) - sy) / pad));
        return Math.min(fx, fy);
      };

      // Vạch chia kinh/vĩ độ ở mép khung (graticule ticks)
      if (p.frameTicks !== false && typeof projection.invert === 'function') {
        ticksGroup.replaceChildren();
        const tlLL = projection.invert(toBase([frameX0, frameY0]));
        const brLL = projection.invert(toBase([frameX1, frameY1]));
        if (tlLL && brLL && Number.isFinite(tlLL[0]) && Number.isFinite(brLL[1])) {
          const minLon = Math.min(tlLL[0], brLL[0]);
          const maxLon = Math.max(tlLL[0], brLL[0]);
          const minLat = Math.min(tlLL[1], brLL[1]);
          const maxLat = Math.max(tlLL[1], brLL[1]);
          const lonStep = pickDegStep(maxLon - minLon);
          const latStep = pickDegStep(maxLat - minLat);

          for (let lon = Math.ceil(minLon / lonStep) * lonStep; lon <= maxLon; lon += lonStep) {
            const bp = projection([lon, (minLat + maxLat) / 2]);
            if (!bp) continue;
            const [sx] = toScreen(bp);
            if (sx < frameX0 + 48 || sx > frameX1 - 48) continue;
            svgNode('line', { x1: sx.toFixed(1), y1: frameY0, x2: sx.toFixed(1), y2: frameY0 + 8, stroke: T.hairline, 'stroke-width': 1.1 }, ticksGroup);
            const tx = svgNode('text', { x: sx.toFixed(1), y: frameY0 - 6, 'text-anchor': 'middle', fill: T.muted, 'font-family': FONTS.mono, 'font-size': 12, 'font-weight': 600 }, ticksGroup);
            tx.textContent = fmtCoord(lon, false);
          }
          for (let lat = Math.ceil(minLat / latStep) * latStep; lat <= maxLat; lat += latStep) {
            const bp = projection([(minLon + maxLon) / 2, lat]);
            if (!bp) continue;
            const [, sy] = toScreen(bp);
            if (sy < frameY0 + 44 || sy > frameY1 - 44) continue;
            svgNode('line', { x1: frameX1 - 8, y1: sy.toFixed(1), x2: frameX1, y2: sy.toFixed(1), stroke: T.hairline, 'stroke-width': 1.1 }, ticksGroup);
            const ty = svgNode('text', { x: frameX1 - 12, y: (sy + 4).toFixed(1), 'text-anchor': 'end', fill: T.muted, 'font-family': FONTS.mono, 'font-size': 12, 'font-weight': 600 }, ticksGroup);
            ty.textContent = fmtCoord(lat, true);
          }
        }
      }

      // Tên quốc gia (giữ thoáng, né mép/tiêu đề)
      for (const cl of cLabelNodes) {
        const [sx, sy] = toScreen(cl.item.basePt);
        cl.node.setAttribute('x', sx.toFixed(1));
        cl.node.setAttribute('y', sy.toFixed(1));
        const vf = fadeInView(sx, sy, 48);
        cl.node.setAttribute('fill-opacity', vf.toFixed(3));
        cl.node.setAttribute('stroke-opacity', vf.toFixed(3));
      }

      // Nhãn biên giới
      for (const bl of borderLabelNodes) {
        const [sx, sy] = toScreen(bl.item.basePt);
        bl.node.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
      }

      // Tuyến bay: cập nhật <textPath> theo tọa độ màn hình + máy bay xoay mượt rồi mờ dần khi hạ cánh
      const routeForbidden = [];
      for (const rs of routeStates) {
        const screenPts = rs.basePts.map(toScreen);
        if (rs.tpPath && screenPts.length >= 2) {
          // Giữ chữ chạy thuận chiều đọc (trái → phải hoặc trên → dưới theo chiều dương X để không bị lộn ngược)
          const first = screenPts[0];
          const last = screenPts[screenPts.length - 1];
          const ordered = last[0] < first[0] - 20 ? [...screenPts].reverse() : screenPts;
          // Dịch nhẹ pháp tuyến ~16px để chữ chạy song song ngay cạnh đường bay, không cắt đè nét mực
          const shifted = ordered.map((pt, i) => {
            const pA = ordered[Math.max(0, i - 1)];
            const pB = ordered[Math.min(ordered.length - 1, i + 1)];
            const tx = pB[0] - pA[0];
            const ty = pB[1] - pA[1];
            const len = Math.hypot(tx, ty) || 1;
            const side = rs.rt.labelSide === 'left' ? 1 : -1;
            const nx = (-ty / len) * 18 * side;
            const ny = (tx / len) * 18 * side;
            return [pt[0] + nx, pt[1] + ny];
          });
          rs.tpPath.setAttribute('d', 'M' + shifted.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L'));
          const mid = shifted[Math.floor(shifted.length / 2)];
          routeForbidden.push({ x: mid[0] - 60, y: mid[1] - 18, w: 120, h: 36 });
        }

        if (rs.headG && screenPts.length >= 2) {
          const q = Math.max(0, Math.min(1, rs.prog.q));
          const inFlight = localT >= rs.at && q > 0.01;
          // Máy bay mờ dần khi tiến sát đích (q: 0.88 → 0.99), nhường chỗ cho vòng xung đồng tâm tại tâm pin
          const fadeOutOnLanding = q > 0.88 ? Math.max(0, 1 - (q - 0.88) / 0.11) : 1;
          rs.headG.style.opacity = inFlight ? fadeOutOnLanding.toFixed(3) : '0';
          if (inFlight && fadeOutOnLanding > 0.01) {
            const fIdx = q * (screenPts.length - 1);
            const i0 = Math.min(screenPts.length - 2, Math.floor(fIdx));
            const frac = fIdx - i0;
            const p0 = screenPts[i0];
            const p1 = screenPts[i0 + 1];
            const sx = p0[0] + (p1[0] - p0[0]) * frac;
            const sy = p0[1] + (p1[1] - p0[1]) * frac;
            const angDeg = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * (180 / Math.PI);
            const rot = rs.iconName === 'plane' || rs.iconName === 'navigation' ? angDeg + 45 : 0;
            rs.headG.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})${rot ? ` rotate(${rot.toFixed(1)})` : ''}`);
          }

          // Vòng xung hạ cánh đồng tâm tại điểm đích
          if (rs.arriveG) {
            const dest = screenPts[screenPts.length - 1];
            rs.arriveG.setAttribute('transform', `translate(${dest[0].toFixed(1)} ${dest[1].toFixed(1)})`);
            const arriveElapsed = localT - (rs.at + rs.dur * 0.9);
            rs.arriveRings.forEach((ring, k) => {
              const e = arriveElapsed - k * 0.35;
              if (e <= 0) {
                ring.setAttribute('opacity', '0');
                return;
              }
              const ph = (e * 0.55) % 1;
              ring.setAttribute('r', (8 + ph * 26).toFixed(1));
              ring.setAttribute('opacity', ((1 - ph) * 0.65).toFixed(3));
            });
          }
        }
      }

      // Pin thành phố 45° + né va chạm
      const visiblePins = [];
      for (const ps of pinStates) {
        const [sx, sy] = toScreen(ps.basePt);
        const vf = fadeInView(sx, sy, 36);
        const vis = ps.stateObj.vis * vf;
        ps.sx = sx;
        ps.sy = sy;
        ps.vis = vis;
        ps.callout.g.style.opacity = vis.toFixed(3);
        const pulse = ((Math.max(0, localT - ps.at) * 0.55) % 1);
        ps.callout.ring.setAttribute('r', (6 + pulse * 14).toFixed(1));
        ps.callout.ring.setAttribute('opacity', ((1 - pulse) * 0.45 * vis).toFixed(3));
        if (vis > 0.02) visiblePins.push(ps);
      }
      choosePinLayout(visiblePins, safeLabelBounds, [...routeForbidden, ...statBoxForCollision]);

      // Thước tỷ lệ cổ điển
      if (scaleBar && typeof projection.invert === 'function') {
        const cLL = projection.invert([camState.cx, camState.cy]);
        const rLL = projection.invert([camState.cx + camState.w * 0.1, camState.cy]);
        if (cLL && rLL && Number.isFinite(cLL[1]) && Number.isFinite(rLL[0])) {
          const dLon = Math.abs(rLL[0] - cLL[0]);
          const latRad = (Math.max(-80, Math.min(80, cLL[1])) * Math.PI) / 180;
          const distKm = dLon * 111.32 * Math.cos(latRad);
          if (distKm > 0.1) {
            const { km, px } = pickScaleKm(distKm / (W * 0.1), portrait ? 160 : 180);
            const sx = portrait ? framePad.right - px - 6 : W - 92 - px;
            const sy = portrait ? framePad.bottom - 26 : H - 56;
            scaleBar.update(sx, sy, km, px, A.fmtNum);
          }
        }
      }
    });

    // Lớp hạt giấy in 3–4% phủ toàn khung
    addPaperGrain(root, T.grainOpacity);

    // Tuỳ chọn vẽ khung vùng che YouTube Shorts để kiểm chứng trực quan
    if (portrait && p.debugSafeZone) renderShortsSafeOverlay(root, W, H);

    kit.seek(0);
    return { kit };
  },

  update(S, t, A, shot) {
    S.kit.seekShot(t, shot);
  },
};
