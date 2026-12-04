# VIOLENT STORM — Production brief v2

> Định hướng đã chọn: một nữ thành viên AI band trên sân thượng giữa thành phố hiện đại có LED và bão. Dùng [prompt rooftop](hero-rooftop-prompts.md), giữ identity theo [nhân vật chung](../../channel/ai-band-characters.md). Hero vách đá cũ giữ làm hồ sơ, không dùng làm art final.

Trạng thái: đã có chỉ đạo và prompt hero rooftop; chưa có file identity nữ được xác nhận, hero mới hoặc clip nền đã duyệt. Chưa có timing lời đã xác minh. Claude Code phụ trách code, phân tích tín hiệu chi tiết, alignment và render. Không xuất bản final với timestamp phỏng đoán.

## 1. Nguồn và đầu ra

| Trường | Giá trị |
|---|---|
| Slug | `violent-storm` |
| Nhạc gốc | `source/video music/VIOLENT STORM MP3.mp3` |
| Lời nguyên văn | `source/video music/lyrics-original.txt` |
| Lời để hiển thị | `source/video music/lyrics-display.txt` — tiếng Anh |
| Phân tích | [analysis.md](analysis.md), chỉ đo tín hiệu và đọc lời; chưa nghe đánh giá âm điệu |
| Art / prompt hiện hành | [hero-rooftop-prompts.md](hero-rooftop-prompts.md) |
| Hero mới dự kiến | `images/music/violent-storm/hero-rooftop-v1.png` — chưa có, giữ định dạng thật khi nhận ảnh |
| Hero cũ lưu tham khảo | `images/music/violent-storm/hero.png` — vách đá, PNG 2752×1536 |
| Thời lượng đã đo | 195,265300 giây theo ffprobe; 195,265375 giây trong phép đo PCM |
| Đầu ra chính | `out/music/violent-storm/violent-storm-1080p60.mp4` |
| Đầu ra tùy chọn | WebM và SRT theo câu khi người dùng yêu cầu |

Nhạc 44,1 kHz stereo khoảng 320 kbps. Giữ bản nguồn; resample khi encode nếu cần, không tự normalize, đổi tốc độ, thêm SFX hoặc fade audio.

## 2. Ý đồ sáng tạo

**Storm Above the City**: nữ thành viên AI band toàn thân ở một phần ba bên phải trên sân thượng, nhìn từ phía sau như tư thế bản vách đá. Đầu và thân hướng ra thành phố LED và bão, ánh nhìn xa về chân trời, tay buông tự nhiên, chân đứng vững. Không nhìn camera hoặc quay đầu qua vai. Cảm xúc trầm lặng, mong đợi và căng thẳng. Một art xuyên suốt; tóc/mép áo, mây và LED có chuyển động nhẹ nếu clip đạt. Không thêm thành viên nam hoặc tự tạo lip-sync.

Màu nền xanh đen `#0B111B`, kiến trúc `#172A3A`, mây `#40586B`, cyan `#9BC9D8`, magenta tiết chế `#985A87`. Bố cục theo prompt rooftop; vùng lyrics giữ tối. Mưa và ánh sáng thuộc không gian thành phố, không thêm vòng phổ âm, equalizer hoặc giao diện player vào khung xuất video.

## 3. Tiến triển theo nội dung

Nhãn dưới dựa trên lời; **start/end đều chưa xác định**. Claude đối chiếu bản thu để tạo mốc thật, bổ sung instrumental nếu có. Không dùng các khoảng RMS 10 giây làm ranh giới các đoạn này.

| ID | Nhóm lời | Ý đồ hình ảnh |
|---|---|---|
| v1 | Từ `I hear silence around me` đến `So hard to take in` | Mưa thưa, glow thấp, bầu không khí chờ đợi. Nếu audio thực tế mạnh ngay từ đầu, giữ reactive rõ nhưng hạn chế mật độ theo section. |
| p1 | `I feel so alive` đến `Needing to be found` | Năng lượng hạt và glow tăng dần, không thay art hoặc rung chữ. |
| c1 | `Violent storm` đến hai lần `Have mercy` | Mưa dày hơn, chiều sâu rõ, sáng phía phải đáp lại năng lượng; giữ vùng chữ sạch. |
| v2 | `Rumble's getting louder` đến `Realise the power...` | Thu mật độ vừa phải, cảm giác bão gần hơn qua mây và glow cyan xa, không mô phỏng mặt đất rung bằng camera shake. |
| p2 | Lặp nhóm `I feel so alive` | Tăng trở lại theo audio, giữ hình nhất quán với p1. |
| c2 | `Violent storm` và ba lần `Have mercy` | Preset mạnh nhất nếu audio xác nhận; câu cuối được giữ đủ nốt ngân rồi ẩn. |
| instrumental | Mọi khoảng thực tế không có câu hát | Ẩn lời; hạt và art vẫn hoạt động theo nhạc. Không tự đặt thêm câu hoặc countdown. |

