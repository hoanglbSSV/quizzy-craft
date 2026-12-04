# MobiWifi — hiệu chỉnh nền V5.1 theo hai ảnh gốc

Ngày: 18/11/2026. **Phạm vi: rà soát màu nền và giao Claude chỉnh tiếp. Chưa áp màu đề xuất vào runtime sản xuất.**

## 1. Kết luận và nguyên nhân

Phản hồi “nhợt nhạt” là đúng khi so bản V5 với hai ảnh khách gửi. V5 hiện có gradient nhưng dùng nhiều xanh pha trắng/xám và lavender nhạt, tạo cảm giác pastel. Hai ảnh gốc giữ màu rõ và tươi: một ảnh cyan sáng với xanh royal ở vùng sâu; ảnh còn lại xanh royal chuyển tím đậm vừa phải.

**Bảng màu do người viết brief đề xuất tại mục 5.1 của V5 đã dẫn sai hướng.** Các mã `#86BFE2`, `#B2DDED`, `#6F70B1`, `#ADA2D0` là màu đề xuất trước khi đo ảnh; không phải màu lấy từ hình khách. Agent đã bám bảng này nên không thể giải quyết chỉ bằng yêu cầu “làm đúng brief cũ hơn”. Tài liệu V5.1 thay phần chỉ đạo nền đó.

Ý cần đạt là **giữ xanh/cyan tươi, tăng phân vùng sáng–sâu và giảm diện tích xanh chàm tối**. Nâng sáng bằng cyan có độ bão hòa cao; hạn chế pha trắng làm nền bạc màu. Hai tham khảo có cách phân bổ sáng/tối khác nhau; không lấy trung bình xanh tươi và tím đậm thành một lớp xanh xám.

## 2. Ảnh gốc, màu đo được và giới hạn phép đo

Đã lưu bản gốc khách cung cấp trong workspace để Claude không cần tìm lại ở Downloads:

- [Post DATA — cyan sáng](../../source/mobifone/references/client-background/data-cyan.jpg).
- [Post MobiWifi — xanh/tím](../../source/mobifone/references/client-background/speed-purple-blue.jpg).

Mỗi ảnh gốc 2000×2000. Lấy trung vị RGB trong các hình chữ nhật nền trống, tránh headline, người, thiết bị và glow dây. Tọa độ/màu đầy đủ nằm trong [samples.json](background-review-v5-1/samples.json). Đây là mẫu từ JPEG khách gửi, không phải mã thương hiệu chính thức hoặc phép đo toàn bộ hình.

| Vùng nền tham khảo | Trung vị màu | HSV saturation | Vai trò |
|---|---|---:|---|
| DATA, góc trên trái | `#38BCFE` | 78,0% | Cyan/sky blue sáng, màu sạch |
| DATA, mép trên phải | `#31BAFF` | 80,8% | Vùng sáng chính |
| DATA, mép trái dưới | `#0E9EFE` | 94,5% | Xanh azure trung gian |
| DATA, footer xanh | `#0532BF` | 97,4% | Chiều sâu xanh royal, dùng cục bộ |
| MobiWifi, trên phải | `#1755D4` | 89,2% | Xanh royal chủ đạo |
| MobiWifi, giữa phải | `#2B4BBC` | 77,1% | Vùng sâu chuyển tiếp |
| MobiWifi, phía trái | `#5E3382` | 60,8% | Tím có sắc rõ, không phải lavender pha trắng |
| MobiWifi, phía dưới | `#673077` | 59,7% | Tím/mận phụ, không bắt buộc dùng rộng |

So đúng một vùng nền trống ở hook (x=64–74%, y=48–56%) trên ảnh runtime chụp cùng 2,96s:

| Phiên bản | RGB trung vị | HSV saturation / value |
|---|---|---|
| V5 hiện tại | `#6398D0` | 52,4% / 81,6% |
| Đề xuất V5.1 | `#21ACFD` | 87,0% / 99,2% |

Số liệu cho thấy màu đề xuất vừa tươi vừa sáng hơn ở vùng đó. Saturation HSV chỉ dùng giải thích nguyên nhân; không phải một ngưỡng pass cho mọi pixel. Vùng sâu/tím, chữ, máy và shadow có thông số khác là hợp lý.

## 3. Hướng màu cần triển khai

