// Chuẩn bị media phụ cho Short Honigdachs (chạy lại được, bỏ qua file đã có; --force để làm lại):
//   node scripts/wilde-typen/honigdachs/tools/prep-media.mjs [--force]
// 1) Đoạn trích từ video tham khảo (source/wilde-typen/honigdachs/facebook/Facebook.mp4, bản re-up có phụ đề in cứng):
//    vùng hình sạch là x 185–1440, y 200–880 (tránh banner, phụ đề, watermark @KhuRungNho, logo). Mỗi đoạn → clip dọc
//    1080×1920: khung vuông 680 px nét (phóng lên 1000 px) ở giữa, nền là chính đoạn đó phóng to + làm mờ.
//    → images/documentary/honigdachs/fb/<id>.mp4
// 2) Hai clip lửng mật do AI tạo trên Pixabay (dùng có nhãn "KI-generiert") → images/documentary/honigdachs/broll/px<id>.mp4
import { existsSync, mkdirSync, readFileSync, appendFileSync, createWriteStream } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const force = process.argv.includes('--force');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const SRC = 'source/wilde-typen/honigdachs/facebook/Facebook.mp4';
const OUT = 'images/documentary/honigdachs/fb';
mkdirSync(OUT, { recursive: true });

// id, giây bắt đầu, độ dài, tâm khung vuông theo bề ngang (0–1 của khung 1440)
export const FB = [
  ['sleep', 120.3, 2.5, 0.45],      // lửng ló đầu trong hang ụ mối
  ['face', 134.2, 2.2, 0.55],       // cận mặt, đầu cúi sát đất
  ['log', 144.0, 4.5, 0.42],        // trèo lên khúc gỗ có tổ ong
  ['swarm', 155.8, 3.0, 0.5],       // đàn ong dày đặc
  ['dig', 159.2, 3.2, 0.45],        // đào vào khúc gỗ
  ['headin', 162.8, 3.8, 0.6],      // chui đầu vào hốc gỗ (tổ ong)
  ['comb', 206.4, 2.5, 0.55],       // mõm sát sáp ong đầy ong
  ['pull', 213.4, 2.0, 0.5],        // rút đầu ra
  ['walkday', 238.4, 2.8, 0.45],    // đi ban ngày trên cát, cận
  ['leoeat', 363.2, 2.8, 0.4],      // báo ăn mồi trên cây
  ['treemeat', 377.7, 2.4, 0.4],    // lửng bên thân cây cạnh miếng mồi
  ['leolook', 392.3, 3.5, 0.55],    // báo cận mặt nhìn quanh
  ['badgermeat', 410.85, 1.4, 0.5], // lửng trên cây ngoạm miếng thịt
  ['leoup', 413.0, 1.6, 0.55],      // báo ngước nhìn lên
  ['turn', 419.1, 4.0, 0.42],       // lửng quay lại, chồm lên, nhe răng
  ['tree2', 459.7, 3.0, 0.55],      // lửng trên cây cạnh xác mồi
  ['run', 476.8, 2.5, 0.4],         // chạy qua cỏ
];

if (!existsSync(SRC)) { console.error(`Thiếu ${SRC}`); process.exit(1); }
for (const [id, start, dur, cx] of FB) {
  const out = `${OUT}/${id}.mp4`;
  if (existsSync(out) && !force) continue;
  const side = 680, x0 = Math.round(Math.min(1440 - side, Math.max(185, cx * 1440 - side / 2)));
  const fc = [
    `[0:v]crop=1255:680:185:200,split[a][b]`,
    `[a]scale=-2:1920:flags=bicubic,crop=1080:1920,boxblur=36:2,eq=brightness=-0.10:saturation=0.85[bg]`,
    `[b]crop=${side}:${side}:${x0 - 185}:0,scale=1000:1000:flags=lanczos,unsharp=5:5:0.55[fg]`,
    `[bg][fg]overlay=40:430,format=yuv420p,fps=30[v]`,
  ].join(';');
  execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', '-ss', String(start), '-t', String(dur), '-i', SRC,
    '-filter_complex', fc, '-map', '[v]', '-an', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-g', '15', out]);
  console.log(`✔ ${out} (${dur}s, x0=${x0})`);
}

// 2) clip AI trên Pixabay
const key = (process.env.PIXABAY_API_KEY || (readFileSync('.env', 'utf8').match(/^\s*PIXABAY_API_KEY\s*=\s*(\S+)/m) || [])[1] || '').trim();
for (const id of [342945, 342942]) {
  const out = `images/documentary/honigdachs/broll/px${id}.mp4`;
  if (existsSync(out) && !force) continue;
  if (!key) { console.error('Thiếu PIXABAY_API_KEY'); process.exit(1); }
  const h = (await (await fetch(`https://pixabay.com/api/videos/?key=${key}&id=${id}`)).json()).hits[0];
  const v = h.videos.large;
  await pipeline(Readable.fromWeb((await fetch(v.url)).body), createWriteStream(out));
  appendFileSync('images/documentary/honigdachs/broll/sources.txt', `px${id}.mp4 ${h.pageURL} pixabay:${id} ${h.user} (KI-generiert)\n`);
  console.log(`✔ ${out} (${v.width}×${v.height}, ${h.duration}s, KI)`);
}
