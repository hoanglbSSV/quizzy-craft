// Chuẩn bị toàn bộ 6 clip Cinema Frame 9:16 (100% VIDEO THẬT, 0% ảnh tĩnh) + SFX tiếng đại bàng vàng thật + khung 4K Thumbnail cho PINGUIN.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'pinguin';
const brollDir = `images/documentary/${slug}/broll`;
const photoDir = `images/documentary/${slug}/photos`;
const rawDir = `out/wilde-typen/${slug}/raw-media`;
const sfxDir = `audio/wilde-typen/${slug}`;
const srcCommons = `source/documentary/${slug}`;
for (const d of [brollDir, photoDir, rawDir, sfxDir, srcCommons]) mkdirSync(d, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const UA = 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen)';

async function fetchCommonsFile(title, dest) {
  if (existsSync(dest)) return;
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url`;
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  const j = await r.json();
  const ii = Object.values(j.query?.pages || {})[0]?.imageinfo?.[0];
  if (!ii?.url) throw new Error(`Commons missing: ${title}`);
  execFileSync('curl.exe', ['-fL', '--silent', '--show-error', '-A', UA, '-o', dest, ii.url], { stdio: 'inherit' });
  console.log(`✔ Commons -> ${dest}`);
}

// 1. Dựng 6 clip Cinema Frame 9:16 — 100% VIDEO THẬT (0% ảnh tĩnh, 0% out-focus)
// s01 (Hook · 0:00–3.1s): Đại bàng nâu sải cánh rộng bay trên bầu trời xanh (Pixabay #244378, start=12.0s, crop nhẹ vào chim cho hùng vĩ + sắc nét)
makeCinemaVideo(`${rawDir}/px_244378_eagle_fly.mp4`, `${brollDir}/s01_steinadler.mp4`, {
  start: 11.8, dur: 4.5, speed: 1.0, force: true,
  grade: 'crop=iw*0.72:ih*0.72:iw*0.14:ih*0.16,eq=contrast=1.14:saturation=1.22:brightness=0.01',
});

// s02 (Build-up · Wanderfalke): Clip 4K UHD từ assets/human_cleared/6892856-uhd_3840_2160_30fps.mp4
// Crop sâu hơn từ gốc 4K 3840×2160 (0.56x vẫn còn 2150×1210 > 1080p!) vào đúng quỹ đạo chim bay qua trời xanh & sườn đồi cho chủ thể lớn và rõ tốc độ hơn!
makeCinemaVideo('assets/human_cleared/6892856-uhd_3840_2160_30fps.mp4', `${brollDir}/s02_wanderfalke.mp4`, {
  start: 10.65, dur: 4.5, speed: 1.05, force: true,
  grade: 'crop=iw*0.56:ih*0.56:iw*0.03:ih*0.28,eq=contrast=1.14:saturation=1.20:brightness=0.02',
});

// s03 (Cú bẻ lái · Und dann der Pinguin.): Chim cánh cụt Adélie đi lạch bạch ngố tàu trên tuyết sáng (Commons wmc_44619138, sạch người từ 2.0s)
makeCinemaVideo(`${rawDir}/wmc_adelie_walk.webm`, `${brollDir}/s03_pinguin_walk.mp4`, {
  start: 2.2, dur: 3.2, speed: 1.0, force: true,
  grade: 'eq=contrast=1.12:saturation=1.16:brightness=0.03',
});

// s04a (Null Flugstunden.): Cận 4K chim cánh cụt Hoàng đế dang 2 cánh vẫy vẫy không bay nổi (Commons wmc_135277100, start=43.8s)
makeCinemaVideo(`${rawDir}/wmc_emperor_4k.webm`, `${brollDir}/s04a_pinguin_wing.mp4`, {
  start: 43.8, dur: 2.6, speed: 1.0, force: true,
  grade: 'eq=contrast=1.10:saturation=1.14:brightness=0.03',
});

// s04b (Immer im Frack.): Cận 4K mặt trước đứng thẳng uy nghi như mặc lễ phục Frack xoay đầu ngơ ngác (Commons wmc_135277100, start=129.0s)
makeCinemaVideo(`${rawDir}/wmc_emperor_4k.webm`, `${brollDir}/s04b_pinguin_frack.mp4`, {
  start: 129.0, dur: 3.0, speed: 1.0, force: true,
  grade: 'crop=iw*0.75:ih*0.75:iw*0.125:ih*0.08,eq=contrast=1.10:saturation=1.15:brightness=0.03',
});

// s05 (Und rutscht auf dem Bauch. + 0.65s đuôi động): Cận 4K chim cánh cụt đổ ập sấp bụng xuống tuyết & đạp chân trượt vèo vèo! (Commons wmc_135277100, start=60.4s)
makeCinemaVideo(`${rawDir}/wmc_emperor_4k.webm`, `${brollDir}/s05_pinguin_slide.mp4`, {
  start: 60.4, dur: 3.8, speed: 1.0, force: true,
  grade: 'eq=contrast=1.10:saturation=1.15:brightness=0.03',
});

// 2. Trích 2 ảnh thật 4K sáng rõ ngoài trời tuyết từ wmc_emperor_4k.webm cho Thumbnail 9:16
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '130.5', '-i', `${rawDir}/wmc_emperor_4k.webm`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_emperor_frack.jpg`,
]);
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-ss', '62.6', '-i', `${rawDir}/wmc_emperor_4k.webm`,
  '-frames:v', '1', '-q:v', '2', `${photoDir}/thumb_emperor_slide.jpg`,
]);
console.log('✔ Trích 2 khung 4K cho Thumbnail -> images/documentary/pinguin/photos/');

// 3. Tải & cắt SFX tiếng đại bàng vàng thật (Aquila chrysaetos) trên Wikimedia Commons cho Hook 0:00.0–0:00.42 (nghe rõ dải trung trên loa mobile)
const eagleOgg = `${rawDir}/wmc_golden_eagle_call.ogg`;
await fetchCommonsFile('File:Golden Eagle (Aquila chrysaetos) (W1CDR0001387 BD6).ogg', eagleOgg);
// Tìm đoạn có biên độ lớn nhất (tiếng kêu rõ) bằng volumedetect hoặc cắt đoạn kêu đầu tiên sạch
const hookEagleWav = `${sfxDir}/hook-eagle.wav`;
execFileSync(ffmpeg, [
  '-y', '-v', 'error', '-i', eagleOgg,
  '-af', 'silenceremove=start_periods=1:start_threshold=-35dB:start_silence=0.02,atrim=0:0.44,asetpts=PTS-STARTPTS,highpass=f=450,lowpass=f=6500,equalizer=f=2200:t=q:w=1.2:g=3,afade=t=in:d=0.02,afade=t=out:st=0.34:d=0.10,loudnorm=I=-15:TP=-1.5',
  '-ar', '48000', '-ac', '2', hookEagleWav,
]);
console.log(`✔ SFX Hook đại bàng vàng thật -> ${hookEagleWav}`);

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 6 PINGUIN VIDEO CLIPS (100% VIDEO, 0% STILL) + HOOK SFX READY!');
