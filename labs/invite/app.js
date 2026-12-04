/* Thiệp mời cưới động — 9:16, 1080×1920, 30fps, 24s. Mọi thứ là HÀM THUẦN của thời gian: renderAt(t).
   Hợp đồng với tools/render.mjs: __quizReady, __quizPlay, __quizAudio, __quizTotalSeconds, __quizTimeline, __snapTo (+ QUIZ_DATA trong invite-demo.js).
   Không dùng GSAP/CSS animation: mọi chuyển động tính trực tiếp theo t nên chụp mốc bất kỳ (--snap) đều chính xác.

   Dòng thời gian (tuyệt đối, giây):
   00–04.3  cửa khép + dấu sáp, "Trân trọng kính mời"
   04.3–08  dấu sáp vỡ, cửa mở (3D), ánh sáng tràn, cánh hoa
   08.3–11.6 vườn: vọng đình hiện ra, cặp đôi bước vào, camera tiến chậm (thị sai 3 dải)
   11.6–15  tên cô dâu chú rể (mặt nạ loang từ hai phía)
   15–19    cảnh giấy: ngày giờ, địa điểm (mặt nạ loang tròn từ dưới lên)
   19–24    phong thư bay vào, lời kết, RSVP; mờ về kem ở cuối để lặp mượt */
