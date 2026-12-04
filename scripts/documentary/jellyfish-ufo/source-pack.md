# Bộ tư liệu thật và sổ kiểm chứng — jellyfish-ufo

Đối chiếu web ngày **18/11/2026**. Đây là danh sách thu thập, không phải xác nhận rằng file đã nằm trong repo. Nguồn đọc được trên web không tự đồng nghĩa ảnh đã được thu thập hoặc quyền dùng đã được xác nhận.

## 1. Tám file cần lấy

Đặt ở `images/documentary/jellyfish-ufo/`. Giữ bản gốc và ghi URL, tác giả, timestamp/trang, ngày truy cập, cách crop, thông tin sử dụng do nguồn/người dùng cung cấp trong `source/documentary/jellyfish-ufo/source-log.md`. Không cần tải cả trang báo thành tư liệu xuất hiện trên hình.

| ID / tên file | Cần lấy chính xác | Nguồn khởi đầu | Nhãn trên hình / lưu ý |
|---|---|---|---|
| **D01** `alaska-wide.png` | Một khung hình clip Alaska còn đủ bầu trời, cầu vồng/đường cây và vật thể; giữ ngữ cảnh, không chỉ đốm đen | S01 → S02 | `Alaska footage — reported June 2026`; credit nhân chứng, ghi nguồn bản thực sự lấy được |
| **D02** `alaska-detail.png` | Crop hình học từ **chính khung D01**, giữ cả phần trên và các dải rủ; nếu quá vỡ, không cố làm nét | Cùng bản của D01 | `Crop of the same frame`; ghi timestamp và vùng crop vào source log |
| **D03** `iraq-wide.png` | Khung từ video DVIDS còn bối cảnh mặt đất và hình vật thể, tránh thời điểm vật thể bị che | S03 | `Iraq — October 2017`; ghi timestamp tự chọn sau khi xem bản video |
| **D04** `iraq-detail.png` | Crop từ **chính khung D03**, không thay hình dạng và không xóa giao diện cảm biến nằm trên vật thể | S03 | `Crop of the same IR frame`; không tô màu như nhiệt độ đã được hiệu chuẩn |
| **D05** `nazca-spider.jpg` | Ảnh thật toàn hình địa họa **Spider**, tải bản Original từ trang file | S06 | `Nazca — Spider geoglyph`; giữ attribution như trang nguồn; không gọi là jellyfish |
| **D06** `unesco-page.png` | Screenshot gọn tiêu đề trang và đoạn mô tả tiếng Anh đầu; đủ nhận ra đây là hồ sơ UNESCO | S05 | `UNESCO World Heritage Centre`; không cần ảnh thumbnail lẫn trên trang |
| **D07** `midjourney-page.png` | Screenshot **cùng một khung** thấy r/midjourney, tiêu đề bài và ít nhất phần đầu gallery; có thể crop bỏ bình luận | S08 | `AI-art post — r/midjourney`; gallery là đối tượng điều tra, không phải tranh hang động cổ |
| **D08** `aaro-assessment.png` | Screenshot gọn trên trang DVIDS thấy tiêu đề Al Taqaddum Object và phần mô tả đánh giá balloon cluster | S03 | `AARO assessment — DVIDS`; không phải hồ sơ Alaska |

Ảnh chụp trang web ưu tiên chiều rộng 1600–2200 px với nội dung ngắn, đọc được; tránh screenshot cả trang dài hàng chục nghìn pixel. Ảnh thật giữ kích thước gốc; không upscale bằng AI, không kéo giãn, không tô thêm đường nét.

Các ảnh D01–D04 chưa được tác giả brief xem trực tiếp từ file video gốc. **Không có timestamp hay tọa độ crop đã được kiểm tra.** Khi thu thập, người dùng/agent cần nhìn thực tế và chọn khung; manifest không chứa highlight/circle đoán vị trí vật thể.

**Cách giao ít thao tác hơn:** cung cấp hai clip local ở `source/documentary/jellyfish-ufo/originals/alaska-source.mp4` và `iraq-source.mp4`; agent tự xem/chọn khung và trích D01–D04 bằng ffmpeg. Clip là nguồn để lấy ảnh, không phải đầu vào phát video của player. Nếu chỉ tìm được ảnh khung hình có nguồn rõ ràng, có thể giao ảnh thay clip.

## 2. Link nguồn và nguồn hỗ trợ điều gì

### S01 — Bài tổng hợp Alaska News

