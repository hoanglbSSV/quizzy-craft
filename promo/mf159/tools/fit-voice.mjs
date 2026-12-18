// Thoại MF159: audio/vo/vNN.mp3 (gốc người dùng thu, KHÔNG sửa) ⇒ audio/vo-fit/vNN.mp3 (dùng trong video).
// Cắt lặng đầu/cuối, rút mọi quãng ngắt > 0,12s còn 0,06s, rồi tăng tốc ĐỀU một hệ số chung (atempo, giữ cao độ)
// sao cho 9 câu xếp nối nhau vừa khung 30s (người dùng chọn "giữ 30s, tăng tốc mạnh" – lời gốc ~38,6s).
// In ra: hệ số tempo, độ dài từng file, mốc start gợi ý → chép vào mf159-launch.js (voice[].start) nếu đổi file.
// Chạy: node promo/mf159/tools/fit-voice.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const src = path.join(root, 'audio/vo'), tmp = path.join(root, 'audio/vo-fit/_sq'), dst = path.join(root, 'audio/vo-fit');
fs.mkdirSync(tmp, { recursive: true });
const T0 = 0.05, END = 29.82;                       // câu đầu bắt đầu / câu cuối phải xong
const GAP = { v02: .07, v03: .07, v04: .07, v05: .12, v06: .07, v07: .07, v08: .07, v09: .07 };   // nghỉ trước mỗi câu
const dur = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout);
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]); if (r.status) throw Error(String(r.stderr)); };
const edge = 'silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.02';
const squeeze = 'silenceremove=stop_periods=-1:stop_duration=0.12:stop_threshold=-40dB:stop_silence=0.06';
const ids = fs.readdirSync(src).filter((n) => /^v\d\d\.mp3$/.test(n)).sort().map((n) => n.slice(0, 3));
const sq = {};
for (const id of ids) {
  const o = path.join(tmp, id + '.wav');
  ff(['-i', path.join(src, id + '.mp3'), '-af', [edge, 'areverse', edge, 'areverse', squeeze].join(','), '-ar', '44100', '-ac', '1', o]);
  sq[id] = dur(o);
}
const gaps = ids.slice(1).reduce((s, id) => s + (GAP[id] ?? .07), 0);
const sum = ids.reduce((s, id) => s + sq[id], 0);
let tempo = Math.max(1, sum / (END - T0 - gaps)), out, t;
for (let pass = 0; pass < 4; pass++) {                // mp3 thêm đệm ~0,04s/file → lặp tới khi câu cuối xong trước END
  out = {}; t = T0;
  for (const id of ids) {
    const o = path.join(dst, id + '.mp3');
    ff(['-i', path.join(tmp, id + '.wav'), '-af', `atempo=${tempo.toFixed(4)}`, '-ar', '44100', '-ac', '1', '-b:a', '160k', o]);
    if (id !== ids[0]) t += GAP[id] ?? .07;
    const d = dur(o);
    out[id] = { raw: +dur(path.join(src, id + '.mp3')).toFixed(3), squeezed: +sq[id].toFixed(3), fit: +d.toFixed(3), start: +t.toFixed(2), end: +(t + d).toFixed(2) };
    t += d;
  }
  if (t <= END) break;
  tempo *= (t - T0 - gaps) / (END - T0 - gaps);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`tempo ×${tempo.toFixed(3)} (lời sau khi rút nghỉ ${sum.toFixed(2)}s → ${(sum / tempo).toFixed(2)}s)`);
console.table(out);
