// Sinh lyrics.json + sections.json cho violent-storm từ BẢNG ANCHOR bên dưới.
// Nguồn thời gian: nhận dạng giọng hát faster-whisper medium.en (labs/music/data/violent-storm/whisper-words.medium.en.json
// + whisper-words.windows.json cho cửa sổ 4–24 s…) — `start` = thời điểm ASR nghe thấy từ đầu câu; `end` = phán đoán
// (trước câu kế 0,08 s, hoặc giữ nốt ngân). TẤT CẢ ở trạng thái draft: chưa ai nghe đối chiếu.
// Sửa bảng rồi chạy lại, hoặc chỉnh trực tiếp trong preview (phím S/E, tải lyrics.json).
// Dùng: node labs/music/tools/build-lyrics.mjs
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadManifest } from './common.mjs';

const man = loadManifest('violent-storm'), dir = join(ROOT, man.dataDir);
const feat = JSON.parse(readFileSync(join(dir, 'features.json'), 'utf8')), DUR = feat.duration;

const MERCY = 'Have mercy, oh violent storm';
const BREAK = { 'Break free from our mutual existence': 'Break free from our\nmutual existence', 'Realise the power of madness closing in': 'Realise the power of madness\nclosing in' };
// [id, sectionId, text, start, end, basis]
const T = [
  // Chu kỳ 1: verse 1 → pre-chorus 1 → chorus 1 (3 lần "Have mercy" có tiếng hát theo ASR)
  ['v1-1', 'v1', 'I hear silence around me', 0.0, 3.3, 'medium'],
  ['v1-2', 'v1', 'Clouds are moving in', 3.4, 7.0, 'medium'],
  ['v1-3', 'v1', 'Dark heavens above me', 7.3, 10.9, 'medium-window'],
  ['v1-4', 'v1', 'So hard to take in', 11.1, 13.5, 'medium-window'],
  ['p1-1', 'p1', 'I feel so alive', 13.7, 16.3, 'medium-window'],
  ['p1-2', 'p1', 'Adrenaline is pumping', 16.5, 17.7, 'medium-window'],
  ['p1-3', 'p1', "I'm in overdrive", 17.8, 19.9, 'medium-window'],
  ['p1-4', 'p1', 'Needing to be found', 20.1, 22.6, 'medium'],
  ['c1-1', 'c1', 'Violent storm', 27.7, 29.1, 'medium'],
  ['c1-2', 'c1', 'I can see it coming in the distance', 29.2, 31.8, 'medium'],
  ['c1-3', 'c1', "Once more there's no way to resist it", 31.9, 35.4, 'medium'],
  ['c1-4', 'c1', 'Break free from our mutual existence', 35.5, 38.5, 'medium'],
  ['c1-5', 'c1', MERCY, 38.7, 45.0, 'medium (Have/mercy/oh; "violent storm" ASR không nghe, end = nốt ngân ước lượng)'],
  ['c1-6', 'c1', MERCY, 55.1, 64.5, 'medium (Have/mercy/oh…; end ước lượng)'],
  ['c1-7', 'c1', MERCY, 68.2, 75.0, 'medium (Have/mercy/whoa; end ước lượng)'],
  // Chu kỳ 2: verse 1 lặp lại thật sự trong bản thu (ASR nghe "I hear silence around me" ở 76,6 s)
  ['v1b-1', 'v1b', 'I hear silence around me', 76.6, 78.8, 'medium'],
  ['v1b-2', 'v1b', 'Clouds are moving in', 78.9, 82.0, 'medium'],
  ['v1b-3', 'v1b', 'Dark heavens above me', 83.4, 85.5, 'medium'],
  ['v1b-4', 'v1b', 'So hard to take in', 85.6, 88.2, 'medium'],
  ['p1b-1', 'p1b', 'I feel so alive', 88.5, 90.5, 'medium'],
  ['p1b-2', 'p1b', 'Adrenaline is pumping', 90.6, 92.3, 'medium'],
  ['p1b-3', 'p1b', "I'm in overdrive", 92.4, 93.9, 'medium'],
  ['p1b-4', 'p1b', 'Needing to be found', 94.1, 97.2, 'medium'],
  ['c1b-2', 'c1b', 'I can see it coming in the distance', 103.8, 107.4, 'medium-window'],
  ['c1b-3', 'c1b', "Once more there's no way to resist it", 107.5, 111.1, 'medium'],
  ['c1b-4', 'c1b', 'Break free from our mutual existence', 111.2, 114.1, 'medium'],
  ['c1b-5', 'c1b', MERCY, 114.2, 121.9, 'medium'],
  ['c1b-6', 'c1b', MERCY, 122.0, 128.7, 'medium'],
  ['c1b-7', 'c1b', MERCY, 128.8, 133.9, 'medium'],
  // Verse 2 → pre-chorus 2 → chorus 2
  ['v2-1', 'v2', "Rumble's getting louder", 134.3, 136.1, 'medium'],
  ['v2-2', 'v2', 'The ground is shaking', 136.2, 138.0, 'medium'],
  ['v2-3', 'v2', 'Realise the power of madness closing in', 138.1, 142.6, 'medium'],
  ['p2-1', 'p2', 'I feel so alive', 146.6, 148.8, 'medium'],
  ['p2-2', 'p2', 'Adrenaline is pumping', 148.9, 150.6, 'medium'],
  ['p2-3', 'p2', "I'm in overdrive", 150.7, 152.4, 'medium'],
  ['p2-4', 'p2', 'Needing to be found', 152.5, 154.4, 'medium'],
  ['c2-1', 'c2', 'Violent storm', 160.4, 162.4, 'medium'],
  ['c2-5', 'c2', MERCY, 172.0, 177.6, 'medium'],
  ['c2-6', 'c2', MERCY, 185.4, 192.0, 'medium (cuối bài; end = nốt ngân ước lượng)'],
];
// Dòng có trong lời người dùng nhưng ASR KHÔNG nghe thấy ở chỗ lặp lại → giữ chữ, KHÔNG gán thời gian giả
const UNPLACED = [
  { id: 'c1b-1', sectionId: 'c1b', text: 'Violent storm', hint: 'nhiều khả năng ~102–103,7 s (trước "I can see it coming" ở 103,8 s)' },
  { id: 'c2-2', sectionId: 'c2', text: 'I can see it coming in the distance', hint: 'khoảng trống ASR 162,4–172,0 s' },
  { id: 'c2-3', sectionId: 'c2', text: "Once more there's no way to resist it", hint: 'khoảng trống ASR 162,4–172,0 s' },
  { id: 'c2-4', sectionId: 'c2', text: 'Break free from our mutual existence', hint: 'khoảng trống ASR 162,4–172,0 s' },
  { id: 'c2-5b', sectionId: 'c2', text: MERCY, hint: 'lời gốc có 3 lần ở chorus cuối; ASR chỉ nghe 2 (172,0 và 185,4 s)' },
];

