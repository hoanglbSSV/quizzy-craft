# Danh sách ảnh và clip — Roswell / Airl, phần 1/3

**Mô tả và hướng dẫn trong file này dùng tiếng Việt. Kịch bản, lời đọc và chữ lên video dùng tiếng Anh.** Các cụm từ tìm kiếm giữ bằng tiếng Anh để bạn sao chép vào ô tìm kiếm. Prompt tiếng Anh để dán vào công cụ AI nằm riêng trong [assets-prompts-en.md](assets-prompts-en.md).


> **Cập nhật lắp dựng:** đã nhận đủ 24 file hình/clip và 80 VO. Bản dựng dùng 23 mã tư liệu; a19 được thay bằng đồ họa ba ngón, c01–c04 dùng chuyển động tạo từ ảnh. Xem [báo cáo dựng](assembly-report.md). Phần yêu cầu tạo lại bên dưới được giữ làm lịch sử, không phải yêu cầu tải lại toàn bộ.

Ngân sách ban đầu: **24 file: 3 ảnh tư liệu thật, 17 ảnh AI và 4 clip AI**. Có thêm 24 cảnh đồ họa được dựng bằng code, bạn không cần tìm ảnh cho chúng. Đã nhận file riêng của toàn bộ ảnh và clip; danh sách sửa tạo hình bên dưới được giữ làm tham chiếu.

## Cập nhật tạo hình v3 — cần làm lại 7 ảnh và 2 clip

Dùng **ảnh alien cận mặt thứ hai người dùng đính kèm** làm chuẩn tạo hình. Ảnh chụp tổng gallery là kết quả cũ cần sửa. Đính kèm ảnh cận mặt khi tạo a17; không chỉ dán prompt chữ. Chỉ tham chiếu sinh vật và chất da, bỏ logo, nút phát và giao diện trình phát.

**Chất hình mới:** đầu cao lớn, mặt dưới góc cạnh thu về cằm nhỏ, hốc mắt và gò má có cấu trúc; mắt đen hình hạnh nhân, phản chiếu nhỏ; da xám xanh loang nhẹ, có vân nhỏ và nếp gấp quanh hốc mắt/cổ. Ánh sáng có nguồn rõ, da lì tự nhiên, bóng tiếp xúc vật lý. Tránh da nhựa nhẵn, mắt bóng như viên bi, đầu tròn em bé và thân hình đồ chơi.

**Lưu ý nội dung:** ảnh mẫu có mũi rất thấp và đường miệng khép, khác mô tả “không mũi/miệng” ở v01/v51–v53. Bản tạo hình mới theo ảnh người dùng; lời kể tiếng Anh đang được giữ nguyên theo nội dung sách. Hình là minh họa, không phải xác nhận giải phẫu. Khi dựng đoạn mô tả khác này cần đối chiếu lại khung hình với lời kể; không gọi ảnh mới là bản phục dựng chính xác mô tả sách.

| Cần tạo lại | Nội dung | Vì sao |
|---|---|---|
| a17 | Chân dung Airl | Chốt lại mặt và chất da theo ảnh mẫu; làm đầu tiên |
| a18 | Airl ngồi toàn thân | Đồng bộ đầu/cổ/da, bỏ thân em bé và cảm giác mô hình |
| a19 | Bàn tay ba ngón | Đồng bộ da, khớp; đúng ba ngón, tránh tay người |
| a01 | Phòng đối thoại | Thay alien cũ bằng tạo hình a17 mới |
| a16 | Hai ghế nhìn ngang | Giữ cùng sinh vật và cùng phòng như a17/a01 mới |
| a13 | Cảnh gặp từ xa | Giữ cùng tỷ lệ nhân vật và bóng tiếp xúc |
| a14 | Túi y tế | Làm rõ túi da y tế cũ, đường khâu/khóa, ánh sáng và trọng lượng |
| c01 | Clip phòng đối thoại | Tạo lại từ a01 mới; file cũ đang có trên đĩa |
| c04 | Clip cận mặt Airl | Tạo lại từ a17 mới; file cũ đang có trên đĩa |

