// Server tĩnh tối giản cho thư mục dự án (không cần thư viện) — để mở các trang cần đọc ảnh/điểm ảnh, vd labs/zoning/scene3d.html.
// Dùng: node tools/serve.mjs [--port=5173]   rồi mở  http://localhost:5173/labs/zoning/scene3d.html
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { dirname, resolve, join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number((process.argv.find((a) => a.startsWith('--port=')) || '--port=5173').split('=')[1]);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };

const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = join(ROOT, normalize(url));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end('403'); return; }
    if ((await stat(file).catch(() => null))?.isDirectory()) file = join(file, 'index.html');
    const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
    const headers = { 'Content-Type': type, 'Cache-Control': 'no-store' };
    if (type === 'video/mp4') {
      const { size } = await stat(file);
      headers['Accept-Ranges'] = 'bytes';
      const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (range) {
        const [, first, last] = range;
        const start = first ? Number(first) : Math.max(0, size - Number(last));
        const end = first && last ? Math.min(Number(last), size - 1) : size - 1;
        if (start > end) {
          res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` }).end();
          return;
        }
        headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
        headers['Content-Length'] = end - start + 1;
        res.writeHead(206, headers);
        if (req.method === 'HEAD') { res.end(); return; }
        const stream = createReadStream(file, { start, end });
        stream.on('error', () => res.destroy());
        res.on('close', () => stream.destroy());
        stream.pipe(res);
        return;
      }
    }
    const data = await readFile(file);
    res.writeHead(200, { ...headers, 'Content-Length': data.length }).end(data);
  } catch { res.writeHead(404).end('404'); }
});

// cổng bận → thử cổng kế tiếp (tối đa 20 lần)
let tries = 0, cur = port;
server.on('error', (e) => {
  if (e.code === 'EADDRINUSE' && tries++ < 20) { console.log(`Cổng ${cur} đang bận, thử ${cur + 1}…`); server.listen(++cur, '127.0.0.1'); }
  else { console.error(e.message); process.exit(1); }
});
server.on('listening', () => console.log(`Server: http://localhost:${cur}/   (vd. /labs/zoning/scene3d.html)   (Ctrl+C để dừng)`));
server.listen(cur, '127.0.0.1');
