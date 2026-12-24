# Wilde Typen · Công thức thumbnail Shorts

Công thức do chủ kênh đưa ngày 2026-12-14. **Mỗi tập Wilde Typen đều phải dựng và render thumbnail trước khi bàn giao**, kể cả khi MP4 đầy đủ sẽ được xuất sau.

## Cách dựng trong repo

- Mỗi tập có `scripts/wilde-typen/<tập>/thumbnail/thumb-*.html`, khổ 1080×1920, ảnh và font dùng đường dẫn tương đối.
- Chụp ra PNG bằng lệnh: `node tools/thumbnail.mjs scripts/wilde-typen/<tập>/thumbnail/thumb-a.html --size=1080x1920`
- Mỗi lần chụp ra thêm file `_preview.png` (135×240 và 68×120). Mở PNG và preview để rà chữ, khung cắt chủ thể và vị trí huy hiệu, rồi dẫn PNG trong README của tập.
- Mẫu tham khảo: [honigdachs/thumbnail/](honigdachs/thumbnail/)

## 1. Quy tắc cốt lõi

- **Khổ:** 9:16, 1080×1920.
- **Mobile trước:** đọc được trong 0,5 giây ở cỡ ngón tay cái.
- **Ảnh:** 100 % ảnh chụp thật, ưu tiên cận cảnh có biểu cảm rõ.
  - Không dùng ảnh AI hay 3D, không dùng hoạt hình: khán giả Đức rất ghét ảnh động vật AI.
  - Clip "KI-generiert" chỉ được dùng trong video, không bao giờ dùng cho thumbnail.

## 2. Bố cục

| Vùng | Nội dung |
|---|---|
| **Mép trên `0–170 px` (VÙNG CẮT 2:3)** | **ĐỂ TRỐNG HOÀN TOÀN** (không gắn pill tên kênh `.channel` hay `.top-pill` ở mép trên): trên lưới thẻ Shorts của YouTube (tỷ lệ hiển thị ~`2:3`), YouTube xén ~`150–165 px` trên và dưới của ảnh `1080×1920`, khiến mọi thẻ chữ đặt ở `top: 128–150 px` bị cắt đứt nửa đầu. Tên kênh đã hiển thị sẵn ngoài thẻ video. |
| **Trên-giữa (`top: 196–204 px`)** | Tiêu đề 2–4 từ, viết hoa toàn bộ, font không chân siêu đậm (Anton, `fonts/kinetic-editorial/anton-latin.woff2`). Từ khoá chính màu **vàng #FFD600**, từ phụ màu **trắng #FFFFFF**. **Bắt buộc** có viền đen dày và bóng đổ đậm. |
| **Giữa 55 %** | **Một** chủ thể duy nhất, chiếm 45–55 % khung. Chọn biểu cảm rõ ở cỡ thu nhỏ, từ ánh nhìn lạnh lùng đến khoảnh khắc ngơ ngác. Ưu tiên góc thấp hoặc ngang tầm mắt con vật. Hậu cảnh mờ nhẹ (bokeh). |
| **Dưới (`top: ~1420–1435 px`, kết thúc `< 1620 px`)** | Huy hiệu phụ: ảnh tròn con vật "đối thủ" + chữ ngắn 2–3 từ (vd. rắn hổ mang + "KOBRA-GIFT?" "EGAL!"). Đặt ở **dưới giữa hoặc dưới trái**, nằm gọn trên vạch `1750 px` để không bị cắt ở lưới `2:3`. **Tránh góc dưới phải**: YouTube đè icon thời lượng và các nút Shorts lên đó. |

## 3. Tạo nhịp giữa các tập

- **Hậu cảnh của ảnh gốc.** Đặt ảnh ứng viên cạnh thumbnail các tập gần đây và ưu tiên phông nền tự nhiên có màu tương phản với chúng, nhất là sau một loạt tông nâu đất hoặc xám trầm. Ví dụ cá heo với xanh biển, gấu túi với xanh lá hoặc chim cánh cụt với trắng tuyết. Giữ khung chữ nhận diện của kênh.
- **Vị trí nhấn vàng.** Đổi vị trí màu `#FFD600` theo từ đắt nhất của từng tập. Có thể để dòng 1 trắng `#FFFFFF` và chỉ tô vàng từ khóa ở dòng 2. Ví dụ `DER GRÖSSTE` màu trắng, `FEHLER?!` màu vàng. Giữ viền đen và bóng đổ để chữ dễ đọc.
- **Biểu cảm “ngầu” và “ngáo”.** Xen kẽ ảnh nhìn thẳng, lạnh lùng như lửng mật hoặc quạ với khoảnh khắc ngơ ngác, hài hước như thú mỏ vịt há mỏ hoặc gấu túi ngái ngủ. Chọn biểu cảm hợp với câu mở đầu của tập.

## Chữ mẫu

- Lửng mật: **ENDGEGNER** (vàng) + DER NATUR! (trắng)
- Thú mỏ vịt: DER GRÖSSTE (trắng) + **NATUR-FEHLER?** (vàng)
- Dùng chung: SCHEISS EGAL! · NICHTS HÄLT IHN AUF.
