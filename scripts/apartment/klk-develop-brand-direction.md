# KLK Develop · hướng nhận diện video căn hộ

Phiên bản: **v2 · Modern Luxury**, cập nhật 19/11/2026 theo yêu cầu người dùng. Thay thế hướng album giấy ở brief ban đầu. Video mẫu chỉ giúp hiểu mục tiêu giới thiệu căn hộ; thiết kế phải phát triển từ nhận diện KLK Develop và bộ ảnh thực tế.

## 1. Nguồn nhận diện và mức độ xác định

Nguồn chính thức do người dùng cung cấp: `images/brand/klk-develop/brand-reference.jpg`, 2031 × 774px. Bản trong repo giữ nguyên file gốc, SHA-256: `e0804b0201c7970448998610b5c06e1cc4d541c98b6360051e9e28d049902b34`.

Thông tin đọc được: **KLK Develop**, tagline **Your Trusted Partner in Real Estate**, dòng dịch vụ **DEVELOP · LEASE · GROW**. Không suy từ dòng dịch vụ ra hình thức thuê/bán của căn hộ KLK-458. Tagline và dòng dịch vụ là nội dung thương hiệu có thể dùng khi phù hợp, không bắt buộc đưa hết lên video 42 giây.

`images/brand/klk-develop/emblem-crop.png` là tài nguyên **trích từ JPEG**, không phải logo master/vector: crop nguồn tại `[849,58,1189,398]`, giữ pixel biểu trưng, bỏ nền sáng nối với biên crop bằng alpha. Không vẽ lại tòa nhà, vòng lá hay mũi tên. Bản này dùng cho storyboard và có thể dùng ở kích thước nhỏ phù hợp chất lượng thực tế; khi có file master thì thay cùng slot. Không dựng cả video thành một banner tĩnh.

Tên “KLK Develop” được trình bày bằng text ở storyboard để đọc rõ; font này chưa được xác nhận là font wordmark chính thức. Phân biệt text tên thương hiệu và tài sản logo master. Không tự tạo biến thể vector hay tuyên bố đã có đầy đủ brand guideline.

## 2. Ý tưởng sáng tạo

**Không gian thật. Dấu ấn riêng.** Dùng tỷ lệ, khoảng trống, ánh sáng trong ảnh và nhịp chuyển cảnh để tạo cảm giác hiện đại, sang trọng. Ảnh căn hộ chiếm vai trò chính, nhận diện làm khung dẫn chuyện. Đây là phong cách trình bày; không phải tuyên bố căn hộ thuộc phân khúc hạng sang.

Ngôn ngữ riêng: ảnh chữ nhật lớn không viền giấy; tiêu đề lệch trái; bố cục bất đối xứng; nhịp nền navy và nền trắng ngà; các số 01/02 nhỏ kết nối chi tiết với chú giải. Một đường vàng mảnh đóng vai trò xuyên suốt, có thể kéo dài thành mép khung hoặc biên wipe. Góc xiên chỉ dùng rất nhẹ ở mép sân khấu, gợi đường kiến trúc trong ảnh nhận diện.

Không đưa Polaroid, băng dính, ảnh xoay xếp chồng hoặc mask tròn của mẫu vào profile này. Không chỉ đổi màu thiết kế cũ. Biểu trưng thương hiệu vẫn giữ hình tròn gốc; quy tắc ảnh chữ nhật áp dụng cho **ảnh căn hộ**, không áp vào logo.

## 3. Token thiết kế đề xuất

Các mã dưới đây là **màu làm việc rút từ ảnh raster và điều chỉnh cho màn hình**, chưa phải mã màu thương hiệu chính thức. Ảnh có gradient, ánh sáng và nén JPEG nên không thể suy ra một bộ mã chuẩn duy nhất.

