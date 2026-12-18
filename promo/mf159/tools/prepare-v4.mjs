// Chuẩn bị thoại, nhạc và clip chủ shop cho bản MF159 v4.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const window = {};
vm.runInNewContext(readFileSync(path.join(root, 'v4/mf159-v4.js'), 'utf8'), { window });
const { total, cuts } = window.MF4;

const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
function render(args) {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(result.error?.message || `ffmpeg kết thúc với mã ${result.status}`);
}

const voiceDir = path.join(root, 'audio/vo-v4');
mkdirSync(voiceDir, { recursive: true });
for (const id of Object.keys(window.MF4.vo)) {
  render(['-i', path.join(root, 'audio/vo-v3', `${id}.wav`), '-af', 'atempo=1.06', path.join(voiceDir, `${id}.wav`)]);
}

// Cùng nguồn và mốc đầu câu nhạc (phách 64) với Video 1. Drop theo câu giới thiệu SIM.
const tempo = 120 / 99.5;
const drop = cuts.sol;
const sourceStart = 0.72 + (64 - drop * 2) * (60 / 99.5) - 0.12;
const sourceDrop = sourceStart + drop * tempo;
const music = [
  `[0:a]aresample=48000,atrim=start=${sourceStart.toFixed(5)}:end=${sourceDrop.toFixed(5)},asetpts=PTS-STARTPTS,atempo=${tempo},lowpass=f=950:p=2,lowpass=f=1400,volume=1.6,afade=t=out:st=${drop - 0.35}:d=0.35,apad,atrim=duration=${drop}[intro]`,
  `[0:a]aresample=48000,atrim=start=${sourceDrop.toFixed(5)},asetpts=PTS-STARTPTS,atempo=${tempo},afade=t=in:d=0.015[drop]`,
  `[intro][drop]concat=n=2:v=0:a=1,atrim=duration=${total},volume=-6dB[out]`,
].join(';');
render(['-i', path.resolve(root, '../mobiwifi/audio/atlasaudio-digital-technology-617560.mp3'), '-filter_complex', music,
  '-map', '[out]', '-c:a', 'libmp3lame', '-q:a', '2', path.join(root, 'audio/music-v4.mp3')]);

// Nền xanh phẳng của shot chủ shop Video 1. Khung RGB ở trên, alpha ở dưới, như clip v3.
const clipDir = path.join(root, 'assets/clips-v4');
mkdirSync(clipDir, { recursive: true });
const mask = '[0:v]crop=1600:1080:0:0,format=rgba,colorkey=0x035B99:0.065:0.08,split[color][mask];' +
  '[color]format=rgb24[rgb];[mask]alphaextract,format=rgb24[a];[rgb][a]vstack,fps=30,format=yuv420p[out]';
render(['-i', path.join(root, 'assets/clips/shopwin.mp4'), '-an', '-filter_complex', mask, '-map', '[out]',
  '-c:v', 'libx264', '-preset', 'fast', '-crf', '15', '-g', '6', '-bf', '0', '-colorspace', 'bt709',
  '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', path.join(clipDir, 'shopwin.mp4')]);
console.log('Đã chuẩn bị thoại v4, music-v4.mp3 và clip shopwin đã tách nền.');
