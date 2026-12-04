# MobiWifi 5G — brief sửa theo phản hồi khách hàng, đợt V5

Ngày lập: **18/11/2026**. Người thực hiện tiếp theo: Claude agent làm việc trong workspace `D:\OutSoure\youtube`.

**Hiệu chỉnh nền mới nhất — V5.1:** khách phản hồi bản V5 đã triển khai bị nhợt nhạt. Đọc [brief hiệu chỉnh nền theo màu đo từ hai ảnh gốc](background-correction-v5-1.md) và [bảng so sánh tám cảnh](background-review-v5-1/index.html) trước khi sửa tiếp. Bảng màu pastel ở mục 5.1 bản đầu đã được thay thế; hướng mới là giữ xanh/cyan tươi, giảm diện tích xanh tối và tăng phân vùng sáng–sâu. V5.1 mới là đề xuất, chưa áp vào runtime. Các ghi nhận ở mục 2 là lịch sử trước khi agent triển khai V5.

**Mục tiêu:** hoàn thiện video đang có bằng cách bỏ nền hộp sau logo, cập nhật đúng VO khách sửa, cải thiện cảnh mở đầu, làm nền xanh/cyan chuyển sắc tươi và rõ vùng sáng–sâu xuyên suốt, khôi phục sắc xanh tím phù hợp cho dây tín hiệu và chữ nhấn theo V1.

**Trạng thái:** agent đã triển khai phần hình V5; VO mới còn chờ như ghi nhận trong code/README. Phần nền được khách phản hồi lại và nay hiệu chỉnh theo V5.1. Các mục về logo/dây/chữ/kịch bản vẫn là yêu cầu nền tảng; không coi ghi nhận trước triển khai bên dưới là trạng thái runtime mới nhất.

## 1. Thứ tự ưu tiên và phạm vi

Khi triển khai, đọc theo thứ tự:

1. Comment mới của khách và bảng kịch bản/VO đính kèm trong hội thoại, đã được cụ thể hóa tại tài liệu này.
2. Code runtime đang chạy: `promo/mobiwifi/mobiwifi-launch.js`, `app.js`, `style.css`, `index.html`.
3. Code V1 trong `promo/mobiwifi/archive/` để đối chiếu màu dây/chữ và cảm giác tín hiệu; chỉ lấy phần cần thiết.
4. `style-v1-refresh.md`, `style-correction-v4.md`, `style-correction-v3.md`, `production-brief.md`, `timeline.json` dùng để hiểu lịch sử. Các chỉ dẫn xung đột với comment mới được thay thế trong đợt này.

Đặc biệt, các yêu cầu cũ về **giữ nguyên tất cả gradient nền đã duyệt**, **dùng nền navy đỡ logo** và **hạn chế điểm nhấn tím theo hướng style cũ** được điều chỉnh theo comment mới trong lần sửa này. Tuy nhiên, khách chấp nhận màu dây/chữ V1 không đồng nghĩa phải trả lại nền xanh đêm đậm hoặc toàn bộ thiết kế V1.

Giữ bộ khung sản phẩm hiện tại: video tiếng Việt, 1920×1080, 30fps, 30 giây; tám cảnh tại các mốc `0 / 3 / 7 / 10 / 13 / 16 / 20 / 26 / 30s`; font Inter; packshot thật; bố cục và nội dung thương mại V2. Tinh chỉnh hoạt cảnh trong từng cảnh để khớp VO mới. Nếu sau khi đo audio vẫn không thể vừa khung, báo rõ đoạn và số giây cần thêm trước khi thay mốc cảnh hoặc tổng thời lượng.

## 2. Kết quả rà soát thực tế

Đã đọc code và tài liệu các đợt style, xem ảnh review local, mở runtime bằng Chrome headless tại `2.96 / 8.8 / 28.8s`, kiểm tra asset logo và đo tám MP3 bằng `ffprobe`.

| Hạng mục | Hiện trạng có thể kiểm chứng | Hệ quả cho lần sửa |
|---|---|---|
| Nền | `MOBI.surfaces` đã có radial + linear gradient, nhưng phần lớn 0–26s vẫn dùng `#0C1262 / #120D88 / #2C1180`, khá tối và gần nhau | Cần thay tương quan sáng/tối và độ bão hòa đủ rõ; chỉ thêm gradient hoặc tăng glow một ít sẽ không giải quyết cảm giác xanh trơn, đậm |
| Logo | PNG trắng–đỏ có kênh alpha; bốn góc ảnh trong suốt. Hộp navy `#0C1B50`, viền và bóng đến từ `.brandLockup` | Sửa wrapper/CSS cho cả logo góc và logo cuối; không cần tách nền ảnh hoặc vẽ lại logo |
| Dây hook | `SLATE` trong `app.js` đang là xám bạc, ví dụ `#A5B2BB` | Có nguồn xanh tím V1 rõ ràng để phục hồi có chọn lọc |
| Màu được ghi mỗi frame | `renderAt()` đặt lại màu dây và light sweep số 400; `setSignalColors()` cập nhật SVG gradient/vòng sóng | Phải sửa đúng nguồn ghi màu, không chỉ CSS hoặc stop SVG ban đầu |
| VO | Đủ `vo2/v01.mp3`…`v08.mp3`; `VOICE_READY=true`. Text khai báo hiện chưa khớp các câu mới trong ảnh khách | Không đánh dấu xong chỉ vì đủ file. Phải nghe/đối chiếu từng file với bản thoại mới |
| Tài liệu | README, `voice-list.md`, một số ghi chú vẫn nói đang chờ VO hoặc `VOICE_READY=false` | Cập nhật trạng thái theo thực tế sau khi sửa; tránh agent sau hiểu sai |
| Render | Runtime ở các mốc kiểm tra không phát sinh `pageerror`; ảnh/font tải đủ; tổng 30s | Đây là kiểm tra nền hiện trạng, chưa xác nhận chất lượng chuyển động hoặc lời đọc mới |

