// Tải & dựng toàn bộ footage 9:16 Cinema Frame sắc nét 100% VIDEO THẬT (0% ảnh tĩnh, 0% out-focus)
// + ảnh Thumbnail + SFX tiếng nước róc rách thật cho BIBER (0-credit VO fix theo chuẩn mới)
import { execFileSync } from 'node:child_process';
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { makeCinemaVideo } from '../../tools/media-helpers.mjs';

const slug = 'biber';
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
  console.log(`[Commons] ${title} -> ${dest}`);
  await download(ii.url, dest);
  await new Promise((ok) => setTimeout(ok, 350));
}

async function fetchPixabayPhoto(id, dest) {
  if (existsSync(dest)) return;
  const r = await fetch(`https://pixabay.com/api/?key=${pixKey}&id=${id}`);
  const j = await r.json();
  const hit = j.hits?.[0];
  if (!hit?.largeImageURL) throw new Error(`Pixabay photo missing: ${id}`);
  console.log(`[Pixabay Photo] #${id} -> ${dest}`);
  await download(hit.largeImageURL, dest);
}

// 1. Tải đầy đủ video nguồn đã chấm Laplacian & duyệt strip (Pixabay + Wikimedia Commons Video)
const pxVideos = {
  beaver_bright: 140101,      // 4K hải ly ven bờ cỏ xanh nắng sáng (Hook 0:00 — giữ nguyên!)
  gnawed_twigs_31473: 31473,  // 1080p thân cây bị hải ly gặm gãy lộ vết răng sắc (s02, start=6.5s)
  beaver_dam_can: 3346,       // 1080p đập gỗ hải ly vắt ngang sông (s03, start=23.0s) & cận mặt hải ly (s10, start=95.0s)
  beaver_alert: 47602,        // 1080p hải ly cảnh giác lắng nghe (s04 — giữ nguyên!)
  speaker_out: 124869,        // 4K loa Bluetooth ngoài trời trên sỏi đá (s05 — giữ nguyên!)
  beaver_drag: 161299,        // 1080p hải ly ngoạm kéo cành cây lớn (s06)
  dry_plain_28224: 28224,     // 2K cánh đồng đất khô mênh mông không giọt nước (s08 · Kein Fluss.)
  dry_grass_1040: 1040,       // 1080p bãi cỏ khô nắng vàng sắc nét (s09 · Kein See.)
};

for (const [name, id] of Object.entries(pxVideos)) {
  const item = pool[id];
  if (!item) throw new Error(`Missing Pixabay pool ID ${id}`);
  await download(item.dl || item.url, `${rawDir}/${name}.mp4`);
}

// Video Wikimedia Commons CC thật (1080p / 720p)
await fetchCommons('File:Biber beim Schlammtransport (Leine bei Göttingen).webm', `${rawDir}/wmc_schlamm.webm`);
await fetchCommons('File:Eurasian beaver (Castor fiber) in the wild.webm', `${rawDir}/wmc_castor_wild.webm`);

// Ảnh Thumbnail dọc 9:16 (Pixabay #1528948 — giữ nguyên)
await fetchPixabayPhoto(1528948, `${photoDir}/beaver_teeth_close.jpg`);

// 2. Giữ nguyên SFX tiếng nước róc rách thật (nếu chưa có mới tải)
if (!existsSync(`${sfxDir}/hook-water.wav`) || !existsSync(`${sfxDir}/stream-reflex.wav`)) {
  await fetchCommons('File:Bertold-Schwarz-Brunnen (Freiburg im Breisgau), Plätschern.mp3', `${rawDir}/stream_real.mp3`);
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', '1.0', '-t', '0.52', '-i', `${rawDir}/stream_real.mp3`,
    '-af', 'highpass=f=220,lowpass=f=7500,afade=t=in:d=0.03,afade=t=out:st=0.40:d=0.12,loudnorm=I=-15:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/hook-water.wav`,
  ]);
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', '2.5', '-t', '0.85', '-i', `${rawDir}/stream_real.mp3`,
    '-af', 'highpass=f=240,lowpass=f=7200,afade=t=in:d=0.06,afade=t=out:st=0.65:d=0.20,loudnorm=I=-17:TP=-1.5',
    '-ar', '48000', '-ac', '2', `${sfxDir}/stream-reflex.wav`,
  ]);
}

