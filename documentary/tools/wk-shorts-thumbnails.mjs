import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = fileURLToPath(new URL('../../', import.meta.url));
export async function renderWkShortsThumbnails(episodeId) {
  const out = `out/documentary/${episodeId}/shorts`;
  const thumbDir = `${out}/thumbnail`;
  const work = `${out}/source/thumbnail`;
  const abs = (file) => join(root, file);
  const url = (file) => pathToFileURL(abs(file)).href;
  const read = (file) => readFileSync(abs(file), 'utf8');
  const chrome = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium',
  ].find((file) => file && existsSync(file));
  if (!chrome) throw new Error('Thiếu Chrome hoặc Edge. Đặt CHROME_PATH.');
  const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
  const specs = JSON.parse(read(`scripts/weltkompass/${episodeId}/shorts.json`));
  const escape = (text) => String(text).replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));
  const inter = url('node_modules/@fontsource/inter/files/inter-latin-800-normal.woff2');
  const shim = read('tools/virtual-clock.js');
  mkdirSync(abs(thumbDir), { recursive: true });
  mkdirSync(abs(work), { recursive: true });

  function coverHtml(spec, file, credit) {
    return `<!doctype html>
  <html lang="de">
  <meta charset="utf-8">
  <title>${escape(spec.title)}</title>
  <style>
  @font-face { font-family: Inter; src: url("${inter}"); font-weight: 800; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 1280px; height: 720px; background: #122237; color: #fff4e2; font-family: Inter, Arial, sans-serif; overflow: hidden; }
  img { position: absolute; right: 0; top: 0; width: 835px; height: 720px; object-fit: cover; object-position: ${spec.thumbnailPosition || 'center'}; }
  .shade { position: absolute; inset: 0; background: linear-gradient(90deg, #0c1929 0%, #0c1929 34%, rgba(12,25,41,.87) 46%, rgba(12,25,41,.32) 63%, transparent 82%); }
  .copy { position: absolute; top: 50%; left: 64px; width: 720px; transform: translateY(-52%); }
  .place { margin-bottom: 25px; color: #ffe1c6; border-left: 6px solid #ff8457; padding-left: 15px; font-size: 27px; letter-spacing: .12em; }
  .headline { margin: 0; font-size: 111px; line-height: .95; letter-spacing: -.06em; text-shadow: 0 3px 18px rgba(4,10,19,.78); }
  .headline span { display: block; white-space: nowrap; }
  .headline span:last-child { color: #ffb076; }
  .credit { position: absolute; bottom: 22px; right: 24px; padding: 5px 10px; color: #fff4e2; background: rgba(6,13,22,.82); font: 16px Arial,sans-serif; }
  </style>
  <img src="${url(file)}" alt="">
  <div class="shade"></div>
  <div class="copy">
    <div class="place">${escape(spec.kicker)}</div>
    <h1 class="headline">${spec.thumbnail.map((line) => `<span>${escape(line)}</span>`).join('')}</h1>
  </div>
  ${credit ? `<div class="credit">${escape(credit)}</div>` : ''}
  </html>\n`;
  }

  const stillPages = [];
  const browser = await puppeteer.launch({
    executablePath: chrome, headless: true, args: ['--allow-file-access-from-files'],
  });
  try {
    for (const spec of specs) {
      const dataPath = `${out}/${spec.id}.js`;
      const { doc } = JSON.parse(read(dataPath).split('window.QUIZ_DATA = ')[1].trim().replace(/;$/, ''));
      if (doc.episodeId !== `${episodeId}-${spec.id}`) throw new Error(`Dữ liệu ảnh bìa sai tập: ${dataPath}`);
      const opening = doc.shots[0];
      const photo = opening.media?.photo;
      let still = photo?.file;
      if (!still) {
        still = `${work}/${spec.id}-still.jpg`;
        const clip = doc.assets[opening.bg];
        const grab = spawnSync(ffmpeg, ['-y', '-v', 'error', '-ss', String(opening.clipFrom), '-i', abs(clip.file), '-frames:v', '1', '-q:v', '2', abs(still)], { stdio: 'inherit' });
        if (grab.status !== 0 || !existsSync(abs(still))) throw new Error(`Không trích được ảnh B-roll: ${spec.id}`);
      }
      const page = await browser.newPage();
      await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
      await page.evaluateOnNewDocument(shim);
      await page.goto(`${url('documentary/index.html')}?format=shorts&data=${encodeURIComponent(dataPath)}`);
      const ready = await page.evaluate(async () => {
        await window.__quizReady;
        await window.__snapTo(0);
        const shot = [...document.querySelectorAll('.shot')].find((node) => node.style.display === 'block');
        if (!shot?.querySelector('.shorts-opening-title') || shot.querySelector('video')?.readyState < 2) return false;
        document.querySelector('#caps').style.visibility = 'hidden';
        return true;
      });
      if (!ready) throw new Error(`Trang chưa dựng xong ảnh dọc: ${spec.id}`);
      await page.screenshot({ path: abs(`${thumbDir}/${spec.id}-1080x1920.jpg`), type: 'jpeg', quality: 93 });
      await page.close();
      const cover = `${work}/${spec.id}-1280x720.html`;
      const credit = photo?.credit ? `Foto: ${photo.credit}` : spec.label;
      writeFileSync(abs(cover), coverHtml(spec, still, credit), 'utf8');
      stillPages.push(cover);
    }
  } finally {
    await browser.close();
  }
  const result = spawnSync(process.execPath, ['tools/thumbnail.mjs', ...stillPages, `--out=${thumbDir}`], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) throw new Error('Xuất ảnh bìa ngang thất bại.');
}
