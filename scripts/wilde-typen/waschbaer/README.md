# Wilde Typen · Der Waschbär

Short tiếng Đức 84,22 giây, 9:16, 1080×1920 ở 30 fps. Mở cận mặt gấu mèo, cắt sang Kassel và câu đùa “bữa tiệc hàng xóm”, rồi dẫn tới bàn chân khéo léo và cú chốt kẹo bông tan trong nước. Bản mix đo được −13,8 LUFS và đỉnh −1,1 dBTP.

- [Thumbnail 1080×1920](thumbnail/thumb-a.png) · [Bản thu nhỏ](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Lời đọc đã biên tập](voice-list.md) · [Nguồn và credit](sources.md)
- [Bản xem thử MP4 đoạn mở](../../../out/wilde-typen/waschbaer/draft/waschbaer_portrait.mp4) · [Bản mix toàn tập](../../../out/wilde-typen/waschbaer/waschbaer_mix.wav)

## Xem toàn tập

Chạy `node tools/serve.mjs --port=5173` từ gốc repo và mở [bản xem thử có tiếng](http://localhost:5173/scripts/wilde-typen/review.html?episode=waschbaer). Thao tác phát và tua nằm dưới khung hình.

Nếu thư mục `out/` được dọn, tạo lại dữ liệu và bản mix bằng hai lệnh sau.

```powershell
node scripts/wilde-typen/waschbaer/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/waschbaer/waschbaer.js --formats=portrait --fps=1 --out=out/wilde-typen/waschbaer --audio-only
```

## Xuất MP4

```powershell
node scripts/wilde-typen/waschbaer/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/waschbaer/waschbaer.js --formats=portrait --fps=30 --out=out/wilde-typen/waschbaer --crf=18
```

MP4 xuất tại `out/wilde-typen/waschbaer/waschbaer_portrait.mp4`.

## Khôi phục tư liệu khi thiếu

```powershell
node --env-file=.env documentary/tools/pixabay.mjs fetch scripts/wilde-typen/waschbaer/episode.json --portrait
py -3.11 documentary/tools/fetch-commons.py scripts/wilde-typen/waschbaer/episode.json --width 2560 --min-width 900
node tools/thumbnail.mjs scripts/wilde-typen/waschbaer/thumbnail/thumb-a.html --size=1080x1920
```

Hai clip Pexels có địa chỉ tải trực tiếp trong `episode.json` ở các mục `assets.pond.download` và `assets.candy.download`. Tệp đích nằm ở `assets.<tên>.file`.

Bản thu ElevenLabs nằm tại `audio/wilde-typen/waschbaer/cNN.mp3`. Các mốc cắt khoảng nghỉ trong [audio-edit.json](audio-edit.json) bám theo bản thu này. Nếu thu lại, cập nhật các mốc cắt rồi chạy `node scripts/wilde-typen/waschbaer/tools/build.mjs --align` để căn lại phụ đề.
