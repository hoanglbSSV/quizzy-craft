# Wilde Typen · Orcas vs. Weißer Hai (Port & Starboard · Short FINAL)

Short tiếng Đức dài **29,48 giây** (`VO kết thúc tại 29,18 s` + **`0,30 s` đuôi mượt** giữ hình 2 Orca Pexels chuyển động đều và fade-out nhạc/sóng biển gọn `0,25 s` cuối để tròn chữ & loop êm về `0:00`), dọc **1080 × 1920**. Gắn trực tiếp `Related Video` về tập dài `Warum selbst Weiße Haie vor diesen zwei Orcas fliehen` (`7:11`).

- **100 % VIDEO chuyển động thật · BẢO TOÀN 100 % HÌNH ẢNH CHỦ THỂ (0 % cắt cụt Orca/Cá mập · 0 % freeze-frame · 0 % ảnh tĩnh nền · 0 % AI):**
  - Toàn bộ 12 cảnh quay ngang `16:9` (10 cảnh 1080p sắc nét từ Pexels `#5607993` *Zlatin Georgiev* & Wikimedia Commons + 2 cảnh trực thăng chuyển động thật *Towner et al. 2022* Mossel Bay) đều dựng **Cinema Frame sắc nét `1044×588`** (supersampled từ `1920×1080`, giữ trọn đầu–vây–thân–đuôi) đặt giữa trên nền đại dương mờ động `1080×1920` đồng bộ chuyển động — **tuyệt đối không ép cắt dọc `608×1080` gây mất hình đối tượng hay mờ nét do zoom `1.78×`**.
  - **Thẻ tư liệu Evidence Card (Picture-in-Picture):** Ảnh drone thật vây lưng gập của **Port & Starboard** (*White Shark Ocean / EstherJacobs1*, `CC BY-SA 4.0`) hiện gọn ngay phía trên Cinema Frame (`y = 274..650`, không che đàn Orca bên dưới) trong ~2,2 giây đúng câu `"abgeknickten Rückenflossen"`.
- **Âm thanh 100 % tự nhiên + Dark Pulse (giữ nguyên 100 % file VO hiện có — 0 credit ElevenLabs):**
  - Nhạc nền Pixabay *Investigative Pulse* (`#454726`, `youtube_content_id: false`) **dìm sâu xuống gần im lặng (`-40 dB`) ngay trước và xuyên `"Nur die Leber."`** (`16,59–18,02 s`) rồi kéo lại mượt khi sang `"Der Rest bleibt liegen."`, fade-out gọn `0,25 s` cuối.
  - Lót tiếng sóng/nước biển tự nhiên xuyên suốt (**`-16 dB`**); **0 % SFX giả**.
- **Phụ đề & UI thống nhất:**
  - Phụ đề chuẩn từng nhịp tiếng Đức: **`Starboard – erkennbar an`** (`0:06`), **`2023 schaffte Starboard`** / **`das bei einem jungen`** / **`Hai sogar allein –`** / **`in unter zwei Minuten.`** (`0:20–0:25`, xóa sạch dấu gạch sai sau `Starboard` ở `0:20`).
  - **Thống nhất 100 % vị trí 4 badge** (`SÜDAFRIKA`, `SCHOCKSTARRE`, `NUR DIE LEBER`, `UNTER 2 MIN.`) cố định **căn giữa phía trên** (`top: 176px`).
  - Dòng **`Quelle: ...`** cố định góc dưới trái kèm nền đen bán trong suốt (`opacity 0.50`) + viền & bóng đổ nổi bật kể cả trên bọt nước trắng (`0:00–0:01`).

## Tệp xem thử & bàn giao

- [Bản xem thử toàn tập có tiếng trên trình duyệt](http://localhost:5173/scripts/wilde-typen/review.html?episode=orca-port-starboard) *(chạy `node tools/serve.mjs --port=5173` nếu chưa mở server)*
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/orca-port-starboard/draft/orca-port-starboard_portrait.mp4) · [Bản mix âm thanh toàn tập WAV](../../../out/wilde-typen/orca-port-starboard/orca-port-starboard_mix.wav)
- [Phụ đề mềm tiếng Đức (.de.srt)](../../../out/wilde-typen/orca-port-starboard/orca-port-starboard.de.srt)
- [Thumbnail dọc 1080 × 1920 PNG](thumbnail/thumb-a.png) · [JPG dưới 2 MB cho YouTube Studio](thumbnail/thumb-a.jpg) · [Kiểm chữ cỡ ngón tay cái](thumbnail/thumb-a_preview.png)
- [Kịch bản gốc V2](script-original.md) · [Lời đọc TTS](voice-list.md) · [Gói đăng YouTube](youtube-metadata.md) · [Nguồn & giấy phép](sources.md)

## Lệnh xuất MP4 FINAL đầy đủ

Chạy từ gốc repo (`d:\OutSoure\youtube`):

```powershell
node scripts/wilde-typen/orca-port-starboard/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/orca-port-starboard/orca-port-starboard.js --formats=portrait --fps=30 --out=out/wilde-typen/orca-port-starboard --crf=18
```

*(Đổi `--fps=60` nếu muốn xuất 60 fps.)* Đầu ra: `out/wilde-typen/orca-port-starboard/orca-port-starboard_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render trên để tiếp tục từ đoạn đang dở.
