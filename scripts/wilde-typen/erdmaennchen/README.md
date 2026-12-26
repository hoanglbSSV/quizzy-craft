# Wilde Typen · Das Erdmännchen (Short 9:16 · Format B)

- **Lịch đăng dự kiến:** `27/12/2026 · 22:30 VN` (`16:30 CET` Đức mùa đông — ca tối Chủ Nhật)
- **Thời lượng thực tế:** **`26.29s`** (`10` shots · **100% VIDEO 4K THẬT · `0%` ảnh tĩnh** · đuôi động cuối `+0.62s` · fade-out mượt `0.45s`)
- **Trạng thái QA:** **PASS (`0` FAIL · `0` WARN)** — `out/wilde-typen/erdmaennchen/qa-sheet.jpg` đã duyệt đủ 30 khung live UI; `mean_volume: -16.6 dB`, `max_volume: -1.1 dB`.
- **Related Video:** Trỏ về **Long EP02 · Das Nilpferd (`HiX5Cs905sA`)** *(đã Public từ `25/12 · 23:00 VN`)*.

## 1. Lệnh render MP4 đầy đủ (chạy PowerShell từ gốc repo)
```powershell
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/erdmaennchen/erdmaennchen.js --formats=portrait --fps=30 --out=out/wilde-typen/erdmaennchen --crf=18
```
*(Đầu ra: `out/wilde-typen/erdmaennchen/erdmaennchen_portrait.mp4` — luôn nằm gọn trong thư mục riêng của tập.)*

## 2. Lệnh dựng lại khi cần chỉnh sửa hình/nhịp (0 credit ElevenLabs)
```powershell
# 1. Dựng lại 10 clip 4K + Thumbnail 4K + SFX báo động thật (chỉ chạy khi đổi footage/crop)
node scripts/wilde-typen/erdmaennchen/tools/prepare-media.mjs

# 2. Rebuild dữ liệu timeline + phụ đề .de.srt (không gọi lại ElevenLabs!)
node scripts/wilde-typen/erdmaennchen/tools/build.mjs

# 3. Kiểm duyệt tự động & xuất qa-sheet.jpg
node scripts/wilde-typen/tools/qa-check.mjs erdmaennchen

# 4. Chụp lại Thumbnail 9:16 (nếu sửa thumb-a.html)
node tools/thumbnail.mjs scripts/wilde-typen/erdmaennchen/thumbnail/thumb-a.html --size=1080x1920
```

## 3. Danh sách bàn giao đầy đủ
- **Dữ liệu dựng:** `out/wilde-typen/erdmaennchen/erdmaennchen.js`
- **Phụ đề tiếng Đức (bắt buộc upload & Publish trên Studio):** `out/wilde-typen/erdmaennchen/erdmaennchen.de.srt`
- **Audio mix đã kiểm mức âm lượng:** `out/wilde-typen/erdmaennchen/erdmaennchen_mix.wav` (`mean -16.6 dB` / `max -1.1 dB`)
- **Contact Sheet QA (30 khung):** `out/wilde-typen/erdmaennchen/qa-sheet.jpg`
- **Thumbnail 9:16 (`1080×1920`):** `scripts/wilde-typen/erdmaennchen/thumbnail/thumb-a.png`
- **Gói đăng YouTube (Title A/B, Description CC BY-SA 3.0, Pinned Comment, Tags):** `scripts/wilde-typen/erdmaennchen/youtube-metadata.md`
- **Nguồn tư liệu & giấy phép:** `scripts/wilde-typen/erdmaennchen/sources.md`