| Vai trò | Token | Cách dùng |
|---|---|---|
| Nền chính | `navy #112339` | Intro, phòng khách, chi tiết, kết thúc |
| Lớp nền phụ | `navy-soft #1E3048` | Panel hoặc gradient nhẹ |
| Vàng nhấn | `gold #C8A45C` | Đường mảnh, số, CTA, điểm neo |
| Vàng sáng | `gold-light #E3C889` | Chi tiết trên nền tối; diện tích nhỏ |
| Nền sáng | `ivory #F5F4F0` | Cảnh tổng quan, bếp, bàn ăn |
| Chữ trên nền tối | `white #FAF9F5` | Headline và caption |
| Chữ trên nền sáng | `ink #112339` | Nội dung chính |
| Chữ phụ sáng/tối | `muted-light #BDC7D2` / `muted-dark #52606D` | Caption và số cảnh |

Navy/ivory chiếm phần nền lớn; vàng khoảng 5–8% diện tích thiết kế, không nhuộm ảnh căn hộ. Chữ nhỏ trên nền sáng dùng navy, tránh vàng nhạt thiếu tương phản. Gradient vàng chỉ ở nét nhấn hoặc CTA, không phủ cả màn hình.

Typography: headline/caption dùng **Inter** local, trọng lượng 400–600, chữ hoa/thường tự nhiên, xuống dòng có chủ đích. Font serif chỉ dành cho text tên thương hiệu khi cần gần tinh thần nguồn; không sao chép kiểu tiêu đề của video mẫu. Khi triển khai chốt asset font thật và kiểm dấu tiếng Việt.

Lề nội dung quan trọng ở khung 1080 × 1920: `x=80..900`, `y=180..1540`; ảnh và trang trí có thể tràn mép. Headline khoảng 84–104px, caption 36–42px, chú giải 34–38px. Logo nhỏ có khoảng trống ít nhất 1/4 đường kính quanh nó; đây là khoảng trống thiết kế đề xuất, không phải quy chuẩn chính thức đã được cung cấp.

## 4. Motion và ảnh thật

- Chuyển cảnh bằng mép ảnh thẳng, mask chữ nhật và đường vàng dẫn hướng; khoảng 0,4–0,7s. Dùng nhịp chậm có kiểm soát, không nảy mạnh.
- Pan/zoom 2–4% trong cảnh; chuyển động ảnh và chữ có độ trễ nhẹ, không làm cả khung trôi liên tục.
- Các điểm số trên ảnh liên kết với chú giải ở panel bên dưới. Tối đa hai điểm có nhãn đồng thời; tọa độ phải theo crop/pan/zoom.
- Cảnh chi tiết có thể đặt crop lớn cạnh ảnh toàn cảnh nhỏ từ cùng file. Đây là hai cách nhìn cùng tư liệu, không phải góc camera mới.
- Giữ nguyên thực trạng và ánh sáng ảnh căn hộ. Chỉnh sáng/cân bằng trắng nhẹ nếu cần, không thay nội thất hay biến ảnh tối thành ban ngày.
- Closing dùng nền ảnh đã xuất hiện với lớp navy để tách chữ. Đây là lớp phủ thiết kế; logo luôn giữ tỷ lệ và màu gốc.

## 5. Cách đưa vào skill

Profile ID: **`klk-modern-luxury-v1`**. Nhận diện KLK là profile dữ liệu dùng lại, không hard-code vào engine cho mọi thương hiệu. Các căn hộ tiếp theo của KLK tham chiếu cùng profile và bộ tài nguyên thương hiệu.

Năm preset dùng cho demo: `hero-reveal`, `editorial-wide`, `indexed-features`, `detail-split`, `brand-close`. Preset hỗ trợ lựa chọn mặt nền sáng/tối và vị trí tiêu đề; không cần một template riêng cho từng cảnh.

Đọc cùng [brief tạo skill](skill-brief.md), [brief demo](klk-458/production-brief.md) và [storyboard v2](klk-458/storyboard.html). Phiên bản v2 thay thế toàn bộ chỉ đạo art direction cũ trong các tài liệu này.
