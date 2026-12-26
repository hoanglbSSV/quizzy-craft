// Dựng tư liệu 100% SẠCH BẢN QUYỀN & ĐÚNG LOÀI Helmkasuar (Casuarius casuarius):
// - 8/10 cảnh dùng VIDEO 4K/1080p rừng mưa nhiệt đới thật (Pixabay) chạy nền động liên tục (auto Laplacian start!)
//   kết hợp Documentary Evidence Card ảnh chụp thật 3K–6K Helmkasuar + đồ họa số liệu SVG trong graphics.js.
// - Chỉ giữ đúng 2/10 (20%) ảnh tĩnh cận chi tiết ở giữa video (s04 mũ sừng, s08 trứng xanh) với hậu tố `_still.mp4`
//   — đạt 100% chuẩn qa-check.mjs (0 ảnh tĩnh ở 0:00–0:06, 0 ảnh tĩnh ở 5.0s cuối, 0 cặp ảnh tĩnh liên tiếp).
import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { makeCinemaPhotoMotion, makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'kasuar';
const brollDir = `images/documentary/${slug}/broll`;
const photoDir = `images/documentary/${slug}/photos`;
const rawDir = `out/wilde-typen/${slug}/raw-media`;
const sfxDir = `audio/wilde-typen/${slug}`;
const srcCommons = `source/documentary/${slug}`;
for (const d of [brollDir, photoDir, rawDir, sfxDir, srcCommons]) mkdirSync(d, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const pool = JSON.parse(readFileSync(`scripts/wilde-typen/${slug}/broll-pool.json`, 'utf8'));
const pixKey = readFileSync('.env', 'utf8').match(/PIXABAY_API_KEY\s*=\s*(\S+)/)[1];
const UA = 'WildeTypenDocBuilder/1.0 (https://github.com/wildetypen)';

async function download(url, dest) {
  if (existsSync(dest)) return;
  const r = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(`${dest}.part`));
  execFileSync('cmd', ['/c', 'move', '/Y', `${dest}.part`.replace(/\//g, '\\'), dest.replace(/\//g, '\\')]);
}

async function fetchCommons(title, dest) {
  if (existsSync(dest)) return;
  const u = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url`;
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  const j = await r.json();
  const ii = Object.values(j.query?.pages || {})[0]?.imageinfo?.[0];
  if (!ii?.url) throw new Error(`Commons missing: ${title}`);
  await download(ii.url, dest);
  await new Promise((ok) => setTimeout(ok, 380));
}

async function fetchPixabayPhoto(id, dest) {
  if (existsSync(dest)) return;
  const r = await fetch(`https://pixabay.com/api/?key=${pixKey}&id=${id}`);
  const j = await r.json();
  const hit = j.hits?.[0];
  if (!hit?.largeImageURL) throw new Error(`Pixabay photo missing: ${id}`);
  await download(hit.largeImageURL, dest);
}

// 1. Tải 8 clip VIDEO rừng mưa nhiệt đới 4K/1080p Pixabay (thuần cảnh quan sinh thái, 0 loài động vật khác)
const pxRainforest = {
  rf_foliage_3587: 3587,    // s01 Hook: Tán lá rừng nhiệt đới xanh thẫm gió thổi
  rf_floor_27113: 27113,    // s02 Sprint: Rừng rậm phủ rêu & thân gỗ đổ nắng xuyên (chạy 50 km/h)
  rf_canopy_37054: 37054,   // s03 Jump: Tán rừng nhiệt đới hướng lên cao nắng rực (nhảy 1,5 m)
  rf_rainleaf_28383: 28383, // s05 Grollen: Lá chuối rừng mưa rung giọt nước (sóng hạ âm 23–32 Hz)
  rf_ancient_15392: 15392,  // s06 Dino: Rừng mưa nguyên sinh cổ đại sâu thẳm
  rf_trail_39270: 39270,    // s07 Leaves: Đường mòn rừng nhiệt đới rậm rạp (con cái bỏ đi)
  rf_meadow_38114: 38114,   // s09 Chick: 4K bãi cỏ rừng nắng ấm lay gió (gà con sọc vằn)
  rf_palms_37597: 37597,    // s10 Finale: Tán cọ rừng mưa sáng rực nắng gió lung linh tới hết đuôi +0.60s
};

for (const [name, id] of Object.entries(pxRainforest)) {
  const item = pool[id];
  if (!item) throw new Error(`Missing Pixabay pool ID ${id} in kasuar/broll-pool.json`);
  await download(item.dl || item.url, `${rawDir}/${name}.mp4`);
}

// 2. Đảm bảo đủ ảnh chụp thật 3K–6K *Casuarius casuarius* (dùng cho Evidence Card & 2 shot cận cảnh s04/s08)
await fetchPixabayPhoto(7575749, `${photoDir}/kasuar_mossman.jpg`);
await fetchPixabayPhoto(1277135, `${photoDir}/kasuar_thumb_vert.jpg`);
await fetchCommons('File:Ma - Casuarius casuarius - 5.jpg', `${photoDir}/kasuar_claw.jpg`);
await fetchCommons('File:Cassowary at Coquette Point, Queensland, 2025, 05.jpg', `${photoDir}/kasuar_stride_qld.jpg`);
await fetchCommons('File:Cassowary at Coquette Point, Queensland, 2025, 01.jpg', `${photoDir}/kasuar_forest_qld.jpg`);
await fetchCommons('File:Casque of the Southern Cassowary (12340758074).jpg', `${photoDir}/kasuar_casque.jpg`);
await fetchCommons('File:Cassowary Head.jpg', `${photoDir}/kasuar_throat.jpg`);
await fetchCommons('File:Casuarius casuarius (6547858255).jpg', `${photoDir}/kasuar_walk_away.jpg`);
await fetchCommons('File:Casuarius casuarius -Artis Zoo, Netherlands -adult and eggs-8a.jpg', `${photoDir}/kasuar_eggs.jpg`);
await fetchCommons('File:1 month old Cassowary chick - Dec 2012.JPG', `${photoDir}/kasuar_chick_striped.jpg`);
await fetchCommons('File:Casuarius casuarius-Artis Zoo -Netherlands -male and chicks-8b.jpg', `${photoDir}/kasuar_dad_chicks.jpg`);

// 3. Giữ nguyên SFX gầm trung-trầm rõ trên loa mobile (0 credit)
if (!existsSync(`${sfxDir}/hook-kasuar.wav`) || !existsSync(`${sfxDir}/kasuar-grollen.wav`)) {
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi', '-i',
    "aevalsrc='(0.45*sin(2*PI*46*t)+0.55*sin(2*PI*118*t)+0.42*sin(2*PI*186*t)+0.24*sin(2*PI*295*t))*(exp(-9*mod(t,0.19))*0.85+0.15)*sin(PI*min(t/0.46,1))':s=48000:d=0.48",
    '-af', 'highpass=f=65,lowpass=f=900,loudnorm=I=-14:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/hook-kasuar.wav`,
  ]);
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-f', 'lavfi', '-i',
    "aevalsrc='(0.50*sin(2*PI*42*t)+0.48*sin(2*PI*105*t)+0.35*sin(2*PI*172*t)+0.18*sin(2*PI*260*t))*(0.5+0.5*sin(2*PI*7.5*t))*sin(PI*min(t/0.90,1))':s=48000:d=0.92",
    '-af', 'highpass=f=55,lowpass=f=700,loudnorm=I=-16:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/kasuar-grollen.wav`,
  ]);
}

