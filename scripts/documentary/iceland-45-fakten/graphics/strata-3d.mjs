import * as THREE from 'three';
import { clamp, drawStage, lighting, mix, smooth } from './webgl-stage.mjs';
import { addText, makeRule, revealWords } from './editorial.mjs';

const basalt = [0x6c777d, 0x454956, 0x4e6374, 0x313745, 0x544c4c, 0x283746];
const depths = [0, .19, .51, .83, 1.19, 1.72, 2.37];
const width = 6.5;
const depth = 7.2;
const lavaColor = 0xed7938;
let models;

function elevation(x, z) {
  return .49 + Math.sin(x * .52 + z * .73) * .21 + Math.cos(z * 1.27 - x * .87) * .12
    + Math.sin(x * 1.68 + z * 2.09) * .068 + Math.sin(x * 3.63 + z * 3.29) * .030;
}

function fissure(z, level) {
  return .43 + Math.sin(z * 1.34 + level * .55) * .11 + Math.sin(z * 3.7 - level) * .075;
}

function rockMaterial(color, ice) {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: ice ? .49 : .95, metalness: ice ? .05 : .02 });
  mat.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rocks;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nrocks = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rocks;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = fract(sin(dot(floor(rocks * 94.), vec3(53.3, 21.8, 31.2))) * 45137.2);
        float lamina = smoothstep(.62, .96, sin(rocks.y * 77. + sin(rocks.x * 8. + rocks.z * 7.) * 1.5));
        diffuseColor.rgb *= .88 + grain * .14 + lamina * .16;
      `);
  };
  return mat;
}

function slab(side, level, ice = false) {
  const geometry = new THREE.BoxGeometry(1, 1, depth, 38, 2, 44);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    const q = side > 0 ? p.getX(i) + .5 : .5 - p.getX(i);
    const inner = ice ? 1.55 + .27 * Math.sin(z * 1.2) : fissure(z, level);
    const x = side * mix(inner, ice ? 5.65 : width, q);
    const top = elevation(x, z);
    const variance = .042 * Math.sin(x * 3.2 + z * 2.5 + level) + .034 * Math.cos(x * 1.1 - z * 4);
    let bottom, upper;
    if (ice) {
      bottom = top + .015;
      upper = bottom + .10 + .18 * Math.sin(Math.PI * q) * (.76 + .24 * Math.cos(z));
    } else {
      bottom = top - depths[level + 1] + variance;
      upper = top - depths[level] + variance;
    }
    p.setXYZ(i, x, mix(bottom, upper, p.getY(i) + .5), z);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, rockMaterial(ice ? 0xadcddf : basalt[level], ice));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

function heatSheet() {
  const geometry = new THREE.PlaneGeometry(18, 12, 64, 45);
  geometry.rotateX(-Math.PI / 2);
  const uniforms = { phase: { value: 0 }, heat: { value: new THREE.Color(lavaColor) } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `uniform float phase; varying vec2 uvw;
      void main(){ uvw=uv; vec3 p=position; p.y += .051*sin(17.*p.x+9.*p.z+phase*2.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform float phase; uniform vec3 heat; varying vec2 uvw;
      void main(){
        vec2 p=uvw; p.y+=phase*.021;
        float warp=sin(p.y*32.+sin(p.x*24.))* .23 + sin(p.x*11.-p.y*19.)*.52;
        float cells=sin(p.x*52.+warp*3.7)*sin(p.y*45.+warp*5.9);
        float veins=smoothstep(.52, .94, abs(cells)+.12*sin(p.x*143.+p.y*94.));
        float rip=smoothstep(.22,.79,abs(sin(p.y*18.+sin(p.x*10.)*2.1)));
        float edge=smoothstep(.0,.25,uvw.y)*(1.-smoothstep(.76,1.,uvw.y));
        vec3 solid=vec3(.028,.036,.047);
        vec3 hot=heat*(.36+veins*.65+rip*.23)+vec3(.34,.11,.02)*veins;
        gl_FragColor=vec4(mix(solid,hot,edge*(.23+.73*veins)),1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = -2.13;
  return { mesh, uniforms };
}

function makeModels() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a1825);
  scene.fog = new THREE.FogExp2(0x0a1825, .033);
  lighting(scene, 11, [-5.6, 7.3, 6.4], 3.9);
  const fill = new THREE.PointLight(0xff8030, 42, 10.5, 2.1);
  fill.position.set(.15, -1.1, 1.0);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x6aafe2, 1.95);
  rim.position.set(3, 6, -9);
  scene.add(rim);
  const blocks = [-1, 1].map(side => {
    const block = new THREE.Group();
    for (let layer = 0; layer < basalt.length; layer++) block.add(slab(side, layer));
    if (side > 0) block.add(slab(side, 0, true));
    scene.add(block);
    return block;
  });
  const heat = heatSheet();
  scene.add(heat.mesh);
  const hotMaterial = new THREE.MeshStandardMaterial({ color:0x93482d, emissive:lavaColor, emissiveIntensity:.73, roughness:.8 });
  const veins = Array.from({ length: 5 }, (_, i) => {
    const points = Array.from({ length: 6 }, (_, j) =>
      new THREE.Vector3(-.10 + .115 * i + .20 * Math.cos(i + j * 1.7), -2 + j * .30, 2.83 - i * .96 - j * .31));
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 38, .017 + (i % 2) * .012, 7, false), hotMaterial);
    scene.add(tube);
    return curve;
  });
  const spark = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 8), new THREE.MeshBasicMaterial({ color:0xffb780 }));
  const sparks = Array.from({ length: 12 }, () => { const ember = spark.clone(); scene.add(ember); return ember; });
  return { scene, fill, heat, blocks, veins, sparks, camera:new THREE.PerspectiveCamera(42,16/9,.035,60) };
}

