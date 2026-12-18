# Wilde Typen · Der Wombat

Short tiếng Đức 83,56 giây, 9:16, 1080×1920 ở 30 fps. Mở bằng wombat đi trong rừng và câu đùa DIN-Norm, rồi chuyển qua phân hình khối, cách tự vệ ở hang và cú cắt sang củ khoai tây. Bản mix đo được −14,0 LUFS và đỉnh −1,1 dBTP.

- [Thumbnail 1080×1920](thumbnail/thumb-a.png) · [Bản thu nhỏ](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Lời đọc đã biên tập](voice-list.md) · [Nguồn và credit](sources.md)
- [Bản xem thử MP4 đoạn mở](../../../out/wilde-typen/wombat/draft/wombat_portrait.mp4) · [Bản mix toàn tập](../../../out/wilde-typen/wombat/wombat_mix.wav)

## Xem toàn tập

Chạy `node tools/serve.mjs --port=5173` từ gốc repo và mở [bản xem thử có tiếng](http://localhost:5173/scripts/wilde-typen/review.html?episode=wombat). Thao tác phát và tua nằm dưới khung hình.

Nếu thư mục `out/` được dọn, tạo lại dữ liệu và bản mix bằng hai lệnh sau.

```powershell
node scripts/wilde-typen/wombat/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/wombat/wombat.js --formats=portrait --fps=1 --out=out/wilde-typen/wombat --audio-only
```

## Xuất MP4

```powershell
node scripts/wilde-typen/wombat/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/wombat/wombat.js --formats=portrait --fps=30 --out=out/wilde-typen/wombat --crf=18
```

MP4 xuất tại `out/wilde-typen/wombat/wombat_portrait.mp4`.

## Khôi phục tư liệu khi thiếu

```powershell
node --env-file=.env documentary/tools/pixabay.mjs fetch scripts/wilde-typen/wombat/episode.json --portrait
py -3.11 documentary/tools/fetch-commons.py scripts/wilde-typen/wombat/episode.json --width 2560 --min-width 900
node tools/thumbnail.mjs scripts/wilde-typen/wombat/thumbnail/thumb-a.html --size=1080x1920
```

Bản thu ElevenLabs nằm tại `audio/wilde-typen/wombat/cNN.mp3`. Các mốc cắt khoảng nghỉ trong [audio-edit.json](audio-edit.json) bám theo bản thu này. Nếu thu lại, cập nhật các mốc cắt rồi chạy `node scripts/wilde-typen/wombat/tools/build.mjs --align` để căn lại phụ đề.
