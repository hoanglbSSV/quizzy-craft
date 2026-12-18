# Schattenprofil — Ghi chú bàn giao & Quy chuẩn kênh (DACH)

> **Đọc file này đầu tiên** trước khi làm tập mới hoặc chỉnh sửa tập cũ của kênh `schattenprofil`.

## 1. Định vị kênh & Chiến lược
- **Tên kênh YouTube:** `Stille Muster` (Handle: `@StillemusterTV`; `channelId` nội bộ trong engine: `schattenprofil`).
- **Bộ nhận diện:** `brand/stille-muster/avatar.png` (800×800) và `brand/stille-muster/banner.png` (2560×1440).
- **Thị trường:** Đức / Áo / Thụy Sĩ (`de-DE`, quốc gia kênh: Deutschland).
- **Ngách:** *Dunkle Psychologie & Narzissmus* pha drama đời sống (tình yêu, cha mẹ ái kỷ, gia đình, công sở).
- **Định dạng hiện tại:** Chỉ tập trung **Long-form 16:9 (24fps)**. Chưa cắt Shorts ở giai đoạn test đầu; chỉ cân nhắc làm Shorts riêng sau khi Long-form bắt đầu có tín hiệu xu hướng.
- **Tần suất đăng:** **3 tập/tuần** (Thứ 3, Thứ 5, Chủ nhật — 18:00 giờ Đức CET). Không đăng 1 tập/ngày để tránh đè impression và tiết kiệm credit TTS.
- **Lộ trình chủ đề 10 tập đầu:** Xem [channel-plan.md](channel-plan.md).

## 2. Quy chuẩn đồ họa & visual (BẮT BUỘC TUÂN THỦ)
- **Phong cách:** **Editorial / Phim tài liệu báo chí Đức** (kiểu *ARTE / DER SPIEGEL / DIE ZEIT*).
- **TUYỆT ĐỐI CẤM:**
  - Không nền lưới caro (`grid`).
  - Không hiệu ứng phát sáng neon (`box-shadow` phát sáng màu, `radial-gradient` hồng/xanh lòe loẹt).
  - Không hộp bo tròn kiểu giao diện SaaS/AI.
  - Không dùng silhouette vẽ bằng SVG giả cho thumbnail.
- **Bảng màu & chất liệu:** Nền tối sâu `#0C0D0E` + lớp hạt phim 35mm mảnh, chữ serif (`Georgia`) màu trắng ngà `#F2EFE9`, nhấn duy nhất bằng đỏ trầm `#B91C1C`, khối phản đòn dùng giấy ngà `#EAE4D7` chữ đen.
- **Profile engine:** `documentary/profiles/schattenprofil/v1.json` kèm 4 module đồ họa:
  - `sp-quote`: trích dẫn lệch trái kiểu tạp chí + B-roll mờ phía sau.
  - `sp-chat`: WhatsApp Dark Mode màu gốc thật (`#0B141A` / `#005C4B` / `#202C33`) + cột phân tích biên tập bên phải.
  - `sp-term`: trang định nghĩa phẳng kiểu sách tâm lý học (đường kẻ mảnh, 3 cột sắc cạnh).
  - `sp-counter`: câu bẫy gạch đỏ trầm ở trên + câu phản đòn in trên khối giấy ngà ở dưới.
- **Tư liệu hình & Quy tắc chủ động săn cảnh đắt (BẮT BUỘC):** Áp dụng đầy đủ [quy tắc tìm & xử lý nguồn tư liệu](../../.claude/skills/footage-selection.md) (và [chuẩn dựng Shorts](../../.claude/skills/shorts-production.md) khi dựng Shorts):
  - **AI chủ động tìm cho Hook (0:00–0:05 với Shorts; 30s mở đầu với Long-form) và cao trào, không ỷ lại Human:** Ưu tiên xử lý trực tiếp file có sẵn trong `assets/human_cleared/` (nếu có — cắt 2–4s cho Shorts / 3–6s cho Long-form, tắt 100% tiếng gốc, crop đúng khung 9:16 hoặc 16:9, zoom nhẹ, không từ chối).
  - **Tìm chủ động 100% ảnh/video quay thật** trên Wikimedia Commons, Pexels, Pixabay (tránh clip gắn tag `ai generated`): đổi từ khóa theo **hành động, cận mặt, biểu cảm tâm lý cụ thể** bằng cả EN và DE (ví dụ: `"close up eyes"`, `"cold stare"`, `"silent tension"`, `"argument shadow"`, `"phone screen night"`), duyệt ít nhất **5–10 ứng viên** cho Hook để lọc bỏ cảnh toàn tĩnh/mờ/nhạt.
  - **Phương án ảnh thật siêu nét:** Nếu không có video biểu cảm/tình huống đủ lực, dùng **ảnh chụp thật độ phân giải cao** (Wikimedia Commons / Pexels / Unsplash) bắt đúng khoảnh khắc đắt giá kèm chuyển động nhanh (zoom-in gắt, pan dứt khoát, nhịp 1,5–2s cho Shorts) thay vì stock nhạt nhẽo. Thumbnail dùng ảnh chụp chân dung thật chiaroscuro + chữ 2–3 từ sắc cạnh (`tools/thumbnail.mjs`).
  - **Lớp 2 (B-roll bổ trợ/chuyển cảnh):** Pexels/Pixabay ưu tiên khung dọc (`height > width`) cho Shorts và khung ngang `≥ 1920×1080` cho Long-form, ánh sáng sạch/tương phản tốt, **không lặp lại cùng 1 clip quá 2 lần trong 1 video**.
  - **Chỉ báo thiếu khi đã vét cạn nguồn:** Chỉ xuất `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]` sau khi đã thử ít nhất **3 bộ từ khóa hành động** trên cả Pexels, Pixabay, Wikimedia Commons và cả phương án ảnh thật chất lượng cao.

