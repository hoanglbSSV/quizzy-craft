# MobiWifi 5G — phương án chỉnh style sau V2

> **Lịch sử, đã bị thay thế.** Hướng mới nhất là [nền V1 tăng tươi nhẹ](style-v1-refresh.md), đã áp vào code. Khách yêu cầu bỏ cả nền trắng V3 và nền than / xám xanh V4, quay về màu nền V1; giữ kịch bản V2. Không áp lại token V3.

Ngày: 17/11/2026. Trạng thái: **đã áp dụng vào runtime `promo/mobiwifi/`** (17/11/2026; hook, nền 3 trạng thái, token theo vai trò, thời gian ưu đãi/end frame, SFX đồng bộ; chưa render MP4 đầy đủ, VO/nhạc giữ nguyên). Các ảnh `style-review/` vẫn là bản đề xuất tĩnh để so sánh.

Đầu vào hiện hành là brief mới người dùng gửi: 8 cảnh, 30 giây, thêm phương án mượn/mua, landing page thật và giảm diện tích nền xanh. [Bảng so sánh 8 cảnh](style-review/index.html) minh họa phương án này. [Token cho agent](style-v3.tokens.json) chỉ định vai trò màu và thời gian.

Tài liệu này thay thế hướng màu chàm/tím/hồng trong `production-brief.md`, `agent-handoff.md` và `timeline.json` V1. Các Reel vẫn hữu ích để tham chiếu cách chuyển động, chiều sâu và chuyển cảnh; phản hồi mới của khách hàng được ưu tiên khi chọn màu.

## 1. Kết luận kiểm tra bản hiện tại

V2 giữ được font Inter, đường dây, nhịp chữ và cách đưa thiết bị vào bố cục. Những thành phần này nên được giữ lại. Vấn đề chính là thiếu một hệ màu có thứ bậc xuyên suốt.

- `promo/mobiwifi/app.js`, phần `DOM: nền theo cảnh`: 9 lớp nền cho 8 cảnh, bao gồm nhà/văn phòng. Chúng lần lượt dùng than pha tím, tím, tím đen, nâu hồng, xanh ngọc tối, hồng tím, hai nửa xanh ngọc/tím, tím vàng và xanh ở cuối. Số lớp không tự gây vấn đề; sự thay đổi tông màu mới làm video rời rạc.
- `promo/mobiwifi/mobiwifi-launch.js`: ghi chú và status giới hạn xanh MobiFone ở end frame. Cách diễn giải này mạnh hơn yêu cầu “không cần cả video đều nền xanh”; cần bỏ giới hạn đó.
- `promo/mobiwifi/style.css`: `.panel`, `.chip`, `.opt`, `.offer`, `.gift`, `.cta` tiếp tục dùng tím/hồng hoặc viền vàng. Vì vậy sửa riêng nền vẫn chưa đủ.
- Gradient SVG trong `index.html` / `app.js`, màu màn hình, hộp quà, light sweep trên số 400 và hạt canvas đều còn màu tím/hồng/vàng được gán trực tiếp.
- Logo đang dùng đã là bản trắng–đỏ từ website MobiFone Hà Nội. Landing page cuối cũng đã đúng `hanoi.mobifone.vn/wifi5g/`.

Cảnh ưu đãi hiện mang cảm giác quà tặng kỳ ảo do tím, hồng neon, viền vàng và sao vàng xuất hiện cùng lúc. Cảnh kết nối có nền xanh ngọc tối bị xám, còn màn hình và đường sóng lại thiên tím; hai cảnh không cùng hệ nhận diện.

## 2. Hướng đề xuất: nền sáng, điểm nhấn xanh–đỏ

Chỉ dùng **3 trạng thái ánh sáng chính**: hook tối trung tính → phần giải pháp sáng → end frame xanh thương hiệu. Trong phần giữa, thay đổi bố cục, đồ nội thất, mặt phẳng và mật độ chuyển động để tạo sự phong phú.