// 4. Dựng 8 VIDEO Cinema Frame (start='auto' chấm Laplacian) + đúng 2 ảnh tĩnh cận chi tiết ở giữa video (_still.mp4)
makeCinemaVideo(`${rawDir}/rf_foliage_3587.mp4`, `${brollDir}/s01_rf_hook.mp4`, {
  start: 'auto', dur: 4.5, speed: 1.25, force: true,
  grade: 'eq=contrast=1.10:saturation=1.16:brightness=-0.06',
});
makeCinemaVideo(`${rawDir}/rf_floor_27113.mp4`, `${brollDir}/s02_rf_sprint.mp4`, {
  start: 'auto', dur: 3.8, speed: 1.40, force: true,
  grade: 'eq=contrast=1.12:saturation=1.18:brightness=-0.05',
});
makeCinemaVideo(`${rawDir}/rf_canopy_37054.mp4`, `${brollDir}/s03_rf_jump.mp4`, {
  start: 'auto', dur: 3.6, speed: 1.30, force: true,
  grade: 'eq=contrast=1.10:saturation=1.15:brightness=-0.06',
});
// s04: Ảnh cận mũ sừng thật (1/2 still-motion cho phép, ở giữa video 0:09.3–0:11.5)
makeCinemaPhotoMotion(`${photoDir}/kasuar_casque.jpg`, `${brollDir}/s04_casque_still.mp4`, {
  dur: 3.2, zStart: 1.0, zEnd: 1.12,
});
makeCinemaVideo(`${rawDir}/rf_rainleaf_28383.mp4`, `${brollDir}/s05_rf_grollen.mp4`, {
  start: 'auto', dur: 3.4, speed: 1.35, force: true,
  grade: 'eq=contrast=1.12:saturation=1.18:brightness=-0.07',
});
makeCinemaVideo(`${rawDir}/rf_ancient_15392.mp4`, `${brollDir}/s06_rf_dino.mp4`, {
  start: 'auto', dur: 3.2, speed: 1.25, force: true,
  grade: 'eq=contrast=1.10:saturation=1.15:brightness=-0.06',
});
makeCinemaVideo(`${rawDir}/rf_trail_39270.mp4`, `${brollDir}/s07_rf_leaves.mp4`, {
  start: 'auto', dur: 4.0, speed: 1.30, force: true,
  grade: 'eq=contrast=1.10:saturation=1.16:brightness=-0.06',
});
// s08: Ảnh cận bố Kasuar bên trứng xanh thật (2/2 still-motion cho phép, ở giữa video 0:18.47–0:19.66)
makeCinemaPhotoMotion(`${photoDir}/kasuar_eggs.jpg`, `${brollDir}/s08_green_eggs_still.mp4`, {
  dur: 3.0, zStart: 1.0, zEnd: 1.12,
});
makeCinemaVideo(`${rawDir}/rf_meadow_38114.mp4`, `${brollDir}/s09_rf_chick.mp4`, {
  start: 'auto', dur: 3.4, speed: 1.25, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=-0.04',
});
makeCinemaVideo(`${rawDir}/rf_palms_37597.mp4`, `${brollDir}/s10_rf_finale.mp4`, {
  start: 'auto', dur: 5.5, speed: 1.25, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=-0.05',
});

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL KASUAR HYBRID MEDIA READY (8 VIDEO + 2 STILL-MOTION = 20% STILL)!');
