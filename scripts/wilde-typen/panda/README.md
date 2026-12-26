# Wilde Typen · Der Panda (5 Momente / Fehler der Evolution · FINAL)

Short tiếng Đức dài **21,75 giây** (tối ưu vùng vàng xem lại *Re-watch / APV ≥ 100 %*), khổ dọc **1080 × 1920**, **100 % VIDEO chuyển động thật** (0 % ảnh tĩnh, 0 % AI, 0 % freeze-frame, 0 % logo góc), **chặn đứng cú rơi `0:04`** bằng cách cắt gọn Hook `#1` đúng **`3,42 s`** rồi bật thẳng `#2` kèm **Raw Audio ASMR nhai tre rộp rộp thật**.

- **Nhịp dựng & Loop (FINAL — chống cụt đuôi & không lặp chữ):**
  - `#1 KEIN SCHMERZ` (`0:00 – 3,42 s`): Gấu trúc rơi tự do từ trên cây xuống đất rồi đứng dậy đi tiếp + tiếng ngã bụp tự nhiên `0:00.28`.
  - `#2 BAMBUS-SUCHT` (`3,42 – 8,07 s`): 2 góc quay nhanh 100 % Pixabay (góc rộng ngả lưng ăn măng + cận mặt phồng má nhai tre) + lót nhẹ **Raw Audio ASMR nhai tre rộp rộp thật (`-16 dB`)**.
  - `#3 ZWILLINGE` (`8,07 – 12,04 s`): Gấu mẹ ôm khư khư đúng 1 con con bé xíu trong lòng.
  - `#4 KAMPF-TECHNIK` (`12,04 – 16,32 s`): Gấu trúc lộn cổ 4 chân chổng trời lăn lông lốc xuống dốc tuyết như bao tải.
  - `#5 VOLL-SERVICE` (`16,32 – 21,75 s`): Nằm ườn ngửa phơi bụng → **dìm nhẹ nhạc nền `~ -12 dB` trong `0,35 s`** (`17,99–18,34 s`) ngay trước `Und trotzdem...` rồi đẩy mượt trở lại → 2 gấu con ôm chặt chân nhân viên sở thú ăn vạ với chữ cà khịa bổ trợ **`WARUM / EIGENTLICH?!`** (0 % lặp chữ phụ đề), tiếp tục chuyển động mượt tới `21,75 s` (**`+1,03 s`** sau chữ `Uhr.`), **fade-out nhạc mượt `0,50 s` cuối về hẳn im lặng trước frame cuối `0,05 s`** rồi loop êm về `0:00`.
- **Âm thanh & UI (0 credit ElevenLabs — giữ nguyên 100 % VO):** Logo `WILDE TYPEN` góc trên trái; 5 badge (`#1 KEIN SCHMERZ`, `#2 BAMBUS-SUCHT`, `#3 ZWILLINGE`, `#4 KAMPF-TECHNIK`, `#5 VOLL-SERVICE`) cố định 1 tọa độ duy nhất góc trên phải an toàn; chính tả & gạch ngang `–` chuẩn Duden; không bật `Quelle:` lẻ loi.

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=panda) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/panda/draft/panda_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/panda/panda_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/panda/panda.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ (chất lượng cao CRF 18)

Chạy từ gốc repo (`d:\OutSoure\youtube`). Khuyên dùng `--fps=30` (hoặc `--fps=60` nếu muốn siêu mượt):

```powershell
node scripts/wilde-typen/panda/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/panda/panda.js --formats=portrait --fps=30 --out=out/wilde-typen/panda --crf=18
```

Đầu ra: `out/wilde-typen/panda/panda_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.
