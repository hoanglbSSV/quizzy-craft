// FAST FOOD – Cái giá của sự tiện lợi · demo 30s đầu (cảnh 01 + 02), 1920×1080, 30fps.
// renderAt(t) là hàm thuần của thời gian: tua tới đâu dựng đúng tới đó (render qua tools/render.mjs, đồng hồ ảo).
import { buildScene1 } from './scene1.js';
import { buildScene2 } from './scene2.js';
import { renderSfx } from './sfx.js';
import { C } from './art.js';
import { E, prog, makeCue, el, tint } from './motion.js';

const params = new URLSearchParams(location.search);
const rendering = Boolean(window.__RENDER);
document.body.classList.toggle('rendering', rendering);
const svg = document.querySelector('#svg');
const viewport = document.querySelector('#viewport');
const playBtn = document.querySelector('#play');
const scrub = document.querySelector('#scrub');
const timeOut = document.querySelector('#time');

let data, total, scenes = [], layers, cur = Number(params.get('t') || 0), origin = 0, raf;

function loadData() {
  const path = params.get('data') || 'promo/fast-food/fast-food-demo.js';
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = new URL(path, new URL('../../', import.meta.url));
    s.onload = () => (window.QUIZ_DATA ? ok(window.QUIZ_DATA) : fail(new Error('Dữ liệu không hợp lệ: ' + path)));
    s.onerror = () => fail(new Error('Chạy node promo/fast-food/tools/prepare-data.mjs để tạo ' + path));
    document.head.append(s);
  });
}

function buildBackground(defs, root) {
  const grad = el('radialGradient', { id: 'bg-grad', cx: '50%', cy: '46%', r: '75%' }, defs);
  const s0 = el('stop', { offset: '0%' }, grad), s1 = el('stop', { offset: '100%' }, grad);
  const glowG = el('radialGradient', { id: 'glow-grad' }, defs);
  const g0 = el('stop', { offset: '0%' }, glowG); el('stop', { offset: '100%', 'stop-opacity': 0 }, glowG);
  const vig = el('radialGradient', { id: 'vig-grad', r: '72%' }, defs);
  el('stop', { offset: '55%', 'stop-color': '#000', 'stop-opacity': 0 }, vig);
  el('stop', { offset: '100%', 'stop-color': '#000', 'stop-opacity': 0.6 }, vig);
  el('rect', { width: 1920, height: 1080, fill: 'url(#bg-grad)' }, root);
  const glow = el('ellipse', { cx: 960, cy: 560, rx: 700, ry: 560, fill: 'url(#glow-grad)' }, root);
  return { s0, s1, g0, glow };
}

function renderAt(t) {
  t = Math.max(0, Math.min(total, t));
  const [s1, s2] = scenes;
  // không khí: hồi 1 navy ấm → hồi 2 xanh xám, đèn cảnh báo đỏ
  const mood = E.inOut(prog(t, s2.T.but, 1.0));
  const r1 = s1.update(t);
  const r2 = s2.update(t);
  const warn = r2.warn || 0;
  layers.bg.s0.setAttribute('stop-color', tint(C.navyLt, C.slateLt, mood));
  layers.bg.s1.setAttribute('stop-color', tint(C.night, C.slateNight, mood));
  layers.bg.g0.setAttribute('stop-color', mood < 0.5 ? C.orange : C.warn);
  layers.bg.g0.setAttribute('stop-opacity', (0.2 * (1 - mood) + 0.22 * warn).toFixed(3));
  layers.bg.glow.setAttribute('cx', 960 + 330 * mood);
  layers.bg.glow.setAttribute('cy', 560 - 80 * mood);
  layers.vignette.style.opacity = (0.55 + 0.45 * mood).toFixed(3);
  const [dx, dy] = r1.shake || [0, 0];
  layers.cam.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
}

function fit() {
  const s = Math.min(viewport.clientWidth / 1920, viewport.clientHeight / 1080);
  svg.style.transform = `translate(-50%, -50%) scale(${s})`;
}
function show() {
  renderAt(cur);
  if (!rendering) { scrub.value = cur; timeOut.value = cur.toFixed(2) + ' / ' + total.toFixed(2) + ' s'; }
}
function pause() { cancelAnimationFrame(raf); raf = undefined; playBtn.textContent = 'Play'; }
function tick(now) {
  cur = Math.min(total, (now - origin) / 1000);
  show();
  if (cur < total) raf = requestAnimationFrame(tick); else pause();
}
function play() {
  if (raf !== undefined) return;
  if (cur >= total) cur = 0;
  origin = performance.now() - cur * 1000;
  playBtn.textContent = 'Pause';
  raf = requestAnimationFrame(tick);
}

async function setup() {
  data = await loadData();
  total = data.total;
  await Promise.all(['400 200px Anton', '800 40px "Plus Jakarta Sans"', '700 20px "Plus Jakarta Sans"'].map((f) => document.fonts.load(f, 'ĐƯỜNG MUỐI Ạ')));
  if (!document.fonts.check('400 200px Anton', 'Ư')) throw new Error('Không nạp được font Anton (tiếng Việt).');
  const cue = makeCue(data.words);
  const defs = el('defs', {}, svg);
  const cam = el('g', {}, svg);
  const bg = buildBackground(defs, cam);
  const g1 = el('g', {}, cam), g2 = el('g', {}, cam);
  const vignette = el('rect', { width: 1920, height: 1080, fill: 'url(#vig-grad)', 'pointer-events': 'none' }, svg);
  layers = { bg, cam, vignette };
  scenes = [buildScene1(g1, defs, cue), buildScene2(g2, defs, cue)];
  window.__quizTotalSeconds = total;
  window.__quizTimeline = data.scenes.map(({ id, start }) => ({ id, start }));
  window.__timing = Object.fromEntries(scenes.map((s, i) => ['s0' + (i + 1), s.T]));
  scrub.max = total; scrub.step = 1 / data.fps;
  addEventListener('resize', fit); fit();
  show();
}

window.__quizRenderAt = renderAt;
window.__snapTo = (ms) => renderAt(ms / 1000);
window.__quizPlay = play;
window.__quizAudio = () => renderSfx(scenes.flatMap((s) => s.sfx), total);
window.__quizReady = setup().catch((e) => {
  const m = document.querySelector('#error'); m.textContent = e.message; m.hidden = false; throw e;
});
playBtn.addEventListener('click', () => (raf === undefined ? play() : pause()));
scrub.addEventListener('input', () => { pause(); cur = Number(scrub.value); show(); });