**Thứ tự:** a17 → a18/a19 → a01 → a16/a13 → c01/c04. a14 làm độc lập. Những ảnh/clip còn lại không cần tạo lại do lần sửa tạo hình này, gồm cả c02/c03. Báo cáo và checklist chi tiết: [regeneration-report.md](regeneration-report.md).

## Đặt file ở đâu

Đặt cả ảnh lẫn clip vào cùng thư mục sau, giữ đúng tên từng file:

```text
D:\OutSoure\youtube\images\documentary\roswell-airl-part-1\
```

Đường dẫn dùng trong dự án: `images/documentary/roswell-airl-part-1/`. Clip cũng đặt ở đây, không chuyển sang thư mục khác. Nếu có PNG thay JPG, hoặc đổi định dạng, cần cập nhật đường dẫn trong `episode.json`; đổi tên đuôi file không phải chuyển đổi định dạng.

Giọng đọc, nhạc và hiệu ứng âm thanh có thư mục riêng; xem [audio-guide.md](audio-guide.md).

## Quy cách và thứ tự làm

- Ảnh AI: ngang 16:9, ít nhất 1920×1080; ưu tiên chiều rộng 2560 px để có thể phóng/cắt. Ảnh tư liệu thật giữ tỷ lệ gốc và độ rõ; không kéo méo bìa sách hoặc cắt mất ngữ cảnh tờ báo.
- Clip: MP4 ngang 16:9, khoảng 6 giây, chỉ một chuyển động máy quay chậm, không cắt. Xuất không có nhạc/thoại; khi dựng sẽ dùng âm thanh riêng.
- Tông chung: đen than, giấy ngà ấm, xanh xám dịu; dùng nguồn sáng thực tế và hạt phim nhẹ. Cảnh alien/túi y tế ưu tiên chất liệu chụp thật, không ánh viền xanh phát sáng. Không chèn chữ, logo hay hình mờ vào ảnh AI; chữ tiếng Anh được thêm khi dựng.
- Làm a17 mới trước bằng ảnh cận mặt người dùng, rồi dùng chính a17 mới làm tham chiếu cho a18/a19/a01/a13/a16. Y tá không lộ mặt. Alien có mũi thấp, đường miệng khép mảnh theo ảnh tham chiếu, không tai ngoài; mỗi tay/chân ba ngón. Không dùng lại ảnh alien cũ làm tham chiếu.
- Làm a03 và a12, sau đó mới tạo 4 clip từ a01/a03/a12/a17. Giữ nguyên ảnh tham chiếu để tránh đổi nhân vật giữa ảnh và clip.
- a05/a06/a07 cần nguồn thật. Lưu link gốc, tác giả/đơn vị, ngày tư liệu và điều kiện dùng vào [media-credits.md](media-credits.md). Các cảnh AI chỉ là minh họa/tái dựng, không phải tư liệu lịch sử.

## Bảng tra nhanh tên file

| Mã | Nội dung cần có | Tên file |
|---|---|---|
| a01 | Phòng đối thoại im lặng | `a01-silent-room.png` |
| a02 | Bút chì và sổ ghi chép | `a02-pencil-and-notebook.png` |
| a03 | Bưu kiện trên bàn | `a03-parcel-on-desk.png` |
| a04 | Bầu trời sao tối | `a04-dark-starfield.png` |
| a05 | Sa mạc New Mexico — ảnh thật | `a05-new-mexico-landscape.jpg` |
| a06 | Báo/tư liệu Roswell năm 1947 — nguồn thật | `a06-roswell-news-1947.jpg` |
| a07 | Bìa sách Alien Interview — ảnh thật | `a07-alien-interview-cover.jpg` |
| a08 | Điện thoại quay số | `a08-rotary-phone.png` |
| a09 | Bóng nữ y tá | `a09-nurse-silhouette.png` |
| a10 | Tập giấy đánh máy | `a10-typed-pages.png` |
| a11 | Chiếc ghế trống | `a11-empty-chair.png` |
| a12 | Đường sa mạc ban đêm | `a12-desert-road-night.png` |
| a13 | Cảnh tiếp xúc từ xa | `a13-distant-encounter-sit.png` |
| a14 | Túi y tế | `a14-medical-bag.png` |
| a15 | Hành lang căn cứ minh họa | `a15-base-corridor.png` |
| a16 | Hai ghế đối diện, góc ngang | `a16-facing-chairs-side.png` |
| a17 | Chân dung Airl — ảnh chuẩn tạo hình | `a17-airl-portrait.png` |
| a18 | Airl ngồi toàn thân | `a18-airl-seated.png` |
| a19 | Bàn tay ba ngón | `a19-three-digit-hand.png` |
| a20 | Trái Đất trong đêm | `a20-earth-night-concept.png` |
| c01 | Máy quay tiến vào phòng đối thoại | `c01-silent-room.mp4` |
| c02 | Máy quay tiến về bưu kiện | `c02-parcel-reveal.mp4` |
| c03 | Máy quay trôi trên đường đêm | `c03-night-road.mp4` |
| c04 | Máy quay tiến về mặt Airl | `c04-airl-close.mp4` |

