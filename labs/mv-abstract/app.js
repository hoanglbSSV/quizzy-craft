// Abstract Storm MV v3 — True Dark 3D Monolith + Core Occlusion + Topographic Scanlines + Selective Bloom
// + Explosive Beat/Kick-Reactive Drop Choreography (0:45+, 1:44+, 2:42+) + Word-Synced Artistic Lyrics.
// Hợp đồng xác định 100%:
//   window.mvReady     -> Promise<{ duration, slug, bpm, cues, timingStatus }>
//   window.renderAt(t) -> hàm thuần theo thời gian t (giây), seek an toàn tới mọi khung.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const W = 1920;
const H = 1080;
const params = new URLSearchParams(location.search);
const slug = params.get('slug') || 'violent-storm';
const RENDER = params.has('render');
if (RENDER) document.body.classList.add('render');

const glCanvas = document.getElementById('gl');
const hudCanvas = document.getElementById('hud');
const ctx = hudCanvas.getContext('2d');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };
const easeOut3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeIn2 = (x) => { const c = clamp(x); return c * c; };

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function fetchJson(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`Lỗi tải ${url}: ${r.status}`);
  return r.json();
}

/* ---------- Bảng màu "True Dark" & đạo diễn hình theo từng chương ---------- */
const MOODS = {
  verse: {
    bgDeep: [0.011, 0.017, 0.029],   // #030508
    bgMist: [0.022, 0.036, 0.062],
    primary: [0.22, 0.74, 0.97],     // #38BDF8 Ice
    ivory: [0.886, 0.910, 0.941],    // #E2E8F0
    accent: [0.39, 0.40, 0.95],      // #6366F1 Deep Indigo
    accRgb: [125, 198, 245],
    intensity: 0.30,
    seismic: 0.35,
    bloomStr: 0.50,
    fogDensity: 0.047,
    camDist: 21.8,
    camY: 4.1,
    orbitMul: 0.55,
    dropEnergy: 0.0,
    label: 'VERSE I',
  },
  pre: {
    bgDeep: [0.013, 0.016, 0.033],
    bgMist: [0.040, 0.032, 0.090],
    primary: [0.22, 0.74, 0.97],
    ivory: [0.90, 0.92, 0.96],
    accent: [0.545, 0.361, 0.965],   // #8B5CF6 Deep Violet
    accRgb: [167, 139, 250],
    intensity: 0.62,
    seismic: 0.62,
    bloomStr: 0.64,
    fogDensity: 0.044,
    camDist: 17.6,
    camY: 4.7,
    orbitMul: 1.0,
    dropEnergy: 0.25,
    label: 'PRE-CHORUS',
  },
  inst: {
    bgDeep: [0.011, 0.018, 0.032],
    bgMist: [0.028, 0.050, 0.088],
    primary: [0.22, 0.74, 0.97],
    ivory: [0.91, 0.94, 0.97],
    accent: [0.18, 0.83, 0.75],      // #2DD4BF Deep Teal
    accRgb: [94, 224, 212],
    intensity: 0.55,
    seismic: 0.50,
    bloomStr: 0.62,
    fogDensity: 0.046,
    camDist: 18.8,
    camY: 4.3,
    orbitMul: 0.85,
    dropEnergy: 0.20,
    label: 'BUILD',
  },
  chorus: {
    bgDeep: [0.012, 0.019, 0.035],
    bgMist: [0.032, 0.064, 0.112],
    primary: [0.22, 0.74, 0.97],
    ivory: [0.94, 0.96, 0.99],
    accent: [0.486, 0.227, 0.929],   // #7C3AED Royal Violet
    accRgb: [120, 212, 255],
    intensity: 0.84,
    seismic: 0.85,
    bloomStr: 0.74,
    fogDensity: 0.042,
    camDist: 16.0,
    camY: 4.6,
    orbitMul: 1.35,
    dropEnergy: 0.55,
    label: 'CHORUS I',
  },
  drop: {
    // CAO TRÀO DROP (0:45-1:12, 1:44-2:12, 2:42-3:08): True Dark sâu + năng lượng bão bùng nổ!
    bgDeep: [0.010, 0.016, 0.032],
    bgMist: [0.044, 0.072, 0.145],
    primary: [0.22, 0.82, 1.00],     // Electric Ice #38D1FF
    ivory: [0.96, 0.98, 1.00],
    accent: [0.545, 0.290, 0.980],   // Electric Violet #8B4AFA
    accRgb: [108, 218, 255],
    intensity: 1.15,
    seismic: 1.38,
    bloomStr: 0.90,
    fogDensity: 0.038,
    camDist: 13.8,
    camY: 5.5,
    orbitMul: 2.35,
    dropEnergy: 1.0,
    label: 'STORM DROP',
  },
  verse2: {
    bgDeep: [0.015, 0.012, 0.032],   // Deep Obsidian Violet
    bgMist: [0.056, 0.028, 0.105],
    primary: [0.655, 0.545, 0.980],  // #A78BFA Cold Violet
    ivory: [0.92, 0.93, 0.98],
    accent: [0.22, 0.74, 0.97],
    accRgb: [176, 152, 255],
    intensity: 0.90,
    seismic: 1.25,
    bloomStr: 0.76,
    fogDensity: 0.041,
    camDist: 15.2,
    camY: 2.2,                       // Góc thấp sát địa chấn khi "The ground is shaking"
    orbitMul: 1.25,
    dropEnergy: 0.65,
    label: 'VERSE II',
  },
  outro: {
    bgDeep: [0.009, 0.013, 0.024],
    bgMist: [0.018, 0.028, 0.048],
    primary: [0.26, 0.64, 0.86],
    ivory: [0.86, 0.89, 0.93],
    accent: [0.42, 0.44, 0.85],
    accRgb: [148, 194, 224],
    intensity: 0.22,
    seismic: 0.18,
    bloomStr: 0.44,
    fogDensity: 0.052,
    camDist: 23.5,
    camY: 3.4,
    orbitMul: 0.35,
    dropEnergy: 0.0,
    label: 'OUTRO',
  },
};

function blendVec3(a, b, k) {
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

function blendMoods(a, b, k) {
  return {
    bgDeep: blendVec3(a.bgDeep, b.bgDeep, k),
    bgMist: blendVec3(a.bgMist, b.bgMist, k),
    primary: blendVec3(a.primary, b.primary, k),
    ivory: blendVec3(a.ivory, b.ivory, k),
    accent: blendVec3(a.accent, b.accent, k),
    accRgb: blendVec3(a.accRgb, b.accRgb, k),
    intensity: lerp(a.intensity, b.intensity, k),
    seismic: lerp(a.seismic, b.seismic, k),
    bloomStr: lerp(a.bloomStr, b.bloomStr, k),
    fogDensity: lerp(a.fogDensity, b.fogDensity, k),
    camDist: lerp(a.camDist, b.camDist, k),
    camY: lerp(a.camY, b.camY, k),
    orbitMul: lerp(a.orbitMul, b.orbitMul, k),
    dropEnergy: lerp(a.dropEnergy, b.dropEnergy, k),
    label: k < 0.5 ? a.label : b.label,
  };
}

/* ---------- Tiền xử lý tín hiệu: tách riêng "độ đầm" và "xung nhịp kick/beat" ---------- */
function unpack(arr, scale = 1000) {
  const out = new Float32Array(arr.length);
  for (let i = 0; i < arr.length; i++) out[i] = arr[i] / scale;
  return out;
}

function iir(arr, rate, attack, release) {
  const out = new Float32Array(arr.length);
  const dt = 1 / rate;
  const ka = 1 - Math.exp(-dt / Math.max(1e-4, attack));
  const kr = 1 - Math.exp(-dt / Math.max(1e-4, release));
  let y = 0;
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    y += (x - y) * (x > y ? ka : kr);
    out[i] = y;
  }
  return out;
}

function integrate(arr, rate, baseRate, gain) {
  const out = new Float64Array(arr.length);
  const dt = 1 / rate;
  let acc = 0;
  for (let i = 0; i < arr.length; i++) {
    acc += (baseRate + arr[i] * gain) * dt;
    out[i] = acc;
  }
  return out;
}

