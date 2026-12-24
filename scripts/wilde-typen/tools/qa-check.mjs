#!/usr/bin/env node
// Cổng kiểm duyệt tự động cho Shorts Wilde Typen — BẮT BUỘC chạy trước khi render full MP4.
//   node scripts/wilde-typen/tools/qa-check.mjs <slug> [--no-sheet] [--from-mp4] [--from-snap] [--blur=55]
//
// Trả exit code 0 nếu PASS 100%, exit code 1 (FAIL) nếu vi phạm bất kỳ lỗi cứng nào:
//   1. Ảnh tĩnh / _still.mp4 sai vị trí (0:00–0:06 hoặc 5.0s cuối), 2 ảnh tĩnh liên tiếp, hoặc > 20% / > 2 shot.
//   2. Clip out-focus mờ tịt (Laplacian variance từng 0.5s trong khung chính 1044x588) kéo dài >= 0.5s.
//   3. Clip video thật đứng im gần như không chuyển động suốt >= 2.0s (frame-diff).
//   4. Lỗi timing & chữ: fx.at < shot.start, 2 shot liên tiếp lặp cùng 1 pop text.
//   5. Xuất Contact Sheet kiểm duyệt toàn tập (out/wilde-typen/<slug>/qa-sheet.jpg):
//      3 khung hình (đầu 10% · giữa 50% · cuối 90%) cho 100% mọi shot từ 0:00 đến cuối.
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findFfmpeg, probeVideo, sampleVideoMetrics } from '../../../documentary/tools/video-pool-utils.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const posix = (p) => p.split(sep).join('/');
const argv = process.argv.slice(2);
const slug = argv.find((a) => !a.startsWith('--'));
const opt = {};
for (const a of argv) {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  if (m) opt[m[1]] = m[2] ?? true;
}

if (!slug) {
  console.log('Dùng: node scripts/wilde-typen/tools/qa-check.mjs <slug> [--no-sheet] [--from-mp4] [--from-snap] [--blur=55]');
  process.exit(1);
}

const epDir = join(ROOT, 'scripts', 'wilde-typen', slug);
const outDir = join(ROOT, 'out', 'wilde-typen', slug);
const jsFile = join(outDir, `${slug}.js`);
const epFile = join(epDir, 'episode.json');
const mp4File = join(outDir, `${slug}_portrait.mp4`);
const sheetOut = join(outDir, 'qa-sheet.jpg');

if (!existsSync(jsFile)) {
  console.error(`✖ Không thấy dữ liệu đã build: ${posix(relative(ROOT, jsFile))}`);
  console.error(`  Hãy chạy builder của tập trước: node scripts/wilde-typen/${slug}/tools/build.mjs`);
  process.exit(1);
}

const rawJs = readFileSync(jsFile, 'utf8').trim();
const assignPrefix = 'window.QUIZ_DATA = ';
if (!rawJs.startsWith(assignPrefix)) {
  console.error(`✖ Định dạng ${jsFile} không hợp lệ.`);
  process.exit(1);
}
const payload = JSON.parse(rawJs.slice(assignPrefix.length).replace(/;\s*$/, ''));
const { doc } = payload;
const episode = existsSync(epFile) ? JSON.parse(readFileSync(epFile, 'utf8')) : {};
const prepareFile = join(epDir, 'tools', 'prepare-media.mjs');
const prepareSrc = existsSync(prepareFile) ? readFileSync(prepareFile, 'utf8') : '';

const BLUR_FAIL = Number(opt.blur || 55);
const BLUR_WARN = Number(opt['blur-warn'] || 110);
const STATIC_DIFF_FAIL = Number(opt['static-diff'] || 0.85);
const STATIC_DIFF_WARN = Number(opt['static-warn'] || 1.6);
const HOOK_MAX_WARN = 3.5;
const HOOK_MAX_FAIL = 4.2;
const SHOT_MAX_WARN = 3.8;
const SHOT_MAX_FAIL = 4.5;
const MIN_SHOTS_FIRST_10S = 4;

const round = (n) => Math.round(n * 1000) / 1000;
const fmtT = (t) => {
  const m = Math.floor(t / 60);
  const s = (t % 60).toFixed(2).padStart(5, '0');
  return `${m}:${s}`;
};

