# AGENTS.md — hướng dẫn cho mọi AI coding agent (Codex, Claude Code, Cursor, ...)

Dự án: video HTML/CSS/JS → MP4 (Puppeteer + ffmpeg, đồng hồ ảo). Người dùng nói tiếng Việt, hãy trả lời bằng tiếng Việt.

**Bước 1: đọc `CLAUDE.md` ở gốc repo.** Đó là nguồn chính cho cấu trúc thư mục, lệnh chung và quy tắc. Không chép lại ở đây để tránh lệch nội dung.

## "Skill" là gì trong repo này
Mỗi skill là một file hướng dẫn Markdown tại `.claude/skills/<tên>/SKILL.md` (kèm file phụ trong cùng thư mục nếu có).
Agent không có cơ chế gọi skill riêng thì làm như sau: **mở file SKILL.md tương ứng, đọc hết, rồi làm theo từng bước** như một quy trình.
Bỏ qua phần frontmatter (`name`, `description`, `argument-hint`) và mọi chỉ dẫn dùng công cụ riêng của Claude Code; thay bằng công cụ tương đương mình có (đọc/sửa file, chạy shell, hỏi lại người dùng bằng tin nhắn thường).

## Chọn skill theo yêu cầu
| Người dùng đưa... | Đọc file |
|---|---|
| Kịch bản/ý tưởng quiz trẻ em (đoán nhân vật, pet, block...; emoji / zoom / mixed) | `.claude/skills/make-quiz/SKILL.md` |
| Brief quảng cáo, TVC, launch video, motion graphic sản phẩm | `.claude/skills/make-promo-motion/SKILL.md` |
| Kịch bản tập kênh The Impossible Hour (bí ẩn, âm mưu, what-if), file thoại/tư liệu, sửa hình tập documentary | `.claude/skills/make-impossible-hour/SKILL.md` |
| Ý tưởng/brief video chưa rõ dạng, hoặc dạng hoàn toàn mới | `.claude/skills/new-video-format/SKILL.md` (sẽ chuyển sang 3 mảng trên hoặc `labs/`) |

Người dùng có thể nói "làm theo skill make-quiz", "dùng skill make-promo-motion"... → hiểu là mở đúng file ở bảng trên.

## Quy tắc quan trọng (tóm tắt từ CLAUDE.md, xem bản đầy đủ ở đó)
- Mỗi video mới là một file/thư mục riêng; **không sửa video/dữ liệu mẫu**.
- Luôn chụp thử trước: `node tools/render.mjs --page=<trang> --data=<dữ liệu> --snap=1.5,6,10`. Dọn `out/**/snap_*.png` sau khi kiểm tra.
- **Không tự render đầy đủ** (rất lâu); chỉ chạy khi người dùng yêu cầu, mặc định đưa lệnh cho họ tự chạy. Render bị ngắt thì chạy lại đúng lệnh cũ.
- Sửa code dùng chung (`tools/*`, `quiz/style.css`, engine `documentary/`) → chụp lại video mẫu của các mảng bị ảnh hưởng.
- Không bịa thông tin game/sản phẩm (tên, độ hiếm, giá, thông số); không chắc thì hỏi hoặc đánh dấu cần kiểm tra.
- Không hứa chuyện bản quyền; nhắc dùng ảnh tự chụp / ghi nguồn / "fan-made, not affiliated".
- Media nặng (`*.mp4`, `*.wav`, `*.mov`, `*.zip`, `*.rar`) và `out/` không đưa vào git.
- Đường dẫn dữ liệu/ảnh/âm thanh trong trang HTML luôn tính từ gốc repo.

## Môi trường
- Windows, shell chính PowerShell (cũng có Git Bash). Chạy `npm install` một lần trước khi render.
- Công cụ chính: `tools/render.mjs`, `tools/virtual-clock.js`, `tools/voice-list.mjs`, `tools/remove-bg.mjs`, `tools/serve.mjs`.

## Khi thêm/sửa skill
Sửa duy nhất tại `.claude/skills/`; `AGENTS.md` và `CLAUDE.md` chỉ trỏ tới, không chép nội dung skill. Nếu thêm skill mới, thêm một dòng vào bảng ở trên.