function sampleAt(arr, rate, t) {
  const f = clamp(t * rate, 0, arr.length - 1);
  const i = Math.floor(f);
  const j = Math.min(arr.length - 1, i + 1);
  return arr[i] + (arr[j] - arr[i]) * (f - i);
}

/* ---------- Phân loại phong cách chữ nghệ thuật ---------- */
function classifyCue(cue) {
  if (cue.style) return cue.style;
  const txt = cue.text.trim();
  if (/^violent storm$/i.test(txt)) return 'monument';
  if (/^have mercy/i.test(txt) || /^break free/i.test(txt) || /^the ground is shaking/i.test(txt)) return 'hero';
  if (/^(c|p|drop)/.test(cue.sectionId) || cue.sectionId === 'v2') return 'two-tier';
  return 'minimal';
}

/* ---------- Hàm sóng địa hình dùng chung giữa Occluder & Scanlines (GLSL) ---------- */
const TERRAIN_WAVE_GLSL = `
  float terrainWave(vec2 p, float drift, float sub, float kick, float seismic) {
    float r = length(p);
    // Sóng xung kích lan tròn mạnh ra khỏi tâm lõi theo drift + kick
    float radial = sin(r * 0.42 - drift * 2.15) * exp(-r * 0.022);
    float ridgeA = sin(p.x * 0.16 + drift * 0.55) * cos(p.y * 0.14 - drift * 0.42);
    float ridgeB = sin((p.x * 0.8 + p.y) * 0.24 - drift * 1.05) * 0.52;
    float swell  = cos(p.x * 0.09 - p.y * 0.11 + drift * 0.28) * 0.72;
    float pulse  = cos(r * 0.28 - drift * 3.1) * kick * 1.45 * exp(-r * 0.032);
    return (radial * (1.1 + 2.2 * sub) + ridgeA * 1.45 + ridgeB * 0.95 + swell + pulse) * (0.45 + seismic * 0.95);
  }
`;

