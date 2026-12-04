// Dựng bản nhạc khớp video 290 s từ promo/xlink/audio/music.mp3 (bài gốc ngắn ~135 s) -> promo/xlink/audio/music-edit.mp3
//   node promo/xlink/tools/build-music.mjs
// Cấu trúc bài gốc (đo bằng phân tích phổ, xem XLINK_voice_script.md mục 6):
//   0–22.95 s : mở đầu/build, 22.95 s: DROP (kick+bass vào), 22.95–122.55 s: groove (55 ô nhịp, ~132 BPM), 122.55 s: nhát cuối rồi vang tàn đến 135 s.
// Cách dựng:
//   1. Đẩy mở đầu để DROP rơi đúng 35.0 s (khung quét tia sáng), phần trước đó lấp bằng đoạn 2–7 s (không kick) lặp lại.
//   2. Lặp groove theo đúng số ô nhịp để đủ dài, các mối nối cắt tại ranh giới ô nhịp (crossfade 80 ms).
//   3. Nhát cuối của bài rơi đúng lúc đọc "XLINK." (clip v39) -> cao trào trùng logo hiện; phần vang tàn chạy hết video.
//   4. Hạ nhẹ ở S4 (3:15–3:55) cho thân thiện, nâng dần ở S5 (build-up).
// Chạy lại script này SAU KHI chạy vo-durations.mjs (mốc v39 đổi theo thoại thật).
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { XL, loadTimeline } from './lib.mjs';

const SRC = join(XL, 'audio', 'music.mp3'), OUT = join(XL, 'audio', 'music-edit.mp3');
const DROP = 22.95, GEND = 122.55, SRC_LEN = 135.15, BARS = 55, B = (GEND - DROP) / BARS, L = GEND - DROP;
const D_OUT = 35.0, FILL = [2.0, 7.0], XF = 0.5, d = 0.08;
const T = loadTimeline();
const CLIMAX = T.byId.v39.at;                       // giây trong video mà nhát cuối phải rơi vào
const G = CLIMAX - D_OUT;                           // độ dài groove cần có
const nFull = 2;                                    // pass 1 (từ mở đầu) + pass 2 là 2 vòng groove đầy đủ
const R = G - nFull * L;
if (R < B * 4) { console.error('Groove quá ngắn so với số vòng, cần chỉnh lại script'); process.exit(1); }
const Rb = Math.round(R / B) * B;                   // đuôi: số ô nhịp nguyên
const Gp = nFull * L + Rb, f = Gp / G;              // hệ số tempo để khớp chính xác (rất nhỏ)
console.log(`DROP -> ${D_OUT}s | CLIMAX (v39) = ${CLIMAX}s | groove cần ${G.toFixed(2)}s = ${nFull}×${L.toFixed(2)} + đuôi ${Rb.toFixed(2)}s (${Math.round(R / B)} ô) | atempo ${f.toFixed(4)}`);
if (Math.abs(f - 1) > 0.02) console.warn('! atempo lệch > 2%: nghe có thể thấy đổi tempo');

// các đoạn nguồn, theo thứ tự phát. Nối bằng cắt thẳng tại ranh giới ô nhịp (fade 12 ms chống click); riêng chỗ chuyển từ đoạn lấp sang bài thật thì crossfade dài.
const introLen = D_OUT - (DROP - FILL[0]) / f;      // thời điểm (trong video) bắt đầu phát bài thật (sau khi chỉnh tempo)
const fillNeed = introLen + XF;
const fillOne = FILL[1] - FILL[0];
const nFill = Math.max(1, Math.ceil(fillNeed / fillOne));
const q = (a, b, fin, fout) => `atrim=start=${a.toFixed(3)}:end=${b.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${fin},afade=t=out:st=${(b - a - fout).toFixed(3)}:d=${fout}`;
const rest = [[FILL[0], GEND, XF, 0.012], [DROP, GEND, 0.012, 0.012], [GEND - Rb, SRC_LEN, 0.012, 0.012]];
const K = nFill + rest.length;
const filt = [`[0:a]aresample=48000,asplit=${K}${Array.from({ length: K }, (_, i) => `[s${i}]`).join('')}`];
for (let i = 0; i < nFill; i++) filt.push(`[s${i}]${q(FILL[0], FILL[1], 0.03, 0.03)}[f${i}]`);
filt.push(`${Array.from({ length: nFill }, (_, i) => `[f${i}]`).join('')}concat=n=${nFill}:v=0:a=1,atrim=end=${fillNeed.toFixed(3)},afade=t=out:st=${(fillNeed - XF).toFixed(3)}:d=${XF}[fl]`);
rest.forEach(([a, b, fi, fo], i) => filt.push(`[s${nFill + i}]${q(a, b, fi, fo)}[r${i}]`));
filt.push(`[r0][r1][r2]concat=n=3:v=0:a=1,atempo=${f.toFixed(5)},adelay=${Math.round(introLen * 1000)}|${Math.round(introLen * 1000)}[rs]`);
const dbExpr = '-4*clip((t-193.5)/2,0,1)+4*clip((t-234)/3,0,1)+1.5*clip((t-245)/30,0,1)';
filt.push(`[fl][rs]amix=inputs=2:normalize=0:duration=longest,volume='pow(10,(${dbExpr})/20)':eval=frame,atrim=0:293[out]`);

const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', filt.join(';'), '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '256k', OUT], { encoding: 'utf8' });
if (r.status !== 0) { console.error(r.stderr); process.exit(1); }
const p = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', OUT], { encoding: 'utf8' });
console.log(`✔ ${OUT}  (${Number(p.stdout).toFixed(1)}s)`);
