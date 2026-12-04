// Xuất phụ đề tiếng Việt (nguyên văn lời đọc) từ cùng lịch thời gian với video: out/xlink-launch.vi.srt
//   node promo/xlink/tools/xlink-srt.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { XL, loadTimeline } from './lib.mjs';

const T = loadTimeline();
const ts = (s) => {
  const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(r).padStart(3, '0')}`;
};
const caps = T.captions();
const out = caps.map((c, i) => `${i + 1}\n${ts(c.t0)} --> ${ts(Math.min(c.t1, T.TOTAL))}\n${c.text}\n`).join('\n');
const dir = join(XL, '..', '..', 'out'); mkdirSync(dir, { recursive: true });
const file = join(dir, 'xlink-launch.vi.srt');
writeFileSync(file, '﻿' + out, 'utf8');
console.log(`✔ ${file}  (${caps.length} dòng phụ đề)`);
