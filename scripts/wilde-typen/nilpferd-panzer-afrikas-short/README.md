# Wilde Typen · Escobars Nilpferde in Kolumbien (`nilpferd-panzer-afrikas-short`)

Short mồi 9:16 (**1080 × 1920**, `30 fps`) kéo traffic trực tiếp qua nút **`Related Video`** sang tập Long EP02 `Warum selbst Löwen und Krokodile vor dem Nilpferd fliehen` (`12:13`).

- **Cấu trúc chuẩn SSOT Wilde Typen:**
  - **100 % ảnh/video thật, 0 % AI · Cinema Frame `1044×588` supersampled sắc nét trên nền mờ động `1080×1920`** (giữ trọn 100 % chủ thể hà mã, không cắt cụt đầu/đuôi, khung `0:00` sáng rõ nhận ra loài trong `0,5 s`).
  - **Bản đồ SVG hoạt ảnh `USA → Kolumbien`** đồng bộ 100 % sự kiện `v027` tập Long EP02.
  - **0 % lặp chữ giữa 3 lớp (Badge · Chữ lớn · Phụ đề):** Badge cố định 1 vị trí phía trên (`top: 158px`: `SÜDAMERIKA`, `1980ER`, `3 TONNEN`, `160+ TIERE`, `GANZE DOKU ↓`); chữ nhấn lớn phía trên khung phim (`LUXUS-HAUSTIER?!`, `BLEIBEN HIER!`, `ALL-INCLUSIVE!`, `NEUER BOSS!`); phụ đề hiển thị chữ số gọn chuẩn Duden (`160`, `80ern`, `1993`).
  - **Luật chống cụt cụt đoạn kết:** Chừa **`+0,60 s` đuôi hình động thật** sau âm cuối VO (**0 % freeze-frame**) kèm **fade-out nhạc nền mượt `0,45 s` cuối** về hẳn im lặng trước `0,05 s`.
- **Âm thanh:**
  - Giọng **Joerg – Expressive German Narrator** (`eleven_multilingual_v2`, `speed 1.06`, `stability 0.38`, `style 0.22`, WSOLA `1.06x`).
  - `0:00.00`: Đập thẳng tiếng hà mã rống thật (`hook-hippo.wav`) trước khi VO & nhạc nền cất lên ở `0:00.44`.
  - Nhạc nền Pixabay *Sneaky Mischief* (`#382647`, sạch Content ID, `~120 BPM`) có **`[COMEDY_DROP]` dìm `-12 dB` trong `0,35 s`** trước câu chốt `c06` và SFX bám hành động (`whoosh`, `thud`, `pop`, `deep_boom`).

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=nilpferd-panzer-afrikas-short) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/nilpferd-panzer-afrikas-short/draft/nilpferd-panzer-afrikas-short_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/nilpferd-panzer-afrikas-short/nilpferd-panzer-afrikas-short_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/nilpferd-panzer-afrikas-short/nilpferd-panzer-afrikas-short.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản đã tinh chỉnh](script-original.md) · [Lời đọc TTS](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn & giấy phép](sources.md)

## Lệnh xuất MP4 FINAL đầy đủ (1080 × 1920, 30 fps)

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/nilpferd-panzer-afrikas-short/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/nilpferd-panzer-afrikas-short/nilpferd-panzer-afrikas-short.js --formats=portrait --fps=30 --out=out/wilde-typen/nilpferd-panzer-afrikas-short --crf=18
```

*(Đổi `--fps=60` nếu muốn xuất 60 fps. Nếu bị ngắt giữa chừng, chạy lại đúng lệnh render trên để tiếp tục từ đoạn dở.)*
