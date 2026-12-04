# MobiWifi 5G — kịch bản dựng và art direction

> **Kịch bản V1 lưu để đối chiếu.** Hiện giữ 8 cảnh V2 với các mốc 0/3/7/10/13/16/20/26/30s và URL thật. Hướng mới nhất: [phục hồi màu nền V1, tăng tươi nhẹ](style-v1-refresh.md), không phục hồi timeline cũ hay điểm nhấn hồng tím bên dưới.

## 1. Ý tưởng chủ đạo

**Một sợi kết nối được giải phóng.** Từ cáp Internet rối, sợi line mở thành sóng 5G; sóng đó giới thiệu thiết bị, dẫn dữ liệu thành con số 400, kết nối các màn hình rồi gom lại thành ưu đãi và lời mời đăng ký.

Cảm xúc đi từ vướng víu → nhẹ nhõm → tốc độ → tiện lợi → muốn đăng ký. Sản phẩm là nhân vật chính từ giây 6,4 đến hết. Thẩm mỹ chàm/tím đậm, đường sáng cyan/hồng tím từ R1; chiều sâu panel và dải sáng từ R2/R3. Hai ảnh cũ không thuộc brief này.

## 2. Thông số và trạng thái

| Trường | Chỉ định |
|---|---|
| Thời lượng | 30,000 giây; không thêm intro/outro ngoài khoảng này |
| Master đề xuất | Ngang 1920×1080, 30fps cố định, 900 frame |
| Ngôn ngữ | Tiếng Việt; `MobiWifi 5G` khi viết thường, `MOBIWIFI 5G` ở tiêu đề |
| Nội dung gốc | [client-script.md](client-script.md); giữ 8 khoảng hình và toàn bộ thông điệp chính |
| Dữ liệu triển khai | [timeline.json](timeline.json); mốc hình là tuyệt đối, mốc VO là dự kiến |
| Phạm vi hiện tại | Kịch bản, chỉ đạo thiết kế và bàn giao code; chưa sản xuất asset/video |
| Sample đã được cho phép | Router generic tại `source/mobifone/sample/router-sample.svg`; URL `example.com/mobiwifi-5g` |
| Chờ cho bản phát hành | Packshot/model chính xác; logo/brand kit; URL CTA thật; audio; điều kiện thương mại chốt |

16:9 là giả định, chưa phải xác nhận của khách hàng. Bản dọc cần sắp xếp lại bố cục theo từng cảnh. Màu, font và độ dày khối trong brief là đề xuất cần kiểm tra bằng style frame.

## 3. Hệ thiết kế

- Dùng token trong `timeline.json` và [phân tích tham chiếu](reference-analysis.md). Nền gradient night/indigo/violet, có vùng sáng phía sau chủ thể. Dải cyan làm tín hiệu đang hoạt động, magenta nhấn hành trình và quà tặng.
- Font đề xuất: Inter 800/900 cho tiêu đề và số; 500/600 cho đơn vị, mô tả. Font có đủ dấu Việt và chạy local. Khi nhận font thương hiệu, cập nhật token thay vì sửa riêng từng cảnh.
- Tại 1080p: tiêu đề 72–92px; tên sản phẩm 92–112px; số 400 khoảng 230–260px; giá 137.000 khoảng 154–184px; thân chữ 36–44px; điều kiện 24–28px. Kiểm tra độ đọc ở bản thu nhỏ.
- Safe area: x=96…1824, y=72…1008. Chừa vùng logo góc phải trên: x=1560, y=72, w≤264, h≤64; không bóp méo tỷ lệ logo. Đã lưu logo xanh/đỏ nguyên bản từ website chính thức ở `source/mobifone/branding/mobifone-logo.svg`: dùng trên backplate sáng/vùng nền sáng trong bản sample. Khi có biến thể cho chiến dịch, cập nhật theo brand kit.
- Một cảnh có một điểm nhấn chính. Sóng và trang trí đi vào vùng trống; giữ độ tương phản ổn định sau chữ. Panel có nền đủ đặc để đọc, viền cyan và mặt bên tím mảnh.
- Icon điện thoại/laptop/tablet đồng bộ phong cách 2.5D, cùng hướng sáng, cùng độ dày. Sản phẩm dùng ảnh/model thật; mô hình CSS tạm cần được ghi rõ ở giao diện review ngoài khung video.
- Một packshot 2D chỉ nghiêng/phóng nhẹ, gợi ý ±3°; xoay lộ mặt bên cần packshot đa góc hoặc model có thật. Router generic đã được người dùng cho phép cho bản sample; đánh dấu tình trạng đó trong UI review ngoài khung video. Khi thay thiết bị thật, mặt thiết bị, logo, đèn và cổng phải theo đúng asset.

