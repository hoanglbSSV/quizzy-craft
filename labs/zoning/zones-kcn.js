// DEMO 3D cảnh quan từ bản đồ 2D khu công nghiệp (ảnh nền: assets/kcn-map.jpg, 447×544).
// Toạ độ ước lượng bằng mắt để thử — hãy vẽ lại bằng labs/zoning/picker-map.html rồi thay file này.
// Tên chỉ lấy phần đọc được trên bản đồ (TOMECO, TRIO TECH, MITAC, INVENTEC, ONAGA); các khối chưa đọc rõ ghi theo diện tích — CẦN ĐỐI CHIẾU BẢN GỐC.
// type: factory | lot | school | admin | park.   here: điểm "Bạn đang ở đây" (toạ độ ảnh).
window.ZONING = {
  image: "assets/kcn-map.jpg", width: 447, height: 544,
  crop: [0, 0, 335, 544],          // chỉ lấy phần bản đồ, bỏ cột chú giải bên phải
  out: [1300, 1200],               // kích thước ảnh xuất
  title: { big: "KCN HANSSIP I", sub: "Mô phỏng 3D cảnh quan (demo)" },
  herePt: [160, 292], hereText: "BẠN ĐANG Ở ĐÂY",
  cam: { az: -28, el: 40, dist: 800, fov: 30 },
  zones: [
    { num: 1, name: "INVENTEC 16,1ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[210,58],[290,58],[290,272],[210,272]] },
    { num: 2, name: "TOMECO 1,8ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[232,15],[284,15],[284,38],[232,38]] },
    { num: 3, name: "2,3ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[118,54],[193,54],[193,100],[118,100]] },
    { num: 4, name: "TRIO TECH 2,3ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[118,106],[193,106],[193,148],[118,148]] },
    { num: 5, name: "2,3ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[118,153],[193,153],[193,197],[118,197]] },
    { num: 6, name: "MITAC 7,8ha", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[110,208],[188,208],[188,272],[110,272]] },
    { num: 7, name: "ONAGA", type: 'factory', color: '#4B8BF5', tag: true,
      pts: [[98,100],[111,100],[111,127],[98,127]] },
    { num: 8, name: "NHÀ Ở", type: 'lot', color: '#FFB547',
      pts: [[48,320],[122,304],[127,321],[54,337]] },
    { num: 9, name: "NHÀ Ở", type: 'lot', color: '#FFB547',
      pts: [[58,345],[130,328],[136,345],[66,362]] },
    { num: 10, name: "NHÀ Ở", type: 'lot', color: '#FFB547',
      pts: [[128,312],[190,326],[186,343],[124,329]] },
    { num: 11, name: "NHÀ Ở", type: 'lot', color: '#FFB547',
      pts: [[138,352],[198,366],[194,383],[134,369]] },
    { num: 12, name: "NHÀ Ở", type: 'lot', color: '#FFB547',
      pts: [[72,372],[130,386],[126,402],[68,388]] },
    { num: 13, name: "HỌC VIỆN VSI", type: 'school', color: '#38CFFF', tag: true,
      pts: [[160,418],[190,412],[200,432],[170,442]] },
  ],
};
