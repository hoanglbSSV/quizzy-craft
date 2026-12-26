// Chuẩn bị 9 clip dọc 9:16 Cinema Frame sắc nét (1044x588 supersampled đặt tại y=632 trên nền mờ động 1080x1920)
// cho Wilde Typen Short: Escobars Nilpferde in Kolumbien (nilpferd-panzer-afrikas-short).
// 100% footage/ảnh thật sáng rõ, tắt 100% tiếng gốc (-an), 0% cắt cụt chủ thể, 0% freeze-frame.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const slug = 'nilpferd-panzer-afrikas-short';
const brollDir = `images/documentary/${slug}/broll`;
const srcDir = `source/documentary/${slug}`;
const longBroll = 'images/documentary/nilpferd-panzer-afrikas/broll';
const longCommons = 'images/documentary/nilpferd-panzer-afrikas/commons';
mkdirSync(brollDir, { recursive: true });
mkdirSync(srcDir, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

function makeCinemaVideo(src, dst, { start = 0, dur = 4.5, speed = 1.0, yPos = 632, grade = '', force = false }) {
  if (!force && existsSync(dst)) return;
  const pts = speed !== 1.0 ? `setpts=${(1 / speed).toFixed(4)}*PTS,` : '';
  const gradeStr = grade ? `${grade},` : '';
  const vf = [
    `[0:v]${pts}fps=30,${gradeStr}split=2[bg][fg]`,
    `[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:4,eq=brightness=-0.22:saturation=0.92[bgb]`,
    `[fg]scale=1044:588:force_original_aspect_ratio=decrease:flags=lanczos,unsharp=5:5:0.35:5:5:0.0,pad=1052:596:(ow-iw)/2:(oh-ih)/2:color=#0a1826[fgp]`,
    `[bgb][fgp]overlay=(W-w)/2:${yPos}[out]`,
  ].join(';');
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', String(start), '-t', String(dur), '-i', src,
    '-an', '-filter_complex', vf, '-map', '[out]',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst,
  ], { stdio: 'inherit' });
  console.log(`✔ VIDEO CINEMA -> ${dst}`);
}

function makeCinemaPhotoMotion(src, dst, { dur = 3.8, yPos = 632, grade = 'eq=contrast=1.08:saturation=1.14:brightness=0.02' }) {
  const frames = Math.ceil(dur * 30);
  // Fast crisp Cinema Frame zoom-in 1.00 -> 1.09 directly at 1044x588 + static blurred 1080x1920 backdrop (~3s!)
  const vf = [
    `[0:v]${grade},split=2[bg0][fg0]`,
    `[bg0]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:4,eq=brightness=-0.24:saturation=0.90,loop=-1:size=1:start=0,trim=duration=${dur},fps=30[bgb]`,
    `[fg0]scale=1280:-1:flags=lanczos,zoompan=z='min(1.10,1+0.09*on/${frames})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1044x588:fps=30,unsharp=5:5:0.35:5:5:0.0,pad=1052:596:(ow-iw)/2:(oh-ih)/2:color=#0a1826[fgp]`,
    `[bgb][fgp]overlay=(W-w)/2:${yPos}:shortest=1[out]`,
  ].join(';');
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-i', src,
    '-an', '-filter_complex', vf, '-map', '[out]',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst,
  ], { stdio: 'inherit' });
  console.log(`✔ PHOTO MOTION CINEMA -> ${dst}`);
}

// s01 (0:00.0–c02 · HOOK sáng rõ, chuyển động mạnh ngay 0:00.0): Hà mã lớn trồi đầu há hàm & đập sóng tung bọt trắng giữa sông xanh (Pixabay #216389)
makeCinemaVideo(`${longBroll}/hippo_surface.mp4`, `${brollDir}/s01_hook_bright.mp4`, {
  start: 7.4, dur: 6.0, speed: 1.15, force: true,
  grade: 'eq=contrast=1.10:saturation=1.16:brightness=0.04',
});

