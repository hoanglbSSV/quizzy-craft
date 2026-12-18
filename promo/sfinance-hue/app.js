import { renderSfx } from '../fast-food/sfx.js';

const $ = (selector) => document.querySelector(selector);
const stage = $('#stage');
const impact = $('#impact');
const teamSplit = $('.team-split');
const width = 1080;
const height = 1920;
const clamp = gsap.utils.clamp;
const mix = gsap.utils.interpolate;
const easeOut = gsap.parseEase('expo.out');
const easeIn = gsap.parseEase('power3.in');
const easePullback = gsap.parseEase('power2.out');
const smooth = gsap.parseEase('power2.inOut');
const requestedData = new URLSearchParams(location.search).get('data') || 'promo/sfinance-hue/sfinance-hue.js';

window.__quizReady = setup(import(new URL(requestedData, new URL('../../', import.meta.url)).href));

function placeCamera(img, x, y, zoom, angle = 0, frameHeight = height) {
  const rad = angle * Math.PI / 180;
  const cosine = Math.abs(Math.cos(rad));
  const sine = Math.abs(Math.sin(rad));
  const visibleWidth = (width * cosine + frameHeight * sine) / 2;
  const visibleHeight = (width * sine + frameHeight * cosine) / 2;
  const scale = zoom * Math.max(2 * visibleWidth / img.naturalWidth, 2 * visibleHeight / img.naturalHeight);
  const halfX = visibleWidth / scale;
  const halfY = visibleHeight / scale;
  const cx = clamp(halfX, img.naturalWidth - halfX, img.naturalWidth * x);
  const cy = clamp(halfY, img.naturalHeight - halfY, img.naturalHeight * y);
  img.style.transform = `translate(${width / 2}px, ${frameHeight / 2}px) rotate(${angle}deg) scale(${scale}) translate(${-cx}px, ${-cy}px)`;
}

