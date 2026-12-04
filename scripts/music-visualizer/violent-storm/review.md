# VIOLENT STORM — trạng thái bàn giao

Định hướng hiện hành: nữ thành viên AI band toàn thân, quay lưng về camera như bản vách đá, đứng trên sân thượng nhìn xa ra thành phố LED và bão. Đầu và thân giữ hướng về thành phố, không nhìn lại camera. Xem [prompt ảnh và motion rooftop](hero-rooftop-prompts.md), [hai prompt identity](../../channel/ai-band-characters.md). Hero vách đá hiện có là tham khảo tư thế/bố cục; không tiếp tục animate ảnh đó. Chưa có file identity nữ được xác nhận hoặc hero rooftop trong workspace.

## Đã hoàn thành

- Kiểm tra MP3 bằng ffprobe, xác nhận file giải mã được bằng FFmpeg.
- Lưu lời nguyên văn và bản xuống dòng, chuẩn hóa hai ký tự Cyrillic nhìn giống Latin trong bản hiển thị; không sửa bản gốc.
- Phân tích ý nghĩa lời và đo RMS thô mỗi 10 giây. Không xác nhận đã nghe bài.
- Chọn concept, viết prompt Flow đầy đủ và brief triển khai.
- Đã nhận ảnh full, kiểm tra kích thước PNG 2752×1536 và lưu nguyên bản tại `images/music/violent-storm/hero.png`. Bố cục phù hợp, đủ pixel cho 1080p; chưa kiểm tra lyric overlay trên ảnh.
- Đã viết [prompt chuyển động nhẹ và chỉ dẫn loop](motion-prompts.md); chưa tạo hoặc duyệt clip.
- Người dùng thử tạo clip, Flow báo `Audio generation failed`. Đã bổ sung cách bật Return silent videos theo Google Help và prompt rút gọn để thử lại; chưa có kết quả retry.
- Kiểm tra UTF-8, liên kết tài liệu local và đối chiếu nội dung bản lời hiển thị với bản gốc đã chuẩn hóa.

## Còn cần thực hiện

| Việc | Phụ trách | Trạng thái |
|---|---|---|
| Chốt/lưu identity nữ | Người dùng, Google Flow | Đã có prompt, chưa có file được xác nhận |
| Tạo/chọn hero rooftop bằng hero-rooftop-prompts.md | Người dùng, Google Flow | Có prompt mới; chưa có ảnh |
| Kiểm tra tư thế quay lưng, tóc/trang phục, crop và vùng lời trên hero rooftop | Codex / Claude Code | Chờ ảnh mới |
| Thử motion tóc, LED, mây và kiểm tra loop | Người dùng / Claude Code | Có prompt mới, chưa có clip |
| Đo features đầy đủ, xác định cấu trúc theo audio | Claude Code | Chưa triển khai |
| Căn timestamp theo câu, nghe đối chiếu | Claude Code và người review có khả năng nghe | Chưa có timing |
| Xây HTML/Canvas và clip thử | Claude Code | Chưa triển khai |
| Kiểm tra hình/âm thanh cuối và render toàn bài theo yêu cầu | Claude Code | Chưa render |

Có hero vách đá cũ, chưa có hero rooftop, MP4 hoặc timestamp lyrics hoàn chỉnh. Không yêu cầu người dùng cấp thêm BPM/key để bắt đầu phần triển khai độc lập.

## Prompt giao Claude Code cho bài này

```text
Triển khai player và pipeline cho VIOLENT STORM theo:
scripts/music-visualizer/violent-storm/production-brief.md
scripts/music-visualizer/violent-storm/analysis.md
scripts/music-visualizer/violent-storm/art-direction.md
scripts/music-visualizer/violent-storm/hero-rooftop-prompts.md
scripts/music-visualizer/violent-storm/motion-prompts.md
scripts/music-visualizer/claude-code-handoff.md

Nguồn nhạc và lời đã có tại source/video music/.
Kiểm tra hero thực tế theo brief; nếu chưa có thì hoàn thành phần độc lập
và layout preview, ghi rõ đang dùng placeholder.
Làm phân tích tín hiệu, timeline lời và preview 1080p60;
giữ những cue chưa xác minh ở trạng thái draft và báo trong review.
Không tự render toàn bài trong yêu cầu chỉ triển khai/preview này.
Bàn giao lệnh preview/render hoạt động thực tế và kết quả clip thử.
```