// s02 (c02 · "Schuld daran ist ein einziger Mann."): Flycam lướt trên sông rừng nhiệt đới Nam Mỹ (Ecuador, Pixabay #216722) kèm thuyền rẽ sóng bí ẩn
makeCinemaVideo(`${srcDir}/drone_ecuador_216722.mp4`, `${brollDir}/s02_colombia_river.mp4`, {
  start: 2.0, dur: 4.5, speed: 1.40, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.02',
});

// s03 (c03 nửa đầu · Bản đồ bay mũi tên USA -> Kolumbien): Giữ nguyên nền mờ sâu dưới SVG Map
makeCinemaVideo(`${longBroll}/south_america_river.mp4`, `${brollDir}/s03_map_bg.mp4`, {
  start: 8.0, dur: 4.0,
  grade: 'eq=contrast=1.04:saturation=0.80:brightness=-0.16',
});

// s04 (c03 nửa sau · "...in seinen Privatzoo."): Giữ nguyên ảnh tư liệu thật Hacienda Nápoles (Arrasaris, CC BY-SA 4.0)
if (!existsSync(`${brollDir}/s04_hacienda.mp4`)) {
  makeCinemaPhotoMotion(`${longCommons}/hacienda_napoles.jpg`, `${brollDir}/s04_hacienda.mp4`, {
    dur: 3.8,
  });
}

// s05 (c04 · "Nach seinem Tod 1993 waren sie schlicht zu schwer zum Abtransport."): Giữ nguyên clip hà mã 3 tấn bước nặng (Pixabay #216242)
makeCinemaVideo(`${longBroll}/hippo_walking_land.mp4`, `${brollDir}/s05_heavy_walk.mp4`, {
  start: 3.0, dur: 6.2,
  grade: 'eq=contrast=1.10:saturation=1.15:brightness=0.02',
});

// s06 (c05 cắt 1 · "Kein Feind."): Video thật hà mã uy phong tiến sát khiến cá sấu dạt đường (tái sử dụng từ nilpferd / ev_croc_panic.mp4)
makeCinemaVideo(`${longBroll}/ev_croc_panic.mp4`, `${brollDir}/s06_no_enemy.mp4`, {
  start: 1.4, dur: 2.2, speed: 1.10, force: true,
  grade: 'eq=contrast=1.08:saturation=1.14:brightness=0.03',
});

// s07 (c05 cắt 2 · "Keine Dürre."): Video thật hà mã chạy dồi dào dưới làn nước xanh trong (tái sử dụng từ nilpferd / ev_uw_jog.mp4)
makeCinemaVideo(`${longBroll}/ev_uw_jog.mp4`, `${brollDir}/s07_no_drought.mp4`, {
  start: 0.5, dur: 2.4, speed: 1.15, force: true,
  grade: 'eq=contrast=1.08:saturation=1.14:brightness=0.02',
});

// s08 (c05 cắt 3 · "Reines Paradies."): Video thật hà mã thong dong bước & gặm cỏ xanh mướt cùng cò trắng nắng sáng (Pixabay #109827)
makeCinemaVideo(`${longBroll}/hippo_grazing.mp4`, `${brollDir}/s08_paradise.mp4`, {
  start: 1.0, dur: 4.2, speed: 1.25, force: true,
  grade: 'eq=contrast=1.10:saturation=1.18:brightness=0.03',
});

// s09 (c06 + 0.60s đuôi động mượt · "Und heute wird Kolumbien sie einfach nicht mehr los." · NEUER BOSS!):
// Video 4K sáng vàng rực tương phản cao — hà mã vươn đầu há hàm 150° khoe răng nanh sắc lẹm (yawn_4k / Pixabay #388016) — dư chuyển động thật tới hết 24.28s!
makeCinemaVideo(`${srcDir}/yawn_4k_388016.mp4`, `${brollDir}/s09_finale_splash.mp4`, {
  start: 2.5, dur: 4.8, speed: 1.10, force: true,
  grade: 'eq=contrast=1.12:saturation=1.14:brightness=0.03',
});

writeFileSync(`${srcDir}/commons-index.json`, '{}\n');
console.log('ALL 9 SHORT CINEMA CLIPS READY!');
