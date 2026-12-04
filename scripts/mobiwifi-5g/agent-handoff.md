# Prompt giao agent code — MobiWifi 5G

> **Prompt V1 lưu để đối chiếu.** Không dùng nguyên prompt bên dưới. Video có trong `promo/mobiwifi/`; đọc [nền V1 tăng tươi nhẹ, giữ kịch bản V2](style-v1-refresh.md). Mới nhất: bỏ nền than / xám xanh V4, chỉ khôi phục màu nền V1. Giữ URL thật và timeline 8 cảnh bắt đầu 0/3/7/10/13/16/20/26s.

Sao chép phần dưới để giao dựng trong workspace `D:\OutSoure\youtube`. Brief hiện cho phép dùng thiết bị và URL sample theo xác nhận của người dùng. Tài liệu này không tự khởi chạy agent hoặc render.

---

Bạn là creative developer dựng motion graphic sản phẩm. Hãy triển khai video MobiWifi 5G dài đúng 30 giây bằng HTML/CSS/JS trong workspace này.

## Đầu vào phải đọc

1. `scripts/mobiwifi-5g/production-brief.md` — chỉ đạo thiết kế và từng cảnh.
2. `scripts/mobiwifi-5g/timeline.json` — mốc tuyệt đối, text, VO dự kiến và layout.
3. `scripts/mobiwifi-5g/reference-analysis.md` và `reference-board.html` — quan sát thực tế, các đoạn tham chiếu.
4. `scripts/mobiwifi-5g/client-script.md` — đối chiếu thông điệp khách hàng.
5. Mẫu code `promo/xlink/core.js`, `promo/xlink/boot.js`, `tools/render.mjs`, `tools/virtual-clock.js`.

Màu lấy hướng từ https://www.facebook.com/reel/528912213227057. Chuyển động và style lấy hướng từ https://www.facebook.com/reel/8662685717099875 và https://www.facebook.com/reel/3847428615532433. Bản tải và chuỗi frame ở `source/mobifone/references/`. Hai ảnh tham chiếu cũ đã bị loại. Kiểm tra frame và đoạn motion trước khi chọn chi tiết tạo hình; màu và timing đề xuất đã được phân biệt với dữ liệu quan sát trong tài liệu.

## Kết quả thiết kế cần đạt

Một sợi cáp rối mở thành sóng 5G, reveal thiết bị; sóng dẫn mắt qua tốc độ, đa kết nối, giá và hai ưu đãi rồi kết lại ở CTA. Cảnh liên thông bằng vật thể/đường sóng, giữ cảm giác chiều sâu. Palette đêm chàm/tím, dải cyan/hồng tím; panel có mặt bên và ánh mép, chữ đọc gần chính diện. Thiết bị hiện từ giây 6,4 tới cuối. Ưu tiên phân cấp chữ và khoảng giữ đọc theo brief.

## Tài nguyên tạm đã được cho phép

- Thiết bị: `source/mobifone/sample/router-sample.svg`, hình minh họa generic, không phải model thật của chiến dịch. Copy vào thư mục dự án nếu cần để toàn bộ đường dẫn chạy local.
- URL: `https://example.com/mobiwifi-5g`, hiển thị `example.com/mobiwifi-5g`. Đây là địa chỉ sample; chưa tạo QR.
- Logo: có sẵn `source/mobifone/branding/mobifone-logo.svg`, asset gốc tải từ website chính thức, nguồn ở `branding/source.json`. Logo này xanh/đỏ: đặt trên vùng sáng/backplate sáng để giữ tương phản, giữ nguyên màu và tỷ lệ. Khi khách hàng gửi biến thể dành cho chiến dịch thì cập nhật. Font Inter local là phương án tạm.
- Giữ 400 Mbps, 137.000Đ/tháng, 6+1, 12+2 theo kịch bản. Câu điều kiện trong timeline còn là draft. Không tự gán giá 137.000Đ cho gói 400 Mbps. Phần 7 của brief có đối chiếu nguồn thương mại.
- Chưa có audio. Có thể hoàn thành chuyển động không VO trước, báo rõ audio đang thiếu; không mô tả timing dự kiến là đã khớp lời đọc.

Giữ nhãn sample/draft trong UI review bên ngoài khung video; ghi tình trạng trong README. Việc dùng sample không cần hỏi lại. Khi xuất bản phát hành, thay các sample bằng tài nguyên đã chốt.

