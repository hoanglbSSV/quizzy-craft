# Wilde Typen · Capybara

Short tiếng Đức dài 51,45 giây, khổ 1080×1920 ở 30 fps. Đếm ngược từ hạng 5 đến hạng 1, phụ đề nhấn theo từ, hai nhịp ngắt nhạc ở “Puls?” và “Und seine Reaktion?”. Bản mix đạt −13,7 LUFS, đỉnh −1,1 dBTP.

- [Xem toàn bộ bản dựng có tiếng](http://localhost:5173/scripts/wilde-typen/review.html?episode=capybara). Trình xem có nút phát và tua dưới khung dọc.
- [MP4 xem thử 10 giây mở đầu](../../../out/wilde-typen/capybara/draft/capybara_portrait.mp4) · [Bản mix toàn tập](../../../out/wilde-typen/capybara/capybara_mix.wav)
- [Thumbnail PNG 1080×1920](thumbnail/thumb-a.png) · [Bản thu nhỏ 135×240 và 68×120](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc](voice-list.md) · [Nguồn tư liệu, nhạc và SFX](sources.md)

Thumbnail dùng khung hình thật từ clip nằm nghỉ. Hai dòng chữ nằm trên phần đất dưới mặt Capybara.

## Xem lại và xuất MP4

Chạy từ gốc repo. Nếu cần khởi động lại trang xem thử, chạy `node tools/serve.mjs --port=5173`.

```powershell
node scripts/wilde-typen/capybara/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/capybara/capybara.js --formats=portrait --fps=30 --out=out/wilde-typen/capybara --crf=18
```

Đầu ra `out/wilde-typen/capybara/capybara_portrait.mp4`. Chạy lại đúng lệnh nếu render bị ngắt.

Dựng lại mix và thumbnail khi cần xem các chỉnh sửa.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/capybara/capybara.js --formats=portrait --fps=1 --out=out/wilde-typen/capybara --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/capybara/thumbnail/thumb-a.html --size=1080x1920
```

Nếu thay bản thu, cập nhật điểm cắt trong `audio-edit.json` rồi chạy `node scripts/wilde-typen/capybara/tools/build.mjs --align`. Với lời mới, dùng `node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs capybara` trước khi căn lại.
