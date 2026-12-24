#!/usr/bin/env node
// Cổng chặn (linter) kiểm tra chất lượng & thẩm mỹ module đồ họa trong scripts/ và documentary/:
//   1. [ERROR] no-raw-webgl-renderer: cấm tạo `new THREE.WebGLRenderer(...)` trực tiếp bên ngoài `webgl-stage.mjs`.
//   2. [WARN]  no-hand-typed-geo-poly: cảnh báo mảng/chuỗi polygon địa lý tự gõ tay (> 8 cặp tọa độ).
//   3. [WARN]  no-accent-left-box: cảnh báo mẫu hộp thẻ dashboard SaaS có `border-left` dày (3–8px) làm accent bar.
//   4. [WARN]  no-glass-card: cảnh báo `backdrop-filter` / hộp glass bo góc trên module đồ họa.
//   5. [WARN]  no-duplicate-source: cảnh báo lặp chuỗi nguồn (vd. `Natural Earth`) >= 2 lần trong cùng file/scene.
//
// Dùng dạng CLI:
//   node documentary/tools/gfx-lint.mjs
//   node documentary/tools/gfx-lint.mjs documentary/graphics --strict
// Hoặc import hàm `lintPaths(absFiles, { checkAiSmell })` trong `documentary/tools/doc.mjs`.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const posix = (p) => p.split(sep).join('/');

const GEO_VAR_RE = /\b([A-Za-z0-9_$]*(?:_POLY|POLY\b|BORDER|COUNTRY|COUNTRIES|COAST|COASTLINE|REGION|CONTINENT|LANDMASS|ISLAND|MAINLAND|EUROPE|AFRICA|AMERICA|FINLAND|SWEDEN|NORWAY|RUSSIA|ESTONIA|SCHWEIZ|SWISS|GERMANY|FRANCE|ITALY|AUSTRIA|JAPAN|USA|COLOMBIA|NEIGHBORS)[A-Za-z0-9_$]*)\s*=\s*/i;

function extractStatement(lines, startIdx, maxLines = 12) {
  const buf = [];
  let bracketDepth = 0;
  for (let k = startIdx; k < Math.min(lines.length, startIdx + maxLines); k++) {
    const ln = lines[k];
    buf.push(ln);
    for (const ch of ln) {
      if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    }
    if (bracketDepth === 0 && /;\s*(?:\/\/.*)?$/.test(ln)) break;
  }
  return buf.join('\n');
}

function countCoordPairs(snippet) {
  const svgCmds = snippet.match(/[MLCQST]\s*(?:-?\d+(?:\.\d+)?[\s,]+-?\d+(?:\.\d+)?[\s,]*)+/gi);
  let svgPairs = 0;
  if (svgCmds) {
    for (const seg of svgCmds) {
      const nums = seg.match(/-?\d+(?:\.\d+)?/g);
      if (nums) svgPairs += Math.floor(nums.length / 2);
    }
  }
  const arrayPairs = snippet.match(/\[\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*\]/g);
  const commaPairs = snippet.match(/\b-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?\b/g);
  return Math.max(svgPairs, arrayPairs ? arrayPairs.length : 0, commaPairs ? commaPairs.length : 0);
}

export function lintJsonManifest(abs) {
  const rel = posix(relative(ROOT, abs));
  const findings = [];
  let data;
  try {
    data = JSON.parse(readFileSync(abs, 'utf8'));
  } catch {
    return findings;
  }
  if (!Array.isArray(data.shots)) return findings;

  const sources = data.sources || {};
  for (const shot of data.shots) {
    const p = shot.params || {};
    const visibleStrings = [p.note, p.source, p.subtitle, p.kicker].filter(Boolean).map(String);
    const srcTitles = (shot.sourceIds || []).map((id) => sources[id]?.title).filter(Boolean);
    const hasOwnNote = Boolean(p.note || p.source);
    const allTexts = hasOwnNote ? visibleStrings : [...visibleStrings, ...srcTitles];

    for (const token of ['Natural Earth', 'ETOPO 2022', 'Sentinel-2']) {
      let count = 0;
      for (const s of allTexts) {
        const m = s.match(new RegExp(token, 'gi'));
        if (m) count += m.length;
      }
      if (count >= 2) {
        findings.push({
          file: rel,
          line: 1,
          severity: 'WARN',
          rule: 'no-duplicate-source',
          message: `Shot "${shot.id}" lặp nguồn "${token}" ${count} lần. Chỉ giữ duy nhất 1 dòng nguồn trần ở góc.`,
        });
      }
    }
  }
  return findings;
}

