export const total = 14.5;
export const bpm = 128;
export const beat = 60 / bpm;
const drop = 3;

export const cut = {
  team: drop,
  limit: drop + 7 * beat,
  benefits: 8.5,
  contact: drop + 17 * beat,
};

export const scenes = [
  { id: 'hook', start: 0 },
  { id: 'lineup', start: cut.team },
  { id: 'limit', start: cut.limit },
  { id: 'benefits', start: cut.benefits },
  { id: 'contact', start: cut.contact },
];

export const voice = [
  { id: 'v01', start: 0.2, end: 2.7, text: 'Cuối năm cần vốn xoay xở công việc?' },
  { id: 'v02', start: 3.1, end: 6, text: 'Có ngay team Ét Finance Huế hỗ trợ tận nơi!' },
  { id: 'v03', start: 6.3, end: 10.8, text: 'Hạn mức đến một trăm triệu. Chuẩn bị căn cước công dân, không cần thế chấp!' },
  { id: 'v04', start: 11.1, end: 14.2, text: 'Nhắn tin ngay để kiểm tra hạn mức miễn phí nhé!' },
];

export const benefitCues = [12, 13, 14].map((step) => drop + step * beat);
export const messageTime = drop + 23 * beat;

export const effects = [
  { type: 'whoosh', t: 2.69, dur: 0.31, pan: [-0.45, 0.25], gain: 0.36, low: true },
  { type: 'impact', t: cut.team, gain: 0.26 },
  { type: 'thump', t: cut.limit, gain: 0.19 },
  ...benefitCues.map((t, i) => ({ type: 'pop', t, f: 390 + i * 80, gain: 0.12 })),
  { type: 'beep', t: messageTime, f: 880, gain: 0.13 },
];

export const audio = {
  targetLufs: -15,
  voiceVolume: 1,
  sfxVolume: 0.48,
  voice: voice.map(({ id }) => ({ scene: id, file: `promo/sfinance-hue/audio/${id}.mp3`, delay: 0 })),
  music: {
    file: 'out/sfinance-hue-v2/music/house-fest-cut.mp3',
    volume: 0.40,
    fadeIn: 0.07,
    fadeOut: 0.27,
    filter: 'highpass=f=36,equalizer=f=2200:t=q:w=1.2:g=-2.5',
  },
  duck: { threshold: 0.048, ratio: 3, attack: 16, release: 150 },
};

if (typeof window !== 'undefined') window.QUIZ_DATA = { title: 'SFinance Huế', audio };
