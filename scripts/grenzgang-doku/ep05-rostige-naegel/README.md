# Grenzgang Doku · EP05 — Rostige Nägel im Stamm (`ep05-rostige-naegel`, `de-DE`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Đức (`de-DE` — Thị trường DACH)
- **Thời lượng cuối:** `34.74 s`
  - **Mở đầu (`0.00–0.72 s`):** Hook `s01` (`10:10.0`) cú khựng người trên đinh rỉ + tiếng kêu *"Úi!"* thật (tắt nhạc).
  - **Khoảng lặng vàng #2 (`22.08–23.93 s`, `1.85 s`):** Cảnh `s08b` (`04:26.9`) vung dao rựa bổ cành khô *THWACK! THWACK! THWACK!* sạch 100% thoại VN, tắt hẳn voice & nhạc, ẩn badge.
  - **True Seamless Loop (`s12 → s01`):** Cảnh cuối `s12` (`32.91–34.74 s`) cắt đúng `10:08.12 → 10:09.95` nối khít khung hình sang `10:10.00` ở `s01`; cắt trắng BGM `0.65 s` cuối để câu `"Und mitten im Abstieg …"` nối thẳng sang `"Dieser Nagel gibt gerade nach."`.
- **Giọng đọc (`de-DE`):** **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.05`) — `v01.mp3` (`22.66s`), `v02.mp3` (`10.58s`).
- **Âm thanh 3 lớp (`soundProfile: "curated-raw"`, 0% thoại tiếng Việt, 0% SFX giả):**
  - `music_bed.wav`: Dark Tension Drone nhẹ, tắt hẳn ở `0–0.72s`, khoảng lặng `22.08–23.93s` và `0.65s` cuối nối loop.
  - `raw_audio_bed.wav`: Lớp gió rừng thật làm nền (`-26 dB`), phủ các đoạn raw sạch có EQ lọc hiss (`HP 85 Hz` / `LP 4.6 kHz`) gồm *"Úi!"* (`s01`), gió thở (`s04`), gió lá (`s06b`), 3 nhát dao *THWACK!* (`s08b`), cạo vỏ (`s09`), thở gấp (`s10`), dây cạ (`s11`), giày cạ vỏ cây (`s12`).
- **Xử lý Watermark sạch (`removelogo`):** Đã tạo mask chính xác từng nét chữ `wm-mask.png` xóa sạch chữ nghiêng `"vàng seo chớ"` trên toàn bộ 14 clip mà không cần hộp đen che vực sâu (`watermarkCover.enabled: false`).
- **Phụ đề `.de.srt` bắt buộc:** `out/grenzgang-doku/ep05-rostige-naegel/ep05-rostige-naegel.de.srt` (30 cụm; hiển thị `130 EURO` cho TTS `hundertdreißig Euro`; 3 cụm highlight vàng `#FFD600`: `VERROSTETE NÄGEL`, `130 EURO`, `DOCH DER RÜCKWEG`).
- **Thumbnail 9:16 (100% frame thật sạch watermark):** `thumbnail/thumb-b.jpg` (`OHNE SEIL.` / `EIN NAGEL LOCKER!`, khuyên dùng — đã căn Safe Zone `top: 188px`) và `thumbnail/thumb-a.jpg` (`KEIN SEIL.` / `ROSTIGE NÄGEL!`).
- **Gói đăng YouTube:** `youtube-metadata.md`.

## Lệnh dựng lại (0-credit) & Render MP4 đầy đủ (`1080×1920`, `60 fps`)

```powershell
# Dựng lại payload/SRT & audio bed nếu tinh chỉnh episode.json (0 credit ElevenLabs)
node scripts/grenzgang-doku/tools/build-short.mjs ep05-rostige-naegel
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep05-rostige-naegel
node scripts/grenzgang-doku/tools/build-short.mjs ep05-rostige-naegel

# Render video MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep05-rostige-naegel/ep05-rostige-naegel.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep05-rostige-naegel
```
