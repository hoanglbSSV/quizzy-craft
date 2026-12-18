# Wilde Typen · Der Koala

Short tiếng Đức dài **39,27 giây**, khổ dọc **1080×1920**, 30 fps, dựng theo cấu trúc **vòng lặp kín (seamless loop)** nối trực tiếp `Ein echtes Wunder, denn` → `Dieses Tier hätte eigentlich längst aussterben müssen.`.

- **Gói đăng YouTube:**
  - **Tiêu đề:** `Der Koala – Der größte Fehler der Evolution`
  - **Mô tả:**
    ```text
    Giftiges Essen, glattes Gehirn und 20 Stunden Schlaf: Wie hat der Koala überhaupt Millionen Jahre überlebt?

    #Shorts #Tiere #Natur #Fakten #WildeTypen
    ```
- **Nhịp dựng & âm thanh:** 21 cảnh (~1,87 giây/cảnh), không phụ đề cứng để giữ thoáng toàn bộ khung hình con vật (chỉ giữ chữ nhấn lớn ở các điểm chốt và sticker ngắn), 8 SFX WAV 48 kHz, và 1 `[COMEDY_DROP]` ngắt nhạc 0,4 giây kèm `record_scratch` + punch-in 115% ngay chữ **„Kot“**. Bản mix đạt **−13,7 LUFS**, đỉnh **−1,2 dBTP**.

## Tệp xem thử & bàn giao

- [Xem toàn bộ bản dựng có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=koala) (chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)
- [MP4 xem thử 10 giây mở đầu](../../../out/wilde-typen/koala/draft/koala_portrait.mp4) · [Bản mix âm thanh toàn tập](../../../out/wilde-typen/koala/koala_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/koala/koala.de.srt)
- [Thumbnail dọc 1080×1920 PNG](thumbnail/thumb-a.png) · [Bản JPG < 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Ảnh kiểm cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Lời đọc theo cue](voice-list.md) · [Cắt khoảng nghỉ loop kín](audio-edit.json) · [Nguồn tư liệu, nhạc và SFX](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/koala/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/koala/koala.js --formats=portrait --fps=30 --out=out/wilde-typen/koala --crf=18
```

Đầu ra: `out/wilde-typen/koala/koala_portrait.mp4`. Nếu quá trình render bị ngắt, chạy lại đúng lệnh trên để tiếp tục từ đoạn đang dở.

## Dựng lại bản mix & thumbnail khi chỉnh sửa

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/koala/koala.js --formats=portrait --fps=1 --out=out/wilde-typen/koala --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/koala/thumbnail/thumb-a.html --size=1080x1920
```

Nếu thu lại lời đọc bằng ElevenLabs:

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs koala
node scripts/wilde-typen/koala/tools/build.mjs --align
```
