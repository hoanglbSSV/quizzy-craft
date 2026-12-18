import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

const slug = 'quokka';
const output = `out/wilde-typen/${slug}/${slug}.js`;
const assignment = 'window.QUIZ_DATA = ';
const round = (n) => Math.round(n * 1000) / 1000;
const normalize = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';

// Cắt khoảng nghỉ thừa của VO & chuẩn bị nhạc gốc theo audio-edit.json
prepareAudio(slug);

// Tạo nhạc nền 2 phần (Pixabay):
// - 0:00 → 0:00.44: dành trống nhạc nền để âm thanh thật của con vật (hook-munch.wav) đập thẳng chặn vuốt.
// - 0:00.44 → cắt gắt tại mốc @Baby: nhịp vui tươi nhẹ (bluelike_u - Bubblegum Cute BGM)
// - Sau cú record_scratch (@Baby + 0.45s → hết bài): nhịp trầm/tinh nghịch curious sneaky beat (Sneaky Mischief @ 110 BPM)
function buildTwoPartMusic(startAtSec, cutAtSec) {
  const outDir = `out/wilde-typen/${slug}/audio`;
  mkdirSync(outDir, { recursive: true });
  const target = `${outDir}/music-mixed.mp3`;
  const happySrc = 'audio/bluelike_u-0-bubblegum-cute-bgm-271156.mp3';
  const sneakySrc = 'audio/wilde-typen/honigdachs/backgroundmusicmaster-sneaky-mischief-382647.mp3';
  const start = Math.max(0.2, round(startAtSec));
  const cut = Math.max(start + 0.8, round(cutAtSec));
  const happyDur = round(cut - start);
  const sneakyIn = round(cut + 0.45);
  const ratio = round(110 / 117.5);
  const fc = [
    `[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=0.25:end=${round(0.25 + happyDur)},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st=${round(happyDur - 0.06)}:d=0.06,volume=0.80,adelay=${Math.round(start * 1000)}:all=1[happy]`,
    `[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=0.19,asetpts=PTS-STARTPTS,atempo=${ratio},afade=t=in:d=0.12,adelay=${Math.round(sneakyIn * 1000)}:all=1[sneaky]`,
    `[happy][sneaky]amix=inputs=2:duration=longest:normalize=0,aresample=48000,asetpts=PTS-STARTPTS[out]`,
  ].join(';');
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error',
    '-i', happySrc, '-i', sneakySrc,
    '-filter_complex', fc, '-map', '[out]',
    '-ar', '48000', '-ac', '2', '-c:a', 'libmp3lame', '-q:a', '2', target,
  ], { stdio: 'inherit' });
  return target;
}

const rawFile = `scripts/wilde-typen/${slug}/words-raw.json`;
buildTwoPartMusic(0.44, 2.65);

function srtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const f = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${f}`;
}

function writeSrt(file, rawWords, jobs, cues, delta, maxEnd) {
  const entries = [];
  for (const job of jobs) {
    const cue = cues.find((c) => c.id === job.id);
    const heard = rawWords[job.id];
    const rawTokens = job.text.split(/\s+/);
    const tokens = [];
    for (const tok of rawTokens) {
      if (normalize(tok)) tokens.push(tok);
      else if (tokens.length) tokens[tokens.length - 1] += ' ' + tok;
    }
    const actual = heard.filter(({ w }) => normalize(w));
    const wanted = tokens.map(normalize);
    const found = actual.map(({ w }) => normalize(w));
    const scores = Array.from({ length: wanted.length + 1 }, () => new Uint16Array(found.length + 1));
    for (let i = wanted.length - 1; i >= 0; i--) {
      for (let j = found.length - 1; j >= 0; j--) {
        scores[i][j] = wanted[i] === found[j] ? 1 + scores[i + 1][j + 1] : Math.max(scores[i + 1][j], scores[i][j + 1]);
      }
    }
    const matches = new Map();
    for (let i = 0, j = 0; i < wanted.length && j < found.length;) {
      if (wanted[i] === found[j]) matches.set(i++, actual[j++]);
      else if (scores[i + 1][j] >= scores[i][j + 1]) i++;
      else j++;
    }
    const length = cue.end - cue.start;
    const words = tokens.map((text, i) => {
      const m = matches.get(i);
      if (m) return { text, start: round(m.s), end: round(Math.min(length, m.e)) };
      let l = i - 1, r = i + 1;
      while (l >= 0 && !matches.has(l)) l--;
      while (r < tokens.length && !matches.has(r)) r++;
      const from = matches.get(l)?.e ?? 0, to = matches.get(r)?.s ?? length;
      const step = Math.max(0, to - from) / (r - l - 1);
      return { text, start: round(from + step * (i - l - 1)), end: round(from + step * (i - l - 0.15)) };
    });

    let buf = [];
    for (const [i, w] of words.entries()) {
      buf.push(w);
      const next = words[i + 1];
      const joined = buf.map((x) => x.text).join(' ');
      const endPunct = /[.?!:–—][”»“"]?$/.test(w.text);
      const commaBreak = /,$/.test(w.text) && joined.length >= 20;
      const tooLong = next && (joined.length + 1 + next.text.length > 42);
      if (next && !endPunct && !commaBreak && !tooLong) continue;
      entries.push({
        start: Math.max(0, cue.start + delta + buf[0].start),
        end: Math.min(maxEnd, cue.start + delta + buf.at(-1).end + 0.12),
        text: joined,
      });
      buf = [];
    }
  }
  for (let i = 0; i < entries.length - 1; i++) {
    entries[i].end = Math.min(entries[i].end, Math.max(entries[i].start + 0.2, entries[i + 1].start - 0.03));
  }
  const body = entries.map((e, i) => `${i + 1}\n${srtTime(e.start)} --> ${srtTime(e.end)}\n${e.text}\n`).join('\n');
  writeFileSync(file, body, 'utf8');
  return entries.length;
}

buildShort(slug, (mark, cues) => {
  const scenes = [];
  const cut = (start, bg, options = {}) => scenes.push({ start, bg, ...options });
  const cue = (id) => cues[id].start - 0.06;
  const pop = (at, parts, size = 128, y = 250, kicker = null) => ({ type: 'pop', at, parts, size, y, kicker });
  const sticker = (at, icon, title, sub, style = '') => ({ at, icon, title, sub, style, y: 1210 });

  // 0:00 – 0:05 · Hook chặn vuốt: âm thanh thật nhai lá 0:00 + Quokka cười ôm lá + punch-in tại "Baby"
  cut(0, 'smile_leaf', {
    focus: [0.52, 0.44], zoom: [1.02, 1.12],
    fx: [pop(0.24, [['WIRFT', 'w'], ['BABY WEG?!', '']], 132, 240)],
  });
  cut(mark('c01', 'Baby') - 0.06, 'smile_close', {
    focus: [0.50, 0.46], zoom: [1.04, 1.16],
    fx: [pop(mark('c01', 'Baby') - 0.06, [['WIRFT', 'w'], ['BABY WEG?!', '']], 132, 1140)],
  });

  // 0:05 – 0:14 · Phá vỡ ảo tưởng (cắt cảnh ~2s): ăn lá, selfie Rottnest Island, giải phẫu khuôn mặt
  cut(cue('c02'), 'quokka_forest', {
    from: 0.4, focus: [0.46, 0.46], zoom: [1.02, 1.09],
  });
  cut(mark('c02', 'glücklichste') - 0.14, 'selfie_real', {
    focus: [0.46, 0.50], zoom: [1.02, 1.14],
    stickers: [sticker(mark('c02', 'glücklichste') - 0.10, '📍', 'ROTTNEST ISLAND', 'Das berühmteste Grinsen Australiens.')],
  });
  cut(mark('c02', 'Doch') - 0.08, 'rottnest_bike', {
    focus: [0.48, 0.48], zoom: [1.02, 1.15],
    fx: [pop(mark('c02', 'Dauergrinsen') - 0.12, [['KEIN', 'w'], ['LÄCHELN', '']], 138, 245)],
  });
  cut(mark('c02', 'nichts') - 0.08, 'eat_side', {
    focus: [0.48, 0.45], zoom: [1.02, 1.14],
  });
  cut(mark('c02', 'einfach') - 0.10, 'face_sun', {
    focus: [0.48, 0.46], zoom: [1.04, 1.18],
    fx: [pop(mark('c02', 'Form') - 0.14, [['NUR', 'w'], ['ANATOMIE', '']], 136, 245)],
  });

  // 0:14 – 0:23 · Cú twist sinh tồn (COMEDY_DROP cắt trắng nhạc 0,4s ngay trước "Statt zu kämpfen...")
  cut(cue('c03'), 'fox_hunt', {
    from: 0.3, focus: [0.50, 0.50], zoom: [1.02, 1.10],
  });
  cut(mark('c03', 'hört') - 0.08, 'quokka_bush', {
    focus: [0.30, 0.46], zoom: [1.04, 1.16],
  });
  cut(mark('c03', 'Statt') - 0.04, 'quokka_ocean', {
    focus: [0.46, 0.46], zoom: [1.02, 1.14],
    fx: [pop(mark('c03', 'Statt') - 0.02, [['NOTFALL-PLAN:', 'w']], 104, 245)],
  });
  cut(mark('c03', 'Mutter') - 0.08, 'mother_joey', {
    focus: [0.64, 0.54], zoom: [1.02, 1.14],
    fx: [pop(mark('c03', 'Beutel') - 0.12, [['NOTFALL-PLAN:', 'w'], ['BEUTEL AUF', '']], 124, 235)],
  });
  cut(mark('c03', 'Junges') - 0.10, 'joey_pair', {
    focus: [0.50, 0.50], zoom: [1.04, 1.18],
    stickers: [sticker(mark('c03', 'fallen') - 0.15, '⚠️', 'BEUTEL GELOCKERT', 'Das Junge lenkt den Jäger ab.', 'alert')],
  });

  // 0:23 – 0:33 · Lý do lạnh lùng: kẻ săn mồi phân tâm, Quokka nhai lá bình thản
  cut(cue('c04'), 'fox_stalk', {
    from: 1.2, focus: [0.50, 0.50], zoom: [1.02, 1.09],
  });
  cut(mark('c04', 'Klingt') - 0.06, 'cold_stare', {
    focus: [0.50, 0.46], zoom: [1.04, 1.18],
  });
  cut(mark('c04', 'Ein') - 0.08, 'eat_calm', {
    focus: [0.36, 0.48], zoom: [1.02, 1.14],
    fx: [
      pop(mark('c04', 'neues') - 0.12, [['NEUES BABY ✓', 'g']], 114, 240),
    ],
  });
  cut(mark('c04', 'zweites') - 0.14, 'quokka_vert', {
    focus: [0.50, 0.46], zoom: [1.02, 1.15],
    fx: [
      pop(mark('c04', 'zweites') - 0.14, [['NEUES BABY ✓', 'g'], ['ZWEITES LEBEN ✗', 'r']], 106, 235),
    ],
  });

  // 0:33 – 0:38 · Câu đùa chốt cuối (COMEDY_DROP cắt trắng nhạc 0,4s ngay trước "Immerhin...") + Loop mượt
  cut(cue('c05'), 'curious_wide', {
    focus: [0.32, 0.46], zoom: [1.02, 1.14],
  });
  cut(mark('c05', 'Würdest') - 0.08, 'smile_leaf', {
    focus: [0.52, 0.44], zoom: [1.02, 1.12],
    fx: [pop(mark('c05', 'Selfie') - 0.14, [['SELFIE ODER', 'w'], ['NEIN? 👇', '']], 124, 245)],
  });

  return { scenes, sfx: [] };
});

// Hậu xử lý pipeline audio mới cho Quokka:
// 1. Dịch toàn bộ thoại +0.20s (c01 bắt đầu tại 0.44s) để nhường 0:00.00–0:00.44 cho âm thanh thật (hook-munch.wav) đập thẳng chặn vuốt.
// 2. Tạo nhạc nền 2 phần (vào từ 0.44s sau tiếng nhai lá, cắt gắt tại @Baby kèm record_scratch, sang Sneaky Mischief 110 BPM).
// 3. Giữ 2 COMEDY_DROP cắt trắng nhạc 0,4s ngay trước câu twist (c03 @Statt) và câu đùa chốt cuối (c05 @Immerhin).
// 4. Xuất bắt buộc phụ đề mềm .de.srt khớp timeline cuối; tắt phụ đề cứng để thoáng khung hình.
const rendered = readFileSync(output, 'utf8').trim();
const data = JSON.parse(rendered.slice(assignment.length, -1));
const delta = 0.20; // build-short đặt c01.start = 0.24 → sau +0.20 là 0.44s (ngay sau tiếng nhai lá 0:00)
const rawWords = JSON.parse(readFileSync(rawFile, 'utf8'));
const vl = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const jobs = [...vl.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)]
  .map(([, id, text]) => ({ id, text: text.trim() }));

const c01 = data.doc.cues.find((c) => c.id === 'c01');
const c05 = data.doc.cues.find((c) => c.id === 'c05');
const tightTotal = round(c05.end + delta + 0.18);

const voiceStart = round(c01.start + delta);
const babyRaw = (rawWords.c01 || []).find((x) => normalize(x.w) === 'baby');
const babyAt = babyRaw ? round(voiceStart + babyRaw.s) : 2.6;
const musicFile = buildTwoPartMusic(voiceStart, babyAt);

const srtFile = `out/wilde-typen/${slug}/${slug}.de.srt`;
const srtCount = writeSrt(srtFile, rawWords, jobs, data.doc.cues, delta, tightTotal);
data.doc.captions = [];

for (const c of data.doc.cues) {
  c.start = round(c.start + delta);
  c.end = round(Math.min(tightTotal, c.end + delta));
}
for (const [i, s] of data.doc.shots.entries()) {
  s.start = i === 0 ? 0 : round(s.start + delta);
  s.end = i === data.doc.shots.length - 1 ? tightTotal : round(s.end + delta);
  s.graphic = 'wt-quokka';
  for (const f of s.params?.fx || []) {
    if (typeof f.at === 'number') f.at = round(f.at + delta);
  }
  for (const st of s.params?.stickers || []) {
    if (typeof st.at === 'number') st.at = round(st.at + delta);
  }
}
for (const s of data.audio.shortsSfx || []) s.t = round(s.t + delta);
for (const d of data.doc.comedyDrops || []) d.t = round(d.t + delta);

// Chèn âm thanh thật của con vật ngay 0:00 (trước khi giọng đọc cất lên ở 0.44s) + record_scratch ngay cú cắt nhạc @Baby
data.audio.shortsSfx = [
  { tag: 'animal_hook', file: 'audio/wilde-typen/quokka/hook-munch.wav', t: 0, db: -6 },
  { tag: 'record_scratch', file: 'assets/sfx/record_scratch.wav', t: babyAt, db: -17 },
  ...(data.audio.shortsSfx || []),
].sort((a, b) => a.t - b.t);

data.doc.total = tightTotal;
data.doc.profile.timing.fadeIn = 0;
data.doc.profile.timing.fadeOut = 0.08;
data.doc.scripts = [
  '../scripts/wilde-typen/graphics/wt-kit.js',
  '../scripts/wilde-typen/graphics/wt-stickers.js',
  '../scripts/wilde-typen/quokka/graphics.js',
];

data.audio.music.file = musicFile;
data.audio.music.fadeIn = 0.04;
data.audio.music.fadeOut = 0.14;
data.audio.music.filter = "volume='1':eval=frame";

writeFileSync(output, assignment + JSON.stringify(data) + ';\n');
console.log(`✔ Quokka (audio pipeline mới): ${tightTotal}s · VO vào @${voiceStart}s (sau hook-munch 0:00) · cắt nhạc @${babyAt}s · 2 COMEDY_DROP @${data.doc.comedyDrops.map((d) => d.t + 's').join(', ')} · ${srtCount} dòng SRT`);
