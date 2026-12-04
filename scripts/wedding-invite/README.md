# Thiệp mời cưới động — demo (9:16, 24s)

Skill: `make-wedding-invite` · Mã: `labs/invite/` · Nguồn thô: `source/Wedding Invitation/` (ảnh 1–6.png + nhạc) · Nhạc dùng: `audio/invite/wedding-music.mp3`

## Trạng thái
| Hạng mục | Tình trạng |
|---|---|
| Hình (cửa, phong cảnh, vọng đình, cặp đôi, phong thư) | Xong, đã chụp thử các mốc chính |
| Chữ tiếng Việt (Cormorant Garamond + Be Vietnam Pro) | Xong; đủ 146 ký tự có dấu đã kiểm glyph |
| Nhạc | Có nhạc nền (60s, ~110 BPM), cắt 24s, fade vào 1.4s / ra 3.2s. **Chưa kiểm tra quyền sử dụng trên Instagram.** |
| SFX | Tổng hợp, không cao độ (nứt dấu sáp, hơi gió, lấp lánh) |
| Âm lượng | -13.3 LUFS, đỉnh -1.1 dBFS |
| Render đầy đủ | Chưa chạy (người dùng tự chạy, lệnh trong skill) |

## Cần xác nhận / thay trước khi dùng thật
- **Mọi thông tin sự kiện là giả** (tên Minh Anh & Gia Huy, 20/12/2026 17:30, Sảnh Rose Garden, địa chỉ, SĐT 0900 000 000, hạn RSVP 01/12): sửa trong `labs/invite/invite-demo.js`.
- Nguồn và giấy phép của bộ ảnh minh hoạ (chưa biết); quyền dùng nhạc `prettyjohn1-wedding-487335.mp3`.
- Ảnh 6.png bị cắt thẳng ở hai bên (đã làm mềm bằng alpha); ảnh cặp đôi có vài đốm đỏ nhỏ ở vai/tay cô dâu (nét màu nước gốc).

## Hạn chế đã biết
- Ảnh gốc 1080×1920 = độ phân giải đầu ra, nên chuyển động tiến máy (dolly) bị giới hạn ≤ ~1.12×.
- Cửa là một mẫu lặp hai nửa; dấu sáp là một phần của ảnh, vỡ bằng cách cắt đôi theo trục giữa.
- Chỉ có khổ 9:16. Khổ 4:5 (feed) chưa làm.
