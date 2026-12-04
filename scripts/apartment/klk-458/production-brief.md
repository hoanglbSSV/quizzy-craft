# Brief demo v2: KLK Develop · Không gian thật. Dấu ấn riêng.

Ngày lập và cập nhật: 19/11/2026. **v2 thay thế art direction album giấy bằng hướng hiện đại, sang trọng theo KLK Develop.** Đầu ra cần dựng ở bước triển khai: **video dọc 9:16, 1080 × 1920, 30fps, đúng 42 giây**. Tài liệu hiện tại là brief; [storyboard tĩnh v2](storyboard.html) minh họa bố cục, chưa phải video hoặc preview chuyển động.

Brief dùng chung để xây skill: [make-apartment-short](../skill-brief.md). Nhận diện và tài nguyên thương hiệu: [KLK Develop](../klk-develop-brand-direction.md). Dùng cùng bộ dựng, preset và schema của brief đó; không viết một engine riêng cho demo.

## 1. Ý tưởng và phạm vi nội dung

**Không gian thật. Dấu ấn riêng.** — giới thiệu căn hộ bằng ảnh lớn, typography hiện đại và nhịp chuyển cảnh tinh gọn trong nhận diện navy–vàng kim của KLK Develop. Bố cục bất đối xứng, nền tối/sáng luân phiên và đường vàng dẫn hướng tạo hệ hình ảnh riêng. Từ tổng thể đến sofa/ánh đèn, bếp và bàn ăn, rồi kết thúc với thương hiệu và lời mời tìm hiểu thêm. Cảm giác sang trọng đến từ cách trình bày, không phải lời khẳng định căn hộ thuộc phân khúc hạng sang.

Đây là bản giới thiệu các khu vực nhìn thấy trong bộ ảnh. Cả 4 ảnh tập trung vào phòng khách và khu bếp–bàn ăn; không có ảnh phòng ngủ, phòng tắm hoặc tiện ích. Không dựng thành chuyến tham quan toàn căn hộ. `KLK-458` là mã bộ ảnh tạm lấy từ tên file, chưa phải tên dự án hoặc mã căn đã được xác nhận.

42 giây khả thi theo dạng brochure chuyển động, nhưng cần dùng lại một số góc với vai trò khác: tổng quan, chỉ chi tiết và nhìn lại. Không thể lấy 4 ảnh này để tạo 42 giây góc quay mới có căn cứ. Brief giữ đúng mục tiêu 42 giây; nếu sau này muốn nhịp nhanh hơn, có thể biên tập thêm bản 24–30 giây từ cùng dữ liệu.

Video mẫu chỉ giúp tham khảo dạng nội dung. Thiết kế v2 phát triển riêng từ nhận diện KLK, không giữ tổ hợp Polaroid, băng dính, ảnh nghiêng và mask tròn của mẫu. Không sử dụng tên The Victoria Village, 17 triệu/tháng, 70 m², 2 phòng ngủ hoặc 2 phòng tắm của mẫu.

## 2. Tài nguyên đã có

Đã sao chép nguyên file từ `C:/Users/lb_hoang.BRYCENVN/Downloads/` vào repo; cả 4 bản sao có SHA-256 trùng file gốc. Mỗi ảnh có kích thước **2568 × 1926, tỷ lệ 4:3**. Đường dẫn dưới đây tính từ gốc repo.

| ID | File | Nội dung nhìn thấy | Vai trò dựng |
|---|---|---|---|
| `living-wide` | `images/apartment/klk-458/KLK-458_01.jpg` | Góc phòng khách, sofa xám, đèn sàn vàng ấm, bàn trà, kệ thấp, cửa kính và rèm | Ảnh chính mở đầu, toàn cảnh phòng khách, callout |
| `living-close` | `images/apartment/klk-458/KLK-458_02.jpg` | Cận sofa, gối caro, đèn sàn, bàn trà, một phần rèm/cửa kính | Crop chi tiết lớn kết hợp toàn ảnh nhỏ trong bố cục chữ nhật |
| `kitchen` | `images/apartment/klk-458/KLK-458_03.jpg` | Khu bếp chữ L, tủ trên sáng màu, tủ dưới vân gỗ, bồn rửa, đèn hắt, tủ lạnh và một phần bàn ăn | Tổng quan bếp, nhãn chi tiết bếp |
| `reverse-wide` | `images/apartment/klk-458/KLK-458_05.jpg` | Góc từ phía sofa nhìn về bếp, bàn ăn và lối cửa | Thể hiện quan hệ giữa khu khách, bếp và bàn ăn |

