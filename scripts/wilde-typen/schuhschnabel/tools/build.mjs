import { readFileSync, writeFileSync } from 'node:fs';
import { buildShort } from '../../tools/build-short.mjs';

const slug = 'schuhschnabel';
const out = `out/wilde-typen/${slug}/${slug}`;
const voiceStart = 0.44;
const openingPad = voiceStart - 0.24;
const round = (n) => Math.round(n * 1000) / 1000;
const callout = (at, white, yellow, size, y = 262) => ({
  type: 'pop', at, parts: [[white, 'w'], [yellow, '']], size, y,
});
const question = (at) => callout(at, 'VERBEUGEN', 'ODER RENNEN?', 112, 248);
let subtitleCues;

buildShort(slug, (mark, cues) => {
  subtitleCues = Object.values(cues);
  const at = (id, word, offset = 0) => round(mark(id, word) + offset);
  const start = (id) => cues[id].start;
  const still = (start, bg, focus, zoom, fx = [], label = null) => ({ start, bg, focus, zoom, fx, label });
  const video = (start, bg, from, focus, zoom, fx = []) => ({ start, bg, from, focus, zoom, fx });
  const eyeContact = [0.51, 0.49];
  const finalPortrait = round(cues.c05.end - 0.73);
  const hook = at('c01', 'Maschinengewehr', -0.04);
  const height = at('c02', 'anderthalb');
  const swamp = at('c02', 'Er');
  const statue = at('c02', 'regungslos', 0.43);
  const shoe = at('c02', 'Und');
  const strike = at('c03', 'blitzschnell');
  const lungfish = at('c03', 'Lungenfische');
  const croc = at('c03', 'junge', -0.14);
  const bow = at('c04', 'verbeugen', -0.1);
  const clatterAt = at('c04', 'klappern');
  const asked = at('c05', 'Würdest');
  const answer = at('c05', 'verbeugen');

  return {
    scenes: [
      still(0, 'forward', eyeContact, [1.03, 1.17],
        [callout(0.03, 'KLINGT WIE', 'EIN MG?!', 123, 164)]),
      video(hook + 0.76, 'ueno', 1.85, [0.43, 0.48], [1.03, 1.08]),
      still(start('c02'), 'full', [0.56, 0.52], [1, 1.06],
        [callout(height, 'BIS ZU', '1,50 METER', 127, 1120)]),
      still(swamp, 'wetlands', [0.46, 0.55], [1.19, 1.36]),
      still(statue, 'reeds', [0.50, 0.48], [1, 1.06],
        [callout(statue + 0.12, 'STUNDENLANG', 'STILL', 119, 1210)]),
      still(shoe, 'bill', [0.57, 0.51], [1.01, 1.11]),
      still(at('c02', 'Holzschuh', -0.45), 'eye', [0.67, 0.48], [1.04, 1.2]),
      still(strike, 'hunting', [0.51, 0.56], [1.13, 1.30],
        [callout(strike + 0.04, 'SCHLÄGT', 'BLITZSCHNELL ZU', 94, 235)]),
      still(lungfish, 'lungfish', [0.56, 0.56], [1.03, 1.14], [], 'Illustration'),
      still(croc, 'croc', [0.68, 0.39], [1.01, 1.09],
        [callout(croc + 0.12, 'SOGAR JUNGE', 'KROKODILE', 116, 240)], 'Illustration'),
      still(start('c04'), 'zoo', [0.44, 0.49], [1.15, 1.19],
        [callout(start('c04') + 0.10, 'HÖFLICHER', 'DINO', 129, 245)]),
      video(bow, 'bow', 0, [0.39, 0.52], [1.02, 1.11]),
      video(clatterAt, 'clatter', 0, [0.41, 0.42], [1.01, 1.07]),
      still(start('c05'), 'portrait', [0.46, 0.48], [1.15, 1.17],
        [callout(start('c05') + 0.08, 'GENTLEMAN', 'DER URZEIT', 120, 242)]),
      still(asked, 'side', [0.45, 0.50], [1.02, 1.10], [question(answer)]),
      still(finalPortrait, 'forward', eyeContact, [1.11, 1.03], [question(finalPortrait - 0.32)]),
    ],
    sfx: [],
  };
});

