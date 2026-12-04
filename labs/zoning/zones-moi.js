// Phân khu — tạo bằng labs/zoning/picker.html (toạ độ theo pixel ảnh nền 2048×1200).
window.ZONING = {
  image: "assets/base-test.jpg", width: 2048, height: 1200,
  title: {"big":"03 PHÂN KHU","sub":"BẢN ĐỒ TRUNG TÂM KHU ĐÔ THỊ","note":"Hình minh họa thử nghiệm"},
  dim: 0.38,
  zones: [
    { num: 1, name: "KHU TRUNG TÂM", color: '#FFC21A',
      pts: [[1141,414],[1280,418],[1257,481],[1184,790],[1089,791],[1013,782],[1087,539],[1112,481]],
      label: [1142,348] },
    { num: 2, name: "CÔNG VIÊN CÂY XANH", color: '#2EE6A6',
      pts: [[227,915],[478,591],[735,681],[856,700],[819,792],[911,820],[887,897]],
      label: [671,846] },
    { num: 3, name: "KHU HÀNH CHÍNH", color: '#38CFFF',
      pts: [[1547,693],[1793,703],[1824,767],[1853,866],[1784,862],[1563,856],[1554,801]],
      label: [1700,893] },
  ],
};