Ảnh có nhiễu và độ sáng/màu không hoàn toàn đồng nhất; vùng cửa kính ảnh 01–02 tối. Tận dụng chất ấm của đèn, cân bằng nhẹ ảnh bếp; không cố biến bộ ảnh thành căn hộ ngập nắng. Kiểm crop trước khi chỉnh ảnh. Không suy từ màn hình trên tường thành “hệ thống smart home”; không suy vật liệu vân gỗ thành gỗ tự nhiên.

Đã có thêm nhận diện chính thức KLK Develop: `images/brand/klk-develop/brand-reference.jpg` và biểu trưng trích nguồn `images/brand/klk-develop/emblem-crop.png`. Dùng biểu trưng nguyên bản cùng text tên thương hiệu; bản PNG là crop từ JPEG, chưa phải logo master. Không dùng toàn banner làm nền cho mọi cảnh.

Chưa có: tên dự án, địa chỉ, diện tích, giá bán/thuê, số phòng, hotline, URL, nhạc và file giọng đọc. **Demo bỏ các trường này**, vẫn có thể dựng đầy đủ phần hình và CTA. KLK Develop là thương hiệu giới thiệu, không tự đổi thành tên dự án/căn hộ.

## 3. Chỉ đạo mỹ thuật

| Thành phần | Đề xuất cho demo |
|---|---|
| Nền | Navy `#112339` xen ivory `#F5F4F0`; sạch, không texture giấy |
| Chữ chính | Trắng `#FAF9F5` trên nền tối, navy trên nền sáng |
| Màu nhấn | Gold `#C8A45C`, gold sáng `#E3C889`; nét và điểm nhấn nhỏ |
| Ảnh | Chữ nhật, tràn một mép hoặc theo lưới; không viền Polaroid, không xoay ảnh |
| Hình học | Đường vàng 2–3px; nét xiên nhỏ ở mép khung gợi kiến trúc |
| Chú giải | Số nhỏ trên ảnh, danh sách ngắn bên dưới; không pill bao quanh đồ vật |
| Font | Headline và nội dung dùng Inter local 400–600; serif chỉ cho text tên thương hiệu, không coi là wordmark master |
| Nhận diện | Biểu trưng gốc và `KLK Develop` ở header/closing, tỷ lệ nhất quán |
| Nhịp | Mượt, tiết chế, có khoảng nghỉ; chuyển bằng mép ảnh và đường vàng |

Đây là token làm việc dựa trên ảnh nhận diện, chưa phải mã màu brand guideline được xác nhận. Lề chữ ở khung 1080 × 1920: `x=80..900`, `y=180..1540`. Ảnh và trang trí có thể mở rộng hơn vùng chữ; giữ vùng đáy 380px ít thông tin. Headline 84–104px, phụ đề 36–42px, chú giải 34–38px. Chữ dài được xuống dòng chủ động.

Ảnh tổng quan giữ tỷ lệ 4:3, khoảng 920–1000px rộng tùy bố cục. Cảnh chi tiết có crop chữ nhật lớn kèm ảnh đầy đủ từ cùng nguồn. Riêng closing có thể dùng ảnh đã xuất hiện làm nền phủ navy; crop ở đó là nền trang trí, không dùng thay ảnh tổng quan.

Storyboard dùng Inter local và serif hệ thống cho text thương hiệu; chưa có master wordmark/font chính thức. Khi dựng chính thức cần đo chữ thật và tính điểm số từ anchor nguồn; không coi tọa độ tĩnh là đã kiểm pan/zoom động.

## 4. Timeline 42 giây và nội dung chữ

