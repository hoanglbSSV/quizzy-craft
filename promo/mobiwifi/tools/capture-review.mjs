import puppeteer from 'puppeteer-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// node promo/mobiwifi/tools/capture-review.mjs before|after [--transitions]
const root = fileURLToPath(new URL('../../../', import.meta.url));
const tag = process.argv[2] || 'after';
if (!/^[a-z0-9-]+$/i.test(tag)) throw Error('Use a simple review folder name.');
const out = path.join(root, 'out/mobiwifi-contrast-review', tag);
await fs.mkdir(out, { recursive: true });
const times = process.argv.includes('--transitions')
  ? [2.8, 2.96, 3.1, 3.3, 3.5, 3.75, 4.1, 9.7, 9.95, 10.1, 10.25, 10.4, 11.3, 11.6, 11.9, 19.6, 19.9, 20.1, 20.4, 20.8, 21.2, 25.4, 25.7, 25.95, 26.2, 26.5, 26.7, 27.1, 29.9]
  : (process.env.TIMES ? process.env.TIMES.split(",").map(Number) : [2.96, 5.8, 8.8, 12.2, 14.6, 18.5, 24.5, 28.8]);
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--allow-file-access-from-files'] });
try {
  const page = await browser.newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument(() => { window.__RENDER = true; });
  await page.goto(pathToFileURL(path.join(root, 'promo/mobiwifi/index.html')).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => window.__quizReady);
  for (const t of times) {
    await page.evaluate(t => window.__snapTo(t * 1000), t);
    await page.screenshot({ path: path.join(out, `${t.toFixed(2).replace('.', '-')}.jpg`), type: 'jpeg', quality: 87 });
  }
  const state = await page.evaluate(() => ({
    total: window.__quizTotalSeconds,
    images: [...document.images].map(i => ({ file: i.getAttribute('src'), loaded: i.complete && i.naturalWidth > 0 })),
    fonts: document.fonts.status,
  }));
  if (errors.length || state.images.some(i => !i.loaded) || state.total !== 30) throw Error(JSON.stringify({ errors, state }));
  await fs.writeFile(path.join(out, 'capture.json'), JSON.stringify({ times, errors, ...state }, null, 2) + '\n');
  console.log(JSON.stringify({ out, frames: times.length, ...state, errors }));
} finally { await browser.close(); }