function extractPopText(fx) {
  if (!fx || fx.type !== 'pop') return '';
  if (typeof fx.text === 'string') return fx.text.trim().replace(/\s+/g, ' ').toUpperCase();
  if (Array.isArray(fx.parts)) {
    return fx.parts.map((p) => (Array.isArray(p) ? p[0] : p)).join(' ').trim().replace(/\s+/g, ' ').toUpperCase();
  }
  return '';
}

function extractBadgeText(shot) {
  const custom = shot.params?.custom || [];
  const badge = custom.find((c) => c.kind === 'badge');
  if (badge?.text) return String(badge.text);
  const st = (shot.params?.stickers || [])[0];
  if (st?.title) return String(st.title);
  return shot.label || '-';
}

function getShotSpeech(shot, captions) {
  const overlapping = (captions || []).filter((c) => c.end > shot.start + 0.08 && c.start < shot.end - 0.08);
  const text = overlapping.map((c) => (c.words || []).map((w) => w.text).join(' ')).join(' ').replace(/\s+/g, ' ').trim();
  return text;
}

function countSentencesInShot(shot, captions) {
  const words = [];
  for (const cap of captions || []) {
    for (const w of cap.words || []) {
      if (w.start >= shot.start - 0.05 && w.start < shot.end - 0.05) {
        words.push(w.text);
      }
    }
  }
  const joined = words.join(' ').trim();
  const sentences = joined.split(/(?<=[.?!])\s+/).map((s) => s.trim()).filter((s) => /[\p{L}\p{N}]/u.test(s));
  const ended = (joined.match(/[.?!](?:\s|$)/g) || []).length;
  return { joined, sentenceCount: ended >= 2 ? ended : (sentences.length > 1 ? sentences.length : (joined ? 1 : 0)) };
}

function isCinema1080x1920(info) {
  return info && info.w === 1080 && info.h === 1920;
}

function isStillDeclaredInPrepare(fileRel) {
  if (!prepareSrc || !fileRel) return false;
  const base = fileRel.split('/').pop();
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`makeCinemaPhotoMotion\\([^\\n]*${escaped}`, 'i').test(prepareSrc);
}

console.log(`\n══════════════════════════════════════════════════════════════`);
console.log(`  WILDE TYPEN QA-CHECK · ${slug} (${doc.total.toFixed(2)}s · ${doc.shots.length} shots)`);
console.log(`══════════════════════════════════════════════════════════════`);

const fails = [];
const warns = [];
const shotReports = [];

