'use strict';

window.addEventListener('load', async () => {
  await window.__quizReady;
  const reviewBar = document.querySelector('#review');
  const audio = document.createElement('audio');
  audio.controls = true;
  audio.preload = 'metadata';
  audio.setAttribute('aria-label', 'Bản xem thử có âm thanh');
  const { episodeId, fps } = window.QUIZ_DATA.doc;
  audio.src = `../out/documentary/${episodeId}/review/${episodeId}_mix.wav`;
  audio.style.cssText = 'display:block;width:min(94vw,540px);height:44px;margin:auto';
  // Giữ các điều khiển gốc cho engine cập nhật nội bộ trong khi nghe bản mix.
  for (const control of reviewBar.children) control.hidden = true;
  reviewBar.append(audio);

  let running = false;
  let last = -1;
  async function sync() {
    if (running) return;
    running = true;
    try {
      do {
        const time = Math.round(audio.currentTime * fps) * (1000 / fps);
        if (time !== last) {
          last = time;
          await window.__snapTo(time);
        }
        if (!audio.paused) await new Promise(requestAnimationFrame);
      } while (!audio.paused || Math.abs(last - audio.currentTime * 1000) > 500 / fps + 1);
    } finally {
      running = false;
    }
  }

  for (const event of ['play', 'seeked', 'pause', 'ended']) audio.addEventListener(event, sync);
  audio.addEventListener('error', () => {
    const note = document.createElement('span');
    note.textContent = 'Thiếu bản mix. Chạy lệnh audio-only trong README của tập.';
    audio.replaceWith(note);
    for (const control of reviewBar.querySelectorAll('[hidden]')) control.hidden = false;
  }, { once: true });
});

