# MobiWifi 5G — phản hồi khách V6 (19/11/2026) và cách đã xử lý

Chỉ chỉnh hình/màu/chuyển động; thông điệp, số liệu và VO giữ nguyên theo brief khách.

| # | Phản hồi của khách | Xử lý | Vị trí code |
|---|---|---|---|
| 1 | Nền tối, kém hấp dẫn; muốn xanh đậm nhưng loang đậm–nhạt, sang | Mesh gradient: nền navy→royal chéo + 3 vầng sáng lệch tâm (azure chính, cyan phụ, tím nhẹ ở góc) theo từng cảnh; thêm 3 vầng aurora trôi chậm; vignette sâu hơn. Vùng chữ luôn đậm để giữ tương phản | `MOBI.surfaces` (`mobiwifi-launch.js`), `#aurora`/`.blob` (`style.css`, `index.html`), khối "aurora" trong `renderAt` |
| 2 | Dây cáp đoạn đầu nhiều màu như các dây phía sau | 8 sợi hook dùng gradient cyan–tím–magenta (4 biến thể), thêm glow mờ | `cables`, `gRibC/gRibD`, `blurCab` (`app.js`) |
| 3 | Bỏ chữ 137K góc phải trên | Xóa `E.chip` ở cảnh "2 phương án" | `build()` S6 |
| 4 | Chỗ cắm điện dây bị đứt | Dây nguồn chuyển xuống lớp sau máy, đầu dây neo vào mép máy thực (tính cả xoay/nghiêng), phích cắm đi đầu dây, dây chùng ít hơn khi máy sát ổ | `cordG`, khối "dây nguồn + ổ điện" |
| 5 | Chữ "tháng" không phải xanh MBF | `/THÁNG` và nhãn "PHƯƠNG ÁN 2" dùng `#0061AF` | `.mag`, `.opt .tag` (`style.css`) |
| 6 | Hộp quà vẫn cho sáng như giây trước | Hào quang hộp bùng lúc mở rồi giữ sáng đều; miệng hộp phát sáng đến hết cảnh | khối "hộp quà (S7)" |
| 7 | Cái nào có thiết bị cũng sáng bao quanh | Halo quanh máy ở mọi cảnh có máy (`#glow`); halo riêng sau điện thoại/laptop/TV (`rgHalo`) | `#glow`, `mkDev` |

Chỉnh thêm theo góc nhìn đồ họa: chữ nhấn "LINH HOẠT" đổi từ cyan→tím sang cyan→cyan nhạt (tránh mất tương phản với nền xanh sáng hơn); `gTable` đổi tím sang azure.

Kiểm tra: `node promo/mobiwifi/tools/check-end-frame.mjs` (đã đổi điều kiện nền sang mesh xanh đậm, cáp hook sang gradient đa màu).
