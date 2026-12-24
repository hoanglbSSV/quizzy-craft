---
name: make-grenzgang-doku
description: Dựng và sửa YouTube Shorts 9:16 tiếng Đức cho kênh Grenzgang Doku (@GrenzgangDoku) — nghề nguy hiểm, sinh tồn, độ cao, thực tế khắc nghiệt thị trường DACH. Dùng khi người dùng nhắc tên kênh Grenzgang Doku / GrenzgangDoku, đưa video thực tế/POV kèm kịch bản EDL hoặc yêu cầu dựng Short mới cho kênh.
argument-hint: <đường dẫn video nguồn hoặc brief/kịch bản EDL>
---

# Grenzgang Doku (`@GrenzgangDoku`) · DACH Extrem-Jobs & Survival Doku Shorts

Kênh tài liệu ngắn tiếng Đức (`de-DE`) thị trường DACH chuyên về nghề mưu sinh nguy hiểm, độ cao, sinh tồn và điều kiện làm việc khắc nghiệt ngoài đời thực.
Dựng khung dọc **9:16 (`1080×1920`, `60 fps`)** bằng engine riêng `grenzgang/` (`grenzgang/index.html`, `grenzgang/app.js`, `grenzgang/style.css`) chạy xác định theo đồng hồ ảo qua `tools/render.mjs`. Tập mẫu chuẩn: [EP01 Wilde Orchidee](../../../scripts/grenzgang-doku/ep01-wilde-orchidee/README.md).

## 1. Quy chuẩn kênh Grenzgang Doku (bắt buộc tuân thủ)

1. **Tắt 100% âm thanh gốc:** Luôn cắt từng phân đoạn EDL bằng cờ `-an`, xuất H.264 keyframe dày (`-g 10 -bf 0`, `yuv420p`, `1080×1920`) vào `images/grenzgang-doku/<slug>/sNN.mp4` qua `scripts/grenzgang-doku/tools/cut-edl.mjs`.
2. **Xử lý Watermark (nếu video nguồn dính chữ/logo):**
   - Ưu tiên dùng file nguồn sạch.
   - Nếu file có watermark cố định: đo tọa độ pixel thật trên khung trích xuất rồi bật `watermarkCover` trong `episode.json` — đè thẻ nhãn tài liệu nền tối đặc (`rgba(9,12,17,0.96)` + `backdrop-filter: blur(22px)`, viền trái `#FFD600`, chấm đỏ tài liệu) ghi `DOKU · <KHU VỰC>` (vd. `DOKU · SÜDOSTASIEN`), đồng thời neo `transform-origin` zoom nhẹ ngay tâm watermark để chữ gốc không bao giờ lộ khi khung hình chuyển động. Không dùng `delogo` thô gây vệt sọc.
   - Với footage sạch: giữ thẻ nhãn `DOKU · <KHU VỰC>` gọn ở góc an toàn hoặc tắt `watermarkCover.enabled: false`.
3. **Nhãn Brand Safety (BKT) xuyên suốt:** Góc trên bên trái (`top: 112px; left: 42px`), font `Montserrat` mảnh (`500`, `21px`), mờ `70%`: `Dokumentation · Bitte nicht nachmachen`.
4. **Giọng đọc tiếng Đức (`de-DE`, ElevenLabs):**
   - Cấu hình chung: [scripts/grenzgang-doku/voice.json](../../../scripts/grenzgang-doku/voice.json).
   - Giọng chính: **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`); dự phòng tự động khi gặp `402 paid_plan_required`: **George** (`JBFqnCBsd6RMkjVDRZzb`).
   - Model bắt buộc: **`eleven_multilingual_v2`** (**KHÔNG** dùng `eleven_turbo_v2_5` / `eleven_flash_v2_5` vì giọng giả), **Stability `0.34`**, **Similarity `0.78`**, **Style `0.16`**, **Speed `1.05`** (giọng kể tài liệu trầm, tự nhiên, khớp các tập gần đây EP03–EP04).
   - **Chia 2 đoạn thoại (`v01`, `v02`)** trong `voice-list.md` để chừa trọn **khoảng lặng hình ảnh `~2,0–2,5` giây** (tắt voice hoàn toàn) ở cảnh cao trào rợn người giữa Short.
   - **Bản clone tiếng Anh / thị trường Mỹ (`en-US` — Zero Margin):** đặt `language: "en"` và `voiceConfig: "scripts/grenzgang-doku/voice-en.json"` (giọng **Adam – Dominant, Firm** `pNInz6obpgDQGcFmaJgB`, dự phòng **Brian** `nPczCjzI2devNBz1zQrb`, model **`eleven_multilingual_v2`**, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.06`), chuyển đơn vị sang hệ Mỹ (`160 ft`), đổi toàn bộ nhãn/phụ đề/thumbnail sang tiếng Anh, có thể bật `callouts[]`, `subtitles.emojiSuffix` (chỉ dùng emoji Unicode ≤ 6.0 an toàn trên Windows 10) và chèn 1–2 B-roll Pixabay (`clipFile` + `isBroll: true`). builder tự xuất `<slug>.en.srt`. Tập mẫu: [ep04-wire-mesh-en](../../../scripts/grenzgang-doku/ep04-wire-mesh-en/README.md).
