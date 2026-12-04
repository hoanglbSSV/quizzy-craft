# Dạng zoom: ảnh phóng to → thu dần → chọn A/B/C (`quiz/zoom.html`)

Quy tắc chung, kiểm tra và báo cáo: `SKILL.md` của make-quiz. Phần dưới là riêng cho dạng zoom.

## Có gì sẵn
- Trang: `quiz/zoom.html` + `quiz/zoom-app.js` + `quiz/zoom-style.css` (dùng chung `quiz/style.css`, `tools/render.mjs`, đồng hồ ảo).
- Mẫu dữ liệu: `videos/minecraft-zoom-30.js` (30 câu, 5 vòng, ngang 1920×1080 là bản chính, 10:00) và `videos/minecraft-zoom-short.js` (4 câu trích, Shorts, 58s). **Không sửa hai file này**: copy ra `videos/<slug>.js`.
- Kịch bản/thoại mẫu: `scripts/minecraft-zoom/` (kịch bản 10 phút, danh sách thoại sinh bằng `tools/voice-list.mjs`).
- Ảnh: `images/minecraft-blocks/<ten-kebab>.png` (PNG nền trong suốt, thiếu → ô pixel màu giả để xem bố cục). Thoại: `audio/video 2/`. Nhạc: `audio/bluelike_u-9-popsicle-cute-bgm-274660.mp3`.
- Giao diện kiểu Minecraft (font pixel `fonts/`, texture vẽ bằng canvas 16×16, mỗi vòng = một thế giới: Overworld / Caves / Desert / Nether / End). Với game khác, các texture/`theme`/`world` này là của Minecraft → nếu đổi game phải sửa `rounds[].theme/world` và phần `mkTex` trong `quiz/zoom-app.js` (và báo người dùng đây là thay đổi code).

## Quy trình
1. **Đọc brief**; rút: chủ đề, số câu, số vòng, bản (dài/Shorts), danh sách đáp án + 2 lựa chọn gây nhiễu mỗi câu. Thiếu thì tự điền theo mẫu, ghi vào báo cáo.
2. **Chọn lựa chọn gây nhiễu hợp lý**: cùng nhóm, cùng màu/chất liệu (vd Dirt | Grass Block | Oak Log). Vị trí đáp án đúng xoay đều A/B/C (không dồn một chữ). Độ khó tăng theo vòng; `rounds[].areas` = diện tích ảnh hiển thị 3 bước, vòng khó thì crop nhỏ hơn (Easy 0.45/0.65/0.85 → Final 0.15/0.30/0.50). Bước cuối luôn là toàn ảnh.
3. **Xác minh** tên block/vật phẩm có thật (wiki game) trước khi đưa vào.
4. **Tạo `videos/<slug>.js`** (copy mẫu):
   - Bản dài dùng bảng `L = [vòng, đáp án, "A|B|C" (đúng thứ tự hiển thị), lời hỏi (= thoại q), lời đáp (= thoại a), màu giả]`; ảnh tự suy từ tên (`kebab`). Chỉnh tâm crop từng ảnh trong `CROP = { 'Tên': [x, y] }` (0..1) **sau khi có ảnh thật**, nên xem snap rồi chỉnh.
   - Bản Shorts liệt kê `questions` trực tiếp, **dùng lại cùng ảnh, cùng tâm crop, cùng thoại q/a** của bản dài; chỉ `hook`/`outro` có file thoại riêng (`short-hook.mp3`, `short-outro.mp3`).
   - `timing`: bản dài `{question:12, answer:6, countdownStart:2, round:5}` (đồng hồ 10s, zoom ra ở giây 6 và 9); Shorts `{question:8, answer:4, countdownStart:2, round:0}`. Câu có `answerSeconds` riêng thì ghi trong câu.
   - `hook.segments` (title/rules/demo/round) và `outro.segments` (score/tiers/end) ghi `dur`; Shorts chỉ 1 đoạn `title` + 1 đoạn `end` (tiêu đề dạng `YOUR SCORE: __ / {N}`).
   - `audio.voice[]`: `{scene, file, delay}` với scene = `hook1..`, `q1..qN`, `a1..aN`, `round2..5`, `outro1..3`. Delay: q 0.1, a 0.8 (Shorts 0.6/0.4), round 0.3.
   - `voiceText`: câu chữ cho các file thoại không phải q/a (hook, round, outro).
5. **Danh sách thoại cho người thu**: `node tools/voice-list.mjs videos/<slug>.js > scripts/<ten>/<ten>-voice-list.md`. Giới hạn chuẩn: q ≤ 2.0s, a ≤ 4.0s (Shorts ≤ 3.3s), hook/round/outro theo bảng trong file mẫu; **không tăng tốc giọng**, rút lời nếu dài. Render in cảnh báo `!` nếu thoại tràn cảnh.
6. **Danh sách ảnh cần có**: tên file kebab + nguồn gợi ý (wiki game), PNG nền trong suốt, vuông ≥ 800px; nền trắng đặc → `node tools/remove-bg.mjs`. Nhắc bản quyền: ảnh tự chụp / ghi nguồn / "fan-made, not affiliated".
7. **Chụp thử** (luôn, trước render):
   `node tools/render.mjs --page=quiz/zoom.html --data=videos/<slug>.js --formats=landscape --snap=<giây,...>`
   Chọn mốc: hook, một câu mỗi vòng ở 3 thời điểm (zoom 1, zoom 2, toàn ảnh) + cảnh đáp án, chuyển vòng, score/tiers/end. Công thức: câu i bắt đầu sau hook + (i-1)·(question+answer) + các round; xem chú thích đầu file mẫu. Cảnh vừa bắt đầu gần trống → lấy muộn hơn ~0.8s. Với Shorts: đáy 380px không có nội dung quan trọng. Xoá `out/snap_*.png` khi xong.
8. **Render (người dùng tự chạy)**: `node tools/render.mjs --page=quiz/zoom.html --data=videos/<slug>.js --formats=landscape` (hoặc `shorts`); nháp: `--limit=20 --fast`. Chỉ chạy khi được yêu cầu.

## Lỗi hay gặp
- Số câu không khớp số thoại/`round` → cảnh im lặng hoặc báo `không có cảnh "qN"`.
- Chọn crop mặc định giữa ảnh nên vài block (mặt bên, texture lặp) không đủ đặc trưng ở bước zoom đầu: chỉnh `CROP`.
- Ảnh có bóng/viền trắng → nhìn ra đáp án từ viền; tách nền sạch.
- Tổng thời lượng Shorts phải ≤ 58s: kiểm `hook + Σ(question+answer) + outro`.
- Hai bản (dài/Shorts) phải cùng tâm crop để dùng lại ảnh/thoại.