for (let i = 0; i < doc.shots.length; i++) {
  const shot = doc.shots[i];
  const asset = doc.assets[shot.bg] || {};
  const epAsset = episode.assets?.[shot.bg] || {};
  const fileRel = asset.file || epAsset.file || '';
  const fileAbs = fileRel ? resolve(ROOT, fileRel) : '';
  const shotDur = round(shot.end - shot.start);

  const shotFails = [];
  const shotWarns = [];

  // 1. Xác định sourceKind (VIDEO vs STILL / STILL-MOTION) — kiểm đa tầng chống lọt ảnh tĩnh bọc MP4
  let sourceKind = shot.sourceKind || asset.sourceKind || epAsset.sourceKind || null;
  let detectReason = '';
  const isImageAsset = asset.kind === 'image' || !asset.video || /\.(jpe?g|png|webp)$/i.test(fileRel);
  const probed = !isImageAsset && fileAbs && existsSync(fileAbs) ? probeVideo(fileAbs) : null;

  if (!sourceKind) {
    if (isImageAsset) {
      sourceKind = 'still';
      detectReason = 'image asset';
    } else if (/_still\.mp4$/i.test(fileRel)) {
      sourceKind = 'still-motion';
      detectReason = 'filename _still.mp4';
    } else if (probed && /wt-still-motion|still-motion/i.test(probed.comment)) {
      sourceKind = 'still-motion';
      detectReason = 'mp4 metadata';
    } else if (isStillDeclaredInPrepare(fileRel)) {
      sourceKind = 'still-motion';
      detectReason = 'makeCinemaPhotoMotion in prepare-media.mjs';
    } else {
      sourceKind = 'video';
    }
  }

  // 2. Quét độ nét (Laplacian variance) & chuyển động (frame-diff) mỗi 0.5s trong vùng chính 1044x588
  let minLap = null;
  let avgLap = null;
  let avgDiff = null;
  let bgDiffAvg = null;
  let blurrySec = 0;
  let maxStaticStreakSec = 0;

  if (fileAbs && existsSync(fileAbs) && !isImageAsset && probed) {
    const clipStart = shot.clipFrom || 0;
    const clipDur = Math.max(0.5, shotDur * (shot.rate || 1));
    const cinema = isCinema1080x1920(probed);
    // Nếu là clip dựng sẵn 1080x1920 Cinema Frame -> cắt đúng vùng lõi 1044x588 tại y=632; ngược lại lấy vùng giữa 80%
    const cropFilter = cinema
      ? 'crop=1044:588:18:632'
      : `crop=trunc(iw*0.8/2)*2:trunc(ih*0.8/2)*2:trunc(iw*0.1):trunc(ih*0.1)`;

    const sampleStep = clipDur < 1.2 ? 0.25 : 0.5;
    const metrics = sampleVideoMetrics(fileAbs, {
      start: clipStart,
      duration: clipDur,
      step: sampleStep,
      sampleW: 348,
      sampleH: 196,
      cropFilter,
    });
    const laps = metrics.samples.map((s) => s.lap);
    const diffs = metrics.samples.map((s) => s.diff).filter((d) => d != null);
    if (laps.length) {
      minLap = Math.min(...laps);
      avgLap = round(laps.reduce((a, b) => a + b, 0) / laps.length);
      // Đếm chuỗi khung bị out-focus kéo dài >= 0.5s
      let blurStreak = 0;
      let maxBlurStreak = 0;
      for (const s of metrics.samples) {
        if (s.lap < BLUR_FAIL) {
          blurStreak += sampleStep;
          if (blurStreak > maxBlurStreak) maxBlurStreak = blurStreak;
        } else {
          blurStreak = 0;
        }
      }
      blurrySec = maxBlurStreak;
    }
    if (diffs.length) {
      avgDiff = round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
      let stStreak = 0;
      for (const d of diffs) {
        if (d < STATIC_DIFF_FAIL) {
          stStreak += sampleStep;
          if (stStreak > maxStaticStreakSec) maxStaticStreakSec = stStreak;
        } else {
          stStreak = 0;
        }
      }
    }

    // Kiểm chứng nền mờ đứng im (Cinema Frame 1080x1920): chỉ auto-flag nếu chưa gắn metadata wt-cinema-video
    const trustedVideo = probed && /wt-cinema-video/i.test(probed.comment || '');
    if (cinema && sourceKind === 'video' && !trustedVideo && clipDur >= 1.0) {
      const bgMetrics = sampleVideoMetrics(fileAbs, {
        start: clipStart,
        duration: clipDur,
        step: 0.5,
        sampleW: 120,
        sampleH: 40,
        cropFilter: 'crop=1080:300:0:120',
      });
      const bgDiffs = bgMetrics.samples.map((s) => s.diff).filter((d) => d != null);
      if (bgDiffs.length) {
        bgDiffAvg = round(bgDiffs.reduce((a, b) => a + b, 0) / bgDiffs.length);
        if (bgDiffAvg < 0.05) {
          sourceKind = 'still-motion';
          detectReason = `auto-detected static blurred backdrop (bgDiff=${bgDiffAvg})`;
        }
      }
    }
  } else if (!fileAbs || !existsSync(fileAbs)) {
    shotFails.push(`Thiếu file tư liệu: ${fileRel}`);
  }

  const isStill = sourceKind !== 'video';

  // Kiểm lỗi mờ out-focus (>= 0.5s dưới ngưỡng BLUR_FAIL)
  if (blurrySec >= 0.5) {
    shotFails.push(`OUT-FOCUS mờ tịt ${blurrySec.toFixed(1)}s (minLap=${minLap?.toFixed(1)} < ${BLUR_FAIL})`);
  } else if (minLap != null && minLap < BLUR_WARN) {
    shotWarns.push(`Độ nét hơi mềm (minLap=${minLap.toFixed(1)} < ${BLUR_WARN})`);
  }

  // Kiểm lỗi video đứng im (>= 2.0s frame-diff quá thấp trên shot VIDEO thật)
  if (!isStill && maxStaticStreakSec >= 2.0) {
    shotFails.push(`VIDEO đứng im ${maxStaticStreakSec.toFixed(1)}s (avgDiff=${avgDiff} < ${STATIC_DIFF_FAIL})`);
  } else if (!isStill && avgDiff != null && shotDur >= 2.0 && avgDiff < STATIC_DIFF_WARN) {
    shotWarns.push(`Chuyển động rất chậm (avgDiff=${avgDiff} < ${STATIC_DIFF_WARN})`);
  }

  // Kiểm vị trí ảnh tĩnh cấm theo giao nhau khoảng thời gian: [0, 6.0) và (doc.total - 5.0, doc.total]
  const overlapsStartZone = shot.start < 6.0 && shot.end > 0;
  const overlapsEndZone = shot.end > doc.total - 5.0 && shot.start < doc.total;
  if (isStill && overlapsStartZone) {
    shotFails.push(`Ảnh tĩnh [${sourceKind}] giao vùng cấm 0:00–0:06 (${fmtT(shot.start)}–${fmtT(shot.end)})`);
  }
  if (isStill && overlapsEndZone) {
    shotFails.push(`Ảnh tĩnh [${sourceKind}] giao vùng cấm 5.0s cuối (> ${fmtT(doc.total - 5.0)}: ${fmtT(shot.start)}–${fmtT(shot.end)})`);
  }
  if (isStill && !/_still\.mp4$/i.test(fileRel) && !isImageAsset && epAsset.sourceKind !== 'still-motion') {
    shotWarns.push(`Ảnh tĩnh bọc MP4 chưa gắn hậu tố "_still.mp4" hoặc "sourceKind: still-motion" (${detectReason})`);
  }

  // Kiểm timing fx.at < shot.start
  const fxList = shot.params?.fx || [];
  const pops = fxList.map(extractPopText).filter(Boolean);
  for (const fx of fxList) {
    if (typeof fx.at === 'number' && fx.at < shot.start - 0.005) {
      shotFails.push(`Lệch timing fx (${fx.type}${extractPopText(fx) ? ` "${extractPopText(fx)}"` : ''}): at=${fx.at.toFixed(3)}s < shot.start=${shot.start.toFixed(3)}s`);
    }
  }

  // Kiểm Hook & trần độ dài shot đơn (chống cú rơi giữa clip kiểu Känguru: 5.36s · 4.77s · 5.35s)
  if (i === 0) {
    if (shotDur > HOOK_MAX_FAIL) {
      shotFails.push(`Hook s01 quá dài: ${shotDur.toFixed(2)}s (> ${HOOK_MAX_FAIL}s cứng; phải cắt gọn 2.5–3.2s rồi bật thẳng sang #2)`);
    } else if (shotDur > HOOK_MAX_WARN) {
      shotWarns.push(`Hook s01 dài ${shotDur.toFixed(2)}s (> ${HOOK_MAX_WARN}s khuyến nghị 2.5–3.2s)`);
    }
  } else if (doc.total >= 18) {
    if (shotDur > SHOT_MAX_FAIL) {
      shotFails.push(`Shot đơn quá dài: ${shotDur.toFixed(2)}s (> ${SHOT_MAX_FAIL}s cứng; tách thành ≥ 2 góc máy ~1.8–2.5s/shot)`);
    } else if (shotDur > SHOT_MAX_WARN) {
      shotWarns.push(`Shot đơn hơi dài: ${shotDur.toFixed(2)}s (> ${SHOT_MAX_WARN}s khuyến nghị tách nhịp cắt)`);
    }
  }

  // Kiểm gộp nhiều câu ngắn trong 1 shot
  const { sentenceCount } = countSentencesInShot(shot, doc.captions);
  if (sentenceCount >= 2 && shotDur <= 4.5) {
    shotWarns.push(`Shot gộp ${sentenceCount} câu ngắn vào chung 1 cảnh (cân nhắc tách nhịp cắt)`);
  }

  const speech = getShotSpeech(shot, doc.captions);
  const badge = extractBadgeText(shot);

  shotReports.push({
    index: i,
    id: shot.id,
    bg: shot.bg,
    fileRel,
    start: shot.start,
    end: shot.end,
    dur: shotDur,
    sourceKind,
    isStill,
    detectReason,
    minLap,
    avgLap,
    avgDiff,
    badge,
    popText: pops.join(' / ') || '-',
    speech,
    fails: shotFails,
    warns: shotWarns,
  });
}