Tổng thời lượng: `5 + 5 + 7 + 5 + 7 + 6 + 7 = 42s`. Các khoảng dưới đây là khoảng dựng trên master timeline. Chuyển cảnh chiếm phần cuối cảnh trước, đã nằm trong 42 giây, không cộng thêm ở cuối.

| Cảnh | Thời gian | Preset / ảnh | Chữ chính xác | Hình và motion đề xuất |
|---|---|---|---|---|
| S01 | 00:00–00:05 | `hero-reveal`; 01 | `Không gian thật.` / `Dấu ấn riêng.` · nhãn `Bộ ảnh căn hộ · KLK-458` | Nền navy, header KLK, một ảnh lớn giữ 4:3 lệch phải. Nét vàng mở mép ảnh rồi reveal ảnh/chữ trong khoảng 0,6s; không mở đầu bằng logo dài. |
| S02 | 00:05–00:10 | `editorial-wide`; 05, nền sáng | `Một nhịp sống,` / `liền mạch.` · caption `Phòng khách · bếp · bàn ăn` | Chuyển sang ivory; ảnh tràn mép trái, headline lệch trái. Giữ đủ ba khu vực; tương phản nhịp sáng/tối với S01. |
| S03 | 00:10–00:17 | `indexed-features`; 01, nền tối | `Phòng khách.` · caption `Tông trung tính, ánh đèn ấm` · chú giải theo mục 5 | Ảnh lớn, marker số nhỏ trên sofa/đèn; chú giải ở panel dưới ảnh. Thay marker/chú giải theo cue, tối đa hai cặp cùng lúc. |
| S04 | 00:17–00:22 | `detail-split`; 02 | `Ánh sáng ấm.` / `Khoảng nghỉ riêng.` · caption `Sofa & ánh đèn ấm` | Crop chữ nhật lớn nhấn đèn và sofa; ảnh toàn cảnh nhỏ từ cùng nguồn đặt lệch góc dưới phải. Không khung giấy hoặc ảnh tròn. |
| S05 | 00:22–00:29 | `indexed-features`; 03, nền sáng | `Góc bếp,` / `gọn gàng.` · chú giải theo mục 5 | Bếp chữ L giữ đủ bối cảnh, marker trên tủ/đèn/bồn rửa, chú giải dưới ảnh. Không gọi “bếp đầy đủ thiết bị”. |
| S06 | 00:29–00:35 | `editorial-wide`; 05, tiêu đề dưới | `Bếp &` / `bàn ăn.` · caption `Góc nhìn từ phòng khách` | Ảnh phía trên, tiêu đề lớn và caption chia cột phía dưới. Pan/zoom tối đa 4%, hướng sự chú ý về bàn ăn, vẫn giữ quan hệ không gian. |
| S07 | 00:35–00:42 | `brand-close`; nền ảnh 01 | `Xem tận mắt.` / `Cảm nhận riêng.` · caption `Khám phá căn hộ cùng KLK Develop` · CTA `Nhắn tin để tìm hiểu thêm` · mã `KLK-458` | Ảnh làm nền với lớp navy; biểu trưng nguyên bản và tên KLK rõ. CTA hình chữ nhật nhấn vàng, hoàn chỉnh trước 37,0s và giữ đến hết. Không hotline/URL/QR giả. |

Các dòng như “Dấu ấn riêng”, “Khoảng nghỉ riêng”, “gọn gàng” là copy sáng tạo cho demo. Không biến chúng thành tuyên bố về chất lượng pháp lý, tiện ích, công năng chưa thấy hoặc điều kiện thuê/bán.

## 5. Cue chi tiết cho callout và crop

Tọa độ dưới đây ước lượng bằng quan sát ảnh, theo `[x,y]` từ trái trên trong ảnh nguồn đã chỉnh hướng. Đây là điểm xuất phát, **phải xem lại trên style frame**. Không suy ra nhãn bằng OCR từ ảnh mẫu.

