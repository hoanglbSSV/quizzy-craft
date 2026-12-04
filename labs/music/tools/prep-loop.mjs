// Clip nền 10 s -> chuỗi khung JPEG 1920x1080 lặp liền mạch (xoá watermark sao Flow, crossfade đuôi vào đầu).
// Chu kỳ lặp = độ dài clip - thời gian crossfade. Ghi frames/period vào manifest.
// Dùng: node labs/music/tools/prep-loop.mjs [slug] [--xfade=1.5]
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { ROOT, loadManifest } from './common.mjs';

const args = process.argv.slice(2), slug = args.find((a) => !a.startsWith('--')) || 'violent-storm';
const X = Number((args.find((a) => a.startsWith('--xfade=')) || '--xfade=1.5').split('=')[1]);
const man = loadManifest(slug);
const src = resolve(ROOT, man.art.loop.source || 'source/video music/hero violet storm.mp4');
const dir = resolve(ROOT, man.art.loop.dir);
const probe = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=r_frame_rate,duration,nb_read_frames,width,height', '-of', 'json', src]).stdout).streams[0];
const [n, d] = probe.r_frame_rate.split('/').map(Number), fps = n / d, L = Number(probe.duration), P = +(L - X).toFixed(4);
console.log(`clip ${probe.width}x${probe.height} ${fps}fps ${L}s (${probe.nb_read_frames} khung) -> chu kỳ lặp ${P}s, crossfade ${X}s`);
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
const wm = man.art.loop.delogo;                                // vùng watermark (toạ độ nguồn): "x:y:w:h"
const vf = `[0:v]${wm ? `delogo=${wm.replace(/(\d+):(\d+):(\d+):(\d+)/, 'x=$1:y=$2:w=$3:h=$4')},` : ''}scale=1920:1080:flags=lanczos,split=2[a][b];` +
  `[a]trim=start=0:end=${P},setpts=PTS-STARTPTS[main];` +
  `[b]trim=start=${P}:end=${L},setpts=PTS-STARTPTS,format=yuva420p,fade=t=out:st=0:d=${X}:alpha=1[tail];` +
  `[main][tail]overlay=eof_action=pass,format=yuvj420p[o]`;
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-an', '-filter_complex', vf, '-map', '[o]', '-r', String(fps), '-q:v', '2', join(dir, '%04d.jpg')]);
if (r.status !== 0) throw new Error(String(r.stderr));
const frames = readdirSync(dir).filter((f) => f.endsWith('.jpg')).length;
console.log(`✔ ${frames} khung (kỳ vọng ${Math.round(P * fps)})`);
const mp = join(ROOT, 'labs/music/data', slug, 'manifest.json'), m = JSON.parse(readFileSync(mp, 'utf8'));
Object.assign(m.art.loop, { fps, frames, period: frames / fps, xfade: X });
writeFileSync(mp, JSON.stringify(m, null, 2) + '\n');
