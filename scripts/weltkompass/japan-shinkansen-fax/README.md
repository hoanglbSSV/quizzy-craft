# WeltKompass · Hightech-Züge und Faxgeräte?

Short tiếng Đức dài **61,53 giây**, **1080 × 1920**, **30 fps**. Giọng Lukas. Hook chia màn hình giữa Shinkansen và fax, sau đó tách tuyến Tōhoku và Tōkaidō bằng bản đồ vệ tinh. Phụ đề bám lời và giữ khoảng nghỉ trước câu hỏi `Wie passt das zusammen?`.

- [Bản xem thử toàn tập có âm thanh](../../../out/documentary/japan-shinkansen-fax/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát ở thanh âm thanh.
- [Đoạn xem thử MP4 29 giây](../../../out/documentary/japan-shinkansen-fax/review/japan-shinkansen-fax_portrait.mp4).
- [Thumbnail dọc 1080 × 1920](../../../out/documentary/japan-shinkansen-fax/thumbnail/japan-shinkansen-fax-thumb.png).
- [Kịch bản](script.md) · [Lời cho TTS](voice-list.md) · [Kiểm số liệu và credit](sources.md).

## Xuất MP4

Chạy từ gốc repo. Dữ liệu xuất đã được dựng sẵn. Hai dòng đầu dùng bản FFmpeg đã chạy thử trên máy này. Nếu đường dẫn đó thay đổi, đặt `FFMPEG_PATH` thành đường dẫn FFmpeg tương ứng.

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/japan/ffmpeg-runtime/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan-shinkansen-fax/japan-shinkansen-fax.js --formats=portrait --fps=30 --out=out/documentary/japan-shinkansen-fax/final --crf=18
```

Tệp xuất sẽ nằm tại `out/documentary/japan-shinkansen-fax/final/japan-shinkansen-fax_portrait.mp4`. Khi đăng, gắn tập dài *Japan: Warum dieses Land gleichzeitig in der Zukunft und in der Vergangenheit lebt* làm Related Video để khớp lời kết. [YouTube Help](https://support.google.com/youtube/answer/14075157?hl=en)

## Tạo lại dữ liệu và bản xem thử

Builder đọc `voice.mp3` và `yomah-flow-of-curiosity-115695.mp3` trong `audio/documentary/japan-shinkansen-fax/`. Các MP4 nguồn nằm trong `images/documentary/japan-shinkansen-fax/` và `images/documentary/japan/broll/`. Bản đồ dùng lại `images/documentary/japan-deutschland/maps/jpn-mercator.webp`.

```powershell
node scripts/weltkompass/japan-shinkansen-fax/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan-shinkansen-fax/japan-shinkansen-fax.js --formats=portrait --fps=30 --out=out/documentary/japan-shinkansen-fax/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan-shinkansen-fax/cover.js --formats=portrait --fps=30 --out=out/documentary/japan-shinkansen-fax/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/japan-shinkansen-fax/thumbnail/snap_portrait_0s.png' -Destination 'out/documentary/japan-shinkansen-fax/thumbnail/japan-shinkansen-fax-thumb.png'
```

Nếu trình duyệt chặn mở tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/japan-shinkansen-fax/preview.html`. Để thu lại VO, chạy `node --env-file=.env scripts/weltkompass/japan-shinkansen-fax/generate-voice.mjs` rồi chạy lại builder và kiểm các mốc hình.
