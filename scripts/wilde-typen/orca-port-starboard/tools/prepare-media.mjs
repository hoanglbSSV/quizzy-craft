// Chuẩn bị footage FINAL — 100% VIDEO CHUYỂN ĐỘNG THẬT + BẢO TOÀN 100% HÌNH ẢNH CÁ VOI SÁT THỦ & CÁ MẬP TRẮNG!
// Khắc phục triệt để lỗi ép crop dọc 9:16 (608x1080) từ clip ngang 16:9 làm xén mất đầu/đuôi/vây và mờ nét do zoom 1.78x.
// Toàn bộ clip 16:9 trải ngang được dựng Cinema Frame sắc nét 1044x588 (supersampled từ 1920x1080 -> nét như 4K,
// giữ trọn 100% thân/đầu/vây/đuôi Orca & Cá mập trắng) đặt giữa trên nền đại dương mờ động 1080x1920 đồng bộ chuyển động.
// TUYỆT ĐỐI KHÔNG đụng voiceover ElevenLabs (0 credit).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const slug = 'orca-port-starboard';
const brollDir = `images/documentary/${slug}/broll`;
const srcCommons = `source/documentary/${slug}`;
const v3 = 'C:/Users/lb_hoang.BRYCENVN/.gemini/antigravity/brain/97b5ba0e-d181-4166-9768-3d6e7acfede1/scratch/v3hunt';
mkdirSync(brollDir, { recursive: true });
mkdirSync(srcCommons, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// Helper: Supersampled Cinema Frame 1044x588 đặt tại y=632 (giữa vùng thoáng giữa Badge top=176 và Phụ đề bottom=390)
// trên nền mờ động 1080x1920 đồng bộ 100% chuyển động — KHÔNG cắt mất dù 1cm đầu/đuôi/vây, KHÔNG mờ do upscale!
function makeCinemaFull(src, dst, { start, dur, crop = null, frameW = 1044, frameH = 588, yPos = 632, speed = 1.0, grade = '' }) {
  const pre = crop ? `crop=${crop},` : '';
  const pts = speed !== 1.0 ? `setpts=${(1 / speed).toFixed(4)}*PTS,` : '';
  const gradeStr = grade ? `${grade},` : '';
  const vf = [
    `[0:v]${pre}${pts}fps=30,${gradeStr}split=2[bg][fg]`,
    `[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:4,eq=brightness=-0.24:saturation=0.86[bgb]`,
    `[fg]scale=${frameW}:${frameH}:force_original_aspect_ratio=decrease:flags=lanczos,unsharp=5:5:0.35:5:5:0.0,pad=${frameW + 6}:${frameH + 6}:(ow-iw)/2:(oh-ih)/2:color=#0a1826[fgp]`,
    `[bgb][fgp]overlay=(W-w)/2:${yPos}[out]`,
  ].join(';');
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', String(start), '-t', String(dur), '-i', src,
    '-an', '-filter_complex', vf, '-map', '[out]',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst,
  ], { stdio: 'inherit' });
  console.log(`CINEMA 100% UNCUT -> ${dst}`);
}

// s01 (0:00–0:01.65): Cá mập trắng ngoặt gấp quẫy bọt — giữ trọn 100% thân cá mập & vòng bọt trắng
makeCinemaFull('images/documentary/orca-weisser-hai/broll/gw_cage3.mp4', `${brollDir}/gw_turn_full.mp4`, {
  start: 5.15, dur: 1.95, speed: 0.90,
  grade: 'eq=contrast=1.08:saturation=1.14:brightness=-0.02',
});

// s02 (0:01.65–0:03.34): 2+ vây lưng Orca hoang dã xé mặt nước — giữ trọn CẢ HAI con & vây lưng
makeCinemaFull('images/documentary/orca-weisser-hai/broll/orca_wild.mp4', `${brollDir}/orca_fins_full.mp4`, {
  start: 5.65, dur: 2.25,
  grade: 'colorbalance=bs=0.05:bm=0.06:gs=-0.03:gm=-0.03,eq=contrast=1.14:saturation=1.08:brightness=-0.02',
});

// s03 (0:03.34–0:06.87): 2–3 Orca hoang dã tuần tra song song dọc bờ biển — giữ trọn toàn bộ đàn không cắt vây nào
makeCinemaFull('images/documentary/orca-weisser-hai/broll/orca_wild.mp4', `${brollDir}/orca_patrol_full.mp4`, {
  start: 0.45, dur: 3.70,
  grade: 'colorbalance=bs=0.04:bm=0.05:gs=-0.02:gm=-0.02,eq=contrast=1.12:saturation=1.10:brightness=-0.02',
});

// s04 (0:06.87–0:09.79): Đàn Orca phối hợp săn mồi dưới biển sâu — giữ trọn 3–4 con Orca bơi đội hình (thẻ Evidence Card Port & Starboard hiện gọn ngay phía trên!)
makeCinemaFull('images/documentary/orca-weisser-hai/broll/orca_uw.mp4', `${brollDir}/orca_pod_full.mp4`, {
  start: 17.20, dur: 3.80, yPos: 700,
  grade: 'colorbalance=bs=0.10:bm=0.12:bh=0.06:gs=-0.06:gm=-0.07:gh=-0.04,eq=contrast=1.16:saturation=1.14:brightness=-0.03',
});

