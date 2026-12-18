import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';
import { prepareAudio } from '../../tools/prepare-audio.mjs';

const slug = 'koala';
const output = `out/wilde-typen/${slug}/${slug}.js`;
const assignment = 'window.QUIZ_DATA = ';
const round = (n) => Math.round(n * 1000) / 1000;
const normalize = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// Chuẩn bị audio VO cắt lặng + nhạc nền cắt sát 0.19s lặng mở đầu để vòng lặp kín liền mạch.
prepareAudio(slug);
const musicRaw = `out/wilde-typen/${slug}/audio/music.mp3`;
const musicLoop = `out/wilde-typen/${slug}/audio/music-loop.mp3`;
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg';
if (!existsSync(musicLoop) || statSync(musicLoop).mtimeMs < statSync(musicRaw).mtimeMs) {
  execFileSync(ffmpeg, [
    '-y', '-loglevel', 'error', '-i', musicRaw,
    '-af', 'atrim=start=0.19,asetpts=PTS-STARTPTS',
    '-c:a', 'libmp3lame', '-q:a', '2', musicLoop,
  ], { stdio: 'inherit' });
}

// Định dạng timestamp SRT (HH:MM:SS,mmm) và xuất phụ đề mềm .de.srt khớp timeline cuối.
function srtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const f = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${f}`;
}

function writeSrt(file, rawWords, jobs, cues, shift, maxEnd) {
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
        start: Math.max(0, cue.start - shift + buf[0].start),
        end: Math.min(maxEnd, cue.start - shift + buf.at(-1).end + 0.12),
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
  const pop = (at, parts, size = 128, y = 240, kicker = null) => ({ type: 'pop', at, parts, size, y, kicker });
  const sticker = (at, icon, title, sub, style = '') => ({ at, icon, title, sub, style, y: 1210 });

  // 0:00 – 0:03 · Hook: Cận mặt Koala ngơ ngác + "LÄNGST AUSGESTORBEN?"
  cut(0, 'hook', {
    from: 0.4, focus: [0.34, 0.44], zoom: [1.03, 1.12],
    fx: [pop(0.12, [['LÄNGST', 'w'], ['AUSGESTORBEN?', '']], 116, 235)],
  });
  cut(mark('c01', 'aussterben') - 0.12, 'eat_vert', {
    from: 2.2, focus: [0.50, 0.46], zoom: [1.02, 1.09],
    fx: [pop(mark('c01', 'aussterben') - 0.12, [['LÄNGST', 'w'], ['AUSGESTORBEN?', '']], 116, 235)],
  });

  // 0:03 – 0:12 · Nút thắt 1: Món ăn tự hủy + 20 giờ ngủ
  cut(cue('c02'), 'eat', { from: 0.4, focus: [0.56, 0.46], zoom: [1.02, 1.09] });
  cut(mark('c02', 'Das') - 0.08, 'leaf_toxic', {
    focus: [0.50, 0.50], zoom: [1.02, 1.18],
    fx: [pop(mark('c02', 'giftig') - 0.40, [['GIFTIG!', '']], 164, 250, 'EUKALYPTUS')],
  });
  cut(mark('c02', 'und') - 0.06, 'eat', { from: 6.4, focus: [0.55, 0.46], zoom: [1.06, 1.14] });
  cut(mark('c02', 'Seine') - 0.08, 'sleep_close', { from: 0.4, focus: [0.48, 0.46], zoom: [1.02, 1.10] });
  cut(mark('c02', '20') - 0.28, 'sleep_tree', {
    from: 2.0, focus: [0.52, 0.45], zoom: [1.04, 1.15],
    fx: [{ type: 'stat', at: mark('c02', '20') - 0.28, kicker: 'SCHLAF AM TAG', value: '20', unit: 'STD.' }],
  });

  // 0:12 – 0:22 · Nút thắt 2: Não nhẵn & lá trên đĩa
  cut(cue('c03'), 'thumb_face', { focus: [0.53, 0.48], zoom: [1.04, 1.16] });
  cut(mark('c03', 'Sein') - 0.08, 'stare', {
    focus: [0.50, 0.44], zoom: [1.02, 1.16],
    fx: [pop(mark('c03', 'glatt') - 0.30, [['FAST KOMPLETT', 'w'], ['GLATT.', '']], 118, 245, 'SEIN GEHIRN')],
  });
  cut(mark('c03', 'Legst') - 0.08, 'leaf_detached', {
    focus: [0.50, 0.52], zoom: [1.02, 1.16], label: 'Illustration',
    stickers: [sticker(mark('c03', 'Teller') - 0.25, '🍽️', 'AUF EINEM TELLER?', 'Erkennt er nicht als Essen.')],
  });
  cut(mark('c03', 'verhungert') - 0.30, 'thumb_goofy', {
    focus: [0.47, 0.48], zoom: [1.04, 1.18],
    fx: [pop(mark('c03', 'verhungert') - 0.30, [['VERHUNGERT!', '']], 132, 250)],
  });
  cut(mark('c03', 'er', 2) - 0.08, 'branch', {
    from: 1.0, focus: [0.36, 0.48], zoom: [1.02, 1.11],
    stickers: [sticker(mark('c03', 'Ast') - 0.30, '🌿', 'NUR AM AST', 'Sonst kein Futter.')],
  });

  // 0:22 – 0:31 · Cao trào: Baby Koala + COMEDY_DROP ngay chữ "Kot" + Starterpaket
  cut(cue('c04'), 'mother_vid', { from: 0.4, focus: [0.52, 0.50], zoom: [1.02, 1.10] });
  cut(mark('c04', 'Sie') - 0.08, 'joey_back', { focus: [0.46, 0.44], zoom: [1.02, 1.12] });
  cut(mark('c04', 'speziellen') - 0.06, 'joey_back', {
    focus: [0.34, 0.48], zoom: [1.12, 1.22],
    fx: [pop(mark('c04', 'Kot') - 0.40, [['SPEZIELLER', 'w'], ['KOT.', '']], 128, 1080)],
  });
  cut(mark('c04', 'Klingt') - 0.08, 'eat_vert', { from: 9.0, focus: [0.50, 0.48], zoom: [1.02, 1.09] });
  cut(mark('c04', 'ihr') - 0.08, 'mother_joey', {
    focus: [0.50, 0.48], zoom: [1.02, 1.14],
    stickers: [sticker(mark('c04', 'Starterpaket') - 0.30, '🦠', 'STARTERPAKET', 'Darmbakterien gegen das Gift.')],
  });

  // 0:31 – 0:39 · Punchline + Loop kín (nhịp cắt 1,6–2,1s, cắt dứt khoát ngay sau "denn")
  cut(cue('c05'), 'cling', {
    from: 1.5, focus: [0.48, 0.50], zoom: [1.02, 1.10],
    fx: [pop(mark('c05', 'Kein') - 0.05, [['KEIN PLAN.', 'w'], ['KEIN TEMPO.', '']], 116, 245)],
  });
  cut(mark('c05', 'null') - 0.08, 'sleep_tree', {
    from: 24.0, focus: [0.52, 0.46], zoom: [1.05, 1.16],
  });
  cut(mark('c05', 'und') - 0.08, 'climb_turn', {
    from: 1.0, focus: [0.52, 0.45], zoom: [1.02, 1.10],
    fx: [pop(mark('c05', 'seit') - 0.15, [['SEIT MILLIONEN', 'w'], ['JAHREN.', '']], 114, 245)],
  });
  cut(mark('c05', 'Ein') - 0.08, 'climb_turn', {
    from: 9.0, focus: [0.52, 0.45], zoom: [1.06, 1.16],
  });

  return { scenes, sfx: [] };
});

// Hậu xử lý riêng tập Koala:
// 1. Dịch timeline -0.20s để VO bắt đầu ngay 0.04s (loop kín không khựng đầu).
// 2. Cắt sát total ngay sau chữ "denn" (+0.07s đuôi chữ n) & tắt fade đen cuối video.
// 3. Phụ đề 2–3 từ/nhịp + nhạc vào ngay từ 0.0s dùng bản đã cắt silence đầu.
const rendered = readFileSync(output, 'utf8').trim();
const data = JSON.parse(rendered.slice(assignment.length, -1));
const shift = 0.20;
const rawWords = JSON.parse(readFileSync(`scripts/wilde-typen/${slug}/words-raw.json`, 'utf8'));
const vl = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const jobs = [...vl.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)]
  .map(([, id, text]) => ({ id, text: text.trim() }));

// Tính mốc kết thúc sát đuôi c05 (ngay sau chữ "denn", không tràn âm thanh)
const c05 = data.doc.cues.find((c) => c.id === 'c05');
const tightTotal = round(c05.end - shift);

// Xuất phụ đề mềm .de.srt bắt buộc khớp timeline cuối (tắt phụ đề cứng trên hình để không che con vật).
const srtFile = `out/wilde-typen/${slug}/${slug}.de.srt`;
const srtCount = writeSrt(srtFile, rawWords, jobs, data.doc.cues, shift, tightTotal);
data.doc.captions = [];

// Dịch toàn bộ mốc trên timeline
for (const c of data.doc.cues) {
  c.start = round(Math.max(0, c.start - shift));
  c.end = round(Math.min(tightTotal, c.end - shift));
}
for (const [i, s] of data.doc.shots.entries()) {
  s.start = i === 0 ? 0 : round(Math.max(0, s.start - shift));
  s.end = i === data.doc.shots.length - 1 ? tightTotal : round(Math.max(0, s.end - shift));
  s.graphic = 'wt-koala';
  for (const f of s.params?.fx || []) {
    if (typeof f.at === 'number') f.at = round(Math.max(0, f.at - shift));
  }
  for (const st of s.params?.stickers || []) {
    if (typeof st.at === 'number') st.at = round(Math.max(0, st.at - shift));
  }
}
for (const s of data.audio.shortsSfx || []) s.t = round(Math.max(0, s.t - shift));
for (const d of data.doc.comedyDrops || []) d.t = round(Math.max(0, d.t - shift));

data.doc.total = tightTotal;
data.doc.profile.timing.fadeIn = 0;
data.doc.profile.timing.fadeOut = 0;
data.doc.scripts = [
  '../scripts/wilde-typen/graphics/wt-kit.js',
  '../scripts/wilde-typen/graphics/wt-stickers.js',
  '../scripts/wilde-typen/koala/graphics.js',
];

// Nhạc nền chạy ngay từ 0.00s, fade cuối cực ngắn (0.06s) cho loop kín
data.audio.music.file = musicLoop;
data.audio.music.fadeIn = 0.04;
data.audio.music.fadeOut = 0.06;
data.audio.music.filter = "volume='1':eval=frame";

writeFileSync(output, assignment + JSON.stringify(data) + ';\n');
console.log(`✔ Loop kín Koala: ${tightTotal}s · ${data.doc.shots.length} cảnh · không phụ đề cứng · ${srtCount} dòng SRT (${srtFile}) · ${(data.audio.shortsSfx?.length ?? 0)} SFX · ${(data.doc.comedyDrops?.length ?? 0)} COMEDY_DROP`);
