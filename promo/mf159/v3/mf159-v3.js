// SIM MobiFone MF159 — TVC v3 (08/12/2026), 45s 1920×1080 30fps. Trang: promo/mf159/v3/index.html (hình: app.js, v3.css)
// Theo phản hồi khách đợt 2: nền xanh xuyên suốt (nỗi đau = navy trầm, giải pháp = xanh MobiFone sáng), nền tối giản vẽ bằng code,
// chữ nhấn xanh MobiFone (khối trắng chữ xanh), bỏ đỏ (chỉ còn trong logo), logo xuyên suốt, VO tốc độ gốc, nhạc gốc tổng hợp.
// Kịch bản khách: scripts/mf159/client-script.md. Clip: promo/mf159/assets/clips-v3/ (node promo/mf159/tools/key-clips.mjs).

window.MF3 = {
  total: 45,
  // thoại: audio/vo-v3/ (node promo/mf159/tools/fit-voice-v3.mjs: cắt lặng, rút ngắt, KHÔNG tăng tốc) — at = giây bắt đầu
  vo: { v01: 0.40, v02: 5.05, v03: 10.05, v04: 14.0, v05: 18.3, v06: 23.6, v07: 28.55, v08: 35.0, v09: 40.4 },
  // mốc cắt cảnh (khớp whoosh / cú bùng trong promo/mf159/tools/build-music-v3.mjs)
  cuts: { ship: 4.9, shop: 9.85, stud: 13.85, sol: 18.0, data: 23.45, call: 28.4, price: 32.1, end: 34.9 },
  text: {
    hook: [['<em>HẾT DATA</em>', 'GIỮA ĐƯỜNG?'], ['GỌI KHÁCH', '<em>TỐN CƯỚC?</em>'], ['ĐANG HỌC THÌ', '<em>ĐỨNG HÌNH?</em>']],
    ship: { h: ['SHIPPER CẦN <em>DATA</em>', 'ĐỂ CHẠY ĐƠN'], eqA: 'HẾT DATA', eqB: ['ĐƠN TRỄ,', 'KHÁCH HỦY'],
      toast: 'Mất kết nối', order: 'ĐƠN #2041', waiting: 'Khách đang chờ…', cancel: 'Khách đã hủy đơn' },
    shop: { h: ['CHỦ SHOP ONLINE', 'CẦN <em>GỌI KHÁCH</em>'], eqA: 'GỌI NHIỀU', eqB: 'CƯỚC ĐỘI LÊN', caller: 'Khách hàng', calling: 'Đang gọi', cost: 'Tiền cước' },
    stud: { h: ['HỌC SINH CẦN <em>DATA</em>', 'ĐỂ HỌC'], eqA: 'HẾT DATA', eqB: 'GIÁN ĐOẠN', cls: 'Lớp học trực tuyến', live: 'LIVE', lost: 'Đang kết nối lại…' },
    sol: { label: 'SIM MOBIFONE KÈM GÓI CƯỚC', name: 'MF159', ribbon: 'GIẢI QUYẾT MỌI NỖI LO' },
    data: { month: 180, unit: 'GB', monthLabel: 'DATA/THÁNG', day: '6GB/NGÀY', line: 'CHẠY ĐƠN, HỌC BÀI THOẢI MÁI' },
    call: { free: 'MIỄN PHÍ', inTitle: 'GỌI NỘI MẠNG', inBig: 'DƯỚI 10 PHÚT', outBig: '+200 PHÚT', outTitle: 'NGOẠI MẠNG' },
    price: { pre: 'CHỈ', value: 159000, cur: 'Đ', unit: '/THÁNG', note: '*Chưa gồm phí hoà mạng thuê bao' },
    end: { head: ['CHỌN SIM DATA –', 'NGHE GỌI <em>THẢ GA</em>'], name: 'MF159', price: '159.000Đ/THÁNG', cta: 'MUA SIM NGAY', url: 'hanoi.mobifone.vn/kho-so' },
  },
};

window.QUIZ_DATA = {
  title: 'SIM MobiFone MF159 v3',
  audio: {
    voiceVolume: 1, targetLufs: -14,
    duck: { threshold: 0.03, ratio: 3, attack: 25, release: 450 },
    voice: Object.keys(window.MF3.vo).map((id) => ({ scene: id, file: `promo/mf159/audio/vo-v3/${id}.wav`, delay: 0 })),
    // nhạc ~10 LU dưới giọng (thoại gốc ≈ −21,6 LUFS; nhạc −15 LUFS × 0.2 ≈ −29) — khách chê nhạc cũ đè lời
    music: { file: 'promo/mf159/audio/music-v3.mp3', volume: 0.2, fadeIn: 0.02, fadeOut: 0.6, filter: 'equalizer=f=2500:t=q:w=1.4:g=-3' },
  },
};
