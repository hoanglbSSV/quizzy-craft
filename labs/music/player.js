// Music visualizer — nền video lặp + mưa hạt + glow + lời đồng bộ. Mọi thứ là hàm thuần của thời gian:
//   renderAt(t) không phụ thuộc số lần gọi trước đó (seek an toàn), nên preview và render offline dùng chung.
(() => {
  const W = 1920, H = 1080;
  const q = new URLSearchParams(location.search);
  const slug = q.get('slug') || 'violent-storm';
  const RENDER = q.has('render');
  if (RENDER) document.body.classList.add('render');
  const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
  const TEXT = { x: 140, y: 340, w: 1040, h: 370 };           // vùng lời @1920x1080
  const GLOW = { x: 1290, y: 270, r: 560 };                    // khe sáng trong mây (khớp ảnh hero)
  const fetchJson = async (u, opt) => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) { if (opt) return null; throw new Error(u + ' ' + r.status); } return r.json(); };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (x) => x * x * (3 - 2 * x);

  let man, feat, lyrics, sections, loop, S = {};

  /* ---------- PRNG có seed ---------- */
  const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /* ---------- feature đã làm mượt trước (không phụ thuộc thứ tự gọi) ---------- */
  function iir(arr, rate, attack, release) {
    const out = new Float32Array(arr.length), dt = 1 / rate, ka = 1 - Math.exp(-dt / attack), kr = 1 - Math.exp(-dt / release);
    let y = 0;
    for (let i = 0; i < arr.length; i++) { const x = arr[i]; y += (x - y) * (x > y ? ka : kr); out[i] = y; }
    return out;
  }
  const at = (arr, rate, t) => { const f = clamp(t * rate, 0, arr.length - 1), i = Math.floor(f), j = Math.min(arr.length - 1, i + 1); return arr[i] + (arr[j] - arr[i]) * (f - i); };

  /* ---------- section gain: bậc thang -> trung bình trượt 1,2 s ---------- */
  const GAIN = { verse: 0.55, pre: 0.75, chorus: 1.0, instrumental: 0.6 };
  const gainOf = (id) => (/^c/.test(id) ? GAIN.chorus : /^p/.test(id) ? GAIN.pre : /^v/.test(id) ? GAIN.verse : GAIN.instrumental);
  function buildGain(rate, n) {
    const raw = new Float32Array(n).fill(GAIN.instrumental);
    for (const s of sections.sections) for (let i = Math.floor(s.start * rate); i < Math.min(n, Math.ceil(s.end * rate)); i++) raw[i] = s.gain ?? gainOf(s.id);
    const half = Math.round(0.6 * rate), out = new Float32Array(n);
    const pre = new Float64Array(n + 1); for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + raw[i];
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - half), b = Math.min(n, i + half + 1); out[i] = (pre[b] - pre[a]) / (b - a); }
    return out;
  }

  /* ---------- mưa: quỹ đạo xác định từ seed + chỉ số + pha tích luỹ ---------- */
  function makeRain(rand) {
    const mk = (n, len, wid, spd, op) => Array.from({ length: n }, () => ({
      x0: rand() * (W + 400) - 200, s0: rand() * (H + 120), len: len[0] + rand() * (len[1] - len[0]), wid: wid[0] + rand() * (wid[1] - wid[0]),
      v: spd[0] + rand() * (spd[1] - spd[0]), a: op[0] + rand() * (op[1] - op[0]),
    }));
    return { near: mk(200, [8, 22], [0.6, 1.3], [180, 420], [0.08, 0.22]), far: mk(120, [3, 8], [0.5, 0.9], [60, 140], [0.04, 0.10]) };
  }
  const RAIN_GAIN = 1.9;                                        // brief: opacity 0,08–0,22 là điểm khởi đầu; thử thực tế thấy quá mờ ở 1080p
  const TAN = Math.tan(15 * Math.PI / 180), SIN = Math.sin(15 * Math.PI / 180), COS = Math.cos(15 * Math.PI / 180);   // ngả xuống phải 15°
  const softBox = (x, y) => {                                   // 1 trong vùng lời, mềm dần ra ngoài 120 px
    const dx = Math.max(TEXT.x - x, 0, x - (TEXT.x + TEXT.w)), dy = Math.max(TEXT.y - y, 0, y - (TEXT.y + TEXT.h));
    return 1 - smooth(clamp(Math.hypot(dx, dy) / 120));
  };

  /* ---------- khung nền: chuỗi JPEG lặp, cache cuốn chiếu ---------- */
  const frameCache = new Map();
  const frameUrl = (i) => `/${loop.dir}/${String(i + 1).padStart(4, '0')}.jpg`;
  function getFrame(i) {
    let p = frameCache.get(i);
    if (!p) {
      p = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('thiếu khung ' + frameUrl(i))); im.src = frameUrl(i); });
      frameCache.set(i, p);
      if (frameCache.size > 72) for (const k of frameCache.keys()) { frameCache.delete(k); if (frameCache.size <= 56) break; }
    }
    return p;
  }

  /* ---------- lời ---------- */
  function cueAt(t) {
    const c = lyrics.cues; let lo = 0, hi = c.length - 1;
    while (lo <= hi) { const m = (lo + hi) >> 1; if (t < c[m].start) hi = m - 1; else if (t >= c[m].end) lo = m + 1; else return c[m]; }
    return null;
  }
  /* Lời: hiệu ứng theo chủ đề bão — từ vào lần lượt (trôi theo gió từ trái, nét dần từ mờ, loé xanh lạnh rồi lắng thành trắng),
     từ khoá đậm + phát sáng nhịp theo bass, vệt sáng quét qua câu chorus, ra đi bằng cách tan theo gió sang phải. Không rung chữ. */
  const EMPH = new Set(['violent', 'storm', 'mercy', 'alive', 'madness', 'overdrive', 'free']);
  const baseSize = (cue) => (cue.text === 'Violent storm' ? 100 : /^Have mercy/.test(cue.text) ? 68 : 64);
  const PADX = 90, PADY = 90;
  const tc = document.createElement('canvas'); tc.width = TEXT.w + PADX * 2 + 60; tc.height = TEXT.h + PADY * 2;
  const gc = document.createElement('canvas'); gc.width = tc.width; gc.height = tc.height;
  const tctx = tc.getContext('2d'), gctx = gc.getContext('2d');
  const wfont = (size, emph) => `${emph ? 600 : 500} ${size}px Inter, sans-serif`;
  function layoutText(cue) {
    if (cue._lay) return cue._lay;
    let size = baseSize(cue), lines;
    const src = cue.display ? cue.display.split('\n') : [cue.text];
    for (; ; size -= 2) {
      lines = [];
      const sp = (() => { tctx.font = wfont(size, false); return tctx.measureText(' ').width; })();
      for (const seg of src) {                                  // ngắt dòng theo độ rộng; ưu tiên ngắt dòng trước khi thu cỡ
        let cur = [], w = 0;
        for (const word of seg.split(' ')) {
          const emph = EMPH.has(word.toLowerCase().replace(/[^a-z']/g, ''));
          tctx.font = wfont(size, emph); const ww = tctx.measureText(word).width;
          if (cur.length && w + sp + ww > TEXT.w) { lines.push({ words: cur, w }); cur = []; w = 0; }
          cur.push({ text: word, emph, x: w ? w + sp : 0, ww }); w = w ? w + sp + ww : ww;
        }
        lines.push({ words: cur, w });
      }
      if (lines.length <= 2 || size <= 46) break;
    }
    let n = 0; for (const l of lines) for (const wd of l.words) wd.i = n++;
    return (cue._lay = { size, lines, n, maxW: Math.max(...lines.map((l) => l.w)) });
  }
  const mixc = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  const C_FLASH = [155, 201, 216], C_BASE = [234, 242, 245], C_EMPH = [250, 253, 255];
  const easeOut = (x) => 1 - Math.pow(1 - x, 3), easeIn = (x) => x * x;
  function drawLyrics(t, bass) {
    const cue = cueAt(t); if (!cue) return;
    const dur = cue.end - cue.start, lt = t - cue.start;
    const { size, lines, n, maxW } = layoutText(cue), lh = size * 1.22;
    const stag = Math.min(0.11, (dur * 0.3) / Math.max(1, n - 1)), IN = 0.34, OUT = 0.28, outStart = dur - 0.40;
    const chorus = /^c/.test(cue.sectionId) || n <= 2;
    tctx.clearRect(0, 0, tc.width, tc.height);
    tctx.textBaseline = 'middle'; tctx.textAlign = 'left';
    const blockTop = PADY + TEXT.h / 2 - (lines.length * lh) / 2;
    let drawn = 0;
    lines.forEach((ln, li) => {
      const cy = blockTop + li * lh + lh / 2;
      for (const wd of ln.words) {
        const p = easeOut(clamp((lt - wd.i * stag) / IN)), q = easeIn(clamp((lt - (outStart + Math.min(wd.i, 7) * 0.02)) / OUT));
        const al = p * (1 - q); if (al < 0.004) continue;
        const blur = 10 * (1 - p) + 8 * q, k = clamp((lt - wd.i * stag) / 0.7);
        tctx.save();
        tctx.globalAlpha = al; tctx.filter = blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : 'none';
        tctx.font = wfont(size, wd.emph);
        tctx.fillStyle = mixc(C_FLASH, wd.emph ? C_EMPH : C_BASE, k);
        tctx.fillText(wd.text, PADX + wd.x - 30 * (1 - p) + 54 * q, cy + 12 * (1 - p) - 6 * q);
        tctx.restore(); drawn++;
      }
    });
    if (!drawn) return;
    // đường chỉ sáng mảnh dưới chorus: vẽ dần từ trái, tan cùng câu
    if (chorus) {
      const lw = maxW * easeOut(clamp(lt / 0.55)), la = 0.55 * (1 - easeIn(clamp((lt - outStart) / OUT)));
      if (la > 0.01) { const y = blockTop + lines.length * lh + 8, g = tctx.createLinearGradient(PADX, 0, PADX + maxW, 0);
        g.addColorStop(0, `rgba(155,201,216,${la})`); g.addColorStop(1, 'rgba(155,201,216,0)'); tctx.fillStyle = g; tctx.fillRect(PADX, y, lw, 2.5); }
    }
    // vệt sáng quét qua chữ lúc câu vào (chỉ trên pixel có chữ)
    if (chorus && lt < 0.9) {
      const cx = PADX - 160 + easeOut(clamp(lt / 0.85)) * (maxW + 380);
      const g = tctx.createLinearGradient(cx - 90, 0, cx + 90, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      tctx.save(); tctx.globalCompositeOperation = 'source-atop'; tctx.fillStyle = g; tctx.fillRect(0, 0, tc.width, tc.height); tctx.restore();
    }
    // phát sáng xanh lạnh theo bass (bản mờ của chính chữ)
    gctx.clearRect(0, 0, gc.width, gc.height); gctx.drawImage(tc, 0, 0);
    gctx.globalCompositeOperation = 'source-in'; gctx.fillStyle = '#9BC9D8'; gctx.fillRect(0, 0, gc.width, gc.height); gctx.globalCompositeOperation = 'source-over';
    const ox = TEXT.x - PADX, oy = TEXT.y - PADY, sc = 1 + 0.014 * bass, cx = TEXT.x, cy0 = TEXT.y + TEXT.h / 2;
    ctx.save();
    ctx.translate(cx, cy0); ctx.scale(sc, sc); ctx.translate(-cx, -cy0);
    ctx.shadowColor = 'rgba(3,6,10,0.65)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 3; ctx.drawImage(tc, ox, oy);   // bóng tối cho độ đọc
    ctx.shadowColor = 'transparent';
    ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(18px)'; ctx.globalAlpha = 0.28 + 0.5 * bass; ctx.drawImage(gc, ox, oy);
    ctx.filter = 'blur(5px)'; ctx.globalAlpha = 0.12 + 0.22 * bass; ctx.drawImage(gc, ox, oy);
    ctx.restore();
  }

  /* ---------- dựng một khung ---------- */
  async function renderAt(t) {
    const dur = S.duration;
    t = clamp(t, 0, dur);
    // 1) nền: nội suy 2 khung liền kề (clip 24fps -> mượt ở 60fps), vòng lặp theo chu kỳ
    const f = ((t % loop.period) * loop.fps), i0 = Math.floor(f) % loop.frames, i1 = (i0 + 1) % loop.frames, fr = f - Math.floor(f);
    for (let k = 2; k < 8; k++) getFrame((i0 + k) % loop.frames).catch(() => {});
    const [a, b] = await Promise.all([getFrame(i0), getFrame(i1)]);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(a, 0, 0, W, H);
    if (fr > 0.004) { ctx.globalAlpha = fr; ctx.drawImage(b, 0, 0, W, H); ctx.globalAlpha = 1; }

    // 2) tín hiệu đã chuẩn hoá + gain theo section
    const g = at(S.gain, S.rate, t), eR = at(S.eRain, S.rate, t) * g, bG = at(S.bGlow, S.rate, t) * g, hi = at(S.high, S.rate, t);
    const phase = at(S.phase, S.rate, t);

    // 3) gradient tối nhẹ bên trái cho độ đọc chữ
    const lg = ctx.createLinearGradient(0, 0, 1300, 0); lg.addColorStop(0, 'rgba(8,12,18,0.20)'); lg.addColorStop(1, 'rgba(8,12,18,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);

    // 4) glow bão (cộng sáng, giới hạn phía phải)
    const ga = 0.02 + 0.08 * bG;
    const rg = ctx.createRadialGradient(GLOW.x, GLOW.y, 0, GLOW.x, GLOW.y, GLOW.r);
    rg.addColorStop(0, `rgba(155,201,216,${ga})`); rg.addColorStop(1, 'rgba(155,201,216,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg; ctx.fillRect(GLOW.x - GLOW.r, GLOW.y - GLOW.r, GLOW.r * 2, GLOW.r * 2);
    ctx.globalCompositeOperation = 'source-over';

    // 5) mưa: mật độ + tốc độ theo energy; hạt mờ dần trong vùng lời
    const density = 0.15 + 0.85 * eR, boost = 1 + 0.10 * hi;
    ctx.lineCap = 'round';
    for (const [list, rate] of [[S.rain.far, 0.7], [S.rain.near, 1]]) {
      const n = list.length, active = density * n, C = H + 140;
      for (let i = 0; i < n; i++) {
        const k = active - i; if (k <= 0) continue;
        const r = list[i], travel = r.s0 + r.v * phase * rate, cyc = travel % C, y = cyc - 70, x = ((r.x0 + TAN * cyc) % (W + 400) + (W + 400)) % (W + 400) - 200;
        const al = r.a * RAIN_GAIN * boost * clamp(k / 3) * (1 - 0.65 * softBox(x, y));
        if (al < 0.004) continue;
        ctx.strokeStyle = `rgba(200,225,235,${al.toFixed(3)})`; ctx.lineWidth = r.wid * 1.25;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + SIN * r.len, y + COS * r.len); ctx.stroke();
      }
    }

    // 6) lời
    drawLyrics(t, bG);

    // 7) tối dần 1,5 s cuối
    const fo = clamp((t - (dur - 1.5)) / 1.5);
    if (fo > 0) { ctx.fillStyle = `rgba(5,8,13,${fo})`; ctx.fillRect(0, 0, W, H); }
  }

  /* ---------- khởi tạo ---------- */
  async function init() {
    man = await fetchJson(`/labs/music/data/${slug}/manifest.json`);
    const dir = '/' + man.dataDir;
    [feat, lyrics, sections] = await Promise.all([fetchJson(`${dir}/features.json`), fetchJson(`${dir}/lyrics.json`, true), fetchJson(`${dir}/sections.json`, true)]);
    lyrics = lyrics || { cues: [], timingStatus: 'missing' }; sections = sections || { sections: [] };
    loop = man.art.loop;
    if (!loop.frames) throw new Error('chưa có khung nền lặp: chạy node labs/music/tools/prep-loop.mjs');
    const rate = feat.rate, n = feat.energy.length;
    S = { duration: feat.duration, rate, high: feat.high, gain: buildGain(rate, n), eRain: iir(feat.energy, rate, 0.06, 0.28), bGlow: iir(feat.bass, rate, 0.08, 0.45), rain: makeRain(mulberry32(man.seed)) };
    // pha mưa = tích phân tốc độ (0,6 → 1,4 lần theo energy) — tính trước nên seek không đổi kết quả
    S.phase = new Float64Array(n); let acc = 0;
    for (let i = 0; i < n; i++) { S.phase[i] = acc; acc += (0.6 + 0.8 * S.eRain[i] * S.gain[i]) / rate; }
    await Promise.all([document.fonts.load('500 56px Inter'), document.fonts.load('500 64px Inter'), document.fonts.load('600 64px Inter'), getFrame(0), getFrame(1)]);
    await document.fonts.ready;
    window.musicInfo = { slug, duration: S.duration, fps: man.video.fps, seed: man.seed, cues: lyrics.cues.length, timingStatus: lyrics.timingStatus };
    return window.musicInfo;
  }
  window.renderAt = renderAt;
  window.musicReady = init();
  window.musicReady.catch((e) => { console.error('[music] ' + e.message); });
  if (RENDER) return;

  /* ---------- preview: phát / tua / sửa timing ---------- */
  window.musicReady.then(() => {
    const audio = new Audio(encodeURI('/' + man.audio.path)); audio.preload = 'auto';
    const $ = (id) => document.getElementById(id), seek = $('seek'), timeEl = $('time'), listEl = $('cues'), stEl = $('st');
    let sel = 0, dirty = false, busy = false;
    const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
    const cues = lyrics.cues;
    const drawList = () => {
      listEl.innerHTML = cues.map((c, i) => `<div class="cue ${c.status}" data-i="${i}"><span class="t">${fmt(c.start)}–${fmt(c.end)}</span><span class="s">${c.status}</span><span>${c.text}</span></div>`).join('');
    };
    drawList();
    listEl.onclick = (e) => { const el = e.target.closest('.cue'); if (!el) return; sel = +el.dataset.i; audio.currentTime = Math.max(0, cues[sel].start - 0.5); mark(); };
    const mark = () => listEl.querySelectorAll('.cue').forEach((el, i) => el.classList.toggle('sel', i === sel));
    const tick = async () => {
      if (!busy) { busy = true; const t = audio.currentTime; try { await renderAt(t); } catch (e) { console.error(e.message); } busy = false;
        timeEl.textContent = fmt(t); seek.value = String(Math.round(t / S.duration * 1000));
        const c = cueAt(t); stEl.textContent = c ? c.status : '—';
        const cur = c ? cues.indexOf(c) : -1;
        listEl.querySelectorAll('.cue').forEach((el, i) => el.classList.toggle('on', i === cur)); }
      requestAnimationFrame(tick);
    };
    tick(); mark();
    const toggle = () => { if (audio.paused) { audio.play(); $('play').textContent = '❚❚'; } else { audio.pause(); $('play').textContent = '▶'; } };
    $('play').onclick = toggle;
    seek.oninput = () => { audio.currentTime = seek.value / 1000 * S.duration; };
    const curIdx = () => { const c = cueAt(audio.currentTime); return c ? cues.indexOf(c) : sel; };
    const download = () => {
      lyrics.timingStatus = cues.every((c) => c.status === 'verified') ? 'verified' : 'draft';
      const a = document.createElement('a'); a.download = 'lyrics.json'; a.href = URL.createObjectURL(new Blob([JSON.stringify(lyrics, null, 2)], { type: 'application/json' })); a.click();
    };
    $('dl').onclick = download;
    addEventListener('keydown', (e) => {
      const k = e.key; const step = e.shiftKey ? 0.1 : 2;
      if (k === ' ') { e.preventDefault(); toggle(); }
      else if (k === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - step);
      else if (k === 'ArrowRight') audio.currentTime = Math.min(S.duration, audio.currentTime + step);
      else if (k === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, curIdx() - 1); audio.currentTime = Math.max(0, cues[sel].start - 0.3); mark(); }
      else if (k === 'ArrowDown') { e.preventDefault(); sel = Math.min(cues.length - 1, curIdx() + 1); audio.currentTime = Math.max(0, cues[sel].start - 0.3); mark(); }
      else if (/^[seSE]$/.test(k) && cues.length) {
        const c = cues[sel], t = +audio.currentTime.toFixed(2);
        if (/s/i.test(k)) c.start = Math.min(t, c.end - 0.1); else c.end = Math.max(t, c.start + 0.1);
        c.status = 'draft'; dirty = true; drawList(); mark();
      } else if (/^[vV]$/.test(k) && cues.length) { const c = cues[sel]; c.status = c.status === 'verified' ? 'draft' : 'verified'; dirty = true; drawList(); mark(); }
      else if (/^[dD]$/.test(k)) download();
    });
    addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
  });
})();
