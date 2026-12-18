# WeltKompass · Wie Norwegen Lachs-Sushi in Japan populär machte

Short dọc tiếng Đức dài **61,63 giây**, **1080 × 1920**, **30 fps**. Giọng Joerg, 14 cảnh và 32 cụm phụ đề bám mốc từng từ. Nhạc Pixabay *Flow of Curiosity* khoảng 110 BPM, bốn SFX và một nhịp ngắt 0,4 giây trước “Und die Antwort?”.

- [Bản xem thử có âm thanh](../../../out/documentary/norwegen-lachs-sushi/preview.html). Mở bằng Chrome hoặc Edge rồi bấm phát.
- [Thumbnail 1080 × 1920](thumbnail/norwegen-lachs-sushi-1080x1920.png).
- [Kịch bản dựng](script.md) · [Lời đọc](voice-list.md) · [Nguồn và credit](sources.md) · [Cấu hình giọng của kênh](../voice.json).

## Xuất MP4

Chạy từ gốc repo. Dữ liệu xuất đã có sẵn. Lệnh xuất tạo `out/documentary/norwegen-lachs-sushi/final/norwegen-lachs-sushi_portrait.mp4`.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/norwegen-lachs-sushi/norwegen-lachs-sushi.js --formats=portrait --fps=30 --out=out/documentary/norwegen-lachs-sushi/final --crf=18
```

## Dựng lại khi chỉnh lời hoặc hình

Chạy `node --env-file=.env scripts/weltkompass/norwegen-lachs-sushi/generate-voice.mjs` nếu thay lời đọc. Builder lấy nhịp từ mốc từ trên VO. Sau khi đổi lời, soát lại các mốc hình và SFX.

```powershell
node scripts/weltkompass/norwegen-lachs-sushi/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/documentary/norwegen-lachs-sushi/norwegen-lachs-sushi.js --formats=portrait --fps=1 --out=out/documentary/norwegen-lachs-sushi/review --audio-only
node tools/render.mjs --page=documentary/index.html --data=out/documentary/norwegen-lachs-sushi/cover.js --formats=portrait --fps=30 --out=out/documentary/norwegen-lachs-sushi/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/norwegen-lachs-sushi/thumbnail/snap_portrait_0s.png' -Destination 'scripts/weltkompass/norwegen-lachs-sushi/thumbnail/norwegen-lachs-sushi-1080x1920.png'
```

Bản nghe thử dùng bước 1 fps do SFX và khoảng ngắt được trộn theo giây. Nếu Chrome hoặc Edge chặn tệp local, chạy `node tools/serve.mjs` rồi mở `http://localhost:5173/out/documentary/norwegen-lachs-sushi/preview.html`.
