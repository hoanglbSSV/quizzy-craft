import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { bpm, cut, total } from '../sfinance-hue.js';

// House Fest – Alejandro Magaña (A. M.), Mixkit Stock Music Free License.
const source = 'https://assets.mixkit.co/music/113/113.mp3';
const folder = 'out/sfinance-hue-v2/music';
const original = `${folder}/house-fest-source.mp3`;
const output = `${folder}/house-fest-cut.mp3`;

await mkdir(folder, { recursive: true });
if (!existsSync(original)) {
  const response = await fetch(source, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Mixkit trả về HTTP ${response.status}.`);
  await writeFile(`${original}.part`, Buffer.from(await response.arrayBuffer()));
  await rename(`${original}.part`, original);
}

// Đo nhịp kick từ audio. Mốc drop gốc 15,52s sẽ rơi đúng giây 3 sau khi cắt và co nhịp.
const tempo = bpm / 124;
const sourceStart = 15.52 - cut.team * tempo;
const introVolume = "volume='if(lt(t,2.65),0.68,if(lt(t,2.98),0.68-0.46*(t-2.65)/0.33,1))':eval=frame";
execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y', '-ss', sourceStart.toFixed(6), '-i', original,
  '-af', `atempo=${tempo.toFixed(8)},${introVolume}`, '-t', String(total),
  '-map_metadata', '-1', '-b:a', '192k', output,
]);
console.log(output);
