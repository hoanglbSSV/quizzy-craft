// Ghép "bed.wav" (nhạc nền một file, dài đúng bằng video) từ các file do chủ kênh cung cấp:
// ambient.mp3 lặp liền (crossfade) + musica-tension.mp3 ở phần mở đầu + musica-cierre.mp3 ở phần kết
// + một nhát từ sfx-crujido.mp3 đặt đúng chỗ "crujido" (cuối v01 và sau câu đầu của v22).
// Cần chạy SAU `doc.mjs compile` (đọc giờ cue từ out/documentary/fosa-marianas/fosa-marianas.js). Chạy lại nếu đổi giọng/thời lượng.
// node scripts/impossible-hour/fosa-marianas/build-bed.mjs
import { spawnSync } from 'child_process';
import { readFileSync, copyFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const SRC = join(ROOT, 'source/impossible-hour/fosa-marianas/source');
const OUT = join(ROOT, 'audio/documentary/fosa-marianas/bed.wav');
const data = (() => { const w = {}; new Function('window', readFileSync(join(ROOT, 'out/documentary/fosa-marianas/fosa-marianas.js'), 'utf8'))(w); return w.QUIZ_DATA.doc; })();
const cue = Object.fromEntries(data.cues.map((c) => [c.id, c]));
const T = data.total;
const r = (x) => Math.round(x * 1000) / 1000;

// Chỉnh ở đây: mức (dB) cho từng lớp và vị trí các điểm nhấn
const AMB_DB = -15;                   // ambient.mp3 gốc rất to (mean -11 dB)
const TEN = { from: r(cue.v03.start - 1), to: r(cue.intro.start), db: -5, fin: 5, fout: 7 };
const CIE = { from: r(cue.v43.start - 1.5), to: r(T), db: -6, fin: 4, fout: 8 };
const CRACK_SRC = [3.66, 4.08];       // nhát nứt to và gọn nhất trong sfx-crujido.mp3 (đo bằng volumedetect)
const CRACK_AT = [r(cue.v01.end + 0.25), r(cue.v22.start + 2.65)]; // v22: nghỉ 2.55–3.11s sau "…se oyó ese crujido."
const CRACK_DB = -3;

for (const f of ['ambient.mp3', 'musica-tension.mp3', 'musica-cierre.mp3', 'sfx-crujido.mp3']) if (!existsSync(join(SRC, f))) { console.error('Thiếu', f); process.exit(1); }
const st = 'aresample=48000,aformat=channel_layouts=stereo';
const seg = (lab, from, to, db, fin, fout) => `${lab}atrim=0:${r(to - from)},asetpts=PTS-STARTPTS,volume=${db}dB,afade=t=in:d=${fin},afade=t=out:st=${r(to - from - fout)}:d=${fout},adelay=${Math.round(from * 1000)}|${Math.round(from * 1000)}`;
const crackLen = CRACK_SRC[1] - CRACK_SRC[0];
const fc = [
  `[0:a]${st},asplit[a1][a2]`,
  `[a1][a2]acrossfade=d=10,atrim=0:${r(T)},asetpts=PTS-STARTPTS,volume=${AMB_DB}dB[amb]`,
  `[1:a]${st},${seg('', TEN.from, TEN.to, TEN.db, TEN.fin, TEN.fout)}[ten]`,
  `[2:a]${st},${seg('', CIE.from, CIE.to, CIE.db, CIE.fin, CIE.fout)}[cie]`,
  `[3:a]${st},atrim=${CRACK_SRC[0]}:${CRACK_SRC[1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st=${r(crackLen - 0.15)}:d=0.15,volume=${CRACK_DB}dB,asplit[k1][k2]`,
  `[k1]adelay=${Math.round(CRACK_AT[0] * 1000)}|${Math.round(CRACK_AT[0] * 1000)}[ka]`,
  `[k2]adelay=${Math.round(CRACK_AT[1] * 1000)}|${Math.round(CRACK_AT[1] * 1000)}[kb]`,
  `[amb][ten][cie][ka][kb]amix=inputs=5:duration=longest:normalize=0,atrim=0:${r(T)},alimiter=limit=0.95[out]`,
].join(';');
mkdirSync(dirname(OUT), { recursive: true });
const args = ['-v', 'error', '-y', '-i', join(SRC, 'ambient.mp3'), '-i', join(SRC, 'musica-tension.mp3'), '-i', join(SRC, 'musica-cierre.mp3'), '-i', join(SRC, 'sfx-crujido.mp3'),
  '-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le', OUT];
const p = spawnSync(process.env.FFMPEG_PATH || 'ffmpeg', args, { stdio: 'inherit' });
if (p.status !== 0) process.exit(p.status || 1);
console.log(`bed.wav ${T}s | tension ${TEN.from}→${TEN.to} | cierre ${CIE.from}→${CIE.to} | nứt tại ${CRACK_AT.join(', ')}`);