Không suy ra nội dung MP3 từ tên file hoặc độ dài. Đợt rà soát này đã đo thời lượng, **chưa nghe/transcribe để xác nhận nội dung tám file**.

## 3. Chuyển comment thành yêu cầu triển khai

| Comment khách | Cách hiểu để triển khai | Dấu hiệu hoàn thành |
|---|---|---|
| “Logo MBF không cần để nền vuông, cứ cho thẳng logo vào nền” | Bỏ mọi mảng chữ nhật/bo góc riêng làm bệ logo, cả góc màn hình và khung kết | Chỉ còn logo trắng–đỏ trên nền chung, không có ô navy, viền hoặc bóng hộp |
| “Voice-over có chỉnh sửa lại” | Dùng đủ tám câu trong bảng ở mục 7, không dùng lại bản text V2 rút gọn | File audio, text khai báo và bảng thoại khớp nhau; đọc rõ, không tràn cảnh |
| “Hình đoạn đầu chưa đẹp, tone xanh kiểu đậm nhạt, không phải xanh trơn — áp dụng toàn video” | Chỉnh bố cục/độ gọn của hook và thiết kế nền có vùng sáng, trung gian, chiều sâu dễ nhận ra ở mọi cảnh | Hook sạch và có điểm nhìn; khi xem nhỏ vẫn thấy nền chuyển sắc, không thành một mảng xanh |
| “Dây mạng và màu text để xanh tím như video V1 là OK” | Giữ cơ chế dây/chữ đã có; phục hồi màu xanh tím cho dây và chữ nhấn theo vai trò | Có sắc cyan–blue–lavender, không còn dây bạc làm chủ đạo; chữ thông tin vẫn dễ đọc |
| “Giảm tone xanh, nhìn vẫn bị đậm; tham khảo các post” | Giảm diện tích nền xanh chàm tối, nâng vùng sáng bằng cyan/azure có màu tươi theo hai ảnh gốc | Chuyển sắc rõ, không pastel/bạc màu và không quay về xanh đêm phủ khung; xem V5.1 |

## 4. Đọc đúng các hình tham khảo khách gửi

Hai post khách gửi đã được lưu khi rà soát V5.1: [DATA cyan](../../source/mobifone/references/client-background/data-cyan.jpg) và [MobiWifi xanh/tím](../../source/mobifone/references/client-background/speed-purple-blue.jpg). Đọc thêm [kết quả lấy mẫu màu](background-correction-v5-1.md). Các clip/ảnh nghiên cứu cũ ở thư mục references không thay thế hai ảnh này; bảng kịch bản và ảnh chụp video bên dưới vẫn tham chiếu từ hội thoại gốc.

**Tham khảo A — post “TỐC ĐỘ SIÊU NHANH / KẾT NỐI LIỀN MẠCH”.** Nền có chuyển từ tím/mận ở trái sang xanh ở phải, các vùng sáng cyan có chiều sâu. Dây tín hiệu có lõi sáng và viền xanh tím; người/thiết bị trắng nổi trên nền. Lấy cách phối các lớp màu và dẫn mắt bằng đường sáng. Dải đỏ mận là thành phần của post tham khảo, không phải yêu cầu phải thêm một mảng đỏ lớn vào video.

**Tham khảo B — post “DATA MỖI NGÀY / KẾT NỐI ĐẮM SAY”.** Cảm giác tổng thể sáng hơn nhờ sky blue/cyan, vùng xanh đậm chỉ tạo chiều sâu cục bộ, có vòng sáng xanh và chút tím. Đây là tham khảo chính cho việc làm nền nhẹ và thoáng hơn. Các thông tin `60GB`, `100.000đ`, `PT100`, `9199`, biểu tượng mạng xã hội và nhân vật thuộc post khác, không đưa vào quảng cáo MobiWifi.

**Tham khảo C — bảng kịch bản 00–30s có chữ VO màu đỏ.** Đây là nguồn cho nội dung thoại mới ở mục 7 và thứ tự tám cảnh. Ghi chú “font text và hiệu ứng dây hiện tại OK” được hiểu là tiếp tục dùng hệ chữ/hiệu ứng hiện có, tập trung sửa chất lượng thể hiện và màu.

**Tham khảo D — ảnh chụp video tốc độ, số đang chạy ở 267 Mbps.** Tham khảo bố cục máy trắng bên phải, chữ/số bên trái và dải sáng cyan chuyển tím quanh máy. `267` là một thời điểm trong counter; giá trị chốt vẫn là **400 Mbps**. Ô trắng sau logo trong ảnh này không áp dụng vì khách đã yêu cầu bỏ nền logo.

Mượn cách phối màu/ánh sáng, không sao chép bố cục poster vuông vào khung ngang. Không biến video thành slideshow các post hoặc thêm nhân vật/ảnh stock ngoài phạm vi yêu cầu.

