# Danh sách thoại – demo 30 giây đầu

Giọng: tiếng Việt, nữ hoặc nam trầm ấm, nhịp vừa-nhanh (~5 âm tiết/giây), ấm ở cảnh 01, trầm xuống từ “Thế nhưng”. Đọc “fast food” và “hamburger, pizza” theo kiểu tiếng Anh phổ thông.

Lưu file vào `audio/fast-food/` (WAV hoặc đổi đuôi trong `scripts/fast-food/vo.json`), cắt bỏ khoảng lặng đầu/cuối, rồi chạy `node promo/fast-food/tools/prepare-data.mjs` (cần Python + faster-whisper để căn mốc từng từ; model `--model=small`).

| File | Bắt đầu (ước lượng) | Độ dài tối đa | Lời đọc |
|---|---|---|---|
| `vo-01.wav` | 0,40s | ~6,8s | Trong nhịp sống hiện đại, khi thời gian ngày càng trở nên quý giá, thức ăn nhanh – fast food – dần trở thành lựa chọn quen thuộc của nhiều người. |
| `vo-02.wav` | sau vo-01 + 0,35s | ~9,9s | Từ hamburger, pizza, khoai tây chiên đến gà rán, nước ngọt và các loại bánh kẹo, tất cả đều hấp dẫn bởi hương vị đậm đà, sự tiện lợi và khả năng đáp ứng nhanh chóng nhu cầu ăn uống. |
| `vo-03.wav` | sau vo-02 + 0,5s (không sớm hơn 17,2s) | ~11s, phải xong trước 29,7s | Thế nhưng, đằng sau sự hấp dẫn ấy là những vấn đề đáng lo ngại. Khi trở thành thói quen tiêu thụ thường xuyên, thức ăn nhanh có thể góp phần gây mất cân bằng dinh dưỡng và làm gia tăng nhiều nguy cơ đối với sức khỏe. |

Tổng ba câu cần ≤ 29,7s tính cả khoảng nghỉ. Nếu dài hơn: tăng tốc nhẹ (≤ ×1,08) hoặc rút “trở nên” ở vo-01 / “làm” ở vo-03.

Câu cho cảnh 03 (chưa dùng trong demo): `vo-04.wav` – “Vậy điều gì đang thực sự diễn ra bên trong cơ thể khi chúng ta tiêu thụ quá nhiều thức ăn nhanh?”

## Hình bám theo từ (tự dời theo VO thật)

| Từ trong VO | Hình |
|---|---|
| “thời gian” → “fast food” | kim đồng hồ quét một vòng, lộ pizza |
| “lựa chọn quen thuộc” | pizza lật thành miếng thịt, hamburger xếp tầng |
| “hamburger” | máy lùi, bàn tiệc lộ ra, chữ vòng bay lên thành tiêu đề FAST FOOD |
| “pizza”, “khoai tây chiên”, “gà rán”, “nước ngọt”, “bánh kẹo” | từng món bay vào bàn |
| “hương vị đậm đà” / “sự tiện lợi” | DELICIOUS? / CONVENIENT? |
| “thế nhưng” | không khí chuyển xanh xám, chữ rơi |
| “đằng sau” | bàn tiệc trôi ra, nhân vật bước vào, dòng thức ăn bắt đầu |
| “thói quen” | lịch MỖI NGÀY |
| “thường xuyên” | ĐƯỜNG · MUỐI · CHẤT BÉO / KHÔNG LÀNH MẠNH |
| “mất cân bằng” | nhân vật béo dần |
| “nguy cơ” | dạ dày báo đỏ, nhịp bíp |
