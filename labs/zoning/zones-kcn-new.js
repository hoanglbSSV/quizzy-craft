// Bản TRỐNG để vẽ lại vùng trên bản đồ KCN: mở labs/zoning/picker-map.html?data=zones-kcn-new.js
// crop = phần bản đồ được dựng 3D (bỏ cột chú giải); out = kích thước ảnh xuất; cam = góc nhìn.
window.ZONING = {
  image: "assets/kcn-map.jpg", width: 447, height: 544,
  title: { big: "KCN HANSSIP I", sub: "Mô phỏng 3D cảnh quan (demo)", note: "" },
  dim: 0.38,
  crop: [0, 0, 335, 544],
  out: [1300, 1200],
  hereText: "BẠN ĐANG Ở ĐÂY",
  cam: { az: -28, el: 36, dist: 860, fov: 30 },
  zones: [],
};
