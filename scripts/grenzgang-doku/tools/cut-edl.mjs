// Cắt các phân đoạn EDL từ video nguồn thô cho 1 tập Grenzgang Doku.
//   node scripts/grenzgang-doku/tools/cut-edl.mjs <slug> [--force]
// - Luôn dùng -an (tắt 100% âm thanh gốc).
// - Re-encode H.264 keyframe dày (-g 10 -bf 0) để Puppeteer seek khung hình chính xác tuyệt đối ở 60fps.
// - Chuẩn hóa 1080x1920, màu bt709, có thể trim thêm 0.3s đệm ở đuôi (nếu đủ) để chống hụt khung khi timeline co giãn nhẹ.
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, extname, join } from 'node:path';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const force = args.includes('--force');
if (!slug) {
  console.error('Dùng: node scripts/grenzgang-doku/tools/cut-edl.mjs <slug> [--force]');
  process.exit(1);
}

const epPath = `scripts/grenzgang-doku/${slug}/episode.json`;
const ep = JSON.parse(readFileSync(epPath, 'utf8'));
const srcVideo = ep.sourceVideo;
if (!srcVideo || !existsSync(srcVideo)) {
  console.error(`✖ Không thấy video nguồn: ${srcVideo}`);
  process.exit(1);
}

const outDir = `images/grenzgang-doku/${slug}`;
const audioOutDir = `audio/grenzgang-doku/${slug}`;
mkdirSync(outDir, { recursive: true });
mkdirSync(audioOutDir, { recursive: true });

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';

function parseSec(v) {
  if (typeof v === 'number') return v;
  const parts = String(v).trim().split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return Number(v);
}

function hasAudioStream(file) {
  if (!file || !existsSync(file)) return false;
  const out = execFileSync(ffprobe, [
    '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', file,
  ]).toString().trim();
  return out.length > 0;
}

// Tìm nguồn raw audio nếu tập bật useRawAudio (ưu tiên rawAudioSource -> chính sourceVideo -> file audio rời cùng thư mục)
let rawAudioSrc = null;
if (ep.useRawAudio) {
  if (ep.rawAudioSource && hasAudioStream(ep.rawAudioSource)) {
    rawAudioSrc = ep.rawAudioSource;
  } else if (hasAudioStream(srcVideo)) {
    rawAudioSrc = srcVideo;
  } else {
    const dir = dirname(srcVideo);
    const audioExts = new Set(['.m4a', '.mp3', '.wav', '.opus', '.aac', '.flac', '.ogg']);
    const candidates = readdirSync(dir)
      .filter((f) => audioExts.has(extname(f).toLowerCase()))
      .map((f) => join(dir, f));
    rawAudioSrc = candidates.find((c) => hasAudioStream(c)) || null;
  }
  if (rawAudioSrc) {
    console.log(`✔ Nguồn raw audio: ${rawAudioSrc}`);
  } else {
    console.warn(`⚠ Video nguồn không có luồng âm thanh và chưa thấy file audio rời trong ${dirname(srcVideo)} — bỏ qua trích raw_sNN.wav.`);
  }
}

const srcDur = Number(execFileSync(ffprobe, [
  '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', srcVideo,
]).toString().trim());

console.log(`Nguồn: ${srcVideo} (${srcDur.toFixed(2)}s)`);

for (const shot of ep.shots) {
  const outFile = join(outDir, `${shot.id}.mp4`);
  const s0 = parseSec(shot.srcStart);
  const s1 = parseSec(shot.srcEnd);
  // Giữ thêm 1.5s đệm ở cuối clip gốc (nếu còn) để chịu được co giãn VO thực tế mà vẫn chạy tốc độ 1.0x
  const padTail = shot.padTail ?? 1.5;
  const clipDur = Math.min(srcDur - s0, (s1 - s0) + padTail);
  if (clipDur <= 0.2) throw new Error(`Đoạn ${shot.id} có độ dài không hợp lệ (${s0} → ${s1})`);

  const coarse = Math.max(0, s0 - 2);
  const fine = s0 - coarse;

  if (!existsSync(outFile) || force) {
    const vfParts = [
      'scale=1080:1920:force_original_aspect_ratio=increase',
      'crop=1080:1920',
      'setsar=1',
    ];
    if (ep.watermarkMask && existsSync(ep.watermarkMask)) {
      const maskPath = ep.watermarkMask.replace(/\\/g, '/').replace(/:/g, '\\:');
      vfParts.push(`removelogo=${maskPath}`);
    }
    vfParts.push('fps=30');
    const vf = vfParts.join(',');

    // Fast seek gần s0 rồi accurate trim bằng -ss sau -i cho khung hình chính xác tuyệt đối
    execFileSync(ffmpeg, [
      '-hide_banner', '-loglevel', 'error', '-y',
      '-ss', coarse.toFixed(3),
      '-i', srcVideo,
      '-ss', fine.toFixed(3),
      '-t', clipDur.toFixed(3),
      '-an',
      '-vf', vf,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '17',
      '-pix_fmt', 'yuv420p',
      '-g', '10', '-keyint_min', '10', '-bf', '0',
      '-movflags', '+faststart',
      outFile,
    ], { stdio: 'inherit' });

    const actual = Number(execFileSync(ffprobe, [
      '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', outFile,
    ]).toString().trim());
    console.log(`  ✔ ${outFile}  (${shot.srcStart} → ${shot.srcEnd}, +pad → ${actual.toFixed(2)}s, muted -an${ep.watermarkMask ? ', removelogo' : ''})`);
  } else {
    console.log(`  [skip] ${outFile}`);
  }

  // Trích âm thanh gốc (raw audio) khớp từng khung hình vào audio/grenzgang-doku/<slug>/raw_sNN.wav
  if (rawAudioSrc) {
    const rawWav = join(audioOutDir, `raw_${shot.id}.wav`);
    if (!existsSync(rawWav) || force) {
      execFileSync(ffmpeg, [
        '-hide_banner', '-loglevel', 'error', '-y',
        '-ss', coarse.toFixed(3),
        '-i', rawAudioSrc,
        '-ss', fine.toFixed(3),
        '-t', clipDur.toFixed(3),
        '-vn',
        '-af', 'highpass=f=60',
        '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
        rawWav,
      ], { stdio: 'inherit' });
      console.log(`    ↳ raw audio: ${rawWav}`);
    }
  }
}
console.log('Hoàn tất cắt toàn bộ phân đoạn EDL!');
