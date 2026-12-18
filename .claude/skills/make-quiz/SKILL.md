---
name: make-quiz
description: 'Làm video quiz cho kênh trẻ em (nội dung tiếng Anh, Shorts 9:16 và/hoặc ngang 16:9) từ kịch bản/ý tưởng người dùng. Ba dạng có sẵn trong quiz/ - (1) emoji: 3 emoji gợi ý → lật thẻ đáp án; (2) zoom: ảnh phóng to thu dần → chọn A/B/C; (3) mixed: nhiều thể loại xen kẽ (nhân vật che lưới, tìm ô khác, trí nhớ). Dùng khi người dùng đưa kịch bản/ý tưởng quiz đoán nhân vật, pet, vật phẩm, block...'
argument-hint: <dán kịch bản quiz, hoặc chủ đề + dạng (emoji | zoom | mixed) + số câu>
---

# Quiz trẻ em (`quiz/`)

Người dùng nói tiếng Việt; **mọi chữ trong video là tiếng Anh**, hợp trẻ 5–14 tuổi. Render qua `tools/render.mjs` (đồng hồ ảo, hợp đồng chung: skill `new-video-format`).

## Chọn dạng rồi đọc đúng MỘT file tham chiếu
| Dạng | Khi nào | Trang | Mẫu dữ liệu | Đọc tiếp |
|---|---|---|---|---|
| **emoji** | đoán qua 3 emoji → lật thẻ; Shorts + ngang, 60fps, ~4 câu | `quiz/index.html` (+ `quiz/app.js`, `quiz/style.css`) | `videos/quiz-data.js` | [references/emoji.md](references/emoji.md) |
| **zoom** | ảnh phóng to → thu dần → chọn A/B/C; bản dài ngang ~10 phút hoặc Shorts ≤ 58s | `quiz/zoom.html` (+ `quiz/zoom-app.js`, `quiz/zoom-style.css`, dùng chung `quiz/style.css`) | `videos/minecraft-zoom-30.js`, `videos/minecraft-zoom-short.js` | [references/zoom.md](references/zoom.md) |
| **mixed** | nhiều thể loại xen kẽ (nhân vật che lưới 5×5 / ô khác biệt / nhớ block), theo vòng dễ→khó | `quiz/mixed/index.html` | `videos/minecraft-mixed-quiz.js`, `videos/minecraft-mixed-quiz-short.js` | [references/mixed.md](references/mixed.md) |

Không rõ dạng nào → đề xuất một dạng + lý do, hỏi một câu. Kịch bản cần cơ chế chưa có → nói rõ là sửa code (không chỉ dữ liệu), sửa trong `quiz/` và chụp lại cả video mẫu của dạng đó.

## Quy tắc chung cho mọi dạng
- **Mỗi video mới = một file `videos/<slug>.js`** (copy mẫu, slug chữ thường gạch ngang). Không sửa file mẫu.
- **Xác minh tên nhân vật/pet/block có thật** (wiki của game, WebSearch) trước khi đưa vào. Không chắc → hỏi hoặc ghi "cần kiểm tra". Không gọi "rarest/best" nếu không có nguồn. Không bịa độ hiếm/giá.
- Mỗi câu đúng **một** đáp án; lựa chọn gây nhiễu cùng nhóm; vị trí đáp án đúng xoay đều; độ khó tăng dần.
- Không dùng emoji Unicode ≥ 13 (Windows 10 không hiển thị). Font lấy từ `fonts/` (không tải mạng).
- Shorts **≤ 58s**; đáy 380px không đặt nội dung quan trọng.
- Ảnh: PNG nền trong suốt, vuông ≥ 800px, đặt trong `images/…`; nền trắng đặc → `node tools/remove-bg.mjs`. Nhắc bản quyền: ảnh gameplay tự chụp / ghi nguồn / "fan-made, not affiliated with <game>".
- Thoại/nhạc khai báo trong khối `audio` của file dữ liệu (`render.mjs` tự trộn + ducking). Danh sách thoại cho người thu: `node tools/voice-list.mjs videos/<slug>.js`. Thoại tràn cảnh → render in cảnh báo `!`; rút lời, không tăng tốc giọng.

## Kiểm tra trước khi render (luôn làm)
1. Chụp thử: `node tools/render.mjs --page=<trang> --data=videos/<slug>.js --formats=<shorts|landscape> --snap=<giây,...>` (mốc cụ thể từng dạng ở file tham chiếu; cảnh vừa bắt đầu gần trống → lấy muộn hơn ~0.8s). Đọc PNG trong `out/`, sửa, chụp lại; xong xoá `out/snap_*.png`.
2. Nghe thử mix: thêm `--audio-only` → `out/<slug>_mix.wav`; đo `ffmpeg -af volumedetect` ở cửa sổ có/không thoại.
3. Render đầy đủ: người dùng tự chạy — AI chỉ đưa lệnh, không tự render toàn bộ; AI chỉ nháp đoạn ngắn `--limit=20 --fast` khi cần; bị ngắt thì chạy lại đúng lệnh.

## Báo cáo cuối (tiếng Việt, ngắn)
File đã tạo + tổng thời lượng; điều tự suy ra / cần xác nhận; bảng ảnh còn thiếu (tên file | đáp án | từ khoá tìm); danh sách thoại; lệnh snap/render; metadata YouTube tiếng Anh (tiêu đề ≤ 70 ký tự, `#shorts` cho bản dọc, mô tả có "Fan-made quiz, not affiliated with <game>.", hashtag, nhắc chọn "Made for Kids").

Tài liệu kênh: `scripts/channel/` (playlist Minecraft, branding Quizzy Craft, `ideal-youtube.md` = ý tưởng/bảng cảnh gốc). Kịch bản từng video: `scripts/minecraft-*/`.