## Cách tổ chức code

Tạo `promo/mobiwifi/index.html`, `style.css`, `app.js`, `mobiwifi-launch.js`, `assets/`, `audio/`, `README.md`. Dùng GSAP có sẵn; HTML cho text; SVG cho cáp, sóng và icon; CSS perspective cho panel. Canvas chỉ cần cho hạt thưa. Tách token, dữ liệu nội dung và các hàm vẽ để sửa màu/giá/timing thuận tiện.

Giữ lại các dự án hiện có. Tận dụng renderer hiện tại và cách chạy của XLINK. Không sửa nội dung hoặc tài nguyên ở các dự án khác để dựng clip này. Sử dụng thư mục output `out/mobiwifi-5g/`.

## Hợp đồng với renderer hiện có

Đọc code renderer trước khi nối hook. Trang mới cần cung cấp:

```js
window.QUIZ_DATA = { title: 'MobiWifi 5G', audio: {} };
window.__quizTotalSeconds = 30;
window.__quizTimeline = voiceCues.map(c => ({ id: c.id, start: c.start }));
window.__quizReady = Promise.all([/* font thực sự dùng và tất cả asset */]);
window.__quizPlay = () => { /* rAF dùng timestamp của đồng hồ được tiêm */ };
window.__quizAudio = async () => { /* WAV base64 hợp lệ cho SFX hoặc silence */ };
window.__snapTo = ms => renderAt(ms / 1000);
```

`__snapTo` nhận millisecond, `renderAt` nhận giây. Renderer vẫn gọi `__quizAudio()` để tạo track ngay cả khi đầu ra không ghép SFX; hook phải trả WAV hợp lệ. `__quizTimeline` dùng ID cue VO để sau này renderer gắn đúng file thoại, không lấy mốc hình của scene thay cho mốc VO. Khi chưa có file audio, để `audio: {}` và báo trạng thái.

Master timeline GSAP được pause, cập nhật từ `renderAt(t)`. rAF chỉ cung cấp thời gian cho hàm này. Không vừa để GSAP tự chạy vừa seek từ rAF. Khi `window.__RENDER` đã được tiêm, chờ renderer gọi `__quizPlay`; khi xem web bình thường, tự chạy sau `__quizReady`.

`renderAt(t)` tính đủ trạng thái ở bất kỳ mốc nào; reset đúng visibility và nội suy path theo t; không phụ thuộc đã chạy qua scene trước. Seed cố định cho hạt. Dùng số tabular và hộp cố định cho counter. Font tiếng Việt phải được load thật, không chỉ chờ font fallback.

Path cáp/sóng dùng topology tương thích (cùng số segment cubic) để nội suy; plugin morph bổ sung chưa được cấu hình. Với sample/packshot phẳng, giữ góc xoay nhỏ; hình phải giữ tỷ lệ.

## Kiểm tra có ý nghĩa

1. Dựng style frame ở 9,5 / 20,6 / 28,5s trước để kiểm tra hero, giá và end frame. Sau đó hoàn thiện 8 mốc review.
2. Kiểm tra nhanh cả trang với console sạch; không thiếu ảnh/font; chữ có dấu không lỗi; safe area, giá và hai ưu đãi đọc được trên bản thu nhỏ.
3. Chạy preview 8s đầu để xem cáp → sóng → reveal. Xem đoạn 18,5–26,5s trong preview web để kiểm tra nhịp giá/ưu đãi/CTA. Chỉnh theo kết quả, không chỉ dựa vào ảnh tĩnh.
4. Khi xuất draft 30s theo yêu cầu triển khai, đo bằng ffprobe: 1920×1080, CFR 30fps, 900 frame hình. Nếu chưa có VO/nhạc, ghi rõ bản hình/SFX. End frame ổn định từ 26s tới hết.

Các lệnh **chỉ dùng sau khi đã tạo các file `promo/mobiwifi/`**, chạy từ gốc workspace:

```powershell
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --snap=2.2,5.8,9.5,13.7,17.2,20.6,23.4,28.5
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --limit=8 --fast
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --crf=18
```

Kết quả bàn giao của agent: code preview chạy được, các khung review, preview chuyển động, file render nếu được yêu cầu và ghi chú rõ tài nguyên sample/audio còn thiếu. Các lệnh trên chưa được chạy cho một video MobiWifi ở giai đoạn soạn brief.
