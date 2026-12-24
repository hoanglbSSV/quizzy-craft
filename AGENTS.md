# AGENTS.md — hướng dẫn cho mọi AI coding agent (Codex, Claude Code, Cursor, ...)

Dự án: video HTML/CSS/JS → MP4 (Puppeteer + ffmpeg, đồng hồ ảo). Người dùng nói tiếng Việt, hãy trả lời bằng tiếng Việt.

**Bước 1: đọc `CLAUDE.md` ở gốc repo.** Đó là nguồn chính cho cấu trúc thư mục, lệnh chung và quy tắc. Không chép lại ở đây để tránh lệch nội dung.

## "Skill" là gì trong repo này
Quy trình gốc và các tài liệu kèm nằm trong `.claude/skills/<tên>/`. Codex nhận diện skill qua các file chỉ dẫn trong `.agents/skills/`, trỏ về quy trình gốc.
Khi không gọi được skill, **mở trực tiếp file `SKILL.md` trong bảng dưới, đọc nội dung và làm theo quy trình**. Dùng công cụ tương đương khi quy trình gọi tên công cụ riêng của Claude Code.

## Chọn skill theo yêu cầu
| Người dùng đưa... | Đọc file |
|---|---|
| Kịch bản/ý tưởng quiz trẻ em (đoán nhân vật, pet, block...; emoji / zoom / mixed) | `.claude/skills/make-quiz/SKILL.md` |
| Brief quảng cáo, TVC, launch video, motion graphic sản phẩm | `.claude/skills/make-promo-motion/SKILL.md` |
| Kịch bản tập kênh The Impossible Hour (bí ẩn, âm mưu, what-if), file thoại/tư liệu, sửa hình tập documentary | `.claude/skills/make-impossible-hour/SKILL.md` |
| Brief, dàn ý, kịch bản hoặc danh sách thoại WeltKompass (Shorts và phim tài liệu địa lý tiếng Đức), B-roll/VO đã chuẩn bị, sửa hình tập WeltKompass v2 *(cũng là nền tảng engine `documentary/` v2 dùng cho Tiefenblick Doku — đọc thêm `scripts/tiefenblick-doku/README.md`)* | `.claude/skills/make-weltkompass/SKILL.md` |
| Ý tưởng, kịch bản hoặc tư liệu Shorts động vật tiếng Đức cho Wilde Typen | `.claude/skills/make-wilde-typen/SKILL.md` |
| Video nguồn, kịch bản EDL hoặc yêu cầu dựng Short 9:16 tiếng Đức cho kênh Grenzgang Doku (`@GrenzgangDoku`) | `.claude/skills/make-grenzgang-doku/SKILL.md` |
| Ý tưởng/brief video chưa rõ dạng, hoặc dạng hoàn toàn mới | `.claude/skills/new-video-format/SKILL.md` (sẽ chuyển sang mảng phù hợp hoặc `labs/`) |
| Lên ý tưởng, viết mới, biên tập, review kịch bản, chọn chủ đề, chuyển thể DE→US hoặc soạn prompt sửa 0-credit cho 6 kênh (Wilde Typen, GRENZGANG DOKU, Zero Margin, WeltKompass, Tiefenblick Doku, Subsurface) | `.claude/skills/write-youtube-script/SKILL.md` |
| Tiêu đề, thumbnail, mô tả hoặc gói đăng YouTube cho video đã dựng | `.claude/skills/youtube-metadata/SKILL.md` |

Người dùng có thể nói "làm theo skill make-quiz", "dùng skill make-promo-motion"... → hiểu là mở đúng file ở bảng trên.

## Khi tiếp tục hoặc sửa video có sẵn
Đọc README hoặc ghi chú bàn giao hiện hành của video trong `scripts/<tên>/` hay thư mục dự án trước khi chọn mẫu hoặc áp dụng mặc định của skill. Dùng brief và kịch bản khách để đối chiếu yêu cầu và dữ kiện. Với thiết kế, timeline và VO đã chốt, ưu tiên yêu cầu mới nhất của người dùng, sau đó là quyết định hiện hành được ghi trong dự án, rồi mới đến mặc định của skill.

## Quy tắc quan trọng (tóm tắt từ CLAUDE.md, xem bản đầy đủ ở đó)
- Mỗi video mới là một file/thư mục riêng; **không sửa video/dữ liệu mẫu**.
- Luôn chụp thử trước: `node tools/render.mjs --page=<trang> --data=<dữ liệu> --snap=1.5,6,10`. Dọn `out/**/snap_*.png` sau khi kiểm tra.
- **Không tự render đầy đủ** (rất lâu); chỉ chạy khi người dùng yêu cầu, mặc định đưa lệnh cho họ tự chạy. Render bị ngắt thì chạy lại đúng lệnh cũ.
- **Bắt buộc xuất `.srt` khi bàn giao:** Mọi tập/video có thoại khi output kết quả đều phải xuất kèm file phụ đề `.srt` khớp timeline cuối (kể cả khi không burn phụ đề cứng lên video) và dẫn đường dẫn `.srt` trong bàn giao.
- Sửa code dùng chung (`tools/*`, `quiz/style.css`, engine `documentary/`) → chụp lại video mẫu của các mảng bị ảnh hưởng.
- Không bịa thông tin game/sản phẩm (tên, độ hiếm, giá, thông số); không chắc thì hỏi hoặc đánh dấu cần kiểm tra.
- Không hứa chuyện bản quyền; nhắc dùng ảnh tự chụp / ghi nguồn / "fan-made, not affiliated".
- Media nặng (`*.mp4`, `*.wav`, `*.mov`, `*.zip`, `*.rar`) và `out/` không đưa vào git.
- Đường dẫn dữ liệu/ảnh/âm thanh trong trang HTML luôn tính từ gốc repo.

## Môi trường
- Windows, shell chính PowerShell (cũng có Git Bash). Chạy `npm install` một lần trước khi render.
- Công cụ chính: `tools/render.mjs`, `tools/virtual-clock.js`, `tools/voice-list.mjs`, `tools/remove-bg.mjs`, `tools/serve.mjs`.

## Khi thêm/sửa skill
Sửa nội dung quy trình tại `.claude/skills/`. Nếu thêm skill dùng thường xuyên, thêm một dòng vào bảng ở trên và một file chỉ dẫn tương ứng trong `.agents/skills/` để Codex nhận diện. File chỉ dẫn chỉ chứa tên, mô tả để nhận diện và đường dẫn về skill gốc.
