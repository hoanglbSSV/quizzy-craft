# MobiWifi 5G — bộ thoại V5 (lời khách sửa) cần thu / tạo giọng đọc

**Trạng thái (18/11/2026): ĐÃ có bộ thoại V5.** Tám file gốc nằm ở `promo/mobiwifi/audio/vo2-raw/`; transcribe cho thấy khớp 8/8 câu. Video dùng bản đã xử lý `promo/mobiwifi/audio/vo2-fit/` do `node promo/mobiwifi/tools/fit-voice.mjs` tạo (cắt lặng đầu/cuối; riêng `v02` rút quãng ngắt và tăng tốc ×1,08 vì dài 4,9s trong khe 3,9s). Thay file gốc → chạy lại tool → đo lại `end` trong `MOBI.voice`. Chưa nghe lại bản mix cuối.

Mốc bắt đầu hiện tại: v01 0,10 · v02 3,58 · v03 8,05 · v04 10,40 · v05 13,50 · v06 16,50 · v07 21,10 · v08 26,20 (không câu nào chồng câu nào). Cảnh 2–3 đã dời nhịp hình theo lời.

**Cập nhật v06 theo comment bổ sung “linh hoạt”:** runtime dùng trực tiếp file khách thay tại `promo/mobiwifi/audio/vo2/v06.mp3` (3,3175s), không dùng bản v06 cũ ở `vo2-fit/`. Lời mới: “Có 2 phương án linh hoạt lựa chọn mượn hoặc mua thiết bị!”. Đặt ở 16,50–19,8175s; thẻ mượn nhấn lúc 18,42s, thẻ mua nhấn lúc 19,16s, lấy mốc từ trong file mới. Mỗi thẻ nâng 18px, phóng nhẹ và sáng viền cyan một lần rồi trở lại. Các file thoại khác giữ nguyên.

Lời đọc bám bảng khách (số viết thành chữ khi nhập TTS, không rút câu). Cột "ngân sách" là thời lượng tối đa theo hình (`voice[].max` trong `mobiwifi-launch.js`), chưa kiểm chứng bằng bản thu thật; ước lượng độ dài tự nhiên của câu dài hơn ~3,0–4,2s.

| File MP3 cần tạo | Khoảng đặt thoại | Ngân sách | Lời đọc (V5) | File hiện có nói gì (V2 cũ) · độ dài |
|---|---|---|---|---|
| `v01.mp3` | 00,20–03,0s (được tràn vào freeze 2,8–3,0s) | 3,1s | Mạng chậm? Kéo cáp? Khoan tường? **Đừng lo!** | "Mạng chậm, kéo cáp, khoan tường" · 2,43s |
| `v02.mp3` | 03,20–07,0s | 3,8s | MobiWifi năm giê **của MobiFone** — **Chỉ cần** cắm điện, có WiFi ngay! | "MobiWifi 5G, cắm điện có WiFi ngay" · 3,00s |
| `v03.mp3` | 07,10–09,8s | 2,7s | Tốc độ lên đến bốn trăm mê-ga-bit trên giây! | khớp lời · 2,51s (**cần nghe lại giọng/phát âm "Mbps"**; transcribe ra "MB trên dây") |
| `v04.mp3` | 10,15–12,95s | 2,8s | **Dễ dàng** kết nối nhiều thiết bị, linh hoạt mọi vị trí! | thiếu "Dễ dàng" · 2,51s |
| `v05.mp3` | 13,20–15,9s | 2,7s | **Giá** chỉ từ một trăm ba mươi bảy nghìn đồng mỗi tháng! | thiếu "Giá" · 2,35s |
| `v06.mp3` | 16,50–19,8175s | 3,5s | Có hai phương án **linh hoạt** lựa chọn mượn hoặc mua thiết bị! | Đã cập nhật: dùng trực tiếp `vo2/v06.mp3` · 3,3175s |
| `v07.mp3` | 21,10–25,4s | 4,3s | Đăng ký sáu tháng tặng một tháng, **Đăng ký** mười hai tháng tặng hai tháng! | thiếu vế "Đăng ký" thứ hai · 3,47s |
| `v08.mp3` | 26,20–29,9s | 3,7s | Đăng ký ngay **hôm nay**! **Để** kiểm tra vùng phủ miễn phí **nhé**! | thiếu "hôm nay", "Để", "nhé" · 2,19s |

Chữ hiển thị trên hình không đổi (không thêm "Đừng lo!", "Giá", "nhé" thành chữ).

## Hướng dẫn thu

- MobiWifi đọc gợi ý “Mô-bi Wai-fai”; WiFi đọc “Wai-fai”; 5G đọc “năm giê”. Nếu công cụ phát âm sai tên sản phẩm, dùng cách viết phiên âm trong đầu vào TTS.
- Mbps đọc “mê-ga-bit trên giây”, không đọc thành mê-ga-byte.
- Ngắt rất ngắn ở dấu phẩy. Không đọc tên file, mốc thời gian hoặc URL landing page. URL chỉ hiển thị trên hình: `hanoi.mobifone.vn/wifi5g`.
- Tạo từng đoạn riêng, cắt khoảng lặng thừa đầu/cuối file. Các thời lượng trên là ngân sách theo hình, chưa được xác nhận bằng bản thu thực tế. Sau khi tạo giọng cần đo và nghe lại, đặc biệt đoạn tốc độ, giá và ưu đãi.
- Nếu thoại dài hơn ngân sách, chỉnh nhịp đọc hoặc đồng bộ lại hình; không ép tăng tốc đến mức khó nghe.

## Đặt file và kiểm tra

1. Đặt tám file `v01.mp3` đến `v08.mp3` vào `promo/mobiwifi/audio/vo2/` (bộ V2 cũ hiện đang nằm ở đó — sao lưu trước khi đè; `audio/vo/` là bộ V1).
2. Đo từng file: `ffprobe -v error -show_entries format=duration -of csv=p=0 promo/mobiwifi/audio/vo2/v01.mp3`; cập nhật `end = start + độ dài`, `text` (đúng lời trong file) trong `MOBI.voice`. Nếu câu vượt `max`, chỉnh `start`/nhịp chữ của cảnh trước, đừng tăng tốc giọng; sửa dòng `status` trong file đó cho đúng trạng thái.
3. Xuất bản âm thanh để nghe thử trước khi xuất video:

```powershell
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --audio-only
```

Kết quả: `out/mobiwifi-5g/mobiwifi-launch_mix.wav`. Renderer có thể cảnh báo khi một file thoại kéo dài sang mốc bắt đầu của đoạn thoại kế tiếp; vẫn cần nghe lại để kiểm tra độ khớp với hình.