**Hệ chính:** cyan `#31BAFF / #38BCFE` → azure `#0E9EFE` → royal blue `#1755D4 / #2B4BBC`. **Hệ phụ:** tím `#5E3382` ở mép/đáy hoặc một hướng sáng đối diện, alpha vừa đủ. Không ép mọi cảnh có lavender nhạt, cũng không đưa một mảng mận đỏ lớn vào video.

Phân bổ để dựng thử: khoảng 55–65% xanh azure/royal trung sáng, 25–35% vùng cyan sáng, 10–15% chiều sâu xanh/tím. Đây là tỷ lệ thiết kế ước lượng; không cần viết test đếm pixel. Trọng tâm là nhìn cùng ảnh gốc thấy họ màu và độ tươi tương đồng.

- **Hook:** chữ trắng ở vùng royal blue bên trái; vùng cyan sáng rõ ở phải/nửa dưới. Chuyển sắc rộng và mượt, không phủ lớp sương trắng toàn khung. Dây tím đang có giữ nguyên ở đợt rà soát nền này.
- **Reveal/tốc độ/kết nối:** cyan/azure dẫn mắt quanh máy, royal blue giữ tương phản cho chữ. Thiết bị trắng cần bóng tiếp xúc nhẹ và vùng xanh đủ rõ cạnh; không làm sáng bằng một vầng gần trắng lớn sau máy.
- **Giá/phương án/ưu đãi:** giữ nền tươi cùng hệ; thẻ trắng hiện có tạo phân cấp. Không lấy màu xanh nhạt của thẻ làm nền toàn khung.
- **End frame:** trái cyan/azure quanh máy, phải royal blue dưới logo/CTA/chữ; tím có thể nằm rất nhẹ ở góc dưới trái. Tiếp tục đặt logo trực tiếp trên nền và giữ ambient đến 30s.

Chỉ dẫn cũ về việc giữ nền nhạt hơn V5 hoặc tránh mọi màu xanh bão hòa đã bị thay thế. Vẫn tránh phục hồi xanh đêm gần đen kiểu `#0C1262 / #120D88` phủ 0–26s.

## 4. Mockup so sánh đã chuẩn bị

Mở [bảng so sánh V5 / đề xuất V5.1](background-review-v5-1/index.html): có hai ảnh gốc, màu mẫu, tám cặp khung hình cùng timestamp và nút chuyển cảnh.

Ảnh bên “Hiện tại” chụp runtime thật sau lần agent sửa V5. Ảnh bên “Đề xuất” cũng lấy đúng runtime đó nhưng thay riêng gradient nền và CSS glow trong một phiên Chrome cô lập. Logo, chữ, dây, máy, timeline và VO được giữ nguyên để đánh giá tác động của nền.

**Đây là đề xuất ảnh tĩnh, chưa áp vào `promo/mobiwifi/`, chưa kiểm tra chuyển động/âm thanh của nền đề xuất và chưa được khách duyệt.** Gradient đầy đủ cho bảy surface và CSS glow nằm tại [proposal.json](background-review-v5-1/proposal.json). Claude có thể dùng chúng làm điểm bắt đầu cụ thể, tránh phải suy đoán một bảng màu khác.

Dựng lại bảng ảnh:

```powershell
node scripts/mobiwifi-5g/tools/review-background-v5-1.mjs
```

Tool dùng ảnh gốc đã lưu local, chụp 16 ảnh và kiểm tra hash bốn file production trước/sau không đổi. Không dùng overlay V3 hoặc sửa source production. Không coi ảnh V5.1 trong bảng này là bản video đã hoàn thiện.

## 5. Chỉ dẫn sửa code cho Claude

