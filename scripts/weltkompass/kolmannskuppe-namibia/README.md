# WeltKompass · Warum in Afrika eine deutsche Stadt im Sand versinkt

Short dọc tiếng Đức dài **62,27 giây**, **1080 × 1920**, **30 fps** (trỏ về tập dài Namibia). Giọng Joerg, 10 cảnh và 35 cụm phụ đề bám mốc từng từ. Nhạc Pixabay *Clear Thinking* chuẩn hóa **110 BPM**, 11 điểm SFX và một nhịp ngắt `[COMEDY_DROP]` 0,4 giây trước *“Der wahre Grund”*.

- [Bản xem thử có âm thanh](../../../out/documentary/kolmannskuppe-namibia/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát.
- [Thumbnail 1080 × 1920](thumbnail/kolmannskuppe-namibia-1080x1920.png).
- [Kịch bản dựng](script.md) · [Kịch bản gốc](script-original.md) · [Lời đọc](voice-list.md) · [Nguồn và credit](sources.md) · [Cấu hình giọng của kênh](../voice.json).

## Xuất MP4

Chạy từ gốc repo. Dữ liệu xuất đã có sẵn. Lệnh xuất tạo `out/documentary/kolmannskuppe-namibia/final/kolmannskuppe-namibia_portrait.mp4`.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/kolmannskuppe-namibia/kolmannskuppe-namibia.js --formats=portrait --fps=30 --out=out/documentary/kolmannskuppe-namibia/final --crf=18
```

## Dựng lại khi chỉnh lời hoặc hình

Chạy `node --env-file=.env scripts/weltkompass/kolmannskuppe-namibia/generate-voice.mjs` nếu thay lời đọc. Builder lấy nhịp từ mốc từ trên VO. Sau khi đổi lời, soát lại các mốc hình và SFX.

```powershell
node scripts/weltkompass/kolmannskuppe-namibia/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/kolmannskuppe-namibia/kolmannskuppe-namibia.js --formats=portrait --fps=1 --out=out/documentary/kolmannskuppe-namibia/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/kolmannskuppe-namibia/cover.js --formats=portrait --fps=30 --out=out/documentary/kolmannskuppe-namibia/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/kolmannskuppe-namibia/thumbnail/snap_portrait_0s.png' -Destination 'scripts/weltkompass/kolmannskuppe-namibia/thumbnail/kolmannskuppe-namibia-1080x1920.png'
```

Nếu Chrome hoặc Edge chặn tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/kolmannskuppe-namibia/preview.html`.
