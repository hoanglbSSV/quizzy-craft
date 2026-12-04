# Báo cáo ảnh/clip cần tạo lại — tạo hình alien v3

> **Cập nhật:** đã nhận bộ ảnh mới và lắp vào tập. Các mục dưới đây là lịch sử sửa prompt; cách sử dụng file thực tế và xử lý a19/clip được ghi tại [báo cáo dựng](assembly-report.md).

**Yêu cầu ở lần chỉnh prompt trước: tạo lại 7 ảnh và 2 clip.** Đã sửa prompt trong [episode.json](episode.json), [assets-prompts-en.md](assets-prompts-en.md) và mô tả tiếng Việt trong [assets.md](assets.md). Ở lần chỉnh prompt đó chưa tạo ảnh/clip; hiện đã nhận bộ tư liệu để dựng.

## Ảnh tham chiếu và mục tiêu

- **Ảnh alien cận mặt thứ hai người dùng gửi** là chuẩn ngoại hình mới. Ảnh chụp tổng gallery là kết quả cũ để đối chiếu lỗi, không dùng làm mẫu nhân vật mới.
- Giữ đầu cao, vùng trán lớn, mặt dưới góc cạnh, cằm nhỏ, hốc mắt rõ. Mắt hạnh nhân đen bóng có phản chiếu nhỏ; không mắt tròn như bi ve hoặc phát sáng.
- Da xám xanh, có độ loang màu, vân nhỏ, nếp nhăn quanh mắt và nếp gấp cổ. Da chủ yếu lì, mắt có độ ướt; không bóng nhựa toàn thân.
- Cổ và thân gầy có cấu trúc xương/khớp vừa phải; cơ thể nhỏ nhưng mang dáng sinh vật trưởng thành, tránh đầu tròn, bụng và thân em bé.
- Ánh sáng có nguồn, bóng tiếp xúc với ghế/sàn/đất và chất liệu hợp lý. Chọn cảm giác cảnh quay sinh vật thật trong phim, tránh hình mô hình 3D/đồ chơi.
- Không sao chép logo, nút phát, khung đen hoặc giao diện từ ảnh tham chiếu.

Ảnh mẫu có mũi thấp và miệng khép mảnh; prompt mới giữ chi tiết này theo yêu cầu ngoại hình. Những chi tiết đó **khác mô tả không mũi/miệng trong lời kể hiện tại**, đặc biệt v01/v51–v53. Lời kể tiếng Anh chưa thay đổi. Tạo hình mới là diễn giải hình ảnh theo ảnh người dùng, không phải xác nhận giải phẫu trong sách. Khi lắp hình cho các đoạn đó cần đối chiếu lại, ưu tiên khung nhấn mắt/bóng tối hoặc đồ họa diễn giải; không gọi ảnh mới là bản phục dựng chính xác mô tả sách.

## Bảy ảnh cần tạo lại

| Mã | Tên file | Điều cần sửa | Phụ thuộc |
|---|---|---|---|
| **a17** | `a17-airl-portrait.png` | Thay mặt nhẵn kiểu 3D bằng tạo hình theo ảnh mẫu, da xám xanh có vân và nếp gấp, ánh sáng thật; không có bàn tay trong chân dung | Đính kèm ảnh alien cận mặt người dùng gửi; làm đầu tiên |
| **a18** | `a18-airl-seated.png` | Toàn thân cùng nhận dạng a17 mới; cổ/vai/khớp hợp lý, bỏ thân em bé, chân có trọng lượng trên sàn, ba ngón mỗi tay/chân | a17 mới |
| **a19** | `a19-three-digit-hand.png` | Bàn tay cùng chất da với a17, đúng ba ngón tách rõ, khớp và bóng tiếp xúc thật; tránh tay người | a17 mới |
| **a01** | `a01-silent-room.png` | Thay alien trong cảnh phòng đối thoại, giữ cùng tỷ lệ và da của a17; cả hai ghế/nhân vật có cùng nguồn sáng | a17 mới |
| **a16** | `a16-facing-chairs-side.png` | Thay alien ở góc ngang; đồng nhất mặt/da với a17 và phòng/y tá/ghế với a01 mới | a17 và a01 mới |
| **a13** | `a13-distant-encounter-sit.png` | Thay dáng alien ở cảnh sa mạc, giữ tỷ lệ cơ thể và bóng tiếp xúc; nhân vật nhỏ trong khung, không làm thành chân dung | a17 mới |
| **a14** | `a14-medical-bag.png` | Túi y tế da cũ dáng hộp, khung miệng cứng, hai quai ngắn, khóa gài; thớ da/đường khâu/bụi và bóng đất thật, tránh túi du lịch hoặc nhựa | Độc lập, không cần ảnh alien |

