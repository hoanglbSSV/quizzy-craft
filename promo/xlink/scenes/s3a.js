/* S3 · ONE PLATFORM — khung chung + nhịp A (Hồ sơ), B (Chấm công), C (Tiền lương) */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, show, kw, kwIn, kwOut, clamp, easeOut, onTick, sfx, C, pos } = X;
  const S3 = X.S3 = {};
  const s3 = S3.s = X.scene('s3'); show(s3, 64.0, 195.6);
  C.chapter(s3, '01 — One-Stop HRTech', 64.5, 194.4);
  S3.prog = C.progress(s3, 66, 194.6);
  // dòng chảy dưới đáy + xung
  const base = el('<div style="position:absolute;left:96px;top:1046px;width:1728px;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(60,196,183,.05),rgba(60,196,183,.45),rgba(60,196,183,.05))"></div>', s3);
  hide(base); tl.to(base, { autoAlpha: 1, duration: .6 }, 66); vanish(base, 194.6);
  const pls = el('<div style="position:absolute;left:0;top:1043px;width:110px;height:9px;border-radius:5px;background:linear-gradient(90deg,rgba(255,255,255,0),#9cf7ec,rgba(255,255,255,0));filter:blur(1.5px)"></div>', s3);
  onTick((t) => { if (t > 66 && t < 194.5) gsap.set(pls, { autoAlpha: .8, x: 96 + ((t * 420) % 1900) - 100 }); else gsap.set(pls, { autoAlpha: 0 }); });
  const beats = ['s3a', 's3b', 's3c', 's3d', 's3e', 's3f', 's3g'];
  onTick((t) => { if (t < 66) return; const k = beats.findIndex((b) => t >= T.beat(b)[0] && t < T.beat(b)[1]); if (k >= 0) S3.prog.set(k); });

  /* nhóm của một nhịp: vào từ phải, ra về trái (T3 line carry) */
  S3.grp = (beat) => {
    const [a, b] = T.beat(beat), g = el('<div class="grp"></div>', s3); hide(g);
    tl.fromTo(g, { autoAlpha: 0, x: 140 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'power3.out', immediateRender: false }, a === 65 ? 65.0 : a - .15);
    if (beat !== 's3g') tl.to(g, { autoAlpha: 0, x: -180, duration: .65, ease: 'power3.in' }, b - .5);
    if (beat !== 's3a') sfx(a - .15, 'whoosh', { d: .6 });
    g.a = a; g.b = b; return g;
  };
  S3.title = (g, lines, x, y, t0, t1, size = 96) => lines.map((tx, i) => {
    const k = kw(tx, g, `left:${x}px;top:${y + i * size * 1.22}px;font-size:${size}px;font-weight:800;letter-spacing:-.02em;text-transform:uppercase`);
    kwIn(k, t0 + i * .12); kwOut(k, t1 + i * .06); return k;
  });
  // 3 vị trí chip xoay vòng ở cột chữ
  S3.slotChip = (g, list, x, y0, step = 80) => list.map(([txt, t, navy], i, arr) => {
    const c = C.chip(g, txt, x, y0 + (i % 3) * step, { navy }); C.chipIn(c, t);
    if (i + 3 < arr.length) vanish(c, arr[i + 3][1]);
    return c;
  });

  /* ============================================================
     A · HỒ SƠ & QUẢN TRỊ NHÂN SỰ  (L1)
     ============================================================ */
  {
    const [a, b] = T.beat('s3a'), g = S3.grp('s3a');
    S3.title(g, ['Quản trị', 'nhân sự'], 96, 270, a + .7, b - .6);
    const DX = 744, DY = 140, W = 1040, FH = 686;
    const W13 = (p, o) => T.when('v13', p, o);
    const tFrames = { org: W13('cơ cấu tổ chức', -.3), emp: W13('hồ sơ nhân viên', -.3), con: W13('hợp đồng lao động', -.3), dec: W13('quyết định nhân sự', -.3), ins: W13('bảo hiểm', -.3), bud: W13('định biên', -.3), his: W13('lịch sử công tác', -.2) };
    const enter = (w, t, ry) => { tl.fromTo(w, { autoAlpha: 0, x: 240, rotationY: -18, transformPerspective: 1600 }, { autoAlpha: 1, x: 0, rotationY: ry, duration: .8, ease: 'expo.out', immediateRender: false }, t); sfx(t, 'whoosh', { d: .4 }); };
    // dựng các thẻ
    const stack = [];
    const addImg = (src, t, spots) => { const d = C.desk(g, src, DX, DY, W, { ry: -5, rx: 2 }); d.t0 = t; d.t1 = tFrames.his; enter(d.wrap, t, 0); stack.push({ w: d.wrap, t, d }); return d; };
    const addCard = (title, body, t) => { const c = C.uiCard(g, DX, DY, W, FH, title, body); gsap.set(c, { transformPerspective: 1600 }); enter(c, t, -5); stack.push({ w: c, t }); return c; };
    const ui02 = addImg('assets/ui/ui-02.png', a + .8);
    ui02.spotTo(a + 2.0, 17.5, 18.7, 26.4, 52.3, .7); ui02.spotOff(tFrames.emp - .5);
    addImg('assets/ui/ui-05.png', tFrames.emp);
    addImg('assets/ui/ui-06.png', tFrames.con);
    addCard('Quyết định nhân sự', `<div class="ub-h">Quyết định nhân sự</div><div class="tbl">
      <div class="tr th"><span>Loại</span><span>Nhân viên</span><span>Nội dung</span><span>Hiệu lực</span><span>Trạng thái</span></div>
      <div class="tr"><span><em class="tg t1">Điều chuyển</em></span><span>Nguyễn Thị Lan</span><span>CH Quận 1 → CH Thủ Đức</span><span>01/12/2026</span><span><em class="tg ok">Đã duyệt</em></span></div>
      <div class="tr"><span><em class="tg t2">Bổ nhiệm</em></span><span>Trần Văn Minh</span><span>Nhân viên → Tổ trưởng</span><span>15/12/2026</span><span><em class="tg wait">Chờ duyệt</em></span></div>
      <div class="tr"><span><em class="tg t3">Điều chỉnh lương</em></span><span>Lê Thu Hà</span><span>Lương cơ bản mới</span><span>01/01/2027</span><span><em class="tg ok">Đã duyệt</em></span></div></div>`, tFrames.dec);
    addCard('Bảo hiểm', `<div class="ub-h">Bảo hiểm</div><div class="tiles4"><div><b>58</b><small>Đang tham gia</small></div><div><b>3</b><small>Tăng mới tháng này</small></div><div><b>1</b><small>Giảm trong tháng</small></div><div><b>0</b><small>Cần xử lý</small></div></div>
      <div class="bars"><div class="br"><span>BHXH</span><i style="width:92%"></i></div><div class="br"><span>BHYT</span><i style="width:92%"></i></div><div class="br"><span>BHTN</span><i style="width:88%"></i></div></div>`, tFrames.ins);
    addCard('Định biên nhân sự', `<div class="ub-h">Định biên nhân sự</div><div class="bars big">
      ${[['Văn phòng', 80, '8 / 10'], ['CH Quận 1', 80, '12 / 15'], ['CH Thủ Đức', 83, '10 / 12'], ['Kho tổng', 75, '6 / 8']].map(([n, p, v]) => `<div class="br"><span>${n}</span><i style="width:${p}%"></i><em>${v}</em></div>`).join('')}</div>`, tFrames.bud);
    // thẻ cũ lùi dần
    stack.forEach((s, i) => {
      const nx = stack[i + 1], nn = stack[i + 2];
      if (nx) tl.to(s.w, { scale: .93, y: -28, autoAlpha: .5, duration: .6, ease: 'power2.inOut' }, nx.t + .1);
      if (nn) tl.to(s.w, { autoAlpha: 0, duration: .4 }, nn.t + .1);
      tl.to(s.w, { autoAlpha: 0, scale: .9, duration: .5 }, tFrames.his + .1);
    });
    // chip theo VO
    const chs = S3.slotChip(g, [['Cơ cấu tổ chức', W13('cơ cấu tổ chức')], ['Hồ sơ nhân viên', W13('hồ sơ nhân viên')], ['Hợp đồng lao động', W13('hợp đồng lao động')], ['Quyết định nhân sự', W13('quyết định nhân sự')], ['Bảo hiểm', W13('bảo hiểm')], ['Định biên', W13('định biên')]], 96, 580, 82);
    // lịch sử công tác
    const P = el(`<div class="glass" style="left:790px;top:160px;width:960px;height:640px"></div>`, g); hide(P);
    tl.fromTo(P, { autoAlpha: 0, x: 200 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, tFrames.his);
    el('<div style="position:absolute;left:44px;top:34px;font-size:26px;font-weight:700;color:var(--teal-300);letter-spacing:.04em">LỊCH SỬ CÔNG TÁC</div>', P);
    el('<div class="avt" style="left:44px;top:92px">L</div><div style="position:absolute;left:128px;top:98px;font-size:34px;font-weight:700">Nguyễn Thị Lan</div><div style="position:absolute;left:128px;top:144px;font-size:24px;color:rgba(255,255,255,.6)">Nhân viên bán hàng</div>', P);
    const sv = C.svg(P, 960, 640);
    const line = C.path(sv, 'M 78 250 L 78 560', { stroke: '#45E6D3', w: 4 });
    C.draw(line, tFrames.his + .5, 1.6, 'power1.inOut');
    [['01/11/2026', 'Vào làm', 250, .5], ['2 tháng', 'Hợp đồng thử việc', 405, 1.1], ['01/12/2026', 'Điều chuyển sang CH Thủ Đức', 560, 1.7]].forEach(([d, tx, y, dt], i) => {
      const t = tFrames.his + dt;
      const dot = el(`<div class="tick" style="left:${78 - 17}px;top:${y - 17}px">✓</div>`, P); hide(dot);
      tl.fromTo(dot, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(2)', immediateRender: false }, t);
      const row = el(`<div style="position:absolute;left:130px;top:${y - 34}px"><div style="font-size:24px;color:var(--teal-300);font-weight:600">${d}</div><div style="font-size:36px;font-weight:700;margin-top:2px">${tx}</div></div>`, P);
      appear(row, t + .1, { x: 30 }); sfx(t, 'pop');
    });
    chs.forEach((c) => vanish(c, tFrames.his - .1));
    S3.slotChip(g, [['Lưu vết · Theo quy trình', T.when('v14', 'lưu vết', -.3), true]], 96, 580, 82);
  }

  /* ============================================================
     B · CHẤM CÔNG  (L2: thiết bị trái, chữ phải)
     ============================================================ */
  {
    const [a, b] = T.beat('s3b'), g = S3.grp('s3b');
    S3.title(g, ['Chấm công'], 1150, 300, a + .6, b - .55);
    const w15 = (p, o) => T.when('v15', p, o);
    const tGps = w15('định vị GPS', -.8), tShift = w15('quản lý ca', -.25), tLeave = w15('nghỉ phép', -.25), tOk = w15('duyệt đơn', .1);
    const PX = 150, PY = 130, PW = 330;
    const p18 = ['a', 'b', 'c'].map((k) => C.phone(g, `assets/ui/ui-18${k}.png`, PX, PY, PW));
    appear(p18[0], a + .3, { x: -140, rotation: -4 }, { rotation: -2, duration: .9 });
    tl.to(p18[0], { autoAlpha: 0, duration: .35 }, tShift); appear(p18[1], tShift, { y: 40 }, { rotation: -2, duration: .5 });
    tl.to(p18[1], { autoAlpha: 0, duration: .35 }, tLeave); appear(p18[2], tLeave, { y: 40 }, { rotation: -2, duration: .5 });
    const QX = 540, QY = 170, QW = 600, QH = 650;
    // --- GPS ---
    const map = el(`<div class="glass" style="left:${QX}px;top:${QY}px;width:${QW}px;height:${QH}px;overflow:hidden"></div>`, g); hide(map);
    appear(map, tGps, { x: 120 }); tl.to(map, { autoAlpha: 0, x: -60, duration: .4 }, tShift);
    const sv = C.svg(map, QW, QH);
    [['M -20 160 L 620 120'], ['M -20 360 L 620 420'], ['M -20 560 L 620 520'], ['M 140 -20 L 120 670'], ['M 330 -20 L 360 670'], ['M 500 -20 L 480 670']].forEach(([d]) => C.path(sv, d, { stroke: 'rgba(255,255,255,.14)', w: 14 }).style.strokeDashoffset = 0);
    [['M -20 260 L 620 250'], ['M 240 -20 L 250 670'], ['M 420 -20 L 410 670'], ['M -20 470 L 620 480']].forEach(([d]) => C.path(sv, d, { stroke: 'rgba(255,255,255,.07)', w: 5 }).style.strokeDashoffset = 0);
    const cx = 310, cy = 300;
    el(`<div class="geo" style="left:${cx - 140}px;top:${cy - 140}px;width:280px;height:280px"></div>`, map);
    el(`<svg style="position:absolute;left:${cx - 20}px;top:${cy - 62}px;width:40px;height:62px" viewBox="0 0 40 62"><path d="M20 2C9 2 1 10 1 21c0 15 19 39 19 39s19-24 19-39C39 10 31 2 20 2z" fill="#1FA89E" stroke="#fff" stroke-width="3"/><circle cx="20" cy="21" r="7" fill="#fff"/></svg>`, map);
    el(`<div style="position:absolute;left:${cx - 70}px;top:${cy + 14}px;width:140px;text-align:center;font-size:22px;font-weight:700">CH Quận 1</div>`, map);
    el(`<div style="position:absolute;left:${cx + 54}px;top:${cy - 108}px;font-size:21px;font-weight:600;color:var(--teal-300)">150 m</div>`, map);
    const me = el('<div class="me"></div>', map); hide(me);
    tl.set(me, { autoAlpha: 1 }, tGps + .3);
    gsap.set(me, { x: 70, y: 560 });
    tl.to(me, { x: cx - 8, y: cy + 80, duration: 1.4, ease: 'power2.inOut' }, tGps + .5);
    const ok = el('<div class="okbadge">✓ Đã chấm công 08:35</div>', map); hide(ok);
    tl.fromTo(ok, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'back.out(1.6)', immediateRender: false }, tGps + 2.0); sfx(tGps + 2.0, 'ding');
    // --- lịch ca ---
    const sh = el(`<div class="glass shift" style="left:${QX}px;top:${QY}px;width:${QW}px;height:${QH}px"></div>`, g); hide(sh);
    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    sh.innerHTML = `<div class="sh-h">LỊCH CA TUẦN</div><div class="sh-g">${days.map((d) => `<b>${d}</b>`).join('')}${[0, 1].map((r) => days.map((d, i) => (r === 1 && i === 6) || (r === 0 && i === 6) ? '<span class="off"></span>' : `<span class="c${r}" data-k="${r * 7 + i}"></span>`).join('')).join('')}</div>
      <div class="sh-l"><i class="c0"></i>Ca sáng 07:00–15:00</div><div class="sh-l"><i class="c1"></i>Ca chiều 14:00–22:00</div>`;
    appear(sh, tShift, { x: 120 }); tl.to(sh, { autoAlpha: 0, x: -60, duration: .4 }, tLeave);
    sh.querySelectorAll('[data-k]').forEach((c, i) => { gsap.set(c, { scale: 0 }); tl.to(c, { scale: 1, duration: .35, ease: 'back.out(1.8)' }, tShift + .2 + i * .06); });
    // --- duyệt đơn ---
    const lv = el(`<div class="glass leave" style="left:${QX}px;top:${QY + 40}px;width:${QW}px;height:560px"></div>`, g); hide(lv);
    lv.innerHTML = `<div class="sh-h">ĐƠN NGHỈ PHÉP</div><div class="lv-t">Nghỉ phép năm</div><div class="lv-s">Nguyễn Thị Lan · 20–21/11/2026 · 2 ngày</div>
      <div class="lv-cal">${['18', '19', '20', '21', '22'].map((d) => `<span data-d="${d}"><small>${d}</small><b></b></span>`).join('')}</div>
      <div class="lv-st"><em id="lvst">Chờ duyệt</em></div>
      <div class="lv-btn"><u id="lvok">Duyệt</u><u class="no">Từ chối</u></div>`;
    appear(lv, tLeave, { x: 120 });
    const cur = C.cursor(g, QX + 200, QY + 700);
    const okBtn = pos(lv.querySelector('#lvok'), g);
    cur.show(tLeave + .5); cur.go(tLeave + .5, okBtn.cx, okBtn.cy, Math.max(.5, tOk - tLeave - .8));
    cur.click(tOk, okBtn.cx, okBtn.cy); cur.hide(tOk + .6);
    tl.call(() => { lv.classList.add('done'); }, null, tOk);   // đánh dấu cho tick (trạng thái thuần theo thời gian bên dưới)
    onTick((t) => {
      const d = t >= tOk;
      const st = lv.querySelector('#lvst'); st.textContent = d ? 'Đã duyệt' : 'Chờ duyệt'; st.className = d ? 'ok' : '';
      lv.querySelectorAll('[data-d="20"] b,[data-d="21"] b').forEach((x) => { x.textContent = d ? 'P' : ''; });
      lv.querySelector('#lvok').style.opacity = d ? .5 : 1;
    });
    // chip
    S3.slotChip(g, [['Định vị GPS · bán kính 150 m', tGps + .2], ['Ca làm việc · Lịch làm', tShift + .1], ['Nghỉ phép · Duyệt đơn', tLeave + .1]], 1150, 470, 82);
  }

  /* ============================================================
     C · TIỀN LƯƠNG  (L1)
     ============================================================ */
  {
    const [a, b] = T.beat('s3c'), g = S3.grp('s3c');
    S3.title(g, ['Tiền lương'], 96, 290, a + .5, b - .55);
    const w = (p, o) => T.when('v16', p, o);
    const tIn = [w('dữ liệu công', .1), w('hợp đồng', .1), w('phụ cấp', .1), w('bảo hiểm và thuế', .1)];
    const tCalc = w('tính lương', 0), tApprove = w('duyệt lương', 0), tPub = w('công bố', 0);
    const PX = 800, PY = 170;
    const pay = el(`<div class="glass pay" style="left:${PX}px;top:${PY}px;width:620px"><h4>BẢNG LƯƠNG THÁNG</h4>
      <div class="row"><span>Lương cơ bản</span><b id="p1">0</b></div>
      <div class="row"><span>Phụ cấp ăn<small>30.000 × 26 ngày</small></span><b id="p2">0</b></div>
      <div class="row"><span>Thưởng</span><b id="p3">0</b></div>
      <div class="row gross"><span>Tổng thu nhập (Gross)</span><b id="p4">0</b></div>
      <div class="row neg"><span>Khấu trừ bảo hiểm</span><b id="p5">0</b></div>
      <div class="net"><span>Thực lĩnh</span><b id="p6">0</b></div>
      <div class="steps"><div id="st0">Tính</div><div id="st1">Duyệt</div><div id="st2">Khoá</div><div id="st3">Công bố</div></div></div>`, g);
    appear(pay, a + 1.0, { x: 140 }, { duration: .8 });
    // 4 ô dữ liệu bay theo đường dòng chảy về bảng lương
    const tiles = ['Công', 'Hợp đồng', 'Phụ cấp', 'Bảo hiểm & Thuế TNCN'].map((n, i) => {
      const c = C.chip(g, n, 96, 520 + i * 74, { navy: i % 2 === 1 });
      appear(c, tIn[i], { y: 24, scale: .85 }, { ease: 'back.out(1.4)', duration: .45 }); sfx(tIn[i], 'pop');
      tl.to(c, { x: PX + 320 - 96, y: -(520 + i * 74) + PY + 260, scale: .5, autoAlpha: 0, duration: .75, ease: 'power3.in' }, tIn[i] + .7);
      sfx(tIn[i] + .8, 'tick'); return c;
    });
    const PT = [tIn[0] + 1.0, tIn[1] + 1.0, tIn[2] + 1.0, tIn[3] + 1.0, tIn[3] + 1.3, tIn[3] + 1.6];
    for (let i = 0; i < 6; i++) { for (let k = 0; k < 5; k++) sfx(PT[i] + k * .14, 'tick'); }
    const stepsEls = [0, 1, 2, 3].map((i) => pos(pay.querySelector('#st' + i), g));
    const cur = C.cursor(g, 1250, 940);
    const tS = [tCalc, tApprove, tApprove + .55, tPub];
    cur.show(Math.min(...tS) - 1);
    [0, 1, 3].forEach((i) => { const p = stepsEls[i]; cur.go(tS[i] - .7, p.cx, p.cy, .6); cur.click(tS[i], p.cx, p.cy); });
    cur.hide(tPub + .7);
    // "Khoá" tự sáng sau khi duyệt
    onTick((t) => {
      const on = [t >= tS[0], t >= tS[1], t >= tS[2], t >= tS[3]];
      on.forEach((v, i) => pay.querySelector('#st' + i).classList.toggle('on', v));
      const PV = [8000000, 780000, 1500000, 10280000, -840000, 9440000];
      for (let i = 0; i < 6; i++) {
        const v = PV[i] * easeOut((t - PT[i]) / .9);
        const e = pay.querySelector('#p' + (i + 1)); const s = (v < 0 ? '−' : '') + X.fmt(Math.abs(v)); if (e.textContent !== s) e.textContent = s;
      }
    });
    // điện thoại phiếu lương
    const ph = C.phone(g, 'assets/ui/ui-19a.png', 1470, 130, 340);
    tl.fromTo(ph, { autoAlpha: 0, x: 280, rotation: 6 }, { autoAlpha: 1, x: 0, rotation: -3, duration: .9, ease: 'expo.out', immediateRender: false }, tPub - .1);
    tl.to(pay, { x: -50, duration: .8, ease: 'power3.inOut' }, tPub - .1);
    const pc = C.chip(g, 'Công bố phiếu lương minh bạch', 1330, 56); C.chipIn(pc, tPub + .5);
    sfx(tPub + .3, 'sparkle');
  }
})();
