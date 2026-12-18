// MF159 v4: VO tăng tốc 6%, có khoảng nghỉ 0,23–0,33 giây giữa các file.
window.MF4 = {
  total: 40,
  vo: { v01: 0.03, v02: 4.30, v03: 8.90, v04: 12.52, v05: 15.77, v06: 20.68, v07: 25.26, v08: 31.26, v09: 36.38 },
  // Cú mở nhạc bám cuts.sol, đúng lúc bắt đầu câu giới thiệu SIM.
  cuts: { ship: 4.27, shop: 8.85, stud: 12.49, sol: 15.77, data: 20.63, call: 25.23, price: 28.58, end: 31.26 },
  text: {
    zeroMb: '0 MB',
    hook: [['<em>HẾT DATA</em>', 'GIỮA ĐƯỜNG?'], ['GỌI KHÁCH', '<em>TỐN CƯỚC?</em>'], ['ĐANG HỌC THÌ', '<em>ĐỨNG HÌNH?</em>']],
    ship: { h: ['SHIPPER CẦN <em>DATA</em>', 'ĐỂ CHẠY ĐƠN'], eqA: 'HẾT DATA', eqB: ['ĐƠN TRỄ,', 'KHÁCH HỦY'],
      toast: 'Mất kết nối', order: 'ĐƠN #2041', waiting: 'Khách đang chờ…', cancel: 'Khách đã hủy đơn' },
    shop: { h: ['CHỦ SHOP ONLINE', 'CẦN <em>GỌI KHÁCH</em>'], eqA: 'GỌI NHIỀU', eqB: 'CƯỚC ĐỘI LÊN', caller: 'Khách hàng', calling: 'Đang gọi', cost: 'Tiền cước' },
    stud: { h: ['HỌC SINH CẦN <em>DATA</em>', 'ĐỂ HỌC'], eqA: 'HẾT DATA', eqB: 'GIÁN ĐOẠN', cls: 'Lớp học trực tuyến', live: 'LIVE', lost: 'Đang kết nối lại…' },
    sol: { label: 'SIM MOBIFONE KÈM GÓI CƯỚC', name: 'MF159', ribbon: 'GIẢI QUYẾT MỌI NỖI LO' },
    data: { month: 180, unit: 'GB', monthLabel: 'DATA/THÁNG', day: '6GB/NGÀY', delivery: 'CHẠY ĐƠN', study: 'HỌC BÀI THOẢI MÁI' },
    call: { free: 'MIỄN PHÍ', inTitle: 'GỌI NỘI MẠNG', inBig: 'DƯỚI 10 PHÚT', outBig: '+200 PHÚT',
      outTitle: 'NGOẠI MẠNG', customer: 'Khách hàng', calling: 'ĐANG GỌI', confirmed: 'CHỐT ĐƠN' },
    price: { tag: 'MF159', pre: 'CHỈ', value: 159000, cur: 'Đ', unit: '/THÁNG', note: '*Chưa gồm phí hoà mạng thuê bao' },
    end: { head: ['CHỌN SIM DATA –', 'NGHE GỌI <em>THẢ GA</em>'], name: 'MF159', price: '159.000Đ/THÁNG', cta: 'MUA SIM NGAY', url: 'hanoi.mobifone.vn/kho-so' },
  },
};

window.QUIZ_DATA = {
  title: 'SIM MobiFone MF159 v4',
  audio: {
    voiceVolume: 1, targetLufs: -14,
    duck: { threshold: 0.035, ratio: 2.8, attack: 25, release: 360 },
    voice: Object.keys(window.MF4.vo).map((id) => ({ scene: id, file: `promo/mf159/audio/vo-v4/${id}.wav`, delay: 0 })),
    // Bản nhạc chuẩn bị sẵn đã giảm 6 dB. Hạ thêm trước khi ducking theo lời.
    music: { file: 'promo/mf159/audio/music-v4.mp3', volume: 0.16, fadeIn: 0.06, fadeOut: 0.7, filter: 'equalizer=f=2400:t=q:w=1.4:g=-3' },
  },
};
