/* Kinetic – đồng hồ huyết áp. Hàm thuần của thời gian renderAt(t); layer = PNG trong suốt từ labs/kinetic/bp-segment.mjs.
   Chạy: node tools/render.mjs --page=labs/kinetic/bp.html --data=labs/kinetic/bp-gauge.js --formats=landscape --fps=30 --snap=... */
(() => {
  const D = window.KT, ART = window.KT_ART, DIR = 'out/bp/layers/';
  if (window.__RENDER) document.body.classList.add('render');
  const params = new URLSearchParams(location.search);
  const stage = document.getElementById('stage'), world = document.getElementById('world');
  const HUB = ART.hub, DEG = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eo3 = x => 1 - Math.pow(1 - x, 3);
  const eob = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };      // easeOutBack
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---- kim: góc quay (độ, dương = thuận chiều kim đồng hồ, 0 = đúng vị trí ảnh gốc 160 mmHg) ---- */
  const NEEDLE = ART.layers.find(l => l.name === 'NEEDLE');
  const TIPDIR = (() => { const L = NEEDLE.bbox; return 46.9; })();            // hướng kim trong ảnh gốc (độ toán học, đo từ chốt)
  const R0 = -(180 - TIPDIR);                                                   // lúc đầu kim nằm ngang, chỉ sang trái (0 mmHg)
  const N = D.needle;
  function rot(t) {
    if (t <= N.start) return R0;
    if (t < N.sweepEnd) return R0 + (N.overshoot - R0) * eio((t - N.start) / (N.sweepEnd - N.start));
    const u = t - N.settle; let r = N.overshoot * Math.exp(-5.5 * u) * Math.cos(14 * u);
    if (t > 4.6) r += .25 * Math.sin(t * 11) * clamp((t - 4.6) / .6);          // rung nhẹ
    return r;
  }
  /* góc quét (độ toán học) mà kim và vạch chia "đã tới": cummin của hướng kim, sau đó chạy nốt tới 200 */
  const STEP = 1 / 240, TAB = []; let mn = 1e9;
  for (let t = 0; t <= D.total + .01; t += STEP) {
    let a;
    if (t < D.sweepExtra.start) { mn = Math.min(mn, TIPDIR - rot(t)); a = mn; }
    else { const base = TAB[Math.floor(D.sweepExtra.start / STEP)] ?? mn; a = base + (D.sweepExtra.endAngle - base) * eio(clamp((t - D.sweepExtra.start) / D.sweepExtra.dur)); }
    TAB.push(a);
  }
  const sweepAt = t => TAB[Math.min(TAB.length - 1, Math.max(0, Math.round(t / STEP)))];
  const timeReach = a => { if (a >= 179) return N.start; for (let i = 0; i < TAB.length; i++) if (TAB[i] <= a) return i * STEP; return D.sweepExtra.start + D.sweepExtra.dur; };

  /* ---- dựng layer ---- */
  const polarA = (cx, cy) => { let a = Math.atan2(HUB[1] - cy, cx - HUB[0]) / DEG; if (a < -90) a += 360; return a; };
  const items = [], imgs = [];
  const byGroup = g => ART.layers.filter(l => l.group === g);
  const mk = l => { const im = new Image(); im.src = DIR + l.name + '.png'; im.decoding = 'sync';
    im.style.left = l.bbox[0] + 'px'; im.style.top = l.bbox[1] + 'px'; world.appendChild(im); imgs.push(im);
    const w = l.bbox[2] - l.bbox[0] + 1, h = l.bbox[3] - l.bbox[1] + 1; const it = { l, im, w, h, cx: l.center[0], cy: l.center[1], last: '' }; items.push(it); return it; };
  const origin = (it, x, y) => { it.im.style.transformOrigin = `${x - it.l.bbox[0]}px ${y - it.l.bbox[1]}px`; };
  const set = (it, op, tf, mask) => { const key = op.toFixed(3) + tf + (mask || ''); if (key === it.last) return; it.last = key; const s = it.im.style; s.opacity = op; s.transform = tf; if (mask !== undefined) { s.webkitMaskImage = mask; s.maskImage = mask; } };
  const R = rng(7);

  // vòng cung: lộ dần theo góc quét (mặt nạ conic quanh chốt)
  const arc = byGroup('DIAL_ARC').map(l => { const it = mk(l); it.kind = 'arc'; it.mx = HUB[0] - l.bbox[0]; it.my = HUB[1] - l.bbox[1]; return it; });
  // vạch chia: hiện khi kim quét qua góc của chúng
  byGroup('DIAL_TICK').forEach(l => { const it = mk(l); it.kind = 'dial'; origin(it, it.cx, it.cy); it.T = timeReach(polarA(it.cx, it.cy) + 2); it.rz = (R() - .5) * 16; });
  // số + "mmHg": gom thành cụm theo khoảng cách (cả nhãn hiện cùng lúc); nhãn bị kim che một phần (160) hiện sau khi kim dừng
  { const nums = byGroup('DIAL_NUM').map(mk), par = nums.map((_, i) => i), find = i => par[i] === i ? i : (par[i] = find(par[i])), G = 34;
    nums.forEach((p, i) => nums.forEach((q, j) => { if (j > i && p.l.bbox[0] - G < q.l.bbox[2] && q.l.bbox[0] - G < p.l.bbox[2] && p.l.bbox[1] - G < q.l.bbox[3] && q.l.bbox[1] - G < p.l.bbox[3]) par[find(j)] = find(i); }));
    const cl = new Map(); nums.forEach((it, i) => { const k = find(i); (cl.get(k) || cl.set(k, []).get(k)).push(it); });
    for (const members of cl.values()) { const x0 = Math.min(...members.map(m => m.l.bbox[0])), x1 = Math.max(...members.map(m => m.l.bbox[2])), y0 = Math.min(...members.map(m => m.l.bbox[1])), y1 = Math.max(...members.map(m => m.l.bbox[3]));
      const T = Math.max(timeReach(polarA((x0 + x1) / 2, (y0 + y1) / 2) + 2), members.some(m => m.l.touch) ? D.touchDelay : 0), rz = (R() - .5) * 16;
      members.forEach(m => { m.kind = 'dial'; m.T = T; m.rz = rz; origin(m, (x0 + x1) / 2, (y0 + y1) / 2); }); } }
  // chữ BLOOD PRESSURE (vòng ngoài): bay vào dần theo chiều kim đồng hồ
  byGroup('RING_TEXT').forEach(l => { const it = mk(l); it.kind = 'ring'; origin(it, it.cx, it.cy); const a = polarA(it.cx, it.cy), u = clamp((190 - a) / 215);
    it.T = D.ring.start + u * D.ring.span + R() * .05; it.rz = (R() < .5 ? -1 : 1) * (14 + R() * 30); it.dx = (HUB[0] - it.cx) * .22; it.dy = (HUB[1] - it.cy) * .22; });
  byGroup('SPEED_LEFT').sort((a, b) => a.center[1] - b.center[1]).forEach((l, i) => { const it = mk(l); it.kind = 'speed'; it.T = D.speed.start + i * D.speed.step; });
  byGroup('BURST').sort((a, b) => b.center[1] - a.center[1]).forEach((l, i) => { const it = mk(l); it.kind = 'burst'; it.T = D.burst.start + i * D.burst.step; origin(it, l.bbox[0], l.bbox[3]); });
  const BN = [1365, 1205];
  byGroup('BIGNUM').sort((a, b) => a.center[0] - b.center[0]).forEach((l, i) => { const it = mk(l); it.kind = 'big'; it.T = D.bignum.start + i * D.bignum.step; origin(it, BN[0], BN[1]); });
  byGroup('FOOTER_TEXT').forEach(l => { const it = mk(l); it.kind = 'foot'; it.T = D.footer.start + (l.center[0] - 600) / 1700 * .7; });
  byGroup('FOOTER_LINES').forEach(l => { const it = mk(l); it.kind = 'fline'; it.T = D.footer.lines; origin(it, l.center[0] < 1365 ? l.bbox[2] : l.bbox[0], l.center[1]); });
  const nd = mk(NEEDLE); nd.kind = 'needle'; origin(nd, HUB[0], HUB[1]); items.splice(items.indexOf(nd), 1); items.push(nd); world.appendChild(nd.im);   // kim luôn nằm trên cùng

  /* ---- camera ---- */
  function camera(t) {
    const c = D.camera, p = eio(clamp((t - c.t0) / (c.t1 - c.t0))), s0 = Math.log(c.from.s), s1 = Math.log(c.to.s);
    let s = Math.exp(s0 + (s1 - s0) * p), fx = c.from.fx + (c.to.fx - c.from.fx) * p, fy = c.from.fy + (c.to.fy - c.from.fy) * p;
    if (t > c.t1) s *= 1 + c.holdPush * clamp((t - c.t1) / (D.total - c.t1));
    const ts = D.bignum.start + .12, u = t - ts; let sx = 0, sy = 0;           // rung màn hình khi "160/108" đập xuống
    if (u > 0 && u < .6) { const k = Math.exp(-u * 8); sx = 16 * k * Math.sin(u * 70); sy = 12 * k * Math.cos(u * 83); }
    world.style.transform = `translate(${960 - fx * s + sx}px,${540 - fy * s + sy}px) scale(${s})`;
  }

  function renderAt(t) {
    camera(t);
    const sw = sweepAt(t), beat = (() => { if (t < D.heartbeat.start) return 0; const p = (t - D.heartbeat.start) % D.heartbeat.period; return Math.max(0, 1 - Math.abs(p - .1) / .1) * .03 + Math.max(0, 1 - Math.abs(p - .34) / .08) * .018; })();
    for (const it of items) {
      const T = it.T, tt = t - T;
      switch (it.kind) {
        case 'needle': { const k = eob(clamp(t / .5)); set(it, clamp(t / .15), `rotate(${rot(t)}deg) scale(${.2 + .8 * k})`); break; }
        case 'arc': { const Dg = 180 - sw + 6; const mask = Dg >= 200 ? 'none' : `conic-gradient(from 270deg at ${it.mx}px ${it.my}px,#000 0deg,#000 ${Dg}deg,transparent ${Dg + 1.5}deg,transparent 270deg,#000 270deg)`;
          set(it, 1, '', mask); break; }
        case 'dial': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / .32); set(it, clamp(tt / .12), `scale(${.4 + .6 * eob(p)}) rotate(${it.rz * (1 - p)}deg)`); break; }
        case 'ring': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / D.ring.dur), e = eob(p), e1 = eo3(p);
          set(it, clamp(p * 4), `translate(${it.dx * (1 - e1)}px,${it.dy * (1 - e1)}px) rotate(${it.rz * (1 - e1)}deg) scale(${.25 + .75 * e})`); break; }
        case 'speed': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / D.speed.dur); set(it, clamp(p * 3), `translateX(${-520 * (1 - eo3(p))}px)`); break; }
        case 'burst': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / D.burst.dur); set(it, 1, `scale(${Math.max(.001, eob(p))})`); break; }
        case 'big': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / D.bignum.dur), e = eo3(p); set(it, clamp(p * 5), `translateY(${-60 * (1 - e)}px) scale(${(1 + .5 * (1 - e)) * (1 + beat)})`); break; }
        case 'foot': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / D.footer.dur); set(it, clamp(p * 3), `translateY(${40 * (1 - eo3(p))}px)`); break; }
        case 'fline': { if (tt < 0) { set(it, 0, ''); break; } const p = clamp(tt / .5); set(it, 1, `scaleX(${Math.max(.001, eo3(p))})`); break; }
      }
    }
  }

  window.__quizTotalSeconds = D.total; window.__quizTimeline = [{ id: 'kinetic', start: 0 }];
  window.__quizReady = Promise.all(imgs.map(i => i.decode().catch(() => {}))).then(() => renderAt(0));
  let t0 = null, playing = true, cur = 0; const sl = document.getElementById('sl'), tt = document.getElementById('tt'), pp = document.getElementById('pp');
  const fit = () => { const hh = window.__RENDER ? innerHeight : innerHeight - 40, k = Math.min(innerWidth / 1920, hh / 1080); stage.style.transform = `scale(${k})`; stage.style.left = ((innerWidth - 1920 * k) / 2) + 'px'; };
  addEventListener('resize', fit); fit(); sl.max = D.total;
  const loop = now => {
    if (window.__RENDER) { if (t0 == null) t0 = now; cur = clamp((now - t0) / 1000, 0, D.total); }
    else if (playing) { if (t0 == null) t0 = now - cur * 1000; cur = ((now - t0) / 1000) % D.total; sl.value = cur; }
    renderAt(cur); tt.textContent = cur.toFixed(2); requestAnimationFrame(loop);
  };
  window.__quizPlay = () => { t0 = null; requestAnimationFrame(loop); };
  window.__quizAudio = () => null;
  window.__snapTo = ms => renderAt(ms / 1000);
  pp.onclick = () => { playing = !playing; pp.textContent = playing ? '❚❚' : '▶'; t0 = null; };
  sl.oninput = () => { playing = false; pp.textContent = '▶'; cur = +sl.value; };
  if (params.get('t') != null) { cur = +params.get('t'); playing = false; }
  if (!window.__RENDER) window.__quizPlay();
})();