| Khoảng | Nền và cảm giác | Vai trò màu |
|---|---|---|
| 00–03s | Than đậm trung tính, tương phản cao, gấp gáp | Chữ trắng, dấu hỏi đỏ, dây xám bạc. Xanh sáng chỉ chớp ở tín hiệu/cú chuyển giải pháp. |
| 03–26s | Trắng / trắng pha xanh nhạt, sạch, có chiều sâu | Chữ xanh mực, số lớn xanh MobiFone, đỏ cho ưu đãi và nhãn quan trọng. Sóng xanh–trắng. |
| 26–30s | Xanh MobiFone sáng rõ, chuyển nhẹ sang xanh đậm | Logo trắng–đỏ nguyên bản, chữ trắng, CTA đỏ. |

Đây là cách giảm **diện tích phủ xanh bão hòa** mà vẫn duy trì dấu hiệu thương hiệu ở mọi cảnh. Phần nền xanh toàn khung tập trung vào 4 giây cuối; các cảnh sáng vẫn được dùng xanh MobiFone cho chữ, icon và sóng.

### Bảng màu và cách dùng

| Màu | Giá trị | Vai trò |
|---|---|---|
| Xanh lấy mẫu từ logo website | `#0061AF` | Số 400, số giá, tiêu đề nhấn, màn hình, điểm nối, nền kết thúc |
| Đỏ lấy mẫu từ logo website | `#ED1C24` | Dấu hỏi, +1/+2, hộp quà, CTA; dùng thành điểm tập trung |
| Trắng | `#FFFFFF` | Mặt thẻ, thân thiết bị, chữ trên nền xanh/đỏ |
| Nền sáng đề xuất | `#F4F8FC` | Nền studio và các đoạn trình bày thông tin |
| Xanh rất nhạt đề xuất | `#DCECF8` | Chiều dày thẻ, mặt bàn, tường, đồ nội thất ở hậu cảnh |
| Xanh mực đề xuất | `#13334C` | Chữ chính trên nền sáng |
| Than đề xuất | `#101820` | Hook; tránh ánh tím trong vùng tối |
| Xanh bóng đổ đề xuất | `#004B8D` | Cạnh vật thể và biến thiên nền end frame |
| Xanh tín hiệu đề xuất | `#27B8EF` | Lõi đường sóng và highlight nhỏ |

Xanh/đỏ trên lấy mẫu từ file PNG logo trên website chính thức, **chưa phải bản quy chuẩn nhận diện đầy đủ được khách hàng cung cấp**. Các màu phụ và cách phối là lựa chọn thiết kế cho dự án. Không tự suy ra font thương hiệu từ bảng này; giữ Inter mà khách hàng đã nhận xét phù hợp.

Không dùng tím làm nền, hồng neon làm CTA, xanh ngọc xám làm không gian chính, hoặc vàng kim làm viền thẻ. Tránh phủ ánh sáng màu lên toàn bộ packshot; thân máy giữ trắng và logo trên máy giữ nguyên.

## 3. Chỉ đạo cho 8 cảnh theo brief mới

### 00–03s — hook

Text / VO: **“Mạng chậm? Kéo cáp? Khoan tường?”**

Nền than, giữ cấu trúc dây hiện tại nhưng chuyển xám bạc. Ba cụm chữ vào khoảng 0,1s / 1,0s / 2,0s bằng pop và shake ngắn. Chữ trắng, dấu hỏi đỏ; cụm cuối không chuyển hồng. Glitch xanh–đỏ lệch nhẹ trong 2–3 frame khi chữ vào, rồi trở về chữ sạch. Ở khung 1920px, shake khoảng 4–8px để chữ còn dễ đọc.

Giữ freeze 2,8–3,0s. Trong freeze, chữ và dây đứng yên, bỏ bóng glitch còn treo và không phủ một lớp trắng kéo dài làm nền than thành xám. Sự trẻ trung đến từ nhịp beat, lực vào chữ và chuyển động dây.

