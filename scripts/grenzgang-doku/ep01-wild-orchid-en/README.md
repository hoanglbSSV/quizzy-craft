# Grenzgang Doku (EN / US Clone) · EP01 — Wild Orchid (`ep01-wild-orchid-en`)

- **Định dạng:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), tiếng Anh Mỹ (`en-US`)
- **Thời lượng cuối:** `33.76 s` (gồm **2,50 s im voice** ở Cảnh 07 `16.75–19.25s`, ngắt trắng nhạc `0,40 s` tại `16.75–17.15s`, và **Zero Outro** cắt cụt đúng `+0,15 s` sau chữ cuối `"this?"` `@33.61s`)
- **Giọng đọc:** **Adam – Dominant, Firm** (`pNInz6obpgDQGcFmaJgB`, `eleven_turbo_v2_5`, `stability 0.40`, `style 0.22`, `speed 1.07`) — cấu hình tại `scripts/grenzgang-doku/voice-en.json`
- **B-Roll trending tiếng Anh (Pixabay royalty-free, đã cắt dọc 1080×1920, `-an`):**
  - `broll_orchid.mp4` — Pixabay `#215494` (cận cảnh lan rừng quý hiếm, chèn tại `s08b` `21.49–23.13s`)
  - `broll_cash.mp4` — Pixabay `#198751` (tiền mặt USD `$100` tông tối kịch tính, chèn tại `s09b` `23.97–25.73s`)
- **Đồ họa & Emoji tiếng Anh trên hình:**
  - Nhãn an toàn BKT: `Documentary · Do not attempt`
  - Thẻ vị trí che watermark: `● DOKU · SOUTHEAST ASIA`
  - Tactical callout pills (vùng an toàn góc trên trái): `⚠️ 100 FT DROP · NO SAFETY`, `⚡ BRITTLE DEAD WOOD`, `💓 100 FT STRAIGHT DOWN`, `🌿 RARE WILD ORCHID`, `💵 1+ MONTH'S WAGES`, `😱 WOULD YOU DO IT? 👇`
  - Phụ đề `Montserrat ExtraBold`, highlight `#FFD600` đúng 3 cụm: `NO ROPE 😱`, `WILD ORCHID 🌿`, `ONE HAND ✋` (+ emoji inline `💵`, `💀`, `👇`)
- **Mix âm thanh đã kiểm chứng:** `mean -16.9 dB`, `max -1.1 dB` (`out/grenzgang-doku/ep01-wild-orchid-en/ep01-wild-orchid-en_mix.wav`)
- **Phụ đề `.en.srt` bắt buộc:** `out/grenzgang-doku/ep01-wild-orchid-en/ep01-wild-orchid-en.en.srt`
- **Thumbnail 1080×1920:** `thumbnail/thumb-a.png` (`thumb-a.jpg`, khuyên dùng) & `thumbnail/thumb-b.png` (`thumb-b.jpg`)

## Lệnh dựng lại & Render đầy đủ (1080×1920, 60fps)

```powershell
# Biên dịch lại payload + .en.srt & nhạc/SFX nếu sửa episode.json
node scripts/grenzgang-doku/tools/build-short.mjs ep01-wild-orchid-en
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep01-wild-orchid-en

# Render MP4 đầy đủ (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep01-wild-orchid-en/ep01-wild-orchid-en.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep01-wild-orchid-en
```
