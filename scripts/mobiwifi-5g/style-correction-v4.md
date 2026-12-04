# MobiWifi 5G — V4 đã áp dụng vào code video

> **Lịch sử, đã được thay thế.** Khách yêu cầu bỏ nền than / xám xanh, quay về [nền V1 tăng tươi nhẹ](style-v1-refresh.md). Đọc tài liệu mới trước khi sửa code; các màu V4 bên dưới không còn hiện hành.

Ngày: 17/11/2026. Đầu vào: phản hồi bản Claude áp dụng V3 có nền gần trắng từ 3–26s, làm thiết bị trắng bị chìm. **Tài liệu này thay thế phân bổ nền V3.** Runtime hiện hành: `promo/mobiwifi/index.html`.

## Hình ảnh đã chỉnh

Giữ hệ xanh–đỏ MobiFone, font Inter, packshot gốc, chữ và 8 cảnh của brief V2. Tạo nhịp sáng–tối bằng ba họ nền: graphite có ánh xanh cục bộ, studio xám xanh, xanh thương hiệu. Nền trắng được dành cho mặt thẻ thông tin, tạo độ tách với máy và hậu cảnh.

| Thời gian | Nền hiện hành | Độ tách và chữ |
|---|---|---|
| 00–03s | Than trung tính | Chữ trắng, dấu hỏi đỏ, dây xám bạc như bản trước |
| 03–07s | Graphite `#101B24 → #183345`, ánh xanh cục bộ | Máy trắng trên bàn xanh xám tối; tên sản phẩm và lợi ích trắng |
| 07–10s | Giữ cùng studio graphite | 400 trắng, light sweep xanh nhạt, tín hiệu xanh sáng–trắng |
| 10–13s | Studio xám xanh `#CDDEE8 → #A6C1D4` | Máy trắng nổi trên vùng nền có độ đậm; nhà/văn phòng giữ cùng tông |
| 13–16s | Xám xanh, ánh xanh nhẹ phía máy | Máy bên trái, thẻ giá trắng bên phải; số giá xanh, /THÁNG đỏ |
| 16–20s | Xám xanh `#C5D9E6 → #9EBBD0` | Máy trắng và hai thẻ trắng tách rõ khỏi hậu cảnh; giữ thông tin mượn/mua |
| 20–26s | Graphite `#101F2B → #17394F` | Hộp quà đỏ, hai thẻ trắng, nhãn +1 / +2 đỏ |
| 26–30s | Xanh MobiFone `#0061AF → #004B8D` | Logo trắng–đỏ, CTA đỏ, URL trắng |

Các màu phụ là lựa chọn art direction của dự án. File logo trắng–đỏ và màu thân máy được giữ nguyên, không phủ bộ lọc đổi màu lên ảnh.

## Thay đổi trong runtime

- `promo/mobiwifi/mobiwifi-launch.js`: bảng nền `MOBI.surfaces`, các token graphite / studio và `endFrameHold: 27.1`. Đây là nguồn nền hiện hành; không áp lại `backgroundStates` của token V3 cũ.
- `promo/mobiwifi/app.js`: áp bảng nền mới, gán chữ sáng cho hero và tốc độ, đổi tín hiệu theo độ sáng nền, cho logo có mảng xanh đỡ chỉ trong phần studio xám xanh. Chuyển vào cảnh kết nối bằng wipe 10,0–10,28s; tiêu đề vào sau mép wipe để giữ tương phản.
- `promo/mobiwifi/index.html` + `style.css`: thêm lớp đậm nhẹ phía sau sản phẩm ở studio, tăng bóng viền và bóng tiếp xúc, đổi mặt bàn từ trắng sang xanh xám tối. Lớp nền đi theo tọa độ / kích thước máy, không nhuộm màu máy.
- Hình giữ nguyên sau 27,1s, khi CTA pulse kết thúc. Đồng hồ preview và thời lượng audio vẫn chạy đủ 30s.

URL cuối: `hanoi.mobifone.vn/wifi5g/`. Nội dung ưu đãi, giá, điều kiện phương án mua và cấu hình audio được giữ như bản Claude trước đợt chỉnh này. Chưa tạo VO mới hoặc xuất lại MP4 đầy đủ.

## Kiểm tra và ảnh trước/sau

- Đã chụp 8 cặp trước/sau ở 1920×1080 và 29 khung quanh các điểm chuyển cảnh.
- Đã kiểm tra tích hợp với `tools/render.mjs` tại các cảnh hero, kết nối, giá, ưu đãi và end frame.
- Đã duyệt trạng thái hình ở 901 mốc tương ứng 30fps, không có lỗi JavaScript hoặc tọa độ NaN / Infinity; ảnh và font local tải đầy đủ.
- End frame được so sánh ở 27,1 / 28,8 / 30s; kiểm tra tua lùi về cảnh trước để tránh trạng thái màu phụ thuộc lịch sử phát.

Ảnh và báo cáo nằm trong `out/mobiwifi-contrast-review/`: `comparison.jpg`, thư mục `before/`, `after/`, `transitions/`, và `verification.json`. Bản code trước chỉnh được giữ tại `original-code/` để đối chiếu.

Tái tạo ảnh kiểm tra hiện hành:

```powershell
node promo/mobiwifi/tools/capture-review.mjs after
node promo/mobiwifi/tools/capture-review.mjs transitions --transitions
```

Mở trực tiếp `promo/mobiwifi/index.html` trong Chrome/Edge để xem video HTML hiện tại; nếu đang mở sẵn thì tải lại trang. Bảng `style-review/index.html` cũ là phương án V3 trước phản hồi này, không phải màu runtime V4.