(() => {
  const I = window.INVITE, TX = I.text, TOTAL = I.total;
  const $ = (id) => document.getElementById(id);
  if (window.__RENDER) document.body.classList.add('render');
  for (const [k, v] of Object.entries(I.tokens)) document.documentElement.style.setProperty('--' + k, v);

  /* ---------- toán ---------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263 + I.seed) | 0; h = (h ^ (h >>> 13)) * 1274126177; return (((h ^ (h >>> 16)) >>> 0) % 100000) / 100000; };
  const kv = (t, a) => {
    if (t <= a[0][0]) return a[0][1];
    for (let i = 0; i < a.length - 1; i++) if (t < a[i + 1][0]) return lerp(a[i][1], a[i + 1][1], eio((t - a[i][0]) / (a[i + 1][0] - a[i][0])));
    return a[a.length - 1][1];
  };

  /* ---------- chữ: tách ký tự (NFC để dấu tiếng Việt không rời chữ) ---------- */
  const splits = [];
  function setChars(e, str) {
    str = str.normalize('NFC'); e.textContent = '';
    const chars = [], words = str.split(' ');
    words.forEach((w, wi) => {
      const ws = document.createElement('span'); ws.style.cssText = 'display:inline-block;white-space:nowrap';
      for (const c of w) { const s = document.createElement('i'); s.className = 'ch'; s.textContent = c; ws.appendChild(s); chars.push(s); }
      e.appendChild(ws); if (wi < words.length - 1) e.appendChild(document.createTextNode(' '));
    });
    return chars;
  }
  const addSplit = (id, text, o) => { const e = $(id); splits.push({ e, chars: setChars(e, text), st: .04, dur: .7, dy: 16, blur: 7, ...o }); };
  const setPlain = (id, text) => { $(id).textContent = text.normalize('NFC'); };

  function build() {
    addSplit('kicker', TX.kicker, { t0: .9, st: .045, dur: .6, ls: [.34, .5] });
    addSplit('invite1', TX.invite[0], { t0: 1.55, st: .075, dur: .9, dy: 24, blur: 10 });
    addSplit('invite2', TX.invite[1], { t0: 2.15, st: .075, dur: .9, dy: 24, blur: 10 });
    addSplit('family', TX.family, { t0: 11.4, st: .04, dur: .6, ls: [.3, .45] });
    setPlain('bride', TX.bride); setPlain('groom', TX.groom);
    addSplit('dayName', TX.dayName, { t0: 15.5, st: .06, dur: .6, ls: [.4, .6] });
    setPlain('day', TX.day);
    addSplit('monthYear', TX.monthYear, { t0: 16.35, st: .035, dur: .6 });
    addSplit('time', TX.time, { t0: 16.85, st: .05, dur: .7 });
    addSplit('venueName', TX.venue, { t0: 17.25, st: .035, dur: .7 });
    addSplit('addr1', TX.addr[0], { t0: 17.7, st: .02, dur: .6, dy: 10, blur: 5 });
    addSplit('addr2', TX.addr[1], { t0: 17.95, st: .02, dur: .6, dy: 10, blur: 5 });
    addSplit('close1', TX.closing[0], { t0: 20.0, st: .03, dur: .7 });
    addSplit('close2', TX.closing[1], { t0: 20.5, st: .024, dur: .7 });
    addSplit('rsvpLabel', TX.rsvpLabel, { t0: 21.1, st: .022, dur: .6 });
    addSplit('rsvpPhone', TX.rsvpPhone, { t0: 21.45, st: .04, dur: .6 });
    sprites();
  }

  /* ---------- sprite cho canvas (vẽ một lần) ---------- */
  let glowSprite, petals = [];
  function sprites() {
    glowSprite = document.createElement('canvas'); glowSprite.width = glowSprite.height = 64;
    let g = glowSprite.getContext('2d'), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,240,196,1)'); rg.addColorStop(.25, 'rgba(255,226,160,.55)'); rg.addColorStop(1, 'rgba(255,220,150,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const cols = [['#F3D5D0', '#E3A9AA'], ['#FBEFE6', '#E9CFC2'], ['#EEC3C3', '#D79A9F']];
    for (const [a, b] of cols) {
      const c = document.createElement('canvas'); c.width = 56; c.height = 36; const x = c.getContext('2d');
      const gr = x.createLinearGradient(0, 0, 56, 36); gr.addColorStop(0, a); gr.addColorStop(1, b);
      x.fillStyle = gr; x.beginPath(); x.moveTo(3, 18); x.bezierCurveTo(10, -2, 44, -2, 53, 18); x.bezierCurveTo(44, 38, 10, 38, 3, 18); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(8, 18); x.quadraticCurveTo(28, 14, 48, 18); x.stroke();
      petals.push(c);
    }
  }

  /* ---------- phần tử ---------- */
  const E = {};
  ['stage', 'paper', 'world', 'lakeFar', 'lakeMid', 'lakeNear', 'gazebo', 'coupleWrap', 'couple', 'coupleShadow', 'bloom', 'doors', 'doorL', 'doorR',
    'ps', 'venue', 'envelope', 'fx', 'b1', 'b2', 'b3', 'b4', 'rule1', 'rule3', 'rule4', 'bride', 'groom', 'amp', 'day', 'grain', 'fade']
    .forEach((k) => { E[k] = $(k); });
  const ctx = E.fx.getContext('2d');

  const vis = (e, on) => { e.style.visibility = on ? 'visible' : 'hidden'; };
  const soft = (e, k, dir) => { // mặt nạ quét mềm; dir: 1 trái→phải, -1 phải→trái
    if (k >= 1) { e.style.webkitMaskImage = e.style.maskImage = 'none'; return; }
    const p = lerp(-16, 116, k), g = `linear-gradient(${dir > 0 ? 90 : 270}deg,#000 ${p}%,transparent ${p + 16}%)`;
    e.style.webkitMaskImage = e.style.maskImage = g;
  };
  const show = (e, k, { dy = 0, blur = 0, scale = 1 } = {}) => {
    e.style.opacity = k;
    e.style.transform = k >= 1 ? 'none' : `translateY(${(1 - k) * dy}px) scale(${lerp(scale, 1, k)})`;
    e.style.filter = k >= 1 || !blur ? 'none' : `blur(${(1 - k) * blur}px)`;
  };
  const blockExit = (e, t, a, b) => { // mờ + trôi lên + nhoè khi rời cảnh
    const k = eio(seg(t, a, b));
    e.style.opacity = 1 - k; e.style.transform = `translateY(${-k * 36}px)`; e.style.filter = k > 0 ? `blur(${k * 8}px)` : 'none';
  };

  /* ---------- dựng khung tại thời điểm t ---------- */
  function renderAt(t) {
    /* nền / cửa / phong cảnh */
    const push = eio(seg(t, 4.0, 16.5));
    E.lakeFar.style.transform = `scale(${1 + .035 * push})`;
    E.lakeMid.style.transform = `scale(${1 + .06 * push})`;
    E.lakeNear.style.transform = `scale(${1 + .11 * push})`;

    const gz = eo(seg(t, 8.3, 9.9));
    E.gazebo.style.opacity = gz;
    E.gazebo.style.filter = gz >= 1 ? 'none' : `blur(${(1 - gz) * 10}px)`;
    E.gazebo.style.transform = `translateY(${(1 - gz) * 40}px) scale(${(.95 + .05 * gz) * (1 + .05 * push)})`;

    const cw = seg(t, 9.3, 15.6), cs = lerp(.42, .33, cw), cb = lerp(1892, 1772, cw), ck = eo(seg(t, 9.3, 10.8));
    E.coupleWrap.style.opacity = ck;
    E.coupleWrap.style.filter = ck >= 1 ? 'none' : `blur(${(1 - ck) * 12}px)`;
    E.couple.style.transform = `translate(${540 - 485 * cs}px,${cb - 1366 * cs}px) scale(${cs})`;
    const sw = 1000 * cs * .9, sh = 150 * cs / .4 * .42;
    E.coupleShadow.style.width = sw + 'px'; E.coupleShadow.style.height = sh + 'px';
    E.coupleShadow.style.transform = `translate(${540 - sw / 2}px,${cb - sh * .5 - 4}px)`;

    E.bloom.style.opacity = kv(t, [[4.2, 0], [4.9, .62], [6.2, .34], [8.4, 0]]);

    const ang = 88 * eio(seg(t, 4.35, 7.7));
    E.doorL.style.transform = `rotateY(${ang}deg)`; E.doorR.style.transform = `rotateY(${-ang}deg)`;
    const sh2 = .6 * seg(t, 4.35, 7.6); E.doorL.style.setProperty('--sh', sh2); E.doorR.style.setProperty('--sh', sh2);
    E.doors.style.transform = `scale(${1 + .025 * eo(seg(t, 0, 7.8))})`;
    E.doors.style.opacity = 1 - seg(t, 7.4, 7.9);
    vis(E.doors, t < 7.95);

    /* cảnh giấy: mặt nạ loang tròn từ phía dưới */
    const pk = eio(seg(t, 14.8, 16.7));
    vis(E.ps, pk > 0);
    const R = lerp(-420, 3000, pk);
    E.ps.style.webkitMaskImage = E.ps.style.maskImage = pk >= 1 ? 'none' : `radial-gradient(circle at 540px 1560px,#000 ${R}px,transparent ${R + 420}px)`;
    const vk = eo(seg(t, 15.3, 16.7));
    E.venue.style.opacity = vk; E.venue.style.transform = `translateY(${(1 - vk) * 150}px)`;

    const ek = seg(t, 19.0, 20.4), ex = eo(ek), ey = eio(ek);
    const cx = lerp(690, 540, ex), cy = lerp(1560, 470, ey) + Math.sin(t * 1.5) * 5 * ex, sc = lerp(1, .62, ey), rot = lerp(10, -4, ex);
    E.envelope.style.opacity = eo(seg(t, 19.0, 19.55));
    E.envelope.style.transform = `translate(${cx - 402.5}px,${cy - 313.5}px) rotate(${rot}deg) scale(${sc})`;

    /* chữ */
    vis(E.b1, t >= .5 && t <= 4.6); blockExit(E.b1, t, 3.9, 4.5);
    vis(E.b2, t >= 11.3 && t <= 15.8); blockExit(E.b2, t, 14.9, 15.7);
    vis(E.b3, t >= 15.2 && t <= 19.3); blockExit(E.b3, t, 18.6, 19.2);
    vis(E.b4, t >= 19.2);
    for (const s of splits) {
      const n = s.chars.length;
      for (let j = 0; j < n; j++) {
        const k = eo(seg(t, s.t0 + j * s.st, s.t0 + j * s.st + s.dur)), c = s.chars[j].style;
        c.opacity = k; c.transform = k >= 1 ? 'none' : `translateY(${(1 - k) * s.dy}px)`; c.filter = k >= 1 ? 'none' : `blur(${(1 - k) * s.blur}px)`;
      }
      if (s.ls) { const kk = eo(seg(t, s.t0, s.t0 + n * s.st + s.dur)), v = lerp(s.ls[0], s.ls[1], kk) + 'em'; s.e.style.letterSpacing = v; s.e.style.paddingLeft = v; }
    }
    E.rule1.style.width = lerp(0, 240, eo(seg(t, 1.4, 2.4))) + 'px';
    E.rule3.style.width = lerp(0, 180, eo(seg(t, 16.6, 17.3))) + 'px';
    E.rule4.style.width = lerp(0, 200, eo(seg(t, 21.0, 21.7))) + 'px';
    const nb = eio(seg(t, 11.8, 13.2)), ng = eio(seg(t, 12.2, 13.6)), na = eio(seg(t, 12.7, 13.9));
    soft(E.bride, nb, 1); E.bride.style.filter = nb >= 1 ? 'none' : `blur(${(1 - nb) * 7}px)`;
    soft(E.groom, ng, -1); E.groom.style.filter = ng >= 1 ? 'none' : `blur(${(1 - ng) * 7}px)`;
    soft(E.amp, na, 1); E.amp.style.opacity = clamp(na * 3);
    show(E.day, eo(seg(t, 15.8, 17.2)), { blur: 14, scale: 1.1 });

    /* hạt giấy nhấp nháy theo khung 24fps */
    const f = Math.floor(t * 24);
    E.grain.style.backgroundPosition = `${Math.floor(hash(f, 1) * 256)}px ${Math.floor(hash(f, 2) * 256)}px`;

    /* mờ vào/ra từ màu kem */
    E.fade.style.opacity = clamp((1 - eo(seg(t, 0, 1.5))) + eio(seg(t, 23.2, 24)));

    drawFx(t);
  }

  /* ---------- canvas: bụi sáng, tia nắng, dấu sáp vỡ, cánh hoa ---------- */
  function drawFx(t) {
    ctx.clearRect(0, 0, 1080, 1920);
    const env = eo(seg(t, .4, 2.2)) * (1 - seg(t, 22.8, 24));
    // bụi sáng bay lên chậm
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 58; i++) {
      const r = 3 + hash(i, 3) * 7, vy = 8 + hash(i, 4) * 24;
      const x = hash(i, 1) * 1080 + Math.sin(t * (.25 + hash(i, 5) * .4) + i) * (18 + hash(i, 6) * 30);
      const y = (((hash(i, 2) * 1920 - vy * t) % 1920) + 1920) % 1920;
      const tw = .55 + .45 * Math.sin(t * (1 + hash(i, 7) * 2.2) + i * 1.7);
      ctx.globalAlpha = env * (.18 + .42 * hash(i, 8)) * tw;
      ctx.drawImage(glowSprite, x - r * 4, y - r * 4, r * 8, r * 8);
    }
    // quầng sáng quanh dấu sáp trước khi vỡ
    const sg = kv(t, [[3.0, 0], [4.25, .6], [4.5, .75], [5.4, 0]]);
    if (sg > 0.001) {
      const rad = 110 + 150 * seg(t, 3, 4.6) + 220 * seg(t, 4.3, 5.2);
      const g = ctx.createRadialGradient(540, 888, 0, 540, 888, rad);
      g.addColorStop(0, 'rgba(255,244,205,.95)'); g.addColorStop(.4, 'rgba(255,232,175,.38)'); g.addColorStop(1, 'rgba(255,225,160,0)');
      ctx.globalAlpha = sg; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(540, 888, rad, 0, 7); ctx.fill();
    }
    // tia nắng xiên khi cửa mở
    const ra = kv(t, [[4.3, 0], [5.3, .26], [7.6, .16], [9.4, 0]]);
    if (ra > 0.001) {
      // chỉ vẽ trong khe hở giữa hai cánh cửa (mép trong của cánh sau phép chiếu phối cảnh 2300px)
      const th = 88 * eio(seg(t, 4.35, 7.7)) * Math.PI / 180, gapL = 540 + (540 * Math.cos(th) - 540) * 2300 / (2300 + 540 * Math.sin(th));
      ctx.save(); ctx.beginPath(); ctx.rect(gapL, 0, 1080 - 2 * gapL, 1920); ctx.clip(); ctx.translate(540, 840);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (i - 3) * .3 + Math.sin(t * .3 + i * 1.3) * .035, w = .06 + hash(i, 9) * .05, L = 1900;
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
        g.addColorStop(0, 'rgba(255,248,228,1)'); g.addColorStop(1, 'rgba(255,248,228,0)');
        ctx.globalAlpha = ra * (.5 + .5 * hash(i, 10)); ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); ctx.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    // mảnh dấu sáp văng ra
    const sa = t - 4.3;
    if (sa > 0 && sa < 1.4) {
      const cols = ['#6E7A4B', '#8A9566', '#5C6840'];
      for (let i = 0; i < 18; i++) {
        const an = hash(i, 11) * 6.283, sp = 150 + hash(i, 12) * 420, sz = 6 + hash(i, 13) * 12;
        const x = 540 + Math.cos(an) * sp * sa * .9, y = 888 + Math.sin(an) * sp * sa * .9 - 120 * sa + 900 * sa * sa * .5;
        ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 14) * 6 + sa * (3 + hash(i, 15) * 6));
        ctx.globalAlpha = (1 - seg(sa, .5, 1.4)) * .95; ctx.fillStyle = cols[i % 3];
        ctx.beginPath(); ctx.moveTo(-sz, -sz * .4); ctx.lineTo(sz, 0); ctx.lineTo(-sz * .2, sz * .8); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
    // cánh hoa trôi
    for (let i = 0; i < 34; i++) {
      const ts = 5.0 + hash(i, 20) * 5.5, life = 8.5, age = t - ts;
      if (age < 0 || age > life) continue;
      const x0 = 540 + (hash(i, 21) - .5) * 520, y0 = 520 + hash(i, 22) * 700, vx = (hash(i, 23) - .5) * 360, vy = 55 + hash(i, 24) * 80;
      const x = x0 + vx * (1 - Math.exp(-age * 1.4)) / 1.4 + Math.sin(age * 1.3 + i) * 46, y = y0 + vy * age;
      const flip = .35 + .65 * Math.abs(Math.cos(age * (1.4 + hash(i, 25)) + i)), sc = .55 + hash(i, 26) * .7;
      ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 27) * 6.283 + age * (.6 + hash(i, 28) * 1.4)); ctx.scale(sc, sc * flip);
      ctx.globalAlpha = eo(seg(age, 0, .5)) * (1 - seg(age, life - 1.6, life)) * .92;
      ctx.drawImage(petals[i % 3], -28, -18); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- SFX tổng hợp (không có cao độ để khỏi lệch tông nhạc nền) ---------- */
  const renderSfx = async () => {
    const sr = 48000, ctxO = new OfflineAudioContext(2, Math.ceil(sr * (TOTAL + .5)), sr);
    let seed = 7;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const nb = ctxO.createBuffer(1, sr * 4, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    const noise = (t0, dur, node, gainFn) => {
      const s = ctxO.createBufferSource(); s.buffer = nb; s.loopStart = 0; s.loop = true;
      const g = ctxO.createGain(); gainFn(g.gain); s.connect(node); node.connect(g); g.connect(ctxO.destination); s.start(t0, rnd() * 2); s.stop(t0 + dur);
    };
    const swell = (t0, dur, f0, f1, vol) => {
      const bp = ctxO.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .8; bp.frequency.setValueAtTime(f0, t0); bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      noise(t0, dur + .05, bp, (g) => { g.setValueAtTime(0, t0); g.linearRampToValueAtTime(vol, t0 + dur * .45); g.linearRampToValueAtTime(0, t0 + dur); });
    };
    const click = (t0, f, vol, dur = .014) => {
      const hp = ctxO.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = f;
      noise(t0, dur + .02, hp, (g) => { g.setValueAtTime(0, t0); g.linearRampToValueAtTime(vol, t0 + .001); g.exponentialRampToValueAtTime(.0001, t0 + dur); });
    };
    const thump = (t0, vol) => {
      const lp = ctxO.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 150;
      noise(t0, .4, lp, (g) => { g.setValueAtTime(0, t0); g.linearRampToValueAtTime(vol, t0 + .004); g.exponentialRampToValueAtTime(.0001, t0 + .32); });
    };
    // dấu sáp nứt
    click(4.27, 2600, .5, .06); click(4.31, 4200, .32, .03); click(4.36, 3400, .24, .02); thump(4.28, .55);
    const tear = ctxO.createBiquadFilter(); tear.type = 'highpass'; tear.frequency.value = 1400;
    noise(4.3, .5, tear, (g) => { g.setValueAtTime(0, 4.3); g.linearRampToValueAtTime(.22, 4.34); g.exponentialRampToValueAtTime(.0001, 4.8); });
    // cửa mở: hơi gió, ánh sáng tràn
    swell(4.3, 3.7, 240, 1500, .30);
    // lấp lánh (cánh hoa, hạt sáng)
    for (let i = 0; i < 30; i++) click(4.4 + hash(i, 40) * 3.6, 6500 + hash(i, 41) * 3000, .07 + hash(i, 42) * .06, .01);
    swell(8.3, 1.8, 500, 2200, .10);
    swell(11.45, 1.5, 700, 1800, .08);
    for (let i = 0; i < 10; i++) click(12.0 + hash(i, 43) * 1.4, 7000, .06, .01);
    swell(14.85, 1.8, 400, 2000, .17);          // giấy loang ra
    swell(18.95, 1.3, 300, 1600, .15);          // phong thư bay vào
    for (let i = 0; i < 12; i++) click(19.5 + hash(i, 44) * 1.6, 6800, .05, .01);
    const buf = await ctxO.startRendering();
    const n = buf.length, ch = 2, bytes = new Uint8Array(44 + n * ch * 2), dv = new DataView(bytes.buffer);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const c0 = buf.getChannelData(0), c1 = buf.getChannelData(1); let o = 44;
    for (let i = 0; i < n; i++) for (const d of [c0, c1]) { const s = Math.max(-1, Math.min(1, d[i])); dv.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
    let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  /* ---------- thanh review + hợp đồng với renderer ---------- */
  let playing = true, scrubbing = false, cur = 0, t0 = null, base = 0;
  const rvTime = $('rvTime'), rvBar = $('rvBar');
  const seekTo = (t) => { cur = t; renderAt(t); if (!window.__RENDER) { rvTime.textContent = `${t.toFixed(2)} / ${TOTAL.toFixed(2)}`; if (!scrubbing) rvBar.value = t; } };
  if (!window.__RENDER) {
    $('rvJump').innerHTML = I.reviewTimes.map((v) => `<a data-t="${v}">${v}</a>`).join('');
    $('rvJump').addEventListener('click', (e) => { const v = e.target.dataset && e.target.dataset.t; if (v != null) { playing = false; $('rvPlay').textContent = '▶'; seekTo(+v); } });
    $('rvPlay').addEventListener('click', () => { playing = !playing; $('rvPlay').textContent = playing ? '❚❚' : '▶'; if (playing) { t0 = null; base = cur >= TOTAL ? 0 : cur; } });
    rvBar.addEventListener('input', () => { scrubbing = true; playing = false; $('rvPlay').textContent = '▶'; seekTo(+rvBar.value); });
    rvBar.addEventListener('change', () => { scrubbing = false; });
  }
  const loop = (now) => {
    if (window.__RENDER) { if (t0 == null) t0 = now; renderAt(clamp((now - t0) / 1000, 0, TOTAL)); }
    else if (playing) { if (t0 == null) t0 = now; seekTo(clamp(base + (now - t0) / 1000, 0, TOTAL)); if (cur >= TOTAL) { playing = false; $('rvPlay').textContent = '▶'; } }
    window.requestAnimationFrame(loop);
  };
  const fit = () => { const h = window.__RENDER ? innerHeight : innerHeight - 56, k = Math.min(innerWidth / 1080, h / 1920); E.stage.style.transform = `scale(${k})`; E.stage.style.left = ((innerWidth - 1080 * k) / 2) + 'px'; };
  fit(); addEventListener('resize', fit);

  const SAMPLE = 'Trân trọng kính mời ẠẢÃĂẰẮẲẴẶÂẦẤẨẪẬĐÊỀẾỂỄỆÔỒỐỔỖỘƠỜỚỞỠỢƯỪỨỬỮỰỲÝỶỸỴ ạảãăằắẳẵặâầấẩẫậđêềếểễệôồốổỗộơờớởỡợưừứửữựỳýỷỹỵ · & 0123456789';
  const fontsReady = Promise.all([
    ...['300', '400', '500', '600'].flatMap((w) => [`${w} 40px "Cormorant Garamond"`, `italic ${w} 40px "Cormorant Garamond"`]),
    '300 40px "Be Vietnam Pro"', '400 40px "Be Vietnam Pro"', '500 40px "Be Vietnam Pro"',
  ].map((f) => document.fonts.load(f, SAMPLE))).then(() => document.fonts.ready);
  const bgUrls = ['assets/lake.png', 'assets/doors.png', 'assets/grain.png'];
  const imgsReady = () => Promise.all([...document.images, ...bgUrls.map((u) => { const i = new Image(); i.src = u; return i; })].map((i) => (i.decode ? i.decode().catch(() => {}) : Promise.resolve())));

  window.__quizTotalSeconds = TOTAL;
  window.__quizTimeline = I.scenes.map((s) => ({ id: s.id, start: s.start }));
  window.__quizReady = Promise.all([fontsReady, imgsReady()]).then(() => { build(); renderAt(0); });
  window.__quizPlay = () => { t0 = null; window.requestAnimationFrame(loop); };
  window.__quizAudio = () => renderSfx();
  window.__snapTo = (ms) => { renderAt(ms / 1000); };
  const q = new URLSearchParams(location.search).get('t');
  if (!window.__RENDER) window.__quizReady.then(() => { if (q != null) { playing = false; $('rvPlay').textContent = '▶'; seekTo(+q); } window.__quizPlay(); });
})();