Tọa độ bên dưới là điểm neo thiết kế trên sân khấu 1920×1080; w/h là vùng tối đa, giữ tỷ lệ asset thật. Có thể tinh chỉnh khi thấy packshot, miễn giữ phân cấp và vùng đọc.

## 4. Storyboard 30 giây

### S01 · 00,00–05,00 · Vấn đề được nhìn thấy

**Text:** `INTERNET` / `SAO PHẢI PHỨC TẠP?`. Hai dòng ở x=140, y=145, w=1500, h=200. Từ PHỨC TẠP có thể nhấn hồng tím; giữ headline đọc được từ khoảng 0,7 đến 4,7s.

**Hình và nhịp:** 0–0,65s, một line đi từ mép trái tới giữa ở y≈650, đầu sáng bị chững tại ba điểm; chuyển động giật nằm ở line. 0,65–2,6s, line tách thành 6–8 sợi cong, chồng lớp và tạo nút thắt tại (980,650), vùng rộng khoảng 850×360px. Icon WiFi yếu và loading vào lần lượt tại hai bên nút, không che chữ. 2,6–4,6s, nút siết thêm một nhịp rồi giảm chuyển động để khán giả nhận vấn đề. 4,6–5,0s, tích một điểm sáng cyan ở tâm làm tín hiệu chuyển cảnh.

**VO dự kiến 0,40–4,60:** “Internet chậm, lắp đặt lâu, phải kéo cáp, khoan tường?”

**Chuyển tiếp:** giữ nguyên sợi line và tọa độ nút thắt sang S02; không dựng lại một nền/cảnh rời. SFX đề xuất: vài click ngắt nhịp nhỏ, một tiếng kéo căng trước reveal.

### S02 · 05,00–07,00 · Tháo nút, reveal sản phẩm

**Text:** `MOBIWIFI 5G` xuất hiện 5,9–6,35s, neo giữa tại (960,180); dòng `CẮM ĐIỆN, CÓ WIFI NGAY!` đến 6,35–6,75s ở y≈300. Giữ tên sản phẩm xuyên sang S03, không bắt đọc lại.

**Hình và nhịp:** 5,0–5,15s, cáp dừng một nhịp ngắn. 5,15–5,85s, ánh cyan đi dọc các sợi; điểm điều khiển mở nút thành 3 đường cong dài, sắc xám tím chuyển thành cyan/hồng tím. 5,85–6,45s, đường cong lướt qua tâm như màn sáng; packshot được hé lộ bằng mask và opacity. 6,45–7,0s, thiết bị đứng ổn tại (990,640), vùng tối đa 340×430px; vòng sóng đầu tiên lan ra sau máy.

Đường sáng tạo màn reveal bao quanh hình sản phẩm có thật. Không cần biến chính xác từng sợi cáp thành toàn bộ bề mặt thiết bị. Đỉnh sáng cục bộ giữ trong 0,15–0,25s, vẫn thấy sản phẩm.

**VO 5,10–9,05**, chạy xuyên S02/S03: “Đã có MobiWifi 5G – Internet không dây thế hệ mới!” Phân bổ này giải quyết câu dài ở ô 5–7s của kịch bản gốc.

### S03 · 07,00–12,00 · Cắm điện, mở kết nối

**Text cuối bố cục:** `MOBIWIFI 5G` / `INTERNET KHÔNG DÂY` / `THẾ HỆ MỚI`. Dòng lợi ích `CẮM ĐIỆN, CÓ WIFI NGAY!` hiện như nhãn ngắn bên dưới; giữ đủ lâu từ S02 tới khoảng 10,0s.

**Hình và nhịp:** 7,0–7,6s, một ký hiệu phích điện/đầu nguồn nối vào máy, đèn trạng thái sáng. Đây là Internet không cần cáp truyền dẫn; máy vẫn cần nguồn điện. 7,6–8,5s, thiết bị dịch từ tâm sang phải tới (1320,610), vùng tối đa 360×470px; text settle tại x=140, y=290, w=880, h=360. 8,5–11,4s, 3 vòng sóng ellipse nở chậm, sau máy có vùng glow; thiết bị giữ góc 3/4 nếu asset hỗ trợ. Chuyển động phụ nhỏ để đọc thông điệp.

