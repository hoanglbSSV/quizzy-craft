# WeltKompass · G-Cans

Short tiếng Đức dài **61,67 giây**, **1080 × 1920**, **30 fps**. Giọng Joerg, 12 cảnh, 35 cụm phụ đề theo lời đọc. Nhạc Pixabay *Flow of Curiosity* của YomaH, chỉnh về 110 BPM, ngắt 0,4 giây trước „An trockenen“. Tám SFX nằm thấp hơn lời 17 đến 18 dB.

- [Bản xem thử có âm thanh](../../../out/documentary/gcans-tokio/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát.
- [Thumbnail 1080 × 1920](thumbnail/gcans-tokio-1080x1920.png).
- [Kịch bản dựng](script.md) · [Lời đọc](voice-list.md) · [Nguồn và credit](sources.md) · [Metadata YouTube](youtube-metadata.md).

## Xuất MP4

Chạy từ gốc repo. Lệnh đầu dựng lại dữ liệu từ tư liệu đã có. Lệnh thứ hai tạo `out/documentary/gcans-tokio/final-v2/gcans-tokio_portrait.mp4` để giữ lượt xuất đầu trong `final/`.

```powershell
node scripts/weltkompass/gcans-tokio/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/gcans-tokio/gcans-tokio.js --formats=portrait --fps=30 --out=out/documentary/gcans-tokio/final-v2 --crf=18
```

Ảnh thử bản chỉnh đã kiểm cảnh mở 2,57–6,93 giây và mặt cắt năm giếng 23,10–30,00 giây.

## Tạo lại bản xem thử và thumbnail

```powershell
node scripts/weltkompass/gcans-tokio/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/gcans-tokio/gcans-tokio.js --formats=portrait --fps=1 --out=out/documentary/gcans-tokio/review --audio-only
node tools/thumbnail.mjs scripts/weltkompass/gcans-tokio/thumbnail/gcans-tokio-1080x1920.html --size=1080x1920 --out=out/documentary/gcans-tokio/thumbnail
Copy-Item -Force -LiteralPath 'out/documentary/gcans-tokio/thumbnail/gcans-tokio-1080x1920.png' -Destination 'scripts/weltkompass/gcans-tokio/thumbnail/gcans-tokio-1080x1920.png'
```

Nếu trình duyệt chặn tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/gcans-tokio/preview.html`.

## Tạo lại dữ liệu

- **Thu lại VO:** `node --env-file=.env scripts/weltkompass/gcans-tokio/generate-voice.mjs`, rồi dựng lại và soát các điểm cắt hình (mốc lấy từ lời đọc, nhưng `rate` trong `build.mjs` quyết định độ dài).
- **Bản đồ Kantō:** chạy `python documentary/tools/fetch-dem.py --bbox 138.5 34.8 141.1 37.1 --step 1 --out out/documentary/gcans-tokio/kanto-etopo60.json` rồi `python scripts/weltkompass/gcans-tokio/prepare-relief.py` (cần numpy và Pillow).
- **Clip Pixabay:** `images/documentary/gcans-tokio/broll/` (id 202760 và 243075, link ở `sources.txt`).
