// Dựng 10 clip Cinema Frame 1080×608 (100% VIDEO 4K THẬT · 0% STILL · 0% viền đen · chủ thể Erdmännchen lớn rõ nét) + Thumbnail + SFX thật cho ERDMÄNNCHEN.
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'erdmaennchen';
const brollDir = `images/documentary/${slug}/broll`;
const photoDir = `images/documentary/${slug}/photos`;
const rawDir = `out/wilde-typen/${slug}/raw-media`;
const sfxDir = `audio/wilde-typen/${slug}`;
const srcCommons = `source/documentary/${slug}`;
for (const d of [brollDir, photoDir, rawDir, sfxDir, srcCommons]) mkdirSync(d, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// 1. Dựng 10 clip Cinema Frame 1080×608 — 100% VIDEO 4K THẬT (3840×2160), 0% STILL, chủ thể lớn sáng rõ dưới nắng sa mạc!
// s01 (Hook · #1 WACHSAM · 0:00–c02): Hang đất đỏ Kalahari nắng vàng trời xanh, 3 chồn đất đứng thẳng gác ca quay đầu cảnh giác (Pixabay #286919, 4K 60fps!)
makeCinemaVideo(`${rawDir}/px_286919.mp4`, `${brollDir}/s01_hook_trupp.mp4`, {
  start: 10.5, dur: 4.4, speed: 1.0, force: true,
  grade: 'crop=iw*0.86:ih*0.86:iw*0.07:ih*0.08,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s02 (#2a SPÄHER · Immer steht ein Erdmännchen Schmiere –): Một con đứng gác một mình trên mỏm đá cao ngước nhìn trời (Pixabay #124207, 4K, crop cận chủ thể!)
makeCinemaVideo(`${rawDir}/px_124207.mp4`, `${brollDir}/s02_spaeher_wache.mp4`, {
  start: 2.2, dur: 3.6, speed: 1.0, force: true,
  grade: 'crop=iw*0.74:ih*0.74:iw*0.10:ih*0.14,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s03 (#2b SPÄHER · mit eigenen Warnrufen für Adler oder Schlangen.): Cận mặt lính gác quay phắt đầu trái-phải-lên trời báo động (Pixabay #158531, 4K)
makeCinemaVideo(`${rawDir}/px_158531.mp4`, `${brollDir}/s03_warnruf.mp4`, {
  start: 17.5, dur: 3.8, speed: 1.05, force: true,
  grade: 'crop=iw*0.76:ih*0.76:iw*0.14:ih*0.14,eq=contrast=1.12:saturation=1.16:brightness=0.02',
});

// s04 (#3a TRAINING · Es übersteht starkes Skorpiongift –): Cận cảnh chồn đất dùng móng dài cào sâu bãi cát nắng săn mồi dưới cát! (Pixabay #111292, 4K, lap=1218)
makeCinemaVideo(`${rawDir}/px_111292.mp4`, `${brollDir}/s04_sand_hunt.mp4`, {
  start: 1.5, dur: 3.8, speed: 1.05, force: true,
  grade: 'crop=iw*0.88:ih*0.88:iw*0.06:ih*0.06,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s05 (#3b TRAINING · und serviert dem Nachwuchs erst entschärfte, dann voll bewaffnete Beute.): Gia đình chồn đất cùng con nhỏ kiếm mồi ngay trước miệng hang cát nắng (Pixabay #348262, 4K)
makeCinemaVideo(`${rawDir}/px_348262.mp4`, `${brollDir}/s05_nachwuchs_burrow.mp4`, {
  start: 5.5, dur: 5.4, speed: 1.0, force: true,
  grade: 'crop=iw*0.76:ih*0.76:iw*0.10:ih*0.14,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s06 (#4a HIERARCHIE · In der Gruppe regiert ein strenges Alpha-Paar –): Cặp Alpha trưởng thành đứng uy nghiêm song hành quan sát (Pixabay #109971, 4K, lap=812)
makeCinemaVideo(`${rawDir}/px_109971.mp4`, `${brollDir}/s06_alpha_paar.mp4`, {
  start: 12.0, dur: 3.6, speed: 1.0, force: true,
  grade: 'crop=iw*0.86:ih*0.86:iw*0.07:ih*0.08,eq=contrast=1.10:saturation=1.16:brightness=0.02',
});

// s07 (#4b HIERARCHIE · wer sich widersetzt, fliegt sofort raus.): Xô đẩy, vật lộn, tranh giành cực gắt trên bãi cát nắng! (Pixabay #133592, 4K, diff=36.7)
makeCinemaVideo(`${rawDir}/px_133592.mp4`, `${brollDir}/s07_clan_fight.mp4`, {
  start: 2.5, dur: 3.4, speed: 1.08, force: true,
  grade: 'crop=iw*0.82:ih*0.82:iw*0.10:ih*0.10,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s08 (#5a PLATZ EINS · Knopfaugen. — 5s cuối 100% VIDEO): Cận mặt chồn đất đôi mắt nút áo đen tròn xoe dễ thương (Pixabay #174533, 4K)
makeCinemaVideo(`${rawDir}/px_174533.mp4`, `${brollDir}/s08_knopfaugen.mp4`, {
  start: 1.2, dur: 2.4, speed: 1.0, force: true,
  grade: 'crop=iw*0.76:ih*0.76:iw*0.10:ih*0.14,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// s09 (#5b PLATZ EINS · Sonnenbad. — 100% VIDEO): Cả bầy ôm nhau phơi nắng buổi sáng êm đềm thư thái (Pixabay #42381, 4K)
makeCinemaVideo(`${rawDir}/px_42381.mp4`, `${brollDir}/s09_sonnenbad.mp4`, {
  start: 1.5, dur: 2.6, speed: 1.0, force: true,
  grade: 'crop=iw*0.84:ih*0.84:iw*0.08:ih*0.10,eq=contrast=1.10:saturation=1.18:brightness=0.02',
});

// s10 (#5c PLATZ EINS · Und trotzdem Spitzenreiter bei eiskalten Machtkämpfen im eigenen Clan. + 0.62s đuôi động — 100% VIDEO 4K):
// Lính gác đứng thẳng nhìn trừng thẳng ống kính rồi quay phắt đầu đầy nghiêm nghị tới frame cuối! (Pixabay #211497, 4K)
makeCinemaVideo(`${rawDir}/px_211497.mp4`, `${brollDir}/s10_wuesten_mafia.mp4`, {
  start: 9.2, dur: 6.2, speed: 1.0, force: true,
  grade: 'crop=iw*0.72:ih*0.72:iw*0.14:ih*0.18,eq=contrast=1.12:saturation=1.18:brightness=0.02',
});

// 2. Trích 2 ảnh thật 4K siêu nét cho Thumbnail 9:16 (chính: chồn đất đứng gác dưới nắng đỏ Kalahari + trời xanh #286919; huy hiệu: cận mặt mắt tròn xoe #174533)
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '12.2', '-i', `${rawDir}/px_286919.mp4`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_meerkat_main.jpg`,
]);
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '2.4', '-i', `${rawDir}/px_174533.mp4`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_meerkat_badge.jpg`,
]);
console.log('✔ Trích 2 ảnh Thumbnail 4K -> images/documentary/erdmaennchen/photos/');

// 3. SFX tiếng báo động thật của chồn đất (Wikimedia Commons File:Erdmaennchen.ogg, tác giả Jugrü, CC BY-SA 3.0)
// Hook 0:00.0–0:00.42: 1 tiếng sủa cảnh báo sắc nét (t=21.04–21.48s), lọc dải trung rõ trên loa mobile!
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '21.04', '-t', '0.42', '-i', `${rawDir}/wmc_erdmaennchen_call.ogg`,
  '-af', 'highpass=f=420,lowpass=f=6800,equalizer=f=1800:t=q:w=1.2:g=3,afade=t=in:d=0.015,afade=t=out:st=0.33:d=0.09,loudnorm=I=-15:TP=-1.5',
  '-ar', '48000', '-ac', '2', `${sfxDir}/hook-meerkat.wav`,
]);

// Cảnh #2b Warnrufe: 2 tiếng sủa cảnh báo liên tiếp (t=6.30–7.18s) mềm dịu lót dưới thoại!
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '6.30', '-t', '0.86', '-i', `${rawDir}/wmc_erdmaennchen_call.ogg`,
  '-af', 'highpass=f=420,lowpass=f=6800,afade=t=in:d=0.02,afade=t=out:st=0.72:d=0.14,loudnorm=I=-18:TP=-2.0',
  '-ar', '48000', '-ac', '2', `${sfxDir}/warnruf-meerkat.wav`,
]);

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 10 ERDMÄNNCHEN CLIPS (100% 4K VIDEO, 0% STILL) READY!');