const path = `${out}.js`;
const assignment = 'window.QUIZ_DATA = ';
const data = JSON.parse(readFileSync(path, 'utf8').trim().slice(assignment.length, -1));
const { doc, audio } = data;
const shift = (t) => round(t + openingPad);
doc.total = shift(doc.total);
doc.captions = [];
doc.profile.timing.fadeOut = 0;
doc.scripts.push('../scripts/wilde-typen/schuhschnabel/graphics.js');
for (const cue of doc.cues) {
  cue.start = shift(cue.start);
  cue.end = shift(cue.end);
}
for (const [i, shot] of doc.shots.entries()) {
  if (i > 0) shot.start = shift(shot.start);
  shot.end = shift(shot.end);
  for (const effect of shot.params.fx) effect.at = shift(effect.at);
}
for (const drop of doc.comedyDrops) drop.t = shift(drop.t);
for (const sound of audio.shortsSfx) sound.t = shift(sound.t);
const greeting = doc.shots.find(({ bg }) => bg === 'clatter');
audio.shortsSfx.push(
  { tag: 'animal_hook', file: `audio/wilde-typen/${slug}/hook-clatter.wav`, t: 0, db: -4 },
  { tag: 'animal_greeting', file: `audio/wilde-typen/${slug}/greeting-clatter.wav`, t: greeting.start, db: -14 },
);
audio.shortsSfx.sort((a, b) => a.t - b.t);
Object.assign(audio.music, {
  start: 33.8,
  fadeIn: 0,
  fadeOut: 0.28,
  filter: `volume='clip((t-${voiceStart})/0.18,0,1)':eval=frame`,
});
audio.duck = { threshold: 0.06, ratio: 2.4, attack: 20, release: 330 };
writeFileSync(path, assignment + JSON.stringify(data) + ';\n');

const voiceList = readFileSync(`scripts/wilde-typen/${slug}/voice-list.md`, 'utf8');
const lines = [...voiceList.matchAll(/^### (c\d+)[^\n]*\n[\s\S]*?```\n([\s\S]*?)\n```/gm)];
const isWord = (text) => /[\p{L}\p{N}]/u.test(text);
const breakAfter = new Set(['Pflegern']);
const subtitles = [];
for (const [, id, text] of lines) {
  const cue = subtitleCues.find((item) => item.id === id);
  let i = 0;
  let words = [];
  const chunks = text.trim().split(/\s+/);
  for (const token of chunks) {
    if (!isWord(token)) {
      if (words.length) {
        words.at(-1).text += ` ${token}`;
        flush();
      }
      continue;
    }
    words.push({ ...cue.words[i++], text: token });
    if (/[.?!]$/.test(token) || breakAfter.has(token)) flush();
  }
  flush();
  function flush() {
    if (!words.length) return;
    subtitles.push({
      start: shift(cue.start + words[0].start),
      end: shift(cue.start + words.at(-1).end + 0.10),
      text: wrapSubtitle(words.map((word) => word.text).join(' ')),
    });
    words = [];
  }
}
function wrapSubtitle(text) {
  if (text.length <= 42) return text;
  const middle = text.length / 2;
  const breaks = [...text.matchAll(/ /g)];
  const split = breaks.reduce((best, match) => Math.abs(match.index - middle) < Math.abs(best - middle) ? match.index : best, 0);
  return `${text.slice(0, split)}\n${text.slice(split + 1)}`;
}
const srtTime = (t) => new Date(Math.round(t * 1000)).toISOString().slice(11, 23).replace('.', ',');
const srt = subtitles.map(({ start, end, text }, i) => {
  const next = subtitles[i + 1]?.start ?? doc.total;
  const stop = Math.min(Math.max(end, start + 0.75), next - 0.025, doc.total);
  return `${i + 1}\n${srtTime(start)} --> ${srtTime(stop)}\n${text}\n`;
}).join('\n');
writeFileSync(`${out}.de.srt`, srt, 'utf8');
console.log(`Schuhschnabel · ${doc.total}s · ${subtitles.length} dòng SRT · gõ mỏ @0 và @${greeting.start}s · 2 nhịp ngắt nhạc`);
