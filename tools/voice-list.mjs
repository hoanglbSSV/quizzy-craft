// Sinh danh sách file thoại cần thu từ file dữ liệu dạng zoom (voice + voiceText + câu hỏi).
// Dùng: node tools/voice-list.mjs videos/minecraft-zoom-30.js [videos/minecraft-zoom-short.js ...] > scripts/minecraft-zoom/minecraft-zoom-voice-list.md
import { readFileSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import vm from 'node:vm';

const files = process.argv.slice(2);
if (!files.length) { console.error('Thiếu file dữ liệu'); process.exit(1); }

const load = (f) => {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(resolve(f), 'utf8'), ctx);
  return ctx.window.QUIZ_DATA;
};

// file -> {text, scenes[], max}
const rows = new Map();
for (const f of files) {
  const D = load(f);
  const qs = D.questions;
  const text = (scene) => {
    const m = scene.match(/^([qa])(\d+)$/);
    if (m) { const q = qs[+m[2] - 1]; return m[1] === 'q' ? q.prompt : q.sayA; }
    return null;
  };
  for (const v of D.audio.voice) {
    const key = basename(v.file);
    const base = key.replace(/\.mp3$/, '');
    const t = text(v.scene) ?? D.voiceText?.[v.scene] ?? D.voiceText?.[base];
    // thời lượng tối đa = độ dài cảnh - delay (ước lượng từ timing nếu có)
    if (!rows.has(key)) rows.set(key, { dir: v.file.slice(0, v.file.length - key.length), text: t ?? '(chưa có nội dung)', scene: `${basename(f, '.js')}:${v.scene}`, delay: v.delay });
  }
}

const group = (re) => [...rows].filter(([k]) => re.test(k));
const table = (list) => ['| File | Nội dung cần đọc (tiếng Anh) | Cảnh |', '|---|---|---|',
  ...list.map(([k, r]) => `| \`${k}\` | ${r.text.replace(/\|/g, '\\|')} | ${r.scene.split(':')[1]} |`)].join('\n');

const dir = [...rows.values()][0].dir;
console.log(`# Danh sách thoại cần thu

Đặt tất cả file MP3 vào thư mục \`${dir}\` (đúng tên file như bảng). Mỗi file là **một câu/đoạn riêng**, thu liền mạch, cắt khoảng lặng thừa ở đầu và cuối.

Giới hạn độ dài (đo bằng \`ffprobe\`; script render cũng cảnh báo \`!\` nếu thoại tràn sang cảnh sau):

- \`qNN.mp3\` (lời hỏi): **≤ 2,0 giây** (bắt đầu 0,1s sau khi cảnh hiện).
- \`aNN.mp3\` (đáp án): **≤ 4,0 giây** (bắt đầu 0,8s sau khi cảnh đáp án hiện; ở bản Shorts là 0,6s và cảnh chỉ dài 4s nên **≤ 3,3 giây**).
- \`hook1–4\`: hook1 ≤ 4,8s, hook2 ≤ 4,8s, hook3 ≤ 5,8s, hook4 ≤ 3,8s.
- \`round2–5\`: ≤ 4,5s. \`outro1\` ≤ 4,8s, \`outro2\` ≤ 6,8s, \`outro3\` ≤ 7,8s.
- \`short-hook.mp3\` ≤ 4,8s, \`short-outro.mp3\` ≤ 4,8s.
- Không tăng tốc giọng để chạy cho kịp; nếu quá dài hãy rút lời.

Giọng: vui, rõ, nhịp vừa phải, phù hợp trẻ 7–12 tuổi. Cả bộ dùng cùng một giọng và mức âm lượng (đỉnh khoảng -1 dB).

## Hook (${group(/^hook\d/).length} file)

${table(group(/^hook\d/))}

## Chuyển vòng (${group(/^round\d/).length} file)

${table(group(/^round\d/))}

## Câu hỏi (${group(/^q\d+/).length} file)

${table(group(/^q\d+/))}

## Đáp án (${group(/^a\d+/).length} file)

${table(group(/^a\d+/))}

## Outro (${group(/^outro\d/).length} file)

${table(group(/^outro\d/))}

## Riêng bản Shorts (${group(/^short-/).length} file)

Bản Shorts dùng lại \`q03, a03, q09, a09, q21, a21, q28, a28\` ở trên, chỉ thêm 2 file:

${table(group(/^short-/))}
`);
