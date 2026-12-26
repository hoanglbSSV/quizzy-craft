# Wilde Typen · Raubkatzen vs. Manul (Format C · 14,65s Seamless Loop · FINAL)

Short tiếng Đức dài **14,65 giây**, khổ dọc **1080 × 1920**, cấu trúc **Format C (*Expectation vs. Reality*)**: 2 loài họ hàng cực ngầu (**Tiger** & **Schneeleopard**) → ngắt hẳn nhạc nền **`0,40 giây`** → cú bẻ lái ngáo ngơ (**Der Manul** tròn vo, cau có, đứng cả 2 chân trước lên đuôi giữa tuyết `-50 °C`). Chữ kết `HAUPTSACHE / WARM!` không lặp chữ, giữ chuyển động sống động (punch-in Manul đang liếm môi lườm camera ở `13,50–14,65 s`), **fade-out nhạc mượt `0,28 giây` cuối** để loop êm về con Hổ ở `0:00`.

- **100 % VIDEO chuyển động thật (0 % AI · 0 % ảnh tĩnh · 0 % freeze-frame · 0 % logo góc · 0 % đứng im pixel):**
  - `s01` (**Hổ Bengal 4K dọc gốc** Pixabay `#213971`, đoạn bước đều `4,2–8,4 s`): **Full `9:16`** kèm Ken Burns zoom-in đều mượt liên tục `1.00 → 1.08` xuyên suốt `0:00–3,04 s`.
  - `s02` (**Báo tuyết hoang dã trên sông băng Indus**): crop sạch 100 % logo, **Cinema Frame `16:9` trên nền mờ động** giữ trọn đầu–thân–đuôi.
  - `s03` (`6,24–8,15 s`, Manul hộc gỗ 4K Pixabay `#348221`): **Cinema Frame `16:10`** kèm push-in + pan nhẹ mượt `1.00 → 1.08`.
  - `s04` (`8,15–10,21 s`, Manul tròn vo giữa tuyết quay đầu lườm): **Cinema Frame `16:9`** + push-in `1.00 → 1.05`.
  - `s05a` (`10,21–13,50 s`, cận 2 bàn chân đặt lên đuôi): **Cinema Frame `16:9`** + push-in + pan mượt `1.00 → 1.10` khớp chữ `"warme Pfoten"`, bật chữ **`HAUPTSACHE / WARM!`** từ `@für`.
  - `s05b` (`13,50–14,65 s`, punch-in 4K Manul đang đặt chân lên đuôi + cử động liếm môi lườm thẳng camera): **Cinema Frame `16:9`** + push-in `1.02 → 1.10` đóng cú hài tới hết frame cuối.
- **Giọng đọc & Nhạc nền 2-track Pixabay Music (không Content ID):**
  - Giọng **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, `de-DE`, giữ nguyên tốc độ tự nhiên `1.00x`, tăng nhẹ bass ấm `+2,2 dB @ 120 Hz` cho nửa đầu trailer `c01–c02`, khô mộc hài hước cho nửa sau `c03–c05`).
  - **Track A (`0:00.0 – 5.82 s`):** Pixabay `#454726` (*Dark Ambient Cinematic Drone Investigative Pulse*, `youtube_content_id: false`), trích đoạn cao trào `90,2 s` dày bass, **ngắt hẳn đúng `0,40 s`** (`5.82–6.22 s`) kèm lót nhẹ hơi gió núi thật (`raw-wind-breath.wav`, `-19 dB`, **0 % SFX hoạt hình/giả lố**).
  - **Track B (`6.22 – 14.39 s`):** Pixabay `#382647` (*Sneaky Mischief*, không Content ID), pizzicato tươi tỉnh hài khô, **fade-out mượt `0,25 s` cuối**.
- **UI & Duden chuẩn:** Logo `WILDE TYPEN` góc trên trái; 5 badge (`TIGER · 200 KG`, `SCHNEELEOPARD`, `DER MANUL`, `RUND & WÜTEND`, `MANUL · -50 °C`) cố định 1 tọa độ duy nhất góc trên phải an toàn; chuẩn Duden (`–` trong `auf seinem eigenen Schwanz – für warme Pfoten.`, 0 dấu phẩy thừa); không hiện `Quelle:` lẻ loi (đủ nguồn trong `sources.md`).

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=manul) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/manul/draft/manul_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/manul/manul_mix.wav) *(−14,4 LUFS, LRA 4,3 LU, True Peak −1,5 dBFS)*
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/manul/manul.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn và giấy phép](sources.md)

## Lệnh xuất MP4 đầy đủ (chất lượng cao CRF 18)

Chạy từ gốc repo (`d:\OutSoure\youtube`). Khuyên dùng `--fps=30` (hoặc `--fps=60` nếu muốn siêu mượt):

```powershell
node scripts/wilde-typen/manul/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/manul/manul.js --formats=portrait --fps=30 --out=out/wilde-typen/manul --crf=18
```

Đầu ra: `out/wilde-typen/manul/manul_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.

## Dựng lại VO, bản mix & thumbnail khi chỉnh sửa

```powershell
node --dns-result-order=ipv4first --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs manul
node scripts/wilde-typen/manul/tools/build.mjs --align
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/manul/manul.js --formats=portrait --fps=1 --out=out/wilde-typen/manul --audio-only
node tools/thumbnail.mjs scripts/wilde-typen/manul/thumbnail/thumb-a.html --size=1080x1920
```
