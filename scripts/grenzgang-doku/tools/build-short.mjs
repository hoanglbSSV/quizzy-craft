// Biên dịch 1 tập Grenzgang Doku (9:16, 60fps) -> payload JS + timeline JSON + phụ đề .de.srt bắt buộc.
//   node scripts/grenzgang-doku/tools/build-short.mjs <slug> [--align]
//   - --align: chạy Whisper (faster-whisper large-v3, de) để căn mốc từng từ vào words-raw.json.
//   - Xuất:
//       out/grenzgang-doku/<slug>/<slug>.timeline.json
//       out/grenzgang-doku/<slug>/<slug>.js          (dùng với --page=grenzgang/index.html)
//       out/grenzgang-doku/<slug>/<slug>.de.srt      (phụ đề SRT khớp timeline cuối)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const doAlign = args.includes('--align');

if (!slug) {
  console.error('Dùng: node scripts/grenzgang-doku/tools/build-short.mjs <slug> [--align]');
  process.exit(1);
}

const epDir = `scripts/grenzgang-doku/${slug}`;
const outDir = `out/grenzgang-doku/${slug}`;
const audioDir = `audio/grenzgang-doku/${slug}`;
mkdirSync(outDir, { recursive: true });

const ep = JSON.parse(readFileSync(`${epDir}/episode.json`, 'utf8'));
const clipDir = ep.clipDir || `images/grenzgang-doku/${slug}`;
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const round = (n) => Math.round(n * 1000) / 1000;

function mediaDuration(file) {
  if (!existsSync(file)) throw new Error(`Thiếu file media: ${file}`);
  const d = Number(execFileSync(ffprobe, [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ]).toString().trim());
  if (!(d > 0)) throw new Error(`Không đọc được thời lượng: ${file}`);
  return d;
}

