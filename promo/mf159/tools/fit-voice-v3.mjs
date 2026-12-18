// MF159 v3 — thoại TỐC ĐỘ GỐC (khách đã duyệt tăng thời lượng): audio/vo/vNN.mp3 (gốc, không sửa) → audio/vo-v3/vNN.wav
// Cắt lặng đầu/cuối, rút quãng ngắt > 0,30s còn 0,20s (giữ nhịp tự nhiên), KHÔNG tăng tốc. In độ dài để chép vào v3/mf159-v3.js.
// Chạy: node promo/mf159/tools/fit-voice-v3.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const src = path.join(root, 'audio/vo'), dst = path.join(root, 'audio/vo-v3');
fs.mkdirSync(dst, { recursive: true });
const dur = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout);
const edge = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03';
const squeeze = 'silenceremove=stop_periods=-1:stop_duration=0.30:stop_threshold=-42dB:stop_silence=0.20';
const out = {};
for (const n of fs.readdirSync(src).filter((n) => /^v\d\d\.mp3$/.test(n)).sort()) {
  const id = n.slice(0, 3), o = path.join(dst, id + '.wav');
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(src, n), '-af', [edge, 'areverse', edge, 'areverse', squeeze].join(','), '-ar', '48000', '-ac', '1', o]);
  if (r.status) throw Error(String(r.stderr));
  out[id] = +dur(o).toFixed(2);
}
console.log(JSON.stringify(out));
