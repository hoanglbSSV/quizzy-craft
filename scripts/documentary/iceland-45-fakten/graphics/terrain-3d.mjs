import * as THREE from 'three';
import grid from '../../../../source/documentary/iceland-45-fakten/iceland-etopo60.json';
import earthquakeCatalog from '../../../../source/documentary/iceland-45-fakten/reykjanes-usgs-2023.json';
import { clamp, drawStage, lighting, mix, smooth } from './webgl-stage.mjs';
import { addText, revealWords } from './editorial.mjs';

const W = 24;
const H = 24;
const orange = 0xed7938;
const focusPoint = [-18.9, 64.8];
const defaultStart = [-21.94, 64.15];
const binary = atob(grid.metersInt16LE);
const elevations = new Int16Array(grid.width * grid.height);
for (let i = 0; i < elevations.length; i++) elevations[i] = binary.charCodeAt(i * 2) | (binary.charCodeAt(i * 2 + 1) << 8);

function elevation(u, v) {
  const x = clamp(u) * (grid.width - 1);
  const y = clamp(v) * (grid.height - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, grid.width - 1);
  const y1 = Math.min(y0 + 1, grid.height - 1);
  const line = (row) => mix(elevations[row * grid.width + x0], elevations[row * grid.width + x1], x - x0);
  return mix(line(y0), line(y1), y - y0);
}
const height = m => m >= 0 ? m * .00104 : m * .00046;
const edgeFade = (u, v) => smooth(Math.min(u, v, 1 - u, 1 - v) / .09);
const heightAt = (x, z) => {
  const u = x / W + .5, v = .5 - z / H;
  return height(elevation(u, v)) * edgeFade(u, v);
};
function world([lon, lat]) {
  const x = ((lon - grid.west) / (grid.east - grid.west) - .5) * W;
  const z = (.5 - (lat - grid.south) / (grid.north - grid.south)) * H;
  return new THREE.Vector3(x, heightAt(x, z), z);
}

function terrainTexture() {
  const width = 840;
  const pixels = new Uint8Array(width * width * 4);
  const ocean = [6, 19, 32];
  const shelf = [19, 57, 72];
  const shore = [50, 95, 92];
  const rock = [117, 142, 136];
  const ice = [190, 213, 226];
  const horizon = [10, 25, 41];
  const step = 1 / width;
  for (let j = 0; j < width; j++) {
    for (let i = 0; i < width; i++) {
      const u = i / (width - 1), v = j / (width - 1);
      const m = elevation(u, v);
      const dx = elevation(u + step, v) - elevation(u - step, v);
      const dy = elevation(u, v + step) - elevation(u, v - step);
      const shade = THREE.MathUtils.clamp(1.05 + (dx * .32 + dy * .27) / 491, .67, 1.35);
      const trace = Math.abs(m / (m < 0 ? 250 : 175) - Math.round(m / (m < 0 ? 250 : 175)));
      const contour = 1 - .11 * (1 - smooth(trace / .11));
      const wx = Math.abs(u * 12 - Math.round(u * 12));
      const wy = Math.abs(v * 8 - Math.round(v * 8));
      const chart = (wx < .012 || wy < .012) ? 9 : 0;
      const land = m > 0;
      const blend = land ? clamp(m / 1050) : 1 - clamp(-m / 2200);
      const snow = land ? smooth((m - 800) / 670) : 0;
      const coast = .27 * (1 - clamp(Math.abs(m) / 70));
      const a = land ? shore : ocean;
      const b = land ? rock : shelf;
      const n = (j * width + i) * 4;
      for (let k = 0; k < 3; k++) {
        const base = mix(mix(a[k], b[k], blend), ice[k], snow);
        const color = mix(base * shade * contour + chart, land ? 184 : 106, coast);
        pixels[n + k] = Math.min(255, mix(horizon[k], color, edgeFade(u, v)));
      }
      pixels[n + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(pixels, width, width, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

let model;
function getModel() {
  if (model) return model;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1b2a);
  scene.fog = new THREE.FogExp2(0x0b1b2a, .045);
  const key = lighting(scene, 14, [-8, 9, -6], 3.6);
  key.shadow.autoUpdate = false;
  key.shadow.needsUpdate = true;
  const geometry = new THREE.PlaneGeometry(W, H, 392, 340);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, heightAt(positions.getX(i), positions.getZ(i)));
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ map: terrainTexture(), roughness: .91 }));
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  // Extend the ocean beyond the DEM crop without hiding the below-water mesh.
  const ocean = new THREE.MeshStandardMaterial({ color:0x0a1929, roughness:.91 });
  for (const [x, z, width, depth] of [
    [0,-42,120,60],[0,42,120,60],[-36,0,48,H],[36,0,48,H],
  ]) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), ocean);
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x,-.003,z);
    scene.add(plane);
  }
  const markers = new THREE.Group();
  scene.add(markers);
  const earthquakeCloud = new THREE.Group();
  const spheres = new THREE.SphereGeometry(1, 10, 7);
  const glow = new THREE.MeshBasicMaterial({ color:0xffb083 });
  for (const event of earthquakeCatalog.events) {
    const point = new THREE.Mesh(spheres, glow);
    point.scale.setScalar(.03 + .023 * (event.mag - 3));
    point.position.copy(world([event.lon,event.lat]));
    point.position.y += .078;
    earthquakeCloud.add(point);
  }
  model = { scene, markers, earthquakeCloud, camera: new THREE.PerspectiveCamera(39, 16 / 9, .055, 85), routes: new Map() };
  return model;
}

