// Server tĩnh tối giản cho thư mục dự án (không cần thư viện) — để mở các trang cần đọc ảnh/điểm ảnh, vd labs/zoning/scene3d.html.
// Dùng: node tools/serve.mjs [--port=5173]   rồi mở  http://localhost:5173/labs/zoning/scene3d.html
import { createServer } from 'node:http';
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
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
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
