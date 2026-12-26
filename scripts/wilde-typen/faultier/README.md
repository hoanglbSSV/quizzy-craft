# Wilde Typen · Das Faultier (Format B · 23.56s)

- **Format:** Format B (*5 sự thật hài khô*), `23.56s`, `10 shots` (**9 VIDEO THẬT + 1 ảnh thật CC BY lười bơi `_still.mp4` ở giữa video = `10%`**, 0% ở `0:00–0:06` & `5s` cuối), Cinema Frame `1080×608` sạch 100% viền đen (+ Full `9:16` quay dọc gốc cho Hook), đuôi động `+0.62s`, `[COMEDY_DROP]` dìm `-12 dB` 0.35s trước `Trotzdem`, fade-out nhạc `0.45s` cuối trước `0.05s`.
- **Voice:** Joerg – Expressive German Narrator (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `speed 1.06`, `stability 0.38`, `style 0.22`).
- **QA-Check:** `node scripts/wilde-typen/tools/qa-check.mjs faultier` → **PASS (exit code 0 · 0 FAIL · 0 WARN)**.

## Sản phẩm bàn giao
- **Dữ liệu dựng:** `out/wilde-typen/faultier/faultier.js`
- **Phụ đề `.de.srt`:** `out/wilde-typen/faultier/faultier.de.srt`
- **Bảng duyệt hình toàn tập (`QA-Sheet`):** `out/wilde-typen/faultier/qa-sheet.jpg`
- **Bản mix nghe thử:** `out/wilde-typen/faultier/faultier_mix.wav`
- **Thumbnail 9:16:** `scripts/wilde-typen/faultier/thumbnail/thumb-a.png` (preview cỡ nhỏ: `thumb-a_preview.png`)
- **Gói đăng YouTube:** `scripts/wilde-typen/faultier/youtube-metadata.md`
- **Nguồn & bản quyền:** `scripts/wilde-typen/faultier/sources.md`

## Lệnh dựng lại & xuất MP4 FINAL đầy đủ (Chủ kênh tự chạy)
```powershell
# 1. (Nếu cần dựng lại timeline & .de.srt từ audio/clip hiện có — 0 credit ElevenLabs)
node scripts/wilde-typen/faultier/tools/build.mjs

# 2. Kiểm tra QA tự động
node scripts/wilde-typen/tools/qa-check.mjs faultier

# 3. Xuất MP4 đầy đủ 1080×1920 30fps (Portrait · CRF 18 · đúng thư mục tập)
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/faultier/faultier.js --formats=portrait --fps=30 --out=out/wilde-typen/faultier --crf=18
```
Đầu ra: `out/wilde-typen/faultier/faultier_portrait.mp4`.

Xem thử trực tiếp trên trình duyệt:
```powershell
node tools/serve.mjs
# Mở: http://localhost:8765/scripts/wilde-typen/review.html?episode=faultier
```