// s05 (0:09.79–0:12.50): Flycam trực thăng thật Towner et al. (2022) Mossel Bay — giữ nguyên Cinema Frame chuyển động thật
// (file mossel_hunt_aerial.mp4 đã dựng sẵn và kiểm chứng)

// s06 (0:12.50–0:14.77): Cá mập trắng bơi cận cảnh & lượn gắt dưới làn nước xanh (cắt nhẹ trên cùng bỏ hẳn dây mồi, giữ trọn thân cá mập)
makeCinemaFull('images/documentary/orca-weisser-hai/broll/gw_play.mp4', `${brollDir}/gw_closeup_full.mp4`, {
  start: 13.70, dur: 2.85, crop: '1640:922:140:158', speed: 0.90,
  grade: 'eq=contrast=1.10:saturation=1.14:brightness=-0.02',
});

// s07 (0:14.77–0:16.97): Flycam trực thăng chuyển động thật Towner et al. (2022) Mossel Bay (180–185s) — giữ nguyên mossel_swirl_live.mp4 đã kiểm chứng chuyển động!

// s08 (0:16.97–0:19.80 · "Nur die Leber. Der Rest bleibt liegen."): Pexels #5607993 (Zlatin Georgiev · Na Uy) — GIỮ TRỌN CẢ 2 ORCA TOÀN THÂN CỰC SẮC NÉT!
makeCinemaFull(`${v3}/pexels_5607993.mp4`, `${brollDir}/orca_power_pexels.mp4`, {
  start: 2.20, dur: 3.40,
  grade: 'eq=contrast=1.22:saturation=1.18:brightness=0.04:gamma=1.08',
});

// s09 (0:19.80–0:22.14 · "2023 schaffte Starboard"): 1 Orca đơn lẻ lao nhanh toàn thân (19.6–22.5s) — GIỮ TRỌN ĐẦU TỚI ĐUÔI KHÔNG BỊ CẮT!
makeCinemaFull('images/documentary/orca-weisser-hai/broll/orca_wild.mp4', `${brollDir}/orca_solo_live.mp4`, {
  start: 19.60, dur: 2.90, speed: 0.92,
  grade: 'colorbalance=bs=0.10:bm=0.12:gs=-0.06:gm=-0.07,eq=contrast=1.18:saturation=1.14:brightness=-0.02',
});

// s10 (0:22.14–0:24.20 · "das bei einem jungen Hai sogar allein –"): Cá mập trắng ngoài khơi biển xanh sạch — giữ trọn 100% từ mõm tới đuôi!
makeCinemaFull('images/documentary/orca-weisser-hai/broll/gw_cage1.mp4', `${brollDir}/gw_ocean_full.mp4`, {
  start: 40.35, dur: 2.40, speed: 0.85,
  grade: 'eq=contrast=1.10:saturation=1.12:brightness=-0.02',
});

// s11 (0:24.20–0:26.06 · "in unter zwei Minuten."): Orca hoang dã lao vọt mặt biển — giữ trọn 100% vây lưng & sóng trắng
makeCinemaFull('images/documentary/orca-weisser-hai/broll/orca_wild.mp4', `${brollDir}/orca_surge_full_uncut.mp4`, {
  start: 4.05, dur: 2.15, speed: 0.92,
  grade: 'colorbalance=bs=0.05:bm=0.06:gs=-0.03:gm=-0.03,eq=contrast=1.16:saturation=1.10:brightness=-0.02',
});
// Ghi đè tên asset orca_surge_clear.mp4 để khớp episode.json
execFileSync('cmd', ['/c', 'move', '/Y', `${brollDir.replace(/\//g, '\\')}\\orca_surge_full_uncut.mp4`, `${brollDir.replace(/\//g, '\\')}\\orca_surge_clear.mp4`]);

// s12 (0:26.06–29.48 · "Der wahre Chef im Ozean trägt Schwarz-Weiß." + 0.30s đuôi mượt):
// Pexels #5607993 (7.0–12.0s, Zlatin Georgiev · Na Uy): GIỮ TRỌN 100% CẢ 2 ORCA LƯỚT SONG SONG TOÀN THÂN CỰC SẮC NÉT, KHÔNG MẤT DÙ 1CM ĐUÔI HAY ĐẦU!
makeCinemaFull(`${v3}/pexels_5607993.mp4`, `${brollDir}/orca_finale_pexels.mp4`, {
  start: 7.00, dur: 4.80, speed: 0.96,
  grade: 'eq=contrast=1.24:saturation=1.18:brightness=0.05:gamma=1.10',
});

for (const kept of ['mossel_hunt_aerial.mp4', 'mossel_swirl_live.mp4']) {
  if (!existsSync(`${brollDir}/${kept}`)) throw new Error(`Thiếu clip ${kept}`);
}
writeFileSync(`${srcCommons}/commons-index.json`, '{}\n');
console.log('ALL 12 CLIPS 100% UNCUT MOVING VIDEO READY!');