## 5. Art direction cho nền, logo, dây và chữ

### 5.1. Nền: cyan/xanh tươi, chuyển sáng–sâu theo hai ảnh gốc (V5.1)

**Mục này đã được thay sau phản hồi bản V5 bị nhợt nhạt.** Bảng đề xuất trước gồm `#315E99 / #4C8ECC / #86BFE2 / #B2DDED / #6F70B1 / #ADA2D0` dẫn đến nền pastel; không dùng tiếp bảng đó làm đích nghiệm thu.

Đọc [brief hiệu chỉnh V5.1](background-correction-v5-1.md), có màu đo từ ảnh gốc, chỉ dẫn từng lớp nền và prompt giao Claude. Xem [tám cặp ảnh hiện tại / đề xuất](background-review-v5-1/index.html); gradient cụ thể nằm trong [proposal.json](background-review-v5-1/proposal.json).

Hệ nền mới: cyan sáng `#31BAFF / #38BCFE` → azure `#0E9EFE` → royal blue `#1755D4 / #2B4BBC`, dùng tím `#5E3382` có kiểm soát ở mép. Đây là màu trung vị đo tại các vùng nền trống của JPEG khách, không phải mã thương hiệu chính thức. Giữ màu tươi, giảm diện tích xanh chàm tối, bố trí vùng sáng theo máy/chữ; hạn chế pha trắng/xám/lavender nhạt diện rộng.

Chữ trắng và logo nằm ở vùng xanh đủ sâu của nền chung; máy trắng tách nền bằng vùng azure/royal và bóng tiếp xúc nhẹ. Cân lại `#glow`, `#glow.end`, `#grid`, `#vignette`, `gTable` để nền không bị lớp cũ làm bạc. Không dùng filter toàn stage; giữ nguyên màu packshot/logo/CTA và các thay đổi nội dung đã thực hiện.

### 5.2. Logo: trực tiếp trên nền, giữ nguyên asset

Sử dụng `promo/mobiwifi/assets/mobifone-logo-white-red.png`. Đây là PNG 698×129 đã trong suốt; giữ đúng tỷ lệ, màu và nét chữ.

- Bỏ `background`, `border`, `box-shadow` và mọi pseudo-element tạo hộp của `.brandLockup`. Xử lý cả `.cornerLogo` và `.endLogo`.
- Có thể giữ wrapper để định vị/animate, nhưng wrapper phải trong suốt. Không thay ô navy bằng ô trong mờ, viền sáng hoặc một hộp “glass”.
- Logo góc: giữ vùng an toàn gần vị trí hiện tại; ưu tiên giữ kích thước phần chữ thực tế, không phóng logo lên chỉ vì đã bỏ padding hộp. Hiện wrapper rộng 352px, padding ngang 24px nên ảnh hiển thị khoảng 302px.
- Logo cuối: giữ cùng trục giữa `x=1340` với CTA/dòng vùng phủ/URL. Không cần kéo ảnh logo rộng 820px như cả cột; giữ kích thước thị giác hợp lý và chỉnh lại khoảng cách sau khi bỏ nền/padding.
- Nếu đỏ trong logo chưa rõ, điều chỉnh vùng gradient chung phía sau, với chuyển tiếp rộng không có ranh giới thành tấm biển. Không đổi logo thành trắng hoàn toàn hoặc thêm outline/glow đậm.
- Giữ logic ẩn logo góc khi logo chính xuất hiện ở end frame, tránh hai logo cùng hiện.

### 5.3. Dây: lấy lại xanh tím V1, phân biệt với dây nguồn

Nguồn tham chiếu cụ thể là `promo/mobiwifi/archive/app-v1.js` → mảng `SLATE`:

```js
['#8582C4', '#6E6AB0', '#9A96D6', '#7873BA',
 '#8E8ACB', '#6760A8', '#A19DDC', '#7B77BD']
```

Đây là màu dây gốc có thể tái sử dụng, sau đó nâng sáng có chọn lọc nếu chìm trên nền mới. Dải sáng hoạt động ưu tiên cyan → blue → lavender; có thể dùng điểm hồng tím rất ngắn như V1 để chuyển sắc, tránh hồng neon phủ khung.

- Dây mạng rối ở hook: thân xanh tím có chênh sáng/tối, lõi mảnh sáng hơn; không còn bạc trắng/xám là màu chi phối.
- Dải tín hiệu sau khi chuyển thành WiFi: lõi sáng, thân xanh/cyan, rìa tím nhẹ; giữ glow vừa đủ để phân biệt với dây vật lý trước đó.
- Cân lại cả `gRib`, `gRibB`, bảng `SIG`, màu vòng sóng và hạt chạy theo dây, để lúc tua hoặc sang cảnh không quay về bảng xanh đơn sắc cũ.
- **Dây nguồn/phích cắm/ổ điện** phục vụ thông điệp “cắm điện có WiFi”: giữ vật liệu trắng/xám hợp lý. Không nhuộm thành dây mạng tím hoặc xóa dây nguồn vì quảng cáo Internet không dây.
- Giữ topology và hành trình morph hiện có, sửa chất lượng hình nếu cần ở hook; không chép lại timeline dây V1 vốn khác timeline V2.

### 5.4. Chữ: giữ font, dùng xanh tím ở đúng điểm nhấn

Giữ Inter, cấp bậc và khả năng đọc của hệ chữ hiện tại. Khách chấp nhận xanh tím V1 không có nghĩa phải đổi mọi chữ sang tím.

