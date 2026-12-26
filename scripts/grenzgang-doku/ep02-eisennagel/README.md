# Grenzgang Doku · EP02 — Eisennägel (`ep02-eisennagel`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Đức (`de-DE`)
- **Thời lượng cuối:** `28.67 s`
  - **Khoảng lặng #1 (`0.00–1.20 s`):** Cảnh `s01` vung búa đóng đinh (tắt voice & nhạc).
  - **Khoảng lặng #2 (`15.18–17.68 s`, trọn `2.50 s`):** Cảnh `s07` + `s08` (đứng chênh vênh → ôm thân cây), tắt voice & nhạc.
  - **Kết thúc loop:** Nới `+0.20 s` (`zeroOutroSeconds: 0.35`, kết thúc tại `28.67 s`) để đuôi âm `"tun?"` (`28.48–28.56 s`) đọc tròn chữ trước khi cắt loop về `0:00`.
- **Giọng đọc (giữ nguyên, 0 credit ElevenLabs mới):** **Joerg – Expressive German Narrator** (`v01.mp3`, `v02.mp3`).
- **Âm thanh (`soundProfile: "raw-audio"`):**
  - Đã **xóa bỏ 100% toàn bộ SFX chèn ngoài** (không còn SFX búa lệch nhịp và SFX thở giả).
  - `audio/grenzgang-doku/ep02-eisennagel/music_bed.wav`: Dark Drone trầm nhẹ khi có voice, tắt hẳn (hard mute) trong cả 2 khoảng lặng.
  - **Raw Audio từ video gốc:** `cut-edl.mjs` + `build-audio-bed.mjs` đã cấu hình sẵn chế độ `useRawAudio: true` (trích đúng từng đoạn `raw_s01.wav..raw_s12.wav` khớp hình 100%, giữ nền `~ -14 dB` dưới voice, đẩy rõ tự nhiên ở `00:00–00:01.2` và `00:15.18–00:17.68`).
  - *Lưu ý:* File video nguồn hiện tại (`Chinh Phục Ngọn Cây Khô Cao Nhất Vùng...mp4`) chỉ có luồng video AV1 (0 audio stream). Khi thay bằng bản `.mp4` có tiếng hoặc thả file audio gốc (`.m4a`/`.mp3`/`.wav`) của video `10:06` vào `source/Grenzgang Doku/shorts 2/`, chỉ cần chạy 3 lệnh ở mục dưới (0 credit ElevenLabs) để tự động ghép raw audio thật 100% khớp hình.
  - Mix hiện tại (`out/grenzgang-doku/ep02-eisennagel/ep02-eisennagel_mix.wav`): `mean -17.1 dB`, `max -1.1 dB`.
- **Che Watermark gọn (`removelogo` + hộp bán trong suốt `0.60`):**
  - Đã xóa sạch chữ xanh nghiêng `FB,vàng seo chớ` ngay trên 12 clip cắt bằng mask `wm-mask.png` (`ffmpeg removelogo`), và đặt hộp nhãn kênh gọn hơn `38.6%` (`720×140 px`, `top: 1384px`, nền `rgba(8, 12, 18, 0.60)` + `backdrop-filter: blur(14px)`):
    - `● GRENZGANG DOKU`
    - `DOKUMENTATION · SÜDOSTASIEN · ~30 M`
- **Phụ đề `.de.srt` bắt buộc:** `out/grenzgang-doku/ep02-eisennagel/ep02-eisennagel.de.srt` (28 cụm; đã căn lại nhịp `FÜR SAMMLER OFT` `21.78–22.48s` → `EIN GANZER` `22.50–23.22s` → `MONATSLOHN` `23.24–23.88s`, và giữ `TUN?` đến `28.65s`).
- **Thumbnail 1080×1920:** `thumbnail/thumb-a.jpg` (khuyên dùng) và `thumbnail/thumb-b.jpg` (đã đồng bộ hộp gọn `opacity 0.60`).

## Lệnh ghép Raw Audio (khi có file nguồn kèm tiếng) & Render đầy đủ

```powershell
# (Tùy chọn — 0 credit ElevenLabs) Sau khi thay video có tiếng hoặc thả file .m4a/.mp3 gốc vào "source/Grenzgang Doku/shorts 2/":
node scripts/grenzgang-doku/tools/cut-edl.mjs ep02-eisennagel
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep02-eisennagel
node scripts/grenzgang-doku/tools/build-short.mjs ep02-eisennagel

# Nghe thử mix âm thanh (--audio-only)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep02-eisennagel/ep02-eisennagel.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep02-eisennagel --audio-only

# Render video MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep02-eisennagel/ep02-eisennagel.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep02-eisennagel
```
