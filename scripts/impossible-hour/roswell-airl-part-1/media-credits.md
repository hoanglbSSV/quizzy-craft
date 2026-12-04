# Nguồn tư liệu và thiết lập giọng — Roswell / Airl, phần 1/3

Đã nhận tài nguyên do người dùng cung cấp và đưa vào bản dựng. Tên file trong bảng dưới là file thực dùng; tên giọng, tác giả, link tải và giấy phép chưa được cung cấp thì để trống, không suy đoán từ tên file. Chứng từ tải nếu có đặt trong `source/impossible-hour/roswell-airl-part-1/audio-credits/`.

## Giọng đọc ElevenLabs

| Thông tin | Giá trị đã chọn |
|---|---|
| File VO đã nhận | `audio/documentary/roswell-airl-part-1/v01.mp3` … `v80.mp3` |
| Tên giọng | Người dùng đã tạo VO; chưa cung cấp tên giọng |
| Voice ID | |
| Link giọng | |
| Model | |
| Stability / Similarity / Style / Speed | |
| Speaker Boost / Audio Effects | |
| Ngày tạo VO | |

## Ảnh tư liệu thật

Ghi link trang chứa tư liệu và hồ sơ nguồn, không chỉ link tìm kiếm hoặc link ảnh không rõ chủ sở hữu.

| Mã | Tài nguyên cần ghi nguồn | Link gốc | Tác giả / đơn vị | Ngày / ấn bản | Điều kiện dùng / cách ghi công |
|---|---|---|---|---|---|
| a05 | `a05-new-mexico-landscape.jpg`; chưa xác minh địa điểm, chỉ dùng làm bối cảnh | | | | |
| a06 | `a06-roswell-news-1947.jpg`; thực tế là ảnh người đàn ông bên mảnh vỡ, không phải trang báo | | | | |
| a07 | `a07-alien-interview-cover.jpg`; bìa Alien Interview | | | | |

## Nhạc và hiệu ứng âm thanh

Các đường dẫn dưới tính từ `audio/documentary/roswell-airl-part-1/`. Tên tác phẩm gốc và tác giả chưa được xác nhận; không coi tên file là tên bài chính thức.

| File | Tên bài / hiệu ứng gốc | Tác giả | Link trang gốc | Ngày tải | Giấy phép / chứng từ / Content ID nếu có |
|---|---|---|---|---|---|
| `music/dark ambient documentary.mp3` | Nền chính xuyên tập | | | | |
| `sfx/minimal suspense.mp3` | Nhạc tăng căng thẳng ở hai đoạn | | | | |
| `sfx/space ambient.mp3` | Nhạc không gian ở chương cuối | | | | |
| `sfx/paper rustle.mp3` | Cắt tiếng giấy ngắn từ file gốc | | | | |
| `sfx/telephone receiver pickup.mp3` | Nhấc điện thoại | | | | |
| `sfx/whoosh soft short.mp3` | Chuyển chương nhẹ | | | | |
| `sfx/impact deep muted.mp3` | Hai điểm nhấn nhỏ | | | | |
| `sfx/quiet room tone.mp3` | Không khí nền rất nhẹ | | | | |

Bản phối trung gian là `prepared/bed.wav`; cách nối nhạc và mốc 11 hiệu ứng có trong [báo cáo dựng](assembly-report.md). Giọng gốc được giữ nguyên.

## Ảnh và clip AI

Đã nhận các ảnh AI; chưa cung cấp công cụ/model và ngày tạo. Những cảnh này được gắn nhãn minh họa/tái dựng trong video. Bốn clip gốc c01–c04 là trích đoạn tham chiếu có logo/cảnh ngoài kế hoạch, nên giữ file gốc và dùng clip chuyển động từ ảnh do `prepare-media.py` tạo thay thế.

| Mã file | Công cụ / model | Ngày tạo | Tham chiếu / ghi chú |
|---|---|---|---|
| a17 | | | Ảnh chuẩn tạo hình Airl |
| a01 | | | Phòng đối thoại và y tá |
| c01 | ffmpeg pan/zoom | | `prepared/c01-still-motion.mp4`, từ a01 |
| c02 | ffmpeg pan/zoom | | `prepared/c02-still-motion.mp4`, từ a03 |
| c03 | ffmpeg pan/zoom | | `prepared/c03-still-motion.mp4`, từ a12 |
| c04 | ffmpeg pan/zoom | | `prepared/c04-still-motion.mp4`, từ a17 |
