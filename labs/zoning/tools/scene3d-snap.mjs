// Chụp cảnh 3D (labs/zoning/scene3d.html, three.js) ra PNG — render bằng WebGL phần mềm (SwiftShader), không cần GPU.
// Dùng: node labs/zoning/tools/scene3d-snap.mjs [--data=labs/zoning/zones-kcn.js] [--page=labs/zoning/scene3d.html] [--out=out/zoning/scene3d.png] [--scale=1]
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const dataQ = opt.data ? '?data=' + encodeURIComponent(String(opt.data).replace(/^(labs\/)?zoning\//, '')) : '', page = String(opt.page || 'labs/zoning/scene3d.html'), out = resolve(ROOT, String(opt.out || 'out/zoning/scene3d.png')), scale = Number(opt.scale || 1);
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((p) => p && existsSync(p));
if (!chrome) { console.error('Không tìm thấy Chrome/Edge (đặt CHROME_PATH)'); process.exit(1); }
mkdirSync(dirname(out), { recursive: true });

const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const p = await browser.newPage();
p.on('pageerror', (e) => console.error('[page error]', e.message));
p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.error('[console]', m.text()); });
await p.setViewport({ width: 1500, height: 1300, deviceScaleFactor: scale });
await p.goto(pathToFileURL(join(ROOT, page)).href + dataQ, { waitUntil: 'load' });
await p.evaluate(() => Promise.all([window.__ready, document.fonts.ready]));
await (await p.$('#stage')).screenshot({ path: out, type: 'png' });
console.log('saved', out);
await browser.close();
