// Helper chuẩn dựng clip 9:16 Cinema Frame cho các tập Wilde Typen (dùng trong prepare-media.mjs).
// - makeCinemaVideo: hỗ trợ start='auto' để tự quét Laplacian + frame-diff chọn đoạn sắc nét nhất (cấm cắt cứng start: 1.0).
// - makeCinemaPhotoMotion: BẮT BUỘC đặt hậu tố `_still.mp4` và gắn metadata `comment=wt-still-motion` để build-short.mjs & qa-check.mjs nhận diện tường minh.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { analyzeRawVideo, findFfmpeg } from '../../../documentary/tools/video-pool-utils.mjs';

export function makeCinemaVideo(src, dst, {
  start = 'auto',
  dur = 4.5,
  speed = 1.0,
  yPos = 622,
  grade = 'eq=contrast=1.10:saturation=1.16:brightness=0.02',
  force = false,
  blurThreshold = 55,
} = {}) {
  if (!force && existsSync(dst)) return { dst, start };
  const { ffmpeg } = findFfmpeg();

  let actualStart = start;
  if (start === 'auto' || start == null) {
    const analysis = analyzeRawVideo(src, { step: 1.0, windowDur: dur / speed, blurThreshold });
    actualStart = analysis.bestStart;
    if (analysis.bestWindow && analysis.bestWindow.minLap < blurThreshold) {
      console.warn(`  ! [Cảnh báo độ nét] ${src}: đoạn tốt nhất (start=${actualStart}s) vẫn có khung mờ minLap=${analysis.bestWindow.minLap} < ${blurThreshold}`);
    } else {
      console.log(`  [Auto-Start] ${src} -> start=${actualStart}s (minLap=${analysis.bestWindow?.minLap}, avgDiff=${analysis.bestWindow?.avgDiff})`);
    }
  }

  const pts = speed !== 1.0 ? `setpts=${(1 / speed).toFixed(4)}*PTS,` : '';
  const g = grade ? `${grade},` : '';
  const vf = [
    `[0:v]${pts}fps=30,${g}split=2[bg][fg]`,
    `[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:4,eq=brightness=-0.22:saturation=0.92[bgb]`,
    `[fg]scale=1080:608:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:608,unsharp=5:5:0.35:5:5:0.0[fgp]`,
    `[bgb][fgp]overlay=(W-w)/2:${yPos}[out]`,
  ].join(';');

  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-ss', String(actualStart), '-t', String(dur), '-i', src,
    '-an', '-filter_complex', vf, '-map', '[out]',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-metadata', 'comment=wt-cinema-video', dst,
  ], { stdio: 'inherit' });
  console.log(`✔ VIDEO CINEMA (start=${actualStart}s) -> ${dst}`);
  return { dst, start: actualStart };
}

export function makeCinemaPhotoMotion(src, dst, {
  dur = 3.2,
  yPos = 622,
  zStart = 1.0,
  zEnd = 1.11,
  panX = 0,
  panY = 0,
  grade = 'eq=contrast=1.08:saturation=1.15:brightness=0.02',
  force = false,
} = {}) {
  // Bắt buộc hậu tố `_still.mp4` để gỡ hoàn toàn điểm mù ảnh tĩnh đội lốt MP4
  const finalDst = /_still\.mp4$/i.test(dst) ? dst : dst.replace(/\.mp4$/i, '_still.mp4');
  if (finalDst !== dst) {
    console.warn(`  ! [Chuẩn hóa tên STILL] Đổi "${dst}" -> "${finalDst}" (bắt buộc hậu tố _still.mp4)`);
  }
  if (!force && existsSync(finalDst)) return { dst: finalDst, sourceKind: 'still-motion' };

  const { ffmpeg } = findFfmpeg();
  const frames = Math.ceil(dur * 30);
  const zExpr = zEnd >= zStart
    ? `min(${zEnd},${zStart}+${(zEnd - zStart).toFixed(4)}*on/${frames})`
    : `max(${zEnd},${zStart}-${(zStart - zEnd).toFixed(4)}*on/${frames})`;
  const xExpr = panX === 0 ? 'iw/2-(iw/zoom/2)' : `iw/2-(iw/zoom/2)+(${panX}*(on/${frames}-0.5))`;
  const yExpr = panY === 0 ? 'ih/2-(ih/zoom/2)' : `ih/2-(ih/zoom/2)+(${panY}*(on/${frames}-0.5))`;
  const vf = [
    `[0:v]${grade},split=2[bg0][fg0]`,
    `[bg0]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=28:4,eq=brightness=-0.24:saturation=0.90,loop=-1:size=1:start=0,trim=duration=${dur},fps=30[bgb]`,
    `[fg0]scale=1280:-1:flags=lanczos,zoompan=z='${zExpr}':x='${xExpr}':y='${yExpr}':d=${frames}:s=1080x608:fps=30,unsharp=5:5:0.35:5:5:0.0[fgp]`,
    `[bgb][fgp]overlay=(W-w)/2:${yPos}:shortest=1[out]`,
  ].join(';');

  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-i', src,
    '-an', '-filter_complex', vf, '-map', '[out]',
    '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-metadata', 'comment=wt-still-motion', finalDst,
  ], { stdio: 'inherit' });
  console.log(`✔ STILL MOTION -> ${finalDst}`);
  return { dst: finalDst, sourceKind: 'still-motion' };
}
