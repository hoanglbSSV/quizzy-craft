// MobiWifi 5G — kịch bản hiện tại, phục hồi nền/chữ V1 và dùng logo sản phẩm chính thức (30s, 1920×1080, 30fps).
// File này chứa: token màu, nội dung chữ, mốc VO (id = scene của renderer), cấu hình âm thanh.
// Mốc HÌNH nằm trong app.js (tuyệt đối). Bản brief cũ lưu ở promo/mobiwifi/archive/ (app-v1.js, mobiwifi-launch-v1.js).

window.MOBI = {
  total: 30,
  seed: 20261117,

  // Phản hồi khách 19/11: nền xanh đậm nhưng loang đậm–nhạt (mesh gradient + aurora trôi chậm), sang và công nghệ.
  tokens: {
    night: '#040A3E', indigo: '#0A1E8E', violet: '#5B2FC9', royal: '#1E80FF',
    cyan: '#38CFFF', magenta: '#D946D8',
    paper: '#F4F8FC', paleBlue: '#DCECF8',   // mặt thẻ và chi tiết sáng; không dùng làm nền toàn khung
    white: '#F7FAFF',        // chữ chính V1 trên nền đêm
    ink: '#0A164D',          // chữ chính trên thẻ sáng
    blue: '#0061AF',         // xanh MobiFone: số lớn trên thẻ, màn hình thiết bị
    blueShadow: '#004B8D',   // cạnh vật thể
    signal: '#38CFFF',       // cyan V1: đơn vị Mbps, lõi đường sóng
    red: '#ED1C24',          // dấu hỏi, +1/+2, hộp quà, CTA
    edge: '#A9CDE6',         // cạnh thẻ trên nền sáng
  },

  // Nền "mesh gradient" xanh đậm: nền navy→royal chéo + 3 vầng sáng lệch tâm (azure chính, cyan phụ, tím rất nhẹ ở góc).
  // Vùng chữ (trái/trên) luôn đậm; vùng sáng nhất đặt sau vật thể/thẻ. Aurora trôi chậm (#aurora) và halo quanh thiết bị (#glow) nằm ở app.js.
  // a = vầng azure chính, b = vầng cyan phụ, c = vầng tím nhẹ.
  surfaces: (() => {
    const mesh = (a, b, c) => [
      `radial-gradient(ellipse 54% 66% at ${a},rgba(30,128,255,0.58),transparent 72%)`,
      `radial-gradient(ellipse 36% 46% at ${b},rgba(56,207,255,0.24),transparent 70%)`,
      `radial-gradient(ellipse 46% 58% at ${c},rgba(112,64,235,0.30),transparent 72%)`,
      'linear-gradient(135deg,#040A3E 0%,#0A1E8E 52%,#061266 100%)',
    ].join(',');
    return {
      hook: mesh('66% 72%', '90% 46%', '6% 94%'),
      hero: mesh('58% 62%', '80% 88%', '4% 96%'),
      studio: mesh('50% 58%', '84% 30%', '8% 90%'),
      price: mesh('72% 50%', '24% 58%', '94% 96%'),
      options: mesh('50% 56%', '50% 14%', '6% 92%'),
      offers: mesh('68% 56%', '26% 58%', '94% 94%'),
      end: mesh('30% 52%', '80% 28%', '96% 92%'),
    };
  })(),
  productLogo: { file: 'assets/mobiwifi-5g-logo.png', width: 2237, height: 1009 },
  // Chỉ giữ layout/chữ sau mốc này; line sáng, nền công nghệ và ánh CTA vẫn chạy theo playhead.
  // Đơn vị: thời gian THIẾT KẾ (sau bảng WARP trong app.js: 27,6 thiết kế = 26,6s thật).
  endLayoutHold: 27.6,

  // Mốc từ trong v06 (tính từ đầu file vo3/v06.mp3; trong bản thu gốc “mượn” ≈ 18,56s, “mua” ≈ 19,28s).
  optionCues: { borrow: 1.97, buy: 2.69 },

  text: {
    hook: ['MẠNG CHẬM', 'KÉO CÁP', 'KHOAN TƯỜNG'],           // mỗi cụm kèm dấu ? đỏ
    product: 'MOBIWIFI 5G',
    benefit: 'CẮM ĐIỆN CÓ WIFI NGAY!',
    speed: { label: 'TỐC ĐỘ LÊN ĐẾN', value: 400, unit: 'Mbps' },
    devices: { a: 'KẾT NỐI NHIỀU THIẾT BỊ', b: 'LINH HOẠT MỌI VỊ TRÍ' },
    price: { pre: 'CHỈ TỪ', value: 137000, cur: 'Đ', unit: '/THÁNG' },
    options: {
      head: ['2 PHƯƠNG ÁN', 'LINH HOẠT'],
      borrow: { tag: 'PHƯƠNG ÁN 1', title: 'MƯỢN THIẾT BỊ', sub: 'KHÔNG CẦN MUA BỘ PHÁT' },
      buy: { tag: 'PHƯƠNG ÁN 2', title: 'MUA THIẾT BỊ', sub: '(Cước chỉ 100K/tháng khi mua thiết bị)' },
    },
    offers: [{ months: 6, gift: 1 }, { months: 12, gift: 2 }],
    offerWords: { reg: 'ĐĂNG KÝ', month: 'THÁNG', gift: 'TẶNG' },
    end: { name: 'MobiWifi 5G', benefit: 'CẮM ĐIỆN CÓ WIFI NGAY!', cta: 'ĐĂNG KÝ NGAY!', coverage: 'KIỂM TRA VÙNG PHỦ MIỄN PHÍ', url: 'hanoi.mobifone.vn/wifi5g' },
  },

  // Lời đọc V6 = bản thu liền mạch của khách (audio/vo2/new voice.m4a, 28,39s), tách thành 8 đoạn tại các quãng lặng giữa câu
  // (audio/vo3/vNN.mp3; không đổi tốc độ, không rút quãng ngắt) và `start` = mốc cắt trong file gốc → ghép lại đúng nhịp đọc tự nhiên.
  // `end` = lúc câu nói xong (đo bằng silencedetect). Hình bám theo thoại (không ép thoại theo hình): app.js / app-portrait.js có bảng WARP
  // (thời gian thiết kế → thời gian thật). Muốn đổi nhịp: sửa bảng WARP ở CẢ HAI file.
  voice: [
    { id: 'v01', start: 0.00, end: 3.93, file: 'promo/mobiwifi/audio/vo3/v01.mp3', text: 'Mạng chậm, lắp đặt lâu, phải kéo cáp, khoan tường. Đừng lo!' },
    { id: 'v02', start: 4.04, end: 8.39, file: 'promo/mobiwifi/audio/vo3/v02.mp3', text: 'Đã có MobiWifi 5G của MobiFone, chỉ cần cắm điện có WiFi ngay.' },
    { id: 'v03', start: 8.60, end: 10.29, file: 'promo/mobiwifi/audio/vo3/v03.mp3', text: 'Tốc độ lên đến 400 Mbps,' },
    { id: 'v04', start: 10.46, end: 13.44, file: 'promo/mobiwifi/audio/vo3/v04.mp3', text: 'dễ dàng kết nối nhiều thiết bị, linh hoạt mọi vị trí.' },
    { id: 'v05', start: 13.65, end: 16.41, file: 'promo/mobiwifi/audio/vo3/v05.mp3', text: 'Giá chỉ từ 137.000 đồng mỗi tháng.' },
    { id: 'v06', start: 16.59, end: 19.93, file: 'promo/mobiwifi/audio/vo3/v06.mp3', text: 'Có 2 phương án linh hoạt, lựa chọn mượn hoặc mua thiết bị.' },
    { id: 'v07', start: 20.11, end: 24.89, file: 'promo/mobiwifi/audio/vo3/v07.mp3', text: 'Đăng ký 6 tháng, tặng 1 tháng. Đăng ký 12 tháng, tặng 2 tháng.' },
    { id: 'v08', start: 24.97, end: 27.87, file: 'promo/mobiwifi/audio/vo3/v08.mp3', text: 'Đăng ký ngay hôm nay để kiểm tra vùng phủ miễn phí nhé.' },
  ],

  reviewTimes: [1.2, 2.8, 4.6, 8.8, 11.0, 12.2, 14.5, 17.5, 21.5, 24.5, 28.5],

  status: [
    'Nền mesh xanh đậm loang đậm–nhạt + aurora trôi · halo quanh thiết bị/hộp quà · dây hook nhiều màu · logo MobiWifi 5G chính thức · line/ánh CTA chạy đến 30s',
    'Landing: hanoi.mobifone.vn/wifi5g',
    'VO V6: bản thu liền mạch vo2/new voice.m4a tách 8 đoạn (vo3/) · hình canh lại nhịp theo bảng WARP · hai thẻ nhấn theo lời mượn / mua',
  ],
};

// VOICE_READY = true: đã có bộ thoại V6 (vo3, tách từ bản thu liền mạch).
const VOICE_READY = true;
const MUSIC_READY = true;

window.QUIZ_DATA = {
  title: 'MobiWifi 5G',
  audio: Object.assign(
    {},
    (VOICE_READY || MUSIC_READY) ? { sfxVolume: 0.45, voiceVolume: 1, duck: { threshold: 0.04, ratio: 2.2, attack: 20, release: 450 }, targetLufs: -14 } : {},
    VOICE_READY ? { voice: window.MOBI.voice.map((v) => ({ scene: v.id, file: v.file, delay: 0 })) } : {},
    MUSIC_READY ? { music: { file: 'promo/mobiwifi/audio/music-edit.mp3', volume: 0.26, fadeIn: 0.02, fadeOut: 1.5, filter: 'highpass=f=35,equalizer=f=2000:t=q:w=1:g=-2.5' } } : {},
  ),
};