// Đọc danh sách lời thoại từ voice-list.md
const md = readFileSync(`${epDir}/voice-list.md`, 'utf8');
const voiceBlocks = [...md.matchAll(/^### (v\d+)[^\n]*\n[\s\S]*?```\r?\n([\s\S]*?)\r?\n```/gm)]
  .map(([, id, text]) => ({ id, text: text.trim(), file: `${audioDir}/${id}.mp3` }));

if (!voiceBlocks.length) throw new Error(`Không thấy khối ### vNN trong ${epDir}/voice-list.md`);

const rawWordsPath = `${epDir}/words-raw.json`;
if (doAlign || !existsSync(rawWordsPath)) {
  const jobsFile = `${outDir}/align-jobs.json`;
  writeFileSync(jobsFile, JSON.stringify(voiceBlocks.map((b) => ({
    id: b.id, file: resolve(b.file), text: b.text,
  })), null, 2));
  const python = process.env.DOC_PYTHON || (process.platform === 'win32' ? 'py' : 'python3');
  execFileSync(python, [
    ...(python === 'py' ? ['-3.11'] : []),
    'documentary/tools/align.py', 'large-v3', ep.language || 'de', jobsFile, rawWordsPath,
  ], {
    stdio: 'inherit',
    env: { ...process.env, PYTHONUTF8: '1', DOC_ALIGN_PROMPT: '0' },
  });
}

const rawWords = JSON.parse(readFileSync(rawWordsPath, 'utf8'));

// Chuẩn hoá từ (DE + EN) để khớp Whisper (chỉ map số nguyên rõ nghĩa, tránh nhầm mạo từ "ein/eine/a")
const NUM_MAP = {
  null: '0', eins: '1', zwei: '2', drei: '3', vier: '4', fünf: '5',
  sechs: '6', sieben: '7', acht: '8', neun: '9', zehn: '10', zwanzig: '20', dreißig: '30',
  dreissig: '30', vierzig: '40', fünfzig: '50', sechzig: '60', siebzig: '70', achtzig: '80',
  neunzig: '90', hundert: '100', hundertdreißig: '130', hundertdreissig: '130', tausend: '1000',
  zero: '0', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8',
  nine: '9', ten: '10', twenty: '20', thirty: '30', forty: '40', fifty: '50', hundred: '100', thousand: '1000',
};

function normWord(w) {
  const s = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return NUM_MAP[s] || s;
}

function alignWords(text, heard, audioDur) {
  // Bỏ dấu gạch ngang đứng riêng như "–" khỏi token lời
  const tokens = text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t));
  const actual = heard.filter((x) => /[\p{L}\p{N}]/u.test(x.w));
  const wanted = tokens.map(normWord);
  const found = actual.map((x) => normWord(x.w));

  const dp = Array.from({ length: wanted.length + 1 }, () => new Uint16Array(found.length + 1));
  for (let i = wanted.length - 1; i >= 0; i--) {
    for (let j = found.length - 1; j >= 0; j--) {
      dp[i][j] = wanted[i] === found[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const matches = new Map();
  for (let i = 0, j = 0; i < wanted.length && j < found.length;) {
    if (wanted[i] === found[j]) matches.set(i++, actual[j++]);
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  return tokens.map((wordText, i) => {
    const m = matches.get(i);
    if (m) return { text: wordText, start: round(m.s), end: round(Math.min(audioDur, m.e)) };
    let l = i - 1, r = i + 1;
    while (l >= 0 && !matches.has(l)) l--;
    while (r < tokens.length && !matches.has(r)) r++;
    const from = matches.get(l)?.e ?? 0;
    const to = matches.get(r)?.s ?? audioDur;
    const step = Math.max(0, to - from) / (r - l - 1);
    return {
      text: wordText,
      start: round(from + step * (i - l - 1)),
      end: round(from + step * (i - l - 0.1)),
      estimated: true,
    };
  });
}

// 1. Căn mốc 2 đoạn thoại (hoặc N đoạn) theo silenceBreak trong episode.json
const v01IntroOffset = ep.voiceIntroOffset ?? 0.15;
const alignedBlocks = voiceBlocks.map((b) => {
  const dur = mediaDuration(b.file);
  const words = alignWords(b.text, rawWords[b.id] || [], dur);
  return { ...b, duration: round(dur), words };
});

const sb = ep.silenceBreak;
let cursor = v01IntroOffset;
let silenceWindow = null;

for (const block of alignedBlocks) {
  block.start = round(cursor);
  block.end = round(block.start + block.duration);
  block.speechEnd = round(block.start + (block.words.at(-1)?.end ?? block.duration));
  block.absWords = block.words.map((w) => ({
    ...w,
    start: round(block.start + w.start),
    end: round(block.start + w.end),
  }));

  if (sb && sb.afterVoice === block.id) {
    // Sau đoạn 1: nếu immediateAfterVoice=true thì vào thẳng khoảng lặng 2.5s ngay sau speechEnd;
    // ngược lại (EP01) giữ đủ khoảng thở cho shot đệm trước Shot 07
    const shot07Cfg = ep.shots.find((s) => s.id === sb.shotId);
    const s07Start = sb.immediateAfterVoice
      ? round(block.speechEnd + (sb.preGapSeconds ?? 0.12))
      : round(Math.max(shot07Cfg?.outStart ?? 15.5, block.speechEnd + (sb.preGapSeconds ?? 0.5) + 1.5));
    const s07End = round(s07Start + (sb.silenceDuration ?? 2.5));
    silenceWindow = {
      shotId: sb.shotId,
      start: s07Start,
      end: s07End,
      musicMuteDuration: sb.musicMuteDuration ?? 0.4,
      fullMute: !!sb.fullMute,
    };
    cursor = s07End;
  } else {
    cursor = block.end + 0.35;
  }
}

const blockMap = Object.fromEntries(alignedBlocks.map((b) => [b.id, b]));
const lastSpeechEnd = alignedBlocks.at(-1).speechEnd;
const zeroOutro = ep.zeroOutroSeconds ?? 0.15;
const TOTAL = round(lastSpeechEnd + zeroOutro);

// Tìm mốc tuyệt đối của 1 từ trong 1 cue thoại (có thể lọc từ sau minTime để bảo đảm thứ tự tăng dần)
function findWordTime(cueId, wordStr, occ = 1, minTime = -1) {
  const b = blockMap[cueId];
  if (!b) return null;
  const target = normWord(wordStr);
  const hits = b.absWords.filter((w) => normWord(w.text) === target && w.start >= minTime);
  return hits[occ - 1] || null;
}

// 2. Căn điểm cắt của 12 shot EDL khớp chính xác với câu thoại thật & giữ nguyên khoảng lặng 2.5s
const shotStarts = [];
for (let i = 0; i < ep.shots.length; i++) {
  const s = ep.shots[i];
  const prevStart = i > 0 ? shotStarts[i - 1] : -1;
  let st = s.outStart;
  if (i === 0) {
    st = 0;
  } else if (silenceWindow && s.id === silenceWindow.shotId) {
    st = silenceWindow.start;
  } else if (silenceWindow && typeof s.silentOffsetRatio === 'number') {
    st = round(silenceWindow.start + (silenceWindow.end - silenceWindow.start) * s.silentOffsetRatio);
  } else if (s.alignToVoiceStart && s.voiceCue && blockMap[s.voiceCue]) {
    st = round(blockMap[s.voiceCue].start);
  } else if (s.voiceCue && s.syncWord) {
    const hit = findWordTime(s.voiceCue, s.syncWord, s.syncOccurrence || 1, prevStart + 0.3);
    if (hit) {
      if (silenceWindow && Math.abs(hit.start - silenceWindow.end) < 0.25) st = silenceWindow.end;
      else st = round(Math.max(prevStart + 0.5, hit.start - 0.06));
    }
  } else if (silenceWindow && !sb.immediateAfterVoice && ep.shots[i + 1]?.id === silenceWindow.shotId) {
    const prevBlock = blockMap[sb.afterVoice];
    st = round(Math.min(silenceWindow.start - 1.2, prevBlock.speechEnd + 0.48));
  }
  if (i > 0 && st <= prevStart + 0.3) {
    throw new Error(`Thứ tự mốc shot lỗi tại ${s.id}: ${st}s <= shot trước ${prevStart}s`);
  }
  shotStarts.push(st);
}

const shots = ep.shots.map((s, i) => {
  const start = shotStarts[i];
  const end = i + 1 < ep.shots.length ? shotStarts[i + 1] : TOTAL;
  const dur = round(end - start);
  const clipFile = s.clipFile ? `${clipDir}/${s.clipFile}` : `${clipDir}/${s.id}.mp4`;
  const vdur = mediaDuration(clipFile);
  // Nếu thời lượng shot hơi dài hơn clip đã cắt thì tự điều chỉnh nhẹ tốc độ để không bao giờ kẹt khung cuối
  const rate = dur > vdur - 0.06 ? round((vdur - 0.06) / dur) : 1.0;

  const shakeTimes = (s.shakeAt || []).map((dt) => round(start + dt));
  if (s.voiceCue && s.shakeWord) {
    const hw = findWordTime(s.voiceCue, s.shakeWord);
    if (hw) shakeTimes.push(hw.start);
  }
  const pulseTimes = (s.pulseAt || []).map((dt) => round(start + dt));

  return {
    id: s.id,
    start,
    end,
    duration: dur,
    video: clipFile,
    vdur: round(vdur),
    clipFrom: 0,
    rate,
    isBroll: !!s.isBroll,
    zoom: s.zoom || [1.0, 1.03],
    shakeTimes,
    pulseTimes,
    desc: s.desc,
  };
});

// Giải mốc cho các callout chip tuỳ chọn (EN/US & DACH badge theo phân đoạn EDL)
const shotObjMap = Object.fromEntries(shots.map((s) => [s.id, s]));
const callouts = (ep.callouts || []).map((c) => {
  let start = 0;
  if (c.shotId && shotObjMap[c.shotId]) {
    start = round(shotObjMap[c.shotId].start + (c.offset ?? 0));
  } else if (c.cue && c.word) {
    const hit = findWordTime(c.cue, c.word, c.occurrence || 1);
    start = hit ? round(Math.max(0, hit.start + (c.offset ?? 0))) : 0;
  } else {
    start = round(c.at ?? 0);
  }
  let end;
  if (c.endShotId && shotObjMap[c.endShotId]) {
    end = round(Math.min(TOTAL, shotObjMap[c.endShotId].end + (c.endOffset ?? 0)));
  } else {
    end = round(Math.min(TOTAL, start + (c.duration ?? 1.8)));
  }
  return { text: c.text, start, end, accent: c.accent || 'gold' };
}).filter((c) => c.end > c.start);

// 3. Tạo cụm phụ đề 2-3 từ tiếng Đức + đánh dấu highlight vàng #FFD600 đúng 3 cụm từ khóa
const highlightPhrases = (ep.subtitles?.highlights || []).map((p) => p.split(/\s+/).map(normWord));

function buildCaptions(blocks) {
  const caps = [];
  for (const b of blocks) {
    const words = b.absWords.map((w) => ({ ...w, highlight: false }));

    // Đánh dấu chính xác từng cụm từ khoá highlight (không để tách cụm qua 2 dòng!)
    const hlSpans = []; // [{startIdx, endIdx}]
    for (const phrase of highlightPhrases) {
      for (let i = 0; i <= words.length - phrase.length; i++) {
        let ok = true;
        for (let k = 0; k < phrase.length; k++) {
          if (normWord(words[i + k].text) !== phrase[k]) { ok = false; break; }
        }
        if (ok) {
          for (let k = 0; k < phrase.length; k++) words[i + k].highlight = true;
          hlSpans.push({ start: i, end: i + phrase.length - 1 });
        }
      }
    }

    const spanAt = (idx) => hlSpans.find((sp) => idx >= sp.start && idx <= sp.end);
    const maxW = ep.subtitles?.maxWordsPerChunk ?? 3;

    let i = 0;
    while (i < words.length) {
      const sp = spanAt(i);
      let chunk = [];
      if (sp && i === sp.start) {
        // Giữ nguyên cả cụm highlight trên 1 thẻ phụ đề riêng cho cực nổi bật!
        for (let k = sp.start; k <= sp.end; k++) chunk.push(words[k]);
        i = sp.end + 1;
      } else {
        while (i < words.length && chunk.length < maxW) {
          // Không nuốt vào đầu cụm highlight kế tiếp
          if (chunk.length > 0 && spanAt(i)) break;
          const w = words[i];
          const next = words[i + 1];
          // Tránh tràn chữ quá dài (>19 ký tự) trên màn hình dọc
          const curLen = chunk.map((x) => x.text).join(' ').length;
          if (chunk.length >= 2 && curLen + 1 + w.text.length > 20) break;
          chunk.push(w);
          i++;
          // Ngắt cụm tự nhiên sau dấu câu (. ? ! : ,)
          if (/[.?!:,]$/.test(w.text)) break;
          // Nếu từ kế tiếp có khoảng nghỉ giọng > 0.28s -> ngắt cụm
          if (next && next.start - w.end > 0.28) break;
        }
      }
      if (chunk.length) {
        const dispMap = ep.subtitles?.displayMap || {};
        const mapDisp = (rawStr, stripPunct) => {
          let s = stripPunct ? rawStr.replace(/[.,:;–—]+$/g, '') : rawStr;
          const m = s.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}'’-]+)([^\p{L}\p{N}]*)$/u);
          if (m) {
            const rep = dispMap[m[2].toLowerCase()];
            if (rep != null) s = m[1] + rep + m[3];
          }
          return s;
        };
        caps.push({
          start: chunk[0].start,
          end: round(chunk.at(-1).end + 0.14),
          words: chunk.map((w) => ({
            text: mapDisp(w.text, true), // sạch dấu câu dư ở subtitle màn hình, giữ dấu "?"
            raw: mapDisp(w.text, false),
            start: w.start,
            end: w.end,
            highlight: w.highlight,
          })),
        });
      }
    }
  }
  // Tinh chỉnh mốc hiển thị thủ công cho từng cụm phụ đề nếu có (đồng bộ cả màn hình & .srt)
  const overrides = ep.subtitles?.chunkTimingOverrides || {};
  for (const c of caps) {
    const key = c.words.map((w) => w.text.toUpperCase()).join(' ');
    const ov = overrides[key];
    if (ov) {
      if (typeof ov.start === 'number') c.start = round(ov.start);
      if (typeof ov.end === 'number') c.end = round(ov.end);
    }
  }
  // Chống chồng lấn giữa các cụm, không vượt quá TOTAL, và gắn emojiSuffix nếu cấu hình
  const emojiMap = Object.entries(ep.subtitles?.emojiSuffix || {}).map(([k, v]) => [k.toUpperCase(), v]);
  for (let i = 0; i < caps.length; i++) {
    const nextStart = caps[i + 1]?.start ?? TOTAL;
    const isLast = i === caps.length - 1;
    if (isLast && typeof ep.subtitles?.lastHoldAfterSpeech === 'number') {
      caps[i].end = round(Math.min(TOTAL - 0.02, lastSpeechEnd + ep.subtitles.lastHoldAfterSpeech));
    } else if (isLast && ep.subtitles?.holdLastToEnd) {
      caps[i].end = round(Math.max(caps[i].end, TOTAL - 0.02));
    }
    caps[i].end = round(Math.min(caps[i].end, nextStart - 0.02, TOTAL));
    if (emojiMap.length) {
      const joined = caps[i].words.map((w) => w.text.toUpperCase()).join(' ');
      const found = emojiMap.find(([key]) => joined.includes(key));
      if (found) caps[i].emoji = found[1];
    }
  }
  return caps.filter((c) => c.end > c.start);
}

const captions = buildCaptions(alignedBlocks);

// 4. Xuất file phụ đề .de.srt (bắt buộc theo quy tắc repo, giữ đúng chính tả & dấu câu tiếng Đức)
function fmtSrtTime(sec) {
  const ms = Math.max(0, Math.round(sec * 1000));
  const hh = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const mm = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const ss = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const mmm = String(ms % 1000).padStart(3, '0');
  return `${hh}:${mm}:${ss},${mmm}`;
}

const srtLines = captions.map((c, idx) => {
  const lineText = c.words.map((w) => w.raw).join(' ');
  return `${idx + 1}\n${fmtSrtTime(c.start)} --> ${fmtSrtTime(c.end)}\n${lineText}\n`;
});
const langCode = (ep.language || 'de').split('-')[0].toLowerCase();
const srtPath = `${outDir}/${slug}.${langCode}.srt`;
writeFileSync(srtPath, srtLines.join('\n'), 'utf8');

// 5. Ghi timeline.json cho build-audio-bed.mjs
const crackWord = ep.crackWord || 'brüchig';
const bruechigHit = findWordTime('v01', crackWord);
const timelineMeta = {
  episodeId: ep.episodeId,
  soundProfile: ep.soundProfile || 'ep01-default',
  ambientConfig: ep.ambientConfig || null,
  curatedAudioConfig: ep.curatedAudioConfig || null,
  total: TOTAL,
  fps: ep.fps || 60,
  voiceIntroOffset: v01IntroOffset,
  silenceBreak: silenceWindow,
  sfxMarkers: {
    wood_creak_crack: bruechigHit?.start ?? null,
  },
  voices: alignedBlocks.map((b) => ({ id: b.id, start: b.start, end: b.end, speechEnd: b.speechEnd, file: b.file })),
  shots,
};
writeFileSync(`${outDir}/${slug}.timeline.json`, JSON.stringify(timelineMeta, null, 2));

// 6. Xuất window.QUIZ_DATA payload cho tools/render.mjs (--page=grenzgang/index.html)
const musicFile = `${audioDir}/music_bed.wav`;
const foleyFile = `${audioDir}/foley_sfx.wav`;
const rawBedFile = `${audioDir}/raw_audio_bed.wav`;
const ac = ep.audioConfig || {};

let shortsSfx = [];
if (ep.soundProfile === 'raw-audio' || ep.soundProfile === 'clean-ambient' || ep.soundProfile === 'curated-raw') {
  // Chỉ dùng raw audio / ambient thật sạch lọc lời từ video gốc, TUYỆT ĐỐI không chèn SFX giả!
  if (existsSync(rawBedFile)) {
    shortsSfx = [{ tag: 'raw_audio', file: rawBedFile, t: 0, db: ac.rawAudioDb ?? -2 }];
  }
} else {
  shortsSfx = [{ tag: 'foley_bed', file: foleyFile, t: 0, db: ac.foleyDb ?? -9 }];
}

const quizData = {
  audio: {
    voiceVolume: 1.0,
    targetLufs: -14,
    music: {
      file: musicFile,
      volume: ac.musicVolume ?? 0.24,      // EP01: 0.24 (~-18..-15dB); EP02: 0.11 (~-24..-28dB)
      fadeIn: 0.05,
      fadeOut: 0,        // ZERO OUTRO: cắt cụt, không fade-out!
    },
    duck: {
      threshold: ac.duckThreshold ?? 0.03,
      ratio: ac.duckRatio ?? 3.2,
      attack: 20,
      release: 320,
    },
    voice: alignedBlocks.map((b) => ({
      scene: b.id,
      file: b.file,
      delay: 0,
      volume: 1.0,
    })),
    // Foley/Raw audio đi qua nhánh shortsSfx của render.mjs và KHÔNG kích hoạt sidechain ducking của nhạc nền!
    shortsSfx,
  },
  grenzgang: {
    episodeId: ep.episodeId,
    title: ep.title,
    fps: ep.fps || 60,
    total: TOTAL,
    brandSafety: ep.brandSafety,
    bottomVignette: !!ep.bottomVignette,
    watermarkCover: ep.watermarkCover,
    subtitles: ep.subtitles,
    timeline: alignedBlocks.map((b) => ({ id: b.id, start: b.start })),
    shots,
    callouts,
    captions,
  },
};

const jsPath = `${outDir}/${slug}.js`;
writeFileSync(jsPath, `window.QUIZ_DATA = ${JSON.stringify(quizData)};\n`, 'utf8');

console.log(`\n✔ Compiled ${jsPath}`);
console.log(`✔ Exported ${srtPath} (${captions.length} cụm phụ đề)`);
console.log(`Tổng thời lượng: ${TOTAL.toFixed(2)}s (Zero Outro +${zeroOutro}s sau từ cuối "${alignedBlocks.at(-1).absWords.at(-1).text}" @${lastSpeechEnd.toFixed(2)}s)`);
if (silenceWindow) {
  console.log(`Khoảng lặng Shot ${silenceWindow.shotId}: ${silenceWindow.start.toFixed(2)}s → ${silenceWindow.end.toFixed(2)}s (${(silenceWindow.end - silenceWindow.start).toFixed(2)}s, ngắt nhạc ${silenceWindow.musicMuteDuration}s)`);
}
console.log('\nTimeline 12 cảnh:');
for (const s of shots) {
  console.log(`  ${s.id}  ${s.start.toFixed(2).padStart(5)}s → ${s.end.toFixed(2).padStart(5)}s (${s.duration.toFixed(2)}s, clip ${s.vdur}s, rate ${s.rate}) | ${s.desc}`);
}
console.log('\nMốc gợi ý --snap:');
console.log('  ' + [0.8, 3.0, 6.2, 12.4, 16.5, 20.8, 24.0, 30.8, round(TOTAL - 0.4)].join(','));
