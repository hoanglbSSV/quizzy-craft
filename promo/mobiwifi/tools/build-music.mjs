// Dựng nhạc nền MobiWifi 5G V2 (30s) từ audio/music.mp3 (133s, 110 BPM) -> audio/music-edit.mp3 (120 BPM).
// Phân tích (python promo/mobiwifi/tools/analyze-music.py): beat 0,5455s; 3s đầu gần như im lặng + riser; KICK vào ở 4,369s (beat 8);
// mid mạnh lên ở 13,10s; hi-hat vào ở 21,82s (beat 40) và giữ nguyên tới hết đoạn dài.
// Brief V2: mọi mốc cảnh (3,7,10,13,16,20,26,30s) là bội của 0,5s => co nhạc 110→120 BPM (atempo 1,0909) để MỌI cắt cảnh nằm trên phách.
//   • 0–3s  (6 phách)  : đoạn kick đầu tiên của bài (src 4,369→) — hook nhịp nhanh, bắt đầu bằng kick
//   • 3s    : nhảy sang phần hi-hat (src beat 40 = 21,82s) = "nhạc chuyển sang tiết tấu sôi động" lúc reveal
//   • 3–30s : giữ nguyên phần hi-hat (src 21,82 → 51,3s)
// Đổi mốc thì sửa HOOK_BEATS/JUMP_SRC rồi chạy lại: node promo/mobiwifi/tools/build-music.mjs
import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'promo', 'mobiwifi', 'audio', 'music.mp3'), OUT = join(ROOT, 'promo', 'mobiwifi', 'audio', 'music-edit.mp3');
const BEAT = 60 / 110, OFF = 0.005, K = 120 / 110, TOTAL = 30;
const HOOK_START = OFF + 8 * BEAT, HOOK_BEATS = 6, JUMP_SRC = OFF + 40 * BEAT;
const hookLen = HOOK_BEATS * BEAT, restLen = (TOTAL - 3.0) * K + 0.5;
const fc = [
  `[0:a]aresample=48000,atrim=start=${HOOK_START.toFixed(4)}:duration=${hookLen.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},afade=t=out:st=2.965:d=0.035[a]`,
  `[0:a]aresample=48000,atrim=start=${JUMP_SRC.toFixed(4)}:duration=${restLen.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},afade=t=in:d=0.02[b]`,
  `[a][b]concat=n=2:v=0:a=1,atrim=0:${TOTAL},asetpts=PTS-STARTPTS[o]`,
].join(';');
const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', fc, '-map', '[o]', '-c:a', 'libmp3lame', '-q:a', '2', OUT], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`✔ promo/mobiwifi/audio/music-edit.mp3 (${TOTAL}s, 120 BPM; 0–3s kick intro, nhảy hi-hat ở 3,0s)`);
