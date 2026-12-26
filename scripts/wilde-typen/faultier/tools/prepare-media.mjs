// Dựng 10 clip 100% QUAY THẬT (0% AI) cho Wilde Typen · Das Faultier (9 VIDEO THẬT + duy nhất 1 ảnh thật CC BY lười bơi _still.mp4 ở giữa = 10%)
// - Giữ nguyên SFX nhai lá 0:00, SFX nước 0:07.3, cảnh cá heo s05 và cảnh Jaguar s07
// - Tách hẳn shot s01 (lông rêu dọc 9:16) vs s02 (4K cận cảnh lười nhai lá xanh)
// - s04 ảnh thật lười bơi crop sang phải loại bỏ hoàn toàn dây thừng xanh bên trái
// - 5s cuối (s08, s09, s10) 100% VIDEO chuyển động thật ngoài tự nhiên / quay thật 4K, loại bỏ 100% clip AI #327056 & #385912
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { makeCinemaPhotoMotion, makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'faultier';
const brollDir = `images/documentary/${slug}/broll`;
const photoDir = `images/documentary/${slug}/photos`;
const rawDir = `out/wilde-typen/${slug}/raw-media`;
const sfxDir = `audio/wilde-typen/${slug}`;
const srcCommons = `source/documentary/${slug}`;
for (const d of [brollDir, photoDir, rawDir, sfxDir, srcCommons]) mkdirSync(d, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const UA = 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen)';

function makePortraitVideo(src, dst, { start = 0, dur = 4.0, grade = 'eq=contrast=1.10:saturation=1.18:brightness=0.02' } = {}) {
  const vf = `fps=30,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,${grade},unsharp=5:5:0.35:5:5:0.0`;
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', String(start), '-t', String(dur), '-i', src,
    '-an', '-vf', vf,
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-metadata', 'comment=wt-cinema-video', dst,
  ], { stdio: 'inherit' });
  console.log(`✔ FULL 9:16 PORTRAIT VIDEO (start=${start}s) -> ${dst}`);
}

// 1. Tải ảnh thật CC BY 2.0 (northways / Openverse) lười ba ngón đang bơi sủi bọt trên sông & crop sạch dây thừng bên trái
const swimPhoto = `${photoDir}/sloth_swim_northways.jpg`;
const swimPhotoCropped = `${photoDir}/sloth_swim_northways_crop.jpg`;
if (!existsSync(swimPhoto)) {
  execFileSync('curl.exe', [
    '-fL', '--silent', '--show-error', '-A', UA, '-o', swimPhoto,
    'https://live.staticflickr.com/7404/10786822236_de668efb54_b.jpg',
  ], { stdio: 'inherit' });
}
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-i', swimPhoto,
  '-vf', 'crop=iw*0.72:ih*0.72:iw*0.26:ih*0.24',
  '-q:v', '2', swimPhotoCropped,
], { stdio: 'inherit' });
console.log(`✔ Crop sạch dây thừng bên trái -> ${swimPhotoCropped}`);

// 2. Dựng 10 clip (9 VIDEO QUAY THẬT + 1 _still.mp4 ở giữa #3a = 10%, 0% AI)
// s01 (Hook #1 · 0:00–3.34s): Lười ba ngón quay dọc gốc 1080×1922 60fps — bộ lông phủ tảo xanh rêu cực rõ!
makePortraitVideo('assets/human_cleared/sloth 2.mp4', `${brollDir}/s01_algen_hook.mp4`, {
  start: 1.5, dur: 4.2, grade: 'eq=contrast=1.10:saturation=1.22:brightness=0.03',
});