| Cảnh | Nhãn | Anchor nguồn | Thời gian hiện tuyệt đối |
|---|---|---|---|
| S03 / 01 | `Sofa tông xám` | `[0.24, 0.68]` | 10,8–13,9s |
| S03 / 01 | `Đèn sàn ánh ấm` | `[0.35, 0.47]` | 11,7–16,4s |
| S03 / 01 | `Kệ thấp tông gỗ` | `[0.76, 0.73]` | 14,0–16,4s |
| S05 / 03 | `Tủ bếp sáng màu` | `[0.58, 0.35]` | 22,8–25,7s |
| S05 / 03 | `Đèn hắt dưới tủ` | `[0.61, 0.48]` | 23,8–28,4s |
| S05 / 03 | `Bồn rửa` | `[0.57, 0.61]` | 25,9–28,4s |

Mỗi điểm số reveal trong 0,2–0,3s, chú giải tương ứng xuất hiện dưới ảnh; fade-out khoảng 0,2s. Đánh số 01/02/03 theo danh mục trong mỗi cảnh, không chỉ số phòng. Tọa độ marker theo ảnh, các dòng chữ ở panel cố định; không pill hoặc đường dài vắt chéo ảnh. Chú giải chỉ hiện khi marker tương ứng đang có mặt.

S04: crop lớn thử tỷ lệ `760:900`, focal khởi đầu khoảng `[0.70,0.50]`, giữ đèn và một phần sofa; đặt toàn ảnh 02 nhỏ tỷ lệ 4:3 để cung cấp bối cảnh. Đây là cùng một ảnh xuất hiện ở hai tỷ lệ, không phải hai góc camera. Duyệt lại crop thực tế; không outpaint.

## 6. Chuyển cảnh, âm thanh và lời đọc

Motion phát triển từ nhận diện kiến trúc KLK: một đường vàng mảnh dẫn mép ảnh, wipe chữ nhật, chữ hiện theo dòng và dịch chuyển ngắn. S01→S02 dùng wipe theo mép ảnh đổi nền; S02→S03 ảnh thu vào lưới feature; S03→S04 đổi sang hai tỷ lệ của ảnh 02; S04→S05 wipe ngang; S05→S06 dissolve/đổi vị trí headline; S06→S07 phủ navy lên ảnh nền và reveal CTA. Mỗi chuyển khoảng 0,4–0,7s, nằm trong tổng 42 giây. Không mô phỏng giấy, xoay thẻ hay morph chữ.

**Phương án demo mặc định: chữ trên hình, không lời đọc, không SFX.** Chưa có file nhạc nên bản dựng thử có thể không có audio; báo đúng trạng thái. Không lấy ngẫu nhiên nhạc của quiz hoặc documentary để lấp chỗ trống.

Nếu cung cấp nhạc sau: ưu tiên ambient/electronic tối giản hoặc piano tiết chế, chất hiện đại, âm sắc ấm; có thể thử khoảng 88–104 BPM. Đây là chỉ đạo lựa chọn nhạc mới, không phải BPM đã đo của mẫu. Fade-in khoảng 0,6s, fade-out trong 1,5s cuối; căn chuyển cảnh theo bài thực khi có file. Không gọi dịch vụ tạo nhạc/TTS chỉ vì có brief này.

Nếu sau này muốn thêm VO, dùng lời ngắn nói về chi tiết nhìn thấy và đo file thật trước khi khóa cue. Không ép lồng tiếng chỉ để lấp đầy 42 giây. Demo lần đầu không phụ thuộc VO.

## 7. Dữ liệu tối thiểu cho agent triển khai

```text
id: klk-458-demo
mode: demo
language: vi
profile: klk-modern-luxury-v1
brandName: KLK Develop
brandReference: images/brand/klk-develop/brand-reference.jpg
emblem: images/brand/klk-develop/emblem-crop.png
size: 1080x1920
fps: 30
duration: 42
assetSetCode: KLK-458
projectName / address / price / area / bedroomCount / bathroomCount: null
masterLogo / phone / url / qr: null
music: null
voice: []
sfx: none
cta: Nhắn tin để tìm hiểu thêm
assets: 4 file ở mục 2
scenes: 7 cảnh ở mục 4
callouts: cue ở mục 5
```

