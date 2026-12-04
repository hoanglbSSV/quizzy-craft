# Bàn giao triển khai cho Claude Code

Đây là chỉ dẫn triển khai cho dòng video nhạc mới. Đọc cùng brief đã điền của từng bài. Tài liệu này chưa phải renderer hoạt động và không phải yêu cầu render ngay.

## Prompt dùng khi giao việc

```text
Triển khai music visualizer Static Art + Particle Effects + Synced Lyrics.

Đọc:
- scripts/music-visualizer/README.md
- scripts/music-visualizer/claude-code-handoff.md
- scripts/music-visualizer/<slug>/production-brief.md
- analysis.md, art-direction.md, review.md cùng thư mục nếu có.

Dùng đúng MP3, lời và art được chỉ định. Ngôn ngữ lyrics theo bài hát;
không áp quy tắc tiếng Anh hoặc schema hỏi/đáp của video quiz vào video nhạc.
Xây player/renderer trong labs/music/, giữ nội dung từng bài ở data/<slug>/.
Tạo dữ liệu phân tích và timing còn thiếu bằng công cụ thực tế; ghi phương pháp,
giới hạn và cue chưa xác minh. Không bịa timestamp hoặc chia đều lời theo thời lượng.

Làm preview có play/pause/seek và xuất khung kiểm tra, rồi clip thử 15–30 giây.
Nếu yêu cầu hiện tại đã bao gồm xuất bản toàn bài và mọi kiểm tra đạt,
tiếp tục render; nếu chỉ yêu cầu triển khai/preview thì bàn giao lệnh render cụ thể.
Đọc quy định workspace hiện có về việc render toàn bộ.

Bàn giao: source, dữ liệu bài, lệnh chạy thực tế, preview/clip thử,
render-report và danh sách vấn đề còn lại. Không báo đã duyệt lyric sync
nếu chỉ kiểm tra JSON hoặc ảnh chụp.
```

## 1. Đọc hệ thống hiện có trước khi tái sử dụng

Workspace có `tools/render.mjs`, `tools/virtual-clock.js`, Puppeteer và FFmpeg. Renderer hiện đọc các hook quiz như `__quizReady`, `__quizTotalSeconds`, `QUIZ_DATA.audio`, `__quizTimeline`, `__quizPlay`; không coi trang Canvas bất kỳ là tương thích sẵn.

Đánh giá tái sử dụng cơ chế chụp frame, encode, chia đoạn và resume. Có thể viết adapter hoặc renderer riêng trong `labs/music/tools/`; chọn cách ít ảnh hưởng các video hiện có. Không tự sửa file quiz mẫu, asset hoặc audio của các dự án khác. Không cần áp dụng skill make-quiz-video cho dạng nhạc.

## 2. Hợp đồng player và dữ liệu

Giao diện đề xuất, Claude có thể điều chỉnh nếu ghi rõ trong README triển khai:

- `ready`: chỉ hoàn tất sau khi font, ảnh, dữ liệu bài đã tải/giải mã xong.
- `renderAt(t)`: dựng toàn bộ khung tại giây `t`, không cần audio phát và không phụ thuộc số lần gọi trước đó.
- `duration`, `fps`, `seed`: đọc từ manifest, có kiểm tra hợp lệ.
- Player play/pause/seek sử dụng cùng timeline, lấy mốc từ audio khi phát.
- Render offline gọi `renderAt(n / fps)` rồi chụp đúng một khung.

Lưu ý particle simulation: PRNG có seed vẫn chưa đủ để seek bất kỳ timestamp. Dùng quỹ đạo xác định từ seed + ID + thời gian sinh, hoặc mô phỏng với bước cố định và checkpoint/replay. Smoothing audio nên tính trước khi render để gọi nhảy thời gian không làm đổi kết quả.

`manifest.json` ghi ít nhất: schemaVersion, slug, audio path/hash, art path/hash, duration, kích thước/fps, seed, đường dẫn dữ liệu, trạng thái timing. Các đường dẫn asset tính từ workspace root và được loader chuẩn hóa, không phụ thuộc vị trí trang HTML. Hash dùng để phát hiện cache cũ khi nguồn đổi.

