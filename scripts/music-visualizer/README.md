# Quy trình: MP3 + lời hát → Art + Particles + Synced Lyrics

Trạng thái: thiết kế quy trình và tài liệu bàn giao; chưa có bài nhạc đầu tiên, chưa triển khai HTML hoặc render video.

Mục tiêu: mỗi bài có một gói chỉ đạo sáng tạo đủ rõ để Claude Code dựng video nhạc ngang 1920×1080, 60fps. Một ảnh chủ đạo, chuyển động chậm, hạt và ánh sáng phản hồi theo nhạc, lời xuất hiện đúng câu hát. Phong cách tham khảo là cấu trúc static art + particles + lyrics; hình ảnh cụ thể được thiết kế theo từng bài.

## 1. Phân công

| Người thực hiện | Trách nhiệm |
|---|---|
| Người dùng | Cung cấp MP3 và lời; nếu cần, tạo ảnh trong Google Flow bằng prompt được giao và lưu ảnh vào workspace. |
| Codex | Phân tích lời, tổng hợp đặc điểm âm nhạc từ dữ liệu thực tế, chọn concept, thiết kế art và chuyển động, viết prompt ảnh, lập brief và nêu những chỗ cần xác minh. |
| Claude Code | Phân tích tín hiệu/timing bằng công cụ, dựng HTML/Canvas, đồng bộ lời, làm preview, kiểm tra và render đầu ra theo brief. |

Khi có công cụ tạo ảnh phù hợp, Codex có thể tạo art. Nếu phiên làm việc không có khả năng tạo ảnh, bàn giao prompt đầy đủ để người dùng tạo trong Flow. Không xem ảnh đã tồn tại chỉ vì đã viết prompt.

## 2. Đầu vào tối thiểu

- Đường dẫn tới file nhạc gốc `.mp3`.
- Lời hát UTF-8, giữ đúng thứ tự, đoạn lặp và ngôn ngữ gốc. Chú thích `[Verse]`, `[Chorus]` nên để trên dòng riêng.
- Tên bài nếu đã có; thiếu thì dùng slug tạm.

Không bắt buộc người dùng tự cung cấp BPM, timestamps hoặc ý tưởng hình ảnh. Các thông tin bổ sung hữu ích: ảnh tham khảo, yêu cầu về nhân vật, nhận diện kênh, đoạn hát sai so với lời viết. Nếu có LRC/SRT thì dùng làm điểm khởi đầu và kiểm tra lại.

## 3. Cấu trúc mỗi bài

Đường dẫn sau tính từ gốc workspace; chỉ tạo thư mục của bài khi bắt đầu làm bài đó.

```text
source/music/<slug>/
  track.mp3                 nhạc gốc
  lyrics.txt                lời gốc do người dùng cung cấp
  references/               ảnh hoặc ghi chú tham khảo, nếu có

scripts/music-visualizer/<slug>/
  analysis.md               phân tích lời và nhạc, nguồn dữ liệu, độ chắc chắn
  art-direction.md          concept được chọn, bố cục, palette, prompt ảnh
  production-brief.md        brief đã điền từ mẫu
  review.md                 điểm cần xác minh và kết quả kiểm tra

images/music/<slug>/
  hero.png                  ảnh chính đã chọn
  layers/                   chỉ cần nếu thực sự tách parallax

labs/music/data/<slug>/           Claude Code tạo khi triển khai
  manifest.json             nguồn nhạc, art, seed, cấu hình xuất, trạng thái
  sections.json             các phần của bài, đơn vị giây
  features.json             năng lượng và dải tần theo thời gian
  lyrics.json               câu hát đã căn thời gian

out/music/<slug>/
  <slug>-1080p60.mp4
  <slug>-1080p60.webm        tùy chọn
  <slug>.srt                phụ đề theo câu, nếu yêu cầu
  render-report.json
```

`labs/music/` là vị trí triển khai đề xuất cho Claude Code, hiện chưa tồn tại theo quy trình này. Không dùng schema quiz để chứa bài nhạc.

## 4. Quy trình cho mỗi bài

### Bước 1 — Kiểm tra nguồn và phân tích

Codex đọc lời, xác định câu chuyện, người kể, hình ảnh ẩn dụ, cảm xúc, đoạn cao trào và motif hình ảnh. Giữ nguyên lời gốc; bản sửa để khớp tiếng hát phải được ghi riêng.

Với âm nhạc, cần dữ liệu từ file: thời lượng, đoạn có giọng/không giọng, cấu trúc, năng lượng, nhịp và nhạc cụ nổi bật nếu xác định được. BPM và key chỉ ghi khi có phép đo hoặc căn cứ nghe thực tế, kèm độ chắc chắn. Không suy ra âm điệu từ lời hoặc tên file.

Nếu Codex không có khả năng nghe trực tiếp trong phiên hiện tại, phải ghi rõ. Có thể phân tích tín hiệu bằng công cụ sẵn có hoặc yêu cầu Claude Code tạo báo cáo; không mô tả việc đo waveform/FFT như đã nghe và hiểu giai điệu. Concept ban đầu dựa trên lời được ghi là tạm cho đến khi đối chiếu nhạc.