| Vai trò chữ | Xử lý |
|---|---|
| Câu thông tin trên nền xanh | Trắng/near-white; chọn vùng nền đủ sâu để đọc |
| Từ khóa, “5G”, “Mbps”, điểm nhấn phù hợp trên nền xanh | Gradient sáng cyan/xanh nhạt → lavender, có thể khởi điểm `#A7E6FF → #C3B4EE` |
| Chữ nhấn trên thẻ sáng | Xanh–tím đậm hơn, gợi ý `#4055B8 → #7656B7`; không dùng lavender nhạt thiếu tương phản |
| Nội dung phụ/điều kiện trên thẻ sáng | Ink xanh đậm hiện có hoặc màu tương đương đủ rõ |
| CTA, dấu hỏi, quà tặng | Giữ đỏ ở điểm cần nhấn; tiết chế để không tranh với dây/chữ |

Không mặc định đổi số lớn `400` và toàn bộ giá sang gradient rực. Có thể giữ mặt số trắng hoặc xanh đậm theo nền, dùng light sweep nhẹ; chọn một quy tắc thống nhất cho các cảnh. Không thêm bevel/đùn khối/glow nặng vào toàn bộ chữ chỉ vì poster tham khảo có hiệu ứng 3D.

Sửa `.cy`, `.on-dark .cy`, các màu inline liên quan và nhánh `E.num` trong `renderAt()` đồng bộ. `.mag` hiện mang vai trò đỏ ưu đãi, không đổi hàng loạt chỉ dựa trên tên class.

## 6. Chỉ dẫn theo từng cảnh

Các nhịp nhỏ bên dưới là đề xuất dựng để đạt ý khách; giữ tinh thần diễn hoạt bảng kịch bản và khớp bản VO thực tế.

| Cảnh | Giữ lại | Cần sửa và kết quả mong muốn |
|---|---|---|
| **00–03s — hook** | Ba câu `MẠNG CHẬM? / KÉO CÁP? / KHOAN TƯỜNG?`, pop/shake/glitch nhẹ, nút thắt dây, freeze hình 0,2s cuối | Làm lại nền ba cấp độ sáng ngay từ frame đầu. Đưa dây về xanh tím, gom nút thắt thành một vùng có chủ đích ở nửa dưới, hạn chế những sợi mảnh chạy song song kín ngang khung và vòng ngoằn không rõ trọng tâm. Tách vùng chữ ở trên/trái khỏi vùng rối; các lớp dây có thứ tự trước/sau và dày/mảnh vừa phải. Hai icon WiFi yếu/loading giữ vai trò phụ, cùng chất liệu, giảm cảm giác hai huy hiệu rời rạc. Thêm “Đừng lo!” trong **VO**, không tự thêm dòng chữ thứ tư. 2,8–3,0s giữ hình sạch, hết glitch |
| **03–07s — reveal/cắm điện** | Luồng sáng tháo nút thắt → sóng; packshot thật reveal và hạ xuống; thao tác cắm điện, LED sáng, vòng WiFi | Nền tiếp nối màu/vị trí luồng sáng của hook. Máy trắng tách nền bằng bóng nhẹ và vùng xanh trung phía sau; tránh halo trắng lớn. Lời mới dài hơn, phải nghe rõ “của MobiFone” và “Chỉ cần cắm điện”. Chữ giải pháp xuất hiện theo nhịp lời, tránh đọc gần hết câu rồi chữ mới vào |
| **07–10s — tốc độ** | Máy bên phải, số bên trái, counter chốt 400, light sweep và dải dữ liệu | Nền xanh sáng–đậm có chiều sâu, dây cyan–tím. `400 Mbps` là điểm nhìn chính, không để mạch/hạt/đường sáng chồng che chữ hoặc mặt máy. Số chốt có thời gian đọc rõ trước chuyển cảnh; không lấy 267 làm giá trị kết |
| **10–13s — nhiều thiết bị** | Nhánh WiFi tới smartphone/laptop/TV; nhà chuyển sang văn phòng, máy giữ vai trò trung tâm | Cùng bảng màu nền cho hai không gian, phân biệt bằng hình kiến trúc thay vì đổi hẳn tone. Dải nối rõ hơn nét mạch trang trí. Nhấn đúng “Dễ dàng kết nối nhiều thiết bị” rồi “linh hoạt mọi vị trí” |
| **13–16s — giá** | `CHỈ TỪ 137.000Đ/THÁNG`, counter/scale up, máy lệch trái, thẻ sáng bên phải | Nền trung sáng đồng bộ; mặt thẻ và máy không hòa lẫn. Chữ giá và `/THÁNG` đủ tương phản, màu nhấn xanh tím dùng có chọn lọc. Lời đọc thêm “Giá”, không tự thêm điều kiện hoặc thay giá |
| **16–20s — hai phương án** | Hai thẻ mượn/mua, cùng kích thước; text chính/phụ; cùng hiện đủ lâu để so sánh | Nền có vùng sáng rộng, hai thẻ cùng hệ vật liệu. Màu chữ nhấn xanh tím phù hợp thẻ sáng. Giữ `KHÔNG CẦN MUA BỘ PHÁT` và dòng nhỏ `(Cước chỉ 100K/tháng khi mua thiết bị)`. Lời mới có phần “Có 2 phương án…” nên đo lại slot, không tái dùng câu rút gọn cũ |
| **20–26s — ưu đãi** | Hộp quà 3D, hai ưu đãi 6+1 và 12+2, pop bounce ở số tặng | Cùng hệ nền sáng/dịu, không đổi sang tím hồng đậm. VO lặp “Đăng ký” ở cả hai vế; đồng bộ lượt nhấn hai thẻ. Giữ hai thẻ ổn định cùng lúc để đọc; không thêm thẻ thứ ba. Máy đang được ẩn có chủ đích ở phần lớn cảnh này, không coi là lỗi |
| **26–30s — kết/CTA** | Máy trái; cột phải cùng trục logo/CTA/vùng phủ/URL; logo góc ẩn; bố cục ổn định sau 27,1s | Logo chính đặt trực tiếp trên nền. Nền sáng hơn hiện trạng nhưng đủ tương phản cho logo và chữ; nối mượt với cảnh trước. Giữ CTA đỏ và URL thật. VO mới “Đăng ký ngay hôm nay… miễn phí nhé!” phải kết trọn câu. Sau 27,1s chỉ giữ bố cục/chữ; line, hạt quanh máy và ánh CTA tiếp tục nhẹ đến 30s |

