// SIM MobiFone MF159 — TVC motion 30s (1920×1080, 30fps), hướng "nỗi đau theo nhân vật".
// Kịch bản gốc của khách: scripts/mf159/client-script.md · Production bible: source/Mobifone Vid 2/brief_5g_mobifone.md
// File này: token màu, toàn bộ chữ hiển thị, khe thoại (VO), cấu hình âm thanh. Mốc HÌNH nằm ở app.js (bảng SC + WARP).
// Sửa chữ ở đây (không sửa trong index.html: các phần tử có data-t="đường.dẫn" được điền từ MF.text).

window.MF = {
  total: 30,
  seed: 20261204,

  // STYLE v2 (07/12/2026) — token thật nằm ở style.css :root; bảng này để tra cứu.
  // 00–13s "nỗi đau": lớp phủ sáng (#F4F6F9 / kem #F8F4EC) phía đồ hoạ, chữ mực #0F1B2D, từ khoá + cảnh báo đỏ #ED1C24.
  // 13–30s "giải pháp": xanh đậm–nhạt navy #002B6B → #0066B3 → điểm sáng #1E8BEA, trắng (thẻ, CTA), đỏ (khối MF159, CTA).
  tokens: {
    blue: '#0066B3', blueHi: '#1E8BEA', blueDeep: '#0050A0', navy: '#002B6B', sky: '#E6F2FA', cyan: '#6FD3FF',
    red: '#ED1C24', redHi: '#FF3B42', redDeep: '#B5121B', ink: '#0F1B2D', grey: '#F4F6F9', cream: '#F8F4EC', white: '#FFFFFF',
  },

  text: {
    hook: [
      ['<b class="r">HẾT DATA</b>', 'GIỮA ĐƯỜNG?'],
      ['GỌI KHÁCH', '<b class="r">TỐN CƯỚC?</b>'],
      ['ĐANG HỌC THÌ', '<b class="r">ĐỨNG HÌNH?</b>'],
    ],
    zeroMb: '0 MB',
    ship: { h: ['SHIPPER CẦN <em>DATA</em>', 'ĐỂ CHẠY ĐƠN'], eqA: 'HẾT DATA', eqB: 'ĐƠN TRỄ, KHÁCH HỦY', lost: 'MẤT KẾT NỐI', stamp: 'HỦY ĐƠN',
      orders: ['ĐƠN #2041', 'ĐƠN #2042', 'ĐƠN #2043'], orderSub: 'Khách đang chờ…', orderCancel: 'Khách đã hủy', timer: 'KHÁCH CHỜ' },
    shop: { h: ['CHỦ SHOP ONLINE', 'CẦN <em>GỌI KHÁCH</em>'], eqA: 'GỌI NHIỀU', eqB: 'CƯỚC ĐỘI LÊN', alo: 'Alo chị ơi!', cost: 'TIỀN CƯỚC', calling: 'Đang gọi…', caller: 'Khách hàng' },
    stud: { h: ['HỌC SINH CẦN <em>DATA</em>', 'ĐỂ HỌC'], eqA: 'HẾT DATA', eqB: 'GIÁN ĐOẠN', cls: 'LỚP HỌC TRỰC TUYẾN', live: 'LIVE', lost: 'Đang kết nối lại…' },
    sol: { label: 'SIM MOBIFONE KÈM GÓI CƯỚC', name: 'MF159', ribbon: 'GIẢI QUYẾT MỌI NỖI LO' },
    data: { month: 180, unit: 'GB', monthLabel: 'DATA/THÁNG', day: '6GB/NGÀY', a: 'CHẠY ĐƠN', b: 'HỌC BÀI THOẢI MÁI', delivered: 'GIAO THÀNH CÔNG', live: 'Học online mượt mà' },
    call: { free: 'MIỄN PHÍ', inTitle: 'GỌI NỘI MẠNG', inBig: 'DƯỚI 10 PHÚT', outBig: '+200 PHÚT', outTitle: 'NGOẠI MẠNG', bubble: 'Gọi nội mạng', stamp: 'CHỐT ĐƠN', calling: 'Đang gọi', caller: 'Khách hàng' },
    price: { tag: 'MF159', pre: 'CHỈ', value: 159000, cur: 'Đ', unit: '/THÁNG', note: '*Chưa gồm phí hoà mạng thuê bao' },
    end: { head: ['CHỌN SIM DATA –', 'NGHE GỌI <b class="hl">THẢ GA</b>'], pack: 'GÓI CƯỚC', name: 'MF159', price: '159.000Đ/THÁNG', cta: 'MUA SIM NGAY', url: 'hanoi.mobifone.vn/kho-so' },
  },

  // Thoại thật (audio/vo/ gốc → audio/vo-fit/ qua tools/fit-voice.mjs: cắt lặng, rút nghỉ, tăng tốc đều ×1,32 để giữ 30s).
  // start/end = thời gian THẬT (in ra từ fit-voice). Hình bám lời qua bảng WARP trong app.js. Đổi file thoại → chạy lại fit-voice, chép start/end, chỉnh WARP.
  voice: [
    { id: 'v01', start: 0.05, end: 3.05, file: 'promo/mf159/audio/vo-fit/v01.mp3', text: 'Hết data giữa đường? Gọi khách tốn cước? Đang học Online thì đứng hình?' },
    { id: 'v02', start: 3.12, end: 6.39, file: 'promo/mf159/audio/vo-fit/v02.mp3', text: 'Đang tìm đường giao hàng thì bản đồ đứng im. Chưa kịp tới, khách đã hủy đơn.' },
    { id: 'v03', start: 6.46, end: 9.10, file: 'promo/mf159/audio/vo-fit/v03.mp3', text: 'Gọi từng khách hàng chốt đơn, nhìn tiền cước mà xót.' },
    { id: 'v04', start: 9.17, end: 11.47, file: 'promo/mf159/audio/vo-fit/v04.mp3', text: 'Đang nghe cô giảng thì hết data, lỡ mất cả đoạn.' },
    { id: 'v05', start: 11.59, end: 15.32, file: 'promo/mf159/audio/vo-fit/v05.mp3', text: 'Đã có SIM MobiFone kèm gói cước MF159, giải quyết mọi nỗi lo!' },
    { id: 'v06', start: 15.39, end: 18.81, file: 'promo/mf159/audio/vo-fit/v06.mp3', text: 'Có ngay 6 ghi-ga data mỗi ngày, thoải mái chạy đơn, học online.' },
    { id: 'v07', start: 18.88, end: 23.43, file: 'promo/mf159/audio/vo-fit/v07.mp3', text: 'Miễn phí gọi nội mạng dưới 10 phút và 200 phút gọi ngoại mạng. Chỉ với 159 nghìn đồng mỗi tháng!' },
    { id: 'v08', start: 23.50, end: 27.29, file: 'promo/mf159/audio/vo-fit/v08.mp3', text: 'Chọn SIM Data – Nghe gọi thả ga tại website hanoi.mobifone.vn!' },
    { id: 'v09', start: 27.36, end: 29.79, file: 'promo/mf159/audio/vo-fit/v09.mp3', text: 'Theo dõi MobiFone Hà Nội để cập nhật các ưu đãi mới nhất nhé!' },
  ],

  reviewTimes: [1.2, 2.8, 4.6, 5.8, 7.6, 8.8, 10.4, 11.3, 12.3, 13.4, 14.6, 16.0, 17.0, 18.2, 19.6, 20.9, 22.2, 23.0, 24.3, 25.8, 28.5],   // giây THẬT
  status: [
    'STYLE v2 · VO thật ×1,32 (vo-fit) · nhạc tạm atlasaudio 120 BPM, drop 11,5s',
    'Clip nhân vật: source/Mobifone Vid 2 (đã xoá watermark ✦) · SIM 5G + logo trắng–đỏ chính thức',
    'Landing: hanoi.mobifone.vn/kho-so',
  ],
};

// VOICE_READY = true: trộn 9 file audio/vo-fit/ (false = chỉ nhạc + SFX).
const VOICE_READY = true;
const MUSIC_READY = true;

window.QUIZ_DATA = {
  title: 'SIM MobiFone MF159',
  audio: Object.assign(
    { sfxVolume: 0.5, voiceVolume: 1, duck: { threshold: 0.04, ratio: 2.4, attack: 20, release: 420 }, targetLufs: -14 },
    VOICE_READY ? { voice: window.MF.voice.map((v) => ({ scene: v.id, file: v.file, delay: 0 })) } : {},
    MUSIC_READY ? { music: { file: 'promo/mf159/audio/music-edit.mp3', volume: 0.3, fadeIn: 0.02, fadeOut: 1.2, filter: 'highpass=f=35,equalizer=f=2000:t=q:w=1:g=-2' } } : {},
  ),
};
