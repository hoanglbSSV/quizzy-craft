# Báo cáo dựng — Roswell / Airl, phần 1/3

Trạng thái: **đã xuất MP4 và kiểm tra hoàn tất**. File 265.452.777 byte, khoảng 265 MB.

## Bản dựng

- Thời lượng theo VO thực tế và khoảng nghỉ: **673,737 giây — khoảng 11 phút 14 giây**.
- 1920×1080, 30 fps, H.264 CRF 18; âm thanh AAC stereo 192 kbps khi xuất MP4.
- 80 đoạn thoại tiếng Anh, 84 cảnh, trong đó 24 cảnh đồ họa.
- Giữ nguyên 80 file giọng; tổng thời lượng file VO 612,334 giây. Thêm nhịp nghỉ giữa ý/chương để đạt khoảng thời lượng đã duyệt.
- Đã căn từng từ bằng faster-whisper; compile cuối không còn mốc từ ước lượng, không lỗi hoặc cảnh báo.
- Kết mở cho phần 2 và phần 3 được giữ nguyên. Description đã thêm mốc chương từ timeline thực tế.

## Những điều chỉnh khi lắp tư liệu

| Tư liệu | Cách dùng trong bản dựng |
|---|---|
| a01, a13, a14, a16, a17, a18 | Dùng ảnh mới người dùng đã đặt trong thư mục; giữ tạo hình và chất da alien mới |
| a13 | Map đúng tên file thực nhận `a13-distant-encounter-sit.png`, không đổi tên file gốc |
| a19 | Ảnh bàn tay có nhiều hơn ba ngón, không đưa lên hình; cảnh v55 dùng đồ họa ba ngón theo kế hoạch |
| v52–v53 | Dùng sơ đồ mô tả không mũi/miệng/tai/mí mắt để khớp lời kể; tránh trình bày ảnh chân dung có mũi/miệng như bằng chứng giải phẫu |
| c01–c04 | Clip nhận được là trích đoạn tham chiếu có logo và nhiều cảnh không khớp shot. Giữ nguyên file gốc, tạo bốn clip chuyển động nhẹ từ a01/a03/a12/a17 trong `images/.../prepared/` |
| a07 | Giữ toàn bộ bìa sách trong bố cục ngang có lề tối; không crop mất tiêu đề và tên tác giả |
| a05 | Phong cảnh chưa xác minh địa điểm; lên nhãn `Context image · Location unverified`, không khẳng định là ảnh New Mexico |
| a06 | Dùng đúng ảnh người đàn ông bên mảnh vỡ đã nhận, không gọi là bản quét báo; không gắn GAO làm nguồn của bức ảnh |

Đã nhận 24 file hình/clip; 23 mã được dùng sau khi bỏ a19 khỏi danh sách đang hoạt động. Tư liệu bị loại vẫn được lưu trong `episode.assembly.excludedAssets`, file gốc không bị xóa.

Ảnh AI nguồn chủ yếu 1376×768; video xuất 1920×1080 có phóng ảnh. Ảnh phong cảnh a05 nhỏ hơn các ảnh khác. Dấu trên ảnh do người dùng cung cấp được giữ nguyên.

## Nhạc và hiệu ứng

- Nền chính: `music/dark ambient documentary.mp3`, nối chéo để không ngắt đột ngột khi lặp.
- Hai đoạn tăng căng thẳng từ `sfx/minimal suspense.mp3`; đoạn mở rộng chủ đề vũ trụ từ `sfx/space ambient.mp3`.
- Room tone nhẹ, tiếng giấy và điện thoại theo từ; whoosh/impact thưa ở điểm đổi chương hoặc điểm nhấn, tổng **11 sự kiện**.
- Bản nhạc/SFX trung gian: `audio/documentary/roswell-airl-part-1/prepared/bed.wav`. Engine hạ nền khi có thoại.
- WAV phối thử đo được **−15,53 LUFS**, true peak **−1,05 dBTP**, loudness range **3,20 LU**. Đây là đo file âm thanh, không phải đánh giá nghe trực tiếp.
- AAC trong MP4 hoàn chỉnh đo được **−15,57 LUFS**, true peak **−0,87 dBTP**, loudness range **3,30 LU**; không vượt 0 dBTP.
- Người dùng chưa cung cấp tên giọng/Voice ID, link tải nhạc, tác giả hoặc chứng từ; không tự điền thông tin chưa biết. File thực dùng được ghi ở [media-credits.md](media-credits.md).

## Kiểm tra đã hoàn tất

- Tất cả đường dẫn đầu vào đang dùng tồn tại; không có placeholder thiếu ảnh hoặc VO.
- Kiểm tra 84 cảnh, ba thời điểm mỗi cảnh: không lỗi JavaScript, tải tài nguyên, chữ tràn hoặc chữ đè nhau.
- Tua ngược về cùng thời điểm cho cùng ảnh chụp.
- Đã chụp kiểm tra các mốc 1,5 / 6 / 10 giây và bộ 21 cảnh đại diện.
- Đã tạo WAV phối thử và đo mức âm; đã đo lại âm thanh AAC trong MP4.
- MP4 đúng H.264 1920×1080, 30 fps, AAC stereo; 20.212 khung hình. Thời lượng khớp timeline và âm thanh khớp phần hình trong dung sai 0,12 giây.
- Đã giải mã toàn bộ MP4 không lỗi và xem bộ 12 khung hình lấy từ file xuất, gồm đoạn kết và fade cuối.
- Đã dọn `snap_*.png`; các đoạn cache render được công cụ dọn sau khi ghép thành công.

## File bàn giao

- [MP4 hoàn chỉnh](../../../out/documentary/roswell-airl-part-1/roswell-airl-part-1_landscape.mp4).
- [Ảnh tổng quan lấy từ MP4](../../../out/documentary/roswell-airl-part-1/export-overview.jpg).
- [Kết quả kiểm tra MP4, thông số và SHA-256](../../../out/documentary/roswell-airl-part-1/export-validation.json).
- [Tổng quan hình](../../../out/documentary/roswell-airl-part-1/assembly-overview.jpg).
- [Bản phối âm WAV](../../../out/documentary/roswell-airl-part-1/roswell-airl-part-1_mix.wav).
- [Kết quả kiểm tra bố cục](../../../out/documentary/roswell-airl-part-1/assembly-review.json).
- [Timeline nhạc và SFX](../../../out/documentary/roswell-airl-part-1/audio-bed-report.json).
- [Tiêu đề, description, tags](youtube-metadata.md).
