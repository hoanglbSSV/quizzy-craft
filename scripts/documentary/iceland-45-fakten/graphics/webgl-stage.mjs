import * as THREE from 'three';

const WIDTH = 1536;
const HEIGHT = 864;
const slots = [];
let stamp = 0;
let stage;

export const clamp = value => Math.max(0, Math.min(1, value));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = t => {
  const p = clamp(t);
  return p * p * (3 - 2 * p);
};

function makeStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
  renderer.setSize(WIDTH, HEIGHT, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const target = new THREE.WebGLRenderTarget(WIDTH, HEIGHT, {
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    depthTexture: new THREE.DepthTexture(WIDTH, HEIGHT, THREE.UnsignedIntType),
  });
  const screen = new THREE.Scene();
  const uniforms = {
    film: { value: target.texture }, depths: { value: target.depthTexture },
    focus: { value: 10 }, nearPlane: { value: 0.1 }, farPlane: { value: 100 },
    aperture: { value: 0.8 }, pixel: { value: new THREE.Vector2(1 / WIDTH, 1 / HEIGHT) },
  };
  const material = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms,
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D film, depths;
      uniform vec2 pixel;
      uniform float focus, aperture, nearPlane, farPlane;
      void main() {
        float d = texture2D(depths, coord).r;
        float meters = (nearPlane * farPlane) / (farPlane - (farPlane - nearPlane) * d);
        float blur = clamp(abs(meters - focus) / max(meters, 1.) * aperture * 4.0, 0., 2.9);
        vec2 r = blur * pixel;
        vec3 light = texture2D(film, coord).rgb * .40;
        light += texture2D(film, coord + vec2(r.x, 0.)).rgb * .12;
        light += texture2D(film, coord - vec2(r.x, 0.)).rgb * .12;
        light += texture2D(film, coord + vec2(0., r.y)).rgb * .12;
        light += texture2D(film, coord - vec2(0., r.y)).rgb * .12;
        light += texture2D(film, coord + r).rgb * .06;
        light += texture2D(film, coord - r).rgb * .06;
        vec2 edge = (coord - .5) * vec2(1.04, 1.28);
        light *= 1. - .34 * smoothstep(.18, .82, length(edge));
        gl_FragColor = vec4(light, 1.);
        #include <colorspace_fragment>
      }`,
  });
  screen.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  return { renderer, target, screen, canvasCamera: new THREE.Camera(), uniforms };
}

function canvasFor(root) {
  let slot = slots.find(item => item.canvas.parentNode === root);
  if (!slot && slots.length < 3) {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    slot = { canvas, context: canvas.getContext('2d', { alpha: false }), stamp: 0 };
    slots.push(slot);
  }
  if (!slot) slot = slots.reduce((oldest, item) => (oldest.stamp < item.stamp ? oldest : item));
  if (slot.canvas.parentNode !== root) root.prepend(slot.canvas);
  slot.stamp = ++stamp;
  return slot;
}

export function drawStage(root, scene, camera, focus, aperture = 0.72) {
  stage ??= makeStage();
  const { renderer, screen, target, canvasCamera, uniforms } = stage;
  uniforms.focus.value = focus;
  uniforms.nearPlane.value = camera.near;
  uniforms.farPlane.value = camera.far;
  uniforms.aperture.value = aperture;
  renderer.setRenderTarget(target);
  renderer.render(scene, camera);
  renderer.setRenderTarget(null);
  renderer.render(screen, canvasCamera);
  canvasFor(root).context.drawImage(renderer.domElement, 0, 0);
}

export function lighting(scene, extent, position, strength = 2.8) {
  scene.add(new THREE.HemisphereLight(0xb1d0e8, 0x233040, 1.62));
  const key = new THREE.DirectionalLight(0xffd7b0, strength);
  key.position.set(...position);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 0.3, far: 85 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00022;
  key.shadow.normalBias = 0.025;
  scene.add(key);
  scene.add(key.target);
  return key;
}
