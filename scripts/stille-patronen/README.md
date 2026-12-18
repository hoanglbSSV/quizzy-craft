# Stille Patronen — Ghi chú kênh thị trường Hà Lan (`nl-NL`)

- **Tên kênh YouTube:** `Stille Patronen` (Handle đề xuất: `@StillePatronen` hoặc `@StillePatronenNL`; phiên bản thị trường Hà Lan / Bỉ của `Stille Muster`, dùng chung hệ đồ họa `documentary/profiles/schattenprofil/v1.json`, đổi nhãn nguồn sang `Bron`).
- **Bộ nhận diện:** `brand/stille-patronen/avatar.png` (800×800) và `brand/stille-patronen/banner.png` (2560×1440, vùng an toàn 1546×423 px).
- **Giọng mặc định (`nl-NL`):** **Robert – Deep, Warm and Natural** (`voice_id: cblS8WYNsiBLGnlV6jjx`, `eleven_multilingual_v2`, `language_code: "nl"`, lưu tại [voice.json](voice.json)).
- **Định dạng:** Long-form 16:9 (1920×1080, 24 fps).

## Tập đã hoàn thiện

### EP 01 (`ep01-ijzige-stilte`) — `IJzige stilte: Waarom jij uiteindelijk altijd toegeeft`
- **Thời lượng:** **8:37** (`517,47 s`), 10 block VO giọng Robert (`audio/documentary/stille-patronen-ep01/v01.mp3`–`v10.mp3`, đã cắt sạch đuôi hơi thở/âm thừa bằng FFmpeg), 9 clip B-roll quay thật Pixabay, 24 shots đã `compile --final` (đã chẻ nhịp mở đầu 0–13 s với chữ bật từ `0:03.5`, lót nền B-roll mờ ~16–22 % cho mọi shot đồ họa và rút độ trễ tiêu đề chính xuống `≤ 1,2 s`).
- **Thiết kế âm thanh:** Nhạc nền dark ambient sạch (`dark ambient documentary.mp3`), 6 preset âm phụ tâm lý (`sub-drop`, `msg-tick`, `heartbeat`, `clock-tick`, `door-thud`, `air-swell` — 45 cues), 9 SFX WAV 48 kHz (`-18 dB`) và 2 điểm im nhạc nền đúng cao trào (`15,40–16,65 s` *“In plaats daarvan: stilte.”* và `312,15–313,15 s` *“Maar deze keer doe je het niet.”*).
- **VO mở đầu:** Bản dựng dùng `v01-muted.flac`, tắt tiếng 0–0,300 s trong file VO rồi tăng âm lượng dần trong 30 ms. Bản gốc `v01.mp3` được lưu để đối chiếu. Hai file có cùng thời lượng và dùng cùng mốc Whisper.
- **Tệp bàn giao:**
  - Kịch bản & manifest: [script.md](ep01-ijzige-stilte/script.md) · [episode.json](ep01-ijzige-stilte/episode.json) · [voice-list.md](ep01-ijzige-stilte/voice-list.md) · [youtube-metadata.md](ep01-ijzige-stilte/youtube-metadata.md)
  - Thumbnail 1280×720: [thumbnail.png](ep01-ijzige-stilte/thumbnail.png) · [thumbnail_preview.png](ep01-ijzige-stilte/thumbnail_preview.png)
  - Phụ đề mềm bắt buộc (`.nl.srt`, 154 dòng): [ep01-ijzige-stilte.nl.srt](../../out/documentary/ep01-ijzige-stilte/ep01-ijzige-stilte.nl.srt)
  - Bản mix âm thanh toàn tập: [ep01-ijzige-stilte_mix.wav](../../out/documentary/ep01-ijzige-stilte/ep01-ijzige-stilte_mix.wav)
- **Lệnh xuất MP4 đầy đủ (chạy từ gốc repo `d:\OutSoure\youtube`):**
  ```powershell
  node tools/render.mjs --page=documentary/index.html --data=out/documentary/ep01-ijzige-stilte/ep01-ijzige-stilte.js --formats=landscape --fps=24 --out=out/documentary/ep01-ijzige-stilte --crf=18
  ```