/* ---------- Khởi tạo cảnh Three.js v3 ---------- */
function buildThreeScene(seed) {
  const rand = mulberry32(seed);
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x030508, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x030508);
  scene.fog = new THREE.FogExp2(0x030508, 0.045);

  const camera = new THREE.PerspectiveCamera(44, W / H, 0.2, 160);
  camera.position.set(0, 4.4, 19.5);

  const rt = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(W * 0.5, H * 0.5), 0.64, 0.52, 0.60);
  composer.addPass(bloomPass);

  // 1. Nền khí quyển True Dark (#030508-#05070C) có xung ánh sáng bão khi drop/kick mạnh
  const skyUniforms = {
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uBgDeep: { value: new THREE.Vector3(0.011, 0.017, 0.029) },
    uBgMist: { value: new THREE.Vector3(0.022, 0.036, 0.062) },
    uPrimary: { value: new THREE.Vector3(0.22, 0.74, 0.97) },
    uAccent: { value: new THREE.Vector3(0.54, 0.29, 0.98) },
    uEnergy: { value: 0 },
    uKick: { value: 0 },
    uFlash: { value: 0 },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vDir;
      uniform float uTime, uSpin, uEnergy, uKick, uFlash;
      uniform vec3 uBgDeep, uBgMist, uPrimary, uAccent;

      float hash(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.12);
        return fract(p.x * p.y);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.06 + vec2(1.3, -0.9); a *= 0.5; }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float lowBand = exp(-abs(d.y + 0.06) * 7.5);
        vec2 q = vec2(atan(d.z, d.x) * 1.5 - uSpin * 0.14, d.y * 3.8 + uTime * 0.03);
        float cloud = smoothstep(0.26, 0.86, fbm(q));

        // Giữ nền True Dark sâu thẳm, chỉ bừng nhẹ mây bão & xung tím/băng khi kick/drop
        vec3 col = mix(uBgDeep, uBgMist * 0.55, cloud * lowBand * (0.30 + 0.55 * uEnergy));
        col += uAccent * lowBand * cloud * (0.02 + 0.11 * uKick + 0.06 * uEnergy);
        col += mix(uPrimary, vec3(0.90, 0.96, 1.0), 0.55) * uFlash * (0.08 + 0.26 * cloud * lowBand);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(105, 32, 20), skyMat);
  skyDome.renderOrder = -10;
  scene.add(skyDome);

  // 2. Địa hình đường đồng mức ngang (46 hàng sạch, 0 tam giác, 0 moiré) + bề mặt đặc che đỉnh xa
  const TW = 96, TD = 68;
  const ROWS = 46;
  const COLS = 84;
  const terrainUniforms = {
    uDrift: { value: 0 },
    uSub: { value: 0 },
    uKick: { value: 0 },
    uSeismic: { value: 0.4 },
    uFogDensity: { value: 0.045 },
    uBgDeep: { value: new THREE.Vector3(0.011, 0.017, 0.029) },
    uPrimary: { value: new THREE.Vector3(0.22, 0.74, 0.97) },
    uIvory: { value: new THREE.Vector3(0.89, 0.91, 0.94) },
    uAccent: { value: new THREE.Vector3(0.54, 0.29, 0.98) },
    uFlash: { value: 0 },
  };

  const occGeo = new THREE.PlaneGeometry(TW, TD, COLS, ROWS);
  occGeo.rotateX(-Math.PI / 2);
  const occMat = new THREE.ShaderMaterial({
    uniforms: terrainUniforms,
    depthWrite: true,
    depthTest: true,
    vertexShader: `
      uniform float uDrift, uSub, uKick, uSeismic;
      ${TERRAIN_WAVE_GLSL}
      void main() {
        vec3 pos = position;
        float e = terrainWave(pos.xz, uDrift, uSub, uKick, uSeismic);
        float canyon = smoothstep(3.0, 15.0, length(pos.xz));
        pos.y += e * (0.45 + 0.90 * canyon) - 5.15;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform vec3 uBgDeep;
      void main() { gl_FragColor = vec4(uBgDeep, 1.0); }
    `,
  });
  const terrainOccluder = new THREE.Mesh(occGeo, occMat);
  terrainOccluder.renderOrder = 0;
  scene.add(terrainOccluder);

  const segVerts = [];
  for (let r = 0; r <= ROWS; r++) {
    const z = -TD * 0.5 + (r / ROWS) * TD;
    for (let c = 0; c < COLS; c++) {
      const x0 = -TW * 0.5 + (c / COLS) * TW;
      const x1 = -TW * 0.5 + ((c + 1) / COLS) * TW;
      segVerts.push(x0, 0, z, x1, 0, z);
    }
  }
  const scanGeo = new THREE.BufferGeometry();
  scanGeo.setAttribute('position', new THREE.Float32BufferAttribute(segVerts, 3));
  const scanMat = new THREE.ShaderMaterial({
    uniforms: terrainUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    vertexShader: `
      uniform float uDrift, uSub, uKick, uSeismic;
      varying float vRidge;
      varying float vDist;
      varying float vRadial;
      ${TERRAIN_WAVE_GLSL}
      void main() {
        vec3 pos = position;
        float e = terrainWave(pos.xz, uDrift, uSub, uKick, uSeismic);
        float canyon = smoothstep(3.0, 15.0, length(pos.xz));
        pos.y += e * (0.45 + 0.90 * canyon) - 5.05;
        vRidge = smoothstep(0.25, 2.10, e);
        vRadial = sin(length(pos.xz) * 0.36 - uDrift * 3.2) * 0.5 + 0.5;
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        vDist = -mv.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform float uFogDensity, uFlash, uKick;
      uniform vec3 uPrimary, uIvory, uAccent;
      varying float vRidge, vDist, vRadial;

      void main() {
        float fog = exp(-pow(vDist * uFogDensity, 2.0));
        float nearFade = smoothstep(4.2, 11.0, vDist);
        float mask = fog * nearFade;
        if (mask < 0.004) discard;

        // Sóng điện sáng chạy trên đỉnh đường đồng mức khi kick/drop
        float waveFlare = smoothstep(0.55, 1.0, vRadial) * uKick * 0.75;
        vec3 baseCol = mix(uAccent * 0.58, uPrimary * 0.92, vRidge);
        vec3 peakCol = mix(baseCol, uIvory * (1.35 + 0.45 * uKick + 0.35 * uFlash), clamp(smoothstep(0.52, 1.0, vRidge) + waveFlare, 0.0, 1.0));
        float alpha = mask * (0.22 + 0.44 * vRidge + 0.22 * waveFlare + 0.16 * uFlash);
        gl_FragColor = vec4(peakCol, clamp(alpha, 0.0, 0.95));
      }
    `,
  });
  const scanlines = new THREE.LineSegments(scanGeo, scanMat);
  scanlines.renderOrder = 2;
  scene.add(scanlines);

  // 3. Khối trung tâm — ĐÚNG 2 LỚP HÌNH HỌC (1 lõi cầu obsidian đặc mượt che nền + 1 khung ngoài thưa Selective Bloom)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 1.1, 0);
  scene.add(coreGroup);

  const solidGeo = new THREE.SphereGeometry(2.14, 48, 36);
  const solidBase = new Float32Array(solidGeo.attributes.position.array);
  const solidUniforms = {
    uCoreDark: { value: new THREE.Vector3(0.013, 0.019, 0.035) },
    uRimColor: { value: new THREE.Vector3(0.22, 0.74, 0.97) },
    uAccent: { value: new THREE.Vector3(0.54, 0.29, 0.98) },
    uDrive: { value: 0 },
    uKick: { value: 0 },
    uDim: { value: 1.0 },
  };
  const solidMat = new THREE.ShaderMaterial({
    uniforms: solidUniforms,
    transparent: true,
    depthWrite: true,
    depthTest: true,
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vView;
      varying float vDisp;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        vDisp = length(position) - 2.14;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform vec3 uCoreDark, uRimColor, uAccent;
      uniform float uDrive, uKick, uDim;
      varying vec3 vNorm, vView;
      varying float vDisp;
      void main() {
        float ndv = clamp(dot(normalize(vNorm), normalize(vView)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 3.6);
        float crest = smoothstep(0.10, 0.36, vDisp);
        vec3 rim = mix(uAccent, uRimColor, 0.45 + 0.45 * uDrive);
        // Giữ tâm lõi obsidian đen bóng sang trọng, chỉ viền Fresnel & gờ sóng phát sáng có kiểm soát (không cháy trắng)
        vec3 col = uCoreDark
                 + rim * fresnel * (0.36 + 0.52 * uDrive + 0.46 * uKick) * uDim
                 + uRimColor * crest * (0.08 + 0.24 * uKick) * uDim;
        float alpha = mix(0.96, 0.99, fresnel);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const solidCore = new THREE.Mesh(solidGeo, solidMat);
  solidCore.renderOrder = 1;
  coreGroup.add(solidCore);

  const wireBaseIco = new THREE.IcosahedronGeometry(2.68, 1);
  const wireGeo = new THREE.WireframeGeometry(wireBaseIco);
  const wireBasePos = new Float32Array(wireGeo.attributes.position.array);
  const wireUniforms = {
    uColor: { value: new THREE.Vector3(0.88, 0.94, 1.0) },
    uOpacity: { value: 0.75 },
    uGlow: { value: 1.15 },
  };
  const wireMat = new THREE.ShaderMaterial({
    uniforms: wireUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      precision highp float;
      uniform vec3 uColor;
      uniform float uOpacity, uGlow;
      void main() { gl_FragColor = vec4(uColor * uGlow, uOpacity); }
    `,
  });
  const outerWire = new THREE.LineSegments(wireGeo, wireMat);
  outerWire.renderOrder = 3;
  coreGroup.add(outerWire);

  // 4. Hạt bụi không gian (1.350 hạt mềm, tăng tốc xoáy bão & giãn nở mạnh khi drop 0:45+)
  const PCOUNT = 1350;
  const pGeo = new THREE.BufferGeometry();
  const pSeed = new Float32Array(PCOUNT * 4);
  const pPos = new Float32Array(PCOUNT * 3);
  for (let i = 0; i < PCOUNT; i++) {
    const u = rand();
    const radius = 4.2 + Math.pow(u, 1.15) * 24.0;
    const angle0 = rand() * Math.PI * 2;
    const y0 = (rand() - 0.45) * 14.0;
    const s = rand();
    pSeed[i * 4 + 0] = radius;
    pSeed[i * 4 + 1] = angle0;
    pSeed[i * 4 + 2] = y0;
    pSeed[i * 4 + 3] = s;
    pPos[i * 3 + 0] = Math.cos(angle0) * radius;
    pPos[i * 3 + 1] = y0;
    pPos[i * 3 + 2] = Math.sin(angle0) * radius;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 4));

  const pUniforms = {
    uSpin: { value: 0 },
    uTime: { value: 0 },
    uBass: { value: 0 },
    uKick: { value: 0 },
    uEnergy: { value: 0 },
    uFogDensity: { value: 0.045 },
    uPrimary: { value: new THREE.Vector3(0.22, 0.74, 0.97) },
    uAccent: { value: new THREE.Vector3(0.54, 0.29, 0.98) },
    uIvory: { value: new THREE.Vector3(0.89, 0.91, 0.94) },
  };
  const pMat = new THREE.ShaderMaterial({
    uniforms: pUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec4 aSeed;
      uniform float uSpin, uTime, uBass, uKick, uEnergy, uFogDensity;
      varying float vAlpha;
      varying float vMix;
      varying float vFlare;

      void main() {
        float rad0 = aSeed.x;
        float ang0 = aSeed.y;
        float y0   = aSeed.z;
        float rnd  = aSeed.w;

        float omega = (0.95 / (0.55 + rad0 * 0.20)) * (0.55 + rnd * 0.65);
        float ang = ang0 + uSpin * omega;
        float rad = rad0 * (0.94 + 0.14 * uBass + 0.12 * uKick);
        float y = y0 + sin(ang * 1.8 + uTime * 0.8 + rnd * 10.0) * (0.55 + 1.25 * uEnergy);

        vec3 pos = vec3(cos(ang) * rad, y, sin(ang) * rad);
        vec4 mv = modelViewMatrix * vec4(pos, 1.0);
        float dist = -mv.z;
        gl_Position = projectionMatrix * mv;

        float fog = exp(-pow(dist * uFogDensity, 2.0));
        float nearCut = smoothstep(3.5, 9.0, dist);
        vFlare = step(0.76, rnd) * uKick;
        vAlpha = fog * nearCut * (0.20 + 0.42 * rnd + 0.35 * vFlare);
        vMix = rnd;

        float sz = (3.4 + rnd * 5.2 + vFlare * 4.5) * (20.0 / max(5.0, dist));
        gl_PointSize = clamp(sz, 1.8, 20.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform vec3 uPrimary, uAccent, uIvory;
      varying float vAlpha, vMix, vFlare;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float soft = pow(1.0 - d * 2.0, 2.2);
        vec3 col = vMix > 0.72 ? uIvory : mix(uPrimary, uAccent, vMix);
        col *= (0.80 + 0.75 * vFlare);
        gl_FragColor = vec4(col, soft * vAlpha);
      }
    `,
  });
  const particles = new THREE.Points(pGeo, pMat);
  particles.renderOrder = 3;
  scene.add(particles);

  // 5. Vòng sóng xung kích 3D thanh mảnh, sắc nét (6 dải RingGeometry mảnh 3.5% có FogExp2 loang qua mặt núi)
  const SHOCK_POOL = 6;
  const shockRings = [];
  const ringGeo = new THREE.RingGeometry(0.962, 1.0, 128);
  ringGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < SHOCK_POOL; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Vector3(0.22, 0.82, 1.0) },
        uOpacity: { value: 0 },
        uFogDensity: { value: 0.042 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vPos;
        varying float vDist;
        void main() {
          vPos = position.xz;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform vec3 uColor;
        uniform float uOpacity, uFogDensity;
        varying vec2 vPos;
        varying float vDist;
        void main() {
          float r = length(vPos);
          float fog = exp(-pow(vDist * uFogDensity, 2.0));
          float coreLine = smoothstep(0.962, 0.988, r) * smoothstep(1.0, 0.991, r);
          float softTail = smoothstep(0.962, 0.990, r) * 0.32;
          gl_FragColor = vec4(uColor * 1.15, (coreLine + softTail) * uOpacity * fog);
        }
      `,
    });
    const mesh = new THREE.Mesh(ringGeo, mat);
    mesh.position.set(0, -1.5, 0);
    mesh.renderOrder = 3;
    scene.add(mesh);
    shockRings.push({ mesh, mat });
  }

  return {
    renderer, composer, bloomPass, scene, camera,
    skyUniforms, terrainUniforms, pUniforms,
    coreGroup, solidGeo, solidBase, solidUniforms,
    wireGeo, wireBasePos, wireUniforms, outerWire, shockRings,
  };
}

/* ---------- Tia sét tinh tế trên các cú drop lớn ---------- */
function drawLightningBolt(ctx, seed, startX, startY, endX, endY, alpha, rgb) {
  if (alpha <= 0.015) return;
  const rand = mulberry32(seed);
  function traceBranch(x0, y0, x1, y1, depth, width, op) {
    let pts = [{ x: x0, y: y0 }, { x: x1, y: y1 }];
    let disp = Math.hypot(x1 - x0, y1 - y0) * 0.21;
    for (let step = 0; step < 5; step++) {
      const next = [pts[0]];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        next.push({
          x: (a.x + b.x) * 0.5 + (rand() - 0.5) * disp,
          y: (a.y + b.y) * 0.5 + (rand() - 0.5) * disp * 0.5,
        }, b);
      }
      pts = next;
      disp *= 0.52;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(op * 0.42).toFixed(3)})`;
    ctx.lineWidth = width * 4.2;
    ctx.stroke();
    ctx.strokeStyle = `rgba(238,248,255,${(op * 0.90).toFixed(3)})`;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.restore();
    if (depth > 0) {
      const bp = pts[Math.floor(pts.length * (0.28 + rand() * 0.38))];
      const ang = Math.atan2(y1 - y0, x1 - x0) + (rand() > 0.5 ? 1 : -1) * (0.35 + rand() * 0.45);
      const len = Math.hypot(x1 - x0, y1 - y0) * (0.32 + rand() * 0.2);
      traceBranch(bp.x, bp.y, bp.x + Math.cos(ang) * len, bp.y + Math.sin(ang) * len, depth - 1, width * 0.55, op * 0.62);
    }
  }
  traceBranch(startX, startY, endX, endY, 2, 1.85, alpha);
}

/* ---------- Lớp đệm tối + Radar tối giản nhịp BPM + HUD 2 cụm sắc nét ---------- */
function drawBackdropVignetteAndMinimalHUD(t, state, mood, sig, secLabel, beatPulse, monumentFocus) {
  const accC = mood.accRgb.map(Math.round);

  // 1. Bottom Gradient Vignette tách lớp tuyệt đối cho Lyrics
  const bGrad = ctx.createLinearGradient(0, H * 0.67, 0, H);
  bGrad.addColorStop(0.00, 'rgba(3, 5, 8, 0)');
  bGrad.addColorStop(0.38, 'rgba(3, 5, 8, 0.54)');
  bGrad.addColorStop(0.75, 'rgba(3, 5, 8, 0.88)');
  bGrad.addColorStop(1.00, 'rgba(3, 5, 8, 0.97)');
  ctx.fillStyle = bGrad;
  ctx.fillRect(0, H * 0.67, W, H * 0.33);

  const tGrad = ctx.createLinearGradient(0, 0, 0, 130);
  tGrad.addColorStop(0, 'rgba(3, 5, 8, 0.55)');
  tGrad.addColorStop(1, 'rgba(3, 5, 8, 0)');
  ctx.fillStyle = tGrad;
  ctx.fillRect(0, 0, W, 130);

  // 2. Vòng Radar kiến trúc cực mảnh, phồng nhẹ đúng phách kick & quét nhanh hơn khi drop
  const cx = W * 0.5;
  const cy = H * 0.455;
  const radarAlpha = (0.08 + state.energy * 0.08 + state.kick * 0.09) * (1 - monumentFocus * 0.55);
  const rad = 282 + state.bass * 24 + state.kick * 28 + monumentFocus * 45;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(226, 232, 240, ${radarAlpha.toFixed(3)})`;
  ctx.lineWidth = 1 + state.kick * 0.6;
  ctx.stroke();

  // Vòng áp suất thứ 2 chỉ hiện mờ khi đang vào Drop/Climax để báo hiệu cao trào
  if (mood.dropEnergy > 0.35) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad * (1.22 + beatPulse * 0.05), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},${(radarAlpha * 0.65 * mood.dropEnergy).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([6, 14]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.strokeStyle = `rgba(226, 232, 240, ${(radarAlpha * 1.4).toFixed(3)})`;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.moveTo(cx + Math.cos(a) * (rad + 4), cy + Math.sin(a) * (rad + 4));
    ctx.lineTo(cx + Math.cos(a) * (rad + 14 + state.kick * 6), cy + Math.sin(a) * (rad + 14 + state.kick * 6));
  }
  ctx.stroke();

  const sweepAng = ((t * (sig.bpm / 60)) / (mood.dropEnergy > 0.6 ? 8 : 16)) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, rad, sweepAng - 0.28, sweepAng);
  ctx.closePath();
  ctx.fillStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},${(radarAlpha * 0.34).toFixed(4)})`;
  ctx.fill();
  ctx.restore();

  // 3. CỤM HUD 1 — Góc trên trái (cỡ chữ sắc nét, opacity 40-52%)
  ctx.save();
  const mm = String(Math.floor(t / 60)).padStart(2, '0');
  const ss = String(Math.floor(t % 60)).padStart(2, '0');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '600 17px "Inter", sans-serif';
  ctx.fillStyle = 'rgba(226, 232, 240, 0.52)';
  drawTrackedTextLeft(ctx, 'VIOLENT STORM', 64, 52, 3.2);

  ctx.font = '400 13px "JetBrains Mono", monospace';
  ctx.fillStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.38 + beatPulse * 0.14).toFixed(3)})`;
  ctx.fillText(`${secLabel.toUpperCase()}  ·  ${mm}:${ss}`, 64, 78);
  ctx.restore();

  // 4. CỤM HUD 2 — Cạnh dưới (sóng âm đa stem cực mảnh + thanh tiến trình hairline)
  ctx.save();
  const mx = 64;
  const mw = W - 128;
  const waveY = H - 58;
  const progY = H - 36;

  const pts = 200;
  const winSec = 2.8;
  ctx.beginPath();
  for (let i = 0; i <= pts; i++) {
    const u = i / pts;
    const ti = Math.max(0, t - (1 - u) * winSec);
    const v = sampleAt(sig.voxF, sig.rate, ti);
    const sb = sampleAt(sig.subF, sig.rate, ti);
    const kk = sampleAt(sig.kickF, sig.rate, ti);
    const edgeEnv = Math.sin(u * Math.PI);
    const sigVal = (Math.sin(ti * 28.0 + u * 7.0) * (v * 8.0 + sb * 11.0) + Math.cos(ti * 56.0) * kk * 13.0) * edgeEnv;
    const x = mx + u * mw;
    const y = waveY + clamp(sigVal, -22, 22);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.36 + state.kick * 0.28).toFixed(3)})`;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  const prog = clamp(t / sig.duration);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.12)';
  ctx.fillRect(mx, progY, mw, 1.5);
  ctx.fillStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},0.58)`;
  ctx.fillRect(mx, progY, mw * prog, 1.5);
  ctx.restore();
}

/* ---------- Lời bài hát điện ảnh theo CÂU (Focus-In mờ→nét + Giãn chữ chậm + Vệt sáng quét Vocal Light-Sweep) ---------- */
const lyCan = document.createElement('canvas');
lyCan.width = W;
lyCan.height = 480;
const lyCtx = lyCan.getContext('2d');

function findCueAt(cues, t) {
  let lo = 0, hi = cues.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < cues[m].start) hi = m - 1;
    else if (t >= cues[m].end) lo = m + 1;
    else return cues[m];
  }
  return null;
}

function getMonumentFocus(cues, t) {
  let focus = 0;
  for (let i = 0; i < cues.length; i++) {
    const c = cues[i];
    if (classifyCue(c) !== 'monument') continue;
    const a = c.start - 0.16;
    const b = c.end + 0.55;
    if (t >= a && t <= b) {
      const rampIn = smooth((t - a) / 0.30);
      const rampOut = 1 - smooth((t - (c.end - 0.08)) / 0.65);
      focus = Math.max(focus, rampIn * rampOut);
    }
  }
  return focus;
}

// Vệt sáng lạnh lướt chéo chỉ phủ lên bề mặt chữ (source-atop, giống CC Light Sweep)
function applyVocalLightSweep(targetCtx, w, h, progress, vox, accC, strength = 0.85) {
  const sweepX = lerp(w * 0.18, w * 0.82, clamp(progress * 1.12 - 0.04));
  const bandW = 190 + vox * 90;
  targetCtx.save();
  targetCtx.globalCompositeOperation = 'source-atop';
  const g = targetCtx.createLinearGradient(sweepX - bandW, 0, sweepX + bandW, h * 0.45);
  const peakA = clamp((0.36 + vox * 0.46) * strength, 0, 0.88);
  g.addColorStop(0.00, 'rgba(255,255,255,0)');
  g.addColorStop(0.36, `rgba(${accC[0]},${accC[1]},${accC[2]},${(peakA * 0.55).toFixed(3)})`);
  g.addColorStop(0.50, `rgba(255,255,255,${peakA.toFixed(3)})`);
  g.addColorStop(0.64, `rgba(${accC[0]},${accC[1]},${accC[2]},${(peakA * 0.50).toFixed(3)})`);
  g.addColorStop(1.00, 'rgba(255,255,255,0)');
  targetCtx.fillStyle = g;
  targetCtx.fillRect(0, 0, w, h);
  targetCtx.restore();
}

function drawTrackedCenter(targetCtx, str, cx, y, tracking) {
  const tw = measureTracked(targetCtx, str, tracking);
  drawTrackedTextLeft(targetCtx, str, cx - tw * 0.5, y, tracking);
  return tw;
}

function drawArtisticLyrics(t, cue, state, mood) {
  if (!cue) return;
  const dur = Math.max(0.30, cue.end - cue.start);
  const lt = t - cue.start;
  const u = clamp(lt / dur);
  const style = classifyCue(cue);

  const inDur = Math.min(style === 'monument' ? 0.34 : 0.44, dur * 0.28);
  const outDur = Math.min(0.38, dur * 0.24);
  const inP = easeOut3(lt / inDur);
  const outP = lt > dur - outDur ? easeIn2((lt - (dur - outDur)) / outDur) : 0;
  const alpha = inP * (1 - outP);
  if (alpha <= 0.005) return;

  const accC = mood.accRgb.map(Math.round);
  const cx = W * 0.5;
  const midY = lyCan.height * 0.5;

  // Độ mờ quang học (Focus-In mờ->nét khi vào, Blur-Dissolve khi ra)
  const blurIn = (1 - inP) * (style === 'monument' ? 13 : 9.5);
  const blurOut = outP * 8.5;
  const blurPx = blurIn + blurOut;

  lyCtx.clearRect(0, 0, lyCan.width, lyCan.height);
  lyCtx.save();
  lyCtx.textBaseline = 'middle';
  lyCtx.textAlign = 'left';

  let destY = H * 0.815;

  if (style === 'monument') {
    // "VIOLENT STORM" — bùng mở ĐỒNG BỘ cả cụm điện ảnh ở tâm khung (khối 3D đã lùi & giảm sáng phía sau)
    destY = H * 0.455;
    const text = cue.text.toUpperCase();
    const trk = lerp(10, 23, u) + outP * 8;
    const scale = lerp(1.07, 1.00, inP) + u * 0.025 + state.kick * 0.02;

    // Quầng tối mềm sau chữ ở canvas chính
    ctx.save();
    const rg = ctx.createRadialGradient(cx, destY, 55, cx, destY, 640);
    rg.addColorStop(0, `rgba(3, 5, 8, ${(alpha * 0.68).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(3, 5, 8, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    lyCtx.translate(cx, midY);
    lyCtx.scale(scale, scale);

    // 2 đường kẻ kiến trúc mở rộng chậm theo hơi thở câu
    const ruleW = lerp(240, 440, inP) + u * 75;
    lyCtx.strokeStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},0.55)`;
    lyCtx.lineWidth = 1.25;
    lyCtx.beginPath();
    lyCtx.moveTo(-ruleW, -96); lyCtx.lineTo(ruleW, -96);
    lyCtx.moveTo(-ruleW, 96); lyCtx.lineTo(ruleW, 96);
    lyCtx.stroke();

    lyCtx.font = '400 152px "Anton", sans-serif';
    // Tách sắc lạnh tinh tế (ice/violet) rồi phủ chữ trắng chính + light-sweep
    const split = 1.6 + state.kick * 4.2 + (1 - inP) * 7.0;
    lyCtx.globalCompositeOperation = 'lighter';
    lyCtx.fillStyle = 'rgba(56, 189, 248, 0.30)';
    drawTrackedCenter(lyCtx, text, -split, 0, trk);
    lyCtx.fillStyle = 'rgba(139, 92, 246, 0.28)';
    drawTrackedCenter(lyCtx, text, split, 0, trk);

    lyCtx.globalCompositeOperation = 'source-over';
    lyCtx.shadowColor = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.45 + state.vox * 0.32).toFixed(3)})`;
    lyCtx.shadowBlur = 26 + state.kick * 14;
    lyCtx.fillStyle = '#F2F7FF';
    drawTrackedCenter(lyCtx, text, 0, 0, trk);
    lyCtx.restore();

    applyVocalLightSweep(lyCtx, lyCan.width, lyCan.height, u, state.vox, accC, 1.0);
  } else if (style === 'hero') {
    // CÂU ĐẮT CAO TRÀO: bố cục poster 2 tầng (kicker có gạch mảnh 2 bên + dòng chính lớn giãn chậm + light-sweep)
    destY = H * 0.836;
    const kicker = (cue.kicker || '').toUpperCase();
    const main = (cue.main || cue.text).toUpperCase();
    const driftY = lerp(10, -5, u);

    lyCtx.translate(cx, midY + driftY);

    if (kicker) {
      const kIn = easeOut3(lt / Math.min(0.36, dur * 0.24));
      const kTrk = lerp(7.5, 11.5, u);
      lyCtx.font = '600 18px "Inter", sans-serif';
      lyCtx.fillStyle = `rgba(${Math.min(255, accC[0] + 55)},${Math.min(255, accC[1] + 55)},${Math.min(255, accC[2] + 55)},${(0.84 * kIn).toFixed(3)})`;
      const kw = drawTrackedCenter(lyCtx, kicker, 0, -48, kTrk);
      // 2 gạch ngang kiến trúc cực mảnh 2 bên dòng kicker
      const barLen = 28 * kIn + u * 14;
      lyCtx.strokeStyle = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.42 * kIn).toFixed(3)})`;
      lyCtx.lineWidth = 1;
      lyCtx.beginPath();
      lyCtx.moveTo(-kw * 0.5 - 16 - barLen, -48); lyCtx.lineTo(-kw * 0.5 - 16, -48);
      lyCtx.moveTo(kw * 0.5 + 16, -48); lyCtx.lineTo(kw * 0.5 + 16 + barLen, -48);
      lyCtx.stroke();
    }

    const mTrk = lerp(5.0, 11.0, u) + outP * 5;
    const mScale = lerp(1.04, 1.00, inP) + state.vox * 0.012;
    lyCtx.save();
    lyCtx.translate(0, kicker ? 18 : 0);
    lyCtx.scale(mScale, mScale);
    lyCtx.font = '700 80px "Barlow Condensed", sans-serif';
    lyCtx.shadowColor = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.38 + state.vox * 0.30).toFixed(3)})`;
    lyCtx.shadowBlur = 22 + state.vox * 14;
    lyCtx.fillStyle = '#EEF5FF';
    drawTrackedCenter(lyCtx, main, 0, 0, mTrk);
    lyCtx.restore();
    lyCtx.restore();

    applyVocalLightSweep(lyCtx, lyCan.width, lyCan.height, u, state.vox, accC, 0.95);
  } else if (style === 'two-tier') {
    // PRE-CHORUS & CHORUS DẪN: bố cục 2 tầng tương phản (dòng dẫn mảnh nhỏ ở trên + từ khóa đậm nổi bên dưới + light-sweep)
    destY = H * 0.838;
    const kicker = (cue.kicker || '').toUpperCase();
    const main = (cue.main || cue.text).toUpperCase();
    const driftY = lerp(8, -4, u);

    lyCtx.translate(cx, midY + driftY);

    if (kicker) {
      const kTrk = lerp(5.5, 8.5, u);
      lyCtx.font = '400 18px "Inter", sans-serif';
      lyCtx.fillStyle = 'rgba(203, 218, 235, 0.72)';
      drawTrackedCenter(lyCtx, kicker, 0, -40, kTrk);
    }

    const mTrk = lerp(4.2, 8.8, u) + outP * 4;
    const mScale = lerp(1.035, 1.00, inP);
    lyCtx.save();
    lyCtx.translate(0, kicker ? 18 : 0);
    lyCtx.scale(mScale, mScale);
    lyCtx.font = '700 68px "Barlow Condensed", sans-serif';
    lyCtx.shadowColor = `rgba(${accC[0]},${accC[1]},${accC[2]},${(0.32 + state.vox * 0.25).toFixed(3)})`;
    lyCtx.shadowBlur = 18;
    lyCtx.fillStyle = `rgb(${Math.round(lerp(236, Math.min(255, accC[0] + 85), 0.38))},${Math.round(lerp(244, Math.min(255, accC[1] + 85), 0.38))},255)`;
    drawTrackedCenter(lyCtx, main, 0, 0, mTrk);
    lyCtx.restore();
    lyCtx.restore();

    applyVocalLightSweep(lyCtx, lyCan.width, lyCan.height, u, state.vox, accC, 0.85);
  } else {
    // VERSE TỐI GIẢN: thanh mảnh, giãn chữ chậm theo hơi thở, nhẹ nhàng không gắt ALL CAPS nặng nề
    destY = H * 0.832;
    const driftY = lerp(6, -3, u);
    const trk = lerp(3.6, 7.2, u) + outP * 3;
    const text = cue.text; // Giữ nguyên chữ thường/hoa tự nhiên tạo cảm giác thơ & điện ảnh

    lyCtx.translate(cx, midY + driftY);

    // Đường kẻ mảnh thở nhẹ phía trên
    const lineW = (32 + state.vox * 24) * inP;
    lyCtx.strokeStyle = 'rgba(226, 232, 240, 0.26)';
    lyCtx.lineWidth = 1;
    lyCtx.beginPath();
    lyCtx.moveTo(-lineW, -32); lyCtx.lineTo(lineW, -32);
    lyCtx.stroke();

    lyCtx.font = '400 34px "Inter", sans-serif';
    lyCtx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    lyCtx.shadowBlur = 12;
    lyCtx.fillStyle = 'rgba(232, 240, 248, 0.94)';
    drawTrackedCenter(lyCtx, text, 0, 4, trk);
    lyCtx.restore();

    applyVocalLightSweep(lyCtx, lyCan.width, lyCan.height, u, state.vox, accC, 0.45);
  }

  // Ghép từ offscreen lyric canvas lên HUD chính kèm Focus-In / Blur-Dissolve quang học
  ctx.save();
  ctx.globalAlpha = alpha;
  if (blurPx > 0.25) ctx.filter = `blur(${blurPx.toFixed(2)}px)`;
  ctx.drawImage(lyCan, 0, destY - midY);
  ctx.restore();
}