5. **Mix âm thanh & Sound Design (100% sạch Content ID):**
   - Voice Đức: foreground (`-3 dB` đến `-1 dB` đỉnh, chuẩn hoá `-14 LUFS`), kích hoạt sidechain ducking lên nhạc nền.
   - Nhạc nền (*Dark Tension / Cinematic Drone + nhịp tim/tick-tock + Tense Strings*, tổng hợp sạch qua `build-audio-bed.mjs`): `-18 dB` đến `-15 dB`, duck xuống ~`-22 dB` khi có voice, **ngắt trắng nhạc `0,4 s`** ngay đầu cảnh im voice rồi đẩy lên ~`-14 dB` trong khoảng lặng.
   - Foley SFX (`foley_sfx.wav`, chạy nhánh `shortsSfx` của `render.mjs` ở `-9 dB` so với RMS voice — KHÔNG kích hoạt ducking): đập **Riser + Bass Sub Drop** ngay `00:00.0`, nền gió trên cao (tắt đột ngột ở câu chốt cuối), foley bám sát từng cảnh EDL (vỏ cây, gỗ mục nứt đúng từ khóa căn bằng Whisper, gió quật mic, `heartbeat_double` + cành rắc ở cảnh lặng, `reveal_hit`, dao cạo gỗ…).
6. **Phụ đề tiếng Đức & `.de.srt` bắt buộc:**
   - Font cục bộ `Montserrat ExtraBold` (`fonts/montserrat/Montserrat-VF.ttf`, weight `800`), chữ trắng viền đen mỏng, hiện từng cụm **2–3 từ** ở vùng an toàn giữa màn hình (`bottom: 35%`).
   - Highlight màu vàng tươi `#FFD600` đúng **3 cụm từ khóa đắt giá nhất** của tập (khai báo trong `episode.json → subtitles.highlights`, không bị tách cụm qua 2 dòng).
   - Luôn xuất kèm tệp phụ đề `.de.srt` khớp timeline cuối tại `out/grenzgang-doku/<slug>/<slug>.de.srt`.
7. **Zero Outro:** Cắt cụt video và nhạc sau đúng **`0,15 s`** kể từ khi dứt từ cuối cùng (`fadeOut: 0`, không fade-out) để kích vòng lặp (loop) tự nhiên trên YouTube Shorts.
8. **Thumbnail dọc 1080×1920 (ít chữ, không che cảnh):**
   - **Ưu tiên cảnh toàn / góc nhìn thứ ba giàu chiều sâu độ cao** (thấy rõ cành cây/vách đá, vực sâu, thung lũng hoặc toàn thân người không dây bảo hiểm) thay vì ảnh POV cận lộ tay chân. Nếu video nguồn quay 100% POV, trích khung cảnh toàn rộng nhất trong video (xóa sạch watermark) và/hoặc dựng thêm phương án góc nhìn thứ ba siêu thực bám sát 100% bối cảnh + trang phục thật trong video.
   - **Ít chữ, tuyệt đối không đặt chữ lớn chắn giữa khung cảnh:** chỉ đặt 1 cụm chữ nhỏ gọn (vd. kicker `30 METER HOCH` + 2 từ `OHNE SEIL`) nép gọn vào khoảng trống nền trời phía trên (dưới 12% mép trên, không đè lên chủ thể/địa hình), để ít nhất ~85–90% khung hình là cảnh thật tự kể chuyện.
   - Render qua `node tools/thumbnail.mjs ... --size=1080x1920` (tự xuất thêm `.jpg` < 2MB và `_preview.png` cỡ điện thoại), luôn mở ảnh kiểm tra cả bản lớn lẫn `_preview.png` trước khi giao.

## 2. Cấu trúc thư mục mỗi tập mới

```text
scripts/grenzgang-doku/<slug>/
  episode.json          # Cấu hình EDL, watermarkCover, highlights, silenceBreak, zeroOutroSeconds
  script.md             # Kịch bản gốc / EDL người dùng cung cấp
  voice-list.md         # 2 đoạn thoại sạch ### v01 và ### v02
  words-raw.json        # Mốc từ Whisper (tự sinh khi chạy --align)
  youtube-metadata.md   # Title A/B, Description, Pinned Comment, Tags, cấu hình kênh
  README.md             # Tóm tắt bàn giao + lệnh dựng/render
  thumbnail/
    bg-*.jpg
    thumb-a.html / thumb-a.png / thumb-a.jpg / thumb-a_preview.png
    thumb-b.html / thumb-b.png / thumb-b.jpg / thumb-b_preview.png
```

