// Chụp trang html -> png. node labs/kinetic/snap.mjs <html> <png> <w> <h>
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const [,, html, png, w, h] = process.argv;
const exe = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => p && fs.existsSync(p));
const br = await puppeteer.launch({ executablePath: exe, headless: true });
const pg = await br.newPage(); await pg.setViewport({ width: +w, height: +h });
await pg.goto('file:///' + path.resolve(html).split(path.sep).join('/')); await pg.screenshot({ path: png }); await br.close();
