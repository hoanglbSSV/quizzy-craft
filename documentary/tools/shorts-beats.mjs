const actionTags = new Set(['whoosh', 'pop', 'ding', 'thud', 'tick', 'bloop', 'riser']);
const dropTags = new Set(['record_scratch', 'bloop']);
const round = (time) => Math.round(time * 1000) / 1000;
const tokens = (text) => text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

function wordTime({ at, cue }, wordsByCue, context, punchline) {
  const anchor = typeof at === 'string' && at.match(/^@(.+?)(?:#([1-9]\d*))?(>)?([+-]\d+(?:\.\d+)?)?$/);
  const words = Object.hasOwn(wordsByCue, cue) && wordsByCue[cue];
  if (!anchor || !words || (punchline && (anchor[3] || anchor[4]))) {
    throw new Error(`${context}: cần cue đã căn và mốc @từ${punchline ? ' ở đầu từ chốt' : ''}, nhận ${cue ?? '?'} ${at}.`);
  }
  const [, phrase, occurrence = '1', end, offset = '0'] = anchor;
  const wanted = tokens(phrase);
  const actual = words.flatMap((word) => tokens(word.text).map((token) => ({ token, word })));
  let remaining = Number(occurrence);
  for (let i = 0; wanted.length && i <= actual.length - wanted.length; i++) {
    if (!wanted.every((token, j) => token === actual[i + j].token) || --remaining !== 0) continue;
    const match = actual.slice(i, i + wanted.length);
    const time = end ? match.at(-1).word.end : match[0].word.start;
    if (match.some(({ word }) => word.estimated) || !Number.isFinite(time)) break;
    return time + Number(offset);
  }
  throw new Error(`${context}: thiếu mốc từ thật cho ${cue} ${at}. Căn lại thoại hoặc chọn từ đã khớp.`);
}

// Word timings supplied by each builder are already in seconds on the final Short timeline.
export function applyShortsBeats(data, beats, wordsByCue = {}) {
  if (beats === undefined) return data;
  if (!Array.isArray(beats)) throw new Error('shortsBeats phải là một danh sách.');
  if (!beats.length) return data;

  const effects = [];
  const drops = [];
  const addSound = (tag, t, db = -17) => {
    if (!Number.isFinite(db) || db < -18 || db > -16) throw new Error(`${tag}: db phải trong khoảng −18 đến −16 dB so với thoại.`);
    effects.push({ tag, file: `assets/sfx/${tag}.wav`, t, db });
  };
  for (const [i, beat] of beats.entries()) {
    const context = `shortsBeats[${i}]`;
    const tag = beat?.tag;
    const punchline = tag === 'COMEDY_DROP';
    if (!punchline && !actionTags.has(tag)) throw new Error(`${context}: thẻ không hợp lệ (${tag}).`);
    const t = round(typeof beat.at === 'number' && !punchline && beat.cue === undefined
      ? beat.at : wordTime(beat, wordsByCue, context, punchline));
    if (!Number.isFinite(t) || t < 0 || t >= data.doc.total) throw new Error(`${context}: mốc ${t}s ngoài timeline.`);
    if (!punchline) {
      addSound(tag, t, beat.db);
      continue;
    }
    if (t < 0.4) throw new Error(`${context}: cần đủ 0,4 s trước từ chốt.`);
    if (beat.reaction !== undefined && (typeof beat.reaction !== 'string' || !beat.reaction.trim())) {
      throw new Error(`${context}: reaction phải là chữ hiện trên hình.`);
    }
    drops.push({ t, reaction: beat.reaction?.trim() });
    if (beat.sfx !== undefined) {
      if (!dropTags.has(beat.sfx)) throw new Error(`${context}: SFX của COMEDY_DROP phải là record_scratch hoặc bloop.`);
      addSound(beat.sfx, t, beat.db);
    }
  }
  effects.sort((a, b) => a.t - b.t);
  for (let i = 1; i < effects.length; i++) {
    if (Math.round((effects[i].t - effects[i - 1].t) * 1000) >= 1200) continue;
    throw new Error(`shortsBeats: ${effects[i - 1].tag} (${effects[i - 1].t}s) và ${effects[i].tag} (${effects[i].t}s) cần cách nhau ≥ 1,2 s.`);
  }
  drops.sort((a, b) => a.t - b.t);
  if (drops.length > 2) throw new Error('shortsBeats: dùng tối đa hai COMEDY_DROP.');

  if (effects.length) (data.audio ??= {}).shortsSfx = effects;
  if (drops.length) data.doc.comedyDrops = drops;
  return data;
}
