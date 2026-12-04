// Nạp promo/xlink/timeline.js (+ vo-durations.js) trong Node bằng vm để dùng chung một nguồn thời gian với trang HTML.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const XL = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export function loadTimeline() {
  const sandbox = { window: {}, console };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const f of ['vo-durations.js', 'timeline.js']) vm.runInContext(readFileSync(join(XL, f), 'utf8'), sandbox, { filename: f });
  return sandbox.window.XL_TL;
}
export const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
