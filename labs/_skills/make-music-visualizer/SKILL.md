---
name: make-music-visualizer
description: Làm music visualizer / lyric video cho một bài hát (MP3 + lời): nền là ảnh hoặc clip lặp, hạt/mưa/ánh sáng phản ứng theo năng lượng nhạc, lời đồng bộ theo timestamp từ ASR, 1920×1080 60fps. Dùng khi người dùng đưa bài nhạc (AI band, Suno...) và muốn video nhạc có lời. Mẫu "Violent Storm" trong labs/music/.
argument-hint: <đường dẫn MP3 + lời + ý tưởng hình ảnh>
---

# Music visualizer (labs/music/)

Đây KHÔNG phải dạng quiz: không dùng skill make-quiz-video, không có schema hỏi/đáp. Lời theo ngôn ngữ bài hát. Quy ước chung (xác định thời gian, chụp thử trước): skill `new-video-format`. Renderer riêng: `labs/music/tools/render.mjs` (không qua `tools/render.mjs`).

## Có gì sẵn
- Player/renderer: `labs/music/index.html`, `labs/music/player.js`, `labs/music/style.css`. Hợp đồng: `window.musicReady` (Promise), `window.renderAt(t)` (async, hàm thuần của thời gian; mưa/gain/glow tính từ seed + feature đã làm mịn trước).
- Dữ liệu mỗi bài ở `labs/music/data/<slug>/`: `manifest.json` (tên, MP3, art, video 1920×1080@60, seed), `features.json` (energy/bass/mid/high @100Hz), `lyrics.json` (cues `{id,start,end,text,sectionId,status:draft|verified,basis}`), `sections.json`, bản ASR thô `whisper-words.*.json`.
- Công cụ (`labs/music/tools/`): `prep-loop.mjs [slug]` (clip nguồn 10s → nền lặp: xoá watermark theo `art.loop.delogo`, crossfade `xfade`), `analyze.mjs` (features từ PCM), `transcribe.py` / `transcribe-windows.py` (faster-whisper, cần `pip install faster-whisper`), `build-lyrics.mjs` (bảng anchor → lyrics.json + sections.json), `serve.mjs` (preview), `render.mjs`.
- Tài liệu quy trình: `labs/music/README.md`, `scripts/music-visualizer/README.md` (phân công người/AI, cấu trúc thư mục), `production-brief-template.md` (mẫu brief), `claude-code-handoff.md`. Bài mẫu: `scripts/music-visualizer/violent-storm/` (analysis, art-direction, motion-prompts, production-brief, review, hero-rooftop-prompts).

## Quy trình cho bài mới
1. **Đầu vào tối thiểu**: MP3, lời UTF-8 (giữ thứ tự và đoạn lặp, `[Verse]`/`[Chorus]` ở dòng riêng), tên/slug. Không bắt người dùng đưa BPM/timestamp. Chưa có lời → hỏi, đừng bịa. Nhân vật/ban nhạc AI nhất quán: xem `scripts/channel/ai-band-characters.md`.
2. **Tạo thư mục bài**: `source/music/<slug>/` (track.mp3, lyrics.txt), `scripts/music-visualizer/<slug>/` (copy `production-brief-template.md` rồi điền: concept dựa trên lời, palette HEX, vùng lời, safe area 96px ngang / 72px dọc), `labs/music/data/<slug>/manifest.json` (copy manifest mẫu), `images/music/<slug>/`.
3. **Art**: nền chính là một ảnh hero 16:9 + (tuỳ chọn) clip chuyển động 10s lặp. Tạo bằng prompt (viết prompt tiếng Anh đầy đủ vào `art-direction.md` / `motion-prompts.md` cho Flow/Veo, người dùng tự tạo; không giả vờ đã có ảnh). Clip có watermark → `delogo` + `prep-loop.mjs <slug>`. Chủ thể giữ yên ở vùng lời; chuyển động art chậm (pan/zoom ≤ vài %).
4. **Phân tích**: `node labs/music/tools/analyze.mjs` (cần slug: sửa/đối số theo script) → `features.json`. Ghi phương pháp + độ chắc chắn vào `analysis.md`; phân biệt số đo và nhận định.
5. **Lời đồng bộ**: chạy ASR (`python labs/music/tools/transcribe.py medium.en`, ~8 phút CPU; model ~1,5GB lần đầu) → `node labs/music/tools/build-lyrics.mjs`. Bản thu hát thường lặp/thêm câu so với lời dán: cue theo bản thu, dòng không nghe thấy để vào `unplaced`. **Mọi cue là `draft` cho tới khi người dùng nghe duyệt**; không báo "đã duyệt sync" chỉ vì JSON/ảnh chụp. Không chia đều lời theo thời lượng.
6. **Preview + sửa timing**: `node labs/music/tools/serve.mjs` → mở URL; ↑/↓ chọn cue, **S** đặt start, **E** đặt end, **V** đổi draft/verified, **D** tải `lyrics.json` rồi chép đè vào `labs/music/data/<slug>/`. Cẩn thận: chạy lại `build-lyrics.mjs` ghi đè bản sửa tay.
7. **Chụp thử**: `node labs/music/tools/render.mjs --slug=<slug> --snap=1,36.5,140` → `out/music/<slug>/snap_*.png`. Kiểm: lời không đè mặt/chủ thể, câu dài xuống dòng đẹp, đọc được trên điện thoại (font 52–64px ở 1080p), glow/mưa không át lời. Xoá snap khi xong.
8. **Clip thử** `--from=27 --to=42`; sau khi người dùng đồng ý mới render toàn bài.
9. **Render toàn bài (người dùng tự chạy, ~31 phút cho 3:15 ở 60fps)**: `node labs/music/tools/render.mjs --slug=<slug>` → `out/music/<slug>/<slug>-1080p60.mp4` + `*.render-report.json`. Ngắt giữa chừng: chạy lại đúng lệnh. Tuỳ chọn: `--fps --crf=18 --part --fast --retries`.

## Lưu ý
- Script có thể mặc định slug `violent-storm`: luôn truyền `--slug=<slug>` hoặc đối số slug, kiểm tra từng tool trước khi chạy.
- Đổi audio → phải làm lại features và kiểm tra lại timeline lời.
- Báo cáo cuối: file/dữ liệu đã tạo, trạng thái từng phần (art thật hay chờ prompt, lời draft/verified), lệnh chạy thực tế, vấn đề còn lại. Nếu bài là sản phẩm AI band cho kênh, thêm metadata YouTube (tiêu đề, mô tả có lời, hashtag).