// Kiểm lỗi liên-shot (2 ảnh tĩnh liên tiếp, tổng tỷ lệ ảnh tĩnh, 2 pop liên tiếp y hệt)
let stillTotal = 0;
for (let i = 0; i < shotReports.length; i++) {
  const cur = shotReports[i];
  if (cur.isStill) stillTotal++;
  if (i > 0) {
    const prev = shotReports[i - 1];
    if (prev.isStill && cur.isStill) {
      const msg = `2 ảnh tĩnh liên tiếp: ${prev.id} (${prev.bg}) -> ${cur.id} (${cur.bg}) [${fmtT(prev.start)}–${fmtT(cur.end)}, ${(cur.end - prev.start).toFixed(2)}s]`;
      cur.fails.push(msg);
    }
    if (prev.popText !== '-' && cur.popText !== '-' && prev.popText === cur.popText) {
      const msg = `Lặp y hệt POP "${cur.popText}" trên 2 shot liên tiếp (${prev.id} -> ${cur.id})`;
      cur.fails.push(msg);
    }
  }
}

const stillRatio = doc.shots.length ? stillTotal / doc.shots.length : 0;
if (stillTotal > 2 || stillRatio > 0.20) {
  fails.push(`Quá ngưỡng ảnh tĩnh: ${stillTotal}/${doc.shots.length} shots (${(stillRatio * 100).toFixed(0)}% > giới hạn 20% và tối đa 2 shot)`);
}