**VO 9,15–11,70:** “Cắm điện là có WiFi ngay!”

**Chuyển tiếp 11,4–12,0s:** một dải sóng tiến về vùng text bên trái; điểm sáng của nó trở thành nét dẫn cho số ở S04. Giữ máy bên phải để nối bố cục.

### S04 · 12,00–15,00 · Tốc độ là khoảnh khắc mạnh nhất

**Text:** `TỐC ĐỘ LÊN ĐẾN` ở x=140,y=230; `400` lớn tại x=140,y=345, đơn vị `Mbps` nằm cạnh đáy số. Cụm `LÊN ĐẾN` luôn hiện cùng chỉ số.

**Hình và nhịp:** 12,0–12,35s, điểm sáng theo sóng chạy vào vùng số. 12,2–12,85s, số đếm nhanh 0→400 bằng easing giảm tốc, dùng chữ số tabular trong hộp cố định. 12,85–14,65s, giữ 400 ổn định; một dòng dữ liệu đi qua nền, máy bên phải vẫn rõ. 14,65–15,0s, các điểm sáng tách về 3 hướng chuẩn bị kết nối thiết bị.

**VO đề xuất 12,05–14,80:** “Tốc độ lên đến bốn trăm mê ga bít mỗi giây!” Câu rút gọn từ VO gốc để có nhịp đọc thoáng; thông điệp và số giữ nguyên. Chưa phải audio đã thu.

**Dòng điều kiện dự kiến:** `Tốc độ tùy gói cước và điều kiện phủ sóng.` Chốt câu chữ với khách hàng. Counter là đồ họa minh họa tốc độ công bố, không dựng giao diện đo mạng để gợi ý kết quả thực nghiệm.

### S05 · 15,00–19,00 · Kết nối và linh hoạt

**Text:** `KẾT NỐI NHIỀU THIẾT BỊ` / `LINH HOẠT MỌI VỊ TRÍ`, giữ nội dung khách hàng. Đặt ở x=140,y=150,w=1500,h=190.

**Hình và nhịp:** 15,0–15,6s, máy trở về (960,650), vùng tối đa 290×370px. Ba nhánh sóng đi tới smartphone (450,640), laptop (1470,600), tablet (1230,850), kích thước icon 120–180px. Cho icon và kết nối đến cách nhau 0,15s, toàn cụm hoàn chỉnh trước 16,2s. 16,2–18,3s, máy dịch nhẹ 60–80px giữa hai vùng đặt trong cùng môi trường minh họa; đầu nối được cập nhật theo máy. Dùng grid nền thật mờ, khoảng 8% opacity.

**VO 15,15–18,70:** “Kết nối nhiều thiết bị, linh hoạt vị trí đặt.”

**Điều kiện dự kiến:** `Sử dụng tại khu vực có vùng phủ 5G phù hợp.` Nội dung hình thể hiện đổi vị trí đặt; không bổ sung tuyên bố về số thiết bị tối đa hoặc vùng sử dụng chưa xác minh. 18,3–19,0s, icon lùi về máy, ba nhánh sóng kéo thành viền panel giá.

### S06 · 19,00–22,00 · Giá là điểm chốt

**Text:** `CHỈ TỪ` / `137.000Đ` / `/THÁNG`. Giữ `CHỈ TỪ` rõ cùng giá. Giá không chạy counter để khán giả đọc ngay.

**Hình và nhịp:** 19,0–19,55s, máy dịch sang trái tại (430,640), vùng tối đa 330×430px. Panel ở x=900,y=250,w=850,h=440; viền sáng tiếp nối từ sóng. Panel vào bằng perspective nhẹ 14°→0° và scale 0,82→1; giá xuất hiện sớm, ổn định từ 19,6s. 19,6–21,7s, giữ bố cục, chỉ một lần sheen trên mép panel. Thu panel về x=900,y=240,w=850,h=240 vào 21,7–22,2s; số giá giảm về khoảng 112px để nhường chỗ ưu đãi.

**VO 19,15–21,65:** “Chỉ từ một trăm ba mươi bảy nghìn đồng mỗi tháng!”

