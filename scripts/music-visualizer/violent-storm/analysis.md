# VIOLENT STORM — hồ sơ và phân tích sơ bộ

Ngày tiếp nhận: 13/11/2026. Trạng thái: đã nhận lời, phân tích nội dung, đọc metadata và đo năng lượng; chưa nghe xác minh hoặc căn timing. Tên bài tạm lấy theo tên file do người dùng chỉ định.

## 1. Nguồn đã kiểm tra

- Audio: `source/video music/VIOLENT STORM MP3.mp3` — giữ nguyên vị trí, không sao chép hoặc chỉnh sửa.
- Dung lượng: 7.810.670 byte.
- SHA-256: `593cabf65c2e88e9b6e21650dfffef3aae73a2e5249771f8776a728f1e4d12bf`.
- Lời người dùng gửi đã lưu nguyên văn trong `source/video music/lyrics-original.txt`.
- Bản xuống dòng để hiển thị: `source/video music/lyrics-display.txt`. Nhãn đoạn do Codex đề xuất từ cấu trúc lời, chưa xác minh theo bản thu.
- Bản gốc có ký tự `е` Cyrillic trong `madnеss` và lần thứ hai của `ovеrdrive`; bản hiển thị chuẩn hóa thành `madness` và `overdrive` bằng chữ Latin. Không đổi từ hoặc ý nghĩa.

## 2. Kết quả đo

| Thuộc tính | Giá trị | Phương pháp |
|---|---|---|
| Codec | MP3 | ffprobe |
| Thời lượng container | 195,265300 giây, khoảng 03:15,265 | ffprobe |
| Thời lượng PCM giải mã trong phép đo | 195,265375 giây | FFmpeg, số sample / sample rate |
| Sample rate gốc | 44.100 Hz | ffprobe |
| Kênh | Stereo, 2 kênh | ffprobe |
| Bitrate container | 320.002 bit/s, khoảng 320 kbps | ffprobe |
| Metadata encoder | LAME in FL Studio 2025 | Tag trong file; không suy ra quy trình sáng tác |
| Số khung dự kiến ở 60fps | 11.716 | ceil(195,265375 × 60) |

Chênh lệch rất nhỏ giữa thời lượng container và PCM không thay thế việc kiểm tra timestamp khi mux bản cuối. Chưa xác nhận encoder delay hoặc độ khớp lời.

## 3. Đường năng lượng thô

Phương pháp: FFmpeg giải mã, downmix mono và resample 8.000 Hz, PCM float; tính RMS không trọng số trên cửa sổ 10 giây, riêng cửa sổ cuối ngắn hơn. Công thức `20 × log10(RMS)`, tham chiếu full scale. Số dưới đây chỉ mô tả bản mono đã resample, không phải LUFS của bản stereo gốc, không phải beat map và không phải phân tích dải tần đầy đủ.

| Khoảng (giây) | RMS dBFS |
|---|---:|
| 0–10 | -9,80 |
| 10–20 | -8,84 |
| 20–30 | -8,64 |
| 30–40 | -8,70 |
| 40–50 | -5,97 |
| 50–60 | -4,85 |
| 60–70 | -4,15 |
| 70–80 | -7,60 |
| 80–90 | -6,27 |
| 90–100 | -7,11 |
| 100–110 | -6,70 |
| 110–120 | -5,52 |
| 120–130 | -5,37 |
| 130–140 | -7,15 |
| 140–150 | -5,44 |
| 150–160 | -7,89 |
| 160–170 | -4,67 |
| 170–180 | -4,50 |
| 180–190 | -4,30 |
| 190–195,265 | -10,45 |

Nhận xét dựa trên phép đo: năng lượng tăng ở khoảng 40–70 giây; cửa sổ 60–70 giây mạnh nhất trong phép đo này. Khoảng 160–190 giây cũng có năng lượng cao liên tiếp. Cửa sổ cuối có RMS thấp hơn, nhưng chưa kết luận là fade-out hoặc chỉ có nhạc cụ. Độ phân giải 10 giây không đủ xác định điểm đổi đoạn, nhịp hoặc điểm bắt đầu câu hát.

