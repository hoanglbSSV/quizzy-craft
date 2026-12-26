// Đóng khung 8 clip hành vi hiếm (ev_*.mp4) vào canvas 1920x1080 (vị trí x=84, y=174, 1180x664)
// để documentary/player.js seek deterministic 100% và giữ hình sắc nét không bị mờ do upscale!
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const BROLL = 'images/documentary/nilpferd-panzer-afrikas/broll';
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
const names = [
  'ev_uw_walk', 'ev_uw_jog',
  'ev_poop_spray', 'ev_poop_tobu',
  'ev_melon_toss', 'ev_melon_pov',
  'ev_croc_panic', 'ev_croc_chew',
];

for (const name of names) {
  const src = join(BROLL, `${name}.mp4`);
  const dst = join(BROLL, `${name}_framed.mp4`);
  if (!existsSync(src)) { console.warn(`! Missing ${src}`); continue; }
  if (existsSync(dst)) continue;
  console.log(`[Frame 1920x1080] ${name}...`);
  execFileSync(ffmpeg, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'lavfi', '-i', 'color=c=#070e17:s=1920x1080:r=30',
    '-i', src,
    '-filter_complex',
    '[1:v]scale=1180:664:flags=lanczos,setsar=1[fg];[0:v][fg]overlay=84:174:shortest=1,format=yuv420p[out]',
    '-map', '[out]', '-an', '-c:v', 'libx264', '-crf', '18', '-preset', 'fast', '-movflags', '+faststart', dst,
  ]);
}
console.log('ALL EVIDENCE FRAMES READY!');
