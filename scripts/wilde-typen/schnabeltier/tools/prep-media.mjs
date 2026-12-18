import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const out = 'out/wilde-typen/schnabeltier';
const clips = JSON.parse(readFileSync('scripts/wilde-typen/schnabeltier/clips.json', 'utf8'));
const filters = [
  '[0:v]fps=30,setsar=1,split[back][front]',
  '[back]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=12:2,scale=1080:1920,eq=brightness=-0.18[blur]',
  '[front]scale=992:-2,setsar=1[frame]',
  '[blur][frame]overlay=(W-w)/2:(H-h)/2:shortest=1',
].join(';');
mkdirSync(out, { recursive: true });
for (const [id, clip] of Object.entries(clips)) {
  if (existsSync(clip.file)) continue;
  const cache = `${out}/${clip.cache}`;
  if (!existsSync(cache)) {
    const res = await fetch(clip.download, { headers: { 'User-Agent': 'WildeTypen/1.0 (editorial media retrieval)' } });
    if (!res.ok) throw new Error(`Commons ${id}: HTTP ${res.status}`);
    await pipeline(Readable.fromWeb(res.body), createWriteStream(`${cache}.part`));
    renameSync(`${cache}.part`, cache);
  }
  mkdirSync(dirname(clip.file), { recursive: true });
  const temp = clip.file.replace(/\.mp4$/, '.part.mp4');
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
    '-filter_complex_threads', '2', '-ss', String(clip.from), '-i', cache, '-t', String(clip.length),
    '-filter_complex', filters, '-an', '-c:v', 'libx264', '-threads', '4', '-preset', 'fast',
    '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', temp], { stdio: 'inherit' });
  renameSync(temp, clip.file);
  console.log(`Đã chuẩn bị ${clip.file}`);
}