export function lintCodeFile(abs, { checkAiSmell = false } = {}) {
  const rel = posix(relative(ROOT, abs));
  const base = basename(abs);
  const src = readFileSync(abs, 'utf8');
  const lines = src.split(/\r?\n/);
  const findings = [];
  const isNewKit = rel.startsWith('documentary/graphics/') || rel.includes('_geo-map-demo');
  const isDisabled = (idx) => idx > 0 && /gfx-lint-disable-next-line/.test(lines[idx - 1]);

  if (base !== 'webgl-stage.mjs') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*\/\//.test(line) || isDisabled(i)) continue;
      if (/\bnew\s+(?:THREE\.)?WebGLRenderer\s*\(/.test(line)) {
        findings.push({
          file: rel,
          line: i + 1,
          severity: 'ERROR',
          rule: 'no-raw-webgl-renderer',
          message: 'Tạo `new THREE.WebGLRenderer()` trực tiếp bên ngoài `webgl-stage.mjs` (dễ cạn WebGL context). Hãy dùng `drawStage()` từ `documentary/graphics/stage-3d.mjs`.',
        });
      }
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*\/\//.test(line) || isDisabled(i)) continue;

    const geoMatch = line.match(GEO_VAR_RE);
    if (geoMatch) {
      const block = extractStatement(lines, i, 12);
      const pairs = countCoordPairs(block);
      if (pairs > 8) {
        findings.push({
          file: rel,
          line: i + 1,
          severity: 'WARN',
          rule: 'no-hand-typed-geo-poly',
          message: `Biến địa lý \`${geoMatch[1]}\` chứa ${pairs} cặp tọa độ tự gõ tay (> 8). Hãy dùng module \`documentary/graphics/geo-map.mjs\` (world-atlas + d3-geo).`,
        });
        continue;
      }
    }

    if (/\bd\s*:\s*['"`]\s*M\s*-?\d/i.test(line)) {
      const contextAbove = lines.slice(Math.max(0, i - 3), i + 1).join(' ');
      if (/(coast|map|landmass|country|border|africa|europe|finland|estonia|america|asia|gansbaai|cape|peninsula)/i.test(contextAbove)) {
        const pairs = countCoordPairs(line);
        if (pairs > 8) {
          findings.push({
            file: rel,
            line: i + 1,
            severity: 'WARN',
            rule: 'no-hand-typed-geo-poly',
            message: `Phát hiện SVG path bản đồ/bờ biển tự gõ tay (${pairs} cặp tọa độ > 8). Hãy dùng \`documentary/graphics/geo-map.mjs\`.`,
          });
        }
      }
    }
  }

  if (isNewKit || checkAiSmell) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*\/\//.test(line) || isDisabled(i)) continue;

      if (/border-left\s*:\s*(?:[3-9]|\d{2,})px\s+solid/i.test(line)) {
        findings.push({
          file: rel,
          line: i + 1,
          severity: 'WARN',
          rule: 'no-accent-left-box',
          message: 'Phát hiện mẫu hộp thẻ có `border-left` dày (mùi dashboard SaaS). Hãy dùng chữ trần + đường kẻ tóc `1px` hoặc leader line 45° từ `design-tokens.mjs`.',
        });
      }

      if (/backdrop-filter\s*:/i.test(line)) {
        findings.push({
          file: rel,
          line: i + 1,
          severity: 'WARN',
          rule: 'no-glass-card',
          message: 'Phát hiện `backdrop-filter` (hộp glassmorphism mùi AI). Dùng ngôn ngữ chữ trần + halo nền từ `design-tokens.mjs`.',
        });
      }
    }

    const nonComment = lines.filter((ln) => !/^\s*\/\//.test(ln)).join('\n');
    const neMatches = nonComment.match(/Natural Earth/gi);
    if (neMatches && neMatches.length >= 2) {
      findings.push({
        file: rel,
        line: 1,
        severity: 'WARN',
        rule: 'no-duplicate-source',
        message: `Chuỗi nguồn "Natural Earth" lặp lại ${neMatches.length} lần trong file. Chỉ giữ 1 nhãn nguồn trần duy nhất.`,
      });
    }
  }

  return findings;
}

