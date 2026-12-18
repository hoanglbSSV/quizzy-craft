#!/usr/bin/env node
// Chụp thumbnail YouTube từ một (hoặc nhiều) file HTML 1280×720 → PNG cạnh file HTML (hoặc --out=<thư mục>).
//   node tools/thumbnail.mjs <thumb-a.html> [thumb-b.html ...] [--out=out/thumbs] [--scale=1] [--size=1080x1920]
// --size: khổ khác 1280×720 (vd. thumbnail Shorts 1080×1920; bản preview khi đó = 135×240 + 68×120).
// HTML tự chứa (đường dẫn ảnh/font tương đối theo file HTML). Ghi thêm <tên>_preview.png = bản thu nhỏ 320×180 + 168×94
// đặt cạnh nhau để soát độ đọc được trên điện thoại / thanh đề xuất. Ảnh > 2 MB sẽ tự xuất thêm bản .jpg (giới hạn YouTube 2 MB).
import puppeteer from 'puppeteer-core';
import { existsSync, statSync, mkdirSync } from 'node:fs';
import { resolve, dirname, basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const files = args.filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
if (!files.length) { console.error('Dùng: node tools/thumbnail.mjs <thumb.html> [...] [--out=<thư mục>] [--scale=1]'); process.exit(1); }

const chrome = [process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((p) => p && existsSync(p));
if (!chrome) { console.error('Không tìm thấy Chrome/Edge. Đặt CHROME_PATH.'); process.exit(1); }
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const [VW, VH] = String(opt.size || '1280x720').split('x').map(Number);
const tall = VH > VW;

const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--allow-file-access-from-files'] });
try {
  for (const f of files) {
    const abs = resolve(f);
    const outDir = opt.out ? resolve(opt.out) : dirname(abs);
    mkdirSync(outDir, { recursive: true });
    const name = basename(abs).replace(/\.html?$/i, '');
    const png = join(outDir, `${name}.png`);
    const page = await browser.newPage();
    await page.setViewport({ width: VW, height: VH, deviceScaleFactor: Number(opt.scale || 1) });
    await page.goto(pathToFileURL(abs).href, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: png, clip: { x: 0, y: 0, width: VW, height: VH } });
    await page.close();
    let msg = `✔ ${png} (${(statSync(png).size / 1024).toFixed(0)} KB)`;
    if (statSync(png).size > 2 * 1024 * 1024) {
      const jpg = png.replace(/\.png$/, '.jpg');
      spawnSync(ffmpeg, ['-y', '-v', 'error', '-i', png, '-q:v', '3', jpg]);
      msg += ` > 2 MB → dùng ${basename(jpg)}`;
    }
    // bản thu nhỏ để soát: 320×180 (trang chủ điện thoại) + 168×94 (thanh đề xuất)
    spawnSync(ffmpeg, ['-y', '-v', 'error', '-i', png, '-filter_complex', tall ? '[0]split[a][b];[a]scale=135:240[s];[b]scale=68:120,pad=68:240:0:60:color=0x202020[t];[s][t]hstack' : '[0]split[a][b];[a]scale=320:180[s];[b]scale=168:94,pad=168:180:0:43:color=0x202020[t];[s][t]hstack', join(outDir, `${name}_preview.png`)]);
    console.log(msg);
  }
} finally { await browser.close(); }
