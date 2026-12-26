# Grenzgang Doku · EP04 — Hoodie & Drahtnetz in 50 Metern (`ep04-drahtnetz`, `de-DE`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Đức (`de-DE` — Thị trường DACH)
- **Thời lượng cuối (FINAL):** `27.98 s`
  - **Khoảng lặng vàng #1 (`0.00–1.20 s`):** Cảnh `s01` đội mũ lưới giữa biển khói trắng (tiếng khói/gió/ong sạch hiss `~ -5.5 dB`, tắt nhạc & voice).
  - **Khoảng lặng vàng #2 (`12.36–14.36 s`, trọn `2.00 s`):** Cảnh `s06` đàn ong khổng lồ phủ kín tổ & bay rào rạt (tiếng ong sạch hiss `~ -4.5 dB`, tắt nhạc & voice, ẩn badge).
  - **Đuôi hình động & Fade-out cuối (`+0.70 s`):** Kéo dài `+0.70 s` chuyển động thật sau từ cuối `"tun?"` (`@27.28 s`, khóa cứng clip `s11` tại `05:04.2 < 05:04.5`). Phụ đề giữ thêm `+0.30 s` tới `27.58 s` rồi để thoáng `0.40 s` cuối. Cả nhạc nền và âm môi trường fade-out cosine mượt **`0.50 s` cuối (`27.43–27.93 s`)** về hẳn `-\infty` trước frame cuối `0.05 s`.
- **Giọng đọc (`de-DE`, 0% nhiễu Anh):** **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.05`) — `v01.mp3` (`11.64s`), `v02.mp3` (`13.46s`).
- **Âm thanh 3 lớp (`soundProfile: "clean-ambient"`, 0% tiếng Việt gốc, 0% SFX giả):**
  - `music_bed.wav`: Dark Drone trầm `-26 dB`, tắt hẳn trong cả 2 khoảng lặng vàng.
  - `raw_audio_bed.wav`: 100% tiếng gió khói & đàn ong vo ve thật từ các đoạn không lời nói của clip gốc, đã lọc EQ (`highpass 85Hz`, `lowpass 3.8kHz`, giảm nhẹ 2.8kHz, `afftdn` de-noise nhẹ), hạ nền dưới voice xuống `-18..-19 dB`.
  - Mix đo chuẩn (`out/grenzgang-doku/ep04-drahtnetz/ep04-drahtnetz_mix.wav`): `mean -16.6 dB`, `max -1.1 dB`.
- **An toàn hình ảnh:** Khóa chặn tuyệt đối 3 dải lộ mặt (`03:30–03:31.5`, `04:58–05:00.5`, `05:05–05:09.5`), footage sạch không watermark.
- **Badge động theo phân đoạn:** `• MITTEN IM RAUCH` → `• NUR EIN DRAHTNETZ` → `• 50 M ABGRUND` → *(ẩn ở `s06`)* → `• NULL SPIELRAUM` → `• KLEINER ALS ERHOFFT` (`s09`) → `• RUND 30 € / LITER` (`s10`) → `• ABSTIEG AUF NÄGELN` (`s11`).
- **Phụ đề `.de.srt` bắt buộc:** `out/grenzgang-doku/ep04-drahtnetz/ep04-drahtnetz.de.srt` (25 cụm; highlight vàng `#FFD600`: `EIN DRAHTNETZ`, `NULL SPIELRAUM`, `30 EURO`).
- **Thumbnail 9:16 (frame thật `03:12.0` & `03:43.2`):** `thumbnail/thumb-a.jpg` (`50 METER.` / `NUR DRAHTNETZ!`, khuyên dùng — 2 tổ ong khổng lồ) và `thumbnail/thumb-b.jpg` (`NULL SPIELRAUM!`, tổ ong #2 trên trời xanh).
- **Gói đăng YouTube:** `youtube-metadata.md` (đăng cách EP03 tối thiểu 1 ngày).

## Lệnh dựng lại & Render MP4 đầy đủ (`1080×1920`, `60 fps`)

```powershell
# Dựng lại payload/SRT & audio bed nếu chỉnh episode.json (0 credit ElevenLabs)
node scripts/grenzgang-doku/tools/build-short.mjs ep04-drahtnetz
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep04-drahtnetz
node scripts/grenzgang-doku/tools/build-short.mjs ep04-drahtnetz

# Render video MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep04-drahtnetz/ep04-drahtnetz.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep04-drahtnetz
```
