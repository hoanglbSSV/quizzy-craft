# WeltKompass · Akiya

Short tiếng Đức dài **61,20 giây**, **1080 × 1920**, **30 fps**. Giọng Joerg, 16 cảnh, 35 cụm phụ đề theo lời đọc. Nhạc Pixabay *Flow of Curiosity* của YomaH được chỉnh về khoảng 110 BPM, ngắt 0,4 giây trước “Der Haken”. Bốn SFX nằm thấp hơn RMS lời từ 17 đến 18 dB. [Cấu hình giọng WeltKompass](../voice.json)

- [Bản xem thử có âm thanh](../../../out/documentary/akiya-japan/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát.
- [Thumbnail 1080 × 1920](thumbnail/akiya-japan-1080x1920.png).
- [Kịch bản dựng](script.md) · [Lời đọc](voice-list.md) · [Nguồn và credit](sources.md).

## Xuất MP4

Chạy từ gốc repo. Lệnh đầu dựng lại dữ liệu từ tư liệu đã có. Lệnh thứ hai tạo `out/documentary/akiya-japan/final-joerg/akiya-japan_portrait.mp4` để giữ bản MP4 cũ trong thư mục `final`.

```powershell
node scripts/weltkompass/akiya-japan/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/akiya-japan/akiya-japan.js --formats=portrait --fps=30 --out=out/documentary/akiya-japan/final-joerg --crf=18
```

Thử xuất ba giây đầu đã qua ở H.264 1080 × 1920, 30 fps với AAC stereo. Sáu clip Pixabay đã được kiểm tra bằng FFprobe và giữ bản 2560 × 1440 để crop dọc.

## Tạo lại bản xem thử và thumbnail

```powershell
node scripts/weltkompass/akiya-japan/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/akiya-japan/akiya-japan.js --formats=portrait --fps=1 --out=out/documentary/akiya-japan/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/akiya-japan/cover.js --formats=portrait --fps=30 --out=out/documentary/akiya-japan/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/akiya-japan/thumbnail/snap_portrait_0s.png' -Destination 'scripts/weltkompass/akiya-japan/thumbnail/akiya-japan-1080x1920.png'
```

Chế độ nghe thử dùng bước 1 fps vì toàn bộ SFX và khoảng ngắt được trộn theo mốc giây từ dữ liệu. Nếu trình duyệt chặn tệp local, chạy `node tools/serve.mjs` và mở `http://localhost:5173/out/documentary/akiya-japan/preview.html`. Khi thu lại VO, chạy `node --env-file=.env scripts/weltkompass/akiya-japan/generate-voice.mjs` rồi dựng lại và soát điểm cắt.
