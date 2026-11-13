# VIOLENT STORM — trạng thái bàn giao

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
| Tạo/chọn hero bằng prompt trong art-direction.md | Người dùng, Google Flow | Đã có, đã lưu vào workspace |
| Kiểm tra crop và vùng lời trên ảnh thực tế | Codex / Claude Code | Bố cục phù hợp; chờ screenshot có lyrics |
| Thử clip cinemagraph và kiểm tra loop nếu chọn nền động | Người dùng / Claude Code | Có prompt, chưa có clip |
| Đo features đầy đủ, xác định cấu trúc theo audio | Claude Code | Chưa triển khai |
| Căn timestamp theo câu, nghe đối chiếu | Claude Code và người review có khả năng nghe | Chưa có timing |
| Xây HTML/Canvas và clip thử | Claude Code | Chưa triển khai |
| Kiểm tra hình/âm thanh cuối và render toàn bài theo yêu cầu | Claude Code | Chưa render |

Có hero ảnh tĩnh; chưa có MP4 hoặc timestamp lyrics hoàn chỉnh trong gói bàn giao này. Không yêu cầu người dùng cấp thêm BPM/key để bắt đầu triển khai.

## Prompt giao Claude Code cho bài này

```text
Triển khai player và pipeline cho VIOLENT STORM theo:
scripts/music-visualizer/violent-storm/production-brief.md
scripts/music-visualizer/violent-storm/analysis.md
scripts/music-visualizer/violent-storm/art-direction.md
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