## Ảnh tư liệu thật cần tìm — 3 file

### a05 — Sa mạc New Mexico — ảnh thật

- **Tên file:** `a05-new-mexico-landscape.jpg`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a05-new-mexico-landscape.jpg`
- **Cần có:** Tìm ảnh thật phong cảnh sa mạc New Mexico có nguồn và thông tin tác giả. Chỉ dùng để giới thiệu bối cảnh địa lý; không gọi đây là vị trí rơi UFO và không gán một trang trại chưa xác minh thành hiện trường Roswell.
- **Từ khóa để sao chép khi tìm:** `New Mexico desert landscape Wikimedia Commons license` · `New Mexico desert National Park Service photo`.
- **Dùng tại:** s009 (v08), s012 (v11).

### a06 — Báo/tư liệu Roswell năm 1947 — nguồn thật

- **Tên file:** `a06-roswell-news-1947.jpg`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a06-roswell-news-1947.jpg`
- **Cần có:** Tìm bản quét báo Roswell tháng 7/1947 hoặc ảnh tư liệu cùng thời có hồ sơ lưu trữ kiểm chứng được. Ưu tiên ảnh rõ và đủ trang/ngữ cảnh để không làm sai ý tiêu đề. Ghi nguồn, ngày và điều kiện sử dụng. Không dùng AI tạo báo giả.
- **Từ khóa để sao chép khi tìm:** `Roswell Daily Record July 8 1947 authentic newspaper archive` · `Roswell 1947 photograph National Archives`.
- **Dùng tại:** s011 (v10).

### a07 — Bìa sách Alien Interview — ảnh thật

