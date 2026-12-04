// Dữ liệu THỬ NGHIỆM phủ phân khu lên ảnh phối cảnh khu đô thị (ảnh nền: assets/base-test.jpg, 2048×1200).
// Toạ độ đo trên ảnh xem ở khổ 2000×1172 rồi nhân 1,024 (hàm S). Tên/vùng chỉ để test output — KHÔNG phải quy hoạch thật.
const S = (pts) => pts.map(([x, y]) => [Math.round(x * 1.024), Math.round(y * 1.024)]);

window.ZONING = {
  image: 'assets/base-test.jpg', width: 2048, height: 1200,
  title: { big: '03 PHÂN KHU', sub: 'BẢN ĐỒ TRUNG TÂM KHU ĐÔ THỊ', note: 'Hình minh họa thử nghiệm' },
  dim: 0.38,   // làm tối phần ngoài phân khu để vùng được chọn nổi lên
  zones: [
    { num: 1, name: 'KHU TRUNG TÂM', color: '#FFC21A',
      pts: S([[1068, 398], [1190, 384], [1228, 470], [1222, 592], [1104, 604], [1038, 562], [1058, 480]]), label: S([[1115, 340]])[0] },
    { num: 2, name: 'CÔNG VIÊN CÂY XANH', color: '#2EE6A6',
      pts: S([[498, 752], [560, 690], [700, 668], [836, 684], [816, 748], [742, 788], [600, 792]]), label: S([[655, 826]])[0] },
    { num: 3, name: 'KHU HÀNH CHÍNH', color: '#38CFFF',
      pts: S([[1528, 722], [1642, 712], [1792, 738], [1804, 822], [1742, 842], [1560, 832], [1518, 782]]), label: S([[1660, 872]])[0] },
  ],
};
