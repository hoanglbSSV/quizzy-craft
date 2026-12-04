// In lịch lời đọc (mốc bắt đầu/kết thúc từng clip) và cảnh báo clip tràn khỏi nhịp.
//   node promo/xlink/tools/check-timeline.mjs
import { loadTimeline, fmt } from './lib.mjs';
const T = loadTimeline();
let bad = 0;
for (const c of T.CLIPS) {
  const b = T.BEATS[c.beat] || T.SCENES[c.beat];
  console.log(`${c.id}  ${c.beat.padEnd(4)}  ${fmt(c.at)} → ${fmt(c.end)}  (${c.dur.toFixed(1)}s)  nhịp ${fmt(b[0])}–${fmt(b[1])}${c.overflow ? `   ⚠ TRÀN ${c.overflow}s` : ''}`);
  if (c.overflow) bad++;
}
const sum = T.CLIPS.reduce((a, c) => a + c.dur, 0);
console.log(`\nTổng lời đọc ≈ ${sum.toFixed(0)}s / ${T.TOTAL}s (${(sum / T.TOTAL * 100).toFixed(0)}%). Clip tràn nhịp: ${bad}`);
process.exit(bad ? 1 : 0);
