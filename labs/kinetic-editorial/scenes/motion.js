const { gsap } = window;

export const clamp = (fraction) => Math.max(0, Math.min(1, fraction));
export const progress = (time, start, duration) => clamp((time - start) / duration);
export const out = gsap.parseEase('power3.out');
export const back = gsap.parseEase('back.out(1.45)');
export const elastic = gsap.parseEase('elastic.out(1, 0.4)');

const numberWords = {
  10: 'ten',
  80: 'eighty',
  1200: 'twelve hundred',
  '1,200': 'twelve hundred',
};

function tokens(text) {
  return (text.toLowerCase().match(/\d[\d,]*\d|\d|[a-z]+/g) ?? [])
    .flatMap((token) => (numberWords[token] ?? token).split(' '));
}

export function cue(words, estimate, ...phrases) {
  for (const source of [words, estimate]) {
    const list = source.flatMap((word) => tokens(word.w).map((token) => ({ token, ...word })));
    for (const phrase of phrases) {
      const query = tokens(phrase);
      const index = list.findIndex((_, i) => query.every((token, offset) => token === list[i + offset]?.token));
      if (index !== -1) return { start: list[index].s, end: list[index + query.length - 1].e };
    }
  }
  throw new Error('Unknown voice cue: ' + phrases.join(' / '));
}
