// Dựng 11 clip Cinema Frame 1080×608 (100% VIDEO THẬT · 0% STILL · 0% viền đen · chủ thể sóc đỏ lớn rõ nét) + Thumbnail + SFX cho EICHHÖRNCHEN.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'eichhoernchen';
const brollDir = `images/documentary/${slug}/broll`;
const photoDir = `images/documentary/${slug}/photos`;
const rawDir = `out/wilde-typen/${slug}/raw-media`;
const sfxDir = `audio/wilde-typen/${slug}`;
const srcCommons = `source/documentary/${slug}`;
for (const d of [brollDir, photoDir, rawDir, sfxDir, srcCommons]) mkdirSync(d, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Dựng 11 clip Cinema Frame 1080×608 — 100% VIDEO THẬT, 0% STILL, chủ thể lớn rõ nét!
// s01 (Hook · 0:00–3.4s): Sóc đỏ châu Âu bám thân cây nắng sáng ôm hạt liếc cảnh giác (Pixabay #161933, lap=1565..1576)
makeCinemaVideo(`${rawDir}/px_161933_hook_4k.mp4`, `${brollDir}/s01_hook_squirrel.mp4`, {
  start: 4.0, dur: 4.4, speed: 1.0, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.02',
});

// s02 (c02 nửa 1 · Jeden Herbst vergräbt das Eichhörnchen tausende Nüsse): Sóc đỏ giữa lá thu vàng (Pixabay #213730, lap=2619..2652)
makeCinemaVideo(`${rawDir}/px_213730_autumn_4k.mp4`, `${brollDir}/s02_autumn_forage.mp4`, {
  start: 3.5, dur: 3.8, speed: 1.0, force: true,
  grade: 'crop=iw*0.84:ih*0.84:iw*0.08:ih*0.08,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s03 (c02 nửa 2 · doch Konkurrenten oder Vögel schauen heimlich zu.): Chim giẻ cùi châu Âu (Eichelhäher) rình trên cành (Pixabay #64256, crop cận chim lớn!)
makeCinemaVideo(`${rawDir}/px_64256_jay.mp4`, `${brollDir}/s03_jay_watching.mp4`, {
  start: 11.5, dur: 3.8, speed: 1.0, force: true,
  grade: 'crop=iw*0.62:ih*0.62:iw*0.18:ih*0.26,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s04 (c03 nửa 1 · Entdeckt es Zuschauer, startet die Show: Es gräbt eine Mulde): Sóc đỏ ngó lên cảnh giác rồi cúi xuống bới lá đất! (Pixabay #948, lap=3241..3773)
makeCinemaVideo(`${rawDir}/px_948_alert_2k.mp4`, `${brollDir}/s04_dig_show.mp4`, {
  start: 1.8, dur: 4.2, speed: 1.0, force: true,
  grade: 'crop=iw*0.82:ih*0.82:iw*0.08:ih*0.10,eq=contrast=1.10:saturation=1.18:brightness=0.03',
});

// s05 (c03 nửa 2 · und scharrt sie leer wieder zu.): Sóc đỏ cúi xuống vùi đất lá rồi quay người bước đi! (Pixabay #213730, start=8.2s)
makeCinemaVideo(`${rawDir}/px_213730_autumn_4k.mp4`, `${brollDir}/s05_cover_empty.mp4`, {
  start: 8.2, dur: 3.0, speed: 1.05, force: true,
  grade: 'crop=iw*0.84:ih*0.84:iw*0.06:ih*0.10,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s06 (c04 nửa 1 · Die echte Nuss bleibt sicher im Maul): Sóc đỏ ngậm nguyên quả óc chó tròn xoe trong miệng trên bãi cỏ! (Pixabay #372551, start=3.6s)
makeCinemaVideo(`${rawDir}/px_372551_park_4k.mp4`, `${brollDir}/s06_nut_in_mouth.mp4`, {
  start: 3.6, dur: 3.4, speed: 1.0, force: true,
  grade: 'crop=iw*0.78:ih*0.78:iw*0.08:ih*0.14,eq=contrast=1.10:saturation=1.18:brightness=0.02',
});

// s07 (c04 nửa 2 · versteckt wird sie erst woanders.): Sóc đỏ leo vọt lên thân cây giữa rừng lá thu! (Pixabay #53524, start=14.0s)
makeCinemaVideo(`${rawDir}/px_53524_climb.mp4`, `${brollDir}/s07_climb_away.mp4`, {
  start: 14.0, dur: 3.2, speed: 1.15, force: true,
  grade: 'crop=iw*0.78:ih*0.78:iw*0.14:ih*0.08,eq=contrast=1.12:saturation=1.18:brightness=0.03',
});

// s08 (c05 nhịp 1 · Clever geplant.): Sóc đỏ ngồi trên bãi cỏ xanh nhìn tự đắc (Pixabay #226015, crop cận chú sóc!)
makeCinemaVideo(`${rawDir}/px_226015_nut_4k.mp4`, `${brollDir}/s08_smug_grass.mp4`, {
  start: 18.0, dur: 2.2, speed: 1.0, force: true,
  grade: 'crop=iw*0.62:ih*0.62:iw*0.18:ih*0.24,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s09 (c05 nhịp 2 · Perfekt getäuscht.): Sóc đỏ trên thân cây rêu xanh rừng nắng vẫy đuôi xù (Pixabay #91336, start=12.0s)
makeCinemaVideo(`${rawDir}/px_91336_tail_4k.mp4`, `${brollDir}/s09_tail_moss.mp4`, {
  start: 12.0, dur: 2.6, speed: 1.0, force: true,
  grade: 'crop=iw*0.80:ih*0.80:iw*0.10:ih*0.12,eq=contrast=1.12:saturation=1.20:brightness=0.02',
});

// s10 (c05 nhịp 3 · Nur vergisst es einen Teil –): Mầm cây sồi non vươn lên giữa thảm lá thu rừng nắng vàng! (Pixabay #67614, start=23.5s)
makeCinemaVideo(`${rawDir}/px_67614_sapling.mp4`, `${brollDir}/s10_oak_sapling.mp4`, {
  start: 23.5, dur: 3.0, speed: 1.0, force: true,
  grade: 'eq=contrast=1.14:saturation=1.22:brightness=0.02',
});

// s11 (c05 chốt + 0.62s đuôi động · und pflanzt nebenbei neue Wälder.): Tán rừng cây lá rộng xanh rực nắng lia mượt tới frame cuối! (Pixabay #50685, start=2.0s)
makeCinemaVideo(`${rawDir}/px_50685_forest.mp4`, `${brollDir}/s11_green_forest.mp4`, {
  start: 2.0, dur: 4.6, speed: 1.0, force: true,
  grade: 'eq=contrast=1.12:saturation=1.20:brightness=0.03',
});

// 2. Trích 2 ảnh thật siêu nét cho Thumbnail 9:16 (chính: sóc đỏ bám thân cây ôm hạt; huy hiệu: sóc đỏ ngậm nguyên quả óc chó!)
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '5.5', '-i', `${rawDir}/px_161933_hook_4k.mp4`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_squirrel_main.jpg`,
]);
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '4.2', '-i', `${rawDir}/px_372551_park_4k.mp4`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_squirrel_walnut.jpg`,
]);
console.log('✔ Trích 2 ảnh Thumbnail -> images/documentary/eichhoernchen/photos/');

// 3. SFX Hook 0:00 tiếng gặm hạt giòn rụm (cắt sạch từ kho panda/raw-bamboo-crunch.wav, tăng nhẹ dải trung giòn)
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '0.0', '-t', '0.42', '-i', 'audio/wilde-typen/panda/raw-bamboo-crunch.wav',
  '-af', 'highpass=f=320,lowpass=f=7600,equalizer=f=2400:t=q:w=1.2:g=3,afade=t=in:d=0.02,afade=t=out:st=0.32:d=0.10,loudnorm=I=-15:TP=-1.5',
  '-ar', '48000', '-ac', '2', `${sfxDir}/hook-nut-crunch.wav`,
]);

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 11 EICHHÖRNCHEN CLIPS (100% VIDEO, 0% STILL) READY!');