function route(model, from, to) {
  const key = `${from.join(',')}:${to.join(',')}`;
  if (model.routes.has(key)) return model.routes.get(key);
  const a = world(from), b = world(to);
  a.y += .11;
  b.y += .11;
  const peak = Math.max(.83, a.distanceTo(b) * .25);
  const mid = a.clone().lerp(b, .53);
  mid.y += peak;
  const path = new THREE.QuadraticBezierCurve3(a, mid, b);
  const group = new THREE.Group();
  const tubes = [
    new THREE.Mesh(new THREE.TubeGeometry(path, 72, .023, 6, false), new THREE.MeshBasicMaterial({ color: 0xffb681 })),
    new THREE.Mesh(new THREE.TubeGeometry(path, 72, .057, 6, false), new THREE.MeshBasicMaterial({
      color: orange, transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending,
    })),
  ];
  group.add(...tubes);
  const light = new THREE.Mesh(new THREE.SphereGeometry(.085, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd6a7 }));
  group.add(light);
  const result = { group, tubes, light, path };
  model.routes.set(key, result);
  return result;
}

function makePin() {
  const group = new THREE.Group();
  const pin = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.105, .01, .36, 18), new THREE.MeshStandardMaterial({
    color: orange, emissive: orange, emissiveIntensity: .72, roughness: .52,
  }));
  body.position.y = .27;
  const head = new THREE.Mesh(new THREE.SphereGeometry(.108, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffd7b3 }));
  head.position.y = .45;
  pin.add(body, head);
  group.add(pin);
  const rings = Array.from({ length: 2 }, () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(72 * 3), 3));
    const ring = new THREE.LineLoop(geometry, new THREE.LineBasicMaterial({
      color: orange, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    ring.frustumCulled = false;
    group.add(ring);
    return ring;
  });
  return { group, pin, rings };
}

function updatePin(marker, point, t, arrival) {
  marker.group.position.copy(point);
  marker.pin.position.y = mix(.68, 0, smooth((t - arrival) / .45));
  marker.pin.visible = t >= arrival;
  marker.rings.forEach((ring, i) => {
    const lead = t - arrival - i * .4;
    const q = lead < 0 ? 0 : (lead / 1.55) % 1;
    ring.visible = lead >= 0;
    const radius = .075 + q * .62;
    const positions = ring.geometry.getAttribute('position');
    for (let j = 0; j < positions.count; j++) {
      const phi = j / positions.count * 2 * Math.PI;
      const x = radius * Math.cos(phi), z = radius * Math.sin(phi);
      positions.setXYZ(j, x, heightAt(point.x + x, point.z + z) - point.y + .032, z);
    }
    positions.needsUpdate = true;
    ring.material.opacity = .8 * (1 - q);
  });
}