const view = window.DOC_GFX;
view['strata-3d'] = {
  build(root, p) {
    root.dataset.wkScene = 'strata';
    const chapter = p.mode === 'chapter';
    const dive = p.mode === 'dive';
    const head = revealWords(root, p.heading, 140, chapter ? 616 : 158,
      `width:1480px;font:680 ${chapter ? 110 : 74}px/1 var(--family);letter-spacing:-.052em;color:#faecdb;text-shadow:0 5px 28px #090e14`);
    const key = addText(root, chapter ? 'KAPITEL 1 / WELTKOMPASS' : 'ISLAND / TEKTONIK', 144, chapter ? 559 : 102,
      'font:650 23px var(--family);letter-spacing:.20em;color:#ffc1a1;text-shadow:0 3px 12px #091219');
    const rule = makeRule(root, 144, chapter ? 606 : 267, chapter ? 365 : 286);
    if (chapter) addText(root, p.subtitle, 148, 746, 'font:450 38px var(--family);color:#e3e5e3;text-shadow:0 2px 15px #0a141e');
    const note = addText(root, 'Schematische Riftzone · Schichten nicht maßstabsgetreu', 145, 957,
      'font:490 21px var(--family);color:#d0e0ed;text-shadow:0 2px 8px #091219');
    const layers = !chapter && !dive ? [
      addText(root, 'BASALT / SCHICHTEN', 1510, 558, 'font:650 19px var(--family);color:#efe6d9;letter-spacing:.1em;text-shadow:0 3px 10px #000'),
      addText(root, 'WÄRME / AUFSTIEG', 158, 839, 'font:650 19px var(--family);color:#ffb27e;letter-spacing:.1em;text-shadow:0 3px 10px #000'),
    ] : [];
    return { root, p, head, rule, key, note, layers };
  },
  update(state, time, A, shot) {
    models ??= makeModels();
    const m = models, { p } = state;
    const elapsed = Math.max(0, time - shot.start);
    const q = clamp(elapsed / (shot.end - shot.start));
    const enter = smooth(clamp((q - .10) / .79));
    const dive = p.mode === 'dive';
    const chapter = p.mode === 'chapter';
    const open = dive ? mix(.27, .83, enter) : mix(.09, .59, smooth(q));
    m.blocks[0].position.x = -open;
    m.blocks[1].position.x = open;
    m.heat.uniforms.phase.value = elapsed;
    m.fill.intensity = 29 + Math.sin(elapsed * 2.2) * 9 + 10 * enter;
    m.sparks.forEach((ember, i) => {
      const r = (elapsed * .22 + .12 * i) % 1;
      ember.position.copy(m.veins[i % 5].getPoint(r));
      ember.scale.setScalar(.45 + .5 * Math.sin(r * Math.PI));
    });
    let target;
    if (dive) {
      m.camera.position.set(mix(2.3,.12,enter), mix(2.8,-.57,enter), mix(6.6,-.61,enter));
      target = new THREE.Vector3(mix(.07,.24,enter), mix(-.86,-.72,enter), mix(-1.36,-4.6,enter));
      m.camera.fov = mix(45, 56, enter);
    } else if (chapter) {
      m.camera.position.set(mix(-6.4,-4.2,q),mix(3.55,3.1,q),mix(8.4,7.5,q));
      target = new THREE.Vector3(.64,-.46,.25);
      m.camera.fov = 49;
    } else {
      m.camera.position.set(mix(7.9,4.7,q), mix(4.8,3.94,q), mix(11.7,10.5,q));
      target = new THREE.Vector3(0, -.46, .05);
      m.camera.fov = 47;
    }
    m.camera.updateProjectionMatrix();
    m.camera.lookAt(target);
    state.head(elapsed);
    state.rule((elapsed - .27) / 1.12);
    state.layers.forEach((label, i) => { label.style.opacity = smooth((elapsed - .9 - i * .44) / .8); });
    drawStage(state.root, m.scene, m.camera, m.camera.position.distanceTo(target), dive ? 1.4 : .6);
  },
};