Media nặng và đầu ra (không vào git):
- `images/grenzgang-doku/<slug>/s01.mp4 ... sNN.mp4`
- `audio/grenzgang-doku/<slug>/v01.mp3, v02.mp3, music_bed.wav, foley_sfx.wav`
- `out/grenzgang-doku/<slug>/<slug>.js`, `<slug>.timeline.json`, `<slug>.de.srt`, `<slug>_mix.wav`, `<slug>_shorts.mp4`

## 3. Quy trình dựng 1 tập mới (khi người dùng đưa video nguồn / kịch bản)

1. **Khởi tạo tập:** Tạo `scripts/grenzgang-doku/<slug>/` (`episode.json`, `script.md`, `voice-list.md`). Nếu người dùng chỉ đưa video thô mà chưa có EDL: trích khung/xem cấu trúc video nguồn, lên bảng EDL 10–12 cảnh (~32–36s), chia 2 đoạn thoại tiếng Đức chừa 2,5s lặng giữa, chọn đúng 3 cụm highlight và kiểm tra xem video có watermark không.
2. **Cắt clip EDL (`-an`):**
   ```powershell
   node scripts/grenzgang-doku/tools/cut-edl.mjs <slug> --force
   ```
3. **Tạo VO tiếng Đức (ElevenLabs):**
   ```powershell
   node --env-file=.env scripts/grenzgang-doku/tools/generate-voice.mjs <slug>
   ```
4. **Căn mốc Whisper, biên dịch payload `.js` + `.de.srt` và dựng audio bed + Foley SFX:**
   ```powershell
   node scripts/grenzgang-doku/tools/build-short.mjs <slug> --align
   node scripts/grenzgang-doku/tools/build-audio-bed.mjs <slug>
   ```
   *(Nếu tập mới có foley đặc thù khác mẫu EP01, chỉnh/mở rộng `build-audio-bed.mjs` theo `episode.json` mà không phá tập cũ.)*
5. **Chụp thử & nghe mix (`--snap` + `--audio-only`):**
   ```powershell
   node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/<slug>/<slug>.js --formats=shorts --fps=60 --out=out/grenzgang-doku/<slug> --snap=<mốc1,mốc2,...>
   node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/<slug>/<slug>.js --formats=shorts --fps=60 --out=out/grenzgang-doku/<slug> --audio-only
   ```
   - Mở ảnh snap kiểm tra: nhãn BKT góc trên trái, thẻ che watermark không xuyên thấu/không lộ viền chữ gốc, phụ đề 2–3 từ ở `bottom: 35%`, đúng 3 cụm vàng `#FFD600`, cảnh lặng sạch chữ.
   - Đo `ffmpeg -i out/grenzgang-doku/<slug>/<slug>_mix.wav -af volumedetect -f null -` (mục tiêu `mean ≈ -17..-15 dB`, `max ≈ -2..-1 dB`).
   - Dọn `out/grenzgang-doku/<slug>/snap_*.png` sau khi soát xong.
6. **Dựng & kiểm tra Thumbnail 1080×1920:**
   ```powershell
   node tools/thumbnail.mjs scripts/grenzgang-doku/<slug>/thumbnail/thumb-a.html scripts/grenzgang-doku/<slug>/thumbnail/thumb-b.html --size=1080x1920
   ```
7. **Bàn giao cho người dùng:** Trả thumbnail (`thumb-a.png`/`.jpg` + `thumb-b`), đường dẫn `.de.srt`, `youtube-metadata.md`, và **lệnh render đầy đủ** để người dùng tự chạy (AI không tự render full MP4):
   ```powershell
   node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/<slug>/<slug>.js --formats=shorts --fps=60 --out=out/grenzgang-doku/<slug>
   ```

## 4. Lỗi hay gặp cần tránh
- **Map mạo từ Đức `ein/eine` thành số `1` khi căn từ:** Chỉ chuẩn hoá số rõ nghĩa (`eins`, `zwei`, `dreißig` ↔ `30`...) và luôn lọc mốc từ theo thứ tự tăng dần (`minTime`) để điểm cắt shot không bao giờ nhảy lùi.
- **Đặt Foley SFX vào `audio.voice[]`:** Sẽ vô tình kích hoạt sidechain ducking của nhạc nền ngay cả trong đoạn lặng. Luôn đưa `foley_sfx.wav` vào `audio.shortsSfx[]` (`db: -9`).
- **Badge che watermark hơi trong suốt:** Trên ảnh nền sáng hoặc chữ gốc có glow mạnh, nền mờ `< 95%` sẽ bị xuyên thấu bóng chữ; luôn dùng nền đặc `#0A0D13` trên thumbnail và `rgba(9,12,17,0.96)` + blur mạnh trên video.
- **Clip AV1 seek chậm/lệch trong Chromium:** `cut-edl.mjs` luôn chuyển về `libx264` `-g 10 -bf 0` và `grenzgang/app.js` bọc `window.__stepTo` đợi `seeked` trước khi chụp khung.