Mọi envelope chuyển preset dùng khoảng 1,2 giây làm điểm bắt đầu, rút ngắn nếu đè câu hát hoặc sai điểm nhạc. Kết hình có thể tối dần trong 1,5 giây cuối; không tự cắt nốt cuối hoặc sửa âm thanh. Không có intro/outro thêm thời gian.

## 4. Các lớp hình và thông số khởi đầu

Các con số dưới là chỉ định thiết kế để thử, không phải kết quả đã benchmark.

| Lớp | Thiết kế / giới hạn |
|---|---|
| Hero | Ảnh hoặc clip rooftop đã duyệt, camera cố định. Không tự pan/zoom để dễ giữ mặt và kiểm tra loop. Tính crop sau khi có ảnh thực tế. |
| Mưa gần | 120–240 streak tối đa, dài 8–22 px, rộng 0,6–1,3 px tại 1080p, tốc độ 180–420 px/s, nghiêng xuống phải khoảng 15° so với phương thẳng đứng. Opacity 0,08–0,22. Seed cố định `73129`. |
| Mưa xa | 80–160 streak, dài 3–8 px, tốc độ 60–140 px/s, opacity 0,04–0,10; có thể cache sprite. Tổng hai lớp tối đa 400 hạt. |
| Mù mưa xa | Lớp mềm thấp giữa các tòa nhà nếu cần, opacity 0,03–0,06; ưu tiên bỏ nếu clip đã có haze. Không che mặt hoặc chữ. |
| Glow bão/LED | Giới hạn ở nguồn sáng xa phía phải; chọn mask sau khi có ảnh, tránh mặt và vùng lời. Alpha bổ sung 0,02–0,10. Không flash trắng toàn ảnh. |
| LED chạy | Pattern ánh sáng đơn giản trượt chậm bên trong panel có sẵn; kiến trúc cố định, không yêu cầu chữ đọc được. Chỉ dựng Canvas thay clip AI nếu có vùng mask phù hợp. |
| Vùng chữ | Giảm opacity hạt khoảng 65% trong vùng chữ bằng mask mềm, không tạo hình chữ nhật trống nhìn thấy rõ. Gradient tối nhẹ ở trái nếu ảnh thực tế cần. |

Không làm mặt/tóc/kiến trúc biến dạng từ ảnh phẳng. Không tạo sét ngẫu nhiên theo tiếng trống. Các lớp chủ yếu là glow mềm, mưa và chuyển động nền nhỏ. Không cho LED chớp mạnh hoặc đèn mặt nhấp nháy theo nhạc.

Mapping đề xuất: `energy` điều khiển tốc độ/mật độ mưa, `bass` điều khiển glow; `high` chỉ thêm tối đa 10% opacity mưa nếu hiệu quả, không gọi là giọng hát. Dải bass 30–180 Hz, high 2000–10000 Hz, phân tích từ PCM sample rate đầy đủ; phép đo 8 kHz trong analysis.md không phải features production.

Chuẩn hóa feature theo phân vị 10–95 của toàn bài, có noise floor và clamp [0,1]. Năng lượng gần im lặng trả về 0; không kéo nhiễu lên mức tối đa. Smoothing khởi điểm attack 60 ms, release 280 ms cho mưa; 80/450 ms cho glow. Tính smoothing trước hoặc bằng bước thời gian cố định để seek nhất quán.

Section gain khởi đầu: verse 0,55; pre-chorus 0,75; chorus 1,0. Gain tác động vào cường độ hiệu ứng trong giới hạn nêu trên, không làm giảm độ đọc của chữ. Sau khi nghe/đo mới điều chỉnh gain và mốc. Không cần BPM hoặc key để chạy renderer v1.

## 5. Typography và lời

Font ưu tiên Inter Medium/Semibold đã có trong dependency workspace; Claude xác minh và tải từ file local, không dùng CDN. Cỡ 56 px, line-height 1,2, căn trái, màu `#EAF2F5`, shadow tối nhẹ. Cụm `Violent storm` có thể dùng 64 px nếu fits. Không đổi font hoặc chữ thành all caps.

Vùng lời x=140, y=340, width=1040, height=370 tại 1920×1080; căn giữa theo chiều dọc trong vùng này. Dùng một cue mỗi câu/cụm hát, tối đa hai dòng. Hạn chế thu cỡ dưới 48 px; ưu tiên ngắt dòng trước. Hai câu dài có gợi ý ngắt thị giác:

```text
Break free from our
mutual existence

Realise the power of madness
closing in
```

Chỉ ngắt hiển thị, không đổi nội dung hoặc tự tạo cue timing mới theo dòng. Việc một câu thực sự có cần tách theo nhịp hát hay không do alignment và review quyết định.

