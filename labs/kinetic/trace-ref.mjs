// Đồ lại ảnh tham chiếu: phóng 4x, tách thành các mảng sáng liền nhau (mỗi chữ cái / chi tiết = 1 mảng),
// dò đường viền bằng marching squares (nội suy -> mượt) -> labs/kinetic/out/trace.json
// Chạy: node labs/kinetic/trace-ref.mjs [ảnh=labs/kinetic/ref/milkshake-ref.jpg] [ngưỡng=150]
import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const SRC = process.argv[2] || 'labs/kinetic/ref/milkshake-ref.jpg', TH = +(process.argv[3] || 150), S = 4;
const OUTJ = process.argv[4] || 'labs/kinetic/out/trace.json', EX_TOP = +(process.argv[5] ?? 16), EX_BOT = +(process.argv[6] ?? 1e9); // vùng loại trừ: y<EX_TOP hoặc y>EX_BOT (px ảnh gốc)
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
const br = await puppeteer.launch({ executablePath: exe, headless: true });
const pg = await br.newPage();
const b64 = 'data:image/jpeg;base64,' + fs.readFileSync(SRC).toString('base64');
const res = await pg.evaluate(async (src, S, TH, EX_TOP, EX_BOT) => {
  const im = new Image(); im.src = src; await im.decode();
  const W = im.naturalWidth * S, H = im.naturalHeight * S;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const excluded = (x, y) => y < EX_TOP * S || y > EX_BOT * S || (EX_BOT > 1e8 && y > 455 * S && x > 255 * S);
  const R = new Float32Array(W * H);
  const cls = new Uint8Array(W * H); // 1 = sáng (chữ), 2 = đỏ/tối (cherry, cuống, sọc ống hút)
  for (let i = 0; i < W * H; i++) { const x = i % W, y = (i / W) | 0; if (excluded(x, y)) { R[i] = 0; continue; }
    const r = d[i * 4], gg = d[i * 4 + 1], bb = d[i * 4 + 2]; const stem = r > 70 && bb < 150 && gg < 100 && r > gg + 25;
    R[i] = (r >= TH || !stem) ? r : TH + 20; if (R[i] >= TH) cls[i] = gg < 130 ? 2 : 1; }
  const bgc = [...d.slice((300 * S) * W * 4 + 20 * S * 4, (300 * S) * W * 4 + 20 * S * 4 + 3)];
  // gán nhãn mảng liền nhau (4-láng giềng)
  const lab = new Int32Array(W * H), comps = []; const stack = [];
  for (let i = 0; i < W * H; i++) { if (lab[i] || R[i] < TH || !cls[i]) continue;
    const id = comps.length + 1; let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, sr = 0, sg = 0, sb = 0; stack.push(i); lab[i] = id;
    while (stack.length) { const p = stack.pop(); const x = p % W, y = (p / W) | 0; n++; sr += d[p * 4]; sg += d[p * 4 + 1]; sb += d[p * 4 + 2];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x > 0 && !lab[p - 1] && R[p - 1] >= TH && cls[p - 1] === cls[p]) { lab[p - 1] = id; stack.push(p - 1); }
      if (x < W - 1 && !lab[p + 1] && R[p + 1] >= TH && cls[p + 1] === cls[p]) { lab[p + 1] = id; stack.push(p + 1); }
      if (y > 0 && !lab[p - W] && R[p - W] >= TH && cls[p - W] === cls[p]) { lab[p - W] = id; stack.push(p - W); }
      if (y < H - 1 && !lab[p + W] && R[p + W] >= TH && cls[p + W] === cls[p]) { lab[p + W] = id; stack.push(p + W); } }
    comps.push({ id, n, cls: cls[i], bbox: [x0 / S, y0 / S, x1 / S, y1 / S], color: [sr / n | 0, sg / n | 0, sb / n | 0], seed: i }); }
  const keep = comps.filter(c => c.n >= (c.cls === 2 ? 3 : 12) * S * S);
  // màu = trung vị các điểm (lấy mẫu thưa) -> không bị kéo nhạt bởi điểm viền
  const med = new Map(keep.map(c => [c.id, [[], [], []]]));
  for (let i = 0; i < W * H; i += 5) { const m = med.get(lab[i]); if (m) { m[0].push(d[i * 4]); m[1].push(d[i * 4 + 1]); m[2].push(d[i * 4 + 2]); } }
  keep.forEach(c => { const m = med.get(c.id); c.color = m.map(a => { a.sort((p, q) => p - q); return a[a.length >> 1]; }); });
  // marching squares cho từng mảng (trường giá trị chỉ lấy trong mảng, viền 1px = 0)
  const T = TH;
  function contours(c) {
    const [bx0, by0, bx1, by1] = c.bbox.map(v => v * S); const x0 = Math.max(0, bx0 - 2 | 0), y0 = Math.max(0, by0 - 2 | 0), x1 = Math.min(W - 1, bx1 + 2 | 0), y1 = Math.min(H - 1, by1 + 2 | 0);
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const v = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return 0; const p = (y + y0) * W + x + x0; return lab[p] === c.id ? R[p] : Math.min(R[p], T - 40) * 0 ; };
    const adj = new Map(); const add = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    const pts = new Map();
    const hp = (x, y) => { const k = 'h' + x + ',' + y; if (!pts.has(k)) { const a = v(x, y), b = v(x + 1, y); pts.set(k, [x + (T - a) / (b - a), y]); } return k; };
    const vp = (x, y) => { const k = 'v' + x + ',' + y; if (!pts.has(k)) { const a = v(x, y), b = v(x, y + 1); pts.set(k, [x, y + (T - a) / (b - a)]); } return k; };
    for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
      const tl = v(x, y) >= T, tr = v(x + 1, y) >= T, br = v(x + 1, y + 1) >= T, bl = v(x, y + 1) >= T;
      const cs = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0); if (cs === 0 || cs === 15) continue;
      const Tt = () => hp(x, y), Bb = () => hp(x, y + 1), Ll = () => vp(x, y), Rr = () => vp(x + 1, y);
      const ctr = (v(x, y) + v(x + 1, y) + v(x + 1, y + 1) + v(x, y + 1)) / 4 >= T;
      switch (cs) { case 1: add(Ll(), Bb()); break; case 2: add(Bb(), Rr()); break; case 3: add(Ll(), Rr()); break; case 4: add(Tt(), Rr()); break;
        case 5: if (ctr) { add(Tt(), Ll()); add(Bb(), Rr()); } else { add(Ll(), Bb()); add(Tt(), Rr()); } break;
        case 6: add(Tt(), Bb()); break; case 7: add(Ll(), Tt()); break; case 8: add(Tt(), Ll()); break; case 9: add(Tt(), Bb()); break;
        case 10: if (ctr) { add(Tt(), Rr()); add(Ll(), Bb()); } else { add(Tt(), Ll()); add(Bb(), Rr()); } break;
        case 11: add(Tt(), Rr()); break; case 12: add(Ll(), Rr()); break; case 13: add(Bb(), Rr()); break; case 14: add(Ll(), Bb()); break; }
    }
    const seen = new Set(), loops = [];
    for (const k of adj.keys()) { if (seen.has(k)) continue; const loop = []; let prev = null, cur = k;
      while (cur && !seen.has(cur)) { seen.add(cur); loop.push(pts.get(cur)); const nb = adj.get(cur); const nx = nb.find(q => q !== prev && !seen.has(q)); prev = cur; cur = nx; }
      if (loop.length > 8) loops.push(loop.map(([px, py]) => [(px + x0) / S, (py + y0) / S])); }
    return loops;
  }
  return { w: im.naturalWidth, h: im.naturalHeight, bg: bgc, comps: keep.map(c => ({ ...c, loops: contours(c) })) };
}, b64, S, TH, EX_TOP, EX_BOT);
await br.close();
const out = res.comps; fs.writeFileSync(OUTJ, JSON.stringify(res));
console.log('mảng:', out.length, 'bg', res.bg.join(',')); out.sort((a, b) => a.bbox[1] - b.bbox[1]).forEach(c => console.log(c.id, 'n=' + c.n, 'bbox', c.bbox.map(v => v.toFixed(0)).join(','), 'rgb', c.color.join(','), 'loops', c.loops.length));
