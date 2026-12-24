// terrain-tour (v3 – Real Satellite Imagery + GeoJSON Borders + Bare Editorial 45° Callouts + ACES/IBL)
// Bản đồ địa hình 3D (Three.js) với CameraSplineTour nối tiếp giữa các shot 3D trong cả tập.
// Tương thích ngược 100% với mọi wrapper cũ (`defineTerrain('wk-terrain-<vùng>', { grid, focus, ... })`).
//
// Nâng cấp Giai đoạn 2:
//   - Phủ ảnh vệ tinh thật (qua `shot.media.satellite` tạo bởi `documentary/tools/fetch-satellite.py`)
//     nhân với subtle hillshade từ DEM + đường biên giới/bờ biển sắc nét từ `world-atlas/countries-50m.json` (`topojson.mesh`)!
//   - Nâng cấp toàn bộ nhãn địa điểm/tiêu đề sang chuẩn `design-tokens.mjs`: chữ trần + leader line 45° (0 hộp thẻ).
//   - Hỗ trợ động 16:9 & 9:16 qua `drawStage(..., { width: A.W, height: A.H })` + ACESFilmic + RoomEnvironment IBL.
import * as THREE from 'three';
import { mesh } from 'topojson-client';
import countries50m from 'world-atlas/countries-50m.json';
import { addText, clamp, mix, revealWords, smooth } from './wk-kit.mjs';
import { drawStage, lighting } from './webgl-stage.mjs';
import {
  FONTS,
  createLeaderCallout,
  ensureEditorialFonts,
  resolveTheme,
  svgNode,
} from '../../../graphics/lib/design-tokens.mjs';
import { resolveIso } from '../../../graphics/geo-map.mjs';