Fade vào/ra 100–160 ms, lấy khoảng cue làm giới hạn, không để hai cue đè chữ lên nhau. Không hiển thị lời trước audio hoặc chạy lời theo timer độc lập. Instrumental ẩn lời; bản v1 không thêm title card. Mỗi lần lặp `Have mercy, oh violent storm` có ID riêng và được kiểm tra nốt ngân.

`lyrics.json` mỗi cue có `id`, `start`, `end`, `text`, `sectionId`, `status` (`draft` hoặc `verified`), thời gian bằng giây từ đầu MP3; khoảng hiện `[start,end)`. Không cần word-level karaoke ở v1. Chưa căn thì giữ bản text, không tạo số timestamp giả. Mục tiêu kiểm tra câu vào trong khoảng ±150 ms so với vocal onset, ghi kết quả thực tế.

## 6. Triển khai và xuất

Đọc [chỉ dẫn Claude Code](../claude-code-handoff.md). Player đặt trong `labs/music/`, dữ liệu riêng bài trong `labs/music/data/violent-storm/`. Dùng cùng timeline/features cho preview và offline. `renderAt(t)` phải dùng seed cố định và chịu được seek; chờ font/ảnh sẵn sàng trước khi capture.

MP4: 1920×1080, 60fps cố định, H.264 yuv420p, faststart, CRF 18 khởi điểm; audio AAC stereo 48 kHz, 320 kbps. Dự kiến 11.716 frame; đo lại duration nguồn trong pipeline rồi tính `ceil(duration×60)`. WebM nếu yêu cầu: VP9 + Opus, chất lượng chỉnh qua clip thử.

Không coi `captureStream(60)` là bảo đảm đủ khung. Bản final ưu tiên offline frame stepping + FFmpeg, ghép nhạc nguồn từ mốc 0. Không dùng ducking/mix thoại của quiz. Không cần sửa hệ thống quiz để bắt đầu dự án nhạc.

## 7. Điều kiện nghiệm thu

1. Có ảnh thật, xác minh kích thước và crop; tên file khớp đường dẫn.
2. Tạo sections và lyrics từ bản thu thực tế, giữ đủ 28 câu/cụm gốc trước khi có quyết định gộp/tách được ghi rõ. Giữ đủ năm lần `Have mercy`.
3. Chụp layout tại cue dài nhất, câu đầu, mỗi nhóm lời và câu cuối sau khi đã có timestamp.
4. Clip thử 15–30 giây có lyric và biến thiên energy. Các vùng 50–70 và 160–190 giây là ứng viên đo năng lượng, chỉ chọn sau khi xác minh có nội dung cần thử.
5. Kiểm tra sync đầu/giữa/cuối, mọi cue alignment không chắc và khoảng instrumental; ghi ai/công cụ đã kiểm tra. JSON hợp lệ không chứng minh sync đúng.
6. Kiểm tra số khung, CFR, video/audio duration, không mất đuôi nhạc, không drift tích lũy; báo thời gian render thực tế.

Việc còn thiếu hiện tại: Claude Code phân tích âm thanh chi tiết và căn lời; nếu chọn nền động, người dùng tạo clip bằng Flow rồi kiểm tra theo tài liệu dưới. Nếu công cụ chưa nghe/xác minh được, ghi rõ trong report, không đổi `draft` sang `verified` chỉ để hoàn tất pipeline.

## 8. Nền động rooftop tùy chọn

Chưa có hero rooftop để kiểm tra crop/độ phân giải. Dùng ảnh identity đã chọn tạo hero trước; kiểm tra tư thế quay lưng, tóc/vóc dáng/trang phục, vùng lời và nguồn sáng rồi mới animate. Không yêu cầu lộ mặt trong hero này.

Xem [hero-rooftop-prompts.md](hero-rooftop-prompts.md) để tạo một clip ngắn: tóc và mép áo nhẹ, LED chạy chậm trong panel, mây trôi rất chậm. Camera, đầu/thân và kiến trúc đứng yên. Clip chưa tồn tại; dùng ảnh rooftop đã duyệt làm fallback khi có.

Nếu clip đạt kiểm tra, background lấy từ clip lặp đã xử lý điểm nối; giữ nguyên camera cố định. Hướng mưa ngả xuống phải theo tóc/áo. Không chồng thêm LED hoặc haze nếu clip đã có đủ. Các giới hạn hạt, glow và lyrics vẫn áp dụng.

Không yêu cầu tạo clip cho toàn bộ thời lượng nhạc. Claude cần đọc FPS thật, bỏ audio nền, giữ MP3 gốc, điều khiển seek/decode video theo `renderAt(t)` khi render offline và kiểm tra vòng lặp trước xuất toàn bài. Đầu ra 60fps không đồng nghĩa clip AI có 60 frame chuyển động khác nhau mỗi giây.
