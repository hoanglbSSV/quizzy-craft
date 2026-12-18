// Chuẩn bị tài nguyên cho promo/mf159 từ source/Mobifone Vid 2/ (chạy lại được, ghi đè):
//  • 11 clip nhân vật (AI, 1920×1080 24fps) → assets/clips/<id>.mp4:
//    – khử watermark ✦ (ngôi sao trắng bán trong suốt, tâm ≈ 1740,900) bằng ĐẢO PHÉP TRỘN ALPHA: ước lượng bản đồ alpha của ngôi sao
//      từ clip nền phẳng "End Frame CTA" (nền xanh #0659B1), rồi C = (I − a·255)/(1 − a) trên mọi clip → không để lại vệt mờ như delogo;
//    – bỏ tiếng, GOP 6 khung không B-frame để seek theo đồng hồ ảo nhanh + chính xác. (*.mp4 không vào git → chạy lại script này trên máy mới.)
//  • sim 5g.png (2730×1536, nền trong) → assets/sim-5g.png cắt sát vùng alpha, rộng 1400px.
// Chạy từ gốc repo: node promo/mf159/tools/prep-assets.mjs   (cần ffmpeg + python có Pillow)
//   Chỉ dựng lại vài clip (vd clip hỏng do bị ngắt): node promo/mf159/tools/prep-assets.mjs study ride   (bỏ qua bước SIM)
import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SRC = join(ROOT, 'source', 'Mobifone Vid 2'), OUT = join(ROOT, 'promo', 'mf159', 'assets');
const TMP = join(ROOT, 'out', 'mf159-prep');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
mkdirSync(join(OUT, 'clips'), { recursive: true }); mkdirSync(TMP, { recursive: true });
const run = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr || r.error}`); return r.stdout; };

const CLIPS = {
  '1a': 'Shot 1A.mp4', '1b': 'Shot 1B.mp4', '1c': 'Shot 1C.mp4',
  shipper: 'Shipper kẹt xe.mp4', shop: 'Chủ shop xót tiền.mp4', student: 'Học sinh gián đoạn.mp4',
  hoitu: 'Hội tụ giải pháp.mp4', ride: 'Shot 6A - Shipper.mp4', study: 'Shot 6B - Học sinh.mp4',
  shopwin: 'Chủ shop & Giá.mp4', end: 'End Frame CTA.mp4',
};

// 1) bản đồ alpha của watermark: vùng 200×200 tại (1640,800) trên 9 khung của clip nền phẳng
const PX = 1640, PY = 800, PS = 200, ALPHA = join(TMP, 'wm-alpha.png');
const frames = [0.3, 0.8, 1.3, 1.8, 2.3, 2.8, 3.3, 3.8, 4.4].map((s, i) => {
  const f = join(TMP, `wm${i}.png`);
  run(ffmpeg, ['-y', '-loglevel', 'error', '-ss', String(s), '-i', join(SRC, CLIPS.end), '-frames:v', '1', '-vf', `crop=${PS}:${PS}:${PX}:${PY}`, f]);
  return f;
});
const py = `
from PIL import Image
import json, statistics
fs=[Image.open(f).convert('RGB') for f in json.loads(r'''${JSON.stringify(frames)}''')]
S=${PS}; acc=[[0.0]*S for _ in range(S)]
for im in fs:
  px=im.load()
  border=[px[x,y] for x in range(S) for y in (0,1,S-2,S-1)]+[px[x,y] for y in range(S) for x in (0,1,S-2,S-1)]
  C=[statistics.median(p[c] for p in border) for c in range(3)]
  for y in range(S):
    for x in range(S):
      p=px[x,y]; num=0; den=0
      for c in range(2):                       # R, G: dải (255-C) rộng → ít nhiễu
        w=255-C[c]; num+=(p[c]-C[c]); den+=w
      acc[y][x]+=max(0.0,num/den)/len(fs)
out=Image.new('RGB',(1920,1080),(0,0,0)); po=out.load(); amax=0
for y in range(S):
  for x in range(S):
    a=acc[y][x]; a=0 if a<0.035 else min(a,0.6); amax=max(amax,a)
    v=round(a*255); po[${PX}+x,${PY}+y]=(v,v,v)
out.save(r'${ALPHA}'); print('alpha max %.3f'%amax)
`;
console.log('watermark', run('python', ['-c', py]).trim());

// 2) clip: C = (I − B)/(1 − B/255), B = alpha·255 (làm trong RGB phẳng gbrp)
const ONLY = process.argv.slice(2);
for (const [id, file] of Object.entries(CLIPS)) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  const src = join(SRC, file);
  if (!existsSync(src)) { console.error('✖ thiếu', file); process.exitCode = 1; continue; }
  const fc = `[0:v]format=gbrp[a];[1:v]format=gbrp[b];[a][b]blend=all_expr='clip((A-B)/max(1-B/255\\,0.2)\\,0\\,255)':shortest=1,format=yuv420p[v]`;
  try {
    run(ffmpeg, ['-y', '-loglevel', 'error', '-i', src, '-loop', '1', '-i', ALPHA, '-filter_complex', fc, '-map', '[v]', '-an',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-g', '6', '-bf', '0', '-r', '24', '-movflags', '+faststart', join(OUT, 'clips', `${id}.mp4`)]);
    console.log(`✔ clips/${id}.mp4  ← ${file}`);
  } catch (e) { console.error(`✖ ${file}: ${e.message}`); process.exitCode = 1; }
}

// 3) SIM 5G cắt sát
if (!ONLY.length) {
const pySim = `
from PIL import Image
im = Image.open(r'${join(SRC, 'sim 5g.png')}').convert('RGBA')
bb = im.split()[3].point(lambda v: 255 if v > 16 else 0).getbbox()
im = im.crop(bb); w = 1400; im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
im.save(r'${join(OUT, 'sim-5g.png')}', optimize=True); print('✔ sim-5g.png bbox', bb, 'size', im.size)
`;
console.log(run('python', ['-c', pySim]).trim());
}