function measureTracked(ctx, str, tracking) {
  const chars = [...str];
  let w = 0;
  for (let i = 0; i < chars.length; i++) w += ctx.measureText(chars[i]).width;
  return w + tracking * Math.max(0, chars.length - 1);
}

function drawTrackedTextLeft(ctx, str, x0, y, tracking) {
  const chars = [...str];
  let x = x0;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += ctx.measureText(chars[i]).width + tracking;
  }
}

/* ---------- Nạp dữ liệu & khởi chạy ---------- */
let man, sig, lyrics, sections, gfx;

async function init() {
  await Promise.all([
    document.fonts.load('400 96px Anton'),
    document.fonts.load('600 64px "Barlow Condensed"'),
    document.fonts.load('700 72px "Barlow Condensed"'),
    document.fonts.load('400 13px "JetBrains Mono"'),
    document.fonts.load('400 17px Inter'),
    document.fonts.load('600 32px Inter'),
  ]);
  await document.fonts.ready;

  const base = `/labs/mv-abstract/data/${slug}`;
  [man, sig, lyrics, sections] = await Promise.all([
    fetchJson(`${base}/manifest.json`),
    fetchJson(`${base}/signals.json`),
    fetchJson(`${base}/lyrics.json`),
    fetchJson(`${base}/sections.json`),
  ]);

  const rate = sig.rate;
  const subRaw = unpack(sig.sub, sig.scale);
  const bassRaw = unpack(sig.bass, sig.scale);
  const energyRaw = unpack(sig.energy, sig.scale);
  const onsetRaw = unpack(sig.onset, sig.scale);
  const kickRaw = sig.kick ? unpack(sig.kick, sig.scale) : onsetRaw;
  const voxRaw = unpack(sig.vox, sig.scale);
  const voxCentRaw = unpack(sig.voxCent, sig.scale);

  // Tách 2 tốc độ: mượt có trọng lượng cho không gian + nhạy gọn đàn hồi cho kick/drop!
  sig.subF = iir(subRaw, rate, 0.055, 0.28);
  sig.bassF = iir(bassRaw, rate, 0.065, 0.32);
  sig.energyF = iir(energyRaw, rate, 0.14, 0.52);
  sig.kickF = iir(kickRaw, rate, 0.015, 0.19);
  sig.voxF = iir(voxRaw, rate, 0.06, 0.28);
  sig.voxCentF = iir(voxCentRaw, rate, 0.18, 0.50);

  // Pha tích luỹ: tăng tốc rõ rệt khi vào Drop 0:45+ nhưng vẫn 100% seekable
  const energyBoost = new Float32Array(sig.frames);
  for (let i = 0; i < sig.frames; i++) {
    energyBoost[i] = sig.energyF[i] * 0.6 + sig.subF[i] * 0.4 + sig.kickF[i] * 0.55;
  }
  sig.cumSpin = integrate(energyBoost, rate, 0.24, 1.55);
  sig.cumDrift = integrate(energyBoost, rate, 0.36, 2.35);
  sig.cumOrbit = integrate(sig.energyF, rate, 0.065, 0.24);

  gfx = buildThreeScene(man.seed || 73129);
  renderAt(0);

  if (!RENDER) setupPreviewUI();
  return {
    slug,
    duration: sig.duration,
    bpm: sig.bpm,
    cues: lyrics.cues.length,
    timingStatus: lyrics.timingStatus || man.timingStatus || 'aligned-stem',
  };
}