// Kiểm đuôi động sau cue cuối cùng
const lastCueEnd = doc.cues?.length ? doc.cues.at(-1).end : 0;
const outroTail = round(doc.total - lastCueEnd);
if (outroTail < 0.45) {
  fails.push(`Đuôi hình động quá cụt: +${outroTail.toFixed(2)}s (< 0.45s tối thiểu sau từ cuối VO)`);
}

// Kiểm mật độ cắt cảnh 10 giây đầu (khóa APV ≥ 85–100%, chống rụng 20%→51% kiểu Känguru)
if (doc.total >= 18) {
  const shotsInFirst10s = doc.shots.filter((s) => s.start < 10.0).length;
  if (shotsInFirst10s < MIN_SHOTS_FIRST_10S) {
    fails.push(`Nhịp cắt 10s đầu quá chậm: chỉ có ${shotsInFirst10s} shot trước 0:10 (bắt buộc ≥ ${MIN_SHOTS_FIRST_10S} shot để chặn rơi Retention giữa clip)`);
  }
}

// Kiểm reset mắt & âm thanh nửa đầu (0:03–0:15) cho Short ≥ 20s
if (doc.total >= 20) {
  const midPops = doc.shots.flatMap((s) => (s.params?.fx || []).filter((fx) => fx.type === 'pop' && fx.at >= 3.0 && fx.at <= 15.0));
  const midSfx = (payload.audio?.shortsSfx || []).filter((s) => s.t >= 3.0 && s.t <= 15.0);
  if (midPops.length === 0 && midSfx.length === 0) {
    warns.push(`Nửa đầu 0:03–0:15 đang trống cả chữ nhấn (pop) lẫn shortsBeats SFX — nên thêm 1–2 điểm reset mắt/âm để giữ nhịp`);
  }
}

// Kiểm đánh số mốc trong lời thoại khi Title hứa "5 Gründe / 5 Beweise / 5 Fakten"
const epTitle = String(episode.title || doc.title || '');
if (/\b5\s+(gründe|beweise|fakten|momente)\b/i.test(epTitle)) {
  const fullSpeech = (doc.captions || []).map((c) => (c.words || []).map((w) => w.text).join(' ')).join(' ');
  const ordinalMatches = fullSpeech.match(/\b(erstens|zweitens|drittens|viertens|fünftens|nummer\s+(?:eins|zwei|drei|vier|fünf|1|2|3|4|5)|punkt\s+(?:eins|zwei|drei|vier|fünf|1|2|3|4|5))\b/gi) || [];
  if (ordinalMatches.length < 2) {
    warns.push(`Title hứa danh sách ("${epTitle}") nhưng lời thoại thiếu đánh số mốc rõ ràng (tìm thấy ${ordinalMatches.length} mốc: Zweitens..Fünftens) — rất dễ rụng Retention giữa clip như Känguru`);
  }
}

// Gom toàn bộ lỗi/cảnh báo từng shot
for (const r of shotReports) {
  for (const f of r.fails) fails.push(`[${r.id}] ${f}`);
  for (const w of r.warns) warns.push(`[${r.id}] ${w}`);
}

