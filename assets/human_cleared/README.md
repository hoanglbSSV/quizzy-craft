# `assets/human_cleared/`

Thư mục tùy chọn chứa các clip/tư liệu Lớp 1 mà chủ kênh đã tự xác minh bản quyền (CC0 / CC-BY / Zitatrecht) từ trước.

- Nếu có sẵn file liên quan đến tập đang dựng ở đây, AI sẽ ưu tiên sử dụng và xử lý kỹ thuật trực tiếp (cắt ngắn 2–4 giây cho Shorts / 3–6 giây cho video dài, tắt 100% âm thanh gốc, crop đúng khung hình, zoom nhẹ).
- Nếu thư mục trống hoặc không có file của tập đó, AI **chủ động tự tìm kiếm** trên Wikimedia Commons, Pexels, Pixabay và phương án ảnh thật siêu nét theo quy tắc tại [`.claude/skills/footage-selection.md`](../../.claude/skills/footage-selection.md) — không mặc định đẩy việc tìm clip sang chủ kênh.
- Lưu ý: các file video/audio nặng (`*.mp4`, `*.mov`, `*.webm`, `*.mkv`, `*.wav`) được loại trừ tự động bởi `.gitignore`. Nên kèm file ghi chú nguồn/tác giả/giấy phép (nếu có) để AI ghi lại vào `sources.md` của tập.