- **Tên file:** `a07-alien-interview-cover.jpg`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a07-alien-interview-cover.jpg`
- **Cần có:** Ảnh chụp thật hoặc ảnh bìa được cung cấp của sách Alien Interview, Lawrence R. Spencer, ISBN 9780615204604. Kiểm tra đúng ấn bản và điều kiện sử dụng. Không dùng AI vẽ lại bìa hay trang tuyên bố miễn trừ.
- **Từ khóa để sao chép khi tìm:** `Alien Interview Lawrence R Spencer 2008 ISBN 9780615204604 cover Lulu` · `Alien Interview cover photograph supplied edition`.
- **Dùng tại:** s006 (v05), s015 (v14), s018 (v17).

## Ảnh AI cần tạo — 17 file

### a01 — Phòng đối thoại im lặng

- **Tên file:** `a01-silent-room.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a01-silent-room.png`
- **Cần có:** Toàn cảnh phòng đối thoại tối, y tá trưởng thành ngồi bên trái quay lưng/không lộ mặt, alien ngồi bên phải. Dùng a17 mới làm tham chiếu bắt buộc: da xám xanh có vân, mặt góc cạnh, mắt đen phản sáng, cổ gầy có nếp gấp; thân nhỏ nhưng không tạo cảm giác em bé hoặc đồ chơi. Hai nhân vật và ghế có trọng lượng, bóng tiếp xúc và cùng nguồn sáng thực tế. Giữ khoảng trống giữa hai ghế cho đồ họa, không thêm thiết bị khám hay phù hiệu.
- **Prompt để dán vào công cụ AI:** [mở prompt a01](assets-prompts-en.md#a01).
- **Dùng tại:** s002 (v01).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a02 — Bút chì và sổ ghi chép

- **Tên file:** `a02-pencil-and-notebook.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a02-pencil-and-notebook.png`
- **Cần có:** Cận đôi tay người trưởng thành cầm bút chì trên sổ ghi chép. Chữ viết làm mờ hoàn toàn, không đọc được nội dung. Tay và sổ ở góc dưới bên phải; phía trên tối, thoáng để đặt chữ.
- **Prompt để dán vào công cụ AI:** [mở prompt a02](assets-prompts-en.md#a02).
- **Dùng tại:** s083 (v79).

### a03 — Bưu kiện trên bàn

- **Tên file:** `a03-parcel-on-desk.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a03-parcel-on-desk.png`
- **Cần có:** Bưu kiện giấy nâu không nhãn trên bàn tối, cạnh một lá thư gấp bằng giấy ngà, ánh đèn bàn ấm. Bưu kiện ở phần dưới khung hình. Không địa chỉ, tem, chữ đọc được hay dấu quân đội. Chọn bưu kiện đã mở để dùng tiếp cho clip c02.
- **Prompt để dán vào công cụ AI:** [mở prompt a03](assets-prompts-en.md#a03).
- **Dùng tại:** s005 (v04), s027 (v25), s030 (v28), s084 (v80).

### a04 — Bầu trời sao tối

- **Tên file:** `a04-dark-starfield.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a04-dark-starfield.png`
- **Cần có:** Bầu trời đêm gần như đen với những ngôi sao thưa, sát dưới là đường chân trời sa mạc mỏng. Vùng giữa rộng và tối. Không tàu bay hay chòm sao tự bịa.
- **Prompt để dán vào công cụ AI:** [mở prompt a04](assets-prompts-en.md#a04).
- **Dùng tại:** s017 (v16), s068 (v64), s069 (v65), s077 (v73), s082 (v78).

### a08 — Điện thoại quay số

- **Tên file:** `a08-rotary-phone.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a08-rotary-phone.png`
- **Cần có:** Điện thoại bàn quay số kiểu cũ trên bàn gỗ trong phòng tối, không người, không nhãn hiệu. Đặt điện thoại lệch trái, bên phải chừa khoảng trống. Đây là đạo cụ minh họa câu chuyện.
- **Prompt để dán vào công cụ AI:** [mở prompt a08](assets-prompts-en.md#a08).
- **Dùng tại:** s021 (v20), s022 (v21), s023 (v22), s025 (v24), s044 (v41).

### a09 — Bóng nữ y tá

- **Tên file:** `a09-nurse-silhouette.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a09-nurse-silhouette.png`
- **Cần có:** Bóng nữ y tá trưởng thành trong đồng phục trơn kiểu thập niên 1940, đứng cạnh ô cửa tối, nhìn từ sau lưng hoặc qua vai. Nhân vật ở bên phải, chừa trống bên trái; không lộ gương mặt, phù hiệu hay chân dung một người thật cụ thể.
- **Prompt để dán vào công cụ AI:** [mở prompt a09](assets-prompts-en.md#a09).
- **Dùng tại:** s007 (v06), s016 (v15), s038 (v35), s075 (v71).

### a10 — Tập giấy đánh máy

- **Tên file:** `a10-typed-pages.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a10-typed-pages.png`
- **Cần có:** Những tờ giấy cũ và một lá thư gấp trên bàn. Các dòng giống chữ đánh máy phải mờ, không đọc được. Không dấu mật, con dấu, chữ ký hay tiêu đề cơ quan. Chỉ minh họa tập giấy được kể trong sách, không dựng bản sao tài liệu thật.
- **Prompt để dán vào công cụ AI:** [mở prompt a10](assets-prompts-en.md#a10).
- **Dùng tại:** s013 (v12), s019 (v18), s020 (v19), s028 (v26), s029 (v27), s034 (v32), s074 (v70), s081 (v77).

### a11 — Chiếc ghế trống

- **Tên file:** `a11-empty-chair.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a11-empty-chair.png`
- **Cần có:** Một chiếc ghế trống bên kia bàn tối, điện thoại đặt lệch một bên, ánh đèn bàn yếu. Khung hình có khoảng đen rộng. Không người hoặc biểu tượng tang lễ.
- **Prompt để dán vào công cụ AI:** [mở prompt a11](assets-prompts-en.md#a11).
- **Dùng tại:** s024 (v23), s031 (v29), s032 (v30).

### a12 — Đường sa mạc ban đêm

- **Tên file:** `a12-desert-road-night.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a12-desert-road-night.png`
- **Cần có:** Đường sa mạc New Mexico vào ban đêm, ánh đèn xe ở rất xa, đường chân trời tối và dịu. Không bảng tên căn cứ hay chi tiết định vị khiến người xem tưởng là hiện trường đã xác thực.
- **Prompt để dán vào công cụ AI:** [mở prompt a12](assets-prompts-en.md#a12).
- **Dùng tại:** s037 (v34).

### a13 — Cảnh tiếp xúc từ xa

- **Tên file:** `a13-distant-encounter-sit.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a13-distant-encounter-sit.png`
- **Cần có:** Cảnh sa mạc đêm nhìn từ xa, alien ngồi trên đất ở nửa phải, dùng đúng tỷ lệ đầu/thân và màu da từ a17 mới. Dáng gầy có sức nặng, bóng tiếp xúc với đất, ánh sáng yếu có nguồn rõ. Không phóng lớn thành chân dung, không nhân vật hoạt hình. Địa hình và vài mảnh vụn mơ hồ chỉ gợi bối cảnh tưởng tượng; không thi thể, không thiết kế phi thuyền rõ, không dấu quân đội.
- **Prompt để dán vào công cụ AI:** [mở prompt a13](assets-prompts-en.md#a13).
- **Dùng tại:** s039 (v36).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a14 — Túi y tế

- **Tên file:** `a14-medical-bag.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a14-medical-bag.png`
- **Cần có:** Cận vừa một túi y tế da cũ màu nâu sẫm/đen, dáng hộp có miệng mở bằng khung cứng, hai quai ngắn và khóa gài kim loại đơn giản, đặt ở góc dưới-trái trên nền đất sa mạc. Da có thớ, nếp gấp tại đường khâu, cạnh sờn và bụi mịn; túi hơi lún, có bóng tiếp xúc với đất. Phần sau là sa mạc đêm mờ và khoảng tối rộng phía trên. Ánh đèn pin ngoài khung từ trên-trái chiếu cả túi và đất cùng hướng. Hình có cảm giác chụp đạo cụ thật, không giống túi du lịch/bao thể thao bóng nhựa, không quai đeo dài, bánh xe, logo hay chữ. Không yêu cầu đúng một mẫu quân trang lịch sử chưa kiểm chứng.
- **Prompt để dán vào công cụ AI:** [mở prompt a14](assets-prompts-en.md#a14).
- **Dùng tại:** s040 (v37).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a15 — Hành lang căn cứ minh họa

- **Tên file:** `a15-base-corridor.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a15-base-corridor.png`
- **Cần có:** Hành lang cơ quan đơn sơ kiểu thập niên 1940 với một ô cửa sáng yếu. Không biển hiệu chính thức, không khẳng định đây là hành lang căn cứ Roswell thật. Ánh sáng dịu, tương phản vừa phải.
- **Prompt để dán vào công cụ AI:** [mở prompt a15](assets-prompts-en.md#a15).
- **Dùng tại:** s045 (v42).

### a16 — Hai ghế đối diện, góc ngang

- **Tên file:** `a16-facing-chairs-side.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a16-facing-chairs-side.png`
- **Cần có:** Góc ngang hai ghế đối diện, y tá bên trái, alien bên phải, giữ đúng phòng/đèn/trang phục của a01 mới và khuôn mặt/da/tỷ lệ alien của a17 mới. Da có vân nhỏ và nếp gấp, mắt đen phản sáng nhẹ, tay chân gầy có khớp, mỗi bàn tay/chân lộ ra có đúng ba ngón. Cả hai ngồi tĩnh với trọng lượng tự nhiên, không chạm nhau, không lộ mặt y tá và không giống nhân vật 3D.
- **Prompt để dán vào công cụ AI:** [mở prompt a16](assets-prompts-en.md#a16).
- **Dùng tại:** s043 (v40), s046 (v43), s048 (v45), s049 (v46), s061 (v58), s076 (v72).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a17 — Chân dung Airl — ảnh chuẩn tạo hình

- **Tên file:** `a17-airl-portrait.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a17-airl-portrait.png`
- **Cần có:** Chân dung từ đỉnh đầu đến ngực, gần chính diện hơi xoay 10–15 độ, nhân vật lệch phải, không đưa tay lên ngực. Dùng ảnh alien cận mặt thứ hai người dùng gửi làm chuẩn: đầu cao lớn, mặt dưới góc cạnh thu nhỏ về cằm, hốc mắt rõ, mắt hạnh nhân đen bóng có phản chiếu nhỏ. Da xám xanh có đốm màu nhẹ, lỗ chân lông nhỏ, nếp nhăn quanh mắt và nếp gấp cổ, không nhẵn bóng như nhựa. Mũi rất thấp và đường miệng khép mảnh theo ảnh mẫu; không tai ngoài, không tóc. Chiếu sáng mềm từ trên-trái, bóng đổ thật, nền gần đen. Không chép logo hoặc nút phát trong ảnh tham chiếu. Đây là ảnh chuẩn tạo hình mới, cần làm trước.
- **Prompt để dán vào công cụ AI:** [mở prompt a17](assets-prompts-en.md#a17).
- **Dùng tại:** s052 (v49), s055 (v52), s056 (v53), s057 (v54), s062 (v59), s064 (v60).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a18 — Airl ngồi toàn thân

- **Tên file:** `a18-airl-seated.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a18-airl-seated.png`
- **Cần có:** Toàn thân alien ngồi trên ghế đơn, lấy a17 mới làm chuẩn. Giữ đầu cao, mặt góc cạnh, da xám xanh có chi tiết nhỏ, cổ gầy có nếp gấp, xương đòn và khớp vừa phải, không thân em bé bụng tròn. Bàn chân đặt trên sàn để thấy trọng lượng; bàn tay tựa nhẹ trên đùi, mỗi tay/chân có đúng ba ngón tách rõ. Giữ bóng và chất liệu như cảnh quay thật, không tư thế người mẫu, không thước đo hoặc ảnh quét y khoa.
- **Prompt để dán vào công cụ AI:** [mở prompt a18](assets-prompts-en.md#a18).
- **Dùng tại:** s054 (v51), s059 (v56), s060 (v57).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a19 — Bàn tay ba ngón

- **Tên file:** `a19-three-digit-hand.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a19-three-digit-hand.png`
- **Cần có:** Cận một bàn tay alien đặt yên trên bề mặt gỗ tối, đúng ba ngón dài có khớp; đếm đủ ba đầu ngón, không có ngón cái thứ tư hoặc hai ngón chồng làm khó đếm. Da xám xanh loang nhẹ và nếp gấp khớp đồng nhất với a17 mới, không da tay người trắng hồng. Móng không nổi bật, ánh sáng mềm làm rõ chất da và bóng tiếp xúc; không X-quang, không sơ đồ hoặc nhựa mô hình.
- **Prompt để dán vào công cụ AI:** [mở prompt a19](assets-prompts-en.md#a19).
- **Dùng tại:** s058 (v55, nền đồ họa).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### a20 — Trái Đất trong đêm

- **Tên file:** `a20-earth-night-concept.png`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/a20-earth-night-concept.png`
- **Cần có:** Trái Đất cách điệu nhìn từ xa, mặt đêm trong không gian đen rộng. Không tàu vũ trụ, tín hiệu radar hay lớp chữ. Đây là hình gợi ý tưởng, không phải ảnh chứng minh có hoạt động giám sát.
- **Prompt để dán vào công cụ AI:** [mở prompt a20](assets-prompts-en.md#a20).
- **Dùng tại:** s071 (v67), s072 (v68).

## Clip AI tạo từ ảnh — 4 file

### c01 — Máy quay tiến vào phòng đối thoại

- **Tên file:** `c01-silent-room.mp4`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/c01-silent-room.mp4`
- **Cần có:** Tạo lại clip 6 giây từ a01 mới sau khi đã chốt a17 mới. Giữ nguyên tạo hình alien có da xám xanh có vân, phòng, hai ghế, y tá và ánh sáng. Không dùng lại khung hình đầu từ phiên bản alien 3D cũ.
- **Chuyển động:** Tiến máy rất chậm vào khoảng giữa hai ghế, một cảnh liên tục 6 giây. Khóa nhận dạng alien, vân da, phòng và hướng sáng theo a01 mới; cả hai nhân vật ngồi yên, không chớp mắt, nói, cử động miệng hoặc biến mặt. Không tạo nhạc/thoại trong clip.
- **Prompt để dán vào công cụ AI:** [mở prompt c01](assets-prompts-en.md#c01).
- **Dùng tại:** s001 (v01).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

### c02 — Máy quay tiến về bưu kiện

- **Tên file:** `c02-parcel-reveal.mp4`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/c02-parcel-reveal.mp4`
- **Cần có:** Clip 6 giây tạo từ ảnh a03: bưu kiện đã mở trên bàn. Dùng chính ảnh đã duyệt làm khung hình đầu, giữ nguyên giấy tờ và đồ vật.
- **Chuyển động:** Máy quay tiến nhẹ về bưu kiện vốn đã mở. Giấy và đồ vật đứng yên; không có bàn tay đi vào khung hình, không diễn hoạt động mở bưu kiện. Một cảnh liên tục, không chữ hay hình mờ.
- **Prompt để dán vào công cụ AI:** [mở prompt c02](assets-prompts-en.md#c02).
- **Dùng tại:** s026 (v25).

### c03 — Máy quay trôi trên đường đêm

- **Tên file:** `c03-night-road.mp4`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/c03-night-road.mp4`
- **Cần có:** Clip 6 giây tạo từ ảnh a12: con đường sa mạc trong đêm. Dùng chính ảnh đã duyệt làm khung hình đầu, giữ nguyên đường và đường chân trời.
- **Chuyển động:** Máy quay trôi chậm về phía trước dọc con đường. Không cắt cảnh, không xuất hiện thêm xe hoặc biển báo. Giữ đường và đường chân trời ổn định; không chữ hay hình mờ.
- **Prompt để dán vào công cụ AI:** [mở prompt c03](assets-prompts-en.md#c03).
- **Dùng tại:** s036 (v34).

### c04 — Máy quay tiến về mặt Airl

- **Tên file:** `c04-airl-close.mp4`
- **Đường dẫn:** `images/documentary/roswell-airl-part-1/c04-airl-close.mp4`
- **Cần có:** Tạo lại clip cận mặt 6 giây từ a17 mới, giữ chính xác khuôn mặt tham chiếu, chất da xám xanh có vân và nếp gấp. Không dùng ảnh a17 cũ hoặc để clip tự thiết kế lại khuôn mặt.
- **Chuyển động:** Tiến máy rất chậm về mặt tĩnh trong 6 giây, giữ nguyên khuôn mặt, vân da và nếp gấp a17 mới qua từng khung hình. Không chớp mắt, quay đầu, cười, cử động miệng, thêm nhịp thở hoặc làm da bóng nhựa. Không tạo nhạc/thoại trong clip.
- **Prompt để dán vào công cụ AI:** [mở prompt c04](assets-prompts-en.md#c04).
- **Dùng tại:** s063 (v60).
- **Cập nhật v3:** cần tạo lại; xem [checklist](regeneration-report.md).

## Nhạc và âm thanh

Chọn giọng ElevenLabs, tìm nhạc/hiệu ứng Pixabay và xem tên file/thư mục trong [audio-guide.md](audio-guide.md). Không ghép nhạc vào file giọng đọc.
