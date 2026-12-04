/* KLK-458 — bản thật (không phải demo): 36s · 1080×1920 · 30fps · 6 cảnh, từ 4 ảnh thật.
   Dữ kiện căn hộ (tên dự án, giá, diện tích, số phòng, liên hệ) CHƯA có → null = ẩn. "KLK-458" chỉ là mã bộ ảnh tạm lấy từ tên file.
   Nhạc/voice: tạm tắt bằng cờ bên dưới. Khi đã đặt file vào audio/apartment/klk-458/ → đổi cờ thành true và chạy preflight.
   Lời đọc cần cung cấp: scripts/apartment/klk-458/voice-list.md */
const VOICE_READY = false;
const MUSIC_READY = false;

window.QUIZ_DATA = {
  version: 1,
  id: 'klk-458',
  mode: 'final',
  output: { width: 1080, height: 1920, fps: 30, duration: 36 },
  profile: 'klk-modern-luxury-v1',
  brand: { name: 'KLK Develop' },                       // biểu trưng/tagline lấy từ profile
  listing: { displayName: null, assetSetCode: 'KLK-458', price: null, areaM2: null, bedrooms: null, bathrooms: null, contact: null },
  cta: 'Nhắn tin để tìm hiểu thêm',
  assets: [
    { id: 'living-wide', file: 'images/apartment/klk-458/KLK-458_01.jpg', room: 'living' },
    { id: 'living-close', file: 'images/apartment/klk-458/KLK-458_02.jpg', room: 'living' },
    { id: 'kitchen', file: 'images/apartment/klk-458/KLK-458_03.jpg', room: 'kitchen' },
    { id: 'reverse-wide', file: 'images/apartment/klk-458/KLK-458_05.jpg', room: 'living-kitchen-dining' },
  ],
  scenes: [
    { id: 's01', start: 0, end: 5, preset: 'hero-reveal', asset: 'living-wide', theme: 'dark',
      kicker: 'Bộ ảnh căn hộ · KLK-458', headline: ['Không gian thật.', 'Dấu ấn riêng.'], accentLine: 1, smallprint: 'Khám phá qua ảnh thực tế',
      focal: [0.4, 0.56], motion: { from: 1, to: 1.1, drift: [[0.4, 0.56], [0.3, 0.56]] } },
    { id: 's02', start: 5, end: 10, preset: 'editorial-wide', asset: 'reverse-wide', theme: 'light', transition: 'wipe-up',
      headline: ['Một nhịp sống,', 'liền mạch.'], caption: 'Phòng khách · bếp · bàn ăn',
      motion: { from: 1, to: 1.05, drift: [[0.28, 0.5], [0.78, 0.5]] } },
    { id: 's03', start: 10, end: 17, preset: 'indexed-features', asset: 'living-wide', theme: 'dark', transition: 'wipe-left',
      headline: 'Phòng khách.', caption: 'Tông trung tính, ánh đèn ấm',
      callouts: [
        { text: 'Sofa tông xám', anchor: [0.24, 0.74], show: [10.8, 13.9] },
        { text: 'Đèn sàn ánh ấm', anchor: [0.35, 0.49], show: [11.7, 16.4] },
        { text: 'Kệ thấp tông gỗ', anchor: [0.76, 0.73], show: [14.0, 16.4] },
      ] },
    { id: 's04', start: 17, end: 22, preset: 'detail-split', asset: 'living-close', theme: 'dark', transition: 'wipe-up',
      headline: ['Ánh sáng ấm.', 'Khoảng nghỉ riêng.'], caption: 'Sofa & ánh đèn ấm', focal: [0.72, 0.5],
      motion: { from: 1, to: 1.1, drift: [[0.72, 0.5], [0.52, 0.5]] } },
    { id: 's05', start: 22, end: 29, preset: 'indexed-features', asset: 'kitchen', theme: 'light', transition: 'wipe-left',
      headline: 'Góc bếp gọn gàng.',
      callouts: [
        { text: 'Tủ bếp sáng màu', anchor: [0.52, 0.33], show: [22.8, 25.7] },
        { text: 'Đèn hắt dưới tủ', anchor: [0.61, 0.48], show: [23.8, 28.4] },
        { text: 'Bồn rửa', anchor: [0.57, 0.61], show: [25.9, 28.4] },
      ] },
    { id: 's06', start: 29, end: 36, preset: 'brand-close', asset: 'living-wide', theme: 'dark', transition: { type: 'fade', dur: 0.8 },
      headline: ['Xem tận mắt.', 'Cảm nhận riêng.'], accentLine: 1, caption: 'Khám phá căn hộ cùng KLK Develop', smallprint: 'KLK-458 · Ảnh thực tế',
      focal: [0.36, 0.5], motion: { from: 1, to: 1.1, drift: [[0.36, 0.5], [0.5, 0.5]] } },
  ],
  audio: {
    music: MUSIC_READY ? { file: 'audio/apartment/klk-458/music.mp3', volume: 0.35, fadeIn: 0.6, fadeOut: 1.5 } : null,
    voice: VOICE_READY ? [
      { file: 'audio/apartment/klk-458/vo-01.mp3', scene: 's01', delay: 0.7 },
      { file: 'audio/apartment/klk-458/vo-02.mp3', scene: 's02', delay: 0.7 },
      { file: 'audio/apartment/klk-458/vo-03.mp3', scene: 's03', delay: 0.7 },
      { file: 'audio/apartment/klk-458/vo-04.mp3', scene: 's04', delay: 0.7 },
      { file: 'audio/apartment/klk-458/vo-05.mp3', scene: 's05', delay: 0.7 },
      { file: 'audio/apartment/klk-458/vo-06.mp3', scene: 's06', delay: 0.7 },
    ] : [],
    sfx: 'none',
    targetLufs: -16,
    duck: { threshold: 0.04, ratio: 3, attack: 15, release: 400 },
  },
  claims: [
    { text: 'Sofa tông xám', basis: 'visible', asset: 'living-wide' },
    { text: 'Đèn sàn ánh ấm', basis: 'visible', asset: 'living-wide' },
    { text: 'Kệ thấp tông gỗ', basis: 'visible', asset: 'living-wide' },
    { text: 'Tông trung tính, ánh đèn ấm', basis: 'visible', asset: 'living-wide' },
    { text: 'Sofa & ánh đèn ấm', basis: 'visible', asset: 'living-close' },
    { text: 'Tủ bếp sáng màu', basis: 'visible', asset: 'kitchen' },
    { text: 'Đèn hắt dưới tủ', basis: 'visible', asset: 'kitchen' },
    { text: 'Bồn rửa', basis: 'visible', asset: 'kitchen' },
    { text: 'Phòng khách · bếp · bàn ăn', basis: 'visible', asset: 'reverse-wide' },
    { text: 'Không gian thật. Dấu ấn riêng.', basis: 'creative' },
    { text: 'Một nhịp sống, liền mạch.', basis: 'creative' },
    { text: 'Ánh sáng ấm. Khoảng nghỉ riêng.', basis: 'creative' },
    { text: 'Góc bếp, gọn gàng.', basis: 'creative' },
    { text: 'Xem tận mắt. Cảm nhận riêng.', basis: 'creative' },
    { text: 'Ảnh thực tế', basis: 'user' },
  ],
};
