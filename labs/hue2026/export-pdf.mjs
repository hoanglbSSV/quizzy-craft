// Xuất sổ tay ra PDF A5:  node labs/hue2026/export-pdf.mjs [--snap=1,3]  (snap = chụp PNG các trang để kiểm tra)
import puppeteer from 'puppeteer-core';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(dir, '..', '..', 'out');
fs.mkdirSync(out, { recursive: true });
const snapArg = process.argv.find(a => a.startsWith('--snap='));

const chromePath = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => p && fs.existsSync(p));
if (!chromePath) { console.error('Không tìm thấy Chrome/Edge. Đặt CHROME_PATH.'); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: chromePath, headless: true });
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(dir, 'handbook.html')).href, { waitUntil: 'networkidle0' });
await page.emulateMediaType('print');
await page.evaluate(() => document.fonts.ready);

if (snapArg) {
  await page.setViewport({ width: 700, height: 900, deviceScaleFactor: 2 });
  const els = await page.$$('.page');
  for (const n of snapArg.slice(7).split(',').map(Number)) {
    const f = path.join(out, `snap_hue_${String(n).padStart(2, '0')}.png`);
    await els[n - 1].screenshot({ path: f });
    console.log('snap', f);
  }
} else {
  const f = path.join(out, 'hue-2026-handbook.pdf');
  await page.pdf({ path: f, width: '148mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  console.log('PDF', f);
}
await browser.close();
