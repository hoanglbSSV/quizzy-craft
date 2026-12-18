# WeltKompass · Warum Tokios Hochhäuser schwanken

Short 3 của loạt Japan, dài **60,07 giây**, **1080 × 1920**, **30 fps**. Giọng Đức Lukas. Bản đồ kiến tạo và các sơ đồ động giải thích chuyển động của công trình, từ lớp cách chấn dưới móng đến lõi bê tông trong Tokyo Skytree.

- [Bản xem thử toàn tập có âm thanh](../../../out/documentary/tokio-erdbeben/preview.html). Mở bằng Chrome hoặc Edge và bấm phát ở thanh âm thanh.
- [Bản xem nhanh MP4](../../../out/documentary/tokio-erdbeben/review/tokio-erdbeben_portrait.mp4).
- [Thumbnail 1080 × 1920](../../../out/documentary/tokio-erdbeben/thumbnail/tokio-erdbeben-thumb.png).
- [Kịch bản](script.md) · [Lời đưa vào TTS](voice-list.md) · [Kiểm số liệu và credit](sources.md).

## Xuất MP4

Chạy từ gốc repo. Nếu bản FFmpeg ở dòng đầu đã được chuyển sang thư mục khác, trỏ `FFMPEG_PATH` đến bản đang dùng.

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/japan/ffmpeg-runtime/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=out/documentary/tokio-erdbeben/tokio-erdbeben.js --formats=portrait --fps=30 --out=out/documentary/tokio-erdbeben/final --crf=18
```

Tệp xuất là `out/documentary/tokio-erdbeben/final/tokio-erdbeben_portrait.mp4`. Lời kết trỏ về tập dài *Japan: Warum dieses Land gleichzeitig in der Zukunft und in der Vergangenheit lebt*. Gắn tập dài làm Related Video trong YouTube Studio khi đăng. [YouTube Help](https://support.google.com/youtube/answer/14075157?hl=en)

## Tạo lại bản xem thử

`build.mjs` đọc lời và mốc từng từ đã lưu, track Pixabay *Clear Thinking* từ thư mục Iceland, cùng ảnh và clip trong `images/documentary/`. `prepare-map.mjs` tải và trích vùng dữ liệu PB2002 nếu cần dựng lại dữ liệu bản đồ.

```powershell
node scripts/weltkompass/tokio-erdbeben/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/tokio-erdbeben/tokio-erdbeben.js --formats=portrait --fps=30 --out=out/documentary/tokio-erdbeben/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/tokio-erdbeben/cover.js --formats=portrait --fps=30 --out=out/documentary/tokio-erdbeben/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/tokio-erdbeben/thumbnail/snap_portrait_0s.png' -Destination 'out/documentary/tokio-erdbeben/thumbnail/tokio-erdbeben-thumb.png'
```

Nếu trình duyệt chặn tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/tokio-erdbeben/preview.html`. Để thu lại VO, chạy `node --env-file=.env scripts/weltkompass/tokio-erdbeben/generate-voice.mjs`, dựng lại dữ liệu và kiểm các mốc cắt hình.
