/* Hình học ảnh dùng chung (trình duyệt + Node preflight): crop, fit, pan/zoom, chiếu anchor chuẩn hóa → toạ độ khung.
   Mọi toạ độ ảnh là [u,v] chuẩn hóa 0..1, gốc trái-trên, TRONG ẢNH ĐÃ CHỈNH HƯỚNG (EXIF). */
(function (g) {
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  /* Khung vừa khít tỉ lệ ảnh (không méo), giới hạn maxW × maxH */
  function fitBox(aspect, maxW, maxH) {
    let w = maxW, h = w / aspect;
    if (h > maxH) { h = maxH; w = h * aspect; }
    return { w, h };
  }

  /* Đặt ảnh nguồn (srcW×srcH) vào khung box{w,h}.
     crop = [u0,v0,u1,v1] vùng được phép dùng (mặc định cả ảnh); fit = 'cover' | 'contain'; focal = [u,v] điểm muốn giữ giữa khung (cover). */
  function layoutImage({ srcW, srcH, box, fit = 'cover', focal = [0.5, 0.5], crop = null }) {
    const c = crop || [0, 0, 1, 1];
    const cw = (c[2] - c[0]) * srcW, ch = (c[3] - c[1]) * srcH;
    const s = fit === 'contain' ? Math.min(box.w / cw, box.h / ch) : Math.max(box.w / cw, box.h / ch);
    const dw = srcW * s, dh = srcH * s;
    let ox, oy;
    if (fit === 'contain') {
      ox = box.w / 2 - ((c[0] + c[2]) / 2) * dw;
      oy = box.h / 2 - ((c[1] + c[3]) / 2) * dh;
    } else {
      ox = clamp(box.w / 2 - focal[0] * dw, box.w - c[2] * dw, -c[0] * dw);       // không để lộ ngoài vùng crop
      oy = clamp(box.h / 2 - focal[1] * dh, box.h - c[3] * dh, -c[1] * dh);
    }
    const origin = fit === 'contain'
      ? [box.w / 2, box.h / 2]
      : [clamp(ox + focal[0] * dw, 0, box.w), clamp(oy + focal[1] * dh, 0, box.h)];
    return { s, dw, dh, ox, oy, origin, box, fit, crop: c };
  }

  /* Toạ độ trong khung của điểm ảnh (u,v) với trạng thái chuyển động st = {z, px, py, origin?} */
  function project(L, u, v, st) {
    const o = st.origin || L.origin, z = st.z || 1;
    const x0 = L.ox + u * L.dw, y0 = L.oy + v * L.dh;
    return { x: o[0] + (x0 - o[0]) * z + (st.px || 0), y: o[1] + (y0 - o[1]) * z + (st.py || 0) };
  }

  /* Vùng ảnh nguồn đang nhìn thấy trong khung (chuẩn hóa, đã chặn 0..1) */
  function visible(L, st) {
    const o = st.origin || L.origin, z = st.z || 1;
    const inv = (x, y) => [((x - (st.px || 0) - o[0]) / z + o[0] - L.ox) / L.dw, ((y - (st.py || 0) - o[1]) / z + o[1] - L.oy) / L.dh];
    const a = inv(0, 0), b = inv(L.box.w, L.box.h);
    return [clamp(a[0], 0, 1), clamp(a[1], 0, 1), clamp(b[0], 0, 1), clamp(b[1], 0, 1)];
  }

  /* Pan/zoom nội ảnh theo tiến độ p (0..1) của cảnh: motion = {from, to, pan:[dx,dy]} */
  function motionAt(m, p) {
    const k = (1 - Math.cos(Math.PI * clamp(p, 0, 1))) / 2;       // easeInOutSine
    const from = m && m.from != null ? m.from : 1, to = m && m.to != null ? m.to : 1.03;
    const pan = (m && m.pan) || [0, 0];
    return { z: from + (to - from) * k, px: pan[0] * k, py: pan[1] * k, origin: m && m.origin };
  }

  g.AptGeo = { clamp, fitBox, layoutImage, project, visible, motionAt };
})(typeof globalThis !== 'undefined' ? globalThis : window);