**a14 trong danh sách là túi y tế.** Prompt mới không khẳng định đây là mẫu quân trang Roswell thật; chỉ dựng đạo cụ y tế cũ hợp không khí cảnh. Không thêm logo, dấu quân đội, chữ hoặc nhãn giả.

## Hai clip cần tạo lại

| Mã | Tên file | Khung hình đầu bắt buộc | Lý do |
|---|---|---|---|
| **c01** | `c01-silent-room.mp4` | a01 mới | Clip cũ chứa tạo hình alien cũ; thay ảnh tĩnh không tự sửa được nhân vật trong clip |
| **c04** | `c04-airl-close.mp4` | a17 mới | Cận mặt phải giữ nguyên da, nếp gấp và tỷ lệ của chân dung mới |

Hai file clip này đã có trong thư mục tập nhưng cần thay bằng bản mới sau khi tạo xong. Không tái sử dụng chúng với ảnh mới. Giữ mỗi clip khoảng 6 giây, một chuyển động máy quay chậm, nhân vật tĩnh; không chớp mắt, cử động miệng, biến mặt, làm mịn da thành nhựa hoặc tạo nhạc/thoại.

## Thứ tự làm để tránh tốn lượt tạo

1. Tạo **a17** bằng ảnh tham chiếu của người dùng. Kiểm tra đầu, mặt, vân da, mắt và cổ trước khi làm tiếp.
2. Dùng chính a17 mới làm tham chiếu cho **a18**, **a19** và **a01**. Không dùng lại nhân vật cũ.
3. Dùng a17/a01 mới cho **a16**; dùng a17 mới cho **a13**.
4. Tạo **a14** độc lập bằng prompt túi y tế mới.
5. Khi ảnh gốc đã ổn mới tạo **c01 từ a01** và **c04 từ a17**. Dùng đúng ảnh gốc làm khung hình đầu.

Không cần tạo lại vì lần đổi tạo hình này: **a02–a12, a15, a20, c02, c03**. Các cảnh đồ họa bằng code không cần ảnh AI mới.

## Nơi đặt file và kiểm tra đầu ra

Giữ nguyên tên file trong bảng và đặt tại:

```text
D:\OutSoure\youtube\images\documentary\roswell-airl-part-1\
```

Ảnh AI ngang 16:9, ít nhất 1920×1080; clip MP4 ngang 16:9, khoảng 6 giây. Nếu công cụ xuất PNG thay JPG, cần cập nhật đường dẫn theo định dạng thực tế, không chỉ đổi đuôi.

Trước khi thay bản cũ, kiểm tra:

- [ ] a17 giống cấu trúc mặt và chất da ảnh tham chiếu; không logo/nút phát.
- [ ] a01/a13/a16/a18/c01/c04 cùng một sinh vật; không đổi đầu, mắt hoặc màu da giữa các cảnh.
- [ ] a18/a19 có đúng ba ngón ở mỗi bàn tay/bàn chân đang thấy; không thừa ngón cái.
- [ ] a14 có da, đường khâu, khóa và bóng đất hợp lý, không giống bao thể thao hoặc ảnh dựng sản phẩm bóng nhựa.
- [ ] Clip giữ chi tiết da qua các khung hình, không biến mặt hoặc tự chớp mắt.

Phạm vi lần sửa này là prompt và hướng dẫn. 80 đoạn lời đọc, kịch bản tiếng Anh, metadata YouTube, timeline và code đồ họa được giữ nguyên. Chưa chạy render video vì chưa thay đầu vào hình ảnh.
