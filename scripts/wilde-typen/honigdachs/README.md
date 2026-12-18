# Wilde Typen · Short 01 · Der Honigdachs

Kênh **Wilde Typen**: Short dữ kiện động vật bằng tiếng Đức, giọng kể hài và châm biếm. Kênh này tách riêng khỏi WeltKompass.

Short dọc 1080×1920, 30fps, dài 101,4 giây (41 cảnh, 60 cụm phụ đề, 32 SFX). Dựng bằng engine `documentary/` ở chế độ dọc. Đồ hoạ riêng của kênh nằm ở [../graphics/wt-kit.js](../graphics/wt-kit.js) (`DOC_GFX.wt`). Script dựng riêng là [tools/build.mjs](tools/build.mjs), vì `doc.mjs compile` chưa hỗ trợ khổ dọc.

## Trạng thái (2026-12-14)

| Bước | Trạng thái |
|---|---|
| Lời Đức + nguồn | ✅ Người dùng đã duyệt. [script.md](script.md), [sources.md](sources.md), bản gốc [script-original.md](script-original.md) |
| VO | ✅ `audio/wilde-typen/honigdachs/c01…c07.mp3` (96,9 giây). Giọng **Alexander – Deep TV Narrator** (ElevenLabs `eleven_v4`, speed 1.1), cấu hình ở [../voice.json](../voice.json). Mẫu 6 giọng để so sánh: `out/wilde-typen/honigdachs/voice-samples/` |
| Nhạc | ✅ `backgroundmusicmaster-sneaky-mischief-382647.mp3` (Pixabay Music), khoảng 117,5 BPM, điểm cắt bắt theo phách |
| Hình | ✅ Pixabay 45 % · Facebook 41 % · Commons 14 % thời lượng |
| Chụp thử 41 cảnh, mix, nháp 20 giây | ✅ Mix −13,9 LUFS, đỉnh −1,1 dB |
| Render đầy đủ | ⏳ người dùng tự chạy (lệnh bên dưới) |

## Lệnh

```bash
# (chỉ khi cần) tạo lại VO một vài cue
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs honigdachs c03 --force
# (chỉ khi cần) cắt lại các đoạn Facebook / tải lại 2 clip AI
node scripts/wilde-typen/honigdachs/tools/prep-media.mjs
# dựng dữ liệu (căn từ, cảnh, phụ đề, SFX) → out/wilde-typen/honigdachs/honigdachs.js; in ra lệnh chụp thử
node scripts/wilde-typen/honigdachs/tools/build.mjs
# render
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/honigdachs/honigdachs.js --formats=portrait --fps=30 --out=out/wilde-typen/honigdachs --crf=18
```

Căn từ dùng whisper large-v3 (`words-raw.json`). Riêng c07 lấy từ `out/wilde-typen/honigdachs/words-c07.json`, căn với `DOC_ALIGN_PROMPT=0` vì khi có prompt, whisper làm rơi mất cụm "Kurz gesagt".

## Footage và lưu ý trước khi đăng

- **2 clip AI trên Pixabay** (342942, 342945) có chip **"KI-generiert"** trong khung. Khi upload, bật **"Altered or synthetic content"** trong YouTube Studio.
- **Facebook.mp4** là bản re-up phim tài liệu (khung cuối ghi "Source: Video Of HBO"), bản sao để ở `source/wilde-typen/honigdachs/facebook/` (không vào git).
  - Đã dùng 17 đoạn ngắn (1,4–4,5 giây), cắt vùng sạch để tránh phụ đề, banner và watermark, rồi đặt thành ô vuông trên nền mờ. Các cảnh báo/lửng trên cây có chip "Archivaufnahme".
  - Danh sách đoạn và thông số crop ở [tools/prep-media.mjs](tools/prep-media.mjs).
  - **Trước khi công khai:** upload ở chế độ *Riêng tư*, chờ YouTube Checks (bản quyền) xong. Content ID báo trùng thì thay các đoạn bị bắt. Lưu ý Checks không loại được rủi ro chủ phim khiếu nại thủ công sau này.
- Cue c06 (lửng theo báo lên cây): chỉ có nguồn là cảnh phim tài liệu, xem ⚠ trong [sources.md](sources.md).

## Credit cho mô tả YouTube

```
Musik: "Sneaky Mischief" – backgroundmusicmaster (Pixabay)
Videos: Pixabay – FestiMania, Espace-Aventures, md579, joo999k, lnan75678, BlenderTimer, seyhmuskino,
  RaimundoMaciel, TRAPHITHO, Eaktas06, InOldNews; KI-generiert: u_o5vqne0uk0 (2 Clips)
Fotos (Wikimedia Commons):
  Bernard DUPONT from FRANCE – CC BY-SA 2.0 (5 Fotos)
  Sumeet Moghe – "Honey Badger" – CC BY-SA 4.0
  Warren Garst – "Honey badger lying on hole" – CC BY-SA 4.0
  Dackel-Foto: mystic_oneness0 (Pixabay)
Archivaufnahmen: Ausschnitte aus einer Naturdokumentation (Leopard & Honigdachs)
Stimme: KI-Stimme (ElevenLabs)
```

Link từng file: Commons ở `source/documentary/honigdachs/commons-index.json` (trường `page`), Pixabay ở `images/documentary/honigdachs/broll/sources.txt`.

## Thumbnail Shorts

Theo [../thumbnail-formula.md](../thumbnail-formula.md). Tập này không gắn logo theo yêu cầu.

- **A** [thumbnail/thumb-a.png](thumbnail/thumb-a.png): ENDGEGNER / DER NATUR!, ảnh p-boss (Bernard Dupont, CC BY-SA 2.0)
- **B** [thumbnail/thumb-b.png](thumbnail/thumb-b.png): NICHTS / HÄLT IHN AUF!, ảnh p-front-low (Sumeet Moghe, CC BY-SA 4.0)
- Huy hiệu rắn lấy từ Pixabay video 173139.
- Chụp lại: `node tools/thumbnail.mjs scripts/wilde-typen/honigdachs/thumbnail/thumb-a.html scripts/wilde-typen/honigdachs/thumbnail/thumb-b.html --size=1080x1920`
