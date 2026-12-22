/* Grenzgang Doku · Shorts 9:16 Deterministic Renderer
   Kiến trúc: renderAt(t) là hàm thuần của thời gian (seek bất kỳ mốc nào đều xác định).
   Tuân thủ đầy đủ hợp đồng tools/render.mjs:
   window.QUIZ_DATA, __quizReady, __quizTotalSeconds, __quizTimeline, __quizPlay, __quizAudio, __snapTo. */
(() => {
  const QD = window.QUIZ_DATA;
  const G = QD && QD.grenzgang;
  if (!G) {
    document.body.innerHTML = '<pre style="color:#fff;padding:24px;font:18px monospace">Thiếu window.QUIZ_DATA.grenzgang</pre>';
    return;
  }

  const videoLayer = document.getElementById('video-layer');
  const brandSafetyEl = document.getElementById('brand-safety');
  const bottomVignetteEl = document.getElementById('bottom-vignette');
  const dokuBadgeEl = document.getElementById('doku-badge');
  const dokuBadgeTextEl = document.getElementById('doku-badge-text');
  const dokuBadgeSubEl = document.getElementById('doku-badge-sub');
  const calloutPill = document.getElementById('callout-pill');
  const subtitleWrap = document.getElementById('subtitle-wrap');
  const subtitleLine = document.getElementById('subtitle-line');
  const pulseVignette = document.getElementById('pulse-vignette');
  const previewBar = document.getElementById('preview-bar');

  if (window.__RENDER) previewBar.classList.add('hidden');

  // 1. Setup static overlays (Brand Safety + Documentary Tag / Watermark Cover)
  brandSafetyEl.textContent = G.brandSafety || 'Dokumentation · Bitte nicht nachmachen';

  if (G.bottomVignette && bottomVignetteEl) {
    bottomVignetteEl.style.display = 'block';
  }

  const wm = G.watermarkCover;
  if (wm && wm.enabled) {
    dokuBadgeEl.style.display = 'flex';
    dokuBadgeEl.style.top = `${wm.top ?? 420}px`;
    if (wm.mode === 'card') {
      dokuBadgeEl.classList.add('card-mode');
      if (wm.compact) dokuBadgeEl.classList.add('compact');
      if (wm.bgAlpha != null) {
        dokuBadgeEl.style.background = `rgba(8, 12, 18, ${wm.bgAlpha})`;
        dokuBadgeEl.style.backdropFilter = 'blur(14px)';
        dokuBadgeEl.style.webkitBackdropFilter = 'blur(14px)';
      }
      if (wm.width) dokuBadgeEl.style.width = `${wm.width}px`;
      if (wm.minWidth) dokuBadgeEl.style.minWidth = `${wm.minWidth}px`;
      if (wm.height) dokuBadgeEl.style.height = `${wm.height}px`;
      if (wm.left != null) {
        dokuBadgeEl.style.left = `${wm.left}px`;
        dokuBadgeEl.style.transform = 'none';
      }
    } else {
      dokuBadgeEl.style.right = `${wm.right ?? 0}px`;
      dokuBadgeEl.style.minWidth = `${wm.minWidth ?? 412}px`;
      dokuBadgeEl.style.height = `${wm.height ?? 100}px`;
    }
    dokuBadgeTextEl.textContent = wm.label || 'DOKU · SÜDOSTASIEN';
    if (wm.sublabel && dokuBadgeSubEl) {
      dokuBadgeSubEl.textContent = wm.sublabel;
      dokuBadgeSubEl.style.display = 'block';
    }
  }

  if (G.subtitles?.bottomPercent != null) {
    subtitleWrap.style.bottom = `${G.subtitles.bottomPercent}%`;
  }

  // 2. Build video slots (mỗi shot 1 <video>, KHÔNG play — chỉ seek currentTime + chờ seeked)
  const slots = G.shots.map((shot) => {
    const wrap = document.createElement('div');
    wrap.className = 'shot-slot';
    const v = document.createElement('video');
    v.className = 'shot-video';
    v.muted = true;
    v.preload = 'auto';
    v.playsInline = true;
    v.src = /^([a-z]+:|\/)/i.test(shot.video) ? shot.video : '../' + shot.video;
    wrap.appendChild(v);
    videoLayer.appendChild(wrap);
    return { shot, wrap, video: v, ready: false, lastSeek: -1 };
  });

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  // Đợi tất cả font cục bộ + metadata/frame đầu tiên của mọi video sẵn sàng
  const fontsReady = Promise.all([
    document.fonts.load('500 22px Montserrat'),
    document.fonts.load('700 28px Montserrat'),
    document.fonts.load('800 72px Montserrat'),
  ]).then(() => document.fonts.ready);

  const videosReady = Promise.all(slots.map((slot) => new Promise((resolve) => {
    const v = slot.video;
    const finish = () => { slot.ready = true; resolve(); };
    if (v.readyState >= 2) return finish();
    v.addEventListener('loadeddata', finish, { once: true });
    v.addEventListener('error', () => { console.error('Lỗi tải video:', v.src); finish(); }, { once: true });
    v.load();
  })));

  // Seek xác định 1 video về đúng mốc giây tt
  let pendingSeek = Promise.resolve();
  function seekVideo(slot, tt) {
    const v = slot.video;
    if (!slot.ready || v.readyState < 1) return Promise.resolve();
    const dur = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 99;
    const target = Math.max(0, Math.min(dur - 0.04, Math.round(tt * 1000) / 1000));
    if (Math.abs(v.currentTime - target) <= 0.002 && !v.seeking) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, 2500);
      const onSeeked = () => { clearTimeout(timer); resolve(); };
      v.addEventListener('seeked', onSeeked, { once: true });
      v.currentTime = target;
    });
  }

  let activeCaptionIdx = -1;
  let renderedWordEls = [];
  let activeCalloutIdx = -1;

  function renderCallout(t) {
    const list = G.callouts || [];
    if (!calloutPill || !list.length) return;
    let idx = -1;
    for (let i = 0; i < list.length; i++) {
      if (t >= list[i].start && t < list[i].end) { idx = i; break; }
    }
    if (idx === -1) {
      if (activeCalloutIdx !== -1) {
        activeCalloutIdx = -1;
        calloutPill.style.opacity = '0';
      }
      return;
    }
    const c = list[idx];
    if (idx !== activeCalloutIdx) {
      activeCalloutIdx = idx;
      calloutPill.textContent = c.text;
      calloutPill.className = `callout-pill accent-${c.accent || 'gold'}`;
    }
    const age = t - c.start;
    const left = c.end - t;
    const fin = clamp(age / 0.14);
    const fout = clamp(left / 0.16);
    const op = Math.min(fin, fout);
    const ease = 1 - Math.pow(1 - fin, 3);
    const ty = (1 - ease) * -14;
    calloutPill.style.opacity = op.toFixed(3);
    calloutPill.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0)`;
  }

  function renderSubtitle(t) {
    const caps = G.captions || [];
    let idx = -1;
    for (let i = 0; i < caps.length; i++) {
      if (t >= caps[i].start && t < caps[i].end) { idx = i; break; }
    }
    if (idx === -1) {
      if (activeCaptionIdx !== -1) {
        activeCaptionIdx = -1;
        subtitleLine.style.opacity = '0';
        subtitleLine.innerHTML = '';
        renderedWordEls = [];
      }
      return;
    }

    const cap = caps[idx];
    if (idx !== activeCaptionIdx) {
      activeCaptionIdx = idx;
      subtitleLine.innerHTML = '';
      renderedWordEls = cap.words.map((w) => {
        const span = document.createElement('span');
        span.className = 'sub-word' + (w.highlight ? ' hl' : '');
        // Giữ ß thành SS khi ALL-CAPS kiểu Đức (hoặc để nguyên text đã chuẩn hoá)
        span.textContent = w.text.replace(/ß/g, 'ss');
        subtitleLine.appendChild(span);
        return { el: span, word: w };
      });
      if (cap.emoji) {
        const emo = document.createElement('span');
        emo.className = 'sub-emoji';
        emo.textContent = cap.emoji;
        subtitleLine.appendChild(emo);
      }
    }

    // Pop-in nhẹ 75ms ở đầu cụm để nhịp cắt sắc nét
    const age = t - cap.start;
    const enter = clamp(age / 0.075);
    const scale = 0.92 + 0.08 * (1 - Math.pow(1 - enter, 3));
    subtitleLine.style.opacity = String(clamp(age / 0.05));
    subtitleLine.style.transform = `scale(${scale.toFixed(4)})`;

    for (const item of renderedWordEls) {
      const isSpoken = t >= item.word.start && t <= (item.word.end + 0.06);
      item.el.classList.toggle('active', isSpoken);
    }
  }

  // Hàm thuần của thời gian t (giây)
  function renderAt(t) {
    t = clamp(t, 0, G.total);

    // Tìm shot hiện tại
    let curSlot = slots[slots.length - 1];
    for (const slot of slots) {
      if (t >= slot.shot.start && t < slot.shot.end) { curSlot = slot; break; }
    }

    const seeks = [];
    for (const slot of slots) {
      const active = slot === curSlot;
      slot.wrap.style.display = active ? 'block' : 'none';
      if (!active) continue;

      const s = slot.shot;
      const localT = Math.max(0, t - s.start);
      const dur = Math.max(0.05, s.end - s.start);
      const p = clamp(localT / dur);

      // Seek khung hình video theo localT * rate
      const rate = s.rate ?? 1;
      seeks.push(seekVideo(slot, (s.clipFrom ?? 0) + localT * rate));

      // Subtle documentary zoom: neo transform-origin tại vị trí watermark nếu đang bật watermarkCover và KHÔNG phải B-roll sạch
      const [z0, z1] = s.zoom || [1.0, 1.03];
      const scale = z0 + (z1 - z0) * p;
      const origin = (wm && wm.enabled && !s.isBroll) ? (wm.transformOrigin || '84% 24.6%') : '50% 50%';
      slot.video.style.transformOrigin = origin;

      // Micro camera shake ở điểm đập (Sub Drop 0.0s, tiếng gỗ nứt "brüchig")
      let sx = 0, sy = 0;
      for (const st of (s.shakeTimes || [])) {
        const dt = t - st;
        if (dt >= 0 && dt < 0.28) {
          const env = Math.exp(-12 * dt);
          sx += Math.sin(dt * 95) * 7 * env;
          sy += Math.cos(dt * 120) * 5 * env;
        }
      }
      slot.video.style.transform = `translate3d(${sx.toFixed(2)}px, ${sy.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;

      // Heartbeat vignette pulse ở Shot 07 (tắt voice 2.5s)
      let pulse = 0;
      for (const pt of (s.pulseTimes || [])) {
        const dt = t - pt;
        if (dt >= 0 && dt < 0.36) {
          pulse = Math.max(pulse, Math.sin((dt / 0.36) * Math.PI) * 0.72);
        }
      }
      pulseVignette.style.opacity = pulse.toFixed(3);
    }

    renderCallout(t);
    renderSubtitle(t);
    pendingSeek = seeks.length ? Promise.all(seeks) : Promise.resolve();
  }

  // Hợp đồng với tools/render.mjs
  window.__quizTotalSeconds = G.total;
  window.__quizTimeline = G.timeline;
  window.__quizAudio = async () => null; // Audio (VO + Dark Tension Bed + Foley SFX) được trộn thẳng qua ffmpeg trong render.mjs
  window.__quizReady = Promise.all([fontsReady, videosReady]).then(async () => {
    renderAt(0);
    await pendingSeek;
  });

  let startNow = null;
  let rafId = null;
  function loop(nowMs) {
    if (startNow === null) startNow = nowMs;
    const t = (nowMs - startNow) / 1000;
    renderAt(t);
    if (t < G.total + 0.05) rafId = window.requestAnimationFrame(loop);
  }

  window.__quizPlay = () => {
    startNow = null;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = window.requestAnimationFrame(loop);
  };

  window.__snapTo = async (ms) => {
    renderAt(ms / 1000);
    await pendingSeek;
  };

  // Bọc __stepTo để mỗi khung hình render.mjs luôn chờ video seek xong mới chụp screenshot
  if (window.__RENDER && typeof window.__stepTo === 'function') {
    const origStep = window.__stepTo;
    window.__stepTo = async (ms) => {
      await origStep(ms);
      await pendingSeek;
    };
  }

  // Chế độ xem thử trong trình duyệt thường
  if (!window.__RENDER) {
    const btnPlay = document.getElementById('btn-play');
    const scrub = document.getElementById('scrub');
    const readout = document.getElementById('time-readout');
    scrub.max = String(G.total);
    let playing = false;
    let curT = 0;
    let lastTs = 0;

    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
    const draw = (t) => {
      curT = clamp(t, 0, G.total);
      scrub.value = String(curT);
      readout.textContent = `${fmt(curT)} / ${fmt(G.total)}`;
      renderAt(curT);
    };

    const tick = (ts) => {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      if (curT + dt >= G.total) { playing = false; btnPlay.textContent = '▶'; draw(G.total); return; }
      draw(curT + dt);
      requestAnimationFrame(tick);
    };

    btnPlay.addEventListener('click', () => {
      playing = !playing;
      btnPlay.textContent = playing ? '❚❚' : '▶';
      if (playing) {
        if (curT >= G.total - 0.05) curT = 0;
        lastTs = 0;
        requestAnimationFrame(tick);
      }
    });
    scrub.addEventListener('input', () => { playing = false; btnPlay.textContent = '▶'; draw(Number(scrub.value)); });
    window.__quizReady.then(() => draw(0));
  }
})();