const states = new Map();
window.DOC_GFX['terrain-3d'] = {
  build(root, params, A) {
    root.dataset.wkScene = 'terrain';
    const header = addText(root, params.kicker || 'WELTKOMPASS / GELÄNDEATLAS', 134, 104, 'font:650 22px var(--family);letter-spacing:.19em;color:#f4ba98');
    const place = addText(root, params.name || 'Island', 0, 0, 'padding:5px 9px;font:660 27px var(--family);border-left:2px solid #ed7938;background:#091724c9;white-space:nowrap');
    const note = addText(root, params.seismic ? 'USGS / 06.–17.11.2023  ·  M ≥ 3  ·  keine Gefahrenkarte'
      : 'ETOPO 2022 / NOAA  ·  Höhen überhöht', 1070, 972, 'width:703px;text-align:right;font:500 21px var(--family);color:#cee0ec;text-shadow:0 1px 5px #071422');
    const headline = params.title ? revealWords(root, params.title, 138, 650, 'font:680 124px/.95 var(--family);letter-spacing:-.055em;text-shadow:0 14px 55px #09131d') : null;
    if (params.subtitle) addText(root, params.subtitle, 145, 796, 'font:430 37px var(--family);color:#f1ede3');
    const token = JSON.stringify([params.from, params.to]);
    if (!states.has(token)) {
      const target = world(params.to || focusPoint);
      states.set(token, { target, pin: params.to ? makePin() : null });
    }
    return { root, params, place, note, header, headline, spatial: states.get(token) };
  },
  update(state, time, A, shot) {
    const m = getModel();
    const { params, spatial } = state;
    const elapsed = THREE.MathUtils.clamp(time - shot.start, 0, shot.end - shot.start);
    const p = clamp(elapsed / (shot.end - shot.start));
    const f = smooth(clamp((elapsed - .45) / Math.min(4.8, (shot.end - shot.start) * .71)));
    const a = world(params.from || defaultStart);
    const island = world(focusPoint);
    const to = spatial.target;
    const center = island.clone().lerp(to, params.seismic ? mix(.80,1,f) : params.to ? .78 * f : .21 * f);
    center.y *= .57;
    if (params.title) center.x += .65;
    const angle = mix(-.34 + (params.bearing || 0), .21 + (params.bearing || 0), p);
    const pitch = mix(42, 37, f) * Math.PI / 180;
    const dist = params.seismic ? mix(7.4, 4.6, f) : mix(params.wide ? 24.5 : 19.0, params.to ? 10.3 : 19.0, f);
    const flat = Math.cos(pitch) * dist;
    m.camera.position.set(center.x + Math.sin(angle) * flat, center.y + Math.sin(pitch) * dist, center.z + Math.cos(angle) * flat);
    m.camera.lookAt(center);
    m.camera.updateMatrixWorld();
    m.markers.clear();
    if (params.seismic) {
      m.earthquakeCloud.children.forEach((dot,i) => { dot.visible = i / earthquakeCatalog.events.length <= f; });
      m.markers.add(m.earthquakeCloud);
    }
    if (params.to) {
      const r = route(m, params.from || defaultStart, params.to);
      const q = Math.max(0, Math.min(1, .07 + f * .93));
      r.tubes.forEach(tube => tube.geometry.setDrawRange(0, Math.floor(72 * q) * 6 * 6));
      r.light.position.copy(r.path.getPoint(q));
      m.markers.add(r.group);
      if (a.distanceTo(to) < .23) r.group.visible = false;
      else r.group.visible = true;
      const arrive = Math.min(3.05, (shot.end - shot.start) * .59);
      m.markers.add(spatial.pin.group);
      updatePin(spatial.pin, to, elapsed, arrive);
      const projected = to.clone().add(new THREE.Vector3(0, .46, 0)).project(m.camera);
      state.place.style.opacity = smooth((elapsed - arrive) / .65);
      state.place.style.left = Math.min(1575, Math.max(80, 960 + projected.x * 960 + 18)) + 'px';
      state.place.style.top = Math.min(915, Math.max(155, 540 - projected.y * 540 - 12)) + 'px';
    } else state.place.style.opacity = '0';
    state.headline?.(elapsed);
    drawStage(state.root, m.scene, m.camera, dist, .86);
  },
};
