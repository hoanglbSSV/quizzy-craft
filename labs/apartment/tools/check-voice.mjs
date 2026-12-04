// Đo file voice trong audio/apartment/<id>/ (vo-01.mp3|wav|m4a … theo thứ tự cảnh) và so với khe của cảnh.
// Dùng: node labs/apartment/tools/check-voice.mjs labs/apartment/videos/<slug>.js [--delay=0.7]
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const file = process.argv.slice(2).find((a) => !a.startsWith('--'));
const delay = Number((process.argv.find((a) => a.startsWith('--delay=')) || '--delay=0.7').split('=')[1]);
if (!file || !existsSync(resolve(ROOT, file))) { console.error('Dùng: node labs/apartment/tools/check-voice.mjs labs/apartment/videos/<slug>.js'); process.exit(2); }
const sb = { window: {} }; sb.globalThis = sb.window; vm.runInNewContext(readFileSync(resolve(ROOT, file), 'utf8'), sb);
const D = sb.window.QUIZ_DATA, dir = join(ROOT, 'audio', 'apartment', D.id);
if (!existsSync(dir)) { console.error(`Chưa có thư mục audio/apartment/${D.id}/`); process.exit(1); }
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const files = readdirSync(dir).filter((f) => /^vo-\d+\.(mp3|wav|m4a)$/i.test(f)).sort();
if (!files.length) { console.log(`Chưa có file vo-NN trong audio/apartment/${D.id}/`); process.exit(1); }
let bad = 0;
for (const f of files) {
  const n = Number(f.match(/\d+/)[0]), sc = D.scenes[n - 1];
  if (!sc) { console.log(`✖ ${f}: không có cảnh số ${n}`); bad++; continue; }
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(dir, f)]);
  const dur = Number(String(r.stdout).trim());
  if (!dur) { console.log(`✖ ${f}: không đọc được độ dài (file hỏng hoặc thiếu ffprobe)`); bad++; continue; }
  const slot = sc.end - sc.start - delay - 0.2, over = dur - slot;
  console.log(`${over > 0 ? '✖' : '✔'} ${f} → ${sc.id}: ${dur.toFixed(2)}s / khe ${slot.toFixed(2)}s${over > 0 ? `  (tràn ${over.toFixed(2)}s: đọc nhanh hơn hoặc rút lời)` : ''}`);
  if (over > 0) bad++;
}
const missing = D.scenes.map((_, i) => `vo-${String(i + 1).padStart(2, '0')}`).filter((k) => !files.some((f) => f.startsWith(k + '.')));
if (missing.length) console.log(`· Còn thiếu: ${missing.join(', ')}`);
process.exit(bad ? 1 : 0);
