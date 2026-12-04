/* Khởi động: hạt nền, grain, phụ đề burn-in, hợp đồng với tools/render.mjs */
(() => {
  const X = window.XL, { T, tl, $, hash, clamp, rnd } = X;
  const TOTAL = T.TOTAL;

  /* grain tĩnh (PRNG có seed), nhảy mỗi 2 khung (15 Hz) */
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'), im = x.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = rnd() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    x.putImageData(im, 0, 0); $('#grain').style.backgroundImage = `url(${c.toDataURL()})`;
  })();

  /* hạt cyan nền S2–S4 */
  const fx = $('#fx').getContext('2d');
  const P = Array.from({ length: 90 }, () => ({ x: rnd() * 1920, y: rnd() * 1080, r: 1 + rnd() * 2.6, s: 8 + rnd() * 26, ph: rnd() * 6.28, a: .25 + rnd() * .5 }));
  const partAlpha = (t) => (t < 35.2 ? 0 : t < 235 ? clamp((t - 35.4) / .8) * .85 : 0);

  /* phụ đề */
  // Các câu đã hiện thành chữ lớn trên màn hình thì không lặp lại bằng phụ đề burn-in (vẫn có đủ trong file SRT)
  const CAP_HIDE = ['v03', 'v04', 'v05', 'v07', 'v31', 'v32', 'v33', 'v37', 'v39', 'v40', 'v41'];
  const CAPS = T.captions().filter((c) => !CAP_HIDE.includes(c.id));
  const cap = $('#cap'), capSpan = cap.firstElementChild; let capCur = -1;

  X.onTick((t) => {
    fx.clearRect(0, 0, 1920, 1080);
    const pa = partAlpha(t);
    if (pa > 0) for (const p of P) {
      const x = (p.x + t * p.s * .6) % 1960 - 20, y = p.y + Math.sin(t * .6 + p.ph) * 18;
      fx.fillStyle = `rgba(69,230,211,${(p.a * pa * (.65 + .35 * Math.sin(t * 1.3 + p.ph))).toFixed(3)})`;
      fx.beginPath(); fx.arc(x, y, p.r, 0, 6.283); fx.fill();
    }
    const gf = Math.floor(t * 15);
    $('#grain').style.backgroundPosition = `${Math.floor(hash(gf, 1) * 256)}px ${Math.floor(hash(gf, 2) * 256)}px`;
    let ci = -1; for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i].t0 && t < CAPS[i].t1) { ci = i; break; }
    if (ci !== capCur) { capCur = ci; if (ci >= 0) capSpan.textContent = CAPS[ci].text; }
    if (ci >= 0) { const c = CAPS[ci]; cap.style.opacity = Math.min(clamp((t - c.t0) / .2), clamp((c.t1 - t) / .2)).toFixed(3); } else cap.style.opacity = 0;
  });
  // nhãn "Dữ liệu minh họa" trong các cảnh showcase (S3, S4 có ảnh/giao diện)
  const tag = $('#demoTag');
  X.onTick((t) => { tag.style.opacity = (t > 66 && t < 230 ? .5 : 0); });

  const tick = (t) => { tl.time(t, true); for (const f of X.ticks) f(t); };

  /* ---- hợp đồng với render.mjs ---- */
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = [...T.CLIPS].sort((a, b) => a.at - b.at).map((c) => ({ id: c.id, start: c.at }));
  const fontsReady = Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 40px Inter`, 'Ấ Ộ Ử Ữ ế ơ ư đ 0123'))).then(() => document.fonts.ready);
  const imgs = [...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })));
  const bgs = [...new Set([...document.querySelectorAll('*')].map((e) => getComputedStyle(e).maskImage).filter((m) => m && m !== 'none'))];
  window.__quizReady = Promise.all([fontsReady, ...imgs]);
  let t0 = null;
  const loop = (now) => { if (t0 == null) t0 = now; tick(clamp((now - t0) / 1000, 0, TOTAL)); window.requestAnimationFrame(loop); };
  window.__quizPlay = () => { t0 = null; window.requestAnimationFrame(loop); };
  window.__quizAudio = () => X.renderSfx();
  const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); X.stage.style.transform = `scale(${k})`; };
  fit(); addEventListener('resize', fit);
  // xem trực tiếp: ?t=SECONDS để nhảy tới mốc; mặc định tự chạy
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => { if (q != null) tick(+q); else window.__quizPlay(); });
  window.__xlTick = tick;
  tick(0);
})();
