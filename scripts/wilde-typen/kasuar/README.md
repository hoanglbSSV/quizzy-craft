# Wilde Typen · Der Kasuar (Format B · 9:16)

Short tiếng Đức (`1080 × 1920`, `30 fps`, 100 % ảnh thật đúng loài *Casuarius casuarius* — 0 % AI, 0 % nhầm Emu/Strauß) về loài chim nguy hiểm nhất hành tinh nhưng là "ông bố toàn thời gian".

## Tệp xem thử & bàn giao
- [Bản xem thử trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=kasuar) *(chạy `node tools/serve.mjs --port=5173`)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/kasuar/draft/kasuar_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/kasuar/kasuar_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/kasuar/kasuar.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG < 2 MB](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn & giấy phép](sources.md)

## Lệnh xuất MP4 FINAL đầy đủ
```powershell
node scripts/wilde-typen/kasuar/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kasuar/kasuar.js --formats=portrait --fps=30 --out=out/wilde-typen/kasuar --crf=18
```
