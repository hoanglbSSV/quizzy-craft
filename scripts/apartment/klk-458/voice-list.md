# KLK-458 · Danh sách lời đọc (voice-over)

Video: `labs/apartment/videos/klk-458.js` · 36 giây · 6 cảnh · tiếng Việt. Trạng thái: **chưa có file voice, nhạc**; cờ `VOICE_READY` / `MUSIC_READY` trong manifest đang là `false`.

## Cách đặt file
- Thư mục: `audio/apartment/klk-458/` · tên **đúng**: `vo-01` … `vo-06` (đuôi `.mp3` hoặc `.wav`; nếu dùng `.wav` hãy sửa đuôi trong manifest cho khớp).
- Mỗi câu một file, cắt khoảng lặng thừa ở đầu và cuối. Không kèm nhạc nền. Giọng một người xuyên suốt, ấm, tốc độ vừa, ngắt câu rõ.
- Voice vào sau đầu mỗi cảnh 0,7 giây (đợi chữ hiện); mỗi file phải **ngắn hơn “giới hạn”** dưới đây để không tràn sang cảnh sau.
- Cách đọc: “KLK” đọc từng chữ cái; “Develop” đọc tiếng Anh; “sofa” đọc “sô-pha”.

| File | Cảnh (giây) | Lời đọc | Giới hạn độ dài | Ước tính |
|---|---|---|---|---|
| `vo-01` | s01 · 0–5 | Không gian thật. Dấu ấn riêng. | ≤ 4,0s | ~2s |
| `vo-02` | s02 · 5–10 | Một nhịp sống liền mạch, từ phòng khách đến bếp và bàn ăn. | ≤ 4,0s | ~3,5s |
| `vo-03` | s03 · 10–17 | Phòng khách với sofa tông xám, ánh đèn sàn ấm áp, và chiếc kệ thấp tông gỗ. | ≤ 6,0s | ~4,5s |
| `vo-04` | s04 · 17–22 | Ánh sáng ấm, một khoảng nghỉ riêng. | ≤ 4,0s | ~2,5s |
| `vo-05` | s05 · 22–29 | Góc bếp chữ L gọn gàng: tủ trên sáng màu, đèn hắt dưới tủ và bồn rửa. | ≤ 6,0s | ~4,5s |
| `vo-06` | s06 · 29–36 | Xem tận mắt, cảm nhận riêng. Nhắn tin cho KLK Develop để tìm hiểu thêm. | ≤ 5,8s | ~4,5s |

Ước tính chỉ để định hướng; số thật phải đo trên file. Lời đọc chỉ nói chi tiết nhìn thấy trong ảnh và lời mời chung; **không** có giá, diện tích, số phòng, tiện ích hay địa chỉ vì chưa có dữ kiện. Muốn thêm thì cần bạn cung cấp trước, rồi mình sửa cả chữ trên hình lẫn lời đọc.

## Nhạc nền (tuỳ chọn)
`audio/apartment/klk-458/music.mp3` · đề xuất ambient/electronic tối giản hoặc piano tiết chế, ấm, khoảng 88–104 BPM, dài ≥ 36s, không có lời. Đã có sẵn fade-in 0,6s, fade-out 1,5s và tự nhỏ đi khi có voice (ducking). Dùng nhạc có quyền sử dụng.

## Sau khi bạn đặt file
1. `node labs/apartment/tools/check-voice.mjs labs/apartment/videos/klk-458.js` → đo từng file, báo tràn khe cảnh.
2. Đổi `VOICE_READY = true` (và `MUSIC_READY = true` nếu có nhạc) trong `labs/apartment/videos/klk-458.js`.
3. `node labs/apartment/tools/preflight.mjs labs/apartment/videos/klk-458.js`
4. Render: `node tools/render.mjs --page=labs/apartment/index.html --data=labs/apartment/videos/klk-458.js --formats=shorts --fps=30 --out=out/apartment/klk-458 --crf=18`
