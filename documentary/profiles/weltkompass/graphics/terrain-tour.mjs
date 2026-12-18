// terrain-tour – bản đồ địa hình 3D (Three.js) với CameraSplineTour: camera đi NỐI TIẾP giữa các địa điểm trong cả tập.
// Không đăng ký module trực tiếp: mỗi tập/vùng tạo một wrapper nhỏ trong <tập>/graphics/ để nạp lưới độ cao (DEM) của vùng đó:
//   import grid from '<…>/source/<…>/<vùng>-etopo60.json';
//   import { defineTerrain } from '<…>/documentary/profiles/weltkompass/graphics/terrain-tour.mjs';
//   defineTerrain('wk-terrain-<vùng>', { grid, focus:[lon,lat], events:[{lon,lat,mag}] (tuỳ chọn) });
//
// params mỗi shot: { to:[lon,lat] (điểm đến), name:"Þingvellir", from:[lon,lat] (tuỳ chọn – gốc đường bay; mặc định = điểm trước),
//   wide:true (khung toàn vùng), seismic:true (hiện events), title/subtitle/kicker (tiêu đề lớn), dist, pitch (độ), bearing (rad) }
//
// Tour: shot thứ i bắt đầu ĐÚNG tư thế camera mà shot 3D thứ i-1 kết thúc (dù giữa hai shot có cảnh khác).
// Di chuyển: tâm nhìn đi theo spline Catmull-Rom (cong nhẹ), lùi xa theo tỉ lệ quãng đường (không về toàn cảnh),
// góc nghiêng biến thiên 35–45°, hướng nhìn đổi dần theo hướng bay (giới hạn để bản đồ không xoay ngược).
// Mọi thứ tính trước từ A.shots → hàm thuần của thời gian (seek tiến/lùi được, render xác định).
import * as THREE from 'three';
import { addText, clamp, mix, revealWords, smooth } from './wk-kit.mjs';
import { drawStage, lighting } from './webgl-stage.mjs';