Agent chuẩn hóa thành manifest runtime đúng schema đã triển khai. Không trỏ runtime về Downloads. Đường dẫn tương đối của ảnh tính từ gốc repo rồi được bộ nạp resolve nhất quán; trang trong thư mục `labs/apartment/` cần adapter URL phù hợp.

## 8. Bàn giao và tiêu chí duyệt demo

Khi thực hiện dựng demo, cần bàn giao: manifest căn hộ, trang preview dùng module chung, các style frame, MP4 42 giây và ghi chú tài nguyên/audio. Các file này chưa được tạo ở giai đoạn brief. Hiện đã có 4 ảnh căn hộ local, ảnh nhận diện KLK gốc, biểu trưng trích nguồn, chỉ đạo thương hiệu và storyboard HTML tĩnh v2.

Kiểm tra hình tại `2.5, 7.5, 13.5, 19.5, 25.5, 32, 39` giây; bổ sung `14.8, 27.0` để thấy lượt callout thứ hai. Kiểm các chuyển cảnh quanh `5, 10, 17, 22, 29, 35` và khung sát cuối `41.9`. Phải xem chuyển động thực để đánh giá nhịp; các ảnh tĩnh không kiểm được sự mượt hoặc âm thanh.

Điều kiện đạt:

- Dùng đúng bốn ảnh đã cung cấp; thể hiện đúng phòng khách và khu bếp–bàn ăn, không thêm cảnh phòng ngủ/phòng tắm hoặc ảnh căn hộ khác.
- Tổng thể navy–gold–ivory, headline sans-serif, ảnh chữ nhật lớn và nhịp sáng/tối theo profile KLK; ảnh ngang không bị ép méo hoặc mất chủ thể vì crop tự động. Thiết kế có cấu trúc riêng, không phải album mẫu đổi màu.
- Callout chỉ đúng đồ vật ở mọi frame có pan/zoom; tối đa hai nhãn hiện cùng lúc.
- Dấu tiếng Việt đủ nét, title/caption/CTA đọc được trên điện thoại; các thông tin chính trong vùng đọc đề xuất.
- Dùng đúng nhận diện KLK đã được cung cấp, không bóp méo/vẽ lại biểu trưng; không thêm thông số căn hộ hoặc liên hệ chưa có. Không có thanh điều khiển hoặc lớp tối của ảnh chụp tham chiếu. Lớp navy ở closing là thiết kế mới có chủ đích.
- CTA hoàn chỉnh trước 37s, giữ đến hết. File xuất 1080 × 1920, CFR 30fps, **1260 frame**, H.264/yuv420p; kiểm bằng ffprobe. Nếu có audio thì AAC 48kHz, nghe hết và kiểm fade cuối.
- Báo rõ `demo`, tình trạng audio và dữ kiện đang để trống. Khi cần chuyển thành quảng cáo căn hộ cụ thể, bổ sung tên/mã đã xác nhận, mục tiêu thuê/bán, thông số muốn hiện và kênh liên hệ; chỉ thêm khi người dùng cung cấp.

## 9. Prompt bàn giao ngắn

> Dùng `scripts/apartment/skill-brief.md` v2 để triển khai skill `make-apartment-short` và bộ dựng căn hộ dùng chung, tái sử dụng `tools/render.mjs`. Áp dụng `scripts/apartment/klk-develop-brand-direction.md` và profile `klk-modern-luxury-v1`. Dựng demo theo `scripts/apartment/klk-458/production-brief.md` v2, xem `storyboard.html` về bố cục hiện đại, sang trọng. Dùng đúng 4 ảnh căn hộ trong `images/apartment/klk-458/` và tài nguyên KLK trong `images/brand/klk-develop/`. Demo 42 giây, 1080 × 1920, 30fps, 7 cảnh, chữ Việt, không VO/SFX, không tự thêm nhạc hoặc dữ kiện căn hộ. Chụp và duyệt style frame trước; nếu yêu cầu của lượt triển khai có bao gồm xuất demo, render và kiểm file hoàn chỉnh. Giữ nguyên các thay đổi khác đang có trong repo.
