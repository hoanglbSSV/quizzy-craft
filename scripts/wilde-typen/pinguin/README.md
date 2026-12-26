# Wilde Typen · Der Pinguin (Format C · 13.09s)

- **Format:** Format C (*Build-up → Cắt trắng nhạc `0.40s` → Bẻ lái hài khô*), `13.09s`, `6 shots` (**100% VIDEO THẬT · 0% ảnh tĩnh**), đuôi động `+0.65s`, fade-out nhạc `0.45s` trước `0.05s`.
- **Voice:** Joerg – Expressive German Narrator (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `speed 1.06`, `stability 0.38`, `style 0.22`).
- **QA-Check:** `node scripts/wilde-typen/tools/qa-check.mjs pinguin` → **PASS (exit code 0 · 0 FAIL · 0 WARN)**.

## Sản phẩm bàn giao
- **Dữ liệu dựng:** `out/wilde-typen/pinguin/pinguin.js`
- **Phụ đề `.de.srt`:** `out/wilde-typen/pinguin/pinguin.de.srt`
- **Bảng duyệt hình toàn tập (`QA-Sheet`):** `out/wilde-typen/pinguin/qa-sheet.jpg`
- **Bản mix nghe thử:** `out/wilde-typen/pinguin/pinguin_mix.wav`
- **Thumbnail 9:16:** `scripts/wilde-typen/pinguin/thumbnail/thumb-a.png` (preview cỡ nhỏ: `thumb-a_preview.png`)
- **Gói đăng YouTube:** `scripts/wilde-typen/pinguin/youtube-metadata.md`
- **Nguồn & bản quyền:** `scripts/wilde-typen/pinguin/sources.md`

## Lệnh dựng lại & xuất MP4 (Chủ kênh tự chạy)
```powershell
# 1. (Nếu cần dựng lại timeline & .de.srt từ audio/clip hiện có — 0 credit ElevenLabs)
node scripts/wilde-typen/pinguin/tools/build.mjs

# 2. Kiểm tra QA tự động
node scripts/wilde-typen/tools/qa-check.mjs pinguin

# 3. Xuất MP4 đầy đủ 1080×1920 30fps (Portrait · CRF 18 · đúng thư mục tập)
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/pinguin/pinguin.js --formats=portrait --fps=30 --out=out/wilde-typen/pinguin --crf=18
```
Đầu ra: `out/wilde-typen/pinguin/pinguin_portrait.mp4`.

Xem thử trực tiếp trên trình duyệt:
```powershell
node tools/serve.mjs
# Mở: http://localhost:8765/scripts/wilde-typen/review.html?episode=pinguin
```
