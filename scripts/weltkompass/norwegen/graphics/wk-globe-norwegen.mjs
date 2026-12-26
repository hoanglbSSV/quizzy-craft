// wk-globe-norwegen – Quả địa cầu 3D quay tới Na Uy + viền đất liền.
// Đã migrate sang dùng chung WebGL context qua `webgl-stage.mjs` (Giai đoạn 2 – không tạo WebGLRenderer riêng).
import * as THREE from 'three';
import mainland from '../../../../source/documentary/norwegen/norway-outline.json';
import { drawStage, getStage } from '../../../../documentary/profiles/weltkompass/graphics/webgl-stage.mjs';

const latLon = (longitude, latitude, radius = 1) => {
  const lon = THREE.MathUtils.degToRad(longitude);
  const lat = THREE.MathUtils.degToRad(latitude);
  return new THREE.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), -Math.cos(lat) * Math.sin(lon)).multiplyScalar(radius);
};

const outline = mainland.map((ring) => ring.map(([lon, lat]) => latLon(lon, lat, 1.001)));

window.DOC_GFX['wk-globe-norwegen'] = {
  build(root, _, A, shot) {
    root.style.background = 'radial-gradient(ellipse at 49% 48%, #101e31, #050912 67%)';
    const stars = document.createElement('canvas');
    stars.width = A.W;
    stars.height = A.H;
    stars.style.cssText = 'position:absolute;inset:0';
    root.append(stars);
    const sky = stars.getContext('2d');
    const rng = A.rng(1705);
    for (let i = 0; i < 135; i++) {
      sky.fillStyle = `rgba(174,201,226,${0.08 + rng() * 0.28})`;
      sky.fillRect(rng() * A.W, rng() * A.H, rng() > 0.8 ? 2 : 1, 1);
    }

    // Layer riêng cho canvas 3D (đặt giữa nền sao và lớp viền/chữ locator)
    const stageHost = document.createElement('div');
    stageHost.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    root.append(stageHost);

    const shared = getStage({ width: A.W, height: A.H });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, A.W / A.H, 0.015, 20);
    const map = new THREE.Texture(A.media(shot, 'earth'));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, shared.renderer.capabilities.getMaxAnisotropy());
    map.needsUpdate = true;
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(1, 108, 72),
      new THREE.MeshStandardMaterial({ map, roughness: 0.9 }),
    );
    scene.add(globe, new THREE.AmbientLight(0xb3caec, 1.15));
    const sun = new THREE.DirectionalLight(0xffefd5, 2.0);
    scene.add(sun);

    const air = new THREE.Mesh(new THREE.SphereGeometry(1.024, 80, 60), new THREE.ShaderMaterial({
      vertexShader: `varying vec3 viewNormal; varying vec3 viewPosition;
        void main() {
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          viewNormal = normalize(normalMatrix * normal);
          viewPosition = p.xyz;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `varying vec3 viewNormal; varying vec3 viewPosition;
        void main() {
          float edge = 1.0 - abs(dot(normalize(viewNormal), normalize(-viewPosition)));
          gl_FragColor = vec4(0.28, 0.61, 1.0, pow(edge, 4.0) * 0.44);
        }`,
      depthWrite: false, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    }));
    scene.add(air);

    const locator = document.createElement('canvas');
    locator.width = A.W;
    locator.height = A.H;
    locator.style.cssText = 'position:absolute;inset:0';
    root.append(locator);
    const label = document.createElement('div');
    label.textContent = 'Norwegen';
    label.style.cssText = `position:absolute;left:144px;bottom:129px;font:750 118px/1 ${A.titleFont};letter-spacing:-.06em;color:${A.pal.ink};text-shadow:0 6px 40px #04080e`;
    root.append(label);
    return { stageHost, scene, camera, sun, locator, label, ctx: locator.getContext('2d'), point: new THREE.Vector3() };
  },

  update(S, t, A, shot) {
    const progress = A.clamp((t - shot.start) / (shot.end - shot.start));
    const pan = A.ease('inOutSine', A.clamp(progress / 0.89));
    const zoom = A.ease('inOutSine', A.clamp((progress - 0.12) / 0.82));
    const lon = A.lerp(-81, 15.7, pan);
    const lat = A.lerp(16, 64.1, pan);
    S.camera.position.copy(latLon(lon, lat, A.lerp(4.05, 1.61, zoom)));
    S.camera.lookAt(0, 0, 0);
    S.camera.updateMatrixWorld();
    S.sun.position.copy(latLon(lon - 39, Math.min(83, lat + 12), 4));

    drawStage(S.stageHost, S.scene, S.camera, 2.0, {
      width: A.W,
      height: A.H,
      alpha: true,
      vignette: 0,
      exposure: 1.02,
      ibl: false,
    });

    const { ctx } = S;
    ctx.clearRect(0, 0, A.W, A.H);
    const reveal = A.ease('out', A.clamp((progress - 0.51) / 0.29));
    if (reveal > 0) {
      ctx.globalAlpha = reveal;
      ctx.strokeStyle = A.pal.accent;
      ctx.lineWidth = A.lerp(1.3, 3.4, zoom);
      ctx.lineJoin = 'round';
      ctx.shadowColor = A.pal.accent;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (const ring of outline) {
        let move = true;
        for (const world of ring) {
          if (S.camera.position.dot(world) <= 1) {
            move = true;
            continue;
          }
          const p = S.point.copy(world).project(S.camera);
          const x = (p.x + 1) * A.W / 2;
          const y = (1 - p.y) * A.H / 2;
          if (move) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          move = false;
        }
      }
      ctx.stroke();
    }
    const title = A.ease('out', A.clamp((progress - 0.69) / 0.24));
    S.label.style.opacity = title;
    S.label.style.transform = `translateY(${(1 - title) * 14}px)`;
  },
};