**Điều kiện dự kiến:** `Giá quy đổi theo chu kỳ đăng ký; áp dụng theo gói cước.` Thông tin thương mại phải chốt như phần 7.

### S07 · 22,00–25,00 · Quà tặng đọc được ngay

**Text hai hàng:** `ĐĂNG KÝ 6 THÁNG  →  TẶNG 1 THÁNG` và `ĐĂNG KÝ 12 THÁNG  →  TẶNG 2 THÁNG`. Giá vẫn hiện phía trên hai hàng, thiết bị giữ bên trái.

**Hình và nhịp:** 22,0–22,3s, hàng đầu mở tại x=860,y=560,w=900,h=145. 22,15–22,45s, hàng thứ hai mở tại y=735. Cả hai ở mặt gần chính diện; số tặng nổi hơn số đăng ký bằng viền/mặt hồng tím, chữ trên mặt tối là trắng. Toàn bộ thông tin hoàn chỉnh chậm nhất 22,6s rồi giữ đến 24,8s. Không chia hai ưu đãi thành hai màn hình phải chờ đọc.

**VO 21,75–25,20**, audio dẫn hình 0,25s: “Đăng ký sáu tháng tặng một tháng, mười hai tháng tặng hai tháng!” Mốc dự kiến cho phép câu đi qua ranh giới cảnh, tránh đọc dồn trong 3 giây.

### S08 · 25,00–30,00 · End frame có thời gian chuyển đổi

**Text:** `ĐĂNG KÝ NGAY!` / `KIỂM TRA VÙNG PHỦ MIỄN PHÍ` / URL khách hàng cung cấp.

**Hình và nhịp:** 25,0–25,75s, viền panel thu thành dải sáng chạy sau máy; thông tin giá và quà tặng rời khung theo cùng hướng, không xoay chữ thành nhiều mảnh. Nền chuyển về gradient xanh/chàm ít chi tiết hơn. Máy đứng ở (470,630), vùng tối đa 360×460px. Logo chính ở x=930,y=210,w≤600,h≤130, giữ tỷ lệ thật; ẩn logo góc để tránh lặp. CTA tại x=930,y=430,w=820,h=100; câu kiểm tra vùng phủ tại y=560; URL tại y=690, font ≥36px. Dòng tên `MobiWifi 5G` nằm gần thiết bị.

Toàn bộ end frame đọc được trước 26,0s; giữ đến 30,0s. Một pulse CTA 26,0–26,8s, sau đó chỉ còn glow rất chậm. URL không rung/chạy/biến đổi và không bị cắt ở frame cuối. Người dùng đã cho phép URL sample `example.com/mobiwifi-5g`; chỉ sinh QR khi có URL đích thật đã xác nhận.

**VO 25,45–29,45:** “Đăng ký tư vấn, kiểm tra vùng phủ miễn phí ngay hôm nay!”

## 5. Quy tắc diễn hoạt và âm thanh

- Dựng một master timeline 30 giây. Các cảnh chồng chuyển động ra/vào trong khoảng cảnh đã định; tổng phim vẫn 30 giây.
- Chuyển động chính 0,4–0,7s; độ trễ giữa chủ thể, tiêu đề, chi tiết phụ 80–160ms. Số và chữ dừng ở tư thế dễ đọc; chuyển động nền nhỏ hơn chủ thể.
- Sóng có lớp sau sản phẩm và một đoạn ở lớp trước, giữ thân máy/logo rõ. Chỉ số 400 và giá không lắc theo bass. Hạn chế chuyển động lặp để tiết kiệm sự chú ý cho nội dung.
- Nhạc **đề xuất**, chưa chọn/nghe: electronic sạch, sáng và tiến về trước; khoảng 108–116 BPM. 112 BPM tương đương 56 phách trong 30s, là một phương án thuận tiện để biên tập. Căn theo audio thật, không coi BPM này là BPM của tham chiếu.
- SFX đề xuất tại các điểm cáp mở, sản phẩm hiện, số 400 chốt, giá/ưu đãi vào và CTA; âm thanh ngắn, không che phát âm số. Hạ nhạc khi có lời đọc.
- Thu/đo từng đoạn VO trước khi khóa nhịp. Các khoảng VO ở trên là dự kiến; được đổi mốc audio giữa các cảnh để giữ giọng tự nhiên. Nếu câu vẫn dài, biên tập VO hoặc bàn lại thời lượng, không tự tăng tốc giọng quá mức.

