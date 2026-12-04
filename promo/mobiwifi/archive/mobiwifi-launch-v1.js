// Dữ liệu video MobiWifi 5G (30s, tiếng Việt, 1920×1080, 30fps).
// File này chứa: token màu, nội dung chữ, mốc VO (id = scene của renderer), cấu hình âm thanh.
// Mốc HÌNH nằm trong app.js (tuyệt đối theo timeline.json). Mốc VO: start theo brief, end đã đo từ file thoại.
// Thiếu/đổi nội dung: sửa ở đây rồi chụp lại `--snap`.

window.MOBI = {
  total: 30,
  seed: 20261117,

  // Token đề xuất (không phải mã thương hiệu chính thức) — xem scripts/mobiwifi-5g/reference-analysis.md
  tokens: {
    night: '#0A0F53', indigo: '#0F0877', violet: '#280D75',
    cyan: '#38CFFF', magenta: '#D946D8', white: '#F7FAFF', ink: '#0A164D',
    slate: '#8582C4',            // cáp xám tím trước khi "kích hoạt"
    endBlue: '#0B3FB8',          // nền end frame (xanh gần nhận diện MobiFone, ít chi tiết)
  },

  text: {
    s1: { eyebrow: 'INTERNET', lineA: 'SAO PHẢI ', lineB: 'PHỨC TẠP', lineC: '?' },
    product: 'MOBIWIFI 5G',
    benefit: 'CẮM ĐIỆN, CÓ WIFI NGAY!',
    s3: ['INTERNET KHÔNG DÂY', 'THẾ HỆ MỚI'],
    speed: { label: 'TỐC ĐỘ LÊN ĐẾN', value: 400, unit: 'Mbps', note: 'Tốc độ tùy gói cước và điều kiện phủ sóng.' },   // note: DRAFT chờ khách chốt
    devices: { a: 'KẾT NỐI NHIỀU THIẾT BỊ', b: 'LINH HOẠT MỌI VỊ TRÍ', note: 'Sử dụng tại khu vực có vùng phủ 5G phù hợp.' },       // DRAFT
    price: { pre: 'CHỈ TỪ', value: '137.000', cur: 'Đ', unit: '/THÁNG', note: 'Giá quy đổi theo chu kỳ đăng ký; áp dụng theo gói cước.' }, // DRAFT
    offers: [{ months: 6, gift: 1 }, { months: 12, gift: 2 }],
    offerWords: { reg: 'ĐĂNG KÝ', month: 'THÁNG', gift: 'TẶNG' },
    end: { name: 'MobiWifi 5G', cta: 'ĐĂNG KÝ NGAY!', coverage: 'KIỂM TRA VÙNG PHỦ MIỄN PHÍ', url: 'example.com/mobiwifi-5g' },   // url = SAMPLE
  },

  // Lời đọc: `start` theo timeline.json; `end` = start + độ dài file thoại đã đo (ffprobe). Renderer gắn file thoại theo id này.
  voice: [
    { id: 'v01', start: 0.40, end: 3.56, text: 'Internet chậm, lắp đặt lâu, phải kéo cáp, khoan tường?' },
    { id: 'v02', start: 5.10, end: 8.73, text: 'Đã có MobiWifi 5G – Internet không dây thế hệ mới!' },
    { id: 'v03', start: 9.15, end: 10.95, text: 'Cắm điện là có WiFi ngay!' },
    { id: 'v04', start: 12.05, end: 14.32, text: 'Tốc độ lên đến bốn trăm mê ga bít mỗi giây!' },
    { id: 'v05', start: 15.15, end: 17.42, text: 'Kết nối nhiều thiết bị, linh hoạt vị trí đặt.' },
    { id: 'v06', start: 19.15, end: 21.58, text: 'Chỉ từ một trăm ba mươi bảy nghìn đồng mỗi tháng!' },
    { id: 'v07', start: 21.75, end: 25.15, text: 'Đăng ký sáu tháng tặng một tháng, mười hai tháng tặng hai tháng!' },
    { id: 'v08', start: 25.45, end: 29.08, text: 'Đăng ký tư vấn, kiểm tra vùng phủ miễn phí ngay hôm nay!' },
  ],

  reviewTimes: [2.2, 5.8, 9.5, 13.7, 17.2, 20.6, 23.4, 28.5],

  // Trạng thái hiển thị trên thanh review NGOÀI khung video (không có trong render)
  status: [
    'Thiết bị: packshot wifi5g.png do khách cung cấp (nền trong suốt)',
    'SAMPLE: URL example.com/mobiwifi-5g (chưa có QR)',
    'Logo: asset web chính thức, chờ biến thể chiến dịch',
    'DRAFT: 3 câu điều kiện (tốc độ / vùng phủ / giá quy đổi)',
    'Âm thanh: VO v01–v08 + nhạc music-edit.mp3 (drop 5,90s) + SFX',
  ],
};

// Khi đã có file thoại/nhạc: đổi VOICE_READY = true (hoặc để trống nếu chưa có).
// Tên file cần: promo/mobiwifi/audio/vo/v01.mp3 … v08.mp3, nhạc promo/mobiwifi/audio/music.mp3 — xem scripts/mobiwifi-5g/voice-list.md
const VOICE_READY = true;
const MUSIC_READY = true;

window.QUIZ_DATA = {
  title: 'MobiWifi 5G',
  audio: Object.assign(
    {},
    (VOICE_READY || MUSIC_READY) ? { sfxVolume: 0.45, voiceVolume: 1, duck: { threshold: 0.04, ratio: 2.2, attack: 20, release: 450 }, targetLufs: -14 } : {},
    VOICE_READY ? { voice: window.MOBI.voice.map((v) => ({ scene: v.id, file: `promo/mobiwifi/audio/vo/${v.id}.mp3`, delay: 0 })) } : {},
    MUSIC_READY ? { music: { file: 'promo/mobiwifi/audio/music-edit.mp3', volume: 0.30, fadeIn: 0.05, fadeOut: 1.5, filter: "highpass=f=35,equalizer=f=2000:t=q:w=1:g=-2.5,volume=1.45:enable='between(t,5.7,8.4)'" } } : {},
  ),
};