// In bảng chi tiết từng shot
for (const r of shotReports) {
  const status = r.fails.length ? 'FAIL' : (r.warns.length ? 'WARN' : 'PASS');
  const icon = status === 'FAIL' ? '✖' : (status === 'WARN' ? '!' : '✔');
  const kindTag = r.isStill ? `STILL(${r.sourceKind})` : 'VIDEO';
  const lapStr = r.minLap != null ? `lap=${r.minLap.toFixed(0)}..${r.avgLap.toFixed(0)}` : 'lap=n/a';
  const diffStr = r.avgDiff != null ? `diff=${r.avgDiff.toFixed(1)}` : 'diff=n/a';
  console.log(`  ${icon} ${r.id} ${fmtT(r.start)}–${fmtT(r.end)} (${r.dur.toFixed(2)}s) | ${kindTag.padEnd(19)} | ${lapStr.padEnd(15)} | ${diffStr.padEnd(9)} | POP: ${r.popText}`);
  for (const f of r.fails) console.log(`      ✖ ${f}`);
  for (const w of r.warns) console.log(`      ! ${w}`);
}

console.log(`\n--- Tổng kết kỹ thuật ---`);
console.log(`  Ảnh tĩnh: ${stillTotal}/${doc.shots.length} shots (${(stillRatio * 100).toFixed(0)}%) · Đuôi động cuối: +${outroTail.toFixed(2)}s`);
console.log(`  Lỗi cứng (FAIL): ${fails.length} · Cảnh báo (WARN): ${warns.length}`);
const globalWarns = warns.filter((w) => !w.startsWith('['));
if (globalWarns.length) {
  for (const w of globalWarns) console.log(`  ! ${w}`);
}

