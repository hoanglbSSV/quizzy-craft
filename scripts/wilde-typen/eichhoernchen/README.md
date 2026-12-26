# Wilde Typen · Das Eichhörnchen (Format A · 26.15s)

- **Format:** Format A (*1 hành vi thông minh hài khô*), `26.15s`, `11 shots` (**100% VIDEO THẬT · 0% ảnh tĩnh**), Cinema Frame `1080×608` sạch 100% viền đen, đuôi động `+0.62s`, `[COMEDY_DROP]` dìm `-12 dB` 0.35s trước `Nur vergisst es...`, fade-out nhạc `0.45s` cuối trước `0.05s`.
- **Voice:** Joerg – Expressive German Narrator (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `speed 1.06`, `stability 0.38`, `style 0.22`).
- **QA-Check:** `node scripts/wilde-typen/tools/qa-check.mjs eichhoernchen` → **PASS (exit code 0 · 0 FAIL · 0 WARN)**.

## Sản phẩm bàn giao
- **Dữ liệu dựng:** `out/wilde-typen/eichhoernchen/eichhoernchen.js`
- **Phụ đề `.de.srt`:** `out/wilde-typen/eichhoernchen/eichhoernchen.de.srt`
- **Bảng duyệt hình toàn tập (`QA-Sheet`):** `out/wilde-typen/eichhoernchen/qa-sheet.jpg`
- **Bản mix nghe thử:** `out/wilde-typen/eichhoernchen/eichhoernchen_mix.wav`
- **Thumbnail 9:16:** `scripts/wilde-typen/eichhoernchen/thumbnail/thumb-a.png` (preview cỡ nhỏ: `thumb-a_preview.png`)
- **Gói đăng YouTube:** `scripts/wilde-typen/eichhoernchen/youtube-metadata.md`
- **Nguồn & bản quyền:** `scripts/wilde-typen/eichhoernchen/sources.md`

## Lệnh dựng lại & xuất MP4 FINAL đầy đủ (Chủ kênh tự chạy)
```powershell
# 1. (Nếu cần dựng lại timeline & .de.srt từ audio/clip hiện có — 0 credit ElevenLabs)
node scripts/wilde-typen/eichhoernchen/tools/build.mjs

# 2. Kiểm tra QA tự động
node scripts/wilde-typen/tools/qa-check.mjs eichhoernchen

# 3. Xuất MP4 đầy đủ 1080×1920 30fps (Portrait · CRF 18 · đúng thư mục tập)
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/eichhoernchen/eichhoernchen.js --formats=portrait --fps=30 --out=out/wilde-typen/eichhoernchen --crf=18
```
Đầu ra: `out/wilde-typen/eichhoernchen/eichhoernchen_portrait.mp4`.

Xem thử trực tiếp trên trình duyệt:
```powershell
node tools/serve.mjs
# Mở: http://localhost:8765/scripts/wilde-typen/review.html?episode=eichhoernchen
```
