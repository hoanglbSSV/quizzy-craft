/* Thuần Chay · Bột Nghệ Gạo Lứt – trang dựng 9:16.
   renderAt(t) tính toàn bộ trạng thái tại giây t (GSAP timeline paused + seek), video được tua đúng khung rồi chờ 'seeked'.
   Mọi mốc lấy từ window.QUIZ_DATA (tools/sync.mjs sinh từ whisper) – không có số giây cứng trong file này.
   Chuyển động chỉ dùng power2.out / sine.inOut; chuyển cảnh cross-dissolve 0.25 s. */
(() => {
  const D = window.QUIZ_DATA;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const stage = $('#stage');
  const FPS = 30, DISSOLVE = 0.3, EASE = 'power2.out';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  if (new URLSearchParams(location.search).get('safe') === '1') $('#safe').hidden = false;
  const star = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z"/></svg>';
  $('.stars').innerHTML = star.repeat(5);

  /* ---------- cảnh ---------- */
  const scenes = D.scenes.map((s, i) => {
    const el = $(`.scene[data-scene="${s.id}"]`);
    if (!el) console.error(`Thiếu <section data-scene="${s.id}">`);
    const next = D.scenes[i + 1];
    const nextDissolve = next && next.id === 'outro' ? (D.xfade || 0.25) : DISSOLVE;
    const end = next ? next.start + nextDissolve + 0.04 : D.total;
    return { ...s, el, end, video: el && $('video', el) };
  });
  for (const s of scenes) if (s.video) s.video.src = s.id === 'outro' ? 'assets/outro.mp4' : `assets/clips/${s.id}.mp4`;

  let pending = [];
  function seekVideo(v, local) {
    const n = Math.max(0, Math.floor((v.duration || 0) * FPS) - 1);
    const idx = Math.max(0, Math.min(n, Math.floor(local * FPS + 1e-4)));
    if (v._idx === idx) return;
    v._idx = idx;
    pending.push(new Promise((res) => {
      const done = () => res();
      v.addEventListener('seeked', done, { once: true });
      setTimeout(done, 4000);                       // không treo render nếu trình duyệt bỏ sự kiện
    }));
    v.currentTime = (idx + 0.5) / FPS;
  }
  const settle = () => { const p = pending; pending = []; return Promise.all(p); };

  function drawScenes(t) {
    scenes.forEach((s, i) => {
      const on = t >= s.start && t < s.end;
      if (!s.el) return;
      s.el.style.visibility = on ? 'visible' : 'hidden';
      if (!on) return;
      // cross-dissolve mượt 0.3 s giữa toàn bộ các cảnh (outro dùng đúng D.xfade)
      const fadeDur = s.id === 'outro' ? (D.xfade || 0.25) : DISSOLVE;
      s.el.style.opacity = i === 0 ? 1 : gsap.parseEase('sine.inOut')(clamp((t - s.start) / fadeDur));
      s.el.style.zIndex = i;
      const local = t - s.start, span = s.end - s.start;
      if (s.video) {
        seekVideo(s.video, local);
        if (s.id !== 'outro') s.video.style.transform = `scale(${1 + 0.04 * gsap.parseEase('sine.inOut')(clamp(local / span))})`;   // Ken Burns 1.00 → 1.04
      }
    });
  }

  /* ---------- đồ hoạ theo cue ---------- */
  gsap.set(['.proof-card', '.usp-tag', '#cta'], { xPercent: -50 });        // căn giữa do GSAP giữ, không đụng transform của tween
  const tl = gsap.timeline({ paused: true, defaults: { ease: EASE } });
  const showAt = (id, t) => {
    const el = $('#' + id); if (!el) return;
    if (el.classList.contains('proof-card') || el.classList.contains('usp-tag'))
      tl.fromTo(el, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.42 }, t);
    else tl.fromTo(el, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.5 }, t);
  };
  const hideAt = (id, t) => {
    const el = $('#' + id); if (!el) return;
    tl.to(el, { autoAlpha: 0, y: -10, scale: 0.97, duration: 0.28 }, t);   // "thu gọn" nhẹ, không giật
  };
  for (const c of D.cues) {
    for (const h of [].concat(c.hide || [])) hideAt(h, c.t);
    if (c.show) showAt(c.show, c.t + (c.hide ? 0.12 : 0));
  }
  // packshot: tiêu đề nhỏ phía trên và nút CTA (sau tiêu đề một nhịp)
  const cta = scenes.find((s) => s.id === 'cta');
  if (cta) {
    showAt('ctaTitle', cta.start + 0.15);
    tl.fromTo('#cta .sheen', { x: 0 }, { x: 900, duration: 1.1, ease: 'sine.inOut' }, cta.start + 0.9);
  }
  // logo xuyên suốt; ẩn sạch toàn bộ UI (MUA NGAY, logo, tiêu đề, overlay) trước điểm nối Outro ~0.35s
  tl.fromTo('#logo-wrap', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 0.05);
  const uiOut = Math.max(0, D.outroStart - 0.35);
  tl.to(['#cta', '#ctaTitle', '#logo-wrap', '#ui'], { autoAlpha: 0, duration: 0.25, ease: 'power2.out' }, uiOut);
  tl.set({}, {}, D.total);

  // sản phẩm: hero trượt nhẹ lên (y: 20 -> 0) + zoom chậm (1.0 -> 1.05) + nền organic arc trôi chậm; packshot zoom 1.00 -> 1.05
  const hero = scenes.find((s) => s.id === 'hero');
  const heroWaves = $('.hero .brand-waves');
  function drawProducts(t) {
    if (hero) {
      const w = $('.hero .can-wrap'), k = Math.max(0, t - hero.start);
      const span = Math.max(0.5, hero.end - hero.start);
      const pIn = gsap.parseEase(EASE)(clamp(k / 0.65));
      const pSpan = gsap.parseEase('sine.inOut')(clamp(k / span));
      const y = (1 - pIn) * 20;
      const scale = 1 + 0.05 * pSpan;
      w.style.opacity = pIn;
      w.style.transform = `translateY(${y}px) scale(${scale})`;
      if (heroWaves) {
        const wx = -16 + 32 * pSpan, wy = 14 - 28 * pSpan, ws = 1 + 0.035 * pSpan;
        heroWaves.style.transform = `translate(${wx}px, ${wy}px) scale(${ws})`;
      }
    }
    if (cta) {
      const w = $('.cta-scene .can-wrap'), k = Math.max(0, t - cta.start), p = gsap.parseEase(EASE)(clamp(k / 0.6));
      const zoom = 1 + 0.05 * gsap.parseEase('sine.inOut')(clamp(k / Math.max(0.5, D.outroStart - cta.start)));
      w.style.opacity = p; w.style.transform = `translateY(${(1 - p) * 20}px) scale(${zoom})`;
      $('.cta-bg').style.transform = `scale(${1 + 0.03 * clamp(k / 3)})`;
    }
  }

  // nút CTA "thở" 1.00 ↔ 1.03 (chạy đến hết, không nhấp nháy)
  function drawCta(t) {
    if (!cta) return;
    const k = t - cta.start - 0.6;
    const breath = k > 0 ? 0.015 * (1 - Math.cos((2 * Math.PI * k) / 1.4)) : 0;
    $('#cta .btn').style.transform = `scale(${1 + breath})`;
  }

  /* ---------- Subtext Bar theo cụm từ whisper ---------- */
  const sub = $('#sub span');
  let lastChunk = null;
  function drawSub(t) {
    if (t >= D.outroStart - 0.15) { sub.style.visibility = 'hidden'; return; }
    const c = D.chunks.find((x) => t >= x.s && t < x.e);
    if (!c) { sub.style.visibility = 'hidden'; return; }
    if (c !== lastChunk) { sub.textContent = c.text; lastChunk = c; }
    const pin = gsap.parseEase(EASE)(clamp((t - c.s) / 0.13));
    const next = D.chunks[D.chunks.indexOf(c) + 1];
    const pout = next && next.s <= c.e + 0.01 ? 1 : clamp((c.e - t) / 0.12);
    sub.style.visibility = 'visible';
    sub.style.opacity = Math.min(pin, pout);
    sub.style.transform = `translateY(${(1 - pin) * 6}px)`;
  }

  /* ---------- render tại t ---------- */
  let current = 0;
  function renderAt(t) {
    current = t;
    tl.seek(Math.min(t, D.total), false);
    drawScenes(t); drawProducts(t); drawCta(t); drawSub(t);
  }

  /* ---------- hợp đồng với tools/render.mjs ---------- */
  const fit = () => {
    const h = window.__RENDER ? innerHeight : innerHeight - 44, k = Math.min(innerWidth / 1080, h / 1920);
    stage.style.transform = `scale(${k})`; stage.style.left = `${(innerWidth - 1080 * k) / 2}px`;
  };
  fit(); addEventListener('resize', fit);

  window.__quizTotalSeconds = D.total;
  window.__quizTimeline = D.scenes.map(({ id, start }) => ({ id, start }));
  const fontsReady = Promise.all(['600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Montserrat`, 'Bột Nghệ Gạo Lứt Thuần Chay ượ ễ ỗ ặ 1 TRIỆU+ 40.000'))).then(() => document.fonts.ready);
  const vidReady = Promise.all(scenes.filter((s) => s.video).map((s) => (s.video.readyState >= 2 ? 0 : new Promise((r) => {
    s.video.addEventListener('loadeddata', r, { once: true });
    s.video.addEventListener('error', () => { console.error(`Thiếu ${s.video.src} – chạy: node promo/thuan-chay/tools/prep.mjs`); r(); }, { once: true });
  }))));
  const imgReady = Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  window.__quizReady = Promise.all([fontsReady, vidReady, imgReady]).then(() => { renderAt(0); return settle(); });
  window.__quizAudio = async () => null;
  window.__snapTo = async (ms) => { renderAt(ms / 1000); await settle(); renderAt(ms / 1000); await settle(); };
  let raf = null;
  const loop = () => { renderAt(performance.now() / 1000); raf = requestAnimationFrame(loop); };
  window.__quizPlay = () => { if (window.__RENDER) { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); } };
  if (window.__RENDER && typeof window.__stepTo === 'function') {
    const step = window.__stepTo;
    window.__stepTo = async (ms) => { await step(ms); await settle(); };
  }

  /* ---------- xem thử trong trình duyệt (?t=12.5) ---------- */
  if (!window.__RENDER) {
    const bar = $('#review'), btn = $('#play'), seek = $('#seek'), out = $('#time');
    bar.hidden = false; seek.max = D.total;
    const vo = new Audio('../../' + D.audio.voice[0].file);
    let playing = false, origin = 0;
    const draw = async (t) => { renderAt(t); seek.value = t; out.value = `${t.toFixed(2)} / ${D.total.toFixed(2)} s`; await settle(); };
    const tick = async () => {
      if (!playing) return;
      const t = (performance.now() - origin) / 1000;
      if (t >= D.total) { playing = false; btn.textContent = '▶'; vo.pause(); return; }
      await draw(t); requestAnimationFrame(tick);
    };
    btn.onclick = () => {
      playing = !playing; btn.textContent = playing ? '❚❚' : '▶';
      if (!playing) { vo.pause(); return; }
      if (current >= D.total) current = 0;
      origin = performance.now() - current * 1000;
      const vt = current - D.audio.voice[0].delay;
      if (vt < vo.duration || isNaN(vo.duration)) { vo.currentTime = Math.max(0, vt); setTimeout(() => vo.play(), Math.max(0, -vt * 1000)); }
      requestAnimationFrame(tick);
    };
    seek.oninput = () => { playing = false; btn.textContent = '▶'; vo.pause(); draw(+seek.value); };
    $('#showSafe').onchange = (e) => { $('#safe').hidden = !e.target.checked; };
    window.__quizReady.then(() => draw(Number(new URLSearchParams(location.search).get('t')) || 0));
  }
})();