## 6. Triển khai HTML trong workspace

Tạo `promo/mobiwifi/` riêng: `index.html`, `style.css`, `app.js`, `mobiwifi-launch.js`, `assets/`, `audio/`. Dùng HTML cho text, SVG cho cable/wave và CSS perspective cho panel. Có thể dùng Canvas cho hạt thưa. Tái sử dụng cách điều khiển timeline ở `promo/xlink/core.js`, hợp đồng renderer ở `promo/xlink/boot.js` và `tools/render.mjs`.

- Giữ các path cáp/sóng có topology tương thích, ví dụ cùng 12 lệnh cubic Bézier cho mỗi path; nội suy điểm điều khiển bằng hàm theo `t`. Nếu cần morph phức tạp, thiết kế path tương thích trước; không tự giả định plugin GSAP bổ sung đã có.
- Ánh sáng dọc đường đi bằng dashoffset/mask và các dot lấy vị trí theo path; xoáy nút bằng điểm điều khiển, không quay toàn màn hình.
- Với packshot ảnh, dùng clip/mask reveal + shadow + ellipse; chuyển động 2.5D trong giới hạn ảnh. Chỉ dùng model/render đa góc khi có tài nguyên.
- `renderAt(tSeconds)` phải tính đầy đủ trạng thái tại `t`, kể cả opacity/visibility, số counter, path và vị trí icon. Seed cố định cho hạt, không tích lũy chuyển động theo số frame đã đi qua.
- Font và ảnh phải tải xong trước `__quizReady`. Mọi tài nguyên chạy local. Các hook và lệnh render cụ thể nằm trong `agent-handoff.md`.

## 7. Điểm cần xác nhận trước bản phát hành

1. **Packshot/model:** đúng thiết bị xuất hiện trong chiến dịch; cần ảnh tách nền đủ lớn hoặc model/turntable. Đang thiếu.
2. **Brand kit:** logo thường/trắng và lockup 5G phù hợp; font, safe space và mã màu chính thức. Token brief là đề xuất.
3. **Landing page:** URL cuối chưa được khách hàng chỉ định. Trang nghiên cứu sản phẩm không tự động trở thành URL chiến dịch.
4. **Quan hệ tốc độ/giá:** nguồn MobiFone mô tả các gói 300/400 Mbps với chu kỳ 6+1, 12+2; landing Hà Nội liệt kê mức quy đổi 137.000đ cho gói 300 Mbps. Giữ các con số của kịch bản như hai thông tin dịch vụ, kèm điều kiện phù hợp; cần xác nhận cách diễn đạt để không khiến người xem suy ra 400 Mbps là mức giá đó. [Bài giới thiệu chính thức](https://www.mobifone.vn/tin-tuc/chi-tiet/mobiwifi-5g-ket-noi-vuot-troi-lap-dat-sieu-nhanh-26201), [trang sản phẩm Hà Nội](https://hanoi.mobifone.vn/wifi5g/).
5. **Audio:** chưa có VO/nhạc và chưa đo thời lượng. Bản này đã điều chỉnh cách phân bổ VO qua ranh giới hình; riêng câu tốc độ là đề xuất rút gọn.

Các điểm trên không ngăn dựng layout, style frame và motion preview. Bản phát hành cần thay placeholder và chốt nội dung tương ứng.

## 8. Tiêu chí nghiệm thu

- Xem 8 khung tại 2,2 / 5,8 / 9,5 / 13,7 / 17,2 / 20,6 / 23,4 / 28,5 giây: cùng palette, chất liệu, góc sáng; đúng text và không đè logo/sản phẩm.
- Preview 4,5–8,5s thể hiện rõ dây cáp mở thành sóng và reveal sản phẩm. Preview 18,5–26,5s cho đọc được giá, cả hai ưu đãi và CTA.
- Counter chốt 400 trước 12,85s; giá có chữ CHỈ TỪ; điều kiện đọc được; chưa có hình/số liệu bổ sung ngoài brief.
- End frame hoàn chỉnh trước 26s và giữ đến hết; URL/QR đúng đích khi đã nhận.
- Export 1920×1080, CFR 30fps, 900 frame hình; H.264/yuv420p, audio AAC 48kHz. Đo bằng ffprobe, kiểm tra đầu/cuối và nghe VO thật. Chưa có kết quả render/kiểm thử video ở giai đoạn tài liệu này.