function moodForSection(sec) {
  if (!sec) return MOODS.verse;
  if (sec.mood && MOODS[sec.mood]) return MOODS[sec.mood];
  if (sec.id === 'v2') return MOODS.verse2;
  if (/^drop/.test(sec.id)) return MOODS.drop;
  if (/^c/.test(sec.id)) return MOODS.chorus;
  if (/^p/.test(sec.id)) return MOODS.pre;
  if (/^out/.test(sec.id)) return MOODS.outro;
  return MOODS.verse;
}

function getSectionAndMood(t) {
  const list = sections.sections;
  let idx = list.length - 1;
  for (let i = 0; i < list.length; i++) {
    if (t >= list[i].start && t < list[i].end) { idx = i; break; }
  }
  const cur = list[idx];
  const curMood = moodForSection(cur);
  // Chuyển mood nhanh gọn hơn khi lao vào Drop (0.75s) và êm dịu khi qua đoạn lắng (1.6s)
  const trans = cur.mood === 'drop' ? 0.75 : 1.6;
  if (idx > 0 && t - cur.start < trans) {
    const prevMood = moodForSection(list[idx - 1]);
    return { sec: cur, mood: blendMoods(prevMood, curMood, smooth((t - cur.start) / trans)) };
  }
  return { sec: cur, mood: curMood };
}

