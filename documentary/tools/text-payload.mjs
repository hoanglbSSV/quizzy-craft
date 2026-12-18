import { readFileSync } from 'node:fs';

export function readUtf8(file) {
  const bytes = readFileSync(file);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch (cause) {
    throw new Error(`${file}: file không phải UTF-8 hợp lệ`, { cause });
  }
}

export function assertTextPayload(value, path) {
  if (typeof value === 'string') {
    if (value.includes('\uFFFD')) throw new Error(`${path}: chứa ký tự thay thế U+FFFD`);

    // URL query strings and punctuation at the end of ordinary questions are valid.
    const text = value.replace(/(?:https?:\/\/|file:\/\/|www\.)[^\s<>]+/gi, '');
    const bad = /\?(?=[\p{L}\p{M}\p{N}])|(?<=[\p{L}\p{M}\p{N})\]])[ \t]+\?(?=[ \t]+["„“\p{L}\p{N}])/u.exec(text);
    if (bad) {
      const context = text.slice(Math.max(0, bad.index - 25), bad.index + 30);
      throw new Error(`${path}: dấu "?" bất thường gần ${JSON.stringify(context)}`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => assertTextPayload(item, `${path}[${i}]`));
  } else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      assertTextPayload(key, `${path} (tên trường)`);
      assertTextPayload(item, `${path}.${key}`);
    }
  }
}

export function parseCompiledPayload(source) {
  const assignment = /^\s*window\.QUIZ_DATA\s*=\s*/m.exec(source);
  if (!assignment) return null;
  try {
    return JSON.parse(source.slice(assignment.index + assignment[0].length).trim().replace(/;\s*$/, ''));
  } catch {
    return null;  // Hand-written JS is validated after loading the page.
  }
}
