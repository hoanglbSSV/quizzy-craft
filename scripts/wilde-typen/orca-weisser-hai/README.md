# Wilde Typen · Long-form EP01: Orca vs. Weißer Hai (Port & Starboard)

- **Định dạng:** YouTube Long-form 16:9 (`1920×1080`, `30 fps`)
- **Thời lượng thực tế:** `7:11` (`430.8 s`, 55 cảnh, 23 cue thoại, 30 SFX, 14 màn đồ hoạ/overlay tùy biến)
- **Giọng đọc:** ElevenLabs `eleven_flash_v2_5` · **Joerg – Expressive German Narrator** (`speed 1.05`, `stability 0.40`, `style 0.25`) · căn từ bằng Whisper `large-v3`
- **Nhạc nền:** *Dark Ambient Cinematic Drone Investigative Pulse Minimalist Tension* (Ovrsoull, Pixabay #454726, `youtube_content_id: false`) — tắt trong Cold Open để tiếng sóng + tim đập + 0,5 s ngắt nhạc + boom dẫn dắt, vào mượt tại Title Card `PORT & STARBOARD`
- **Phụ đề `.de.srt`:** `out/wilde-typen/orca-weisser-hai/orca-weisser-hai.de.srt` (123 dòng, khớp từng từ timeline cuối)
- **Thumbnail ngang 1280×720:** `thumbnail/thumb-a.png` (`thumb-a.jpg`) và phương án A/B `thumbnail/thumb-b.png` (`thumb-b.jpg`)

## 1. Xem thử trực tiếp trên trình duyệt (Preview tương tác)
Mở server cục bộ từ gốc repo:
```powershell
node tools/serve.mjs
```
Sau đó mở trình duyệt tại:
`http://127.0.0.1:4173/documentary/index.html?data=out/wilde-typen/orca-weisser-hai/orca-weisser-hai.js`

*(Nghe thử bản mix 65 giây đầu đã xuất sẵn tại `out/wilde-typen/orca-weisser-hai/orca-weisser-hai_mix.wav`.)*

## 2. Lệnh xuất MP4 đầy đủ (1920×1080, 30 fps)
Chạy từ gốc repo (nếu bị ngắt giữa chừng chỉ cần chạy lại đúng lệnh này để tiếp tục từ đoạn dở):
```powershell
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/orca-weisser-hai/orca-weisser-hai.js --formats=landscape --fps=30 --crf=16 --out=out/wilde-typen/orca-weisser-hai
```
*(Muốn render nhanh hơn ~2x để kiểm chuyển động toàn tập: thêm `--fast`.)*

## 3. Lệnh dựng lại dữ liệu / audio nếu cần chỉnh sửa
- Tạo lại VO (nếu sửa `voice-list.md`):
  `node --env-file=.env scripts/wilde-typen/orca-weisser-hai/generate-voice.mjs`
- Tạo lại SFX & nhạc nền:
  `node scripts/wilde-typen/orca-weisser-hai/prepare-audio.mjs`
- Dựng lại timeline + `.de.srt`:
  `node scripts/wilde-typen/orca-weisser-hai/build.mjs`
- Chụp lại thumbnail ngang:
  `node tools/thumbnail.mjs scripts/wilde-typen/orca-weisser-hai/thumbnail/thumb-a.html`