### Bước 2 — Chọn concept và art

Đề xuất tối đa hai hướng ngắn gọn, chọn một hướng chính cùng lý do gắn với lời/nhạc. Một art chính cho toàn bài là mặc định; không tự mở rộng thành nhiều cảnh AI video.

Art direction phải có: chủ thể, bối cảnh, thời điểm, chất liệu hình ảnh, bố cục, ánh sáng, palette HEX, vị trí chừa lời, chi tiết nào được chuyển động và những gì cần giữ yên. Chọn hạt có ý nghĩa trong bối cảnh: bụi, than hồng, tuyết, mưa hoặc đom đóm; không mặc định bài nào cũng dùng lửa.

Prompt tạo ảnh viết bằng tiếng Anh, đủ dùng độc lập trong Flow. Có prompt chính, nội dung cần tránh và chỉ dẫn sửa ảnh. Không khẳng định giao diện Flow có trường negative prompt riêng; nếu không có thì ghép các ràng buộc vào prompt chính.

Yêu cầu ảnh: ngang 16:9, tối thiểu 1920×1080, ưu tiên 3840×2160 để có dư địa zoom; không chữ, không watermark, không hiệu ứng hạt dày có sẵn. Kiểm tra ảnh thực tế trước khi chốt bố cục lời. Nếu ảnh là một lớp phẳng, chỉ pan/zoom nhẹ; không hứa parallax tách chủ thể nếu chưa có layer/mask.

### Bước 3 — Đồng bộ lời

Mặc định hiển thị theo câu hoặc cụm hát, tối đa hai dòng. Highlight từng từ chỉ làm khi có timestamp từng từ đã được kiểm tra. FFT/BPM không cung cấp timestamp của lời.

Claude Code căn lời theo audio thực tế, dùng công cụ alignment phù hợp nếu có và rà soát chỗ không chắc. Tách vocal chỉ là phương án hỗ trợ khi bản mix khó căn; timestamp cuối phải đối chiếu với bản MP3 gốc. Không chia đều thời lượng bài theo số dòng lời.

Đoạn lặp phải có ID và timestamp riêng. Khoảng instrumental không hiển thị lời giả. Chưa có timing thì vẫn làm được layout và art preview, nhưng chưa đủ điều kiện xuất bản hoàn chỉnh.

### Bước 4 — Bàn giao brief

Điền [mẫu brief](production-brief-template.md) vào thư mục bài. Brief phải phân biệt rõ: kết luận đã xác minh, đề xuất sáng tạo và dữ liệu còn thiếu. Bàn giao cùng [chỉ dẫn cho Claude Code](claude-code-handoff.md).

### Bước 5 — Preview và hoàn thiện

Claude Code chụp các mốc đại diện: instrumental, verse, chorus, cao trào và câu dài nhất. Sau đó tạo clip thử 15–30 giây ở 1080p60, ưu tiên chỗ có câu hát và chuyển cường độ. Codex đánh giá bố cục, màu, chuyển động và độ dễ đọc từ ảnh/clip khi công cụ hỗ trợ; không xác nhận lyric sync chỉ bằng ảnh tĩnh.

Sửa các lỗi đã thấy rồi mới render toàn bài theo yêu cầu của người dùng. Ghi thời gian render và cấu hình máy của lần thử; không cam kết trước tốc độ hoặc phần trăm tiết kiệm so với phần mềm dựng phim.

## 5. Kiến trúc được đề xuất

- **Preview:** Canvas + Web Audio, thời gian lấy từ audio đang phát. Play/pause/seek phải giữ hình và lời cùng một mốc.
- **Xuất bản:** phân tích âm thanh một lần, lưu feature theo thời gian; vẽ khung `n` tại `t = n / 60`, hạt dùng seed cố định; encode bằng FFmpeg rồi ghép nhạc gốc.
- **Dữ liệu dùng chung:** preview ưu tiên đọc cùng features/timeline với bản xuất. AnalyserNode trực tiếp chỉ là chế độ thử nghiệm hoặc fallback; nếu khác thuật toán thì không cam kết hai chế độ giống hệt nhau.
- **Ghi realtime:** có thể dùng như đường xuất nhanh nếu máy đáp ứng. Phải kiểm tra mất khung hình, âm thanh và codec; `captureStream(60)` không tự tạo đủ 60 khung khác nhau mỗi giây.

Cơ sở API: [MDN về captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream) mô tả stream ghi realtime; [MDN về OfflineAudioContext](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext) mô tả xử lý audio ngoài thời gian thực. Lựa chọn render theo từng khung ở trên là đề xuất kiến trúc cho workspace này.

## 6. Cách bắt đầu một bài

Gửi yêu cầu theo mẫu sau; không cần điền phần tùy chọn nếu chưa có ý tưởng:

```text
Làm gói sáng tạo music visualizer cho bài này theo scripts/music-visualizer/README.md.
MP3: <đường dẫn>
Lời: <đường dẫn hoặc nội dung>
Tên bài: <nếu có>
Tham khảo / yêu cầu riêng: <tùy chọn>
Đầu ra: phân tích, art direction, prompt Flow và production brief cho Claude Code.
```