function getBeatPulse(t) {
  const b = sig.beats;
  if (!b || !b.length) return 0;
  let lo = 0, hi = b.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (b[m] <= t) lo = m + 1; else hi = m - 1;
  }
  const prev = hi >= 0 ? b[hi] : -10;
  const dt = t - prev;
  return dt >= 0 && dt < 0.34 ? Math.exp(-dt * 8.0) : 0;
}

function getRecentDrops(t) {
  const out = [];
  for (let i = sig.drops.length - 1; i >= 0; i--) {
    const d = sig.drops[i];
    if (d.t <= t && t - d.t < 2.2) out.push({ dt: t - d.t, strength: d.strength, idx: i, t: d.t });
    if (out.length >= 6) break;
  }
  return out;
}

/* ---------- Hàm render thuần theo thời gian t ---------- */
function renderAt(t) {
  t = clamp(t, 0, sig.duration);
  const rate = sig.rate;
  const sub = sampleAt(sig.subF, rate, t);
  const bass = sampleAt(sig.bassF, rate, t);
  const energy = sampleAt(sig.energyF, rate, t);
  const kick = sampleAt(sig.kickF, rate, t);
  const vox = sampleAt(sig.voxF, rate, t);
  const voxCent = sampleAt(sig.voxCentF, rate, t);
  const spin = sampleAt(sig.cumSpin, rate, t);
  const drift = sampleAt(sig.cumDrift, rate, t);
  const orbitAngle = sampleAt(sig.cumOrbit, rate, t);

  const { sec, mood } = getSectionAndMood(t);
  const beatPulse = getBeatPulse(t);
  const recentDrops = getRecentDrops(t);
  const monumentFocus = getMonumentFocus(lyrics.cues, t);

  // Xung mạnh kết hợp từ kick + beat + drop thực tế
  const liveKick = clamp(kick * 0.75 + beatPulse * 0.35 * (0.3 + energy * 0.9));
  let dropFlash = 0;
  let activeBolt = null;
  for (const d of recentDrops) {
    if (d.dt < 0.38) {
      const f = Math.exp(-d.dt * 8.2) * d.strength;
      if (f > dropFlash) dropFlash = f;
      if (d.strength > 0.74 && d.dt < 0.22 && !activeBolt) activeBolt = d;
    }
  }
  const masterFade = smooth(t / 1.4) * smooth((sig.duration - t) / 2.4);

  const {
    composer, bloomPass, scene, camera,
    skyUniforms, terrainUniforms, pUniforms,
    coreGroup, solidGeo, solidBase, solidUniforms,
    wireGeo, wireBasePos, wireUniforms, outerWire, shockRings,
  } = gfx;

  // Selective Bloom thở có kiểm soát theo kick/drop (không cháy trắng khối lõi)
  scene.fog.density = mood.fogDensity;
  bloomPass.strength = Math.min(0.82, (mood.bloomStr * 0.82 + liveKick * 0.22 + dropFlash * 0.18)) * (1 - monumentFocus * 0.35) * masterFade;

  skyUniforms.uTime.value = t;
  skyUniforms.uSpin.value = spin;
  skyUniforms.uBgDeep.value.set(...mood.bgDeep);
  skyUniforms.uBgMist.value.set(...mood.bgMist);
  skyUniforms.uPrimary.value.set(...mood.primary);
  skyUniforms.uAccent.value.set(...mood.accent);
  skyUniforms.uEnergy.value = energy * mood.intensity;
  skyUniforms.uKick.value = liveKick * (0.4 + mood.dropEnergy * 0.8);
  skyUniforms.uFlash.value = dropFlash * (1 - monumentFocus * 0.35);

  terrainUniforms.uDrift.value = drift;
  terrainUniforms.uSub.value = sub;
  terrainUniforms.uKick.value = liveKick * (0.35 + mood.dropEnergy * 0.85);
  terrainUniforms.uSeismic.value = mood.seismic;
  terrainUniforms.uFogDensity.value = mood.fogDensity;
  terrainUniforms.uBgDeep.value.set(...mood.bgDeep);
  terrainUniforms.uPrimary.value.set(...mood.primary);
  terrainUniforms.uIvory.value.set(...mood.ivory);
  terrainUniforms.uAccent.value.set(...mood.accent);
  terrainUniforms.uFlash.value = dropFlash;

  pUniforms.uSpin.value = spin;
  pUniforms.uTime.value = t;
  pUniforms.uBass.value = bass;
  pUniforms.uKick.value = liveKick * (0.3 + mood.dropEnergy * 0.9);
  pUniforms.uEnergy.value = energy * mood.intensity;
  pUniforms.uFogDensity.value = mood.fogDensity * 1.02;
  pUniforms.uPrimary.value.set(...mood.primary);
  pUniforms.uAccent.value.set(...mood.accent);
  pUniforms.uIvory.value.set(...mood.ivory);

  // Lõi cầu obsidian & khung đa diện: phản ứng MẠNH theo CẢ vocal LẪN kick/sub (không đứng yên ở 0:45+!)
  const coreDrive = Math.max(vox * 0.85, energy * 0.92, liveKick * 0.95);
  const morphAmp = 0.055 + vox * 0.11 + sub * 0.14 + liveKick * 0.16 * (0.45 + mood.dropEnergy * 0.75);
  const morphFreq = 1.2 + mood.dropEnergy * 0.55;
  const sArr = solidGeo.attributes.position.array;
  for (let i = 0; i < sArr.length; i += 3) {
    const bx = solidBase[i], by = solidBase[i + 1], bz = solidBase[i + 2];
    const n1 = Math.sin(bx * morphFreq + spin * 0.95) * Math.cos(by * morphFreq - t * 1.45) * Math.sin(bz * morphFreq + drift * 0.65);
    const n2 = Math.cos((bx + by) * 1.8 - spin * 1.4) * 0.35 * mood.dropEnergy;
    const d = 1.0 + (n1 + n2) * morphAmp;
    sArr[i] = bx * d; sArr[i + 1] = by * d; sArr[i + 2] = bz * d;
  }
  solidGeo.attributes.position.needsUpdate = true;
  solidGeo.computeVertexNormals();

  const wArr = wireGeo.attributes.position.array;
  for (let i = 0; i < wArr.length; i += 3) {
    const bx = wireBasePos[i], by = wireBasePos[i + 1], bz = wireBasePos[i + 2];
    const n = Math.sin(bx * 1.15 + spin * 0.95) * Math.cos(by * 1.15 - t * 1.45) * Math.sin(bz * 1.15 + drift * 0.65);
    const d = 1.0 + n * (morphAmp * 1.22);
    wArr[i] = bx * d; wArr[i + 1] = by * d; wArr[i + 2] = bz * d;
  }
  wireGeo.attributes.position.needsUpdate = true;

  // Co giãn đàn hồi rõ nét theo nhịp kick ở cao trào; thu nhỏ & giảm opacity ~28% khi chữ VIOLENT STORM bật ra
  const coreScale = (0.94 + bass * 0.14 + liveKick * 0.24 * (0.4 + mood.dropEnergy * 0.8) + vox * 0.08) * lerp(1.0, 0.70, monumentFocus);
  const coreDim = lerp(1.0, 0.28, monumentFocus);
  coreGroup.scale.setScalar(coreScale);
  coreGroup.rotation.y = spin * (0.28 + mood.dropEnergy * 0.26);
  coreGroup.rotation.x = Math.sin(t * 0.28 + spin * 0.18) * (0.20 + mood.dropEnergy * 0.18) + (voxCent - 0.5) * 0.16;
  coreGroup.rotation.z = Math.cos(spin * 0.22) * 0.12 * mood.dropEnergy;
  coreGroup.position.y = 1.15 + Math.sin(t * 0.45) * 0.26 + liveKick * 0.22 * mood.dropEnergy;

  // Khung ngoài bung nhẹ tách khỏi lõi trên mỗi cú kick!
  outerWire.scale.setScalar(1.0 + liveKick * 0.13 * (0.35 + mood.dropEnergy * 0.8));

  solidUniforms.uRimColor.value.set(...mood.primary);
  solidUniforms.uAccent.value.set(...mood.accent);
  solidUniforms.uDrive.value = coreDrive;
  solidUniforms.uKick.value = liveKick * (0.4 + mood.dropEnergy * 0.85);
  solidUniforms.uDim.value = coreDim * masterFade;

  const wireCol = blendVec3(mood.primary, mood.ivory, 0.45 + coreDrive * 0.40);
  wireUniforms.uColor.value.set(...wireCol);
  wireUniforms.uOpacity.value = (0.44 + coreDrive * 0.44) * coreDim * masterFade;
  wireUniforms.uGlow.value = (0.92 + coreDrive * 0.52 + liveKick * 0.48) * lerp(1.0, 0.50, monumentFocus);

  // 6 Vòng sóng xung kích 3D thanh mảnh loang qua mặt núi trên từng cú drop
  for (let i = 0; i < shockRings.length; i++) {
    const sr = shockRings[i];
    const d = recentDrops[i];
    if (d && d.strength > 0.54) {
      const p = d.dt / 2.05;
      const radius = 2.8 + easeOut3(p) * 32.0;
      sr.mesh.scale.set(radius, 1, radius);
      sr.mesh.position.y = -2.1 + (1 - p) * 1.3;
      sr.mat.uniforms.uFogDensity.value = mood.fogDensity;
      sr.mat.uniforms.uOpacity.value = Math.pow(1 - clamp(p), 1.65) * (0.58 + 0.28 * mood.dropEnergy) * d.strength * (1 - monumentFocus * 0.45) * masterFade;
      const rc = d.idx % 2 === 0 ? mood.primary : mood.accent;
      sr.mat.uniforms.uColor.value.set(...rc);
    } else {
      sr.mat.uniforms.uOpacity.value = 0;
    }
  }

  // Đạo diễn góc máy đa hồi: trôi chậm ở Verse, lao gần & quét quỹ đạo năng động + FOV pump theo kick ở Drop!
  const az = -0.35 + orbitAngle * (1.2 + mood.orbitMul * 0.55) + Math.sin(t * 0.14) * 0.25;
  const dist = mood.camDist - liveKick * 0.85 * mood.dropEnergy + Math.cos(t * 0.16) * 0.9 + monumentFocus * 1.4;
  const camY = mood.camY + Math.sin(t * 0.22) * (0.85 + mood.dropEnergy * 0.65);
  camera.position.set(Math.sin(az) * dist, camY, Math.cos(az) * dist);
  camera.lookAt(0, 0.72, 0);
  // Nghiêng máy điện ảnh cực mượt (Dutch roll ±3.2°) khi cao trào drop
  camera.rotation.z += Math.sin(orbitAngle * 1.6) * 0.055 * mood.dropEnergy;
  camera.fov = 44 + energy * 3.0 + liveKick * 3.8 * (0.25 + mood.dropEnergy * 0.9);
  camera.updateProjectionMatrix();

  composer.render();

  // --- Lớp 2D: Bottom Vignette + Minimal HUD + Tia sét + Word-Synced Lyrics ---
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = masterFade;

  const state = { sub, bass, energy, kick: liveKick, vox, voxCent };

  if (activeBolt && (mood.dropEnergy > 0.45 || mood.intensity > 0.75)) {
    const boltAlpha = Math.pow(1 - activeBolt.dt / 0.22, 1.4) * activeBolt.strength * 0.90;
    const bSeed = (man.seed || 73129) + activeBolt.idx * 997;
    const rBolt = mulberry32(bSeed);
    const sx = W * (0.12 + rBolt() * 0.76);
    const ex = sx + (rBolt() - 0.5) * 300;
    const ey = H * (0.45 + rBolt() * 0.24);
    drawLightningBolt(ctx, bSeed + 13, sx, 0, ex, ey, boltAlpha, mood.accRgb.map(Math.round));
  }

  drawBackdropVignetteAndMinimalHUD(t, state, mood, sig, sec ? sec.label : mood.label, beatPulse, monumentFocus);

  const cue = findCueAt(lyrics.cues, t);
  drawArtisticLyrics(t, cue, state, mood);

  ctx.restore();
}

