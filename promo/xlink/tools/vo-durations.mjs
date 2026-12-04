// Đo độ dài thật của các file thoại (promo/xlink/audio/vo/vNN.mp3|wav) bằng ffprobe và ghi vào promo/xlink/vo-durations.js.
// Sau đó lịch thời gian (timeline.js) tự xếp lại theo thoại thật. Chạy:
//   node promo/xlink/tools/vo-durations.mjs        (rồi: node promo/xlink/tools/check-timeline.mjs để xem clip nào tràn nhịp)
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { XL, loadTimeline } from './lib.mjs';

const T = loadTimeline();
const ffprobe = process.env.FFPROBE_PATH || 'ffprobe';
const dur = {}; let found = 0;
for (const c of T.CLIPS) {
  const f = ['mp3', 'wav', 'm4a'].map((e) => join(XL, 'audio', 'vo', `${c.id}.${e}`)).find(existsSync);
  if (!f) { console.log(`  - ${c.id}: chưa có file`); continue; }
  const r = spawnSync(ffprobe, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]);
  const d = Number(String(r.stdout).trim());
  if (!(d > 0)) { console.log(`  ! ${c.id}: không đọc được độ dài (${f})`); continue; }
  dur[c.id] = +d.toFixed(2); found++;
  console.log(`  ✔ ${c.id}: ${d.toFixed(2)}s  (ước lượng cũ ${c.dur.toFixed(1)}s)`);
}
writeFileSync(join(XL, 'vo-durations.js'), `// Độ dài (giây) từng file thoại, do promo/xlink/tools/vo-durations.mjs ghi. Clip nào trống thì dùng ước lượng trong timeline.js.\nwindow.XL_DUR = ${JSON.stringify(dur, null, 2)};\n`);
console.log(`\nĐã ghi vo-durations.js (${found}/${T.CLIPS.length} clip). Chạy tiếp: node promo/xlink/tools/check-timeline.mjs`);