1. Đọc tài liệu này trước mục nền của V5; dùng `proposal.json` cùng hai ảnh gốc làm tham chiếu triển khai. Phần sửa này chỉ xử lý nền và những lớp ánh sáng trực tiếp làm bạc nền.
2. Trong `promo/mobiwifi/mobiwifi-launch.js`, thay token nền và cả bảy `MOBI.surfaces`. Các helper hiện dùng `rgba(178,221,237,...)`, `rgba(134,191,226,...)` và lớp lavender `rgba(173,162,208,...)` đang làm nhạt nền; thay bằng hệ cyan/azure/royal/tím có màu rõ. Giữ tọa độ ánh sáng theo bố cục từng cảnh.
3. Cập nhật màu dự phòng `--night`/`tokens.night` để đầu clip hoặc lúc chuyển cảnh không lộ một frame nền pastel. Không dùng `blue` chung cho cả nền và chữ/icon trên thẻ vì sẽ đổi các thành phần ngoài phạm vi.
4. Kiểm tra `#glow`, `#glow.end` trong CSS: thay ánh sáng xanh pha trắng diện rộng bằng glow cyan có kiểm soát như proposal. Kiểm tra `gTable` trong HTML nếu mặt sàn bị bạc; giảm alpha hoặc đổi hue phù hợp, giữ bóng tiếp xúc dưới máy.
5. Giữ `#grid`, mạch công nghệ và vignette mảnh/nhẹ. Không giảm opacity của toàn bộ nền để “giảm tone xanh”; cách đó phụ thuộc màu lớp dưới và dễ trả lại cảm giác phủ sương.
6. Không dùng global saturation/hue/brightness filter. Giữ nguyên packshot, màu logo, màu CTA, font, nội dung, VO và timeline hiện đã sửa. Nếu chữ nhấn mất tương phản trên vùng cyan, dịch vùng sáng/royal của nền trước khi thay thiết kế chữ.
7. Chụp lại đủ tám cảnh từ runtime production **sau khi áp màu**, ở cùng mốc trong `proposal.json`; kiểm tra chuyển cảnh thực và 8s đầu, khung kết. Tua ngược phải trả cùng hình; không lỗi JS, ảnh/font tải đủ.
8. `promo/mobiwifi/tools/check-end-frame.mjs` hiện đã được agent cập nhật V5 và có kiểm tra hữu ích về logo/timing/dây. Điều kiện “có gradient và không có mã chàm cũ” chưa đủ đánh giá nền; cần kiểm tra trực quan song song với ảnh gốc. Không đặt test màu trên toàn stage vì có máy/thẻ/chữ trắng.
9. Cập nhật nhãn review/README về đúng V5.1 khi triển khai xong. Không gắn nhãn VO đã sửa chỉ vì đã đổi nền; trạng thái VO hiện vẫn là bộ V2 cũ như agent ghi nhận.

## 6. Tiêu chí nghiệm thu riêng cho nền

- [ ] So cùng hai ảnh gốc, nền có màu xanh/cyan tươi, không xanh xám, bạc hoặc pastel.
- [ ] Vùng cyan sáng và vùng royal blue sâu phân biệt rõ khi xem nhỏ; toàn khung không thành một màu phẳng.
- [ ] Tím dùng có sắc như ảnh MobiWifi, không pha lavender trắng trải rộng; không thêm đỏ mận lớn.
- [ ] Các cảnh dùng cùng họ màu nhưng đặt vùng sáng theo máy/chữ; không nhảy giữa nền pastel và nền tươi ở chuyển cảnh.
- [ ] Máy trắng rõ cạnh, logo không hộp đọc được, chữ/giá/CTA không bị vùng sáng làm chìm.
- [ ] Không hồi lại nền chàm đêm đậm của bản trước V5; giảm diện tích tối đồng thời giữ màu sạch.
- [ ] Đã chụp và xem runtime thật sau sửa; ảnh đề xuất cô lập không được dùng thay bằng chứng triển khai.

## 7. Prompt giao Claude

> Đọc `scripts/mobiwifi-5g/background-correction-v5-1.md`. Khách nhận xét đúng: nền V5 bị pastel vì bảng màu đề xuất trong brief trước quá nhạt. Hiệu chỉnh riêng nền theo hai ảnh gốc đã lưu ở `source/mobifone/references/client-background/`: cyan/azure tươi chuyển royal blue, chút tím có sắc ở mép; giảm diện tích xanh tối, không pha trắng/xám toàn nền. Xem bảng `background-review-v5-1/index.html` và dùng `proposal.json` làm điểm bắt đầu. Áp đồng bộ vào `MOBI.surfaces`, token nền, glow và mặt sàn cần thiết; giữ nguyên các sửa logo/dây/chữ/nội dung/VO/timeline hiện có. Bảng V5.1 mới là mockup cô lập, production chưa đổi. Sau triển khai, chụp đủ tám cảnh và kiểm tra chuyển động từ runtime thật, báo rõ kết quả. Không full render 30s nếu chưa có yêu cầu xuất cuối.