### 03–07s — giải pháp và cắm điện

Text: **MOBIWIFI 5G / CẮM ĐIỆN CÓ WIFI NGAY!**

VO: “MobiWifi 5G – Cắm điện có WiFi ngay!”

Luồng sáng xanh xuyên qua nút thắt; các đoạn dây tách thành hạt trắng–xanh. Cú quét này đồng thời đưa nền tối sang studio sáng, tạo cảm giác được giải phóng. Giữ động tác reveal, hạ xuống bàn, cắm nguồn, đèn sáng và sóng bung rộng.

Nền trắng pha xanh rất nhạt, mặt bàn có viền xanh nhạt và bóng tiếp xúc dưới chân máy. Không dùng glow lớn phủ mờ cả máy. Tên sản phẩm xanh mực, “5G” xanh thương hiệu; lợi ích nằm trong pill trắng viền xanh.

### 07–10s — tốc độ

Text / VO: **“Tốc độ lên đến 400 Mbps!”**

Giữ cùng không gian sáng, camera xoay nhẹ và luồng dữ liệu tăng tốc. Số **400** xanh MobiFone, “Mbps” nhỏ hơn nhưng đậm, đọc được trên điện thoại. Counter nên kết thúc trong khoảng 0,5–0,7s; giữ số đầy đủ đến trước chuyển cảnh.

Light sweep dùng xanh sáng / trắng trong một dải hẹp trên số; phần còn lại của số vẫn đủ đậm. Không giữ gradient trắng khiến 400 biến mất trên nền sáng, không còn vệt hồng. Motion blur chỉ áp dụng ngắn vào lúc tăng tốc.

### 10–13s — nhiều thiết bị, linh hoạt vị trí

Text: **KẾT NỐI NHIỀU THIẾT BỊ / LINH HOẠT MỌI VỊ TRÍ**

VO: “Kết nối nhiều thiết bị, linh hoạt mọi vị trí!”

Thay nền xanh ngọc tối bằng tường trắng pha xanh nhạt. Nhà và văn phòng chung nhiệt độ màu, hướng sáng và mặt sàn. Chuyển không gian bằng sofa/cửa sổ thay thành bàn/rèm/vật dụng văn phòng, có parallax nhẹ; giữ máy làm điểm neo.

Smartphone, laptop, TV giữ hình và cách pop hiện có; đổi mặt màn hình sang xanh MobiFone với highlight xanh sáng. Các nhánh nối cùng một họ xanh–trắng; bỏ đoạn tím/hồng. Đồ nội thất nhẹ hơn icon để không tranh độ nổi bật.

### 13–16s — giá

Text: **CHỈ TỪ / 137.000Đ /THÁNG**

VO: “Chỉ từ 137 nghìn đồng mỗi tháng!”

Máy sang trái, thẻ giá ở phải như V2. Nền chuyển nhẹ từ trắng sang xanh rất nhạt trong cùng studio. Thẻ trắng có cạnh xanh nhạt, bóng mềm; số giá xanh thương hiệu, /THÁNG đỏ. Giữ counter và scale, giảm glow. Giữ nguyên cụm “CHỈ TỪ”; không diễn giải mức giá thành điều kiện chung cho mọi phương án.

### 16–20s — hai phương án

Text: **2 PHƯƠNG ÁN LINH HOẠT**; **MƯỢN THIẾT BỊ — KHÔNG CẦN MUA BỘ PHÁT**; **MUA THIẾT BỊ — (Cước chỉ 100K/tháng khi mua thiết bị)**.

VO: “Linh hoạt lựa chọn mượn hoặc mua thiết bị!”

Hai thẻ trắng cùng kích cỡ, độ dày và cách đổ bóng; bố trí trên cùng một nền sáng. Nhãn phương án mượn dùng xanh, phương án mua dùng đỏ nhỏ; cả hai tiêu đề cùng màu xanh đậm. Giữ biểu tượng vòng mượn / thẻ sở hữu. Không chia toàn màn hình thành xanh ngọc và tím.

