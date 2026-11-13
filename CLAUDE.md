# Dự án: Video quiz game (Roblox...) render từ HTML → MP4

Chủ kênh làm video đố vui cho trẻ em nước ngoài (tiếng Anh). Video được dựng bằng HTML/CSS/JS rồi render
tự động ra MP4 60fps ở 2 định dạng: Shorts 1080x1920 và ngang 1920x1080. Người dùng nói tiếng Việt;
nội dung hiển thị trong video phải là **tiếng Anh**.

## Khi người dùng đưa kịch bản / yêu cầu làm video mới
→ Dùng skill **make-quiz-video** (`.claude/skills/make-quiz-video/SKILL.md`) và làm theo đúng quy trình trong đó.
Không tự sửa `quiz-data.js` (đó là video mẫu #1); mỗi video mới là một file riêng trong `videos/`.

## Cấu trúc
- `index.html`, `style.css`, `app.js` – giao diện, hiệu ứng, âm thanh SFX (WebAudio). Có cả bố cục dọc và ngang (`body.land`).
- `quiz-data.js` – dữ liệu video mẫu #1. `videos/*.js` – dữ liệu các video khác (cùng schema, xem skill).
- `images/` – ảnh đáp án (PNG nền trong suốt; bản gốc nếu đã tách nền nằm ở `images/original/`). Thiếu ảnh → tự dùng emoji. Ảnh nền trắng đặc: `node tools/remove-bg.mjs`.
- `audio/` – nhạc nền + thoại (khai báo trong khối `audio` của file dữ liệu; script tự trộn, nhạc tự hạ khi có thoại).
- `tools/render.mjs` – script Puppeteer render MP4. `tools/virtual-clock.js` – đồng hồ ảo (render xác định, không giật).
- **Dạng video thứ 2 — ảnh zoom, chọn A/B/C** (Minecraft block...): `zoom.html` + `zoom-app.js` + `zoom-style.css` (dùng chung `style.css`,
  `tools/render.mjs`, đồng hồ ảo). Dữ liệu: `videos/minecraft-zoom-30.js` (10 phút, ngang là bản chính), `videos/minecraft-zoom-short.js`
  (Shorts 58s, 4 câu). Ảnh: `images/minecraft-blocks/<ten-kebab>.png`; thoại: `audio/video 2/` (xem `scripts/minecraft-zoom/minecraft-zoom-voice-list.md`,
  sinh bằng `node tools/voice-list.mjs <data.js...>`). Giao diện kiểu Minecraft (font pixel trong `fonts/`, texture vẽ bằng canvas, mỗi vòng = một thế giới: Overworld/Caves/Desert/Nether/End). Thiếu ảnh → ô pixel màu giả. Tâm crop từng block chỉnh trong bảng `CROP` ở đầu file dữ liệu.
- **Dạng video thứ 3 — video giới thiệu sản phẩm XLINK HRM (tiếng Việt, 16:9, 30fps, 4:50)**: thư mục `xlink/` (`timeline.js` là nguồn thời gian + 41 clip lời đọc, `scenes/s1…s6`, `core.js`, `comps.js`, `boot.js`, `xlink-launch.js`, `tools/`). Brief: `source/xlink-hrm/XLINK_video_brief.md` (mục 11 = trạng thái); lời đọc/giọng/nhạc: `source/xlink-hrm/XLINK_voice_script.md`. Khác dạng quiz: nội dung tiếng **Việt**, không dùng skill make-quiz-video. Render: `node tools/render.mjs --page=xlink/index.html --data=xlink/xlink-launch.js --formats=landscape --fps=30 --crf=18`. Chưa có VO/nhạc: khi có file thoại chạy `node xlink/tools/vo-durations.mjs` rồi `check-timeline.mjs`; phụ đề SRT: `xlink/tools/xlink-srt.mjs`.
- **Dạng video thứ 4 — kể chuyện clip AI "What If Minecraft Came to Life?" (tiếng Anh, 24fps, ngang ~2:42 + Shorts 58s)**: `video3/` (`index.html`, `app.js`, `style.css`) + dữ liệu `videos/minecraft-real-world.js` (timeline tuyệt đối từng định dạng: `shots`, `labels`, `wipes`, `sfx`, `voice[].at`). Không dùng skill make-quiz-video, không có đáp án/timer. Nguồn: `source/video 3/` (5 ảnh PNG + 5 clip 640×360), thoại `audio/video 3/` (file `l11-herobrine-a.mp3` thực ra là l10 — công cụ tự ánh xạ), nhạc `audio/u_z2x0wum3cm-minecraft-run-music-394978.mp3`. Kịch bản: `scripts/minecraft-real-world/minecraft-real-world-*.md`. Sau khi đổi thoại: `node video3/tools/vo-timing.mjs`; đổi độ dài: `node video3/tools/build-music.mjs`. Chụp thử: `node tools/render.mjs --page=video3/index.html --data=videos/minecraft-real-world.js --fps=24 --formats=landscape --snap=20,48.8`; render: bỏ `--snap`. (`render.mjs --snap` tự dùng `__snapTo` nếu trang có.)
- **Dạng thứ 5 — sổ tay du lịch "Huế 2026" (tiếng Việt, A5 dọc, 12 trang → PDF)**: thư mục `hue2026/` (`handbook.html`, `style.css`, `export-pdf.mjs`). Nội dung gốc: `scripts/hue-2026/hue-2026-handbook.md` (+ `-kich-ban.md`, `-style.md` cho phim 6 phút, chưa làm). Đã dàn trang 01–07; còn 08–12. Ảnh đang là khung giữ chỗ `.photo`. Chụp kiểm tra: `node hue2026/export-pdf.mjs --snap=1,4`; xuất PDF: bỏ `--snap` → `out/hue-2026-handbook.pdf`.
- **Dạng thứ 6 — "Minecraft Brain Challenge" 18 câu, 3 thể loại (tiếng Anh, chỉ ngang 1920×1080, 5:00)**: thư mục `mixed/` (`index.html`, `app.js`, `style.css`) + dữ liệu `videos/minecraft-mixed-quiz.js`. Ba thể loại, mỗi loại một phong cách: `character` (đoán nhân vật, lưới che 5×5, xanh lam), `odd` (tìm ô khác, vàng cam), `memory` (nhớ block rồi tìm block biến mất, tím hồng); nền đổi theo vòng (cỏ/đá/End). Kịch bản + danh sách 8 file thoại: `scripts/minecraft-mixed-quiz/`; thoại `audio/minecraft-mixed-quiz/` (dùng lại q-/a- theo loại); nhạc `bluelike_u-3-cream-soda`. Ảnh nhân vật (pixel-art vẽ bằng code) + 5 ảnh block bị chỉnh tạo bởi `node mixed/tools/make-assets.mjs` (toạ độ chỉnh ở `mixed/tools/edits.json`) → `images/minecraft-characters/`, `images/minecraft-mixed/`; chép ảnh thật đè cùng tên là dùng được. Mask nhân vật chỉnh bằng `mask.open` trong dữ liệu. Chụp thử: `node tools/render.mjs --page=mixed/index.html --data=videos/minecraft-mixed-quiz.js --formats=landscape --fps=10 --snap=21,43,53`; render: bỏ `--snap` (khuyên `--fps=30`). **Bản Shorts 55,3s (4 câu: Creeper / TNT-TMT / nhớ block / Skeleton)**: `videos/minecraft-mixed-quiz-short.js` + `mixed/portrait.css` (bố cục dọc, chỉ bật khi `?format=shorts`, chừa đáy 380px); thoại riêng `short-hook.mp3`, `short-outro.mp3` cắt từ hook/outro; timing theo thể loại trong `timing` (số hoặc `{character, odd, memory}`), `hook.cues`, `outro.cues`. Render: `node tools/render.mjs --page=mixed/index.html --data=videos/minecraft-mixed-quiz-short.js --formats=shorts --fps=30`. Không dùng skill make-quiz-video.
- **Dạng thứ 7 — music visualizer "Violent Storm" (nhạc + lời tiếng Anh, 1920×1080 60fps, 3:15)**: thư mục `music/` (xem `music/README.md`): nền = clip 10s lặp (`images/music/violent-storm/loop/`), mưa/glow phản ứng theo `features.json`, lời theo `lyrics.json` (hiện toàn `draft`, từ ASR faster-whisper, bản thu hát lặp verse/chorus nhiều hơn lời đã dán). Brief: `scripts/music-visualizer/violent-storm/`. Preview: `node music/tools/serve.mjs`; chụp: `node music/tools/render.mjs --snap=...`; clip: `--from=27 --to=42`; render toàn bài (~31 phút): bỏ tham số. Không dùng skill make-quiz-video.
- `README.md` – hướng dẫn dùng cho chủ kênh.

## Lệnh
- `npm install` (một lần)
- `node tools/render.mjs --data=videos/<ten>.js --snap=1.5,6,10,40` – chụp PNG kiểm tra bố cục (nhanh, nên luôn chạy trước)
- `node tools/render.mjs --data=videos/<ten>.js` – render 2 MP4 vào `out/` (~5 phút mỗi định dạng cho video 43s)
- `node tools/render.mjs --data=videos/<ten>.js --audio-only` – chỉ dựng/ghép âm thanh (nhanh) -> `out/<ten>_mix.wav`
- Dạng zoom: thêm `--page=zoom.html`, ví dụ `node tools/render.mjs --page=zoom.html --data=videos/minecraft-zoom-30.js --formats=landscape --snap=25,32.5`
- Render bị ngắt giữa chừng (Chrome/máy chết): chạy LẠI ĐÚNG LỆNH, script tiếp tục từ đoạn dở (đoạn lưu ở `out/*.parts-*/`, tự xoá khi xong).
- Tuỳ chọn: `--formats=shorts|landscape`, `--limit=N`, `--fast`, `--no-sfx`, `--no-voice`, `--no-music`, `--crf=N`

## Quy tắc
- Render đầy đủ rất lâu: chỉ chạy khi người dùng yêu cầu; mặc định hướng dẫn họ tự chạy lệnh.
- Dọn file `out/snap_*.png` sau khi kiểm tra xong.
- Không hứa chuyện bản quyền: ảnh nhân vật là tài sản của nhà phát triển game, nhắc người dùng dùng ảnh gameplay tự chụp
  / ghi nguồn / ghi "fan-made, not affiliated".
- Không bịa thông tin game (tên pet, độ hiếm...). Nếu không chắc đáp án có thật không, hỏi lại hoặc đánh dấu cần kiểm tra.