Về hook, mục đích là diễn đạt vấn đề mạng/cáp rõ và đẹp hơn bằng hình hiện có. Không cần thêm footage khoan tường, cảnh quay người thật hoặc xây một concept khác. Giữ nhịp nhanh/trẻ trung trong bảng khách, tránh kéo dài phần vấn đề làm hụt thời gian giải pháp.

## 7. Bản VO phải áp dụng

### 7.1. Nội dung chép từ bảng khách

Giữ từ ngữ của bản khách, kể cả những đoạn dài hơn bản đang khai báo trong code. Số có thể chuyển thành chữ khi nhập TTS nhưng không được đổi ý/rút câu. Chuẩn hóa cách viết hoa/ngắt câu cho giọng đọc không làm thay đổi nội dung.

| ID / cảnh | Lời đọc theo bảng khách | Khác bản text đang khai báo |
|---|---|---|
| `v01` · 00–03s | **Mạng chậm? Kéo cáp? Khoan tường? Đừng lo!** | Thêm “Đừng lo!” |
| `v02` · 03–07s | **MobiWifi 5G của MobiFone – Chỉ cần cắm điện, có WiFi ngay!** | Thêm “của MobiFone”, “Chỉ cần” |
| `v03` · 07–10s | **Tốc độ lên đến 400 Mbps!** | Nội dung chính giữ; phải đo/đối chiếu audio |
| `v04` · 10–13s | **Dễ dàng kết nối nhiều thiết bị, linh hoạt mọi vị trí!** | Thêm “Dễ dàng” |
| `v05` · 13–16s | **Giá chỉ từ 137 nghìn đồng mỗi tháng!** | Thêm “Giá” |
| `v06` · 16–20s | **Có 2 phương án là lựa chọn mượn hoặc mua thiết bị!** | Thay câu “Linh hoạt lựa chọn…” hiện tại |
| `v07` · 20–26s | **Đăng ký 6 tháng tặng 1 tháng, Đăng ký 12 tháng tặng 2 tháng!** | Lặp đủ “Đăng ký” ở vế 12 tháng |
| `v08` · 26–30s | **Đăng ký ngay hôm nay! Để kiểm tra vùng phủ miễn phí nhé!** | Thêm “hôm nay”, “Để”, “nhé” |

Câu `v06` giữ cách diễn đạt trong ảnh khách, dù có thể biên tập gọn hơn. Không tự thay thành một câu marketing khác. Phần `v08` có thể ngắt ngắn sau “hôm nay” cho tự nhiên; không tạo một khoảng im lặng dài vì dấu chấm than.

Nội dung VO không đồng nghĩa toàn bộ câu phải hiện trên màn hình. Giữ text ngắn của cột “Nội dung kịch bản & Text hiển thị”: ba câu hỏi hook, tên/benefit, tốc độ, kết nối, giá, hai phương án, hai ưu đãi, CTA/URL. Không đưa “Đừng lo!”, “Giá”, “nhé” thành chữ thêm nếu bảng text không yêu cầu.

Phát âm rõ MobiWifi, MobiFone, WiFi và 5G; `400 Mbps` đọc “bốn trăm mê-ga-bit trên giây”, không đọc thành mê-ga-byte. Dùng cùng một giọng, năng lượng trẻ trung/tự tin; nhấn con số và lợi ích, không đọc nhanh đều toàn đoạn. URL chỉ hiển thị, không thêm lời đọc URL.

### 7.2. Audio đang có và việc phải làm

| File trong `promo/mobiwifi/audio/vo2/` | Độ dài file đã đo | Start đang khai báo | End tính từ file hiện tại |
|---|---:|---:|---:|
| `v01.mp3` | 2,429s | 0,20s | 2,629s |
| `v02.mp3` | 3,004s | 3,30s | 6,304s |
| `v03.mp3` | 2,508s | 7,10s | 9,608s |
| `v04.mp3` | 2,508s | 10,15s | 12,658s |
| `v05.mp3` | 2,351s | 13,20s | 15,551s |
| `v06.mp3` | 1,959s | 16,20s | 18,159s |
| `v07.mp3` | 3,474s | 21,10s | 24,574s |
| `v08.mp3` | 2,194s | 26,20s | 28,394s |

