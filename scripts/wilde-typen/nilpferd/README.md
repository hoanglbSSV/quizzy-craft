# Wilde Typen · Das Nilpferd (5 Fakten · Seamless Loop)

Short tiếng Đức dài **30,00 giây**, khổ dọc **1080 × 1920**, cấu trúc **Seamless Loop** (Zero Outro — cắt cụt đuôi đúng **0,12 giây** sau từ cuối `Afrikas.`, không fade-out nhạc/hình để lặp thẳng về `0:00`). Toàn bộ 11 cảnh (**100 % tư liệu chụp/quay thật**) được dựng theo **bố cục khung điện ảnh đặt giữa (`1044 × 588–716 px`) trên nền mờ động đồng bộ** để giữ trọn 100 % hành động đắt giá theo chiều ngang mà không bị xén mất đầu/đuôi; chữ nhấn đặt trên vùng mờ trên và phụ đề tô vàng `#FFD600` đặt dưới vùng mờ dưới (**0 % che content**).

- **Giọng đọc:** **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `de-DE`, `speed: 1.06`, `stability: 0.38`, `style: 0.22`), cắt sạch khoảng nghỉ thừa và tăng nhịp WSOLA `1.10x` giữ nguyên cao độ.
- **Nhạc nền & SFX:**
  - `0:00.00`: Đập thẳng tiếng hà mã thật (`hook-hippo.wav`) trước khi VO và nhạc nền cất lên ở `0:00.44`.
  - Nhạc nền Pixabay *Sneaky Mischief* (`backgroundmusicmaster`, ID `382647`, không Content ID), nhịp đẩy lên `122 BPM`, bỏ `0,19 s` lặng đầu, đặt **2 `[COMEDY_DROP]` cắt trắng nhạc `0,36–0,38 s`** ngay trước câu twist `#3` (`@joggen`) và câu chốt cuối `#5` (`@ist`) kèm punch-in 115 %.
  - SFX bám hành động 48 kHz: `whoosh.wav` (`@Renn`), `propeller-spin.wav` (`@Kot-Propeller`), `bloop.wav` (`@kauen`), `underwater-stomp.wav` 3 bước *bụp–bụp–bụp* dưới nước (`@joggen`), `watermelon-crunch.wav` giòn tan + flash + rung khung hình đúng cú ngoạm dưa hấu (`@21,43 s`).
  - Bản mix đạt **−13,7 LUFS**, LRA **1,9 LU**, True Peak **−1,1 dBFS**.
- **Ghi chú biên tập câu `c01`:** Đoạn viral *„MC truyền hình Nhật Bản bị hà mã vẩy phân“* trên TikTok/X là video AI parody, không phải tư liệu thật. Để bảo đảm nguyên tắc 100 % cảnh thật và khớp hình–lời, câu 2 của `c01` được biên tập gọn thành *„Sonst spürst du hautnah den berüchtigten Kot-Propeller.“* khớp trực tiếp cảnh thật hà mã vẩy đuôi phun phân tại sở thú.

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=nilpferd) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/nilpferd/draft/nilpferd_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/nilpferd/nilpferd_mix.wav) *(−13,7 LUFS, LRA 1,9 LU, True Peak −1,1 dBFS)*
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/nilpferd/nilpferd.de.srt) *(18 dòng khớp timeline cuối)*
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`). Khuyên dùng `--fps=30` (hoặc đổi `--fps=60` nếu muốn siêu mượt):

```powershell
node scripts/wilde-typen/nilpferd/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/nilpferd/nilpferd.js --formats=portrait --fps=30 --out=out/wilde-typen/nilpferd --crf=18
```

Đầu ra: `out/wilde-typen/nilpferd/nilpferd_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.

## Dựng lại VO, bản mix & thumbnail khi chỉnh sửa

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs nilpferd
node scripts/wilde-typen/nilpferd/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/nilpferd/nilpferd.js --formats=portrait --fps=1 --out=out/wilde-typen/nilpferd --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/nilpferd/thumbnail/thumb-a.html --size=1080x1920
```
