// Sinh danh sách lời đọc để tạo voice bằng ElevenLabs: CSV (mở bằng Excel/Google Sheets) + bảng markdown.
//   node promo/xlink/tools/vo-list.mjs   -> source/xlink-hrm/XLINK_voice_list.csv và in bảng markdown ra màn hình
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { XL, loadTimeline, fmt } from './lib.mjs';

const T = loadTimeline();
// Văn bản gửi TTS: giữ nguyên chữ, chỉ đổi cách viết các từ viết tắt/tên riêng để giọng Việt không đọc sai (xem XLINK_voice_script.md mục 3)
const tts = (t) => t
  .replace(/1-Stop/g, 'One-Stop').replace(/HRTech/g, 'H R Tech').replace(/XLINK/g, 'X Link')
  .replace(/\bKPI\b/g, 'K P I').replace(/\bGPS\b/g, 'G P S').replace(/\bAI\b/g, 'A I').replace(/\bHR\b/g, 'H R');
const SCENE = (b) => ({ s1: 'S1', s2: 'S2', s3: 'S3', s4: 'S4', s5: 'S5', s6: 'S6' }[b.slice(0, 2)]);
const TONE = {
  S1: 'Trầm, nghiêm, suy tư; chậm; 3 cụm ngắn (v03–v05) đọc rời, dứt khoát',
  S2: 'Bừng sáng, nhẹ nhõm, tự tin; tăng năng lượng từ v08',
  S3: 'Rõ ràng, chuyên nghiệp, đều nhịp; liệt kê tính năng không vội',
  S4: 'Thân thiện, gần gũi; 3 câu cuối (v31–v33) đọc ngắn, chắc, ngắt rõ',
  S5: 'Truyền cảm hứng, ấm, nhịp chậm hơn; nhấn "có thể trở thành"',
  S6: 'Tự hào, dứt khoát; v39 "XLINK." chậm và nặng; v41 trầm, tự tin',
};
const rows = T.CLIPS.map((c) => ({ id: c.id, file: `${c.id}.mp3`, scene: SCENE(c.beat), beat: c.beat.toUpperCase(), text: c.text, tts: tts(c.text), est: c.dur.toFixed(1), at: fmt(c.at), tone: TONE[SCENE(c.beat)] }));
const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
const csv = '﻿' + ['file,cảnh,nhịp,lời đọc (nguyên văn),văn bản gửi ElevenLabs,độ dài ước tính (s),bắt đầu dự kiến,hướng đọc'].concat(rows.map((r) => [r.file, r.scene, r.beat, q(r.text), q(r.tts), r.est, r.at, q(r.tone)].join(','))).join('\n');
const out = join(XL, '..', '..', 'source', 'xlink-hrm', 'XLINK_voice_list.csv');
writeFileSync(out, csv, 'utf8');
console.error(`✔ ${out} (${rows.length} dòng)`);
console.log('| File | Nhịp | Lời đọc (nguyên văn) | Ước tính | Bắt đầu |\n|---|---|---|---|---|');
for (const r of rows) console.log(`| \`${r.file}\` | ${r.beat} | ${r.text} | ${r.est}s | ${r.at} |`);
