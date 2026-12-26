# Wilde Typen · Die Krähe (17 Jahre Rache · Seamless Loop)

Short tiếng Đức dài **26,07 giây**, dọc **1080 × 1920**, cấu trúc **Seamless Loop** (cắt sạch lặng đầu/cuối VO, cắt cụt đuôi đúng **0,12 giây** sau từ cuối `weiter.`, không fade-out nhạc/hình, nối thẳng về `Genau deshalb…` ở `0:00`). Gồm 13 cảnh (**95% video động thật**, 100% video ở 6 giây đầu và 10 giây cuối), đồ họa HUD quét khuôn mặt đỏ, bộ đếm `1 → 17 JAHRE`, dấu đóng đỏ `GESUCHT` và nhãn `Quelle: Univ. of Washington` đẩy sát mép trái.

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=kraehe-maske) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/kraehe-maske/draft/kraehe-maske_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/kraehe-maske/kraehe-maske_mix.wav) *(−14,0 LUFS, LRA 2,4 LU, True Peak −1,1 dBFS)*
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/kraehe-maske/kraehe-maske.de.srt) *(9 dòng khớp timeline cuối)*
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`). Kịch bản gợi ý **60 fps** (có thể đổi `--fps=30` nếu muốn xuất nhanh gấp đôi):

```powershell
node scripts/wilde-typen/kraehe-maske/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kraehe-maske/kraehe-maske.js --formats=portrait --fps=60 --out=out/wilde-typen/kraehe-maske --crf=18
```

Đầu ra: `out/wilde-typen/kraehe-maske/kraehe-maske_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.

## Dựng lại VO, bản mix & thumbnail khi chỉnh sửa

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs kraehe-maske
node scripts/wilde-typen/kraehe-maske/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kraehe-maske/kraehe-maske.js --formats=portrait --fps=1 --out=out/wilde-typen/kraehe-maske --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/kraehe-maske/thumbnail/thumb-a.html --size=1080x1920
```