/* ---------- Interactive Preview & Timing Editor ---------- */
function setupPreviewUI() {
  const stage = document.getElementById('stage');
  const audio = document.getElementById('audio');
  const playBtn = document.getElementById('playBtn');
  const scrub = document.getElementById('scrub');
  const timeTxt = document.getElementById('timeTxt');
  const cueInfo = document.getElementById('cueInfo');
  const secBtns = document.getElementById('secBtns');
  const dlBtn = document.getElementById('dlBtn');

  audio.src = `/${man.audio.master}`;
  scrub.max = String(sig.duration);

  function fitStage() {
    const availW = window.innerWidth - 24;
    const availH = window.innerHeight - 124;
    const s = Math.min(availW / W, availH / H);
    stage.style.transform = `scale(${s})`;
    stage.style.width = `${W}px`;
    stage.style.height = `${H}px`;
    stage.style.marginLeft = `${(W * (s - 1)) / 2}px`;
    stage.style.marginTop = `${(H * (s - 1)) / 2}px`;
  }
  fitStage();
  window.addEventListener('resize', fitStage);

  sections.sections.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'sec-btn';
    b.textContent = s.id.toUpperCase();
    b.title = `${s.label} (${s.start.toFixed(1)}s)`;
    b.onclick = () => { audio.currentTime = s.start; renderAt(s.start); updateUI(s.start); };
    secBtns.appendChild(b);
  });

  let selectedCueIdx = 0;
  const fmt = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}`;

  function updateUI(t) {
    scrub.value = String(t);
    timeTxt.textContent = `${fmt(t)} / ${fmt(sig.duration)}`;
    const active = findCueAt(lyrics.cues, t);
    if (active) selectedCueIdx = lyrics.cues.indexOf(active);
    const c = lyrics.cues[selectedCueIdx];
    if (c) {
      const cls = c.status === 'verified' ? 'tag-ok' : 'tag-draft';
      cueInfo.innerHTML = `<span class="${cls}">[${c.status}]</span> #${selectedCueIdx + 1}/${lyrics.cues.length} <strong>${c.id}</strong> (${c.start.toFixed(2)}s → ${c.end.toFixed(2)}s): "${c.text}"`;
    }
  }

  function downloadLyrics() {
    lyrics.timingStatus = lyrics.cues.every((c) => c.status === 'verified') ? 'verified' : 'aligned-stem';
    const blob = new Blob([JSON.stringify(lyrics, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lyrics.json';
    a.click();
  }
  dlBtn.onclick = downloadLyrics;

  playBtn.onclick = () => {
    if (audio.paused) { audio.play(); playBtn.textContent = 'Pause (Space)'; }
    else { audio.pause(); playBtn.textContent = 'Play (Space)'; }
  };
  scrub.oninput = () => {
    const t = parseFloat(scrub.value);
    audio.currentTime = t;
    renderAt(t);
    updateUI(t);
  };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); playBtn.click(); }
    else if (e.key === 'ArrowRight') { audio.currentTime = Math.min(sig.duration, audio.currentTime + 2); renderAt(audio.currentTime); updateUI(audio.currentTime); }
    else if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 2); renderAt(audio.currentTime); updateUI(audio.currentTime); }
    else if (e.key === 'ArrowDown') { selectedCueIdx = Math.min(lyrics.cues.length - 1, selectedCueIdx + 1); updateUI(audio.currentTime); }
    else if (e.key === 'ArrowUp') { selectedCueIdx = Math.max(0, selectedCueIdx - 1); updateUI(audio.currentTime); }
    else if (e.key.toLowerCase() === 's') { const c = lyrics.cues[selectedCueIdx]; if (c) { const d = audio.currentTime - c.start; c.start = Number(audio.currentTime.toFixed(2)); if (c.wt) c.wt = c.wt.map((w) => Number((w + d).toFixed(2))); renderAt(audio.currentTime); updateUI(audio.currentTime); } }
    else if (e.key.toLowerCase() === 'e') { const c = lyrics.cues[selectedCueIdx]; if (c) { c.end = Number(audio.currentTime.toFixed(2)); renderAt(audio.currentTime); updateUI(audio.currentTime); } }
    else if (e.key.toLowerCase() === 'v') { const c = lyrics.cues[selectedCueIdx]; if (c) { c.status = c.status === 'verified' ? 'aligned' : 'verified'; updateUI(audio.currentTime); } }
    else if (e.key.toLowerCase() === 'd') { downloadLyrics(); }
  });

  function loop() {
    if (!audio.paused) {
      renderAt(audio.currentTime);
      updateUI(audio.currentTime);
    }
    requestAnimationFrame(loop);
  }
  updateUI(0);
  requestAnimationFrame(loop);
}

window.renderAt = renderAt;
window.mvReady = init();
