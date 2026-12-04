// Tạo bản thoại "fit" từ file gốc: cắt lặng đầu/cuối, rút ngắn quãng ngắt dài, (tuỳ chọn) tăng tốc nhẹ.
// node promo/mobiwifi/tools/fit-voice.mjs   →  audio/vo2-raw/vNN.mp3 (gốc, không sửa)  ⇒  audio/vo2-fit/vNN.mp3 (dùng trong video)
// Chỉnh TEMPO bên dưới nếu một câu vẫn dài hơn khe; nên giữ ≤ 1.10 để giọng không bị gấp.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const src = path.join(root, 'audio/vo2-raw'), dst = path.join(root, 'audio/vo2-fit');
fs.mkdirSync(dst, { recursive: true });
const TEMPO = { v02: 1.08 };          // mặc định 1.0
const SQUEEZE = new Set(['v02']);      // chỉ rút quãng ngắt ở các file này (v01 giữ nguyên: nhịp ba cụm khớp ba chữ hook)
const PAUSE = 0.10;                    // quãng ngắt giữa cụm sau khi rút (s); chỉ rút những quãng > 0.16s
const dur = (f) => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout);
const edge = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.04';
const report = {};
for (const f of fs.readdirSync(src).filter((n) => /^v\d\d\.mp3$/.test(n)).sort()) {
  const id = f.slice(0, 3), tempo = TEMPO[id] || 1;
  const af = [edge, 'areverse', edge.replace('0.04', '0.10'), 'areverse',
    SQUEEZE.has(id) ? `silenceremove=stop_periods=-1:stop_duration=0.16:stop_threshold=-42dB:stop_silence=${PAUSE}` : null,
    tempo !== 1 ? `atempo=${tempo}` : null].filter(Boolean).join(',');
  const out = path.join(dst, f);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', path.join(src, f), '-af', af, '-ar', '44100', '-ac', '1', '-b:a', '128k', out]);
  if (r.status) throw Error(String(r.stderr));
  report[id] = { raw: +dur(path.join(src, f)).toFixed(3), fit: +dur(out).toFixed(3), tempo };
}
console.log(JSON.stringify(report, null, 1));
