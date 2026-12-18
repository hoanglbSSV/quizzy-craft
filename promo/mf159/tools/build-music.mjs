// Dựng nhạc nền 30s cho MF159 từ bản atlasaudio (đã dùng ở MobiWifi, không dính Content ID):
//   promo/mobiwifi/audio/atlasaudio-digital-technology-617560.mp3 (~99,5 BPM) → promo/mf159/audio/music-edit.mp3 (120 BPM).
// Co 99,5→120 BPM (atempo 1,206) để mọi cắt cảnh (bội 0,5s) nằm trên phách.
//   • 0–DROP : đoạn sôi động nhưng LỌC TRẦM (lowpass) → căng thẳng, dồn dập cho phần "nỗi đau"; 0,45s cuối hụt dần (riser SFX lấp chỗ)
//   • DROP   : mở bộ lọc = "drop" đúng lúc SIM MF159 xuất hiện (kịch bản: "nhạc chuyển sang tiết tấu sôi động"), nối liền vị trí nguồn
//   • nguồn bắt đầu ở phách 38 của bài → mốc 13,0s rơi vào phách 64 (đầu câu nhạc 8 ô nhịp)
// Chạy: node promo/mf159/tools/build-music.mjs
import { spawnSync } from 'node:child_process';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'promo', 'mobiwifi', 'audio', 'atlasaudio-digital-technology-617560.mp3');
const OUT = join(ROOT, 'promo', 'mf159', 'audio', 'music-edit.mp3');
// DROP (giây thật, bội 0,5): 11,5 từ khi có VO thật (v05 "Đã có SIM…" bắt đầu 11,59). Nguồn luôn bắt đầu sao cho DROP rơi đúng phách 64 (đầu câu nhạc).
const BPM = 99.5, BEAT = 60 / BPM, K = 120 / BPM, TOTAL = 30, G0 = 0.72, DROP = 11.5;
const START = G0 + (64 - DROP * 2) * BEAT - 0.12;           // -0,12s: bù lệch tempo thực (như build-music-atlas.mjs của MobiWifi)
const lenA = DROP * K, lenB = (TOTAL - DROP) * K + 0.5;
const fc = [
  `[0:a]aresample=48000,atrim=start=${START.toFixed(4)}:duration=${lenA.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},lowpass=f=950:p=2,lowpass=f=1400,volume=1.6,afade=t=out:st=${(DROP - .45).toFixed(2)}:d=0.45[a]`,
  `[0:a]aresample=48000,atrim=start=${(START + lenA).toFixed(4)}:duration=${lenB.toFixed(4)},asetpts=PTS-STARTPTS,atempo=${K.toFixed(6)},afade=t=in:d=0.015[b]`,
  `[a][b]concat=n=2:v=0:a=1,atrim=0:${TOTAL},asetpts=PTS-STARTPTS[o]`,
].join(';');
const r = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', fc, '-map', '[o]', '-c:a', 'libmp3lame', '-q:a', '2', OUT], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
console.log(`✔ promo/mf159/audio/music-edit.mp3 (${TOTAL}s, 120 BPM, drop ở ${DROP}s)`);
