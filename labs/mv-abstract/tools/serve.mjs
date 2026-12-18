// Chạy preview tương tác + chỉnh timing lời cho Abstract MV.
// Dùng: node labs/mv-abstract/tools/serve.mjs [--slug=violent-storm] [--port=4177]
import { serve } from './common.mjs';

const opt = {};
for (const a of process.argv.slice(2)) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}
const slug = String(opt.slug || 'violent-storm');
const port = Number(opt.port || 4177);

const { port: actualPort } = await serve(port);
console.log(`▶ Preview Abstract MV (${slug}):`);
console.log(`  http://127.0.0.1:${actualPort}/labs/mv-abstract/index.html?slug=${encodeURIComponent(slug)}`);
console.log('  Phím tắt: Space phát/dừng · ←/→ tua 2s · ↑/↓ chọn cue · S/E đặt mốc · V duyệt · D tải lyrics.json');
