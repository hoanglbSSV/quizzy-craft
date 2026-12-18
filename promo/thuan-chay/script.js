// Kịch bản VO + mốc đồ hoạ cho Thuần Chay · Bột Nghệ Gạo Lứt (dùng chung cho tools/*.mjs và trang).
// Lời đọc nguyên văn của khách: scripts/thuan-chay/client-script.md.
//
// Mỗi cụm phụ đề: show = chữ trên Subtext Bar (4–7 từ), say = chữ đưa cho TTS và để so khớp whisper (số viết thành chữ).
// MỌI mốc hình bám theo TỪ trong lời đọc (CUES.at = cụm từ trong `say`), KHÔNG ghi số giây cứng:
// thay file voice → chạy `node promo/thuan-chay/tools/sync.mjs` → timing.js mới → toàn bộ cảnh/chữ tự khớp lại.

export const CUTS = {
  demo: [
    { id: 'p1a', show: 'Hơn 1 triệu lượt bán,', say: 'Hơn một triệu lượt bán,' },
    { id: 'p1b', show: '40 ngàn đánh giá 5 sao!', say: 'bốn mươi ngàn đánh giá năm sao!' },
    { id: 'p1c', show: 'Bột Nghệ Gạo Lứt Thuần Chay', say: 'Bột Nghệ Gạo Lứt Thuần Chay' },
    { id: 'p1d', show: 'có gì mà được nhiều khách hàng', say: 'có gì mà được nhiều khách hàng' },
    { id: 'p1e', show: 'tin tưởng đến vậy?', say: 'tin tưởng đến vậy?' },
    { id: 'p2a', show: 'Với thành phần chính là nghệ', say: 'Với thành phần chính là nghệ' },
    { id: 'p2b', show: 'chứa rất nhiều curcumin,', say: 'chứa rất nhiều curcumin,' },
    { id: 'p2c', show: 'nổi tiếng với công dụng', say: 'nổi tiếng với công dụng' },
    { id: 'p2d', show: 'giúp bụng khỏe hơn,', say: 'giúp bụng khỏe hơn,' },
    { id: 'p2e', show: 'da căng mịn, mờ thâm', say: 'da căng mịn, mờ thâm' },
    { id: 'p2f', show: 'và cải thiện tình trạng', say: 'và cải thiện tình trạng' },
    { id: 'p2g', show: 'da không đều màu.', say: 'da không đều màu.' },
  ],
};

// Mốc đồ hoạ/cắt cảnh: `at` tìm tuần tự trong lời đọc (sau mốc trước). edge: 'start' (mặc định) | 'end'. lead: lùi sớm (giây).
// scene: cắt sang cảnh (cross-dissolve 0.25 s). show/hide: bật/tắt component. sfx: âm kèm theo.
export const CUES = {
  demo: [
    { at: 'triệu', lead: 0.25, show: 'card1', sfx: 'pop' },
    { at: 'bốn mươi', lead: 0.25, show: 'card2', sfx: 'pop' },
    { at: 'Bột Nghệ', lead: 0.12, scene: 'hero', hide: ['card1', 'card2'], show: 'title' },
    { at: 'Với', lead: 0.12, scene: 'rice', hide: ['title'], sfx: 'whoosh' },
    { at: 'nghệ', lead: 0.1, show: 'pill1', sfx: 'tick' },
    { at: 'nổi tiếng', lead: 0.12, scene: 'sip' },
    { at: 'bụng', lead: 0.1, show: 'pill2', sfx: 'tick' },
    { at: 'da căng', lead: 0.12, scene: 'skin', hide: ['pill1', 'pill2'], show: 'pill3', sfx: 'tick' },
    { at: 'màu', edge: 'end', lead: -0.3, scene: 'cta', hide: ['pill3'], show: 'cta', sfx: 'ding' },
  ],
};

// Footage từng cảnh (TẠM: stock Pixabay đến khi khách gửi footage – thay `src` rồi chạy lại tools/prep.mjs).
// in = điểm vào (giây), x = tâm khung dọc khi cắt từ clip ngang (0–1), speed = tốc độ phát.
export const CLIPS = {
  hook: { src: 'source/thuan-chay/stock/s1b-woman-bed-sip.mp4', in: 2.6, x: 0.5, note: 'TẠM – Shot 1: mẫu nữ uống ly nghệ' },
  rice: { src: 'source/thuan-chay/stock/s3-turmeric-rice.mp4', in: 0.8, x: 0.5, note: 'TẠM – Shot 5: nghệ + gạo (source trám)' },
  sip: { src: 'source/thuan-chay/stock/s1-woman-sip.mp4', in: 14.2, x: 0.5, note: 'TẠM – Shot 9: mẫu nhấp ngụm' },
  skin: { src: 'source/thuan-chay/stock/s5-skin-glow.mp4', in: 1.6, x: 0.5, note: 'TẠM – da căng mịn' },
};
export const STILLS = {
  ctaBg: { src: 'source/thuan-chay/stock/s4-golden-latte.jpg', blur: 22, note: 'nền mờ packshot (ly nghệ vàng)' },
};

// Phần đuôi không có lời: thời lượng cảnh CTA trước khi nối outro gốc.
export const TAIL = { demo: { cta: 2.2 } };

// Âm thanh. db của SFX = mức trung bình so với giọng đọc (render.mjs tự đo). Nhạc: musicDb = mức nhạc so với giọng TRƯỚC ducking.
export const AUDIO = {
  voiceDelay: 0.35,                                   // giọng bắt đầu sau 0.35 s (cảnh hook mở trước một nhịp)
  sfx: {
    pop: { file: 'assets/sfx/pop.wav', db: -17 },     // soft pop khi card social proof hiện
    tick: { file: 'assets/sfx/tick.wav', db: -24 },   // chạm rất nhẹ khi pill hiện
    whoosh: { file: 'assets/sfx/whoosh.wav', db: -18 },
    ding: { file: 'assets/sfx/ding.wav', db: -12 },   // soft bell ở CTA
  },
  music: { file: 'audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3', start: 0, musicDb: -15, fadeIn: 0.4, fadeOut: 0.6 },
  duck: { threshold: 0.03, ratio: 3.5, attack: 25, release: 450 },
  targetLufs: -14,
  outro: 'source/thuan-chay/outtro mới.mp4',
  xfade: 0.25,
};
