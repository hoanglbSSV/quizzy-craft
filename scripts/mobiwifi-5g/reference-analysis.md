# Phân tích ba video tham chiếu

## Phạm vi quan sát

Đã truy cập Reel công khai bằng trình duyệt không đăng nhập, lấy đúng video theo ID trong metadata và tải bản phát để phân tích. Đã kiểm tra ảnh tổng quan mỗi 0,5–1 giây và chuỗi ảnh lấy đúng timestamp cách nhau 0,2 giây tại các đoạn chuyển. Chưa nghe/đánh giá nhạc, lời đọc hoặc đồng bộ âm thanh của các tham chiếu. Timestamp quan sát dưới đây có tính xấp xỉ theo độ dày mẫu, không phải phép đo keyframe chính xác.

| ID / nguồn | Vai trò do khách hàng chỉ định | File tải thực tế | Quan sát |
|---|---|---|---|
| [528912213227057](https://www.facebook.com/reel/528912213227057) | Màu sắc | 1080×1080, 30fps, hình dài 9,967s | Nền đêm chàm/tím, đường sáng hồng tím và xanh; logo trắng/đỏ |
| [8662685717099875](https://www.facebook.com/reel/8662685717099875) | Chuyển động, style | 1280×720, 24fps, hình dài 30,083s | Không gian phối cảnh, thẻ bay tiến/lùi và lật nghiêng, icon nổi quanh chủ thể |
| [3847428615532433](https://www.facebook.com/reel/3847428615532433) | Chuyển động, style | 1280×720, 24fps, hình dài 30,042s | Dải sáng uốn cong, lớp trước/sau, điện thoại và bảng thông tin xoay nhẹ, chuyển cảnh theo vật thể |

Thời lượng container có thể dài hơn track hình vì audio. Metadata ở [manifest](../../source/mobifone/references/manifest.json). Hai video motion thực tế là 16:9 dù URL có dạng Reel. Bản tải 720p không chứng minh độ phân giải file master của nhà sản xuất.

## R1 — bảng màu và không khí

- Khoảng 0–3s: không gian tối tím; một tia sáng hồng đi sâu vào điểm tụ, các vòng sáng mảnh và hạt tạo cảm giác tốc độ.
- Khoảng 3,1–4,7s: từ điểm tụ mở ra thành phố tương lai, đường sáng cong ở đáy; chữ và logo được hé lộ.
- Khoảng 4,7–9,9s: bố cục nhận diện ổn định; mảng tối chàm chiếm phần lớn khung, đường sáng hồng tím chạy bên dưới, chi tiết cyan ở đường chân trời. Logo sáng rõ nhờ tương phản.

Ứng dụng: dùng chàm/tím làm nền chính cho MobiWifi, đưa năng lượng cyan và hồng tím vào sóng kết nối. Skyline chỉ là bối cảnh của video nguồn, không cần mang vào clip sản phẩm này. Nhận diện nằm ở logo gốc và quan hệ màu; các mã pixel đo từ video không phải quy chuẩn thương hiệu.

Ảnh đo: [khung 6,00s](../../source/mobifone/references/palette-reference-6s.png). Lượng tử hóa vùng nền phía trên cho các cụm `#0F0877`, `#0A0F53`, `#0D106A`. Các cụm chịu ảnh hưởng nén và chi tiết trong vùng lấy mẫu. Kết quả thô: [palette-samples.json](../../source/mobifone/references/palette-samples.json).

Token **đề xuất cho video mới**, không phải bộ mã màu chính thức:

| Token | HEX | Vai trò / cơ sở |
|---|---|---|
| night | `#0A0F53` | Nền sâu; lấy từ cụm pixel R1 |
| indigo | `#0F0877` | Mảng sáng nền; lấy từ cụm pixel R1 |
| violet | `#280D75` | Lớp tím; cụm màu quan sát từ R1 |
| cyan | `#38CFFF` | Điểm kết nối, mép sóng; đề xuất tăng độ sáng để rõ ở 1080p |
| magenta | `#D946D8` | Vệt chuyển động, ưu đãi; đề xuất từ sắc hồng tím R1 |
| white | `#F7FAFF` | Chữ và vùng nghỉ mắt; đề xuất |
| ink | `#0A164D` | Chữ trên panel sáng; đề xuất |

Mục tiêu bố cục: khoảng 70% vùng tối, 20% ánh sáng/chủ thể, 10% điểm nhấn; đây là tỷ lệ thiết kế gợi ý. Màu đỏ chỉ lấy từ asset logo được duyệt, giữ nguyên asset. End frame có thể thêm xanh thương hiệu từ brand kit sau khi nhận; trước đó giữ gradient chàm/xanh nhất quán R1.

## R2 — chuyển động thẻ và chiều sâu

Các đoạn đã kiểm tra kỹ:

- 0–1,2s: thẻ trung tâm nghiêng trong không gian, tiến gần và lớn lên; các mảng nền cho cảm giác có chiều sâu.
- 2,9–3,7s: thẻ ở xa → quay nghiêng → tiến ra trước và đọc được; các thẻ lợi ích xuất hiện sau thẻ chính.
- 5,0–5,8s: cụm hiện tại lùi nhỏ về điểm tụ, cụm kế tiếp tiến lên. Có liên hệ không gian giữa cảnh đi và cảnh đến.
- 10,7–11,9s: các thẻ tách, cụm mới đến trung tâm; tiêu đề nổi phía trước panel.
- 16,7–17,9s: điện thoại tiến vào tiền cảnh, các quyền lợi được thay đổi theo thứ tự.
- 25,5–26,1s: chuyển sang end slate và giữ logo.

Ứng dụng: đưa giá và hai gói tặng tháng lên panel có độ dày gợi ý, nền luôn còn điểm tụ. Cho sản phẩm và thông tin có các tốc độ vào khác nhau. Không lấy những tên gói, con số hoặc icon đối tác trong tham chiếu làm nội dung MobiWifi.

## R3 — dải sáng và chuyển cảnh theo vật thể

- 0–1,2s: điện thoại quay từ góc cạnh sang góc đọc được; bóng, thẻ và cuộn phim chia thành nhiều lớp.
- 3,6–4,2s: cụm tiền cảnh phóng lớn rồi nhường chỗ cho cụm tiếp theo.
- 7,5–8,7s: dải sáng bao quanh khung; chủ thể mới xuất hiện từ vùng trung tâm sáng, phụ kiện đến sau.
- 10,5–11,7s: vật thể tiền cảnh lớn đi qua, bảng lợi ích mới xoay/tiến vào; là tham khảo tốt cho wipe có động cơ.
- 13,9–14,7s: bảng và các lớp nội dung được gom/thay theo chiều sâu, dải sáng duy trì liên tục.
- 19,9–20,9s: bố cục mở ra một sân khấu mới; dải sáng đóng vai trò đường dẫn từ thiết bị tới trải nghiệm.

Ứng dụng: dây cáp của cảnh mở đầu trở thành chính các dải sóng ở các cảnh sau. Sóng có phần đi sau thiết bị và phần lướt phía trước, tạo chiều sâu. Vật thể và ánh sáng nối các ý, giúp video có một mạch chuyển động thống nhất.

## Ngữ pháp chuyển động đề xuất

Các thông số dưới đây là **chỉ đạo cho bản mới**, không phải giá trị đo từ Reel:

| Chuyển động | Thông số bắt đầu |
|---|---|
| Tiêu đề vào | Trượt qua mask 32–56px, 0,4–0,55s, `power3.out`; lệch dòng 60–90ms |
| Panel từ xa | Scale 0,76→1, rotateY 14°→0°, rotateZ −4°→0°, 0,55–0,7s, `power3.out` |
| Cụm ra | Lùi scale 1→0,82 + opacity 1→0 trong 0,3–0,4s; cảnh sau bắt đầu khi cảnh trước đang ra |
| Sản phẩm giữ | Dao động dọc ±5px, chu kỳ 4,8s; mọi chuyển động phụ giảm khi cần đọc số |
| Dải sáng | Thân 4–10px ở 1080p + lớp glow tách biệt 10–24px; tối đa 3 dải chính |
| Sóng lan | 3 ellipse lệch pha, chu kỳ 1,8–2,2s; fade mềm ở mép |
| CTA | Scale 0,94→1 trong 0,45s; một pulse 1→1,025→1, tổng 0,8s |

Phối cảnh, ánh sáng cạnh và các lớp che khuất tạo cảm giác 2.5D. Tạo một kiểu hình khối và một hệ góc nhìn cho toàn bộ icon. Chữ, giá, CTA vẫn giữ mặt đọc gần chính diện.