const cues = T.map(([id, sectionId, text, start, end, basis]) => ({ id, start, end, text, ...(BREAK[text] ? { display: BREAK[text] } : {}), sectionId, status: 'draft', basis }));
for (let i = 0; i < cues.length; i++) {
  const c = cues[i], n = cues[i + 1];
  if (!(c.start >= 0 && c.start < c.end && c.end <= DUR)) throw new Error('cue sai: ' + c.id);
  if (n && c.end > n.start) throw new Error(`chồng cue: ${c.id} (${c.end}) > ${n.id} (${n.start})`);
}
writeFileSync(join(dir, 'lyrics.json'), JSON.stringify({
  schemaVersion: 1, slug: 'violent-storm', timingStatus: 'draft',
  method: 'faster-whisper medium.en (CPU, int8) word timestamps trên bản thu đầy đủ + cửa sổ bổ sung; start=onset ASR, end=phán đoán. Chưa nghe đối chiếu.',
  note: 'Bản thu hát lặp verse1/pre/chorus1 hai lần, nhiều lần "Have mercy" hơn lời đã dán; cue theo bản thu. Dòng không nghe thấy ở chỗ lặp nằm trong "unplaced".',
  cues, unplaced: UNPLACED,
}, null, 2) + '\n');

const SEC = [['v1', 'Verse 1', 0, 13.6], ['p1', 'Pre-Chorus 1', 13.6, 23.0], ['i1', 'Instrumental', 23.0, 27.4], ['c1', 'Chorus 1', 27.4, 75.5],
  ['v1b', 'Verse 1 (lặp)', 75.5, 88.3], ['p1b', 'Pre-Chorus 1 (lặp)', 88.3, 98.0], ['i2', 'Instrumental', 98.0, 103.3], ['c1b', 'Chorus 1 (lặp)', 103.3, 134.1],
  ['v2', 'Verse 2', 134.1, 143.0], ['i3', 'Instrumental', 143.0, 146.2], ['p2', 'Pre-Chorus 2', 146.2, 155.0], ['i4', 'Instrumental / oh-oh', 155.0, 160.0], ['c2', 'Chorus 2 / ending', 160.0, DUR]];
writeFileSync(join(dir, 'sections.json'), JSON.stringify({ schemaVersion: 1, slug: 'violent-storm', status: 'draft',
  note: 'Mốc suy ra từ mốc lời ASR + khoảng trống, chưa đối chiếu cấu trúc theo nghe. gain: verse .55 / pre .75 / chorus 1 / instrumental .6.',
  sections: SEC.map(([id, label, start, end]) => ({ id, label, start, end })) }, null, 2) + '\n');
console.log(`✔ ${cues.length} cue (đặt thời gian), ${UNPLACED.length} dòng chưa đặt; mercy: ${cues.filter((c) => c.text === MERCY).length}`);
