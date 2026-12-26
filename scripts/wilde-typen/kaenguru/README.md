# Wilde Typen · Das Känguru (5 Momente · Zero Outro Loop)

Short tiếng Đức dài **26,88 giây**, dọc **1080 × 1920**, cấu trúc **Format B (5 khoảnh khắc lầy lội / nghịch lý)** và **Zero Outro Loop** (chừa đúng **0,20 giây** tròn chữ cuối `unmöglich.` để lặp mượt về `0:00`). Toàn bộ 7 cảnh (**100 % footage quay thật ≥ 1080p/4K, 0 % AI**) tuân thủ chặt luật **bảo toàn độ nét & chủ thể** (6 cảnh tư liệu đời thực / chủ thể trải ngang giữ **Cinema Frame** sắc nét trên nền mờ động `1080 × 1920`, cảnh chốt 4K cận mặt `stare_4k` chạy **Full 9:16**). Âm thanh 3 lớp chuẩn: giọng **Joerg** `eleven_multilingual_v2` giữ nguyên tốc độ tự nhiên `1.00x`, lớp nền môi trường thật (gió ngoài trời & tiếng nước lội/đập — **0 SFX đấm giả/hoạt hình**), nhạc nền Pixabay *Sneaky Mischief* hạ nhẹ ở `#4` và **ngắt trắng `0,50 s`** ngay sau `rückwärts?`.

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=kaenguru) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/kaenguru/draft/kaenguru_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/kaenguru/kaenguru_mix.wav) *(−13,8 LUFS, LRA 1,4 LU, True Peak −1,1 dBFS)*
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/kaenguru/kaenguru.de.srt) *(11 dòng khớp timeline cuối)*
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/kaenguru/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kaenguru/kaenguru.js --formats=portrait --fps=30 --out=out/wilde-typen/kaenguru --crf=18
```

*(Đổi `--fps=60` nếu muốn xuất 60 fps.)* Đầu ra: `out/wilde-typen/kaenguru/kaenguru_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.

## Dựng lại VO, bản mix & thumbnail khi chỉnh sửa

```powershell
node scripts/wilde-typen/kaenguru/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kaenguru/kaenguru.js --formats=portrait --fps=1 --out=out/wilde-typen/kaenguru --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/kaenguru/thumbnail/thumb-a.html --size=1080x1920
```
