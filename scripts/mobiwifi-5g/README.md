# MobiWifi 5G — bộ bàn giao dựng motion graphic 30 giây

**Phản hồi mới về nền V5 — chưa áp hiệu chỉnh V5.1:** khách thấy nền nhợt nhạt. [Brief hiệu chỉnh theo hai ảnh gốc](background-correction-v5-1.md) thay bảng màu pastel V5 bằng cyan/azure/royal tươi; có màu đo và [so sánh tám cảnh](background-review-v5-1/index.html). Đọc phần này trước các hướng nền cũ bên dưới. Runtime vẫn là V5 agent đã sửa; VO mới còn chờ.

Ngày cập nhật: 18/11/2026. Ngôn ngữ video: tiếng Việt.

**Brief giao sửa mới nhất (ĐÃ triển khai phần hình 18/11/2026; VO chưa thu lại — xem `voice-list.md`):** [Phản hồi khách hàng — đợt V5](client-feedback-brief-v5.md). Bỏ hộp nền logo, cập nhật đủ tám câu VO theo bảng khách, cải thiện hook, làm nền xanh chuyển sắc sáng/dịu hơn toàn video và đưa dây/chữ nhấn về xanh tím V1. Khi giao Claude sửa tiếp, ưu tiên brief này hơn các chỉ dẫn màu/logo cũ bên dưới; mục 12 có prompt giao việc. Phần còn lại mô tả runtime/lịch sử trước đợt V5. Code hiện đã bật `VOICE_READY=true` và có đủ file `vo2/`; nội dung audio vẫn cần đối chiếu với lời mới.

**Runtime trước khi triển khai V5:** [Nền V1 + cập nhật CTA / motion ngày 18/11](style-v1-refresh.md). Đang dùng gradient nền xanh đêm–chàm, line công nghệ mờ và chung trục cho logo / CTA / chữ / URL. Sau 27,1s chỉ giữ layout, line và ánh CTA vẫn chuyển động đến hết 30s. Logo trắng–đỏ đang có nền navy thiên chàm; nền và hộp logo sẽ sửa theo brief V5. Kịch bản V2 có 8 cảnh; URL hiển thị `hanoi.mobifone.vn/wifi5g`, bỏ `/` cuối.

Ảnh trước/sau và preview chuyển động 4 giây cuối: [trang review](style-review/index.html), chụp / dựng từ runtime thật. Kiểm tra: `node promo/mobiwifi/tools/check-end-frame.mjs --preview`, kết quả ở `out/mobiwifi-cta-tech/`. [V3](style-correction-v3.md), [V4](style-correction-v4.md) và [token V3](style-v3.tokens.json) là lịch sử, đã bị thay thế về nền. [Nguồn logo trắng–đỏ](../../source/mobifone/branding/white-red-logo.source.json).

Các tài liệu bên dưới lưu **brief V1 trước khi khách đổi kịch bản**. Chỉ lấy lại màu nền xanh đêm–chàm từ V1; timeline cũ và điểm nhấn hồng tím không phải hướng hiện hành. Ba Reel vẫn được giữ để tham chiếu chuyển động; hai ảnh cũ đã được loại khỏi định hướng.

Tài liệu V1 lưu để đối chiếu:

1. [Bảng xem video, màu và các mốc chuyển động](reference-board.html) — mở bằng Chrome/Edge; video đã lưu local.
2. [Phân tích tham chiếu](reference-analysis.md) — phân biệt quan sát thực tế với đề xuất thiết kế.
3. [Kịch bản và chỉ đạo hình ảnh](production-brief.md) — tài liệu chính cho người duyệt và người dựng.
4. [Timeline có cấu trúc](timeline.json) — mốc hình, lời đọc dự kiến, text và token màu cho code.
5. [Prompt giao agent code](agent-handoff.md) — có thể sao chép để giao triển khai trong workspace này.
6. [Kịch bản gốc khách hàng](client-script.md) — lưu nguyên nội dung đầu vào để đối chiếu.

Bản ngang 1920×1080, 30fps là **giả định sản xuất**, dựa trên hai video tham chiếu motion có khung ngang. Chưa chốt bản dọc. Các mốc lời đọc là ngân sách biên tập, chưa phải thời lượng audio đã đo.

Tài nguyên nghiên cứu: `source/mobifone/references/`. Các trang HTML tải từ Facebook và ảnh trung gian nằm trong `out/mobiwifi-5g/reference-research/` để tách khỏi tài nguyên bàn giao. Chỉ dùng clip tham chiếu để nghiên cứu; video mới dựng lại đồ họa cho MobiWifi.

Người dùng đã xác nhận cho phép dùng **thiết bị và URL sample** để dựng ngay: [router minh họa](../../source/mobifone/sample/router-sample.svg), `example.com/mobiwifi-5g`. Đây là hình generic và địa chỉ mẫu, chưa phải tài nguyên chiến dịch.

Còn cần để hoàn tất bản phát hành: thay sample bằng packshot/model và landing page thật, bộ logo được khách hàng chỉ định, audio thật và xác nhận cách ghi điều kiện giá/tốc độ. Việc lên bố cục và chuyển động có thể bắt đầu từ bộ tài liệu này.