## 3. Âm thanh & Quy tắc tiết kiệm credit ElevenLabs
- **Giọng mặc định:** `Joerg – Expressive German Narrator` (`voice_id: 4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, lưu tại [voice.json](voice.json) — trùng giọng tập Namibia).
- **Nhạc nền sạch:** `audio/documentary/roswell-airl-part-1/music/dark ambient documentary.mp3` (hoặc bài đã kiểm chứng sạch Content ID trong `CLAUDE.md`: `audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3`).
- **Quy tắc tiết kiệm credit VO:**
  1. Luôn kiểm tra quota còn lại qua ElevenLabs API (`GET /v1/user/subscription`) trước khi tạo VO.
  2. Chốt kịch bản (không viết tắt, không số La Mã) và chụp thử hình ảnh trước khi chạy TTS.
  3. Chia nhỏ thành nhiều file `v01.mp3`..`v12.mp3` (mỗi file 300–750 ký tự) để lỡ sửa chỉ tốn 1 đoạn nhỏ.

## 4. Trạng thái hiện tại (Cập nhật 2026-12-17)
- **EP01 (`ep01-5-saetze`) — `Verdeckter Narzissmus: 5 Sätze, die dich sofort warnen`:**
  - Trạng thái: **Hoàn thiện 100% đầu vào & đã `compile --final`** (dài **6:39**, 6/6 B-roll thật, 12/12 VO `Joerg`, đã kiểm tra `--snap` và `--audio-only` tại `out/documentary/ep01-5-saetze/ep01-5-saetze_mix.wav`, có sẵn `thumbnail.png` và `youtube-metadata.md`).
  - Lệnh render MP4 chính thức (chủ kênh tự chạy):
    ```powershell
    node tools/render.mjs --page=documentary/index.html --data=out/documentary/ep01-5-saetze/ep01-5-saetze.js --formats=landscape --fps=24 --out=out/documentary/ep01-5-saetze --crf=18
    ```
- **EP02 (`ep02-eisiges-schweigen`) — `Eisiges Schweigen: Warum du am Ende immer nachgibst`:**
  - Trạng thái: **Hoàn thiện 100% đầu vào & đã `compile --final`** (dài **9:09**, 9/9 B-roll thật, 10/10 VO **Joerg – Expressive German Narrator**, căn từ 100% không ước lượng, thêm 6 preset âm phụ tâm lý + 47 `sfxCues` + 9 WAV 48 kHz + 2 điểm im nhạc nền đúng chữ *„Stille.“* và *„Aber diesmal tust du es nicht.“*, đã kiểm `--snap`, xuất bản mix `out/documentary/ep02-eisiges-schweigen/ep02-eisiges-schweigen_mix.wav` đạt **−15,6 LUFS / −2,9 dBTP**, xuất phụ đề mềm bắt buộc `out/documentary/ep02-eisiges-schweigen/ep02-eisiges-schweigen.de.srt` 152 dòng, có sẵn `thumbnail.png` và `youtube-metadata.md`).
  - Lệnh render MP4 chính thức (chủ kênh tự chạy):
    ```powershell
    node tools/render.mjs --page=documentary/index.html --data=out/documentary/ep02-eisiges-schweigen/ep02-eisiges-schweigen.js --formats=landscape --fps=24 --out=out/documentary/ep02-eisiges-schweigen --crf=18
    ```
