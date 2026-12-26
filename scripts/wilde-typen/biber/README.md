# Wilde Typen · Der Biber (Format A · 9:16)

Short tiếng Đức (`1080 × 1920`, `30 fps`, 100 % ảnh/video thật — 0 % AI) về phản xạ đắp đập che kín loa phát tiếng nước róc rách của loài hải ly.

## Tệp xem thử & bàn giao
- [Bản xem thử trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=biber) *(chạy `node tools/serve.mjs --port=5173`)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/biber/draft/biber_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/biber/biber_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/biber/biber.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG < 2 MB](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn & giấy phép](sources.md)

## Lệnh xuất MP4 FINAL đầy đủ
```powershell
node scripts/wilde-typen/biber/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/biber/biber.js --formats=portrait --fps=30 --out=out/wilde-typen/biber --crf=18
```
