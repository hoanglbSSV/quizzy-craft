# Wilde Typen · Long-form EP02: Das Nilpferd (`nilpferd-panzer-afrikas`)

- **Định dạng:** YouTube Long-form 16:9 (`1920×1080`, `30 fps`)
- **Thời lượng thực tế:** `12:13` (`733,3 s`, 82 cảnh, 32 cue thoại, 31 SFX, 6 module đồ hoạ tài liệu tùy biến trong `graphics/hippo-gfx.js`)
- **Giọng đọc:** ElevenLabs `eleven_multilingual_v2` · **Joerg – Expressive German Narrator** (`speed 1.05`, `stability 0.38`, `style 0.22`) · căn từng từ bằng Whisper · đã nghe hậu kiểm riêng `v015` (*Hipposudorsäure*) và `v032` (*Port und Starboard*).
- **Nhạc nền 2 màu (Pixabay, 100 % sạch Content ID):**
  - Hook, Kapitel 1, Kapitel 3, Kapitel 4 & Fazit: *Dark Ambient Cinematic Drone Investigative Pulse* (Ovrsoull, Pixabay `#454726`, `youtube_content_id: false`) — tắt trong Cold Open để tiếng hà mã rống thật + gió thảo nguyên dẫn dắt, vào mượt tại Title Card `DER PANZER AFRIKAS`.
  - Kapitel 2 (`3:28–6:04` — không biết bơi, chạy đáy sông, *Hipposudorsäure*, Kot-Propeller): crossfade mượt sang *Flow of Curiosity* (Yomah, Pixabay `#115695`).
- **Phụ đề `.de.srt`:** `out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas.de.srt` (`192` dòng, đã hậu kỳ chuyển toàn bộ số chữ về chữ số chuẩn Duden: `500`, `3.000`, `8.100`, `150`, `2004`, `160`, `1993`...).
- **Thumbnail ngang 1280×720 (A/B Test):**
  - Phương án A (`SELBST LÖWEN / FLIEHEN!` + `3 TONNEN · 8.100 N`): [thumb-a.png](thumbnail/thumb-a.png) · [thumb-a.jpg](thumbnail/thumb-a.jpg) · [thumb-a_preview.png](thumbnail/thumb-a_preview.png)
  - Phương án B (`DER WAHRE / BOSS!` + `150° MAUL · 30 KM/H`): [thumb-b.png](thumbnail/thumb-b.png) · [thumb-b.jpg](thumbnail/thumb-b.jpg) · [thumb-b_preview.png](thumbnail/thumb-b_preview.png)

## 1. Xem thử trực tiếp trên trình duyệt (Preview tương tác)
Mở server cục bộ từ gốc repo:
```powershell
node tools/serve.mjs
```
Sau đó mở trình duyệt tại:
`http://127.0.0.1:4173/documentary/index.html?data=out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas.js`

*(Bản mix âm thanh 95 giây đầu đã xuất sẵn để nghe thử tại `out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas_mix.wav`.)*

## 2. Lệnh xuất MP4 đầy đủ (1920×1080, 30 fps)
Chạy từ gốc repo (nếu quá trình xuất bị ngắt giữa chừng chỉ cần chạy lại đúng lệnh này để tiếp tục từ đoạn dở):
```powershell
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/nilpferd-panzer-afrikas/nilpferd-panzer-afrikas.js --formats=landscape --fps=30 --crf=16 --out=out/wilde-typen/nilpferd-panzer-afrikas
```
*(Muốn render nhanh hơn ~2x để duyệt chuyển động toàn tập: thêm `--fast`.)*

## 3. Lệnh dựng lại dữ liệu / audio / thumbnail khi cần chỉnh sửa
- Tạo lại VO (chỉ chạy nếu sửa `voice-list.md`):
  `node --env-file=.env scripts/wilde-typen/nilpferd-panzer-afrikas/generate-voice.mjs`
- Chuẩn hoá lại media & khung Evidence:
  `node scripts/wilde-typen/nilpferd-panzer-afrikas/prepare-media.mjs`
  `node scripts/wilde-typen/nilpferd-panzer-afrikas/frame-evidence.mjs`
- Tạo lại SFX & nhạc nền 2 màu:
  `node scripts/wilde-typen/nilpferd-panzer-afrikas/prepare-audio.mjs`
- Dựng lại timeline + `.de.srt`:
  `node scripts/wilde-typen/nilpferd-panzer-afrikas/build.mjs`
- Chụp lại cặp thumbnail ngang A/B:
  `node tools/thumbnail.mjs scripts/wilde-typen/nilpferd-panzer-afrikas/thumbnail/thumb-a.html scripts/wilde-typen/nilpferd-panzer-afrikas/thumbnail/thumb-b.html`
