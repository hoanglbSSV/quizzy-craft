# MF159 — Phương án chỉnh theo phản hồi mới

## Bản đối chiếu

- **Video 1** được nhận diện là [bản xuất STYLE v2, 30 giây](../../out/mf159/mf159-launch_landscape.mp4). Khung ở 16,6 giây trùng bố cục ảnh khách gửi, với shipper bên trái và 180GB trên mảng xanh bên phải. Hiệu ứng pin cạn và `0 MB` nằm trong hook.
- **Video 2** được hiểu là [bản xuất v3, 45 giây](../../out/mf159v3/fixed/mf159-v3_landscape.mp4) ngày 08/12/2026. Đoạn kết có logo và cụm SIM, MF159, CTA, URL căn giữa, với nhân vật hai bên và nút CTA trắng. Đối chiếu cách khách gọi hai bản trước khi ghép.

## Nền duyệt trước

Mẫu duyệt hiện hành dựa trên hàng poster MXH100 trong ảnh fanpage MobiFone người dùng cung cấp. Các poster có phần trên sáng xanh cyan, phần giữa xanh cobalt bão hòa và những vệt sáng lướt thấp trên nền xanh đậm. Logo khách gửi có hai màu nổi bật là `#0061AF` và `#ED1C24` khi lấy mẫu ảnh. Mẫu nền xanh da trời đầu tiên bị nhận xét gợi VNPT. [Hướng dẫn nhận diện VinaPhone của VNPT](https://vnpt.vn/gioi-thieu/tin-tuc/huong-dan-thiet-ke-an-pham-voi-logo-vinaphone-dung-chuan.html)

Nền chuyển từ vùng sáng xanh dương pha cyan ở trên qua cobalt `#113DC7` đến xanh đậm `#081863` ở dưới. Các vệt sáng mảnh tập trung ở đáy khung để dành vùng giữa cho nhân vật, chữ và SIM. Dùng cùng tông từ hook đến đoạn kết, chỉnh cường độ sáng theo từng bố cục. Giữ đỏ `#ED1C24` ở nhãn `0 MB`, `6GB/NGÀY` và CTA. [Ảnh nền 1920 × 1080](../../out/mf159-feedback/mf159-nen-mobifone-cobalt.png) · [Minh họa với logo, SIM và 180GB](../../out/mf159-feedback/mf159-minh-hoa-mobifone-cobalt.png)

## Timeline đề xuất

Phản hồi cuối chấp nhận tông cobalt và yêu cầu nền nhạt hơn nhẹ, có hai vùng sáng–đậm chuyển ombré. Bản dựng v4 đã áp dụng phản hồi này từ hook đến đoạn kết. Cảnh 180GB dùng mảng chéo hai tông như mẫu khách dẫn. [Trạng thái và mốc v4](README.md#v4) · [Khung kiểm tra v4](../../out/mf159v4/mf159-v4-cac-canh.jpg)

| Mốc thử | Hình và âm thanh |
|---|---|
| 0–~15,5 giây | Giữ nhân vật và ba cột mở đầu của Video 2. Thêm `0 MB` cùng biểu tượng pin cạn từ Video 1, hiện theo nhịp từng cột. Cho nhãn nhấp nháy cục bộ, rút thời gian hiện chữ và chuyển cảnh theo lời. |
| ~15,5–~30,5 giây | Cắt ngay khi VO bắt đầu “Đã có SIM MobiFone”. Dùng hình, bố cục và chuyển động của Video 1 cho SIM MF159, 180GB/6GB, gọi và giá. Căn các mốc hình theo VO mới. Thay lớp nền riêng, kiểm tra mask ở rìa nhân vật khi màu nền đã nằm trong clip gốc. |
| ~30,5–~39 giây | Dùng bố cục và chuyển động đoạn kết Video 2. Đổi nút **MUA SIM NGAY** sang đỏ `#ED1C24`, chữ trắng. Cho CTA và URL xuất hiện sớm theo câu “Chọn SIM Data…” và giữ qua câu cuối. |

Chín file VO đã cắt lặng hiện dài tổng cộng 39,49 giây. Bản 45 giây vào câu “Đã có SIM…” ở 18,3 giây và giữ cảnh kết từ 34,9 giây. Mục tiêu thử **38–40 giây** với đủ lời hiện tại. Rút khoảng nghỉ, giảm thời gian chờ hình và thử tăng VO nhẹ khoảng 5–8% nếu cần. Nếu mốc 30 giây của kịch bản ban đầu vẫn bắt buộc, cần duyệt lời rút gọn hoặc tốc độ VO của bản 30 giây (×1,32).

## Nhạc và kiểm tra

Dùng bài nhạc Video 1, có bản nhạc riêng tại `promo/mf159/audio/music-edit.mp3` và nguồn atlasaudio để dựng lại theo timeline. Căn cú mở nhạc theo câu “Đã có SIM…”. Đo bản nhạc 30 giây trước trộn được −8,35 LUFS. Hạ nhạc từ đầu và dùng ducking theo giọng, thử chênh khoảng 9–12 LU dưới VO ở đoạn có lời, rồi nghe lại trên loa điện thoại.

Sau khi duyệt nền, chụp khung mở đầu có `0 MB`, điểm vào câu “Đã có SIM…”, khung 180GB và CTA ở đoạn kết. Dùng một đoạn xem thử ngắn quanh điểm chuyển sang SIM để kiểm nhịp cắt, đổi nền và độ rõ của VO khi nhạc mở.