// s02 (#2a · 0:03.34–5.34s · bis zu 30 Tage): Cắt hẳn sang clip 4K quay thật KHÁC HOÀN TOÀN — cận cảnh lười treo cành chậm rãi nhai lá xanh! (Wikimedia Commons CC BY-SA 4.0)
makeCinemaVideo(`${rawDir}/wmc_125057189.webm`, `${brollDir}/s02_leaf_chew.mp4`, {
  start: 5.0, dur: 3.4, speed: 1.0, force: true,
  grade: 'crop=iw*0.54:ih*0.54:iw*0.39:ih*0.35,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s03 (#2b · um ein einziges Blatt zu verdauen.): Lười Costa Rica ngoài tự nhiên treo cành lá xanh rực nắng (Pixabay #245673, isAi=false, type=film)
makeCinemaVideo(`${rawDir}/px_245673_sloth.mp4`, `${brollDir}/s03_canopy_slow.mp4`, {
  start: 0.5, dur: 3.5, speed: 1.0, force: true,
  grade: 'crop=iw*0.80:ih*0.80:iw*0.04:ih*0.08,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s04 (#3a · 40 Minuten die Luft an): Ảnh thật CC BY 2.0 lười ba ngón bơi trên sông đã crop sạch dây thừng nhựa xanh (duy nhất 1 _still.mp4 = 10%)
makeCinemaPhotoMotion(swimPhotoCropped, `${brollDir}/s04_sloth_swim_still.mp4`, {
  dur: 3.8, zStart: 1.01, zEnd: 1.11, panX: -8, panY: 8, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.02',
});

// s05 (#3b · länger als Delfine.): GIỮ NGUYÊN đàn cá heo bơi dưới nước xanh trong
makeCinemaVideo('images/documentary/delfin/broll/underwater.mp4', `${brollDir}/s05_dolphin_uw.mp4`, {
  start: 6.3, dur: 3.0, speed: 1.0, force: true,
  grade: 'eq=contrast=1.14:saturation=1.22:brightness=0.03',
});

// s06 (#4a · klettert es runter aufs stille Örtchen): Lười ngoài tự nhiên tụt dần xuống tán cây thấp (assets/human_cleared/sloth 1.mp4, start=6.0s — góc rộng tụt xuống)
makeCinemaVideo('assets/human_cleared/sloth 1.mp4', `${brollDir}/s06_sloth_down.mp4`, {
  start: 6.0, dur: 3.8, speed: 1.0, force: true,
  grade: 'crop=iw*0.88:ih*0.88:iw*0.06:ih*0.08,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s07 (#4b · genau dort lauern Raubtiere.): GIỮ NGUYÊN báo đốm Jaguar nằm rình trong cỏ xanh (Pixabay #111240)
makeCinemaVideo(`${rawDir}/px_111240_jaguar.mp4`, `${brollDir}/s07_jaguar_lurk.mp4`, {
  start: 6.0, dur: 3.6, speed: 1.0, force: true,
  grade: 'crop=iw*0.76:ih*0.76:iw*0.10:ih*0.08,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s08 (#5a · Null Tempo. — 5s cuối 100% VIDEO QUAY THẬT!): Lười hai ngón ngoài tự nhiên bám cành nắng vàng chuyển động tay thật (Commons Choloepus CC BY 2.0, start=13.5s)
makeCinemaVideo(`${rawDir}/wmc_choloepus_1080p.webm`, `${brollDir}/s08_claws_branch.mp4`, {
  start: 13.5, dur: 2.2, speed: 1.0, force: true,
  grade: 'crop=iw*0.74:ih*0.74:iw*0.13:ih*0.12,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s09 (#5b · Null Hektik. — 100% VIDEO 4K QUAY THẬT!): Lười treo ngược đu cành lướt nhẹ qua tán lá xanh (Wikimedia Commons 4K CC BY-SA 4.0, chuyển động thân rõ rệt)
makeCinemaVideo(`${rawDir}/wmc_147716919.webm`, `${brollDir}/s09_sloth_hang.mp4`, {
  start: 2.8, dur: 2.8, speed: 1.0, force: true,
  grade: 'crop=iw*0.68:ih*0.68:iw*0.28:ih*0.24,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s10 (#5c · Trotzdem überlebt es seit Millionen Jahren völlig entspannt. + 0.62s đuôi động — 100% VIDEO TỰ NHIÊN QUAY THẬT!):
// Cận mặt lười ba ngón ngoài rừng mưa quay đầu mỉm cười & chớp mắt tự nhiên tới hết giây 23.56 (assets/human_cleared/sloth 1.mp4, start=0.5s)
makeCinemaVideo('assets/human_cleared/sloth 1.mp4', `${brollDir}/s10_sloth_real_end.mp4`, {
  start: 0.5, dur: 4.8, speed: 1.0, force: true,
  grade: 'crop=iw*0.62:ih*0.62:iw*0.16:ih*0.12,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// 3. Trích ảnh thật 100% (0% AI) cận mặt lười ngoài tự nhiên mỉm cười nhìn thẳng camera từ sloth 1.mp4 (t=4.2s) cho Thumbnail 9:16
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '4.2', '-i', 'assets/human_cleared/sloth 1.mp4',
  '-frames:v', '1', '-vf', 'crop=iw*0.64:ih*0.64:iw*0.16:ih*0.10', '-q:v', '2',
  `${photoDir}/thumb_sloth_real.jpg`,
]);
console.log('✔ Trích ảnh thật 100% (0% AI) Thumbnail -> images/documentary/faultier/photos/thumb_sloth_real.jpg');

// 4. Giữ nguyên SFX Hook 0:00 tiếng nhai lá giòn thật & tiếng nước khua nhẹ khi lười bơi (không ghi đè nếu đã có)
if (!existsSync(`${sfxDir}/hook-crunch.wav`)) {
  execFileSync(ffmpeg, [
    '-y', '-v', 'error', '-ss', '0.0', '-t', '0.44', '-i', 'audio/wilde-typen/panda/raw-bamboo-crunch.wav',
    '-af', 'highpass=f=220,lowpass=f=7200,afade=t=in:d=0.02,afade=t=out:st=0.34:d=0.10,loudnorm=I=-15:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/hook-crunch.wav`,
  ]);
}
if (!existsSync(`${sfxDir}/water-swim.wav`)) {
  execFileSync(ffmpeg, [
    '-y', '-v', 'error', '-ss', '0.0', '-t', '0.68', '-i', 'audio/wilde-typen/biber/stream-reflex.wav',
    '-af', 'highpass=f=240,lowpass=f=7000,afade=t=in:d=0.04,afade=t=out:st=0.52:d=0.16,loudnorm=I=-17:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/water-swim.wav`,
  ]);
}

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 10 FAULTIER CLIPS (100% REAL · 0% AI · 9 VIDEO + 1 STILL-MOTION = 10%) READY!');