[Anchorage's viral “jellyfish UFO” was filmed in June, and it may be a kite](https://alaskanews.com/c/alaska-news/anchorages-viral-jellyfish-ufo-was-filmed-in-june-and-it-may-be-a-kite?from=stories).

- Nguồn báo chí thứ cấp: nói Sara Jane Osborn đăng clip 57 giây vào ngày 15/6; bối cảnh East Anchorage và giả thuyết diều. Bài liên kết bài đăng nhân chứng.
- Dùng trong v02 để **dẫn theo tường thuật**; không biến lời báo thành xác thực pháp y của file.
- Không đưa số lượt xem, mức độ hot ở Mỹ, tốc độ gió, giờ chính xác 22:13, kích thước mét, “biến mất”, ba phút quan sát hay dữ liệu radar vào lời dẫn bản này.

### S02 — Bài đăng nhân chứng được S01 liên kết

[Facebook reel — Sara Jane Osborn, theo liên kết từ Alaska News](https://www.facebook.com/reel/1526564019122540/).

- Tool nghiên cứu gặp màn hình đăng nhập, chưa xem/kiểm metadata trực tiếp.
- Cần lấy bản sạch gần nguồn nhất có thể để trích D01/D02. Nếu chỉ có bản phát lại, ghi đúng nơi lấy và tình trạng bản phát lại; đừng gọi đó là file camera gốc.
- Từ khóa tìm thay thế: `Sara Jane Osborn Anchorage June 15 2026 rainbow jellyfish original video`.
- Không dùng bản AI-enhanced. Nếu không lấy được khung đủ nguồn, để D01/D02 thiếu và báo lại; muốn thay hoàn toàn bằng minh họa phải sửa những đoạn VO nhắc trực tiếp khung hình, không âm thầm thay.

### S03 — Video chính thức DVIDS / AARO

[Al Taqaddum Object — DVIDS, Video ID 960331](https://www.dvidshub.net/video/960331/al-taqaddum-object).

- Bản công bố có mô tả: quan sát hồng ngoại gần Al Taqaddum, Iraq, tháng 10/2017; AARO đánh giá vật thể là chùm bóng bay có quả căng và xẹp một phần, không thể hiện đặc tính chuyển động dị thường.
- Metadata trang cho video dài khoảng 17 phút; không cần tải bản nâng nét do cộng đồng xử lý.
- Dùng khung hình cho D03/D04, phần đánh giá cho D08. Đọc thông tin credit và sử dụng hiển thị ở trang khi tải, giữ ghi nhận trong source log.
- Trang ghi ngày tháng khác độ chi tiết với báo cáo PDF bên dưới; lời dẫn chỉ dùng **October 2017**, không suy ngày từ trường Date Taken.

### S04 — Báo cáo giải quyết vụ Iraq, nguồn đối chiếu bổ sung

[AARO Al Taqaddam Case Resolution Final (PDF)](https://www.aaro.mil/Portals/136/PDFs/case_resolution_reports/AARO_Al_Taqaddam_Case_Resolution_Final.pdf).

- Kết quả tìm kiếm chính thức hiển thị báo cáo ngày 8/9/2025 và đánh giá nhất quán với chùm bóng bay, mức tin cậy cao.
- Truy cập trực tiếp PDF qua tool bị 403; **không cần lấy PDF này để hoàn thành bộ đầu vào** vì S03 đã công bố đánh giá. Không giả vờ đã đọc toàn bộ PDF hay bịa trích dẫn trang.

### S05 — UNESCO: Nazca và Palpa

[Lines and Geoglyphs of Nasca and Palpa](https://whc.unesco.org/en/list/700/).

- Nguồn bối cảnh khảo cổ: các đường/hình địa họa ở Peru gồm động vật, thực vật, hình tưởng tượng và hình học.
- Không xác nhận “hình sứa ngoài hành tinh”. D06 chỉ thể hiện bối cảnh thật.

### S06 — Một ảnh Nazca xác định rõ chủ thể

[Wikimedia Commons — File:04-Nazca Lines-nX-30.jpg](https://commons.wikimedia.org/wiki/File:04-Nazca_Lines-nX-30.jpg).

- Chủ thể ghi trên trang: Spider; tác giả PsamatheM; file gốc 5472×3648. Trang ghi CC BY-SA 4.0; lưu nguyên thông tin giấy phép và attribution, không coi mọi ảnh trên web là tự do dùng.
- Credit khởi đầu trong manifest: `PsamatheM / Wikimedia Commons / CC BY-SA 4.0`; bổ sung liên kết và ghi crop nếu có trong source log/credit xuất bản.
- Không vẽ lại chân nhện, không xoay/cắt để giấu các chi tiết làm nó bớt giống sứa. Ảnh này là ví dụ địa họa thật, **không phải ứng viên jellyfish**.

### S07 — Nghiên cứu Nazca của chính nhóm khảo sát

[Yamagata University, 24/9/2024 — AI-accelerated Nazca survey](https://www.yamagata-u.ac.jp/en/information/info/20240924).

- Nguồn sơ cấp: nhóm công bố 303 hình địa họa mới qua khảo sát thực địa hỗ trợ bởi AI; diễn giải hình dựa trên khảo sát và bối cảnh.
- Không cần đưa số lượng vào VO; nguồn hỗ trợ cách tiếp cận nghiên cứu. AI phát hiện ứng viên khảo cổ khác với AI tạo tranh minh họa.

### S08 — Gallery được đăng trong cộng đồng tạo ảnh

[r/midjourney — Jellyfish UFO confirmed by ancient cave paintings](https://www.reddit.com/r/midjourney/comments/1952wmt/jellyfish_ufo_confirmed_by_ancient_cave_paintings/).

- Bài gốc là tư liệu về **cách hình ảnh được trình bày trên mạng**, không phải nguồn khảo cổ. Trang hiện rõ cộng đồng Midjourney, tiêu đề và gallery.
- Không khẳng định nó là nguồn của mọi ảnh “sứa hang động” hoặc chắc chắn trùng hình mà chủ kênh đã thấy. Không suy mô hình/seed/tác giả ảnh nếu bài không cho biết.
- Lời dẫn chỉ nói có một bài như vậy trong cộng đồng Midjourney, không quy tội người đăng chủ ý lừa người xem.

### S09 — NASA: chất lượng dữ liệu UAP

[NASA Science — UAP FAQs](https://science.nasa.gov/uap/faqs/).

- NASA nêu hạn chế về số quan sát chất lượng cao và khả năng rút kết luận khoa học. Dùng cho v16.
- Không cần screenshot hay thêm file hình: dùng G02 cùng dòng nguồn. Không suy “NASA nói tất cả UAP là bóng bay” hoặc “chưa kết luận nên có thể là alien với xác suất ngang nhau”.

## 3. Giới hạn các tuyên bố trong bản nháp

| Nội dung | Cách dùng hiện tại |
|---|---|
| Clip Alaska có nhân chứng và được báo dẫn nguồn | Dẫn theo S01; file camera chưa được xác thực trực tiếp |
| Vật thể Alaska là gì | Chưa chốt; diều/bóng bay là giả thuyết, không dùng minh họa để chứng minh |
| Hồ sơ Iraq | Nêu đúng đánh giá AARO theo S03; không mô tả là vụ quân đội vẫn chưa giải thích được |
| Nazca có hình cổ thật | Có nguồn khảo cổ và ảnh cụ thể; không gọi hình nhện là sứa |
| Tranh hang động A06 | Tác phẩm mới, giả định; lời dẫn nói rõ ngay khi xuất hiện |
| Gallery Midjourney | Một ví dụ đã xác định được bối cảnh đăng; không đồng nhất với mọi tranh hang động |
| Cùng một UFO xuất hiện xuyên lịch sử | Giả thuyết kể chuyện, chưa có chuỗi bằng chứng trong nguồn hiện tại |
| Video “đang được tìm kiếm nhiều nhất ở Mỹ” | Không có số liệu search volume để dùng tuyên bố này |

## 4. Nếu sau này tìm được hình “sứa Nazca” hoặc tranh hang động thật

Đó là tư liệu tùy chọn, **không nằm trong tám file bắt buộc**. Cần URL ảnh gốc, địa điểm/di chỉ, người chụp/cơ quan lưu giữ và một nguồn khảo cổ nhận diện hình. Không điền niên đại chỉ theo caption mạng xã hội. Chỉ bổ sung sau khi cập nhật lời dẫn/manifest; không tráo D05 hoặc A06 rồi giữ VO cũ.

Không cần người dùng tìm thêm hàng chục ảnh cổ để kéo dài tập. Tám hình tư liệu ở mục 1 đã đủ cho kịch bản nháp hiện có.