Ứng dụng sáng tạo tạm: chọn các vùng 50–70 và 160–190 giây để kiểm tra khả năng tăng mật độ hạt/ánh sáng. Chưa gán các vùng này là chorus, drop hoặc cao trào nội dung.

## 4. Giới hạn hiện tại

Phiên làm việc này chưa có dữ liệu nghe trực tiếp để đánh giá giai điệu, nhạc cụ hoặc giọng hát. Chưa xác định BPM, key, thể loại, verse/chorus theo bản thu, vocal onset hoặc timestamp lyrics. Lời người dùng cung cấp là tiếng Anh. Không suy ra âm điệu hoặc thể loại từ tên “VIOLENT STORM”.

“Storm” vừa có mô tả thiên nhiên trực tiếp, vừa có thể mang nghĩa ẩn dụ. Không đủ căn cứ để khẳng định bài nói về một cuộc chia tay hay sự kiện có thật.

## 5. Phân tích lời và diễn biến cảm xúc

Người kể ở ngôi thứ nhất quan sát cơn bão đang đến. Mở đầu là sự im lặng, mây và bầu trời tối; sau đó chuyển sang cảm giác sống mãnh liệt, adrenaline và mất khả năng cưỡng lại. Điệp khúc đặt sự giải thoát cạnh lời cầu xin thương xót. Đoạn sau đưa sức mạnh đến gần hơn bằng tiếng sấm và mặt đất rung.

Trục cảm xúc được đề xuất: dự cảm → kích thích → bị cuốn vào → cầu xin → sức mạnh áp sát → lặp lại lời cầu xin. Đây là đọc hiểu nội dung, chưa phải phân tích diễn tiến hòa âm.

Hai chi tiết cần giữ trong art: sự nhỏ bé/cô độc của người kể và sức hút của cơn bão. Một gương mặt chỉ thể hiện sợ hãi hoặc một chiến binh chiến thắng sẽ làm mất tính hai chiều này. Tư thế phù hợp: đứng vững, hướng vào bão, vai và tay có căng thẳng vừa phải.

Nhãn tạm theo lời: Verse 1, Pre-Chorus 1, Chorus 1, Verse 2, Pre-Chorus 2, Chorus 2/ending refrain. Có thể có intro, solo, khoảng instrumental hoặc cấu trúc khác trong MP3; Claude Code cần đối chiếu trước khi tạo sections.json. Không ép sáu nhóm lời phủ kín bài.

Cụm “our mutual existence” cho phép cách đọc về quan hệ hoặc sự ràng buộc; giữ hình ảnh đủ mở, chưa đưa một nhân vật thứ hai vào art. Các lần “Have mercy” cần có cue riêng và cảm giác khẩn thiết tăng dần; không cắt thành montage mới.

## 6. Quyết định sáng tạo và bước tiếp theo

Concept hiện hành **Storm Above the City** theo lựa chọn mới của người dùng: nữ thành viên AI band trên sân thượng, thành phố hiện đại có LED và bão, vùng lời bên trái. Xem [prompt hero rooftop](hero-rooftop-prompts.md) và [production brief](production-brief.md). Concept vách đá **The Storm Before Me** đã được thay thế; phần phân tích lời và số đo âm thanh phía trên không đổi.

Hero vách đá cũ lưu tại `images/music/violent-storm/hero.png` (PNG 2752×1536) chỉ là hồ sơ. Chưa có file identity nữ đã xác nhận hoặc hero rooftop. Việc còn thiếu: ảnh mới, dữ liệu âm nhạc chi tiết, timing lời, review trên bản thu và clip nền nếu chọn phương án đó. Có thể triển khai phần player độc lập; chưa đủ điều kiện xuất bản final.
