# Grenzgang Doku · EP01 — Wilde Orchidee (`ep01-wilde-orchidee`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Đức (`de-DE`)
- **Thời lượng cuối:** `33.51 s` (gồm khoảng lặng **2,50 s** tại Cảnh 07 `15.50–18.00s` + **Zero Outro** cắt cụt đúng `+0,15 s` sau chữ cuối `tun?` tại `33.36s`)
- **Video nguồn:** `source/Grenzgang Doku/Cành Khô có cây hoa lan Nằm Tận Nơi Xa Nhất  Tất Cả Thợ Săn Ong Và Thợ Hái Lan Đều Bỏ Cuộc, Nhưng Chúng Tôi Vẫn Tiếp Tục! #hoalan #lanrung #matong.mp4` (đã cắt 12 đoạn EDL và tắt 100% âm thanh gốc bằng `-an`)
- **Giọng đọc:** **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_turbo_v2_5`, `stability 0.40`, `style 0.20`, `speed 1.05`) — chia 2 đoạn (`v01.mp3`, `v02.mp3`, ~211 credits)
- **Âm thanh:** `music_bed.wav` (Dark Tension Drone + nhịp trống tim/tick-tock + Tense Strings + ngắt trắng nhạc `0.40 s` tại `15.50–15.90s`, 100% tổng hợp sạch Content ID) + `foley_sfx.wav` (Sub Drop `0.00s`, gió trên cao tắt đột ngột ở Cảnh 12, vỏ cây sột soạt, gỗ mục nứt đúng từ `brüchig` `@12.37s`, gió quật mic, nhịp tim đôi + cành rắc ở Cảnh 07, `reveal_hit` Cảnh 08, dao cạo gỗ Cảnh 09). Mix kiểm chứng: `mean -16.7 dB`, `max -1.1 dB`.
- **Che Watermark & Brand Safety:**
  - Góc trên trái xuyên suốt: `Dokumentation · Bitte nicht nachmachen` (mờ 70%)
  - Thẻ tài liệu nền tối đặc đè kín 100% watermark gốc `"vàng seo chớ"`: `● DOKU · SÜDOSTASIEN`
- **Phụ đề:** `Montserrat ExtraBold`, từng cụm 2–3 từ ở cao độ `bottom: 35%`, highlight vàng `#FFD600` đúng 3 cụm: `OHNE SEIL`, `WILDE ORCHIDEE`, `NUR EINE HAND`.
- **Phụ đề `.srt` bắt buộc:** `out/grenzgang-doku/ep01-wilde-orchidee/ep01-wilde-orchidee.de.srt`
- **Thumbnail 1080×1920:** `thumbnail/thumb-a.png` (`thumb-a.jpg`, khuyên dùng) và `thumbnail/thumb-b.png` (`thumb-b.jpg`)

## Lệnh dựng lại & Render đầy đủ

```powershell
# 1. Cắt lại 12 đoạn EDL (-an, H.264) nếu đổi mốc trong episode.json
node scripts/grenzgang-doku/tools/cut-edl.mjs ep01-wilde-orchidee --force

# 2. Tạo lại VO ElevenLabs (nếu sửa voice-list.md)
node --env-file=.env scripts/grenzgang-doku/tools/generate-voice.mjs ep01-wilde-orchidee

# 3. Căn mốc Whisper + xuất payload .js và phụ đề .de.srt + dựng lại nhạc nền & SFX
node scripts/grenzgang-doku/tools/build-short.mjs ep01-wilde-orchidee --align
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep01-wilde-orchidee

# 4. Nghe thử mix âm thanh (--audio-only)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep01-wilde-orchidee/ep01-wilde-orchidee.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep01-wilde-orchidee --audio-only

# 5. Render video MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep01-wilde-orchidee/ep01-wilde-orchidee.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep01-wilde-orchidee
```