async function setup(dataPromise) {
  const { scenes, total, voice, effects, benefitCues, beat, cut, messageTime } = await dataPromise;
  const layers = scenes.map(({ id }) => $(`#${id}`));
  const photo = Object.fromEntries(scenes.map(({ id }, i) => [id, layers[i].querySelector('.shot')]));
  const leftPhoto = $('.split-left img');
  const rightPhoto = $('.split-right img');
  const textMotion = gsap.timeline({ paused: true });
  const ramp = (t, duration) => clamp(0, 1, t / duration);
  const hit = (t, duration = 0.27) => 1 - easeOut(ramp(t, duration));

  function entrance(selector, at, start, duration, easing = 'power3.out') {
    gsap.set(selector, { opacity: 0, ...start });
    textMotion.fromTo(selector, { opacity: 0, ...start }, {
      x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration, ease: easing, immediateRender: false,
    }, at);
  }

  entrance('.hook-lead', 0.12, { x: -220, rotation: -6 }, 0.28);
  entrance('.hook-question', 0.39, { y: 110, scale: 1.14, rotation: 5 }, 0.35, 'back.out(1.2)');
  textMotion.to('.hook-copy', { y: -220, rotation: -8, opacity: 0, duration: 0.2, ease: 'power2.in' }, 2.61);
  entrance('.lineup-lead', cut.team + 0.08, { x: -140, y: 60 }, 0.29);
  entrance('.lineup-name', cut.team + 0.28, { x: 200, y: 82, rotation: 4 }, 0.34);
  entrance('.lineup-service', cut.team + 0.65, { y: 48 }, 0.27);
  entrance('.limit-lead', cut.limit + 0.04, { x: -190 }, 0.25);
  entrance('.amount', cut.limit + 0.13, { scale: 1.22, y: 146, rotation: 8 }, 0.34, 'back.out(1.3)');
  entrance('.eligibility', cut.limit + 0.43, { y: 54 }, 0.26);
  textMotion.to('.amount', { scale: 1.025, duration: 0.12, repeat: 1, yoyo: true }, cut.limit + beat);
  benefitCues.forEach((t, i) => entrance(`.benefit-list li:nth-child(${i + 1})`, t, { x: 275 }, 0.25));
  entrance('.contact-copy h2', cut.contact + 0.14, { x: -175, rotation: -5 }, 0.33);
  entrance('.contact-action', cut.contact + 0.39, { x: 160, scale: 1.1 }, 0.35);
  entrance('.contact-sub', cut.contact + 0.54, { y: 41 }, 0.28);
  entrance('.url', cut.contact + 0.65, { y: 31 }, 0.29);
  textMotion.to('.contact-action', { scale: 1.06, duration: 0.1, yoyo: true, repeat: 1, ease: 'power2.out' }, messageTime);

  const teamShots = [
    { beat: 0, x: 0.49, y: 0.43, turn: -2.7 },
    { beat: 2, x: 0.235, y: 0.40, turn: 1.5 },
    { beat: 3, x: 0.77, y: 0.41, turn: -1.7 },
  ];
  let active = -1;

  function renderAt(t) {
    const index = scenes.findLastIndex(({ start }) => start <= t + 0.000001);
    const { id, start } = scenes[index];
    const local = Math.max(0, t - start);
    if (index !== active) {
      layers.forEach((layer, i) => { layer.style.display = index === i ? 'block' : 'none'; });
      active = index;
    }
    textMotion.seek(t);

    let flash = 0;
    if (id === 'hook') {
      const turn = easeIn(ramp(local, cut.team));
      const pull = hit(local, 0.46);
      const push = smooth(ramp(local - 0.65, 0.46));
      placeCamera(photo.hook, 0.49, mix(0.53, 0.6, turn), 1.025 + 0.72 * turn + 0.10 * push + 0.19 * pull, 28 * turn - 2.2 * pull);
      photo.hook.style.filter = `saturate(1.12) contrast(1.06) blur(${4 * ramp(local - 2.71, 0.28)}px)`;
      flash = t >= cut.team - 2 / 60 - 0.000001 ? 0.65 : 0;
    } else if (id === 'lineup') {
      const split = local + 0.000001 >= 5 * beat;
      const shot = teamShots.findLast(({ beat: step }) => step * beat <= local + 0.000001);
      const shotTime = Math.max(0, local - (split ? 5 : shot.beat) * beat);
      teamSplit.style.display = split ? 'block' : 'none';
      photo.lineup.style.display = split ? 'none' : 'block';
      layers[index].classList.toggle('split-active', split);
      if (split) {
        const drift = smooth(ramp(shotTime, 2 * beat));
        const strike = hit(shotTime);
        placeCamera(leftPhoto, 0.245 + 0.014 * drift, 0.40, 1.015 + 0.16 * strike, -1.45 * strike, 960);
        placeCamera(rightPhoto, 0.755 - 0.014 * drift, 0.42, 1.015 + 0.16 * strike, 1.45 * strike, 960);
      } else {
        const strike = hit(shotTime, 0.32);
        const shake = Math.sin(shotTime * 78) * strike;
        const drift = smooth(ramp(shotTime, 2 * beat));
        placeCamera(photo.lineup, shot.x + 0.062 * drift + 0.007 * shake, shot.y + 0.013 * shake, 1.05 + 0.29 * strike, shot.turn * strike);
      }
      flash = shot.beat && shotTime < 0.09 ? 0.24 * hit(shotTime, 0.10) : 0;
    } else if (id === 'limit') {
      const detail = local >= 2 * beat && local < 3 * beat;
      const alt = local >= 3 * beat;
      const shotTime = local - (alt ? 3 : detail ? 2 : 0) * beat;
      const strike = hit(shotTime, 0.34);
      const drift = smooth(ramp(shotTime, 1.1));
      if (detail) placeCamera(photo.limit, 0.79 - 0.028 * drift, 0.63, 1.92 + 0.22 * strike, -4 * strike);
      else placeCamera(photo.limit, (alt ? 0.58 : 0.46) - 0.04 * drift, alt ? 0.57 : 0.54, 1.2 + 0.34 * strike, (alt ? -2.5 : 3.5) * strike);
      flash = 0.3 * strike;
    } else if (id === 'benefits') {
      const progress = smooth(ramp(local, cut.contact - cut.benefits));
      const strikes = benefitCues.filter((cue) => cue <= t);
      const strike = strikes.length ? hit(t - strikes.at(-1), 0.19) : 0;
      placeCamera(photo.benefits, mix(0.44, 0.59, progress), mix(0.59, 0.52, progress), 1.28 + strike * 0.10, mix(-2.5, 1.2, progress));
    } else {
      const release = 1 - easePullback(ramp(local, 3.45));
      placeCamera(photo.contact, 0.5 + 0.045 * release, 0.49 + 0.055 * release, 1.005 + 0.235 * release, -2 * release);
      flash = 0.18 * hit(local, 0.2);
    }
    impact.style.opacity = flash;
  }

  function fit() {
    const available = innerHeight - (window.__RENDER ? 0 : 58);
    const scale = Math.max(0.01, Math.min(innerWidth / width, available / height));
    stage.style.left = `${(innerWidth - width * scale) / 2}px`;
    stage.style.top = `${(available - height * scale) / 2}px`;
    stage.style.transform = `scale(${scale})`;
  }
  fit();
  addEventListener('resize', fit);

  window.__quizTotalSeconds = total;
  window.__quizTimeline = voice.map(({ id, start }) => ({ id, start }));
  window.__quizAudio = () => renderSfx(effects, total);
  window.__snapTo = (ms) => renderAt(clamp(0, total, ms / 1000));
  window.__quizPlay = () => {
    let origin;
    function frame(now) {
      origin ??= now;
      const t = Math.min(total, (now - origin) / 1000);
      renderAt(t);
      if (t < total) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  };

  await Promise.all([
    ...[...stage.querySelectorAll('img')].map((img) => img.decode()),
    document.fonts.load('400 100px Anton', 'CUỐI NĂM CẦN VỐN HẠN MỨC HUẾ TRIỆU NHẮN'),
    document.fonts.load('800 40px "Plus Jakarta Sans"', 'Hỗ trợ tài chính tiêu dùng Chuẩn bị CCCD miễn phí'),
  ]);
  renderAt(0);
  if (!window.__RENDER) setupReview(total, renderAt);
}

function setupReview(total, renderAt) {
  $('#review').hidden = false;
  const button = $('#play');
  const slider = $('#seek');
  const label = $('#time');
  const mixPreview = new Audio();
  // Tạo URL cục bộ từ bản mix để trình duyệt tua được cả khi server không hỗ trợ byte ranges.
  const previewReady = fetch(new URL('../../out/sfinance-hue-v2/sfinance-hue_mix.wav', import.meta.url))
    .then(async (response) => {
      if (!response.ok) return false;
      mixPreview.src = URL.createObjectURL(await response.blob());
      return true;
    }).catch(() => false);
  const initialTime = Number(new URLSearchParams(location.search).get('t')) || 0;
  slider.max = total;
  let cursor = gsap.utils.clamp(0, total, initialTime);
  let playing = false;
  let usingAudio = false;
  let origin = 0;
  let animation;
  let playRequest = 0;

  function draw() {
    slider.value = cursor;
    label.value = `${cursor.toFixed(2)} / ${total.toFixed(2)} s`;
    renderAt(cursor);
  }

  function pause() {
    playing = false;
    playRequest++;
    cancelAnimationFrame(animation);
    mixPreview.pause();
    button.textContent = 'Phát xem thử';
  }

  function frame(now) {
    if (!playing) return;
    cursor = Math.min(total, usingAudio ? mixPreview.currentTime : (now - origin) / 1000);
    draw();
    if (cursor < total && !(usingAudio && mixPreview.ended)) animation = requestAnimationFrame(frame);
    else pause();
  }

  button.addEventListener('click', async () => {
    if (playing) { pause(); return; }
    if (cursor >= total) cursor = 0;
    playing = true;
    button.textContent = 'Tạm dừng';
    const request = ++playRequest;
    const available = await previewReady;
    if (request !== playRequest) return;
    if (available) mixPreview.currentTime = cursor;
    const hasAudio = available && await mixPreview.play().then(() => true, () => false);
    if (request !== playRequest) return;
    usingAudio = hasAudio;
    origin = performance.now() - cursor * 1000;
    animation = requestAnimationFrame(frame);
  });
  slider.addEventListener('input', () => {
    pause();
    cursor = Number(slider.value);
    draw();
  });
  draw();
}
