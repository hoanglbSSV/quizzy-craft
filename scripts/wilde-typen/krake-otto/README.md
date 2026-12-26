# Wilde Typen · Krake Otto (Stromausfall in Coburg · Zero Outro Loop)

Short tiếng Đức dài **26,79 giây**, dọc **1080 × 1920**, cấu trúc **Zero Outro Loop** (chừa đúng **0,20 giây** tròn chữ cuối `Hausregeln.`, không fade-out nhạc/hình để nối mượt về `0:00`). Kể câu chuyện có thật xảy ra tại thủy cung **Sea Star Aquarium** ở **Coburg (Đức)**, dựng từ **100 % footage thật** (Wikimedia Commons CC0/CC-BY/CC-BY-SA & Pixabay, 0 % hình ảnh AI), áp dụng chuẩn **bảo toàn độ nét & đối tượng**: 8 cảnh bạch tuộc (tư liệu hiếm Commons, clip dưới 1080p/vuông và clip trải ngang) giữ **khung ngang Cinema Frame** đặt giữa trên nền mờ động `1080 × 1920` (không zoom vỡ nét, không xén mất xúc tu/đầu), còn 6 cảnh 4K/1080p sắc nét (`aq_lit`, `aq_dark`, `uw_light`, `water_jet`, `bulb_hang`, `bulb_dark`) dựng Full `9:16`. Nhạc nền Pixabay *Sneaky Mischief* (pizzicato tinh nghịch, không Content ID, cắt trắng đúng `0,50 s` ngay sau `Licht aus.`), 4 SFX CC0 48 kHz khớp hành động và phụ đề highlight vàng `#FFD600`.

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=krake-otto) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/krake-otto/draft/krake-otto_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/krake-otto/krake-otto_mix.wav) *(−13,2 LUFS, LRA 1,5 LU, True Peak −1,1 dBFS)*
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/krake-otto/krake-otto.de.srt) *(14 dòng khớp timeline cuối)*
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/krake-otto/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/krake-otto/krake-otto.js --formats=portrait --fps=30 --out=out/wilde-typen/krake-otto --crf=18
```

*(Đổi `--fps=60` nếu muốn xuất 60 fps.)* Đầu ra: `out/wilde-typen/krake-otto/krake-otto_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.

## Dựng lại VO, bản mix & thumbnail khi chỉnh sửa

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs krake-otto
node scripts/wilde-typen/krake-otto/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/krake-otto/krake-otto.js --formats=portrait --fps=1 --out=out/wilde-typen/krake-otto --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/krake-otto/thumbnail/thumb-a.html --size=1080x1920
```