Cho hai thẻ hoàn tất vào khoảng 17,5s để cùng hiện ít nhất 2 giây. Dòng cước mua nhỏ hơn tiêu đề nhưng không thấp hơn khoảng 34–36px trên master 1920×1080; ngắt thành 2 dòng nếu cần, tránh chạy tràn thẻ. Giữ thông tin 100K gắn rõ với phương án mua.

### 20–26s — ưu đãi

Text / VO: **“Đăng ký 6 tháng tặng 1 tháng, 12 tháng tặng 2 tháng!”**

Hai thẻ trước gom thành hộp quà đỏ, ruy băng trắng; giữ động tác mở hộp 2.5D. Đổi viền và chiều dày thẻ ưu đãi sang xanh nhạt, mặt thẻ trắng, số 6 / 12 xanh đậm. Cụm tặng +1 / +2 trên nhãn đỏ, chữ trắng. Bỏ toàn bộ viền vàng, sao vàng và glow hồng.

Chỉ có **2 thẻ ưu đãi**, tương ứng 6+1 và 12+2. Cụm “ba thẻ” trong diễn giải khách gửi không khớp hai ưu đãi được nêu, nên không tự thêm ưu đãi thứ ba.

Đề xuất mở hộp 20,0–21,0s; thẻ thứ nhất vào 21,0s, thẻ thứ hai 21,5s; cả hai ổn định từ khoảng 22,1–25,5s. +1 / +2 pop bounce ngắn và dừng. Chỉ một đợt khoảng 10–14 hạt xanh–trắng lúc hộp mở, không rải sao lấp lánh suốt cảnh. Chuyển từ 25,5s để khung cuối đầy đủ sớm.

### 26–30s — end frame

