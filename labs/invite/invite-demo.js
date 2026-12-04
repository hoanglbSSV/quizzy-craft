// Thiệp mời cưới động — BẢN DEMO (9:16, 1080×1920, 30fps, 24s).
// !!! Mọi thông tin dưới đây là NỘI DUNG GIẢ để làm demo (tên, ngày, địa chỉ, SĐT). Thay bằng thông tin thật trước khi gửi/đăng.
// Mốc HÌNH nằm trong app.js (tuyệt đối theo giây). File này: nội dung chữ, token màu, mốc cảnh, cấu hình âm thanh.

window.INVITE = {
  total: 24,
  seed: 20261128,
  demo: true,

  tokens: {
    ink: '#3E4A63',      // chữ chính trên nền sáng (xanh than nhạt)
    ink2: '#6A7891',     // chữ phụ
    rose: '#C48C8F',     // dấu "&" (hồng phấn đậm)
    gold: '#B58F5A',     // đường kẻ, điểm nhấn
    cream: '#F7F0E5',    // chữ trên cửa, nền giấy
    paper: '#F3ECE0',
  },

  text: {
    kicker: 'THƯ MỜI TIỆC CƯỚI',
    invite: ['Trân trọng', 'kính mời'],
    family: 'CÙNG GIA ĐÌNH HAI HỌ',
    bride: 'Minh Anh',
    groom: 'Gia Huy',
    dayName: 'THỨ BẢY',
    day: '20',
    monthYear: 'THÁNG 12 · 2026',
    time: 'Lúc 17:30',
    venue: 'Sảnh Rose Garden',
    addr: ['Nhà hàng tiệc cưới Hoa Hồng', '12 Đường Mẫu, Quận 1, TP. Hồ Chí Minh'],
    closing: ['Sự hiện diện của bạn', 'là niềm vinh hạnh của gia đình chúng tôi'],
    rsvpLabel: 'XÁC NHẬN THAM DỰ TRƯỚC 01/12',
    rsvpPhone: '0900 000 000',
  },

  // Mốc cảnh (giây). Dùng cho __quizTimeline và kiểm tra.
  scenes: [
    { id: 'doors', start: 0 },      // cửa khép, dấu sáp, "Trân trọng kính mời"
    { id: 'open', start: 4.3 },     // dấu sáp vỡ, cửa mở
    { id: 'garden', start: 8.3 },   // vườn, vọng đình, cặp đôi
    { id: 'names', start: 11.6 },   // tên cô dâu chú rể
    { id: 'date', start: 15.0 },    // ngày giờ, địa điểm
    { id: 'rsvp', start: 19.0 },    // phong thư, lời kết, RSVP
  ],
  reviewTimes: [0.8, 3.0, 4.6, 5.8, 7.0, 9.5, 12.6, 14.0, 16.5, 18.0, 20.5, 22.5],
};

window.QUIZ_DATA = {
  title: 'Thiệp mời cưới (demo)',
  audio: {
    sfxVolume: 0.5,
    targetLufs: -14,
    music: { file: 'audio/invite/wedding-music.mp3', volume: 0.9, fadeIn: 1.4, fadeOut: 3.2, start: 0 },
  },
};