// 4. Xuất Contact Sheet kiểm duyệt toàn tập (3 khung 10% · 50% · 90% cho 100% mọi shot từ 0:00 đến cuối)
if (!opt['no-sheet']) {
  const { ffmpeg } = findFfmpeg();
  const tmpDir = join(outDir, `_qa_tmp_${Date.now()}`);
  mkdirSync(tmpDir, { recursive: true });

  const mp4Fresh = existsSync(mp4File) && statSync(mp4File).mtimeMs >= statSync(jsFile).mtimeMs;
  const useMp4 = !opt['from-snap'] && (opt['from-mp4'] ? existsSync(mp4File) : mp4Fresh);

  const framePoints = [];
  for (const r of shotReports) {
    const pts = [0.10, 0.50, 0.90].map((p) => {
      const t = round(Math.min(doc.total - 0.04, Math.max(0.02, r.start + r.dur * p)));
      return { pct: Math.round(p * 100), t };
    });
    framePoints.push({ report: r, pts });
  }

  let frameFiles = new Map();
  if (useMp4) {
    console.log(`\n[QA-Sheet] Trích 3 khung/shot (${shotReports.length * 3} khung) từ ${posix(relative(ROOT, mp4File))}...`);
    for (const { report, pts } of framePoints) {
      for (const p of pts) {
        const key = `${report.id}_${p.pct}`;
        const jpg = join(tmpDir, `${key}.jpg`);
        spawnSync(ffmpeg, [
          '-y', '-v', 'error', '-ss', String(p.t), '-i', mp4File,
          '-frames:v', '1', '-vf', 'scale=300:-2', '-q:v', '4', jpg,
        ]);
        if (existsSync(jpg)) frameFiles.set(key, jpg);
      }
    }
  } else {
    console.log(`\n[QA-Sheet] Chụp live UI 3 khung/shot (${shotReports.length * 3} mốc) qua render.mjs --snap...`);
    const uniqueTimes = [...new Set(framePoints.flatMap(({ pts }) => pts.map((p) => p.t)))];
    const snapArg = uniqueTimes.join(',');
    const rr = spawnSync('node', [
      join(ROOT, 'tools', 'render.mjs'),
      '--page=documentary/index.html',
      `--data=${posix(relative(ROOT, jsFile))}`,
      '--formats=portrait',
      '--fps=30',
      `--out=${posix(relative(ROOT, tmpDir))}`,
      `--snap=${snapArg}`,
    ], { cwd: ROOT, encoding: 'utf8' });
    if (rr.status !== 0) {
      console.error('  ! Không chụp được live snap:', (rr.stderr || rr.stdout || '').slice(0, 400));
    } else {
      for (const { report, pts } of framePoints) {
        for (const p of pts) {
          const snapName = `snap_portrait_${String(p.t).replace('.', '_')}s.png`;
          const f = join(tmpDir, snapName);
          if (existsSync(f)) frameFiles.set(`${report.id}_${p.pct}`, f);
        }
      }
    }
  }

  const rowsMeta = framePoints.map(({ report, pts }) => ({
    id: report.id,
    bg: report.bg,
    timeRange: `${fmtT(report.start)} - ${fmtT(report.end)} (${report.dur.toFixed(2)}s)`,
    kind: report.isStill ? `STILL (${report.sourceKind})` : 'VIDEO',
    isStill: report.isStill,
    badge: report.badge,
    pop: report.popText,
    speech: report.speech || '(không thoại / đuôi động)',
    metrics: `Lap min=${report.minLap != null ? report.minLap.toFixed(0) : '-'} avg=${report.avgLap != null ? report.avgLap.toFixed(0) : '-'} | Diff=${report.avgDiff != null ? report.avgDiff.toFixed(1) : '-'}`,
    status: report.fails.length ? 'FAIL' : (report.warns.length ? 'WARN' : 'PASS'),
    notes: [...report.fails.map((x) => `FAIL: ${x}`), ...report.warns.map((x) => `WARN: ${x}`)],
    frames: pts.map((p) => ({
      label: `${p.pct}% (${fmtT(p.t)})`,
      file: frameFiles.get(`${report.id}_${p.pct}`) || null,
    })),
  }));

  const sheetMeta = {
    title: `WILDE TYPEN QA-SHEET · ${slug.toUpperCase()} · ${doc.total.toFixed(2)}s · ${doc.shots.length} shots · ${fails.length === 0 ? 'PASS' : `FAIL (${fails.length})`}`,
    summary: `Still: ${stillTotal}/${doc.shots.length} (${(stillRatio * 100).toFixed(0)}%) | Outro tail: +${outroTail.toFixed(2)}s | Fails: ${fails.length} | Warns: ${warns.length} | Source: ${useMp4 ? 'MP4' : 'Live UI Snap'}`,
    overallPass: fails.length === 0,
    out: sheetOut,
    rows: rowsMeta,
  };

  const pyScript = `
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

meta = json.load(open(sys.argv[1], encoding='utf8'))
rows = meta['rows']

def load_font(size):
    for name in ['arialbd.ttf', 'arial.ttf', 'DejaVuSans-Bold.ttf', 'DejaVuSans.ttf']:
        try:
            return ImageFont.truetype(name, size)
        except Exception:
            pass
    return ImageFont.load_default()

f_title = load_font(26)
f_sub = load_font(18)
f_head = load_font(20)
f_body = load_font(16)
f_small = load_font(15)

INFO_W = 460
FRAME_W = 270
FRAME_H = 480
PAD = 14
ROW_H = FRAME_H + 44
HEADER_H = 84
CANVAS_W = INFO_W + 3 * (FRAME_W + PAD) + PAD * 2
CANVAS_H = HEADER_H + len(rows) * (ROW_H + PAD) + PAD

img = Image.new('RGB', (CANVAS_W, CANVAS_H), (14, 17, 23))
draw = ImageDraw.Draw(img)

hdr_col = (22, 92, 52) if meta['overallPass'] else (150, 32, 32)
draw.rectangle([0, 0, CANVAS_W, HEADER_H], fill=hdr_col)
draw.text((18, 14), meta['title'], fill=(255, 255, 255), font=f_title)
draw.text((18, 50), meta['summary'], fill=(235, 240, 245), font=f_sub)

for idx, r in enumerate(rows):
    y0 = HEADER_H + PAD + idx * (ROW_H + PAD)
    y1 = y0 + ROW_H
    status = r['status']
    accent = (195, 45, 45) if status == 'FAIL' else ((205, 138, 25) if status == 'WARN' else (36, 138, 76))
    draw.rectangle([PAD, y0, CANVAS_W - PAD, y1], fill=(24, 28, 36), outline=accent, width=3)
    draw.rectangle([PAD, y0, PAD + 10, y1], fill=accent)

    # Cột thông tin bên trái
    tx = PAD + 22
    ty = y0 + 14
    draw.rectangle([tx, ty, tx + 86, ty + 28], fill=accent)
    draw.text((tx + 12, ty + 4), status, fill=(255, 255, 255), font=f_head)
    kind_bg = (165, 65, 25) if r['isStill'] else (34, 88, 138)
    draw.rectangle([tx + 96, ty, tx + 310, ty + 28], fill=kind_bg)
    draw.text((tx + 106, ty + 5), r['kind'][:24], fill=(255, 255, 255), font=f_small)

    ty += 38
    draw.text((tx, ty), f"{r['id']}  ·  {r['timeRange']}", fill=(255, 224, 96), font=f_head)
    ty += 28
    draw.text((tx, ty), f"Asset: {r['bg']}", fill=(190, 204, 220), font=f_body)
    ty += 24
    draw.text((tx, ty), f"Badge: {r['badge']}", fill=(235, 240, 248), font=f_body)
    ty += 24
    draw.text((tx, ty), f"Pop:   {r['pop']}", fill=(255, 214, 0), font=f_body)
    ty += 26
    draw.text((tx, ty), r['metrics'], fill=(150, 220, 255), font=f_small)
    ty += 28
    draw.text((tx, ty), "VO / Caption:", fill=(160, 172, 188), font=f_small)
    ty += 20
    for line in textwrap.wrap(r['speech'], width=42)[:4]:
        draw.text((tx, ty), line, fill=(255, 255, 255), font=f_body)
        ty += 21
    ty += 12
    for note in r['notes'][:5]:
        col = (255, 115, 115) if note.startswith('FAIL') else (255, 205, 95)
        for line in textwrap.wrap(note, width=44)[:2]:
            draw.text((tx, ty), line, fill=col, font=f_small)
            ty += 19

    # 3 khung hình 10% · 50% · 90%
    for fi, fr in enumerate(r['frames']):
        fx = INFO_W + PAD + fi * (FRAME_W + PAD)
        fy = y0 + 10
        draw.rectangle([fx, fy, fx + FRAME_W, fy + 24], fill=(38, 44, 56))
        draw.text((fx + 8, fy + 4), fr['label'], fill=(230, 236, 245), font=f_small)
        box_y = fy + 26
        draw.rectangle([fx, box_y, fx + FRAME_W, box_y + FRAME_H], fill=(10, 12, 16), outline=(60, 68, 82))
        if fr['file']:
            try:
                im = Image.open(fr['file']).convert('RGB')
                im.thumbnail((FRAME_W, FRAME_H))
                ox = fx + (FRAME_W - im.width) // 2
                oy = box_y + (FRAME_H - im.height) // 2
                img.paste(im, (ox, oy))
            except Exception:
                draw.text((fx + 20, box_y + 200), 'ERROR', fill=(255, 80, 80), font=f_head)
        else:
            draw.text((fx + 20, box_y + 200), 'MISSING', fill=(255, 80, 80), font=f_head)

img.save(meta['out'], quality=86)
`;

  const metaJson = join(tmpDir, '_qa_meta.json');
  const pyFile = join(tmpDir, '_qa_sheet.py');
  writeFileSync(metaJson, JSON.stringify(sheetMeta));
  writeFileSync(pyFile, pyScript);
  const pyBin = process.platform === 'win32' ? 'python' : 'python3';
  const pyRes = spawnSync(pyBin, ['-X', 'utf8', pyFile, metaJson], { encoding: 'utf8' });
  rmSync(tmpDir, { recursive: true, force: true });

  if (pyRes.status !== 0) {
    console.error(`✖ Lỗi ghép qa-sheet.jpg: ${pyRes.stderr || pyRes.stdout}`);
  } else {
    console.log(`✔ Đã xuất Contact Sheet toàn tập: ${posix(relative(ROOT, sheetOut))}`);
  }
}

console.log('');
if (fails.length > 0) {
  console.error(`✖ QA-CHECK FAILED (${fails.length} lỗi cứng) — KHÔNG được bàn giao render full cho tới khi xử lý hết lỗi:`);
  for (const f of fails) console.error(`  - ${f}`);
  process.exit(1);
}

console.log(`✔ QA-CHECK PASSED (0 lỗi cứng · ${warns.length} cảnh báo) — Hãy mở kiểm tra trực quan ${posix(relative(ROOT, sheetOut))} trước khi bàn giao render full.`);
process.exit(0);