const W = 24;
const H = 24;
const PITCH_MIN = 35;
const PITCH_MAX = 45;
const YAW_LIMIT = 0.62;
const inOut = (t) => { const p = clamp(t); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

// Giải mã biên giới/bờ biển 1 lần cho mọi bản đồ 3D
let cachedGeo = null;
function getGeoVectors() {
  if (cachedGeo) return cachedGeo;
  cachedGeo = {
    topo: countries50m,
    borders: mesh(countries50m, countries50m.objects.countries, (a, b) => a !== b),
    coast: mesh(countries50m, countries50m.objects.countries, (a, b) => a === b),
  };
  return cachedGeo;
}

// Vẽ MultiLineString GeoJSON trực tiếp lên canvas equirectangular (u = lon, v = lat) khớp 100% DEM & vệ tinh
function strokeGeoOnCanvas(ctx, geom, grid, n, style, width, dash = []) {
  if (!geom || !geom.coordinates) return;
  const lonSpan = grid.east - grid.west;
  const latSpan = grid.north - grid.south;
  ctx.save();
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  const rings = geom.type === 'MultiLineString' ? geom.coordinates : [geom.coordinates];
  ctx.beginPath();
  for (const line of rings) {
    let move = true;
    for (let i = 0; i < line.length; i++) {
      const [lon, lat] = line[i];
      // Bỏ qua điểm quá xa bbox để không vẽ đường rác
      if (lon < grid.west - 4 || lon > grid.east + 4 || lat < grid.south - 4 || lat > grid.north + 4) {
        move = true;
        continue;
      }
      const x = ((lon - grid.west) / lonSpan) * n;
      const y = (1 - (lat - grid.south) / latSpan) * n;
      if (move) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      move = false;
    }
  }
  ctx.stroke();
  ctx.restore();
}

export function defineTerrain(name, {
  grid,
  focus,
  events = [],
  exaggeration = 0.00036,
  depthScale = 0.0002,
  notes = {},
  focusIso = null,
  theme = null,
  borders = true,
}) {
  const bin = atob(grid.metersInt16LE);
  const elev = new Int16Array(grid.width * grid.height);
  for (let i = 0; i < elev.length; i++) elev[i] = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);

  const elevation = (u, v) => {
    const x = clamp(u) * (grid.width - 1);
    const y = clamp(v) * (grid.height - 1);
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const x1 = Math.min(x0 + 1, grid.width - 1);
    const y1 = Math.min(y0 + 1, grid.height - 1);
    const row = (r) => mix(elev[r * grid.width + x0], elev[r * grid.width + x1], x - x0);
    return mix(row(y0), row(y1), y - y0);
  };
  const edgeFade = (u, v) => smooth(Math.min(u, v, 1 - u, 1 - v) / 0.085);
  const heightAt = (x, z) => {
    const u = x / W + 0.5;
    const v = 0.5 - z / H;
    const m = elevation(u, v);
    return (m >= 0 ? m * exaggeration : m * depthScale) * edgeFade(u, v);
  };
  const world = ([lon, lat]) => {
    const x = ((lon - grid.west) / (grid.east - grid.west) - 0.5) * W;
    const z = (0.5 - (lat - grid.south) / (grid.north - grid.south)) * H;
    return new THREE.Vector3(x, heightAt(x, z), z);
  };

  /* ---------- Texture địa hình: ảnh vệ tinh thật × hillshade + biên giới GeoJSON (fallback tự nhiên nếu thiếu ảnh) ---------- */
  function buildTerrainTexture(satImg, T, focusCode, showBorders) {
    const n = satImg ? 2048 : 1024;
    const cv = document.createElement('canvas');
    cv.width = n;
    cv.height = n;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const horizonHex = T.isDark ? '#181A1B' : '#B8CBD4';
    const hCol = new THREE.Color(horizonHex);
    const hor = [Math.round(hCol.r * 255), Math.round(hCol.g * 255), Math.round(hCol.b * 255)];

    if (satImg) {
      ctx.drawImage(satImg, 0, 0, n, n);
      const im = ctx.getImageData(0, 0, n, n);
      const px = im.data;
      const step = 1 / n;
      for (let j = 0; j < n; j++) {
        // Canvas row j=0 là phía Bắc (v=1 trong DEM)
        const v = 1 - j / (n - 1);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1);
          const dx = elevation(u + step, v) - elevation(u - step, v);
          const dy = elevation(u, v + step) - elevation(u, v - step);
          // Subtle hillshade nâng chiều sâu thung lũng/đỉnh núi trên ảnh vệ tinh thật
          const shade = THREE.MathUtils.clamp(1.03 + (-dx * 0.24 + dy * 0.24) / 480, 0.78, 1.22);
          const fade = edgeFade(u, v);
          const k0 = (j * n + i) * 4;
          for (let c = 0; c < 3; c++) {
            const lit = Math.min(255, px[k0 + c] * shade);
            px[k0 + c] = Math.round(mix(hor[c], lit, fade));
          }
        }
      }
      ctx.putImageData(im, 0, 0);
    } else {
      // Fallback: bảng màu địa hình tự nhiên (giữ chất liệu in ấn thay vì nhựa xanh-xám)
      const im = ctx.createImageData(n, n);
      const px = im.data;
      const step = 1 / n;
      const ocean = [16, 36, 48], shelf = [34, 68, 82], shore = [78, 108, 92], rock = [132, 138, 128], ice = [224, 232, 238];
      for (let j = 0; j < n; j++) {
        const v = 1 - j / (n - 1);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1);
          const m = elevation(u, v);
          const dx = elevation(u + step, v) - elevation(u - step, v);
          const dy = elevation(u, v + step) - elevation(u, v - step);
          const shade = THREE.MathUtils.clamp(1.04 + (-dx * 0.28 + dy * 0.26) / 470, 0.72, 1.32);
          const land = m > 0;
          const blend = land ? clamp(m / 1150) : 1 - clamp(-m / 2200);
          const snow = land ? smooth((m - 1200) / 850) : 0;
          const coast = 0.22 * (1 - clamp(Math.abs(m) / 65));
          const a = land ? shore : ocean;
          const b = land ? rock : shelf;
          const fade = edgeFade(u, v);
          const k0 = (j * n + i) * 4;
          for (let c = 0; c < 3; c++) {
            const base = mix(mix(a[c], b[c], blend), ice[c], snow);
            px[k0 + c] = Math.min(255, Math.round(mix(hor[c], mix(base * shade, land ? 196 : 112, coast), fade)));
          }
          px[k0 + 3] = 255;
        }
      }
      ctx.putImageData(im, 0, 0);
    }

    // Phủ đường bờ biển & biên giới quốc gia chính xác từ world-atlas (topojson.mesh)
    if (showBorders) {
      const geo = getGeoVectors();
      strokeGeoOnCanvas(ctx, geo.coast, grid, n, satImg ? 'rgba(245, 240, 232, 0.34)' : 'rgba(245, 240, 232, 0.28)', n / 900);
      strokeGeoOnCanvas(ctx, geo.borders, grid, n, satImg ? 'rgba(255, 248, 236, 0.72)' : 'rgba(255, 248, 236, 0.45)', n / 620, [n / 140, n / 210]);
      if (focusCode) {
        const numId = resolveIso(focusCode);
        if (numId) {
          const focusMesh = mesh(geo.topo, geo.topo.objects.countries, (a, b) => {
            const ia = a ? String(a.id).padStart(3, '0') : '';
            const ib = b ? String(b.id).padStart(3, '0') : '';
            return ia === numId || ib === numId;
          });
          strokeGeoOnCanvas(ctx, focusMesh, grid, n, T.focus, n / 440);
        }
      }
    }

    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return { tex, horizonHex };
  }

  /* ---------- Cảnh 3D (cache theo khoá có/không có ảnh vệ tinh + focusIso) ---------- */
  const models = new Map();
  function getModel(A, satImg, T, focusCode, showBorders, hasClouds) {
    const key = `${satImg ? satImg.src : 'proc'}|${T.id}|${focusCode || ''}|${showBorders ? 1 : 0}|${hasClouds ? 1 : 0}`;
    if (models.has(key)) return models.get(key);

    const accent = new THREE.Color(T.focus);
    const { tex, horizonHex } = buildTerrainTexture(satImg, T, focusCode, showBorders);
    const bg = new THREE.Color(horizonHex);
    const scene = new THREE.Scene();
    scene.background = bg;
    // Sương khí quyển mỏng tự nhiên thay thế DOF 7-tap cũ
    scene.fog = new THREE.FogExp2(bg, satImg ? 0.017 : 0.024);

    const keyLight = lighting(scene, 14, [-9, 10, -7], satImg ? 2.6 : 3.0);
    keyLight.shadow.autoUpdate = false;
    keyLight.shadow.needsUpdate = true;

    const geo = new THREE.PlaneGeometry(W, H, 480, 420);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: satImg ? 0.88 : 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(geo, terrainMat);
    terrainMesh.castShadow = true;
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    const sea = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.92 });
    for (const [x, z, w, d] of [[0, -42, 120, 60], [0, 42, 120, 60], [-36, 0, 48, H], [36, 0, 48, H]]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sea);
      p.rotation.x = -Math.PI / 2;
      p.position.set(x, -0.004, z);
      scene.add(p);
    }

    // Lớp mây/khí quyển mỏng tuỳ chọn
    let cloudMesh = null;
    if (hasClouds) {
      const cc = document.createElement('canvas');
      cc.width = 512;
      cc.height = 512;
      const cg = cc.getContext('2d');
      const rng = A.rng(2026);
      for (let k = 0; k < 28; k++) {
        const cx = rng() * 512;
        const cy = rng() * 512;
        const r = 34 + rng() * 88;
        const gr = cg.createRadialGradient(cx, cy, 2, cx, cy, r);
        gr.addColorStop(0, 'rgba(255,255,255,0.22)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        cg.fillStyle = gr;
        cg.beginPath();
        cg.arc(cx, cy, r, 0, Math.PI * 2);
        cg.fill();
      }
      const cTex = new THREE.CanvasTexture(cc);
      cTex.wrapS = cTex.wrapT = THREE.RepeatWrapping;
      cloudMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(W * 1.4, H * 1.4),
        new THREE.MeshBasicMaterial({ map: cTex, transparent: true, opacity: 0.36, depthWrite: false }),
      );
      cloudMesh.rotation.x = -Math.PI / 2;
      cloudMesh.position.y = 2.6;
      scene.add(cloudMesh);
    }

    const markers = new THREE.Group();
    scene.add(markers);
    const quakes = new THREE.Group();
    const sph = new THREE.SphereGeometry(1, 10, 7);
    const glow = new THREE.MeshBasicMaterial({ color: accent.clone().lerp(new THREE.Color(0xffffff), 0.4) });
    for (const e of events) {
      const d = new THREE.Mesh(sph, glow);
      d.scale.setScalar(0.03 + 0.023 * ((e.mag ?? 3) - 3));
      d.position.copy(world([e.lon, e.lat]));
      d.position.y += 0.078;
      quakes.add(d);
    }

    const m = {
      scene,
      markers,
      quakes,
      cloudMesh,
      accent,
      camera: new THREE.PerspectiveCamera(39, (A.W || 1920) / (A.H || 1080), 0.055, 85),
      routes: new Map(),
      pins: new Map(),
    };
    models.set(key, m);
    return m;
  }

  function route(m, a, b) {
    const key = `${a.x},${a.z}:${b.x},${b.z}`;
    if (m.routes.has(key)) return m.routes.get(key);
    const p0 = a.clone();
    const p1 = b.clone();
    p0.y += 0.11;
    p1.y += 0.11;
    const mid = p0.clone().lerp(p1, 0.53);
    mid.y += Math.max(0.75, p0.distanceTo(p1) * 0.24);
    const path = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const group = new THREE.Group();
    const tubes = [
      new THREE.Mesh(
        new THREE.TubeGeometry(path, 72, 0.022, 6, false),
        new THREE.MeshBasicMaterial({ color: m.accent.clone().lerp(new THREE.Color(0xffffff), 0.25) }),
      ),
      new THREE.Mesh(
        new THREE.TubeGeometry(path, 72, 0.052, 6, false),
        new THREE.MeshBasicMaterial({ color: m.accent, transparent: true, opacity: 0.28, depthWrite: false }),
      ),
    ];
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff5e8 }));
    group.add(...tubes, head);
    const r = { group, tubes, head, path };
    m.routes.set(key, r);
    return r;
  }

  function pin(m, id) {
    if (m.pins.has(id)) return m.pins.get(id);
    const group = new THREE.Group();
    const body = new THREE.Group();
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.01, 0.34, 18),
      new THREE.MeshStandardMaterial({ color: m.accent, emissive: m.accent, emissiveIntensity: 0.45, roughness: 0.42 }),
    );
    cone.position.y = 0.24;
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff5e8 }));
    top.position.y = 0.42;
    body.add(cone, top);
    group.add(body);
    const rings = [0, 1].map(() => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(72 * 3), 3));
      const ring = new THREE.LineLoop(
        g,
        new THREE.LineBasicMaterial({ color: m.accent, transparent: true, depthWrite: false }),
      );
      ring.frustumCulled = false;
      group.add(ring);
      return ring;
    });
    const p = { group, body, rings };
    m.pins.set(id, p);
    return p;
  }

  function updatePin(p, at, u, arrive) {
    p.group.position.copy(at);
    p.body.position.y = mix(0.62, 0, smooth((u - arrive) / 0.45));
    p.body.visible = u >= arrive;
    p.rings.forEach((ring, i) => {
      const lead = u - arrive - i * 0.4;
      const q = lead < 0 ? 0 : (lead / 1.55) % 1;
      const r = 0.075 + q * 0.58;
      const pos = ring.geometry.getAttribute('position');
      ring.visible = lead >= 0;
      for (let j = 0; j < pos.count; j++) {
        const a = (j / pos.count) * Math.PI * 2;
        const x = r * Math.cos(a);
        const z = r * Math.sin(a);
        pos.setXYZ(j, x, heightAt(at.x + x, at.z + z) - at.y + 0.032, z);
      }
      pos.needsUpdate = true;
      ring.material.opacity = 0.72 * (1 - q);
    });
  }

  /* ---------- CameraSplineTour ---------- */
  let tour = null;
  const ground = (v) => { const c = v.clone(); c.y *= 0.57; return c; };
  const frac = (x) => x - Math.floor(x);
  function buildTour(A) {
    if (tour) return tour;
    tour = new Map();
    const list = A.shots.filter((s) => s.graphic === name);
    const home = ground(world(focus));
    let prev = null;
    let prevLL = null;
    list.forEach((s, i) => {
      const p = s.params || {};
      const dur = s.end - s.start;
      const ll = p.wide || !p.to ? null : p.to;
      const c = ll ? ground(world(ll)) : home.clone();
      if (p.title) c.x += 0.65;
      const dist = p.dist ?? (p.wide || !p.to ? 21 : p.seismic ? 5.2 : 9.4);
      const pitch = THREE.MathUtils.degToRad(p.pitch ?? PITCH_MIN + (PITCH_MAX - PITCH_MIN) * frac(i * 0.618034 + 0.27));
      let yaw;
      if (p.bearing != null) yaw = p.bearing;
      else if (prev) {
        const d = c.clone().sub(prev.end.c);
        const len = Math.hypot(d.x, d.z);
        const behind = len > 0.3 ? Math.atan2(-d.x, -d.z) : prev.end.yaw;
        const want = THREE.MathUtils.clamp(
          Math.abs(behind) > Math.PI / 2 ? -Math.sign(behind) * (Math.PI - Math.abs(behind)) * 0.5 : behind,
          -YAW_LIMIT,
          YAW_LIMIT,
        );
        yaw = mix(prev.end.yaw, want, 0.65);
      } else yaw = -0.18;
      const target = { c, dist, pitch, yaw };
      const start = prev ? prev.end : {
        c: home.clone(),
        dist: Math.max(dist * 1.18, 22),
        pitch: THREE.MathUtils.degToRad(PITCH_MAX),
        yaw: yaw - 0.12,
      };
      const len = Math.hypot(c.x - start.c.x, c.z - start.c.z);
      const delay = Math.min(0.3, dur * 0.05);
      const travel = len < 0.05 && Math.abs(dist - start.dist) < 0.5 ? 0 : Math.min(4.8, Math.max(1.6, dur * 0.62));
      const holdS = Math.max(0, dur - delay - travel);
      const dir = i % 2 ? 1 : -1;
      const end = {
        c,
        dist: dist * (1 - Math.min(0.08, holdS * 0.012)),
        pitch: Math.max(THREE.MathUtils.degToRad(PITCH_MIN), pitch - THREE.MathUtils.degToRad(1.5)),
        yaw: yaw + dir * Math.min(0.12, holdS * 0.022),
      };
      const mid = start.c.clone().lerp(c, 0.5);
      const side = new THREE.Vector3(-(c.z - start.c.z), 0, c.x - start.c.x).multiplyScalar(0.12 * dir);
      const curve = len > 0.05 ? new THREE.CatmullRomCurve3([start.c.clone(), mid.add(side), c.clone()], false, 'centripetal') : null;
      const hop = Math.min(9, len * 0.55);
      const fromLL = p.from || prevLL;
      tour.set(s.id, { start, target, end, delay, travel, hop, curve, fromLL, toLL: ll, dur });
      prev = { end };
      if (ll) prevLL = ll;
    });
    return tour;
  }

  function poseAt(T, u) {
    const { start: S, target: G, end: E, delay, travel, hop, curve } = T;
    if (travel > 0 && u < delay + travel) {
      const e = inOut((u - delay) / travel);
      const arc = Math.sin(Math.PI * e);
      return {
        c: curve ? curve.getPoint(e) : S.c.clone().lerp(G.c, e),
        dist: mix(S.dist, G.dist, e) + hop * arc,
        pitch: Math.min(THREE.MathUtils.degToRad(PITCH_MAX), mix(S.pitch, G.pitch, e) + THREE.MathUtils.degToRad(4) * arc),
        yaw: mix(S.yaw, G.yaw, e),
        e,
      };
    }
    const q = smooth((u - delay - travel) / Math.max(0.01, T.dur - delay - travel));
    return { c: G.c, dist: mix(G.dist, E.dist, q), pitch: mix(G.pitch, E.pitch, q), yaw: mix(G.yaw, E.yaw, q), e: 1 };
  }

  window.DOC_GFX[name] = {
    build(root, p, A, shot) {
      ensureEditorialFonts();
      root.dataset.wkScene = 'terrain';
      const sw = A.W || 1920;
      const sh = A.H || 1080;
      const satImg = A.media(shot, 'satellite');
      const T = resolveTheme(p.theme || theme || (satImg ? 'archival-dark' : 'archival-dark'), A.P?.channelId || '');
      const lightInk = '#F6F1E7';
      const mutedInk = 'rgba(246, 241, 231, 0.78)';

      // Nhãn kicker trần biên tập (0 hộp)
      addText(
        root,
        p.kicker || 'WELTKOMPASS / GELÄNDEATLAS',
        sw > sh ? 96 : 64,
        sw > sh ? 74 : 206,
        `font:700 18px ${FONTS.mono};letter-spacing:.18em;color:${lightInk};opacity:.88;text-shadow:0 2px 12px rgba(0,0,0,.65)`,
      );

      // SVG overlay cho leader line 45° + chữ trần (không dùng hộp tối bo góc / border-left)
      const ovSvg = svgNode('svg', { viewBox: `0 0 ${sw} ${sh}`, 'aria-hidden': 'true' }, root);
      ovSvg.style.cssText = `position:absolute;inset:0;width:${sw}px;height:${sh}px;pointer-events:none;overflow:visible;`;

      const calloutTheme = {
        ...T,
        isDark: true,
        ink: lightInk,
        muted: mutedInk,
        hairline: 'rgba(246, 241, 231, 0.45)',
        ocean: 'rgba(14, 16, 18, 0.85)',
        haloLand: 'rgba(14, 16, 18, 0.85)',
      };

      const placeCallout = p.name
        ? createLeaderCallout(ovSvg, {
            name: p.name,
            sub: p.elevLabel || p.sub || '',
            theme: calloutTheme,
            color: T.focus,
            fontSize: sw > sh ? 28 : 26,
            subSize: 16,
            primary: true,
            haloColor: 'rgba(14, 16, 18, 0.85)',
          })
        : null;
      if (placeCallout) placeCallout.g.style.opacity = '0';

      // Hỗ trợ nhiều nhãn phụ (params.landmarks: [{ coords:[lon,lat], name, sub?, dir? }])
      const landmarks = (p.landmarks || []).map((lm) => {
        const co = createLeaderCallout(ovSvg, {
          name: lm.name,
          sub: lm.sub || '',
          theme: calloutTheme,
          color: lm.color || lightInk,
          fontSize: 21,
          subSize: 14,
          primary: false,
          haloColor: 'rgba(14, 16, 18, 0.85)',
        });
        co.g.style.opacity = '0';
        return { lm, co, pt: world(lm.coords) };
      });

      const creditText = p.note
        || (p.seismic ? (notes.seismic || 'USGS · M ≥ 3 · keine Gefahrenkarte')
          : (satImg ? (notes.satellite || 'Sentinel-2 Cloudless (EOX) · ETOPO 2022 / NOAA · Natural Earth')
            : (notes.dem || 'ETOPO 2022 / NOAA · Höhen überhöht')));
      addText(
        root,
        creditText,
        sw > sh ? sw - 820 : 64,
        sw > sh ? sh - 56 : sh - 380,
        `width:724px;text-align:${sw > sh ? 'right' : 'left'};font:500 15px ${FONTS.mono};color:${mutedInk};text-shadow:0 1px 6px rgba(0,0,0,.78)`,
      );

      const headline = p.title
        ? revealWords(
            root,
            p.title,
            sw > sh ? 96 : 64,
            sw > sh ? 650 : 244,
            `font:700 ${sw > sh ? 98 : 74}px/.96 ${FONTS.display};letter-spacing:-.01em;text-transform:uppercase;color:${lightInk};text-shadow:0 10px 40px rgba(0,0,0,.68)`,
          )
        : null;
      const sub = p.subtitle
        ? addText(
            root,
            p.subtitle,
            sw > sh ? 98 : 64,
            sw > sh ? 772 : 340,
            `font:500 28px ${FONTS.sans};color:${lightInk};text-shadow:0 2px 14px rgba(0,0,0,.7)`,
          )
        : null;

      return {
        root,
        p,
        T,
        satImg,
        sw,
        sh,
        placeCallout,
        landmarks,
        headline,
        sub,
        tourItem: buildTour(A).get(shot.id),
      };
    },

    update(state, t, A, shot) {
      const { p, T, satImg, sw, sh } = state;
      const m = getModel(A, satImg, T, p.focusIso ?? focusIso, p.borders ?? borders, Boolean(p.clouds));
      const tourItem = state.tourItem;
      const u = THREE.MathUtils.clamp(t - shot.start, 0, shot.end - shot.start);
      const pose = poseAt(tourItem, u);
      const flat = Math.cos(pose.pitch) * pose.dist;
      m.camera.position.set(
        pose.c.x + Math.sin(pose.yaw) * flat,
        pose.c.y + Math.sin(pose.pitch) * pose.dist,
        pose.c.z + Math.cos(pose.yaw) * flat,
      );
      m.camera.lookAt(pose.c);
      m.camera.updateMatrixWorld();

      if (m.cloudMesh) {
        m.cloudMesh.material.map.offset.set(u * 0.008, u * 0.004);
      }

      m.markers.clear();
      if (p.seismic) {
        const f = smooth(u / Math.max(1, tourItem.dur * 0.7));
        m.quakes.children.forEach((d, i) => { d.visible = i / m.quakes.children.length <= f; });
        m.markers.add(m.quakes);
      }

      if (tourItem.toLL) {
        const to = world(tourItem.toLL);
        const arrive = tourItem.delay + (tourItem.travel || 0.4);
        if (tourItem.fromLL) {
          const from = world(tourItem.fromLL);
          if (from.distanceTo(to) > 0.23) {
            const r = route(m, from, to);
            const q = Math.max(0, Math.min(1, 0.04 + 0.96 * pose.e));
            r.tubes.forEach((tube) => tube.geometry.setDrawRange(0, Math.floor(72 * q) * 6 * 6));
            r.head.position.copy(r.path.getPoint(q));
            m.markers.add(r.group);
          }
        }
        const pn = pin(m, shot.id);
        updatePin(pn, to, u, arrive);
        m.markers.add(pn.group);

        if (state.placeCallout) {
          const sp = to.clone().add(new THREE.Vector3(0, 0.44, 0)).project(m.camera);
          const sx = (sp.x * 0.5 + 0.5) * sw;
          const sy = (0.5 - sp.y * 0.5) * sh;
          const op = smooth((u - arrive * 0.7) / 0.55);
          state.placeCallout.g.style.opacity = op.toFixed(3);
          state.placeCallout.layout(sx, sy, p.labelDir || (sx > sw * 0.62 ? 'tl' : 'tr'), 34, 22);
        }
      }

      for (const item of state.landmarks) {
        const sp = item.pt.clone().add(new THREE.Vector3(0, 0.14, 0)).project(m.camera);
        const sx = (sp.x * 0.5 + 0.5) * sw;
        const sy = (0.5 - sp.y * 0.5) * sh;
        const inFrame = sp.z < 1 && sx > 140 && sx < sw - 140 && sy > 100 && sy < sh - 120;
        const op = inFrame ? smooth((u - 0.6) / 0.55) : 0;
        item.co.g.style.opacity = op.toFixed(3);
        if (op > 0.01) {
          let dir = item.lm.dir || (sx > sw * 0.6 ? 'tl' : 'tr');
          if (sx < 320 && dir.includes('l')) dir = dir.replace('l', 'r');
          if (sx > sw - 320 && dir.includes('r')) dir = dir.replace('r', 'l');
          item.co.layout(sx, sy, dir, 26, 16);
        }
      }

      state.headline?.(u);
      if (state.sub) state.sub.style.opacity = smooth((u - 0.85) / 0.55);

      drawStage(state.root, m.scene, m.camera, pose.dist, {
        width: sw,
        height: sh,
        exposure: satImg ? 1.08 : 1.04,
        envIntensity: satImg ? 0.36 : 0.44,
        vignette: 0.22,
      });
    },
  };
}
