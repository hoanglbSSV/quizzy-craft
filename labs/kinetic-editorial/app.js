import { createScene as createHook } from './scenes/01-hook.js';
import { createScene as createContext } from './scenes/02-context.js';
import { createScene as createKeyFact } from './scenes/03-key-fact.js';
import { createScene as createTakeaway } from './scenes/04-takeaway.js';

const factories = {
  '01-hook': createHook,
  '02-context': createContext,
  '03-key-fact': createKeyFact,
  '04-takeaway': createTakeaway,
};
const stage = document.querySelector('#stage');
const viewport = document.querySelector('#viewport');
const playButton = document.querySelector('#play');
const scrub = document.querySelector('#scrub');
const time = document.querySelector('#time');
const params = new URLSearchParams(location.search);
const rendering = Boolean(window.__RENDER);
document.body.classList.toggle('rendering', rendering);

let scenes = [];
let data;
let activeScene;
let currentTime = 0;
let origin = 0;
let frame;

function loadData() {
  const path = params.get('data') || 'out/kinetic-editorial/demo-data.js';
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL(path, new URL('../../', import.meta.url));
    script.onload = () => window.QUIZ_DATA ? resolve(window.QUIZ_DATA) : reject(new Error('Invalid demo data: ' + path));
    script.onerror = () => reject(new Error('Run prepare-data.mjs to generate ' + path));
    document.head.append(script);
  });
}

function sceneMarkup(scene) {
  const element = document.createElement('section');
  element.className = 'scene scene-' + scene.id;
  element.hidden = true;
  stage.append(element);
  const withDelay = (words) => words.map(({ w, s, e }) => ({
    w, s: s + scene.voice.delay, e: e + scene.voice.delay,
  }));
  return {
    ...scene, element,
    render: factories[scene.id](element, withDelay(scene.words), withDelay(scene.estimatedWords)),
  };
}

function renderAt(seconds) {
  const t = Math.min(data.total, Math.max(0, seconds));
  const scene = scenes.findLast((entry) => entry.start <= t);
  if (activeScene !== scene) {
    if (activeScene) activeScene.element.hidden = true;
    scene.element.hidden = false;
    activeScene = scene;
  }
  scene.render(t - scene.start);
}

function fit() {
  const scale = Math.min(viewport.clientWidth / data.width, viewport.clientHeight / data.height);
  stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
}

function showTime() {
  renderAt(currentTime);
  if (!rendering) {
    scrub.value = currentTime;
    time.value = currentTime.toFixed(2) + ' / ' + data.total.toFixed(2) + ' s';
  }
}

function pause() {
  cancelAnimationFrame(frame);
  frame = undefined;
  playButton.textContent = 'Play';
}

function tick(now) {
  currentTime = Math.min(data.total, (now - origin) / 1000);
  showTime();
  if (currentTime < data.total) frame = requestAnimationFrame(tick);
  else pause();
}

function play() {
  if (frame !== undefined) return;
  if (currentTime >= data.total) currentTime = 0;
  origin = performance.now() - currentTime * 1000;
  showTime();
  playButton.textContent = 'Pause';
  frame = requestAnimationFrame(tick);
}

async function setup() {
  data = await loadData();
  stage.style.width = data.width + 'px';
  stage.style.height = data.height + 'px';
  for (const [name, value] of Object.entries(data.palette)) stage.style.setProperty('--' + name, value);

  const sprite = document.createElement('div');
  sprite.className = 'sprite';
  sprite.innerHTML = data.sprite;
  stage.append(sprite);
  // Font phải sẵn trước khi dựng cảnh: lettering đo glyph Anton lúc tạo cảnh.
  const faces = await Promise.all([
    document.fonts.load('400 128px Anton'),
    document.fonts.load('700 32px "Plus Jakarta Sans"'),
    document.fonts.load('800 32px "Plus Jakarta Sans"'),
  ]);
  if (faces.some((fonts) => !fonts.length)) throw new Error('Could not load the editorial fonts.');
  scenes = data.scenes.map(sceneMarkup);
  window.__quizTotalSeconds = data.total;
  window.__quizTimeline = scenes.map(({ id, start }) => ({ id, start }));
  scrub.max = data.total;
  scrub.step = 1 / data.fps;
  window.addEventListener('resize', fit);
  fit();
  showTime();
}

window.__quizRenderAt = renderAt;
window.__snapTo = (ms) => renderAt(ms / 1000);
window.__quizPlay = play;
window.__quizAudio = () => null;
window.__quizReady = setup().catch((error) => {
  const message = document.querySelector('#error');
  message.textContent = error.message;
  message.hidden = false;
  throw error;
});

playButton.addEventListener('click', () => frame === undefined ? play() : pause());
scrub.addEventListener('input', () => {
  pause();
  currentTime = Number(scrub.value);
  showTime();
});