const W = 24, H = 24;
const PITCH_MIN = 35, PITCH_MAX = 45, YAW_LIMIT = 0.62;
const inOut = (t) => { const p = clamp(t); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

export function defineTerrain(name, { grid, focus, events = [], exaggeration = 0.00036, depthScale = 0.0002, notes = {} }) {
  const bin = atob(grid.metersInt16LE), elev = new Int16Array(grid.width * grid.height);
  for (let i = 0; i < elev.length; i++) elev[i] = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
  const elevation = (u, v) => {
    const x = clamp(u) * (grid.width - 1), y = clamp(v) * (grid.height - 1);
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(x0 + 1, grid.width - 1), y1 = Math.min(y0 + 1, grid.height - 1);
    const row = (r) => mix(elev[r * grid.width + x0], elev[r * grid.width + x1], x - x0);
    return mix(row(y0), row(y1), y - y0);
  };
  const edgeFade = (u, v) => smooth(Math.min(u, v, 1 - u, 1 - v) / 0.09);
  const heightAt = (x, z) => { const u = x / W + 0.5, v = 0.5 - z / H, m = elevation(u, v); return (m >= 0 ? m * exaggeration : m * depthScale) * edgeFade(u, v); };
  const world = ([lon, lat]) => {
    const x = ((lon - grid.west) / (grid.east - grid.west) - 0.5) * W, z = (0.5 - (lat - grid.south) / (grid.north - grid.south)) * H;
    return new THREE.Vector3(x, heightAt(x, z), z);
  };

  /* ---------- cảnh 3D (dựng một lần) ---------- */
  let model = null;
  function texture() {
    const n = 1024, px = new Uint8Array(n * n * 4), step = 1 / n;
    const ocean = [6, 19, 32], shelf = [19, 57, 72], shore = [50, 95, 92], rock = [117, 142, 136], ice = [196, 216, 228], horizon = [10, 25, 41];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = i / (n - 1), v = j / (n - 1), m = elevation(u, v);
      const dx = elevation(u + step, v) - elevation(u - step, v), dy = elevation(u, v + step) - elevation(u, v - step);
      const shade = THREE.MathUtils.clamp(1.05 + (dx * 0.32 + dy * 0.27) / 491, 0.67, 1.35);
      const step0 = m < 0 ? 250 : 175, tr = Math.abs(m / step0 - Math.round(m / step0)), contour = 1 - 0.1 * (1 - smooth(tr / 0.11));
      const land = m > 0, blend = land ? clamp(m / 1050) : 1 - clamp(-m / 2200), snow = land ? smooth((m - 800) / 670) : 0, coast = 0.27 * (1 - clamp(Math.abs(m) / 70));
      const a = land ? shore : ocean, b = land ? rock : shelf, k0 = (j * n + i) * 4;
      for (let k = 0; k < 3; k++) {
        const base = mix(mix(a[k], b[k], blend), ice[k], snow);
        px[k0 + k] = Math.min(255, mix(horizon[k], mix(base * shade * contour, land ? 184 : 106, coast), edgeFade(u, v)));
      }
      px[k0 + 3] = 255;
    }
    const tex = new THREE.DataTexture(px, n, n, THREE.RGBAFormat);
    Object.assign(tex, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
    return tex;
  }
  function getModel(A) {
    if (model) return model;
    const accent = new THREE.Color(A.pal.accent), bg = new THREE.Color(A.pal.bg).multiplyScalar(0.62);
    const scene = new THREE.Scene();
    scene.background = bg; scene.fog = new THREE.FogExp2(bg, 0.03);
    const key = lighting(scene, 14, [-8, 9, -6], 3.4);
    key.shadow.autoUpdate = false; key.shadow.needsUpdate = true;
    const geo = new THREE.PlaneGeometry(W, H, 480, 420); geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texture(), roughness: 0.92 }));
    mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    const sea = new THREE.MeshStandardMaterial({ color: bg, roughness: 0.92 });
    for (const [x, z, w, d] of [[0, -42, 120, 60], [0, 42, 120, 60], [-36, 0, 48, H], [36, 0, 48, H]]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), sea); p.rotation.x = -Math.PI / 2; p.position.set(x, -0.003, z); scene.add(p);
    }
    const markers = new THREE.Group(); scene.add(markers);
    const quakes = new THREE.Group(), sph = new THREE.SphereGeometry(1, 10, 7), glow = new THREE.MeshBasicMaterial({ color: accent.clone().lerp(new THREE.Color(0xffffff), 0.45) });
    for (const e of events) { const d = new THREE.Mesh(sph, glow); d.scale.setScalar(0.03 + 0.023 * ((e.mag ?? 3) - 3)); d.position.copy(world([e.lon, e.lat])); d.position.y += 0.078; quakes.add(d); }
    model = { scene, markers, quakes, accent, camera: new THREE.PerspectiveCamera(39, 16 / 9, 0.055, 85), routes: new Map(), pins: new Map() };
    return model;
  }
  function route(m, a, b) {
    const key = `${a.x},${a.z}:${b.x},${b.z}`;
    if (m.routes.has(key)) return m.routes.get(key);
    const p0 = a.clone(), p1 = b.clone(); p0.y += 0.11; p1.y += 0.11;
    const mid = p0.clone().lerp(p1, 0.53); mid.y += Math.max(0.83, p0.distanceTo(p1) * 0.25);
    const path = new THREE.QuadraticBezierCurve3(p0, mid, p1), group = new THREE.Group();
    const tubes = [
      new THREE.Mesh(new THREE.TubeGeometry(path, 72, 0.023, 6, false), new THREE.MeshBasicMaterial({ color: m.accent.clone().lerp(new THREE.Color(0xffffff), 0.35) })),
      new THREE.Mesh(new THREE.TubeGeometry(path, 72, 0.057, 6, false), new THREE.MeshBasicMaterial({ color: m.accent, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending })),
    ];
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff0e0 }));
    group.add(...tubes, head);
    const r = { group, tubes, head, path }; m.routes.set(key, r); return r;
  }
  function pin(m, id) {
    if (m.pins.has(id)) return m.pins.get(id);
    const group = new THREE.Group(), body = new THREE.Group();
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.01, 0.36, 18), new THREE.MeshStandardMaterial({ color: m.accent, emissive: m.accent, emissiveIntensity: 0.72, roughness: 0.52 }));
    cone.position.y = 0.27;
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.108, 18, 12), new THREE.MeshBasicMaterial({ color: 0xfff0e0 })); top.position.y = 0.45;
    body.add(cone, top); group.add(body);
    const rings = [0, 1].map(() => {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(72 * 3), 3));
      const ring = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: m.accent, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      ring.frustumCulled = false; group.add(ring); return ring;
    });
    const p = { group, body, rings }; m.pins.set(id, p); return p;
  }
  function updatePin(p, at, u, arrive) {
    p.group.position.copy(at);
    p.body.position.y = mix(0.68, 0, smooth((u - arrive) / 0.45)); p.body.visible = u >= arrive;
    p.rings.forEach((ring, i) => {
      const lead = u - arrive - i * 0.4, q = lead < 0 ? 0 : (lead / 1.55) % 1, r = 0.075 + q * 0.62, pos = ring.geometry.getAttribute('position');
      ring.visible = lead >= 0;
      for (let j = 0; j < pos.count; j++) { const a = (j / pos.count) * Math.PI * 2, x = r * Math.cos(a), z = r * Math.sin(a); pos.setXYZ(j, x, heightAt(at.x + x, at.z + z) - at.y + 0.032, z); }
      pos.needsUpdate = true; ring.material.opacity = 0.8 * (1 - q);
    });
  }

  /* ---------- CameraSplineTour: tư thế camera cho mọi shot của module, tính một lần ---------- */
  let tour = null;
  const ground = (v) => { const c = v.clone(); c.y *= 0.57; return c; };
  const frac = (x) => x - Math.floor(x);
  function buildTour(A) {
    if (tour) return tour;
    tour = new Map();
    const list = A.shots.filter((s) => s.graphic === name);
    const home = ground(world(focus));
    let prev = null, prevLL = null;
    list.forEach((s, i) => {
      const p = s.params || {}, dur = s.end - s.start;
      const ll = p.wide || !p.to ? null : p.to;
      const c = ll ? ground(world(ll)) : home.clone();
      if (p.title) c.x += 0.65;
      const dist = p.dist ?? (p.wide || !p.to ? 21 : p.seismic ? 5.2 : 9.4);
      const pitch = THREE.MathUtils.degToRad(p.pitch ?? PITCH_MIN + (PITCH_MAX - PITCH_MIN) * frac(i * 0.618034 + 0.27));
      let yaw;
      if (p.bearing != null) yaw = p.bearing;
      else if (prev) {
        const d = c.clone().sub(prev.end.c), len = Math.hypot(d.x, d.z);
        const behind = len > 0.3 ? Math.atan2(-d.x, -d.z) : prev.end.yaw;   // camera đứng sau hướng bay
        const want = THREE.MathUtils.clamp(Math.abs(behind) > Math.PI / 2 ? -Math.sign(behind) * (Math.PI - Math.abs(behind)) * 0.5 : behind, -YAW_LIMIT, YAW_LIMIT);
        yaw = mix(prev.end.yaw, want, 0.65);
      } else yaw = -0.18;
      const target = { c, dist, pitch, yaw };
      const start = prev ? prev.end : { c: home.clone(), dist: Math.max(dist * 1.18, 22), pitch: THREE.MathUtils.degToRad(PITCH_MAX), yaw: yaw - 0.12 };
      const len = Math.hypot(c.x - start.c.x, c.z - start.c.z);
      const delay = Math.min(0.3, dur * 0.05), travel = len < 0.05 && Math.abs(dist - start.dist) < 0.5 ? 0 : Math.min(4.8, Math.max(1.6, dur * 0.62));
      const holdS = Math.max(0, dur - delay - travel), dir = i % 2 ? 1 : -1;
      const end = { c, dist: dist * (1 - Math.min(0.08, holdS * 0.012)), pitch: Math.max(THREE.MathUtils.degToRad(PITCH_MIN), pitch - THREE.MathUtils.degToRad(1.5)), yaw: yaw + dir * Math.min(0.12, holdS * 0.022) };
      // đường tâm nhìn: Catmull-Rom qua điểm giữa lệch ngang nhẹ (đường bay cong, không thẳng tắp)
      const mid = start.c.clone().lerp(c, 0.5), side = new THREE.Vector3(-(c.z - start.c.z), 0, c.x - start.c.x).multiplyScalar(0.12 * dir);
      const curve = len > 0.05 ? new THREE.CatmullRomCurve3([start.c.clone(), mid.add(side), c.clone()], false, 'centripetal') : null;
      const hop = Math.min(9, len * 0.55);
      const fromLL = p.from || prevLL;
      tour.set(s.id, { start, target, end, delay, travel, hop, curve, fromLL, toLL: ll, dur });
      prev = { end }; if (ll) prevLL = ll;
    });
    return tour;
  }
  function poseAt(T, u) {
    const { start: S, target: G, end: E, delay, travel, hop, curve } = T;
    if (travel > 0 && u < delay + travel) {
      const e = inOut((u - delay) / travel), arc = Math.sin(Math.PI * e);
      return {
        c: curve ? curve.getPoint(e) : S.c.clone().lerp(G.c, e),
        dist: mix(S.dist, G.dist, e) + hop * arc,
        pitch: Math.min(THREE.MathUtils.degToRad(PITCH_MAX), mix(S.pitch, G.pitch, e) + THREE.MathUtils.degToRad(4) * arc),
        yaw: mix(S.yaw, G.yaw, e), e,
      };
    }
    const q = smooth((u - delay - travel) / Math.max(0.01, T.dur - delay - travel));
    return { c: G.c, dist: mix(G.dist, E.dist, q), pitch: mix(G.pitch, E.pitch, q), yaw: mix(G.yaw, E.yaw, q), e: 1 };
  }

  window.DOC_GFX[name] = {
    build(root, p, A, shot) {
      root.dataset.wkScene = 'terrain';
      const pal = A.pal;
      addText(root, p.kicker || 'WELTKOMPASS / GELÄNDEATLAS', 150, 104, `font:650 21px var(--family);letter-spacing:.19em;color:${pal.ink};opacity:.82;text-shadow:0 2px 10px rgba(0,0,0,.5)`);
      const place = addText(root, p.name || '', 0, 0, `padding:6px 12px;font:650 28px var(--family);color:${pal.ink};border-left:3px solid ${pal.accent};background:rgba(9,23,36,.82);white-space:nowrap;opacity:0`);
      addText(root, p.seismic ? (notes.seismic || 'USGS · M ≥ 3 · keine Gefahrenkarte') : (notes.dem || 'ETOPO 2022 / NOAA · Höhen überhöht'), 1070, 980, `width:700px;text-align:right;font:500 20px var(--family);color:${pal.muted};text-shadow:0 1px 5px #071422`);
      const headline = p.title ? revealWords(root, p.title, 150, 640, `font:700 124px/.95 var(--family);letter-spacing:-.05em;color:${pal.ink};text-shadow:0 14px 55px rgba(5,12,20,.8)`) : null;
      const sub = p.subtitle ? addText(root, p.subtitle, 154, 790, `font:450 37px var(--family);color:${pal.ink}`) : null;
      return { root, p, place, headline, sub, T: buildTour(A).get(shot.id) };
    },
    update(state, t, A, shot) {
      const m = getModel(A), T = state.T, p = state.p;
      const u = THREE.MathUtils.clamp(t - shot.start, 0, shot.end - shot.start);
      const pose = poseAt(T, u), flat = Math.cos(pose.pitch) * pose.dist;
      m.camera.position.set(pose.c.x + Math.sin(pose.yaw) * flat, pose.c.y + Math.sin(pose.pitch) * pose.dist, pose.c.z + Math.cos(pose.yaw) * flat);
      m.camera.lookAt(pose.c); m.camera.updateMatrixWorld();
      m.markers.clear();
      if (p.seismic) { const f = smooth(u / Math.max(1, T.dur * 0.7)); m.quakes.children.forEach((d, i) => { d.visible = i / m.quakes.children.length <= f; }); m.markers.add(m.quakes); }
      if (T.toLL) {
        const to = world(T.toLL), arrive = T.delay + (T.travel || 0.4);
        if (T.fromLL) {
          const from = world(T.fromLL);
          if (from.distanceTo(to) > 0.23) {
            const r = route(m, from, to), q = Math.max(0, Math.min(1, 0.04 + 0.96 * pose.e));
            r.tubes.forEach((tube) => tube.geometry.setDrawRange(0, Math.floor(72 * q) * 6 * 6));
            r.head.position.copy(r.path.getPoint(q)); m.markers.add(r.group);
          }
        }
        const pn = pin(m, shot.id); updatePin(pn, to, u, arrive); m.markers.add(pn.group);
        const sp = to.clone().add(new THREE.Vector3(0, 0.46, 0)).project(m.camera);
        state.place.style.opacity = smooth((u - arrive) / 0.6);
        state.place.style.left = Math.min(1560, Math.max(90, 960 + sp.x * 960 + 20)) + 'px';
        state.place.style.top = Math.min(900, Math.max(160, 540 - sp.y * 540 - 14)) + 'px';
      }
      state.headline?.(u);
      if (state.sub) state.sub.style.opacity = smooth((u - 1) / 0.6);
      drawStage(state.root, m.scene, m.camera, pose.dist, 0.86);
    },
  };
}
