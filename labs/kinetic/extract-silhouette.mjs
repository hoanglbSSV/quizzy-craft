// Đo biên trái/phải của hình ly (vùng không phải nền xanh) theo từng hàng y từ ảnh tham chiếu -> labs/kinetic/out/silhouette.json
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => p && fs.existsSync(p));
const br = await puppeteer.launch({ executablePath: exe, headless: true });
const pg = await br.newPage();
await pg.goto('file:///' + path.resolve('labs/kinetic/out/compare.html').split(path.sep).join('/'));
const b64 = 'data:image/jpeg;base64,' + fs.readFileSync('labs/kinetic/ref/milkshake-ref.jpg').toString('base64');
const data = await pg.evaluate(async (src) => {
  const im = new Image(); im.src = src; await im.decode();
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data;
  const rows = [];
  for (let y = 100; y < 455; y++) { let l = -1, r = -1;
    for (let x = 105; x < 275; x++) { const i = (y * c.width + x) * 4; if (d[i] > 150 && d[i + 1] > 140) { if (l < 0) l = x; r = x; } }
    rows.push([y, l, r]); }
  return { w: c.width, h: c.height, rows };
}, b64);
await br.close();
fs.writeFileSync('labs/kinetic/out/silhouette.json', JSON.stringify(data));
console.log(data.w, data.h); console.log(data.rows.filter((r, i) => i % 10 == 0).map(r => r.join(':')).join('  '));
