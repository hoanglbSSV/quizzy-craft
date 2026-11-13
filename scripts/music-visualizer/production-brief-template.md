# Production brief — <Tên bài>

> Đây là mẫu chưa điền, không phải dữ liệu của một bài nhạc thật. Thay mọi `<...>` bằng nội dung cụ thể; nếu chưa xác định được, ghi `TBD` cùng người xử lý. Không chuyển timestamp ví dụ thành timestamp thật.

## 1. Trạng thái và đầu vào

| Trường | Nội dung |
|---|---|
| Slug / phiên bản brief | <slug / phiên bản> |
| MP3 gốc | <đường dẫn> |
| Lời gốc / ngôn ngữ | <đường dẫn / ngôn ngữ> |
| Thời lượng audio đã đo | <giây / công cụ đo> |
| Phân tích nhạc | <đã nghe / chỉ có phép đo / chưa có dữ liệu> |
| Art thực tế | <đường dẫn hoặc đang chờ tạo từ prompt> |
| Timing lời | <chưa căn / tự động chưa kiểm / đã rà soát> |
| Sẵn sàng | <art preview / sync review / render toàn bài> |

Mọi thời gian dưới đây là giây, tính từ đầu bản MP3 gốc. Nếu đổi audio, phải kiểm tra lại timeline và cache phân tích.

## 2. Tóm tắt sáng tạo

- Ý nghĩa trung tâm và cảm xúc: <2–4 câu dựa trên lời>.
- Tính chất âm nhạc: <dữ liệu xác minh được; phân biệt số đo và nhận định>.
- Concept được chọn: <một câu mô tả hình ảnh cụ thể>.
- Lý do phù hợp: <liên hệ với câu/đoạn trong bài>.
- Motif xuyên suốt: <một hoặc hai yếu tố>.

## 3. Art direction

| Thành phần | Chỉ định |
|---|---|
| Chủ thể / bối cảnh | <mô tả cụ thể> |
| Phong cách / chất liệu | <mô tả cụ thể> |
| Bố cục và focal point | <vị trí tương đối hoặc tọa độ trên 1920×1080> |
| Ánh sáng / thời điểm | <hướng sáng, độ tương phản> |
| Palette | <3–5 mã HEX và vai trò> |
| Vùng lời | <x, y, width, height; tránh mặt và chi tiết quan trọng> |
| Vùng cần giữ yên | <chủ thể / đường chân trời / chi tiết> |
| Chuyển động art | <hướng pan, giới hạn zoom, chu kỳ> |
| Asset phụ thực sự cần | <không có / layer cụ thể và nguồn tạo> |

Safe area mặc định cho chữ: 96 px hai bên, 72 px trên và dưới. Font 52–64 px tại 1080p là điểm bắt đầu; kiểm tra câu dài và độ đọc trên màn hình điện thoại rồi điều chỉnh. Font phải có đủ ký tự ngôn ngữ bài hát.

### Prompt Flow

Prompt cuối phải là đoạn tiếng Anh đã điền đầy đủ, không yêu cầu công cụ tự biết lời bài hát hoặc tên kênh tham khảo.

```text
Create a cinematic 16:9 landscape illustration for a music lyric video.
Subject: <specific subject, appearance, pose and emotion>.
Setting: <specific environment and time of day>.
Composition: <subject placement, focal point and depth>; keep <precise region>
uncluttered and low contrast for lyrics added later.
Lighting: <direction, quality and contrast>.
Palette: <named colors and HEX values>.
Visual medium and texture: <specific description>.
Mood: <emotion supported by the song>.
Keep fine detail around <focal area> and quieter detail around <lyric area>.
Deliver a clean still image, preferably 3840 by 2160 pixels.
No lettering, subtitles, logos, watermarks, borders or dense baked-in particles.
```

Nội dung cần tránh thêm cho bài này: <chi tiết sai ý, sai bối cảnh, bố cục cần loại>.

Prompt sửa ảnh sau khi xem kết quả: <chỉ viết khi có ảnh; chỉ rõ vùng và thay đổi>.

Tiêu chí chọn ảnh: đúng concept; chủ thể không lỗi rõ rệt; vùng lời đủ trống; crop/zoom không lộ mép; độ phân giải thực tế đủ lớn. Ghi file được chọn và kích thước thực tế.

## 4. Cấu trúc và tiến triển hình ảnh

| Section ID | Start–end (giây) | Vai trò âm nhạc | Diễn biến cảm xúc | Thay đổi hình ảnh |
|---|---|---|---|---|
| <ID> | <TBD nếu chưa đo> | <intro / verse / chorus / bridge / outro> | <mô tả> | <hạt, ánh sáng, camera, chuyển tiếp> |

Không tự gán verse/chorus chỉ dựa vào cách xuống dòng. Cường độ thay đổi theo từng phần nhưng giữ art và bố cục nhất quán. Chuyển tiếp thường 0,8–2 giây; điều chỉnh theo bài và không thêm thời gian ngoài audio.

## 5. Hiệu ứng và liên kết với âm thanh

Chọn tối đa hai loại hạt chính và một lớp khí quyển. Xóa các hàng không dùng; điền giá trị cụ thể cho bài.

