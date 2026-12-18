# Wilde Typen · Der Quokka

Short tiếng Đức dài **38,73 giây**, khổ dọc **1080×1920**, 30 fps, dựng từ 100 % tư liệu chụp/quay thật (14 ảnh độ phân giải cao + 3 video 4K/2K từ Pixabay & Wikimedia Commons), khớp visual mở đầu – kết thúc (`smile_leaf`) tạo cảm giác vòng lặp mượt.

- **Gói đăng YouTube:** xem đầy đủ trong [youtube-metadata.md](youtube-metadata.md)
  - **Tiêu đề:** `Der Quokka – Süßestes Tier, dunkelster Trick`
  - **Lịch đăng gợi ý:** 17/12/2026 — **23:30 giờ VN** (17:30 CET)
- **Pipeline audio mới & nhịp dựng:**
  - **Giọng đọc:** Giọng dự phòng **George – Warm, Captivating Storyteller** (`JBFqnCBsd6RMkjVDRZzb`, premade fallback trong [voice.json](../voice.json), `eleven_multilingual_v2`, `de-DE`, **`speed: 1.06`, `stability: 0.38`, `style: 0.22`**) cho độ sắc và giàu nhấn nhá hơn.
  - **Hook âm thanh thật ngay `0:00`:** Đập thẳng `audio/wilde-typen/quokka/hook-munch.wav` (tiếng nhai lá giòn rụm thật, CC0) ở `0:00.00` trước khi giọng đọc và nhạc cất lên tại `0:00.44` để chặn phản xạ vuốt.
  - **Nhạc nền Pixabay 2 phần & 2 cú cắt trắng `0,4 s`:** *Bubblegum Cute BGM* (`0:00.44–2,74 s`) cắt gắt tại `record_scratch` (`@Baby`) → chuyển sang *Sneaky Mischief* 110 BPM (*curious sneaky beat*, không Content ID), **cắt trắng nhạc nền `0,4 s`** + punch-in 115 % ngay trước **câu twist** (`@17,98 s` *„Statt zu kämpfen…“*) và **câu đùa chốt cuối** (`@33,85 s` *„Immerhin lächelt er dabei noch freundlich.“*).
  - **Bản mix:** 18 cảnh (~2,15 s/cảnh), không phụ đề cứng để giữ thoáng khung hình, 6 SFX/âm thật 48 kHz + 2 `[COMEDY_DROP]`, đạt **−13,6 LUFS**, đỉnh **−1,1 dBTP**.

## Tệp xem thử & bàn giao

- [Xem toàn bộ bản dựng có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=quokka) (chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)
- [MP4 xem thử 10 giây mở đầu](../../../out/wilde-typen/quokka/draft/quokka_portrait.mp4) · [Bản mix âm thanh toàn tập](../../../out/wilde-typen/quokka/quokka_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/quokka/quokka.de.srt) (22 dòng khớp timeline cuối)
- [Thumbnail dọc 1080×1920 PNG](thumbnail/thumb-a.png) · [Bản JPG < 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Ảnh kiểm cỡ ngón tay cái](thumbnail/thumb-a_preview.png) (không gắn nhãn tên kênh, tiêu đề đẩy cao thoáng mặt Quokka)
- [Kịch bản gốc](script-original.md) · [Lời đọc theo cue](voice-list.md) · [Cắt khoảng nghỉ VO](audio-edit.json) · [Nguồn dữ kiện, tư liệu, nhạc và SFX](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/quokka/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/quokka/quokka.js --formats=portrait --fps=30 --out=out/wilde-typen/quokka --crf=18
```

Đầu ra: `out/wilde-typen/quokka/quokka_portrait.mp4`. Nếu quá trình render bị ngắt, chạy lại đúng lệnh trên để tiếp tục từ đoạn đang dở.

## Dựng lại bản mix, VO & thumbnail khi chỉnh sửa

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs quokka
node scripts/wilde-typen/quokka/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/quokka/quokka.js --formats=portrait --fps=1 --out=out/wilde-typen/quokka --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/quokka/thumbnail/thumb-a.html --size=1080x1920
```
