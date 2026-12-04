# MobiWifi 5G — nền V1 tăng tươi nhẹ, kịch bản V2

**Hướng hiện hành đã áp vào code ngày 17/11/2026**, thay cho nền than / xám xanh V4. Theo phản hồi mới nhất của khách: quay về màu nền V1 và tăng độ tươi nhẹ; giữ kịch bản mới, các mốc 0/3/7/10/13/16/20/26/30s và landing page thật.

**Cập nhật 18/11/2026:** giữ nguyên tất cả gradient nền đã duyệt; thêm mạch công nghệ mờ, thiết kế lại cột CTA và cho hiệu ứng tiếp tục đến 30s. Chỉ bố cục và chữ giữ yên sau 27,1s. Bản trước khóa cả `renderAt` ở mốc này nên line cũng bị đứng; hiện tách thời gian layout khỏi playhead cho ambient.

## Nền và logo

Lấy lại ba màu nền từ `promo/mobiwifi/archive/mobiwifi-launch-v1.js`, nâng sáng nhẹ từng màu:

| Vai trò | V1 lưu trữ | Đang dùng |
|---|---|---|
| Xanh đêm | `#0A0F53` | `#0C1262` |
| Xanh chàm | `#0F0877` | `#120D88` |
| Chiều sâu chàm tím | `#280D75` | `#2C1180` |
| Xanh khung kết | `#0B3FB8` | `#0C48C9` |

0–26s dùng chung dải xanh đêm–chàm, chỉ đổi vị trí vùng sáng xanh theo máy / bố cục. Khung kết dùng xanh sáng hơn, nối cùng hệ màu. Không áp lại nền than, xám xanh hoặc nền trắng toàn khung của các lần sửa trước. Đây là bảng màu thiết kế kế thừa V1, không phải tuyên bố quy chuẩn màu chính thức của MobiFone.

Máy trắng giữ nguyên ảnh gốc. Bỏ lớp xám đỡ máy, giảm vignette, đổi mặt bàn sang xanh trong. Tiêu đề và chỉ số 400 trắng / xanh sáng; các thẻ vẫn trắng, chữ xanh đậm, ưu đãi và CTA đỏ. Không khôi phục timeline cũ, thẻ hồng tím hay viền vàng.

Logo trắng–đỏ chính thức giữ nguyên pixel và tỷ lệ. Logo góc rộng 302px, đặt trên navy thiên chàm `#0C1B50`; đây là lựa chọn thiết kế để hài hòa với nền V1 và làm rõ cả chữ trắng lẫn đỏ. Navy này thay ô gần đen `#080D38` ở lần sửa trước. Logo cuối nằm trong mảng cùng màu, rộng 820px bằng cột CTA, ảnh logo giữ đúng tỷ lệ. Không đổi màu logo bằng filter.

## Khung kết và chuyển động hiện hành

- `.endColumn` bắt đầu x=930, rộng 820px; logo, nút CTA, dòng kiểm tra vùng phủ và thanh URL cùng trục giữa x=1340. Dùng flex để khoảng cách và hàng không phụ thuộc vào bề ngang chữ. Nút đỏ bo góc 27px, mũi tên và ánh lướt nhẹ; copy giữ nguyên.
- URL hiển thị **`hanoi.mobifone.vn/wifi5g`**, bỏ dấu `/` cuối. Thanh URL riêng, không gạch chân dài như trước.
- `endLayoutHold: 27.1` chỉ khóa layout / chữ và chuyển động vào cảnh. Runner và đầu sáng trên các cung quanh máy, vòng WiFi, ánh CTA và nền mạch dùng playhead thật, chạy đến 30s. Điểm sáng đặt sau ảnh sản phẩm nên không lướt qua mặt máy.
- 20–25,95s là cảnh hộp quà / ưu đãi, máy được ẩn theo kịch bản hiện có; không phải lỗi mất ảnh. Các nét mạch nền vẫn chạy nhẹ. Từ lúc khung kết xuất hiện, runner quanh máy chuyển động liên tục.
- 12 đường mạch mảnh ở mép khung, xanh nhạt, alpha thấp, blur 0,6px. Nằm sau sản phẩm và chữ, mask giảm độ rõ vùng giữa; không đổi màu nền đã được duyệt. Không dùng CSS animation chạy theo đồng hồ hệ thống; mọi trạng thái tính từ playhead để preview và render giống nhau.

## File và kiểm tra

- Nguồn nền duy nhất: `promo/mobiwifi/mobiwifi-launch.js` → `MOBI.surfaces` (kể cả hook và end frame).
- Video HTML: [promo/mobiwifi/index.html](../../mobiwifi/index.html). Nội dung, nhạc và các mốc cảnh giữ nguyên; bố cục cuối đứng yên từ 27,1–30s, hiệu ứng chạy nhẹ.
- [Trang so sánh hiện hành](style-review/index.html): ảnh chụp trực tiếp trước / sau chỉnh CTA, kèm preview 26–30s không âm thanh. Bảng V3 cũ ở `style-review/archive-v3.html`; bảng duyệt nền trước chỉnh CTA ở `style-review/archive-v1-refresh.html`.
- Ảnh kiểm tra: `out/mobiwifi-contrast-review/v1-refresh/` và `v1-refresh-transitions/`. Bản code trước sửa lưu tại `out/mobiwifi-v1-refresh/original-code/`.
- Đã chụp đủ 8 cảnh, 29 mốc chuyển cảnh và kiểm tra snapshot bằng renderer chung; không lỗi JavaScript, ảnh và font tải đầy đủ. Chưa xuất lại MP4 đầy đủ; VO V2 vẫn đang chờ như trước.

Kiểm tra cập nhật CTA: `node promo/mobiwifi/tools/check-end-frame.mjs --preview`. Kiểm tra trục căn / overflow, layout không dịch sau 27,1s trong khi line / ánh CTA vẫn chạy, tua ngược ra cùng hình, duyệt 901 trạng thái và xác nhận bảng nền không đổi. Kết quả / ảnh / clip ngắn ở `out/mobiwifi-cta-tech/`; chưa ghi đè MP4 30s cũ.

Yêu cầu này chỉ phục hồi **màu nền V1**, không phục hồi toàn bộ code V1. Không dùng brief / token V3, V4 để ghi đè màu hiện hành.