Các số trên là độ dài container do `ffprobe` đọc, không phải thời lượng nói hữu ích sau khi loại khoảng lặng. Ví dụ `v03` đang kết ở khoảng 9,608s trong khi `MOBI.voice.end` ghi 9,40s: metadata dự kiến chưa phản ánh file thật, dù đoạn này vẫn nằm trong cảnh 07–10s.

Thứ tự thực hiện audio:

1. Nghe hoặc transcribe tám MP3, lập đối chiếu với mục 7.1; xác định file nào khớp hoàn toàn, file nào phải thay. Lưu lại bộ trước sửa để đối chiếu.
2. Chỉ tái sử dụng file đã xác nhận đúng đủ lời và đúng giọng. Với file sai/thiếu lời, tạo/thu lại theo workflow âm thanh sẵn có. Nếu workspace không có khả năng tạo VO, hoàn tất mọi phần hình và bàn giao danh sách file/lời/thời lượng còn thiếu; không nhận là đã hoàn thành audio.
3. Đo lại sau khi trim khoảng lặng và cập nhật `MOBI.voice` (`text`, `start`, `end`), mapping `QUIZ_DATA.audio.voice` và `voice-list.md`. `end = start + thời lượng thực tế` để tài liệu phản ánh đúng audio; giữ số liệu đo riêng nếu có encoder padding.
4. Ưu tiên đặt thoại trong chính khoảng cảnh ở bảng 7.1, có dư ngắn trước chuyển cảnh. Các câu `v02`, `v06`, `v08` dài hơn đáng kể; không giữ cứng start/end cũ nếu làm hụt lời. Câu `v01` có thể tiếp tục trong freeze hình 2,8–3,0s nhưng phải kết trước giải pháp.
5. Nếu một câu vượt ngân sách, chỉnh cách đọc/ngắt và thời điểm hình trong cảnh trước. Không cắt mất từ khách vừa thêm hoặc tăng tốc giọng đến mức khó nghe. Nếu vẫn không vừa, báo đoạn cụ thể và phương án thay đổi cần thiết.
6. Giữ `VOICE_READY=true` chỉ khi mọi file được trỏ tới là bộ đã xác minh. Trong lúc chờ thay file, trạng thái preview phải nói rõ đang dùng VO cũ, không gắn nhãn VO mới đã xong.
7. Xuất audio mix, nghe từ đầu tới cuối. Nhạc/SFX không che tên thương hiệu, giá, ưu đãi hoặc chữ cuối “nhé”; không có hai câu đè nhau, cắt đuôi hoặc âm sắc khác nhau giữa các file.

Lưu ý kỹ thuật: renderer lấy thời điểm phát từ `window.__quizTimeline`/`start` và độ dài file thật; sửa `voice.end` một mình không cắt hoặc làm chậm audio. Cảnh báo tràn của renderer đối chiếu start của mục thoại tiếp theo, nên không thay được việc kiểm tra lời có tràn **cảnh hình** hay không.

## 8. Bản đồ file cần sửa cho Claude

| File / điểm neo | Công việc |
|---|---|
| `promo/mobiwifi/mobiwifi-launch.js` → `tokens`, `surfaces` | Gom màu theo vai trò; đổi đủ hook/hero/studio/price/options/offers/end, tránh mỗi nơi một bảng nền. Không dùng một token `blue` cho cả nền, chữ trên thẻ và tín hiệu |
| Cùng file → `voice`, `status`, `VOICE_READY`, `QUIZ_DATA.audio` | Lời đọc mới, số liệu đo, đường dẫn bộ thu đã xác nhận và trạng thái thực tế |
| `promo/mobiwifi/style.css` → `.brandLockup`, `.cornerLogo`, `.endLogo`, `.endColumn` | Bỏ hộp logo; giữ tỷ lệ, trục và nhịp khoảng cách sau khi bỏ padding |
| Cùng file → `.cy`, `.on-dark .cy`, `.hk`, `.heroBenefit`, `#num`, các thẻ | Chữ xanh tím đúng nền; giữ thứ bậc; sửa ghi đè màu nếu có |
| Cùng file → `#glow`, `#grid`, `#vignette`, nền dự phòng `#stage` | Cân ánh sáng tổng thể và lớp phủ, tránh nền mới bị layer cũ làm tối lại |
| `promo/mobiwifi/app.js` → `SLATE`, `cableShape()`, `tangle()`, `KNOT`, phần hook trong `renderAt()` | Màu dây và chất lượng nút thắt, thứ bậc hook; giữ các hàm thuần theo t và freeze 0,2s |
| Cùng file → `SIG`, `setSignalColors()`, `rings`, màu canvas, `E.num`/light sweep | Đồng bộ tín hiệu và chữ trong trạng thái tĩnh lẫn animation; tránh sửa xong bị ghi đè frame sau |
| `promo/mobiwifi/index.html` → `gRib`, `gRibB`, `gTable` và các gradient liên quan | Đồng bộ màu khởi tạo với code cập nhật; không chỉ sửa HTML rồi bỏ sót `SIG` |
| `promo/mobiwifi/app.js` → `build()`, mốc GSAP/SFX liên quan | Căn chữ theo VO, chỉnh khoảng trống end frame nếu cần; giữ `endLayoutHold` chỉ áp vào layout, ambient dùng playhead thật |
| `promo/mobiwifi/audio/vo2/` hoặc thư mục VO mới có mapping rõ | Thay đúng các file cần thay; không lẫn bộ `audio/vo/` của V1 |
| `scripts/mobiwifi-5g/voice-list.md`, hai README, ghi chú đầu code | Đồng bộ trạng thái và chỉ dẫn mới; không để “chờ VO” khi bộ mới đã xác nhận |
| `scripts/mobiwifi-5g/style-review/` | Bổ sung so sánh trước/sau thực tế đợt V5, mô tả đúng nền dịu và logo không hộp; lưu bản cũ để đối chiếu |
| `promo/mobiwifi/tools/check-end-frame.mjs` | Sửa điều kiện cũ bắt buộc nền không đổi; giữ các kiểm tra hữu ích về căn trục, overflow, freeze, chuyển động và tua ngược |

