// Dựng nhạc nền 30s từ audio/atlasaudio-digital-technology-617560.mp3 (156s, ~99,5 BPM) -> audio/music-edit.mp3 (120 BPM).
// Phân tích (node out/_an.mjs): beat 0,603s, xung 8 phách đầu ~0,72s; năng lượng/mật độ nhịp tăng ở ~20,0s (đổi đoạn).
// Co nhạc 99,5→120 BPM (atempo 1,206) để mọi cắt cảnh (bội của 0,5s) nằm trên phách.
//   • 0–3s  (6 phách): đoạn mở đầu nhẹ của bài (src 0,72→) — hook
//   • 3s    : nhảy sang đoạn sôi động (src 20,02s = phách 32) lúc reveal
//   • 3–30s : giữ nguyên đoạn sôi động
import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'promo', 'mobiwifi', 'audio', 'atlasaudio-digital-technology-617560.mp3'), OUT = join(ROOT, 'promo', 'mobiwifi', 'audio', 'music-edit.mp3');
const BPM = 99.5, BEAT = 60 / BPM, K = 120 / BPM, TOTAL = 30, G0 = 0.72;
const HOOK_START = G0, HOOK_BEATS = 6, JUMP_SRC = G0 + 32 * BEAT - 0.12; // -0,12s: bù lệch tempo thực (~99,4) để kick đoạn 2 rơi đúng lưới 0,5s
const hookLen = HOOK_BEATS * BEAT, restLen = (TOTAL - 3.0) * K + 0.5;
const fc = [
  `[0:a]aresample=48000,atrim=start=${HOOK_START.toFixed(4)}:duration=${hookLen.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},afade=t=out:st=2.965:d=0.035[a]`,
  `[0:a]aresample=48000,atrim=start=${JUMP_SRC.toFixed(4)}:duration=${restLen.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},afade=t=in:d=0.02[b]`,
  `[a][b]concat=n=2:v=0:a=1,atrim=0:${TOTAL},asetpts=PTS-STARTPTS[o]`,
].join(';');
const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', fc, '-map', '[o]', '-c:a', 'libmp3lame', '-q:a', '2', OUT], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`✔ promo/mobiwifi/audio/music-edit.mp3 (${TOTAL}s, 120 BPM, nguồn atlasaudio)`);
