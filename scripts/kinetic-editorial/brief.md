# Brief – The Hidden Cost of Fast Food (kinetic typography, 30 giây, 1920×1080)

Lời VO, thời lượng, màu: [demo.json](demo.json). File này bổ sung phần **chữ** mà bản dựng đầu (`labs/kinetic-editorial/`) làm sai.

## Vì sao bản đầu lệch

- Brief cũ chỉ có `demo.json` (tiêu đề, bảng màu, VO) và một dòng "kinetic typography và flat SVG" trong `labs/README.md`. Brief không nói chữ phải là đồ hoạ, nên bản dựng hiểu kinetic typography là "chữ gõ bằng font rồi cho chuyển động".
- Kết quả: chữ toàn là font Anton gõ thẳng, gồm EVERY SINGLE DAY, COMBO MEAL và 1,200. Hiệu ứng bóng bậc thang (`text-shadow`) nằm ở CHEAP / FAST / ENGINEERED. SUGAR / TRANS FATS / SODIUM nằm trong hộp nhãn có bóng cứng, kiểu sticker. Minh hoạ đóng vai chính, còn chữ chỉ là chú thích đặt cạnh hình.

## Yêu cầu chữ (bắt buộc)

1. **Chữ là hình.** Mỗi cảnh có 1 từ khoá chính được dựng thành lettering đồ hoạ. Hình dạng chữ phải mang nghĩa: chữ làm từ vật thể, biến dạng theo nghĩa của từ, hoặc ghép lại thành vật. Font chỉ dùng làm khung xương: glyph được đổi sang SVG path rồi vẽ lại, cắt, uốn và gắn chất liệu.
2. **Chữ là nhân vật chính**, chiếm khoảng 40–70 % khung. Minh hoạ phục vụ chữ, chứ không ngược lại.
3. **Chuyển động sinh ra từ cấu tạo chữ**: từng nét hoặc từng mảnh ráp lại, rơi xuống, chảy, đầy dần, tách ra. Không dùng kiểu fade, trượt hay phóng to cả khối chữ.
4. **Hai cấp chữ.** Cấp 1 là lettering đồ hoạ. Cấp 2 là chữ phụ, font sạch, cỡ nhỏ, tối đa 1 dòng mỗi cảnh. Không có cấp ở giữa, tức là không dùng chữ font cỡ lớn chưa qua xử lý.
5. **Cấm**: hộp nhãn + bóng đổ cứng, bóng 3D bậc thang bằng `text-shadow`, và tiêu đề chỉ là font gõ thẳng.
6. **Phép thử**: đổi Anton sang Arial. Nếu hình gần như không đổi thì chưa đạt. Ẩn hết minh hoạ, chỉ để lại chữ: nếu mỗi cảnh vẫn kể được ý thì đạt.

## Ý tưởng theo cảnh (đã chốt)

| Cảnh | VO | Lettering chính | Chuyển động |
|---|---|---|---|
| 01 Hook 0–7s | Every single day, over eighty million people eat fast food | **80,000,000** dựng bằng thanh khoai tây chiên. Mỗi chữ số là các thanh fries xếp thành nét, dấu phẩy là giọt tương cà. EVERY SINGLE DAY là chữ phụ. | Fries rơi từng thanh vào đúng nét theo nhịp đếm. Số cuối "khoá" khi VO đọc "million". |
| 02 Context 7–14s | It's cheap, it's fast, and it's engineered… | Chữ **ghép thành chiếc burger**: CHEAP uốn cong thành vỏ bánh trên, FAST là miếng thịt (nét nghiêng, đuôi chữ kéo thành vệt tốc độ), ENGINEERED là vỏ bánh dưới, vẽ nét kiểu bản vẽ kỹ thuật (đường kích thước, nét mảnh) rồi mới tô đặc. | Mỗi từ rơi xuống xếp tầng đúng lúc VO đọc từ đó. Với "engineered", nét kỹ thuật vẽ ra trước rồi mới lấp màu. |
| 03 Key fact 14–22s | One average combo meal packs over twelve hundred calories in less than ten minutes | **1,200** là các ly nước trong suốt, chất lỏng đỏ dâng đầy trong lòng chữ. **10 MIN** là mặt đồng hồ bấm giờ, với số 0 làm mặt đồng hồ. COMBO MEAL là chữ phụ. | Chất lỏng dâng theo câu "twelve hundred calories". Kim quét trong chữ 0 trùng lúc VO đọc "ten minutes". |
| 04 Takeaway 22–30s | …ultra-processed sugar, trans fats, and massive doses of sodium | **SUGAR** dựng từ khối đường isometric (đã có khối đường trong `illustrations.svg`). **TRANS FATS** là chữ bóng dầu, nhỏ giọt và chảy xuống. **SODIUM** do hạt muối từ lọ rắc xuống tụ thành. Burger bóc lớp (exploded view), mỗi lớp gắn đúng một lettering. Bỏ hoàn toàn hộp nhãn. | Mỗi chữ thành hình đúng lúc VO gọi tên. Cuối cảnh, nền chuyển navy và chữ SODIUM chuyển đỏ. |

## Đã dựng (14/12/2026)

Ý tưởng chốt ở bảng trên đã dựng trong `labs/kinetic-editorial/scenes/`, dùng công cụ chung `scenes/lettering.js` (đo glyph, mặt nạ chữ, PRNG). Khác bảng ở vài điểm:
- Cảnh 01: nền đổi sang navy để khoai vàng và tương cà đỏ nổi lên. Phía sau mỗi chữ số có bóng chữ navy đậm để giữ độ đọc.
- Cảnh 04: nền chuyển navy ngay khi VO đọc "massive", không đợi cuối cảnh, vì muối trắng không nổi trên nền kem. Hạt muối chuyển đỏ khi VO đọc "sodium". Đầu cảnh, burger to đặt giữa khung và bị cắn đúng chữ "bite", rồi mới lùi sang trái lúc vào "ultra-processed".

## Kỹ thuật

- Dùng `opentype.js` (hoặc công cụ tương tự) để đổi glyph Anton sang path, rồi làm biến dạng path (uốn, cắt nét, đặt mặt nạ chất lỏng) hoặc vẽ SVG riêng cho từng từ. Chuyển động phải là hàm thuần của thời gian, đúng hợp đồng render.
- Cách dò chữ từ ảnh mẫu của `labs/kinetic/` (milkshake) chỉ hợp khi có sẵn ảnh typographic. Ở đây chữ phải tự thiết kế, nên dựng từ path và vẽ tay.

## Cần xác nhận

1. Brief gốc của khách (nếu có) chưa nằm trong repo. Đặt vào `source/kinetic-editorial/` để đối chiếu.
2. Số liệu trong VO (80 triệu người/ngày, 1.200 kcal/combo) chưa ghi nguồn. Cần nguồn trước khi phát hành.
