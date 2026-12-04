/* S3 · nhịp D (Tuyển dụng), E (KPI & hiệu suất), F (Đào tạo), G (Báo cáo & Hỏi AI) */
(() => {
  const X = window.XL, { T, tl, el, hide, appear, vanish, kw, kwIn, kwOut, clamp, lerp, easeOut, easeIO, onTick, sfx, C, pos, S3 } = X;
  const ring = (parent, cx, cy, r, color, w = 14) => {
    const svg = C.svg(parent, cx * 2, cy * 2, `left:0;top:0;width:${cx * 2}px;height:${cy * 2}px`);
    C.circle(svg, cx, cy, r, { stroke: 'rgba(255,255,255,.14)', w });
    const c = C.circle(svg, cx, cy, r, { stroke: color, w }); const L = 2 * Math.PI * r;
    c.setAttribute('stroke-linecap', 'round'); c.style.strokeDasharray = L; c.style.strokeDashoffset = L; c.setAttribute('transform', `rotate(-90 ${cx} ${cy})`);
    return { svg, c, L };
  };

  /* ============================================================
     D · TUYỂN DỤNG  (L2)
     ============================================================ */
  {
    const [a, b] = T.beat('s3d'), g = S3.grp('s3d');
    S3.title(g, ['Tuyển dụng'], 1150, 290, a + .6, b - .55);
    const w17 = (p, o) => T.when('v17', p, o), w18 = (p, o) => T.when('v18', p, o);
    const tCol = [w17('đề xuất nhu cầu', -.1), w17('đăng tin', -.1), w17('tiếp nhận hồ sơ', -.1), w17('quản lý các vòng', -.1), w17('gửi thư mời', -.1)];
    const NAMES = ['Nhu cầu', 'Tin tuyển dụng', 'CV Inbox', 'Phỏng vấn', 'Offer'];
    const KX = 96, KY = 170, CW = 188, GAP = 16;
    const kan = el(`<div class="glass kan" style="left:${KX}px;top:${KY}px;width:${5 * CW + 4 * GAP + 24}px;height:640px"></div>`, g);
    appear(kan, a + .6, { x: -120 }, { duration: .8 });
    const cols = NAMES.map((n, i) => {
      const x = 12 + i * (CW + GAP);
      const c = el(`<div class="kcol" style="left:${x}px;top:12px;width:${CW}px;height:616px"><div class="kh">${n}</div><div class="kph"></div><div class="kph s"></div></div>`, kan); return c;
    });
    const candX = (i) => KX + 12 + i * (CW + GAP) + 12, candY = KY + 330;
    const cand = el(`<div class="cand" style="left:${candX(0)}px;top:${candY}px"><div class="av">C</div><b>Phạm Minh Châu</b><small>Nhân viên bán hàng</small></div>`, g);
    hide(cand); tl.fromTo(cand, { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, duration: .5, ease: 'back.out(1.6)', immediateRender: false }, tCol[0]); sfx(tCol[0], 'pop');
    for (let i = 1; i < 5; i++) { tl.to(cand, { x: candX(i) - candX(0), duration: 1.0, ease: 'power2.inOut' }, tCol[i]); sfx(tCol[i], 'whoosh', { d: .5 }); }
    onTick((t) => { const act = tCol.reduce((r, tt, i) => (t >= tt ? i : r), -1); cols.forEach((c, i) => c.classList.toggle('act', i === act && t < tCol[4] + 3)); });
    // thư mời
    const tOff = tCol[4] + 1.0;
    const offer = el(`<div class="offer" style="left:${KX + 12 + 3 * (CW + GAP) - 40}px;top:${KY + 470}px"><b>Thư mời nhận việc</b><small>Chúc mừng bạn đã trúng tuyển.</small><div class="od">Ngày nhận việc: <u>01/12/2026</u></div><div class="ok2">✓ Đã xác nhận</div></div>`, g);
    hide(offer); tl.fromTo(offer, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', immediateRender: false }, tOff); sfx(tOff, 'ding');
    tl.to(offer, { autoAlpha: 0, y: -20, duration: .4 }, w18('chuyển thành', -.4));
    // morph → hồ sơ nhân viên
    const tM = w18('chuyển thành', -.1);
    tl.to(kan, { autoAlpha: .22, duration: .6 }, tM); tl.to(cols, { autoAlpha: 1, duration: 0 }, tM);
    tl.to(cand, { x: 330 - candX(0) + 150 + 0, y: -candY + KY + 250, scale: 1.7, duration: .8, ease: 'power3.inOut' }, tM);
    const prof = el(`<div class="prof" style="left:${KX + 220}px;top:${KY + 200}px"><div class="avb">C</div><div><b>Phạm Minh Châu</b><small>Nhân viên bán hàng · Mới tiếp nhận</small><div class="pb"><i></i></div><small class="pbt">Hồ sơ nhân viên · hoàn thiện</small></div></div>`, g);
    hide(prof); tl.fromTo(prof, { autoAlpha: 0, scale: .85 }, { autoAlpha: 1, scale: 1, duration: .6, ease: 'expo.out', immediateRender: false }, tM + .6);
    tl.to(cand, { autoAlpha: 0, duration: .3 }, tM + .7);
    tl.fromTo(prof.querySelector('.pb i'), { width: '0%' }, { width: '100%', duration: 1.4, ease: 'power2.out', immediateRender: false }, tM + 1.0);
    // bản sao "nhập liệu lặp" bị gạch rồi tan thành hạt
    const tDup = w18('hạn chế', -.3);
    ['Nhập lại hồ sơ', 'Sao chép Excel', 'Gõ lại thông tin'].forEach((tx, i) => {
      const d = el(`<div class="dup" style="left:${KX + 640}px;top:${KY + 130 + i * 78}px"><span>${tx}</span><s></s></div>`, g); hide(d);
      tl.fromTo(d, { autoAlpha: 0, x: 40 }, { autoAlpha: .9, x: 0, duration: .5, ease: 'expo.out', immediateRender: false }, tDup + i * .15);
      tl.fromTo(d.querySelector('s'), { scaleX: 0 }, { scaleX: 1, duration: .4, immediateRender: false }, tDup + .9 + i * .15);
      tl.to(d, { autoAlpha: 0, x: 120, filter: 'blur(8px)', duration: .6, ease: 'power2.in' }, tDup + 1.7 + i * .15);
      for (let k = 0; k < 7; k++) {
        const p = el(`<div class="spk" style="left:${KX + 700 + k * 24}px;top:${KY + 150 + i * 78}px"></div>`, g); hide(p);
        tl.fromTo(p, { autoAlpha: 1, x: 0, y: 0, scale: 1 }, { autoAlpha: 0, x: 120 + k * 22, y: (k % 2 ? -1 : 1) * (30 + k * 8), scale: .2, duration: .9, ease: 'power2.out', immediateRender: false }, tDup + 1.8 + i * .15);
      }
    });
    S3.slotChip(g, [['Đề xuất nhu cầu', tCol[0] + .1], ['Đăng tin · Tiếp nhận CV', tCol[1] + .2], ['Quản lý vòng phỏng vấn', tCol[3] + .1], ['Gửi thư mời nhận việc', tCol[4] + .1], ['Không nhập liệu lại', tDup + .5, true], ['Cùng một hệ thống', w18('cùng hệ thống', -.2), true]], 1150, 430, 80);
  }

  /* ============================================================
     E · KPI & HIỆU SUẤT  (L1)
     ============================================================ */
  {
    const [a, b] = T.beat('s3e'), g = S3.grp('s3e');
    S3.title(g, ['KPI &', 'hiệu suất'], 96, 260, a + .6, b - .55);
    const w19 = (p, o) => T.when('v19', p, o), w20 = (p, o) => T.when('v20', p, o), w21 = (p, o) => T.when('v21', p, o);
    // cây mục tiêu
    const tree = el('<div style="position:absolute;left:0;top:0;width:1920px;height:1080px"></div>', g);
    const node = (cx, cy, w, h, top, big, cls = '') => el(`<div class="gn ${cls}" style="left:${cx - w / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px"><small>${top}</small><b>${big}</b></div>`, tree);
    const tR = a + .6, tL2 = w19('phòng ban', -.4), tL3 = w19('từng nhân viên', -.3);
    const root = node(1270, 230, 330, 96, 'Công ty', 'Doanh thu 120 tỷ', 'root');
    const L2 = [[1020, 'CH Quận 1', '70 tỷ'], [1520, 'CH Thủ Đức', '50 tỷ']].map(([x, n, v]) => node(x, 450, 290, 88, n, v));
    const L3 = [[890, 'Nhân viên A', '35 tỷ'], [1150, 'Nhân viên B', '35 tỷ'], [1390, 'Nhân viên C', '25 tỷ'], [1650, 'Nhân viên D', '25 tỷ']].map(([x, n, v]) => node(x, 670, 230, 84, n, v, 'leaf'));
    [root, ...L2, ...L3].forEach(hide);
    appear(root, tR, { scale: .7 }, { ease: 'back.out(1.4)' }); sfx(tR, 'pop');
    L2.forEach((n, i) => { appear(n, tL2 + i * .15, { scale: .7 }, { ease: 'back.out(1.4)' }); sfx(tL2 + i * .15, 'pop'); });
    L3.forEach((n, i) => { appear(n, tL3 + i * .12, { scale: .7 }, { ease: 'back.out(1.4)' }); sfx(tL3 + i * .12, 'pop'); });
    const sv = C.svg(tree);
    const con = (x1, y1, x2, y2, t) => C.draw(C.path(sv, `M ${x1} ${y1} C ${x1} ${(y1 + y2) / 2}, ${x2} ${(y1 + y2) / 2}, ${x2} ${y2}`, { stroke: '#45E6D3', w: 3 }), t, .6);
    con(1270, 278, 1020, 406, tL2 - .3); con(1270, 278, 1520, 406, tL2 - .3);
    con(1020, 494, 890, 628, tL3 - .3); con(1020, 494, 1150, 628, tL3 - .3); con(1520, 494, 1390, 628, tL3 - .3); con(1520, 494, 1650, 628, tL3 - .3);
    const tTreeOut = w20('thiết lập', -.3);
    tl.to(tree, { autoAlpha: 0, x: -140, duration: .6, ease: 'power3.in' }, tTreeOut);
    // ui-15 + spotlight, ui-14 nhỏ + con trỏ
    const DX = 744, DY = 140, W = 1040;
    const d15 = C.desk(g, 'assets/ui/ui-15.png', DX, DY, W, { ry: -5, rx: 2 });
    d15.t0 = tTreeOut + .5; d15.t1 = w21('giúp', -.3);
    tl.fromTo(d15.wrap, { autoAlpha: 0, x: 240 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, tTreeOut + .5);
    d15.spotTo(w20('phân bổ KPI', -.2), 17.5, 40.3, 81, 7.8, .6);
    d15.spotTo(w20('theo dõi kết quả', -.2), 66, 56, 9, 44, .7);
    d15.spotTo(w20('đánh giá hiệu suất', -.3), 17.5, 29, 81, 10, .7);
    d15.spotOff(w20('xếp loại', 1.2));
    const d14 = C.desk(g, 'assets/ui/ui-14.png', DX + 150, DY + 360, 520, { ry: -3, rx: 1 });
    d14.t0 = w20('báo cáo công việc', -.3); d14.t1 = w21('giúp', -.3);
    const t14 = w20('báo cáo công việc', -.3);
    tl.fromTo(d14.wrap, { autoAlpha: 0, y: 60, scale: .9 }, { autoAlpha: 1, y: 0, scale: 1, duration: .7, ease: 'expo.out', immediateRender: false }, t14);
    const bx = DX + 150 + .923 * 520, by = DY + 360 + 36 + .867 * 325;
    const cur = C.cursor(g, bx - 200, by + 80);
    cur.show(t14 + .3); cur.go(t14 + .3, bx, by, .9); cur.click(t14 + 1.3, bx, by); cur.hide(t14 + 1.9);
    tl.to(d14.wrap, { autoAlpha: 0, y: 30, duration: .5 }, w20('đánh giá hiệu suất', -.5));
    tl.to(d15.wrap, { autoAlpha: 0, scale: .94, duration: .6 }, w21('giúp', -.4));
    // thẻ đánh giá cá nhân
    const tS = w21('giúp', -.2);
    const sc = el('<div class="glass score" style="left:900px;top:190px;width:780px;height:560px"></div>', g); hide(sc);
    tl.fromTo(sc, { autoAlpha: 0, x: 200 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, tS);
    el('<div class="avt" style="left:44px;top:40px">L</div><div style="position:absolute;left:128px;top:44px;font-size:34px;font-weight:700">Nguyễn Thị Lan</div><div style="position:absolute;left:128px;top:90px;font-size:24px;color:rgba(255,255,255,.6)">Nhân viên bán hàng · CH Quận 1</div>', sc);
    const rg = ring(sc, 190, 190, 130, '#45E6D3', 22); rg.svg.style.cssText += ';left:40px;top:170px';
    tl.to(rg.c, { strokeDashoffset: rg.L * .05, duration: 1.8, ease: 'power2.out' }, tS + .4);
    const pct = el('<div style="position:absolute;left:90px;top:300px;width:280px;text-align:center;font-size:64px;font-weight:800;line-height:1" id="pct">0%</div><div style="position:absolute;left:110px;top:372px;width:240px;text-align:center;font-size:20px;color:rgba(255,255,255,.65);font-weight:600">Hoàn thành mục tiêu</div>', sc);
    el('<div style="position:absolute;left:470px;top:190px;font-size:24px;color:var(--teal-300);font-weight:700;letter-spacing:.08em">ĐÁNH GIÁ</div><div class="stars" id="stars" style="position:absolute;left:470px;top:226px"></div><div style="position:absolute;left:470px;top:330px;font-size:24px;color:var(--teal-300);font-weight:700;letter-spacing:.08em">XẾP LOẠI</div><div class="rank" style="position:absolute;left:470px;top:366px">A</div><div style="position:absolute;left:552px;top:392px;font-size:30px;font-weight:700">Xuất sắc</div>', sc);
    const st = sc.querySelector('#stars'); st.innerHTML = '★★★★★'.split('').map((s) => `<span>${s}</span>`).join('');
    [...st.children].forEach((s, i) => { gsap.set(s, { color: 'rgba(255,255,255,.2)' }); tl.to(s, { color: '#F5C542', duration: .25 }, tS + 1.0 + i * .25); tl.to(s, { scale: 1.3, duration: .18, yoyo: true, repeat: 1, ease: 'back.out(2)' }, tS + 1.0 + i * .25); sfx(tS + 1.0 + i * .25, 'pop'); });
    onTick((t) => { if (t >= tS && t < tS + 3) sc.querySelector('#pct').textContent = Math.round(95 * easeOut((t - tS - .4) / 1.8)) + '%'; });
    S3.slotChip(g, [['Công ty → Phòng ban → Nhân viên', w19('mục tiêu', .1)], ['Phân bổ KPI', w20('phân bổ', .1)], ['Theo dõi kết quả', w20('theo dõi kết quả', .1)], ['Báo cáo công việc', w20('báo cáo công việc', .1)], ['Đánh giá hiệu suất', w20('đánh giá hiệu suất', .1)], ['Xếp loại nhân viên', w20('xếp loại', .1), true], ['Đóng góp từng cá nhân', w21('đóng góp', -.2), true]], 96, 560, 80);
  }

  /* ============================================================
     F · ĐÀO TẠO  (L2)
     ============================================================ */
  {
    const [a, b] = T.beat('s3f'), g = S3.grp('s3f');
    S3.title(g, ['Đào tạo'], 1150, 290, a + .6, b - .55);
    const w22 = (p, o) => T.when('v22', p, o), w23 = (p, o) => T.when('v23', p, o);
    const d = C.desk(g, 'assets/ui/ui-16.png', 96, 150, 780, { ry: 6, rx: 2.5 });
    d.t0 = a; d.t1 = w23('từng bước', -.2);
    tl.fromTo(d.wrap, { autoAlpha: 0, x: -200 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, a + .5);
    d.spotTo(w22('tổ chức đào tạo', .1), 34.7, 23.7, 63.9, 21.9, .6);
    d.spotTo(w22('theo dõi kết quả', -.1), 34.7, 46.9, 31.5, 30.8, .7);
    d.spotOff(w22('mức độ', 0));
    // thẻ khóa học + Soạn bằng AI
    const tC = w22('xây dựng khóa học', -.2);
    const cc = el('<div class="glass course" style="left:560px;top:430px;width:540px;height:420px"></div>', g); hide(cc);
    cc.innerHTML = `<div class="ct">Khóa học: Quy trình bán hàng</div>
      <div class="ci"><i>▶</i>Video bài giảng</div><div class="ci"><i>▤</i>Tài liệu PDF</div><div class="ci"><i>✓</i>Bài kiểm tra</div>
      <div class="aibtn" id="aib">✦ Soạn bằng AI</div><div class="outl"><div>1 · Giới thiệu quy trình</div><div>2 · Kỹ năng tư vấn</div><div>3 · Chốt đơn & chăm sóc</div></div>`;
    tl.fromTo(cc, { autoAlpha: 0, y: 70, scale: .92 }, { autoAlpha: 1, y: 0, scale: 1, duration: .8, ease: 'expo.out', immediateRender: false }, tC);
    const items = [...cc.querySelectorAll('.ci')]; items.forEach((e, i) => { gsap.set(e, { autoAlpha: 0, x: 24 }); tl.to(e, { autoAlpha: 1, x: 0, duration: .45, ease: 'expo.out' }, tC + .4 + i * .22); });
    const aib = cc.querySelector('#aib'); gsap.set(aib, { autoAlpha: 0 }); tl.to(aib, { autoAlpha: 1, duration: .4 }, tC + 1.2);
    const outs = [...cc.querySelectorAll('.outl div')]; outs.forEach((e, i) => { gsap.set(e, { autoAlpha: 0, x: -20 }); tl.to(e, { autoAlpha: 1, x: 0, duration: .5, ease: 'expo.out' }, tC + 2.2 + i * .3); });
    tl.to(items, { autoAlpha: .25, duration: .5 }, tC + 2.0);
    for (let k = 0; k < 8; k++) {
      const p = el('<div class="spk big"></div>', cc); hide(p);
      tl.fromTo(p, { autoAlpha: 1, x: 90 + k * 25, y: 260, scale: 1 }, { autoAlpha: 0, x: 90 + k * 25 + (k % 2 ? 60 : -40), y: 180 - k * 6, scale: .2, duration: .9, ease: 'power2.out', immediateRender: false }, tC + 1.9 + k * .03);
    }
    sfx(tC + 1.9, 'sparkle');
    tl.to([d.wrap, cc], { autoAlpha: 0, scale: .94, x: -60, duration: .6, ease: 'power3.in' }, w23('từng bước', -.4));
    // lộ trình học → hiệu quả công việc
    const tP = w23('từng bước', -.1);
    const lp = el('<div class="glass lpath" style="left:96px;top:170px;width:1010px;height:680px"></div>', g); hide(lp);
    tl.fromTo(lp, { autoAlpha: 0, x: 140 }, { autoAlpha: 1, x: 0, duration: .8, ease: 'expo.out', immediateRender: false }, tP);
    el('<div class="rl">Vai trò: <b>Nhân viên bán hàng</b></div>', lp);
    const svp = C.svg(lp, 1010, 680);
    const nodesX = [90, 330, 570, 810]; const labs = ['Quy trình bán hàng', 'Kỹ năng tư vấn', 'Kiểm tra cuối khóa', 'Chứng nhận'];
    C.draw(C.path(svp, 'M 90 200 L 810 200', { stroke: '#45E6D3', w: 4 }), tP + .4, 1.5, 'power1.inOut');
    nodesX.forEach((x, i) => {
      const n = el(`<div class="lnode" style="left:${x - 26}px;top:${174}px">${i === 3 ? '✦' : i + 1}</div><div class="llab" style="left:${x - 80}px;top:236px;width:160px">${labs[i]}</div>`, lp);
      const nn = lp.querySelectorAll('.lnode')[i], ll = lp.querySelectorAll('.llab')[i]; hide(nn, ll);
      tl.fromTo(nn, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: .45, ease: 'back.out(2)', immediateRender: false }, tP + .5 + i * .4); sfx(tP + .5 + i * .4, 'pop');
      appear(ll, tP + .6 + i * .4, { y: 14 });
    });
    el('<div class="qr"></div><div class="qrt">Chứng nhận có mã QR</div>', lp);
    const rg = ring(lp, 130, 130, 88, '#45E6D3', 18); rg.svg.style.cssText += ';left:40px;top:340px'; rg.svg.style.width = rg.svg.style.height = '260px';
    tl.to(rg.c, { strokeDashoffset: rg.L * .10, duration: 1.6, ease: 'power2.out' }, tP + 1.4);
    el('<div id="lp90" style="position:absolute;left:40px;top:432px;width:260px;text-align:center;font-size:52px;font-weight:800">0%</div><div style="position:absolute;left:40px;top:494px;width:260px;text-align:center;font-size:22px;color:rgba(255,255,255,.6)">Hoàn thành</div>', lp);
    onTick((t) => { if (t >= tP && t < tP + 4) lp.querySelector('#lp90').textContent = Math.round(90 * easeOut((t - tP - 1.4) / 1.6)) + '%'; });
    // nối sang biểu đồ KPI
    const tK = w23('hiệu quả công việc', -.4);
    C.draw(C.path(svp, 'M 850 215 C 1000 240, 980 380, 800 426', { stroke: '#7ADBD0', w: 3 }), tK, .9);
    const bars = el('<div class="mini"></div>', lp); hide(bars);
    bars.innerHTML = '<div class="mt">Hiệu quả công việc (KPI)</div><div class="mb">' + [30, 38, 45, 52, 66, 78, 90].map((h) => `<i style="height:${h}%"></i>`).join('') + '</div>';
    tl.fromTo(bars, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'expo.out', immediateRender: false }, tK + .6);
    [...bars.querySelectorAll('i')].forEach((e, i) => { gsap.set(e, { scaleY: 0, transformOrigin: '50% 100%' }); tl.to(e, { scaleY: 1, duration: .55, ease: 'back.out(1.4)' }, tK + .9 + i * .1); });
    S3.slotChip(g, [['Tổ chức đào tạo', w22('tổ chức đào tạo', .1)], ['Xây dựng khóa học', tC + .2], ['Lộ trình học tập', w22('giao lộ trình', .1)], ['Theo dõi · Hoàn thành', w22('theo dõi kết quả', .1)], ['Năng lực → Hiệu quả công việc', tK, true]], 1150, 430, 80);
  }

  /* ============================================================
     G · BÁO CÁO & HỎI AI  (toàn khung)
     ============================================================ */
  {
    const [a, b] = T.beat('s3g'), g = S3.grp('s3g');
    const w24 = (p, o) => T.when('v24', p, o), w25 = (p, o) => T.when('v25', p, o), w26 = (p, o) => T.when('v26', p, o);
    const T1 = kw('BÁO CÁO', g, 'left:96px;top:140px;font-size:96px;font-weight:800;letter-spacing:-.02em');
    const T2 = kw('HỎI AI', g, 'left:96px;top:140px;font-size:96px;font-weight:800;letter-spacing:-.02em');
    const T3 = kw('SOẠN BẰNG AI', g, 'left:96px;top:140px;font-size:96px;font-weight:800;letter-spacing:-.02em');
    const tAsk = w25('đặc biệt', -.2), tDoc = w26('ai còn', -.2);
    kwIn(T1, a + .5); kwOut(T1, tAsk - .4); kwIn(T2, tAsk + .1); kwOut(T2, tDoc - .4); kwIn(T3, tDoc + .1);
    // dashboard
    const dash = el('<div class="glass dash" style="left:96px;top:300px;width:1728px;height:540px"></div>', g);
    appear(dash, a + .9, { y: 50 }, { duration: .8 }); tl.to(dash, { autoAlpha: 0, y: -30, duration: .5, ease: 'power3.in' }, tAsk - .4);
    const sc = (() => { const tS = w24('phạm vi', .3); return (t) => 1 - .68 * easeIO((t - tS - 1.0) / .7); })();
    dash.innerHTML = `<div class="dh"><span class="lock">🔒 Theo phạm vi được phân quyền</span><span class="flt">Phạm vi: <b id="scp">Toàn công ty</b></span></div>
      <div class="dc dc1"><div class="dt">Biến động nhân sự 12 tháng</div><div class="dn"><b id="hc">58</b> hiện tại</div><svg id="ln" width="700" height="260" viewBox="0 0 700 260"></svg></div>
      <div class="dc dc2"><div class="dt">Tỷ lệ nghỉ việc 12 tháng</div><svg id="dn" width="260" height="260" viewBox="0 0 260 260"></svg><div class="dnc" id="dnc">1,8%</div></div>
      <div class="dc dc3"><div class="dt">Chi phí theo tháng</div><div class="cb" id="cb">${[48, 55, 52, 63, 70, 66, 78, 74].map((h) => `<i data-h="${h}"></i>`).join('')}</div></div>`;
    const dn = dash.querySelector('#dn'), NS = 'http://www.w3.org/2000/svg';
    [[.46, '#45E6D3'], [.28, '#3CC4B7'], [.16, '#7ADBD0'], [.10, 'rgba(255,255,255,.4)']].reduce((off, [f, col]) => {
      const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', 130); c.setAttribute('cy', 130); c.setAttribute('r', 90); c.setAttribute('fill', 'none'); c.setAttribute('stroke', col); c.setAttribute('stroke-width', 32);
      const L = 2 * Math.PI * 90; c.style.strokeDasharray = `${L * f - 3} ${L}`; c.style.strokeDashoffset = -L * off; c.setAttribute('transform', 'rotate(-90 130 130)'); dn.appendChild(c); return off + f;
    }, 0);
    const lnSvg = dash.querySelector('#ln'), ln = document.createElementNS(NS, 'path'), fill = document.createElementNS(NS, 'path');
    ln.setAttribute('fill', 'none'); ln.setAttribute('stroke', '#45E6D3'); ln.setAttribute('stroke-width', 5); ln.setAttribute('stroke-linejoin', 'round'); ln.setAttribute('stroke-linecap', 'round');
    fill.setAttribute('fill', 'rgba(69,230,211,.14)'); lnSvg.appendChild(fill); lnSvg.appendChild(ln);
    const base = [20, 22, 24, 26, 30, 34, 44, 55, 62, 70, 80, 74];
    const bars = [...dash.querySelectorAll('#cb i')];
    const tD = a + 1.2, tScope = w24('phạm vi', .3);
    onTick((t) => {
      if (t < tD - .2 || t > tAsk) return;
      const s = sc(t), draw = easeOut((t - tD) / 1.6);
      const pts = base.map((v, i) => [i * (700 / 11), 240 - (v * s) * 2.8]);
      const upto = Math.max(1, Math.round(draw * 11) + 1);
      const dd = pts.slice(0, upto).map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      ln.setAttribute('d', dd); fill.setAttribute('d', dd + ` L ${pts[upto - 1][0]} 250 L 0 250 Z`);
      bars.forEach((b, i) => { b.style.height = (+b.dataset.h * s * (.4 + .6 * easeOut((t - tD - i * .07) / .7))) + '%'; });
      dash.querySelector('#hc').textContent = Math.round(58 * s * (t < tD + 1 ? easeOut((t - tD) / 1.0) : 1) + (s < 1 ? 0 : 0));
      dash.querySelector('#scp').textContent = t >= tScope + 1.0 ? 'CH Quận 1' : 'Toàn công ty';
      dash.querySelector('#dnc').textContent = t >= tScope + 1.0 ? '1,2%' : '1,8%';
      dash.querySelector('.lock').style.color = t >= tScope ? '#7ADBD0' : '';
    });
    sfx(tScope + 1.0, 'click');
    // Hỏi AI
    const ask = el('<div class="ask" style="left:340px;top:270px;width:1240px;height:600px"><div class="askbd"></div></div>', g); hide(ask);
    tl.fromTo(ask, { autoAlpha: 0, scale: .9 }, { autoAlpha: 1, scale: 1, duration: .9, ease: 'expo.out', immediateRender: false }, tAsk + .3);
    tl.to(ask, { autoAlpha: 0, scale: .96, duration: .5, ease: 'power3.in' }, tDoc - .4);
    const bd = ask.querySelector('.askbd');
    bd.innerHTML = `<div class="ai-in"><i>✦</i><span id="typ"></span><u id="car">|</u><em>Hỏi AI</em></div>
      <div class="ai-proc" id="proc">Đang phân tích dữ liệu…</div>
      <div class="ai-res" id="res"><div class="rt"><div class="rr th"><span>Cửa hàng</span><span>Nghỉ việc Q3</span></div>${[['CH Cầu Giấy', 3], ['CH Quận 1', 2], ['CH Thủ Đức', 1], ['Kho tổng', 1]].map(([n, v]) => `<div class="rr"><span>${n}</span><b>${v}</b></div>`).join('')}</div>
      <div class="rc">${[['CG', 3], ['Q1', 2], ['TĐ', 1], ['KT', 1]].map(([n, v]) => `<div><i style="height:${v * 30}%"></i><small>${n}</small></div>`).join('')}</div></div>`;
    const Q = 'Số nhân viên nghỉ việc theo cửa hàng quý 3';
    const tTyp = w25('đặt câu hỏi', -.3), tRes = w25('bảng', -.1);
    sfx(tRes + .6, 'ding'); sfx(tRes - .9, 'sparkle');
    for (let i = 0; i < 12; i++) sfx(tTyp + .2 + i * .17, 'tick');
    const ri = [...bd.querySelectorAll('.rr:not(.th)')], rbars = [...bd.querySelectorAll('.rc i')];
    onTick((t) => {
      if (t < tAsk || t > tDoc) return;
      const n = Math.max(0, Math.min(Q.length, Math.floor((t - tTyp - .2) / 2.1 * Q.length)));
      bd.querySelector('#typ').textContent = Q.slice(0, n); bd.querySelector('#car').style.opacity = Math.floor(t * 2) % 2 ? 0 : 1;
      const proc = t > tTyp + 2.4 && t < tRes + .5, res = clamp((t - tRes - .5) / .5);
      bd.querySelector('#proc').style.opacity = proc ? 1 : 0; bd.querySelector('#proc').style.transform = `translateY(${proc ? 0 : 10}px)`;
      const R = bd.querySelector('#res'); R.style.opacity = res; R.style.transform = `translateY(${(1 - res) * 30}px)`;
      rbars.forEach((b, i) => { b.style.transform = `scaleY(${easeOut((t - tRes - .6 - i * .1) / .6)})`; });
      ask.style.setProperty('--ang', ((t * 120) % 360) + 'deg');
    });
    // tài liệu nội bộ → Soạn bằng AI
    const dc = el('<div class="docbox"></div>', g); hide(dc);
    dc.innerHTML = `<div class="dfile pdf"><b>PDF</b><span>Quy trình nội bộ</span></div><div class="dfile wd"><b>DOC</b><span>Sổ tay nhân viên</span></div>
      <div class="aibtn big" id="aib2">✦ Soạn bằng AI</div><div class="outl big"><div>1 · Giới thiệu công ty</div><div>2 · Quy trình bán hàng</div><div>3 · Chăm sóc khách hàng</div><div>4 · Bài kiểm tra cuối khóa</div></div>`;
    const dfs = [...dc.querySelectorAll('.dfile')], ab = dc.querySelector('#aib2'), ol = [...dc.querySelectorAll('.outl div')];
    tl.fromTo(dc, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5, immediateRender: false }, tDoc + .1);
    dfs.forEach((f, i) => { gsap.set(f, { x: -60 }); tl.to(f, { x: 0, duration: .6, ease: 'expo.out' }, tDoc + .3 + i * .2); tl.to(f, { x: 360 + i * 20, y: 90, scale: .4, autoAlpha: 0, duration: .8, ease: 'power3.in' }, tDoc + 1.6 + i * .2); });
    gsap.set(ab, { scale: .9 }); tl.to(ab, { scale: 1.05, duration: .35, yoyo: true, repeat: 1 }, tDoc + 2.3);
    for (let k = 0; k < 10; k++) { const p = el('<div class="spk big"></div>', dc); hide(p); tl.fromTo(p, { autoAlpha: 1, x: 640, y: 215, scale: 1 }, { autoAlpha: 0, x: 640 + (k - 5) * 34, y: 130 - (k % 3) * 40, scale: .2, duration: .9, ease: 'power2.out', immediateRender: false }, tDoc + 2.35 + k * .02); }
    sfx(tDoc + 2.3, 'sparkle');
    ol.forEach((e, i) => { gsap.set(e, { autoAlpha: 0, x: -30 }); tl.to(e, { autoAlpha: 1, x: 0, duration: .5, ease: 'expo.out' }, tDoc + 2.7 + i * .3); sfx(tDoc + 2.7 + i * .3, 'pop'); });
    // chip nằm bên phải tiêu đề, mỗi chip thay chip trước
    [['Theo phạm vi được phân quyền', w24('phạm vi', .1), tAsk - .4], ['Ngôn ngữ tự nhiên → Bảng, biểu đồ', tTyp + .2, tDoc - .4], ['Soạn khóa học từ tài liệu nội bộ', tDoc + 1.4, null]].forEach(([tx, t, out]) => {
      const c = C.chip(g, tx, 1000, 168, { navy: out == null }); C.chipIn(c, t, out != null ? { out } : {});
    });
    // T4: camera lao vào node cuối → hub S4
    tl.to(g, { autoAlpha: 0, scale: 2.4, transformOrigin: '1700px 540px', duration: 1.0, ease: 'power3.in' }, 194.0);
    sfx(194.0, 'whoosh', { d: .9 });
  }
})();