// 3. Dựng 11 clip Cinema Frame 9:16 — 100% VIDEO CHUYỂN ĐỘNG THẬT (0% ảnh tĩnh, 0% out-focus)
// s01 Hook (giữ nguyên)
makeCinemaVideo(`${rawDir}/beaver_bright.mp4`, `${brollDir}/s01_hook_beaver.mp4`, {
  start: 0.4, dur: 4.5, grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.03',
});
// s02 (thay ảnh tĩnh Hangsna -> VIDEO thật thân cây bị hải ly gặm gãy lộ vết răng gỗ tươi, lap=330..366)
makeCinemaVideo(`${rawDir}/gnawed_twigs_31473.mp4`, `${brollDir}/s02_gnawed_tree.mp4`, {
  start: 6.5, dur: 3.4, speed: 1.15, force: true,
  grade: 'eq=contrast=1.14:saturation=1.20:brightness=0.04',
});
// s03 (thay ảnh tĩnh đập nước -> VIDEO thật đập gỗ hải ly vắt ngang sông + nước động & hải ly bơi vào đập)
makeCinemaVideo(`${rawDir}/beaver_dam_can.mp4`, `${brollDir}/s03_dam_live.mp4`, {
  start: 23.0, dur: 4.5, speed: 1.10, force: true,
  grade: 'eq=contrast=1.12:saturation=1.18:brightness=0.03',
});
// s04 (giữ nguyên)
makeCinemaVideo(`${rawDir}/beaver_alert.mp4`, `${brollDir}/s04_reflex_alert.mp4`, {
  start: 1.0, dur: 3.8, grade: 'eq=contrast=1.10:saturation=1.16:brightness=0.02',
});
// s05 (giữ nguyên cảnh loa Bluetooth ngoài trời)
makeCinemaVideo(`${rawDir}/speaker_out.mp4`, `${brollDir}/s05_speaker_ground.mp4`, {
  start: 2.0, dur: 4.0, grade: 'eq=contrast=1.12:saturation=1.15:brightness=0.03',
});
// s06 (giữ nguyên cảnh hải ly kéo cành lớn sinh động)
makeCinemaVideo(`${rawDir}/beaver_drag.mp4`, `${brollDir}/s06_drag_branch.mp4`, {
  start: 4.0, dur: 3.5, grade: 'eq=contrast=1.12:saturation=1.12:brightness=0.02',
});
// s07 (thay ảnh tĩnh hồ thu Versageek -> VIDEO 1080p thật hải ly ôm bùn & cành đắp mô đập, crop nhẹ 6% đáy bỏ thanh ngày giờ camera bẫy!)
makeCinemaVideo(`${rawDir}/wmc_schlamm.webm`, `${brollDir}/s07_mud_build.mp4`, {
  start: 15.0, dur: 3.2, speed: 1.15, force: true,
  grade: 'crop=iw:ih*0.92:0:0,eq=contrast=1.16:brightness=0.03',
});
// s08 ("Kein Fluss." — xóa clip mờ #6157 -> VIDEO 2K cánh đồng đất khô mênh mông không giọt nước, lap=136)
makeCinemaVideo(`${rawDir}/dry_plain_28224.mp4`, `${brollDir}/s08_dry_plain.mp4`, {
  start: 1.5, dur: 2.2, speed: 1.25, force: true,
  grade: 'eq=contrast=1.12:saturation=1.12:brightness=0.02',
});
// s09 ("Kein See." — tách nhịp thứ 2 riêng biệt -> VIDEO 1080p bãi cỏ khô nắng vàng sắc nét, lap=845)
makeCinemaVideo(`${rawDir}/dry_grass_1040.mp4`, `${brollDir}/s09_dry_grass.mp4`, {
  start: 1.0, dur: 2.0, speed: 1.25, force: true,
  grade: 'eq=contrast=1.12:saturation=1.18:brightness=0.03',
});
// s10 ("Kein Wasser." — nhịp thứ 3 -> VIDEO 1080p đống cành cây & vỏ gỗ khô trên nền đất rừng, 0% nước, 0% ảnh tĩnh!)
makeCinemaVideo(`${rawDir}/gnawed_twigs_31473.mp4`, `${brollDir}/s10_beaver_closeup.mp4`, {
  start: 1.5, dur: 2.2, speed: 1.15, force: true,
  grade: 'eq=contrast=1.14:saturation=1.18:brightness=0.04',
});
// s11 ("Hauptsache, hier herrscht endlich Ruhe." + 0.60s đuôi động -> VIDEO thật hải ly bơi cực êm giữa mặt hồ xanh trong, sạch 100% cọng lau mờ!)
makeCinemaVideo(`${rawDir}/wmc_castor_wild.webm`, `${brollDir}/s11_calm_swim_clean.mp4`, {
  start: 57.0, dur: 4.5, speed: 1.0, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.03',
});

writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 11 BIBER VIDEO CLIPS READY (100% VIDEO, 0% STILL)!');