**Hai bẫy của công cụ review cũ:**

- `check-end-frame.mjs` đang đọc `out/mobiwifi-cta-tech/original-code/...` và assert từng chuỗi gradient mới phải có trong code trước sửa. Điều kiện đó chỉ phục vụ đợt giữ nền cũ; đổi nền theo brief này sẽ làm nó fail đúng dự kiến. Cập nhật điều kiện/baseline theo brief mới, giữ kiểm tra chuyển động và tính xác định; không bỏ toàn bộ kiểm tra để lấy kết quả pass.
- `scripts/mobiwifi-5g/tools/capture-style-review.mjs` vẫn inject `preview.css`/`preview-palette.js` của đề xuất V3 và ghi đè `frames.json` cùng ảnh `v2/proposal`. Không chạy mặc định rồi coi đó là ảnh V5. Dùng `promo/mobiwifi/tools/capture-review.mjs` để chụp runtime thật hoặc cập nhật công cụ với thư mục/tên phiên bản mới, không nạp overlay cũ.

Không sửa shared renderer `tools/render.mjs` chỉ để thực hiện chỉnh màu, logo và VO. Giữ `__quizReady`, `__quizPlay`, `__quizAudio`, `__quizTotalSeconds`, `__quizTimeline`, `__snapTo` hoạt động như cũ.

## 9. Trình tự triển khai và bằng chứng bàn giao

1. **Chụp baseline runtime và ghi nhận audio trước sửa.** Dùng một thư mục riêng để giữ các mốc của phiên bản hiện tại. Không dùng MP4 xuất cũ làm bằng chứng cho source đang có vì các lần chỉnh gần đây có thể chưa được render lại.
2. **Chốt hệ màu trên các cảnh đại diện trong quá trình tự kiểm tra:** hook, reveal, cảnh thẻ và end frame. So sánh ở cùng thời điểm, cùng kích thước; kiểm tra logo không hộp, nền nhẹ hơn, máy tách nền và chữ xanh tím. Đây là bước làm việc nội bộ, không tự thêm một vòng xin phép để tiếp tục.
3. **Triển khai đồng bộ đủ tám cảnh và VO**, không dừng ở mockup/overlay hoặc vài screenshot. Căn lại các nhịp nhỏ/SFX bị tác động khi đổi chữ theo VO.
4. **Chụp lại các cảnh và chuyển cảnh từ runtime thật.** Kiểm tra tua tới/lùi, trước/trong/sau sweep, màu tín hiệu và màu số 400 không bị đổi về palette cũ.
5. **Nghe audio mix và xem chuyển động.** Ưu tiên clip 8s đầu để đánh giá hook → giải pháp; thêm đoạn 26–30s để đánh giá logo/CTA và đuôi VO. Chỉ ảnh tĩnh không chứng minh được các yêu cầu này.
6. **Bàn giao source, bảng so sánh và báo cáo ngắn.** Nêu từng comment đã được xử lý ở đâu, file VO nào giữ/thay, thời lượng đo, kiểm tra nào đã chạy và hạng mục thực sự còn thiếu. Chỉ gắn nhãn “đã kiểm tra” khi đã thực hiện.

Các lệnh dùng từ thư mục gốc workspace:

```powershell
# Baseline: chụp 8 cảnh từ runtime thật; lệnh không render MP4.
node promo/mobiwifi/tools/capture-review.mjs client-v5-before

# Sau khi sửa: cùng các mốc, bổ sung kiểm tra chuyển cảnh.
node promo/mobiwifi/tools/capture-review.mjs client-v5-after
node promo/mobiwifi/tools/capture-review.mjs client-v5-after --transitions

# Đo một file; lặp đủ tám file sau khi có bộ VO cuối.
ffprobe -v error -show_entries format=duration -of csv=p=0 promo/mobiwifi/audio/vo2/v01.mp3

# Dựng audio mix để nghe; ghi vào thư mục V5 riêng.
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-client-v5 --audio-only

# Preview 8s đầu có chuyển động/âm thanh, sau khi đã sửa.
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-client-v5-preview --limit=8 --fast

# Kiểm tra khung kết; cập nhật điều kiện giữ nền cũ trong tool trước khi dùng.
node promo/mobiwifi/tools/check-end-frame.mjs --preview
```

`capture-review.mjs ... --transitions` hiện có 29 mốc quanh các chuyển cảnh chính; bổ sung thủ công mốc giá → phương án quanh `15.9 / 16.0 / 16.2 / 16.4s` nếu có sửa vùng này. Với mọi điểm cắt chính, xem cả trước/sau khoảng 1–2 frame ở 30fps để phát hiện frame rỗng hoặc nền chớp.

