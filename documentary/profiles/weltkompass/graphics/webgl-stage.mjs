// Sân khấu WebGL dùng chung (v3 – ACESFilmic + RoomEnvironment IBL + Optical Vignette, bỏ shader DOF 7-tap cũ).
// - Một WebGLRenderer/context duy nhất cho mọi shot 3D (tránh cạn WebGL context của Chrome).
// - Hỗ trợ kích thước tham số hóa ({ width, height }, mặc định 1920×1080 → chạy mượt cả 16:9 và 9:16).
// - Bật ACESFilmicToneMapping + PMREMGenerator/RoomEnvironment (IBL) để bề mặt địa hình/vật thể không bị "nhựa".
// - Gỡ bỏ hoàn toàn shader DOF 7-tap cũ gây mờ bẩn mép; thay bằng sương khí quyển mỏng + vignette quang học sạch.
// - UnrealBloomPass TẮT mặc định (chỉ bật nhẹ khi truyền `bloom: { strength, threshold, radius }`).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const DEFAULT_WIDTH = 1920;
const DEFAULT_HEIGHT = 1080;
const slots = [];
let stamp = 0;
let stage = null;

function makeStage(width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // IBL vật lý từ RoomEnvironment — giúp địa hình & vật thể có phản xạ môi trường tự nhiên
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();

  return {
    renderer,
    envTexture: envRT.texture,
    envRT,
    width,
    height,
    composer: null,
    bloomPass: null,
    renderPass: null,
  };
}

export function getStage({ width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT } = {}) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (!stage) {
    stage = makeStage(w, h);
    return stage;
  }
  if (stage.width !== w || stage.height !== h) {
    stage.renderer.setSize(w, h, false);
    if (stage.composer) stage.composer.setSize(w, h);
    if (stage.bloomPass) stage.bloomPass.setSize(w, h);
    stage.width = w;
    stage.height = h;
  }
  return stage;
}

function ensureComposer(st, scene, camera, bloomCfg) {
  if (!st.composer) {
    st.renderPass = new RenderPass(scene, camera);
    st.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(st.width, st.height),
      bloomCfg.strength ?? 0.16,
      bloomCfg.radius ?? 0.35,
      bloomCfg.threshold ?? 0.92,
    );
    const outputPass = new OutputPass();
    st.composer = new EffectComposer(st.renderer);
    st.composer.addPass(st.renderPass);
    st.composer.addPass(st.bloomPass);
    st.composer.addPass(outputPass);
  } else {
    st.renderPass.scene = scene;
    st.renderPass.camera = camera;
    st.bloomPass.strength = bloomCfg.strength ?? 0.16;
    st.bloomPass.radius = bloomCfg.radius ?? 0.35;
    st.bloomPass.threshold = bloomCfg.threshold ?? 0.92;
  }
  return st.composer;
}

function canvasFor(root, width, height, prepend = true) {
  let slot = slots.find((s) => s.canvas.parentNode === root);
  if (!slot && slots.length < 4) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    slot = { canvas, context: canvas.getContext('2d', { alpha: true }), stamp: 0 };
    slots.push(slot);
  }
  if (!slot) slot = slots.reduce((a, b) => (a.stamp < b.stamp ? a : b));
  if (slot.canvas.width !== width || slot.canvas.height !== height) {
    slot.canvas.width = width;
    slot.canvas.height = height;
  }
  if (slot.canvas.parentNode !== root) {
    if (prepend) root.prepend(slot.canvas);
    else root.append(slot.canvas);
  }
  slot.stamp = ++stamp;
  return slot;
}

function drawOpticalVignette(ctx, w, h, strength) {
  if (!(strength > 0)) return;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const r0 = Math.min(w, h) * 0.36;
  const r1 = Math.hypot(cx, cy) * 1.04;
  const grad = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(0.68, `rgba(8,10,12,${(strength * 0.25).toFixed(3)})`);
  grad.addColorStop(1, `rgba(6,8,10,${strength.toFixed(3)})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

/**
 * Render scene 3D lên sân khấu WebGL dùng chung rồi chép sang canvas 2D của shot.
 * Giữ tương thích ngược 100%:
 *   drawStage(root, scene, camera, focus, 0.86)
 *   drawStage(root, scene, camera, focus, { width, height, exposure, envIntensity, vignette, bloom, alpha, prepend })
 */
export function drawStage(root, scene, camera, focus = 10, apertureOrOptions = 0.72) {
  void focus; // giữ chữ ký tương thích ngược (đã bỏ DOF 7-tap gây mờ bẩn mép)
  const opts = typeof apertureOrOptions === 'object' && apertureOrOptions !== null
    ? apertureOrOptions
    : {};
  const width = opts.width ?? DEFAULT_WIDTH;
  const height = opts.height ?? DEFAULT_HEIGHT;
  const exposure = opts.exposure ?? 1.06;
  const envIntensity = opts.envIntensity ?? 0.42;
  const vignette = opts.vignette ?? (opts.alpha ? 0 : 0.22);
  const alpha = Boolean(opts.alpha);
  const prepend = opts.prepend ?? true;

  const st = getStage({ width, height });
  const { renderer } = st;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, alpha ? 0 : 1);

  if (opts.ibl !== false && !scene.environment) {
    scene.environment = st.envTexture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = envIntensity;
  }

  if (camera?.isPerspectiveCamera) {
    const aspect = width / height;
    if (Math.abs(camera.aspect - aspect) > 1e-4) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
  }

  if (opts.bloom) {
    const composer = ensureComposer(st, scene, camera, typeof opts.bloom === 'object' ? opts.bloom : {});
    composer.render();
  } else {
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  }

  const slot = canvasFor(root, width, height, prepend);
  if (alpha) slot.context.clearRect(0, 0, width, height);
  slot.context.drawImage(renderer.domElement, 0, 0);
  if (!alpha && vignette > 0) drawOpticalVignette(slot.context, width, height, vignette);
}

export function lighting(scene, extent, position, strength = 2.6) {
  scene.add(new THREE.HemisphereLight(0xdce8f2, 0x3b444c, 1.15));
  const key = new THREE.DirectionalLight(0xfff1dc, strength);
  key.position.set(...position);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -extent,
    right: extent,
    top: extent,
    bottom: -extent,
    near: 0.3,
    far: 85,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00022;
  key.shadow.normalBias = 0.025;
  scene.add(key, key.target);
  return key;
}