`sections.json`: ID, start, end, nhãn, envelope/preset hiệu ứng nếu cần. Các đoạn chia cấu trúc bài không chồng nhau ngoài trường hợp được khai báo rõ.

`features.json`: ghi phiên bản thuật toán, sample rate, window/hop, tần số feature, định nghĩa dải tần, cách chuẩn hóa; dữ liệu `time`, `energy`, `bass`, `mid`, `high` và onset tùy chọn. Tần số feature có thể khác 60Hz, phải định nghĩa cách nội suy đến thời gian khung. Tính một lần từ decoded PCM, không cố điều khiển AnalyserNode realtime bằng đồng hồ ảo của Puppeteer.

`lyrics.json`: theo hợp đồng trong brief. Kiểm tra số hữu hạn, `0 <= start < end <= duration`, text không rỗng, ID duy nhất; các cue chính không chồng nhau trừ trường hợp bè/chồng đã được brief cho phép. Giữ thứ tự lyric, Unicode và các lần lặp. SRT dùng cùng nguồn, không phải một timeline độc lập.

Nếu dùng vocal separation/alignment, kiểm tra dependency và model thực tế trước. Cần tải model hoặc gửi file lên dịch vụ bên ngoài thì nêu rõ phương thức; không tự coi API key hoặc dịch vụ có phí là đã có sẵn. Luôn có cách sửa timestamp thủ công. Không hứa rằng speech alignment sẽ xử lý đúng mọi đoạn hát/ngân/bè.

## 3. Render và hiệu năng

Canvas nên cache art, gradient và sprite; tái dùng particle objects, tránh tạo bộ nhớ liên tục, tránh blur/bloom toàn màn hình mỗi frame. Nếu dùng lớp glow độ phân giải thấp, kiểm tra chất lượng cuối ở 1080p.

Dùng asset/font local và chờ tải xong; ưu tiên local HTTP server khi fetch dữ liệu để tránh vấn đề file URL/CORS. Không phụ thuộc CDN trong render.

Preview có thể chạy Web Audio, nhưng xuất offline phải dùng feature đã lưu. Ghi realtime bằng MediaRecorder là lựa chọn phụ; kiểm tra MIME/codec khả dụng thay vì mặc định trình duyệt nào cũng xuất MP4. Stream Canvas chỉ cung cấp hình; nếu ghi realtime có tiếng phải ghép audio track thực tế vào stream.

Ghép bản nhạc gốc từ mốc 0 với hình đã encode, kiểm tra encoder delay/timestamp và độ dài cuối. Không dùng logic trộn nhạc nền/ducking của quiz cho bản nhạc hoàn chỉnh. Không tự đổi tốc độ hoặc tăng giảm âm lượng nguồn.

Ghi nhận số frame `ceil(duration × 60)`, frame rate cố định và timestamps. Một file khai báo 60fps vẫn có thể chứa các frame lặp do capture hụt; khi ghi realtime phải kiểm tra cả chuyển động thực tế và số frame. Với offline, log một lần capture thành công cho mỗi chỉ số frame.

Nếu hỗ trợ resume, cache key phải bao gồm audio, art, dữ liệu, font, code/config render, seed và FPS. Thay một yếu tố thì không nối các đoạn từ bản cũ.

## 4. Hoàn thành bàn giao

Trước bản final: kiểm tra cue có timing thiếu, asset lỗi, font thiếu ký tự, khung cuối, seek, vùng lời và nhạc cuối bài. Kiểm tra tự động không thay thế nghe/nhìn; ghi đúng phần nào đã được kiểm tra bằng công cụ và phần nào còn cần review.

Không cam kết tốc độ render trước benchmark. Với clip thử, ghi máy/cấu hình, thời lượng clip, thời gian xử lý phân tích, thời gian render và peak memory nếu đo được. Bàn giao lệnh thực sự đã dùng; không ghi lệnh dự kiến như thể đã chạy thành công.