MP4 30s cuối chỉ xuất theo yêu cầu render của chủ dự án; chuẩn bị sẵn lệnh dưới đây. Trong nhiệm vụ lập brief hiện tại không chạy full render.

```powershell
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-client-v5-final --crf=18
ffprobe -v error -show_entries stream=width,height,r_frame_rate,nb_frames -of default=nw=1 out/mobiwifi-client-v5-final/mobiwifi-launch_landscape.mp4
```

Kỳ vọng file cuối: 1920×1080, 30/1 fps, 900 frame hình, đủ 30 giây và audio mới. Không ghi đè bản giao trước trong lúc thử nghiệm. Chỉ dẫn không full render mặc định có sẵn trong `CLAUDE.md`; không cần hỏi lại nếu người dùng đã yêu cầu xuất bản cuối trong nhiệm vụ triển khai.

## 10. Checklist nghiệm thu

- [ ] Logo góc và logo end frame đều trực tiếp trên nền; không hộp, viền, bóng hộp hoặc mảng trong mờ thay thế. Asset đúng tỷ lệ/màu, không có hai logo cùng hiện khi kết.
- [ ] Nền cả tám cảnh chuyển sắc rõ, cyan/azure/royal tươi theo V5.1 và hai ảnh gốc; không pastel/bạc màu, không hồi nền chàm đêm phủ khung. So sánh trực tiếp với bảng V5.1 và ảnh khách.
- [ ] Router trắng rõ cạnh, giữ màu ảnh thật; không chìm vào vùng nền sáng hoặc bị đường sáng che mặt.
- [ ] Hook gọn và có trọng tâm: ba câu đọc được, nút thắt xanh tím rõ trước/sau, icon phụ đồng bộ, freeze 2,8–3,0s sạch và không nhảy hình.
- [ ] Dây mạng/dải tín hiệu xanh tím theo V1; dây nguồn vẫn thể hiện đúng thao tác cắm điện. Không còn bạc/xanh đơn sắc là màu dây chi phối.
- [ ] Chữ nhấn có xanh tím phù hợp từng nền; chữ thường và số lớn rõ. Light sweep/seek không ghi đè về màu cũ.
- [ ] Tám câu VO khớp đủ mục 7.1; đặc biệt “Đừng lo”, “của MobiFone”, “Dễ dàng”, “Giá”, “Có 2 phương án”, vế lặp “Đăng ký”, “hôm nay… nhé”.
- [ ] Đã nghe đủ tám file và toàn mix; có số liệu thời lượng mới, không đè thoại/tràn cảnh/cắt đuôi; nhạc/SFX không che thông tin.
- [ ] Các thông tin `400 Mbps`, `137.000Đ/THÁNG`, hai phương án, điều kiện `100K/tháng`, `6+1`, `12+2` và `hanoi.mobifone.vn/wifi5g` giữ đúng. Không kéo nội dung của post data tham khảo sang video.
- [ ] End frame giữ cùng trục giữa; logo không bị phóng quá cỡ sau khi bỏ hộp; CTA/URL đủ khoảng thở, không tràn. Sau 27,1s layout đứng yên và ambient còn chạy.
- [ ] Tua ngược trả cùng trạng thái; font/ảnh tải đầy đủ, không lỗi JavaScript; giữ API renderer và thời lượng 30s. Kiểm tra NaN/Infinity ở các trạng thái nếu sửa hình học dây.
- [ ] Có ảnh trước/sau cùng timestamp đủ tám cảnh, bằng chứng chuyển động hook/end và trạng thái audio trung thực; README/voice-list/review không còn mô tả sai hướng hiện hành.

## 11. Những dữ kiện không tự thay đổi trong đợt style

`137.000Đ/tháng` và dòng `100K/tháng khi mua thiết bị` là hai nội dung đang có trong kịch bản, cần giữ đúng vị trí/ngữ cảnh; brief này không xác nhận hoặc suy diễn điều kiện gói cước. Ghi chú cũ “ba thẻ ưu đãi” mâu thuẫn với hai ưu đãi thực tế: tiếp tục dùng đúng hai thẻ 6+1 và 12+2 như bảng khách. Không thêm QR, số hotline, landing khác hoặc claim thương mại mới.

Nếu một câu VO/điều kiện không thể xác nhận từ dữ liệu đã có, nêu đúng phần còn thiếu trong báo cáo và tiếp tục các hạng mục độc lập. Không thay nội dung bằng phỏng đoán và cũng không dừng toàn bộ phần hình vì một file audio còn chờ.

## 12. Prompt ngắn để giao Claude

> Đọc `scripts/mobiwifi-5g/background-correction-v5-1.md` trước phần nền của tài liệu V5 này; dùng màu đo/ảnh đối chiếu và hệ cyan–azure–royal tươi thay bảng pastel cũ. Với nhiệm vụ chỉ hiệu chỉnh nền, giữ các phần khác agent đã sửa và dùng prompt ở mục 7 của V5.1. Nếu tiếp tục hoàn thiện toàn bộ V5, đối chiếu đủ yêu cầu logo, hook, dây/chữ, tám câu VO mục 7 và checklist; giữ kịch bản thương mại V2, tám mốc cảnh, packshot, font và API renderer. Chụp runtime thật, nghe mix khi có thay audio, báo cáo đúng phần đã thực hiện. Không full render mặc định; chuẩn bị lệnh xuất và thực hiện nếu nhiệm vụ đã yêu cầu render cuối.
