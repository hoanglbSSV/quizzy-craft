import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs';
import { dirname, resolve, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
export const APP_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function loadManifest(slug = 'violent-storm') {
  const p = join(APP_DIR, 'data', slug, 'manifest.json');
  if (!existsSync(p)) throw new Error(`Không tìm thấy manifest: ${p}`);
  return JSON.parse(readFileSync(p, 'utf8'));
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
};

export function serve(port = 0) {
  return new Promise((res, rej) => {
    const server = http.createServer((req, resp) => {
      try {
        const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        let rel = urlPath.replace(/^\/+/, '');
        if (!rel) rel = 'labs/mv-abstract/index.html';
        const full = resolve(ROOT, rel);
        if (!full.startsWith(ROOT) || !existsSync(full) || statSync(full).isDirectory()) {
          resp.writeHead(404);
          resp.end('Not found');
          return;
        }
        const st = statSync(full);
        const ct = MIME[extname(full).toLowerCase()] || 'application/octet-stream';
        const range = req.headers.range;
        if (range) {
          const m = range.match(/bytes=(\d*)-(\d*)/);
          const start = m && m[1] ? parseInt(m[1], 10) : 0;
          const end = m && m[2] ? Math.min(parseInt(m[2], 10), st.size - 1) : st.size - 1;
          resp.writeHead(206, {
            'Content-Type': ct,
            'Accept-Ranges': 'bytes',
            'Content-Range': `bytes ${start}-${end}/${st.size}`,
            'Content-Length': end - start + 1,
            'Cache-Control': 'no-store',
          });
          createReadStream(full, { start, end }).pipe(resp);
        } else {
          resp.writeHead(200, {
            'Content-Type': ct,
            'Accept-Ranges': 'bytes',
            'Content-Length': st.size,
            'Cache-Control': 'no-store',
          });
          createReadStream(full).pipe(resp);
        }
      } catch (err) {
        resp.writeHead(500);
        resp.end(String(err));
      }
    });
    server.on('error', rej);
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      res({ server, port: addr.port });
    });
  });
}