/**
 * Quét một danh sách file tuyệt đối (dùng từ `doc.mjs` khi check/compile tập mới).
 */
export function lintPaths(absFiles, { checkAiSmell = true } = {}) {
  const unique = [...new Set(absFiles.filter((f) => f && existsSync(f)))];
  const findings = [];
  for (const f of unique) {
    if (extname(f).toLowerCase() === '.json') findings.push(...lintJsonManifest(f));
    else if (['.js', '.mjs'].includes(extname(f).toLowerCase())) findings.push(...lintCodeFile(f, { checkAiSmell }));
  }
  return findings;
}

function collectFiles(absPath, out = [], filterGraphicsDir = false, allowJson = false) {
  if (!existsSync(absPath)) return out;
  const st = statSync(absPath);
  if (st.isFile()) {
    const ext = extname(absPath).toLowerCase();
    if (ext === '.js' || ext === '.mjs' || (allowJson && ext === '.json')) out.push(absPath);
    return out;
  }
  for (const entry of readdirSync(absPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'out' || entry.name === '.git') continue;
    const child = join(absPath, entry.name);
    if (entry.isDirectory()) {
      collectFiles(child, out, filterGraphicsDir, allowJson);
    } else {
      const ext = extname(entry.name).toLowerCase();
      const rel = posix(relative(ROOT, child));
      if (ext === '.js' || ext === '.mjs') {
        if (!filterGraphicsDir || rel.includes('/graphics/')) out.push(child);
      } else if (allowJson && ext === '.json') {
        out.push(child);
      }
    }
  }
  return out;
}

// Chỉ chạy CLI khi gọi trực tiếp bằng `node documentary/tools/gfx-lint.mjs`
const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const argv = process.argv.slice(2);
  const STRICT = argv.includes('--strict');
  const JSON_OUT = argv.includes('--json');
  const targets = argv.filter((a) => !a.startsWith('--'));

  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(`Dùng:
  node documentary/tools/gfx-lint.mjs [file-hoặc-thư-mục...] [--strict] [--json]

Mặc định quét mọi file .js/.mjs nằm trong scripts/**/graphics/ và documentary/graphics/.
Có thể truyền thêm file .json (manifest tập) để kiểm tra lặp nguồn (no-duplicate-source).`);
    process.exit(0);
  }

  const files = [];
  if (targets.length) {
    for (const t of targets) collectFiles(resolve(ROOT, t), files, false, true);
  } else {
    collectFiles(join(ROOT, 'documentary', 'graphics'), files, false, false);
    collectFiles(join(ROOT, 'scripts'), files, true, false);
  }
  files.sort();

  const allFindings = lintPaths(files, { checkAiSmell: targets.length > 0 });
  const errors = allFindings.filter((x) => x.severity === 'ERROR');
  const warns = allFindings.filter((x) => x.severity === 'WARN');

  if (JSON_OUT) {
    console.log(JSON.stringify({ scanned: files.length, errors: errors.length, warnings: warns.length, findings: allFindings }, null, 2));
  } else {
    console.log(`gfx-lint: đã quét ${files.length} file — ${errors.length} ERROR, ${warns.length} WARN${STRICT ? ' (--strict)' : ''}`);
    if (allFindings.length) {
      let curFile = '';
      for (const f of allFindings) {
        if (f.file !== curFile) {
          console.log(`\n${f.file}`);
          curFile = f.file;
        }
        const badge = f.severity === 'ERROR' ? '✖ ERROR' : '⚠ WARN ';
        console.log(`  L${String(f.line).padEnd(4)} ${badge} [${f.rule}] ${f.message}`);
      }
    } else {
      console.log('✔ Không phát hiện vi phạm.');
    }
  }

  if (errors.length > 0 || (STRICT && warns.length > 0)) process.exit(1);
}
