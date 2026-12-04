/* Video 3 — "What If Minecraft Came to Life?": dạng KỂ CHUYỆN theo timeline (không phải quiz).
   Mọi thứ là hàm thuần của thời gian t: frame(t) dựng lại cả màn hình. Clip MP4 được seek tới đúng khung (24fps) rồi vẽ lên canvas.
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __stepTo (bọc lại), QUIZ_DATA.audio.
   Dữ liệu: labs/story-clip/videos/minecraft-real-world.js (xem chú thích đầu file đó). Thoại: labs/story-clip/vo-timing.js (sinh bởi tools/vo-timing.mjs). */
(() => {
  const Q = new URLSearchParams(location.search);
  const FMT = Q.get('format') === 'shorts' ? 'shorts' : 'landscape';
  const LAND = FMT === 'landscape';
  const W = LAND ? 1920 : 1080, H = LAND ? 1080 : 1920;
  document.body.classList.add(LAND ? 'land' : 'port');

  const D = window.QUIZ_DATA, F = D[FMT], VO = window.V3_VO || {};
  const $ = (s) => document.querySelector(s);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const easeIO = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const backOut = (k) => { k = clamp(k); return 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); };
  const url = (p) => '../../' + encodeURI(p);
  const el = (tag, cls, css, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; };
  const hashf = (i, j, s = 0) => ((((i * 73856093) ^ (j * 19349663) ^ (s * 83492791)) >>> 0) % 1000) / 1000;
  const FPS = 24, SRC_W = 640, SRC_H = 360;

  // nhiễu hạt tĩnh (PRNG có seed) phủ lên nền mờ: chống "bậc thang" màu ở cảnh tối
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), im = x.createImageData(128, 128);
    let sd = 7; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 34; }
    x.putImageData(im, 0, 0); document.documentElement.style.setProperty('--noise', `url(${c.toDataURL()})`);
  })();

  /* ---------- video & ảnh ---------- */
  const vids = {}, pics = {};
  const loading = [];
  for (const [k, c] of Object.entries(D.clips)) {
    const v = document.createElement('video');
    v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = url(c.video);
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
    document.body.appendChild(v); vids[k] = v;
    loading.push(new Promise((r) => { if (v.readyState >= 2) r(); else { v.addEventListener('loadeddata', r, { once: true }); v.addEventListener('error', r, { once: true }); } }));
    const im = new Image(); im.src = url(c.image); pics[k] = im;
    loading.push(im.decode().catch(() => {}));
  }
  const clipTime = (t) => (Math.floor(clamp(t, 0, 10 - 1 / 24) * FPS + 1e-6) + .5) / FPS;   // giữa khung hình để chọn đúng khung
  function seek(k, t) {
    const v = vids[k], tt = clipTime(t);
    if (Math.abs(v.currentTime - tt) < 4e-4 && !v.seeking) return Promise.resolve();
    return new Promise((res) => { const done = () => { v.removeEventListener('seeked', done); res(); }; v.addEventListener('seeked', done); v.currentTime = tt; });
  }
  const view = (parent, w, h, css, cls) => {
    const cv = el('canvas', cls, css, parent); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    return { cv, ctx, w, h, key: '' };
  };
  const img = (o, parent, key, css, cls = 'png') => { const i = el('img', cls, css, parent); i.src = url(D.clips[key].image); o.imgs.push(i); return i; };

  /* ---------- các loại cảnh ---------- */
  const timeOf = (s, lt) => (s.at != null ? s.at : (s.from || 0) + lt * (s.speed || 1));
  const keysAt = (keys, x) => {            // nội suy mượt qua các mốc [[t, giá trị], ...]
    if (!keys || !keys.length) return 0;
    if (x <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (x <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], easeIO((x - a[0]) / (b[0] - a[0]))); }
    return keys[keys.length - 1][1];
  };
  const mkReq = (o, vw, clip, time, crop) => o.reqs.push({ vw, clip, time, crop: crop || [0, 0, SRC_W, SRC_H] });
  const col = (s) => D.clips[s.char || s.clip]?.color || '#F4F1E8';

  const KINDS = {
    /* Khung phim (chạy hoặc dừng) — ngang: toàn khung; dọc: cửa sổ giữa + nền mờ + ảnh/tên ở trên */
    frame: (o, s) => {
      const ac = col(s); o.root.style.setProperty('--ac', ac);
      if (LAND) {
        o.v = view(o.root, 1920, 1080, 'position:absolute;left:0;top:0;width:1920px;height:1080px');
        o.update = (t, lt, p) => {
          mkReq(o, o.v, s.clip, timeOf(s, lt));
          const a = s.push ? lerp(s.push[0], s.push[1], p) : 1, org = s.org || [.5, .5];
          o.v.cv.style.transformOrigin = `${org[0] * 100}% ${org[1] * 100}%`; o.v.cv.style.transform = `scale(${a})`;
        };
        return;
      }
      const wide = (s.panel || 'wide') === 'wide';
      const pw = 1080, ph = wide ? 608 : 810, py = wide ? 536 : 435;
      o.bg = view(o.root, 108, 192, '', 'bgblur'); el('div', 'shade', '', o.root);
      const box = el('div', '', `position:absolute;left:0;top:${py}px;width:${pw}px;height:${ph}px;overflow:hidden;background:#000`, o.root);
      o.v = view(box, pw, ph, `position:absolute;left:0;top:0;width:${pw}px;height:${ph}px`);
      el('div', '', `position:absolute;left:0;right:0;top:${py - 8}px;height:8px;background:${ac}`, o.root);
      el('div', '', `position:absolute;left:0;right:0;top:${py + ph}px;height:8px;background:${ac}`, o.root);
      if (s.char) {
        const c = D.clips[s.char];
        o.head = el('div', '', 'position:absolute;left:0;top:0;width:100%;height:440px', o.root);
        img(o, o.head, s.char, 'left:80px;top:120px;width:270px;height:270px;object-fit:contain');
        const nm = el('div', 'name', `left:390px;top:${c.name.length > 9 ? 150 : 200}px;font-size:${c.name.length > 9 ? 62 : 70}px;white-space:normal;width:560px`, o.head);
        nm.textContent = c.name; o.nm = nm;
        if (s.tag) { const tg = el('div', 'tagline', `left:392px;top:${c.name.length > 9 ? 330 : 300}px;font-size:34px`, o.head); tg.textContent = s.tag; }
      }
      o.update = (t, lt, p) => {
        const tm = timeOf(s, lt);
        let crop = [0, 0, SRC_W, SRC_H], cx = s.bgx ?? 320;
        if (!wide) {
          cx = keysAt(s.cx, lt); const cw = s.cw || 320, chh = cw * .75, cy = s.cy ?? 180;
          crop = [clamp(cx - cw / 2, 0, SRC_W - cw), clamp(cy - chh / 2, 0, SRC_H - chh), cw, chh];
        }
        mkReq(o, o.v, s.clip, tm, crop);
        mkReq(o, o.bg, s.clip, tm, [clamp(cx - 101, 0, SRC_W - 202), 0, 202, 360]);
        const a = s.push ? lerp(s.push[0], s.push[1], p) : 1, org = s.org || [.5, .5];
        o.v.cv.style.transformOrigin = `${org[0] * 100}% ${org[1] * 100}%`; o.v.cv.style.transform = `scale(${a})`;
        if (o.head) { const k = s.noPop ? 1 : backOut(lt / .4); o.head.style.opacity = s.noPop ? 1 : clamp(lt / .2); o.head.style.transform = `translateY(${(1 - k) * -40}px)`; }
      };
    },

    /* Thẻ giới thiệu nhân vật: nền mờ lấy từ khung phim, ảnh gốc nảy vào, tên pixel */
    card: (o, s) => {
      const ac = col(s); o.root.style.setProperty('--ac', ac);
      const bg = s.bg || { clip: s.char, at: 1 };
      o.bg = view(o.root, 256, 144, '', 'bgblur');
      el('div', 'shade', '', o.root);
      const two = (s.name || '').includes('\n'), ctr = !!s.center;
      if (!ctr) for (let i = 0; i < 7; i++) el('div', 'pxdeco', `left:${90 + i * 46}px;top:${i % 2 ? 252 : 260}px;width:${i % 3 ? 24 : 34}px;height:${i % 3 ? 24 : 34}px;opacity:${(.9 - i * .11).toFixed(2)}`, o.root);
      const nm = el('div', 'name', `left:90px;top:${two ? 320 : 340}px;font-size:${two ? 96 : 104}px;white-space:pre`, o.root); nm.textContent = s.name || '';
      const tg = el('div', 'tagline', `left:96px;top:${two ? 540 : 500}px;font-size:44px`, o.root); tg.textContent = s.tag || '';
      const im = img(o, o.root, s.char, `left:${ctr ? 510 : 960}px;top:70px;width:900px;height:900px;object-fit:contain`);
      o.update = (t, lt) => {
        mkReq(o, o.bg, bg.clip, bg.at ?? timeOf(bg, lt), [0, 0, SRC_W, SRC_H]);
        const k = backOut(lt / .55), f = Math.sin(lt * 2.1) * 10;
        const sil = s.sil ? 1 - clamp((lt - s.sil) / .5) : 0;                       // bóng đen → hiện màu thật
        im.style.filter = sil > 0 ? `brightness(${(1 - sil).toFixed(3)}) drop-shadow(0 18px 24px rgba(0,0,0,.55))` : '';
        im.style.opacity = clamp(lt / .25); im.style.transform = `translate(${ctr ? 0 : (1 - k) * 220}px,${f}px) scale(${lerp(.82, 1, k)})`;
        nm.style.opacity = clamp((lt - .1) / .2); nm.style.transform = `translateX(${(1 - easeOut((lt - .1) / .45)) * -140}px)`;
        tg.style.opacity = clamp((lt - .35) / .25); tg.style.transform = `translateX(${(1 - easeOut((lt - .35) / .45)) * -100}px)`;
      };
    },

    /* So sánh: ảnh Minecraft gốc (trái) và khung đời thật (phải) */
    compare: (o, s) => {
      const ac = col(s); o.root.style.setProperty('--ac', ac);
      o.bg = view(o.root, 256, 144, '', 'bgblur');
      el('div', 'shade', '', o.root);
      const pa = el('div', 'panel', 'left:110px;top:250px;width:640px;height:640px', o.root);
      const im = img(o, pa, s.char, 'left:30px;top:30px;width:580px;height:580px;object-fit:contain');
      const ta = el('div', 'tagp', 'left:110px;top:200px;font-size:30px', o.root); ta.textContent = 'MINECRAFT';
      const ar = el('div', 'arrow', 'left:772px;top:520px;font-size:56px', o.root); ar.textContent = '>';
      const pb = el('div', 'panel', 'left:850px;top:322px;width:980px;height:552px;overflow:hidden;padding:0', o.root);
      o.v = view(pb, 980, 552, 'position:absolute;left:-4px;top:-4px;width:980px;height:552px;transform-origin:50% 50%');
      const tb = el('div', 'tagp', 'left:850px;top:272px;font-size:30px', o.root); tb.textContent = 'OUR WORLD';
      o.update = (t, lt, p) => {
        const tm = timeOf(s, lt);
        mkReq(o, o.bg, s.clip, tm); mkReq(o, o.v, s.clip, tm, s.crop);
        const k1 = backOut(lt / .45), k2 = backOut((lt - .18) / .45);
        pa.style.opacity = im.style.opacity = clamp(lt / .2); pa.style.transform = `translateY(${(1 - k1) * 70}px)`;
        ta.style.opacity = clamp((lt - .1) / .2);
        pb.style.opacity = clamp((lt - .18) / .2); pb.style.transform = `translateY(${(1 - k2) * 70}px)`;
        tb.style.opacity = ar.style.opacity = clamp((lt - .3) / .2);
        o.v.cv.style.transform = `scale(${lerp(1, s.push || 1.04, p)})`;
      };
    },

    /* Hai ảnh nhân vật cạnh nhau (Steve đối chiếu Herobrine) */
    duo: (o, s) => {
      o.root.style.setProperty('--ac', '#DAF1FF');
      o.bg = view(o.root, 256, 144, '', 'bgblur');
      el('div', 'shade', '', o.root);
      const mk = (key, x, tag) => {
        const c = D.clips[key], ac = c.color;
        const p = el('div', 'panel', `left:${x}px;top:190px;width:690px;height:690px;--ac:${ac}`, o.root);
        img(o, p, key, 'left:40px;top:40px;width:610px;height:610px;object-fit:contain');
        const t = el('div', 'tagp', `left:${x}px;top:140px;font-size:32px;--ac:${ac}`, o.root); t.textContent = tag;
        return [p, t];
      };
      const A = mk(s.a, 170, D.clips[s.a].name), B = mk(s.b, 1060, D.clips[s.b].name);
      const q = el('div', 'arrow', 'left:884px;top:470px;font-size:88px;color:#DAF1FF;width:152px;text-align:center', o.root); q.textContent = '?';
      o.update = (t, lt) => {
        mkReq(o, o.bg, s.bgclip, s.bgat ?? 5);
        const k1 = backOut(lt / .45), k2 = backOut((lt - .15) / .45);
        A[0].style.opacity = A[1].style.opacity = clamp(lt / .2); A[0].style.transform = `translateY(${(1 - k1) * 70}px)`;
        B[0].style.opacity = B[1].style.opacity = clamp((lt - .15) / .2); B[0].style.transform = `translateY(${(1 - k2) * 70}px)`;
        q.style.opacity = clamp((lt - .5) / .2); q.style.transform = `scale(${lerp(.6, 1, backOut((lt - .5) / .35))})`;
      };
    },

    /* Năm nhân vật cùng lúc (kết) */
    grid5: (o, s) => {
      o.root.style.setProperty('--ac', '#F4F1E8');
      o.bg = view(o.root, 256, 144, '', 'bgblur');
      el('div', 'shade', '', o.root);
      const keys = s.chars, items = [];
      keys.forEach((k, i) => {
        const c = D.clips[k]; let x, y, w, h2, pic;
        if (LAND) { w = 330; h2 = 560; x = 75 + i * (w + 30); y = 260; pic = 290; }
        else { w = 300; h2 = 400; const row = i < 3 ? 0 : 1, n = row ? 2 : 3, ix = row ? i - 3 : i; x = (1080 - n * w - (n - 1) * 30) / 2 + ix * (w + 30); y = 470 + row * (h2 + 36); pic = 240; }
        const p = el('div', 'panel', `left:${x}px;top:${y}px;width:${w}px;height:${h2}px;--ac:${c.color}`, o.root);
        img(o, p, k, `left:${(w - pic) / 2 - 4}px;top:24px;width:${pic}px;height:${pic}px;object-fit:contain`);
        const nm = el('div', 'tagline', `left:0;width:100%;text-align:center;top:${pic + 52}px;font-size:${c.name.length > 9 ? 21 : 28}px;color:${c.color}`, p); nm.textContent = c.name;
        items.push(p);
      });
      o.update = (t, lt) => {
        mkReq(o, o.bg, s.bgclip, s.bgat ?? 5);
        items.forEach((p, i) => { const k = backOut((lt - i * .12) / .45); p.style.opacity = clamp((lt - i * .12) / .15); p.style.transform = `translateY(${(1 - k) * 90 + Math.sin(lt * 2 + i) * 5}px)`; });
      };
    },
  };

  /* ---------- trạng thái dựng ---------- */
  const shots = [...F.shots].sort((a, b) => a.t0 - b.t0);
  const live = new Map();
  const shotsEl = $('#shots');
  const TOTAL = F.total;

  /* nhãn chữ */
  const labels = (F.labels || []).map((L) => {
    const e = el('div', `lab ${L.align || 'c'}${L.big ? ' big' : ''}`, `left:${L.x ?? W / 2}px;top:${L.y}px;font-size:${L.size || (LAND ? 56 : 52)}px;--ac:${L.color || '#F4F1E8'}`, $('#labels'));
    el('div', 'chip', '', e).textContent = L.text;
    if (L.sub) el('div', 'chip sub', '', e).textContent = L.sub;
    e.style.display = 'none'; return { L, e };
  });
  const updLabels = (t) => {
    for (const { L, e } of labels) {
      const on = t >= L.t0 && t < L.t1; e.style.display = on ? 'flex' : 'none'; if (!on) continue;
      const a = clamp((t - L.t0) / .3), b = clamp((L.t1 - t) / .22);
      e.style.opacity = (Math.min(1, a * 2) * b).toFixed(3);
      e.style.transform = `translate(${(L.align || 'c') === 'c' ? '-50%' : (L.align === 'r' ? '-100%' : '0')},0) scale(${lerp(.7, 1, backOut(a)).toFixed(4)})`;
      e.style.transformOrigin = (L.align || 'c') === 'c' ? '50% 50%' : (L.align === 'r' ? '100% 50%' : '0 50%');
    }
  };

  /* phụ đề: mỗi câu thoại (mốc từ vo-timing.js), câu dài tách đôi theo số ký tự */
  const MAXC = LAND ? 100 : 40;
  const subs = [];
  for (const v of F.voice) {
    const info = VO[v.id]; if (!info) continue;
    for (const s of info.sents) {
      const words = s.text.split(/\s+/), n = Math.max(1, Math.ceil(s.text.length / MAXC)), tot = s.text.length;
      const chunks = []; let cur = [], len = 0, ci = 0;
      for (const w of words) { cur.push(w); len += w.length + 1; if (ci < n - 1 && len >= tot * (ci + 1) / n) { chunks.push(cur.join(' ')); cur = []; ci++; } }
      if (cur.length) chunks.push(cur.join(' '));
      let a = v.at + s.t0; const span = (s.t1 - s.t0), sum = chunks.reduce((q, c) => q + c.length, 0);
      for (const c of chunks) { const d = span * c.length / sum; subs.push({ t0: a, t1: a + d, text: c }); a += d; }
    }
  }
  subs.sort((a, b) => a.t0 - b.t0);
  const subEl = $('#subs'), subSpan = subEl.firstElementChild; let subCur = -2;
  const updSubs = (t) => {
    let i = subs.findIndex((s, k) => t >= s.t0 - .04 && t < Math.min(s.t1 + .28, subs[k + 1] ? subs[k + 1].t0 - .02 : 1e9));
    if (i !== subCur) { subCur = i; if (i >= 0) subSpan.textContent = subs[i].text; }
    if (i < 0) { subEl.style.opacity = 0; return; }
    const s = subs[i], end = Math.min(s.t1 + .28, subs[i + 1] ? subs[i + 1].t0 - .02 : 1e9);
    subEl.style.opacity = Math.min(clamp((t - s.t0 + .04) / .12), clamp((end - t) / .12)).toFixed(3);
  };

  /* chuyển cảnh pixel + chớp sáng */
  const wc = $('#wipe'); wc.width = LAND ? 48 : 27; wc.height = LAND ? 27 : 48; const wx = wc.getContext('2d');
  const updWipe = (t) => {
    wx.clearRect(0, 0, wc.width, wc.height);
    (F.wipes || []).forEach((w, wi) => {
      const d = w.d || .34, u = (t - (w.t - d / 2)) / d; if (u <= 0 || u >= 1) return;
      const cov = u < .5 ? u * 2 : (1 - u) * 2; wx.fillStyle = w.color || '#101820';
      for (let j = 0; j < wc.height; j++) for (let i = 0; i < wc.width; i++) if (hashf(i, j, wi + 1) < cov) wx.fillRect(i, j, 1, 1);
    });
    let fl = 0, fc = '#fff';
    for (const f of F.flashes || []) { const d = f.d || .5, u = Math.abs(t - f.t) / (d / 2); if (u < 1) { const a = (f.peak ?? .8) * (1 - u) * (1 - u); if (a > fl) { fl = a; fc = f.color || '#fff'; } } }
    $('#flash').style.opacity = fl.toFixed(3); $('#flash').style.background = fc;
  };

  /* ---------- dựng 1 khung ---------- */
  let last = -1;
  async function frame(t) {
    t = clamp(t, 0, TOTAL - 1e-6); last = t;
    const act = shots.filter((s) => t >= s.t0 && t < s.t1);
    for (const [s, o] of live) if (!act.includes(s)) { o.root.remove(); live.delete(s); }
    const fresh = [];
    for (const s of act) if (!live.has(s)) {
      const o = { s, root: el('div', 'shot', '', shotsEl), imgs: [], reqs: [] };
      KINDS[s.kind](o, s); live.set(s, o); fresh.push(o);
    }
    const reqs = [];
    for (const [s, o] of live) { o.reqs = []; o.update(t, t - s.t0, clamp((t - s.t0) / (s.t1 - s.t0))); reqs.push(...o.reqs); }
    await Promise.all(fresh.flatMap((o) => o.imgs.map((i) => i.decode().catch(() => {}))));
    for (const r of reqs) {
      const key = `${r.clip}|${clipTime(r.time)}|${r.crop.map((x) => x.toFixed(1))}`;
      if (r.vw.key === key) continue;
      await seek(r.clip, r.time);
      const [sx, sy, sw, sh] = r.crop; r.vw.ctx.drawImage(vids[r.clip], sx, sy, sw, sh, 0, 0, r.vw.w, r.vw.h); r.vw.key = key;
    }
    updLabels(t); updSubs(t); updWipe(t);
  }

  /* ---------- hợp đồng với render.mjs ---------- */
  F.audio = { ...(F.audio || {}), voice: F.voice.filter((v) => VO[v.id]).map((v) => ({ scene: v.id, file: VO[v.id].file, delay: 0, volume: v.volume })) };
  window.QUIZ_DATA.audio = F.audio;
  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = F.voice.map((v) => ({ id: v.id, start: v.at })).sort((a, b) => a.start - b.start);
  const fontsReady = Promise.all(['700 40px Silkscreen', '400 40px PressStart', '700 40px InterV3', '800 40px InterV3'].map((f) => document.fonts.load(f, 'ABC abc 0123 .?!'))).then(() => document.fonts.ready);
  window.__quizReady = Promise.all([fontsReady, ...loading]).then(() => frame(Q.get('t') ? +Q.get('t') : 0));

  // render.mjs gọi __stepTo(ms) mỗi khung: sau khi đồng hồ ảo tiến, dựng khung ở đúng thời điểm đó
  const orig = window.__stepTo;
  window.__stepTo = async (ms) => { if (orig) await orig(ms); await frame(ms / 1000); };
  window.__snapTo = async (ms) => { await frame(ms / 1000); };      // chụp nhanh: nhảy thẳng tới mốc (render.mjs --snap dùng nếu có)

  // xem trực tiếp trên trình duyệt: mặc định tự chạy; ?t=GIÂY để xem đứng tại một mốc
  let t0 = null, busy = false;
  const loop = (now) => {
    if (t0 == null) t0 = now;
    if (!busy) { busy = true; frame(clamp((now - t0) / 1000, 0, TOTAL)).then(() => { busy = false; }); }
    window.requestAnimationFrame(loop);
  };
  window.__quizPlay = () => { if (!window.__RENDER) { t0 = null; window.requestAnimationFrame(loop); } };
  const fit = () => { const k = Math.min(innerWidth / W, innerHeight / H); $('#stage').style.transform = `scale(${k})`; };
  if (!window.__RENDER) { fit(); addEventListener('resize', fit); if (Q.get('t') == null) window.__quizReady.then(() => window.__quizPlay()); }

  /* ---------- SFX (tổng hợp offline theo đúng mốc trong dữ liệu) ---------- */
  window.__quizAudio = async () => {
    const sr = 48000, ac = new OfflineAudioContext(2, Math.ceil(sr * (TOTAL + 1)), sr);
    const master = ac.createGain(); master.gain.value = .8;
    const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination);
    let ns = 123456789; const nr = () => { ns = (ns * 1664525 + 1013904223) >>> 0; return ns / 4294967296; };
    const tone = (t, f, d, o = {}) => {
      const { type = 'sine', gain = .3, to = null, at = .01 } = o;
      const osc = ac.createOscillator(), g = ac.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t); if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      osc.connect(g).connect(master); osc.start(t); osc.stop(t + d + .05);
    };
    const noise = (t, d, o = {}) => {
      const { gain = .2, type = 'bandpass', f = 1000, to = null, q = 1, rise = 0 } = o;
      const len = Math.max(1, Math.floor(sr * d)), buf = ac.createBuffer(1, len, sr), dd = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
      if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
      const g = ac.createGain();
      if (rise) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + d * rise); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      else { g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
      src.connect(fl).connect(g).connect(master); src.start(t);
    };
    // lớp nền môi trường: nhiễu lọc, vào/ra mượt, gợn biên độ chậm
    const bed = (t, d, o = {}) => {
      const { gain = .05, f = 800, q = .7, type = 'bandpass', wob = .25 } = o;
      const len = Math.floor(sr * Math.min(d, 8)), buf = ac.createBuffer(1, len, sr), dd = buf.getChannelData(0);
      for (let i = 0; i < len; i++) dd[i] = nr() * 2 - 1;
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = ac.createGain(); g.gain.setValueAtTime(.0001, t);
      const fi = Math.min(1.2, d / 3);
      g.gain.linearRampToValueAtTime(gain, t + fi);
      for (let x = t + fi; x < t + d - fi; x += 1.1) g.gain.linearRampToValueAtTime(gain * (1 - wob + wob * nr() * 2), x + 1.1);
      g.gain.linearRampToValueAtTime(.0001, t + d);
      src.connect(fl).connect(g).connect(master); src.start(t); src.stop(t + d + .1);
    };
    const V = {
      pop: (t) => tone(t, 420, .1, { gain: .22, to: 900 }),
      whoosh: (t, o) => noise(t, o.d || .45, { gain: .2, f: 350, to: 3800, q: .8, rise: .5 }),
      pixel: (t) => { for (let i = 0; i < 10; i++) { noise(t + i * .03, .03, { gain: .09, type: 'highpass', f: 3200 + (i % 3) * 900 }); if (i % 3 === 0) tone(t + i * .03, 700 + i * 120, .03, { type: 'square', gain: .05 }); } },
      thud: (t) => { tone(t, 130, .32, { gain: .5, to: 48 }); noise(t, .22, { gain: .16, type: 'lowpass', f: 700 }); },
      clink: (t) => { tone(t, 2300, .4, { gain: .12 }); tone(t + .01, 3500, .28, { gain: .07 }); noise(t, .03, { gain: .1, type: 'highpass', f: 5000 }); },
      splash: (t) => noise(t, .38, { gain: .16, f: 1800, to: 600, q: .5 }),
      step: (t) => { noise(t, .09, { gain: .2, type: 'lowpass', f: 520 }); tone(t, 95, .1, { gain: .16, to: 55 }); },
      paw: (t) => noise(t, .07, { gain: .09, type: 'lowpass', f: 900 }),
      confetti: (t) => { tone(t, 300, .12, { gain: .3, to: 120 }); noise(t, .1, { gain: .22, type: 'highpass', f: 1200 }); for (let i = 0; i < 6; i++) noise(t + .05 + i * .06, .14, { gain: .08, f: 3000 + i * 400, q: .6 }); [1568, 1976, 2349].forEach((f, i) => tone(t + .04 + i * .06, f, .45, { gain: .07 })); },
      chime: (t) => { tone(t, 1320, .7, { gain: .18 }); tone(t + .02, 1980, .55, { gain: .1 }); },
      shimmer: (t) => [1760, 2349, 2960].forEach((f, i) => tone(t + i * .07, f, .9, { gain: .05, at: .05 })),
      swell: (t, o) => { noise(t, o.d || 3, { gain: .22, type: 'lowpass', f: 300, to: 3000, q: .8, rise: .85 }); tone(t, 60, o.d || 3, { gain: .16, to: 95, at: (o.d || 3) * .6 }); },
      wing: (t) => noise(t, .9, { gain: .13, f: 180, to: 700, q: .9, rise: .45 }),
      boom: (t) => { tone(t, 80, 1.1, { gain: .5, to: 34 }); noise(t, .6, { gain: .16, type: 'lowpass', f: 600 }); },
      sparkle: (t) => [2400, 3100, 4000].forEach((f, i) => tone(t + i * .05, f, .25, { gain: .05 })),
      tick: (t) => tone(t, 1300, .03, { type: 'square', gain: .05 }),
    };
    const BEDS = {
      water: { gain: .075, f: 1100, q: .5, wob: .35 },
      wind: { gain: .06, f: 380, q: .6, type: 'lowpass', wob: .5 },
      garden: { gain: .025, f: 3200, q: .4, wob: .4 },
      city: { gain: .06, f: 260, q: .5, type: 'lowpass', wob: .3 },
      forest: { gain: .05, f: 600, q: .45, type: 'lowpass', wob: .5 },
      leaves: { gain: .025, f: 4200, q: .5, wob: .6 },
    };
    for (const e of F.sfx || []) {
      if (e.t < 0 || e.t >= TOTAL) continue;
      if (e.n.startsWith('bed-')) { const b = BEDS[e.n.slice(4)]; if (b) bed(e.t, e.d || 6, { ...b, gain: b.gain * (e.g ?? 1) }); }
      else if (V[e.n]) V[e.n](e.t, e);
    }
    const buf = await ac.startRendering();
    const n = buf.length, ch = buf.numberOfChannels;
    const bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, chans[c][i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };
})();