| Lớp | Hình thức / vùng xuất hiện | Tín hiệu điều khiển | Giới hạn / làm mượt |
|---|---|---|---|
| Hạt chính | <loại, hướng, kích thước, vùng tránh lời> | <energy / bass / không reactive> | <mật độ nền, trần số hạt, opacity, attack/release> |
| Hạt nhấn | <đợt phát hoặc quỹ đạo> | <onset đã phát hiện / mốc biên tập> | <cooldown và trần số lượng> |
| Ánh sáng | <vùng glow phù hợp nguồn sáng trong art> | <bass hoặc energy> | <biên độ, attack/release> |
| Khí quyển | <sương / bụi / không có> | <chuyển động chậm theo thời gian> | <opacity và tốc độ> |
| Camera | <pan/zoom cụ thể> | <thời gian / section envelope> | <scale nhỏ nhất/lớn nhất, không lộ mép> |

Mốc kỹ thuật để Claude hiệu chỉnh: energy = RMS envelope; bass 30–180 Hz, mid 180–2000 Hz, high 2000–10000 Hz, giới hạn theo Nyquist. Chuẩn hóa theo toàn bài hoặc phân vị có ghi rõ, clamp về [0,1], tránh khuếch đại nhiễu ở đoạn im lặng. Không gọi high-band energy là vocal detector. Không gọi bass peak là beat chắc chắn nếu chưa kiểm tra.

Tránh chữ rung theo bass. Chừa không gian đọc lời; giới hạn bloom và độ chớp, không dùng flash trắng toàn khung như hiệu ứng mặc định. Các giá trị trên là gợi ý thiết kế, không phải kết quả đo của bài.

## 6. Lời hát và timing

- Hiển thị: <theo câu / karaoke từng từ đã căn>.
- Font local / weight / size: <file font, thông số>.
- Màu thường / active / shadow: <HEX và thông số>.
- Căn chữ và vùng: <tọa độ, tối đa hai dòng, xử lý câu dài>.
- Cách vào/ra: <fade nhẹ; duration và quy tắc khi hai câu sát nhau>.
- Instrumental: <ẩn lời hoặc chỉ hiện tên bài ở mốc cụ thể>.
- Câu lặp / bè chồng / ad-lib: <cách xử lý rõ cho bài>.
- Offset tổng: <giây; mặc định 0, chỉ đổi khi có bằng chứng lệch>.

Hợp đồng mỗi cue trong `lyrics.json`: `id`, `start`, `end`, `text`, `sectionId`, `status` (`draft` hoặc `verified`); tùy chọn `words` với `start`, `end`, `text`. Khoảng hiện là `[start, end)`. Chỉ dùng `words` khi timestamp từng từ tồn tại. Ghi nguồn timing và chỗ cần rà soát trong `review.md`.

Mục tiêu review do dự án đặt: phần lớn câu vào trong ±150 ms so với điểm hát bắt đầu; kiểm tra cả điểm kết câu và nốt ngân. Đây là tiêu chí mong muốn cần nghe đối chiếu, không phải độ chính xác đã bảo đảm của alignment tự động.

## 7. Xuất video

| Thành phần | Yêu cầu |
|---|---|
| Hình | 1920×1080, 60fps cố định, progressive |
| MP4 chính | H.264, yuv420p, faststart; CRF 18 làm điểm bắt đầu |
| Audio MP4 | AAC stereo, 48 kHz, 256–320 kbps; giữ nội dung và tốc độ bản gốc |
| WebM | Chỉ xuất khi yêu cầu; VP9 + Opus, kiểm tra bằng công cụ thực tế |
| Thời lượng | Theo audio đã đo; `N = ceil(duration × 60)` khung, sai khác cuối tối đa một khung và dung sai codec |
| Chỉnh nhạc | Không tự thêm SFX, loop, ducking, normalize hoặc fade nhạc; nếu cần phải ghi riêng trong brief |
| Phụ đề ngoài | <có/không SRT; timing theo câu từ cùng nguồn lyrics.json> |
| Đích | `out/music/<slug>/` |

## 8. Kiểm tra và việc còn thiếu

- [ ] File audio/lời/art thực tế tồn tại; nguồn timing khớp đúng bản nhạc.
- [ ] Đã kiểm tra ảnh ở câu dài nhất, chorus và cao trào; chữ đọc rõ.
- [ ] Đã nghe kiểm tra timing đầu, giữa, cuối bài và các cue bị đánh dấu; không có drift tích lũy.
- [ ] Không dùng cue `draft` trong bản final mà không báo rõ.
- [ ] Clip thử 1080p60 thể hiện đủ hạt, lời và phản ứng âm thanh.
- [ ] Render có đúng số frame, kích thước, codec, audio stream; không chỉ kiểm tra trường FPS.
- [ ] Seek cùng timestamp cho kết quả nhất quán trong cùng môi trường render.
- [ ] Báo cáo ghi thời lượng video/audio, số khung, thời gian render và vấn đề còn lại.

Điểm chưa giải quyết / người phụ trách: <liệt kê cụ thể; nếu không có ghi không có>.
