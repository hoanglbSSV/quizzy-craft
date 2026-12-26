# Grenzgang Doku · EP03 — Nur ein Ast in 50 Metern Höhe (`ep03-ein-ast`, `de-DE`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Đức (`de-DE` — Thị trường DACH)
- **Thời lượng cuối (FINAL):** `27.60 s`
  - **Khoảng lặng vàng #1 (`0.00–1.20 s`):** Cảnh `s01` cây cầu 1 cành gỗ 50m (gió rừng sạch hiss `~ -5.5 dB`, tắt nhạc & voice).
  - **Khoảng lặng vàng #2 (`14.70–16.70 s`, trọn `2.00 s`):** Cảnh `s07` macro tổ ong trên vực (tiếng ong vo ve thật sạch hiss `~ -4.5 dB`, tắt nhạc & voice, ẩn badge cho thoáng khung).
  - **Đuôi hình động & Fade-out cuối (`+0.70 s`):** Kéo dài `+0.70 s` chuyển động thật sau từ cuối `"rübergehen?"` (`@26.90 s`, khóa cứng clip `s13` tại `05:04.2 < 05:04.5`). Phụ đề giữ thêm `+0.30 s` tới `27.20 s` rồi để thoáng `0.40 s` cuối. Cả nhạc nền và âm môi trường fade-out cosine mượt **`0.50 s` cuối (`27.05–27.55 s`)** về hẳn `-\infty` trước frame cuối `0.05 s`.
- **Giọng đọc (`de-DE`, 0% nhiễu Anh):** **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.05`) — `v01.mp3` (`13.92s`), `v02.mp3` (`10.25s`). Đọc chữ Đức (`fünfzig`, `dreißig`) và hiển thị gọn `50`, `30` trên phụ đề.
- **Âm thanh 3 lớp (`soundProfile: "clean-ambient"`, 0% tiếng Việt gốc, 0% SFX giả):**
  - `music_bed.wav`: Dark Drone trầm `-26 dB`, tắt hẳn trong cả 2 khoảng lặng vàng.
  - `raw_audio_bed.wav`: 100% tiếng gió rừng trên cao & đàn ong vo ve thật từ các đoạn không lời nói của clip gốc, đã qua chuỗi EQ (`highpass 85Hz`, `lowpass 3.8kHz`, giảm nhẹ 2.8kHz, `afftdn` de-noise nhẹ), hạ nền dưới voice xuống `-18..-19 dB`.
  - Mix đo chuẩn (`out/grenzgang-doku/ep03-ein-ast/ep03-ein-ast_mix.wav`): `mean -16.6 dB`, `max -1.1 dB`.
- **An toàn hình ảnh:** Khóa chặn tuyệt đối 3 dải lộ mặt (`03:30–03:31.5`, `04:58–05:00.5`, `05:05–05:09.5`), thay `s05` bằng `03:56.8–03:58.8` liền mạch tổ #1, footage sạch không watermark.
- **Badge động theo phân đoạn:** `• 50 METER HÖHE` → `• NUR EIN AST` → `• RÜCKWEG: RISKANT` → *(ẩn ở `s07`)* → `• ECHTER WALDHONIG` → `• RUND 30 € / LITER` (`s11–s12`) → `• ABSTIEG AUF NÄGELN` (`s13`).
- **Phụ đề `.de.srt` bắt buộc:** `out/grenzgang-doku/ep03-ein-ast/ep03-ein-ast.de.srt` (24 cụm; highlight vàng `#FFD600`: `FAST 50 METER`, `LEBENSGEFÄHRLICH`, `30 EURO`).
- **Thumbnail 9:16 (frame thật `03:36.2` & `03:33.2`):** `thumbnail/thumb-a.jpg` (`FAST 50 METER.` / `30 € / LITER!`, khuyên dùng) và `thumbnail/thumb-b.jpg` (`FAST 50 METER!`, góc ngước thân cây 50m).
- **Gói đăng YouTube:** `youtube-metadata.md`.

## Lệnh dựng lại & Render MP4 đầy đủ (`1080×1920`, `60 fps`)

```powershell
# Dựng lại payload/SRT & audio bed nếu chỉnh episode.json (0 credit ElevenLabs)
node scripts/grenzgang-doku/tools/build-short.mjs ep03-ein-ast
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep03-ein-ast
node scripts/grenzgang-doku/tools/build-short.mjs ep03-ein-ast

# Render video MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep03-ein-ast/ep03-ein-ast.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep03-ein-ast
```
