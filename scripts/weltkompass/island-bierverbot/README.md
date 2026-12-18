# WeltKompass · 74 Jahre Bierverbot in Island

Short dọc tiếng Đức dài **59,73 giây**, **1080 × 1920**, **30 fps**. Giọng Joerg, 14 cảnh và 33 cụm phụ đề bám mốc từng từ. Nhạc Pixabay *Clear Thinking* khoảng 112 BPM, bốn SFX và một nhịp ngắt 0,4 giây trước “Und die Lösung in der Kneipe?”.

- [Bản xem thử có âm thanh](../../../out/documentary/island-bierverbot/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát.
- [Thumbnail 1080 × 1920](thumbnail/island-bierverbot-1080x1920.png).
- [Kịch bản dựng](script.md) · [Lời đọc](voice-list.md) · [Nguồn và credit](sources.md) · [Cấu hình giọng của kênh](../voice.json).

## Xuất MP4

Chạy từ gốc repo. Dữ liệu xuất đã có sẵn. Lệnh xuất tạo `out/documentary/island-bierverbot/final/island-bierverbot_portrait.mp4`.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/island-bierverbot/island-bierverbot.js --formats=portrait --fps=30 --out=out/documentary/island-bierverbot/final --crf=18
```

## Dựng lại khi chỉnh lời hoặc hình

Chạy `node --env-file=.env scripts/weltkompass/island-bierverbot/generate-voice.mjs` nếu thay lời đọc. Builder lấy nhịp từ mốc từ trên VO. Sau khi đổi lời, soát lại các mốc hình và SFX.

```powershell
node scripts/weltkompass/island-bierverbot/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/island-bierverbot/island-bierverbot.js --formats=portrait --fps=1 --out=out/documentary/island-bierverbot/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/island-bierverbot/cover.js --formats=portrait --fps=30 --out=out/documentary/island-bierverbot/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/island-bierverbot/thumbnail/snap_portrait_0s.png' -Destination 'scripts/weltkompass/island-bierverbot/thumbnail/island-bierverbot-1080x1920.png'
```

Bản nghe thử dùng bước 1 fps do SFX và khoảng ngắt được trộn theo giây. Nếu Chrome hoặc Edge chặn tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/island-bierverbot/preview.html`.