Text: **MOBIWIFI 5G / CẮM ĐIỆN CÓ WIFI NGAY! / ĐĂNG KÝ NGAY / KIỂM TRA VÙNG PHỦ MIỄN PHÍ / hanoi.mobifone.vn/wifi5g/**.

VO: “Đăng ký ngay, kiểm tra vùng phủ miễn phí!”

Dải sóng xanh gom về máy rồi mở thành nền xanh thương hiệu `#0061AF → #004B8D`. Logo trắng–đỏ nguyên bản, thiết bị trắng, CTA đỏ chữ trắng. URL trắng rõ, không gạch chân hồng hoặc glow dày. Không đổi màu ở end frame sau khi bố cục đã ổn định.

Cho toàn bộ nội dung đọc được trước khoảng **26,7s**. Nút pulse nhẹ đúng một lần, kết thúc trước **27,1s**; sau đó giữ ổn định đến hết 30s. Dải sáng phụ không tiếp tục chạy qua chữ hoặc URL trong đoạn giữ.

## 4. Logo và landing page

- Nguồn logo trắng–đỏ: [file trên website MobiFone Hà Nội](https://hanoi.mobifone.vn/styles/img/MBF_QuyChuanLogo_160219-03.png).
- Bản đang dùng: `promo/mobiwifi/assets/mobifone-logo-white-red.png`, 698×129px; giữ nguyên tỷ lệ và màu. File nguồn local: `source/mobifone/branding/web/mbf-quychuan.png`.
- Trên nền sáng, đặt logo trên một mảng xanh nhỏ có khoảng đệm. Mảng này là giải pháp bố cục đề xuất; không sửa file logo, không đổi chữ trắng thành xanh. Khoảng đệm thực tế cần đối chiếu brand guideline nếu khách cung cấp.
- Trên nền than hoặc xanh, dùng trực tiếp bản trắng–đỏ. Giữ vị trí logo góc nhất quán.
- URL thực: [https://hanoi.mobifone.vn/wifi5g/](https://hanoi.mobifone.vn/wifi5g/). Nội dung hiển thị bỏ giao thức như brief, không dùng URL sample V1.

## 5. Hướng triển khai cho agent code

Phương án này là một đợt chỉnh màu và độ rõ thông tin trên V2. Giữ font, dây, packshot, bố cục chính, cơ chế render theo thời gian và 8 mốc cảnh: `0, 3, 7, 10, 13, 16, 20, 26, 30`.

1. Đọc `promo/mobiwifi/app.js`, `style.css`, `index.html`, `mobiwifi-launch.js` thực tế; dùng tài liệu này và `style-v3.tokens.json` làm hướng màu. Gỡ mô tả “chỉ end frame được xanh”.
2. Gom màu về các token **theo vai trò**: nền tối/sáng, chữ trên sáng/tối, brand blue, brand red, mặt thẻ, cạnh thẻ, đường tín hiệu. Không thay một mã tím duy nhất thành một mã xanh cho toàn bộ video.
3. Sửa đủ nền `mkBg`, thẻ CSS, SVG gradient, icon, hộp quà, màu nội tuyến của text / light sweep và màu canvas. Màu chữ phải đổi theo nền. Chú ý `#num` có gradient do `renderAt` ghi lại mỗi frame.
4. Không dùng `filter:hue-rotate` / chỉnh saturation cho toàn stage: sẽ làm sai logo và packshot. Giữ ảnh máy gốc, bổ sung bóng tiếp xúc và cạnh tách nền.
5. Cập nhật thời gian hiện ưu đãi và chốt end frame như phần trên. Đồng bộ SFX theo thời điểm vào mới; nhịp nhạc hiện có giữ được nếu phù hợp, không đổi audio chỉ để thực hiện chỉnh màu.
6. Kiểm tra các frame trước / trong / sau chuyển cảnh, đặc biệt 2,8–3,6s, 11,3–11,9s, 19,7–22,1s, 25,5–27,1s. Xem lại cả đoạn chạy thực để phát hiện nháy nền, logo chớp và vật thể trắng chìm nền.
7. Kiểm tra ở kích cỡ xem điện thoại: 400, giá, điều kiện mua và URL vẫn đọc được; hai lựa chọn và hai ưu đãi có đủ thời gian cùng hiện. Giữ các API `__quizReady`, `__quizPlay`, `__snapTo` và thời lượng 30 giây.

### Phạm vi các ảnh so sánh đi kèm

`style-review/assets/` có 8 cặp ảnh V2 / đề xuất chụp cùng timestamp bằng Chrome. Lớp màu thử nằm riêng tại `preview.css` và `preview-palette.js`; **không được nạp vào runtime hiện tại**. Hạt canvas hồng và sao vàng được ẩn trong ảnh đề xuất. Light sweep trên số 400 được thay bằng số xanh tĩnh để kiểm tra độ tương phản; khi triển khai video cần dựng lại sweep đúng bảng màu. Khung freeze đề xuất kết thúc bằng chữ sạch.

Các ảnh xác nhận bảng màu, độ rõ chữ và quan hệ giữa cảnh. Chúng chưa xác nhận chuyển động mới, VO, âm thanh hoặc toàn bộ frame trung gian. Tái tạo ảnh bằng:

```powershell
node scripts/mobiwifi-5g/tools/capture-style-review.mjs
```

## 6. Tiêu chí duyệt style

- Xem không có âm thanh vẫn nhận ra 3 giai đoạn tối → sáng → xanh, cùng một hệ đồ họa.
- Các cảnh 3–26s phong phú nhờ bố cục và chuyển động; không đổi sang một họ màu mới ở mỗi cảnh.
- Cảnh kết nối sáng, thiết bị trắng tách nền, màn hình và sóng cùng hệ xanh.
- Cảnh quà tặng có nhãn đỏ, mặt thẻ trắng; không còn cảm giác tím/vàng kỳ ảo.
- Logo trắng–đỏ luôn đọc rõ; CTA và landing cuối đủ lớn và có khoảng giữ ổn định.
