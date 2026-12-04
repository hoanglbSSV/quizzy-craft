# Kênh documentary giả lập thảm họa: brief cho repo (bản 2)

Tài liệu mô tả kênh YouTube mới để nạp vào repo và làm cơ sở tạo skill dựng video. Mỗi mục ghi rõ trạng thái:

- **[ĐÃ CHỐT]**: chủ kênh xác nhận.
- **[ĐỀ XUẤT]**: Claude đề xuất, chưa chốt, đừng coi là quyết định.
- **[CHƯA CHỐT]**: còn mở.

**Cách dùng tài liệu này**: nạp vào repo. Claude trong repo thực hiện các việc ở **mục 12** (profile kênh, ba phương án logo, skill dựng video, template thumbnail), đọc kỹ `CLAUDE.md` và các quy tắc sẵn có của repo trước khi làm. Kịch bản từng tập do Claude ở hội thoại riêng soạn và đưa vào repo dưới dạng `episode.json` cùng tài nguyên.

## 1. Tóm tắt

Kênh YouTube series phim tài liệu **hư cấu** về một sự kiện bất khả thi xảy ra với Trái Đất ("một tiền đề viễn tưởng, mọi hệ quả theo khoa học thật"), kể theo từng giờ. Lời dẫn tiếng Anh, video dài, nhịp chậm, cuốn bằng điểm lật thông tin và cao trào ngầm, không bằng cắt cảnh dồn dập. Mọi tập ghi rõ là giả tưởng. Làm theo công thức lặp lại để thành series bền vững.

## 2. Đã chốt

- **[ĐÃ CHỐT]** Thể loại: giả lập thảm họa/tận thế, có yếu tố viễn tưởng, miễn thú vị và thu hút.
- **[ĐÃ CHỐT]** Series bền vững, video dài, thị trường Mỹ, Philippines và các nước khác. Nội dung và lời dẫn tiếng Anh.
- **[ĐÃ CHỐT]** Ít thời gian dựng: ưu tiên hiệu ứng đơn giản, quy trình tự động tối đa.
- **[ĐÃ CHỐT]** Dùng AI có chừng mực. Chủ kênh tự tìm tư liệu, ảnh, nhạc, tạo clip AI ngắn và giọng đọc AI.
- **[ĐÃ CHỐT]** Kênh tham khảo (chỉ học cách kể, không sao chép): một kênh tiếng Việt về UFO có giọng đọc chậm, cuốn và cao trào ngầm. Kênh mới có nhận diện riêng.
- **[ĐÃ CHỐT]** Nhận diện hình ảnh: hướng **A "Instrument"** (màn hình giám sát khoa học), lấy **cảm giác điện ảnh của hướng B** cho phần hình trong thumbnail.
- **[ĐÃ CHỐT]** Tập 1: **"Auroras Over the Equator"** (từ trường Trái Đất sụp trong 24 giờ, cực quang xuất hiện trên vùng xích đạo).
- **[ĐÃ CHỐT]** Tên kênh: **The Impossible Hour** (chủ kênh chọn). Còn phải kiểm tra handle, tên miền, nhãn hiệu (xem mục 3).
- **[ĐÃ CHỐT]** Logo làm bằng vector (SVG), tạo bằng code. Ba phương án ở mục 5.4, chủ kênh sẽ chọn sau khi xem. AI tạo ảnh chỉ dùng cho ảnh nền và hình chủ thể thumbnail.
- **[ĐÃ CHỐT]** Phân vai: Claude viết kịch bản, danh sách cảnh, danh sách tài nguyên và tạo đồ họa bằng code. Chủ kênh tìm/tạo tài nguyên và giọng đọc. Repo dựng ra MP4.

## 3. Tên kênh [ĐÃ CHỐT, còn kiểm tra]

- **Tên: The Impossible Hour.** Tagline: *One impossible event. Every hour after.*
- Lý do chọn: dễ nhớ, đọc và viết dễ với khán giả Mỹ, Philippines; nghe như một lời hứa (tiền đề bất khả thi + cấu trúc từng giờ); không cần chứa từ khóa thảm họa vì lưu lượng của ngách này chủ yếu đến từ đề xuất; hợp wordmark và motif timecode.
- **Phải kiểm tra trước khi dùng chính thức**:
  1. Handle YouTube: ưu tiên `@TheImpossibleHour`, dự phòng `@ImpossibleHour`, `@ImpossibleHourSim`; kèm tên miền.
  2. Nhãn hiệu cho nội dung giải trí/truyền thông (đây không phải tư vấn pháp lý).
  3. Cho 5–10 người thuộc thị trường mục tiêu đọc tên và đoán kênh nói về gì.
- Lưu ý: có kênh lân cận "THAT IS IMPOSSIBLE" (nội dung về nơi bí ẩn, khán giả gần ngách), nên nhận diện hình ảnh phải đủ khác. Không dùng "What If" làm tên kênh (đã có kênh lớn cùng tên), chỉ dùng làm công thức tiêu đề video.
- Trong repo dùng `CHANNEL_NAME = "The Impossible Hour"` và `channelId = "the-impossible-hour"`.

## 4. Công thức tập

### 4.1 Quy tắc "một tiền đề bất khả thi" [ĐỀ XUẤT]

Mỗi tập có **đúng một** điều không thể xảy ra. Mọi hệ quả sau đó phải bám khoa học thật. Cách này giữ độ tin cậy, giữ nhãn giả tưởng có ý nghĩa và giảm rủi ro bịa dữ kiện.

### 4.2 Cấu trúc tập khoảng 25 phút [ĐỀ XUẤT]

| Mốc | Nội dung | Ghi chú nhịp |
|---|---|---|
| 0:00–1:00 | Cold open: cảnh bất thường nhất + một câu hỏi lớn | Không giới thiệu dài |
| 1:00–3:00 | Hiện nhãn giả tưởng + giải thích tiền đề và "lá chắn" bị mất | Đồ họa code |
| 3:00–7:00 | Giờ 0–1: kinh ngạc, đám đông, dấu hiệu lạ đầu tiên | Bình yên bề mặt |
| 7:00–11:00 | Giờ 1–6: hệ thống bắt đầu lệch | **Điểm lật 1** |
| 11:00–16:00 | Giờ 6–12: áp lực tăng, nhạc rút xuống | Xây cao trào ngầm |
| 16:00–19:00 | **Cao trào ngầm (khoảng 70%)**: nhận ra điều đẹp chính là triệu chứng | **Điểm lật 2** |
| 19:00–23:00 | Giờ 12–24: hậu quả và cách kết thúc | Nhịp hạ dần |
| 23:00–25:00 | Phần khoa học thật + câu hỏi mở dẫn sang tập sau | Kết bằng câu hỏi |

Cứ 3–4 phút có một điểm lật nhỏ (một số liệu hoặc một hệ quả bất ngờ). Giọng kể chậm, trầm, nhiều khoảng lặng.

## 5. Nhận diện hình ảnh [ĐÃ CHỐT hướng, ĐỀ XUẤT thông số]

Mục tiêu: nhận ra trong một giây ở cỡ nhỏ, dùng chung cho mọi thảm họa, tạo ra được bằng code để ít mùi AI.

### 5.1 Màu (token)

| Vai trò | Hex | Dùng cho |
|---|---|---|
| `bg` | #0A0D12 | nền chính |
| `panel` | #151A22 | khung, thẻ dữ liệu |
| `text` | #E8ECEF | chữ chính |
| `accent` | #35E0C2 | dấu nhận diện, dữ liệu, đường lưới |
| `warn` | #FFB020 | cảnh báo, điểm lật |

**Màu cảnh** thay đổi theo tập và chỉ xuất hiện trong hình chủ thể: cực quang xanh lục, mưa xanh lam, lửa cam, v.v. Nền và dấu nhận diện giữ nguyên.

### 5.2 Chữ

- Tiêu đề: Barlow Condensed Bold.
- Dữ liệu và timecode: JetBrains Mono.
- Phụ đề và chữ nhỏ: Inter.
- Cả ba đều theo giấy phép OFL, cần kiểm tra lại khi tải. **Lưu font vào `fonts/` của repo** vì khi render không tải font từ mạng.

### 5.3 Ngôn ngữ chuyển động và đồ họa

- Chuyển động chậm trên ảnh (pan/zoom nhẹ), chuyển cảnh bằng crossfade chậm hoặc qua đen. Không dùng cắt nhanh, không whip.
- Lưới mảnh, khung góc, thẻ dữ liệu, bộ đếm timecode dạng `T+HH:MM:SS` trong video (HUD).
- Nhiễu hạt phim và vignette rất nhẹ cho cảm giác điện ảnh.
- Mọi đồ họa dữ liệu là **minh họa giả định**, có nhãn "illustrative" khi cần.

### 5.4 Logo, wordmark, banner [ĐỀ XUẤT, ba phương án chờ chủ kênh chọn]

**Nguyên tắc chung**

- **Logo là vector (SVG) viết bằng code, không phải ảnh AI vẽ**: cần hình học chính xác, phóng to thu nhỏ không vỡ, đúng màu token, và sinh được mọi biến thể đồng bộ (avatar, watermark video, end card, thumbnail, bản đơn sắc).
- Màu dùng token ở mục 5.1: `text` #E8ECEF, `accent` #35E0C2, nền `bg` #0A0D12. Mark phải đọc được trên nền `bg` và trên nền trắng.
- Cỡ tối thiểu: mark 24 px, lockup ngang 120 px chiều rộng. Vùng đệm quanh logo tối thiểu bằng 0,5 lần chiều rộng mark.
- Mỗi phương án có **bản đầy đủ** (từ 96 px trở lên) và **bản rút gọn** (dưới 96 px, ví dụ avatar 98×98 và watermark): bỏ chi tiết nhỏ, tăng độ dày nét.

**Wordmark dùng chung cho cả ba phương án**

- Chữ `THE` nhỏ (cao bằng khoảng 0,28 lần chữ chính), giãn chữ rộng (khoảng 0,4 em). `IMPOSSIBLE` và `HOUR` bằng Barlow Condensed Bold, chữ hoa, `IMPOSSIBLE` màu `text`, `HOUR` màu `accent`.
- Lockup ngang: mark bên trái, ba dòng chữ `THE` / `IMPOSSIBLE` / `HOUR` căn lề trái bên phải (hoặc `THE IMPOSSIBLE` một dòng và `HOUR` dòng dưới, chọn kiểu nào đọc rõ hơn ở 120 px). Lockup xếp chồng: mark phía trên, chữ phía dưới, căn giữa.
- Khi xuất SVG cuối, **chuyển chữ thành đường nét** để không phụ thuộc font. Font Barlow Condensed lấy từ `fonts/`.

**Phương án 1: "13th Tick" (vạch giờ thừa)**, khung 512×512, tâm (256,256)

- Ý tưởng: mặt đồng hồ có thêm một vạch giờ không nên tồn tại, nằm giữa 12 và 1. Là "giờ bất khả thi" ngay trong tên kênh.
- Vòng: tròn bán kính 208, nét 10, màu `text`, không tô.
- 12 vạch giờ cách nhau 30°, bắt đầu từ 12 giờ (0°), nét 8, màu `text`, chạy từ bán kính 196 vào bán kính 168. Vạch 12 giờ dài hơn (196 vào 152).
- **Vạch thừa** tại 15°: nét 10, màu `accent`, chạy từ bán kính 216 (nhô ra ngoài vòng) vào bán kính 150, đầu cắt vuông.
- Kim: một kim mảnh nét 8, màu `accent`, từ tâm ra bán kính 130, hướng 15° (chỉ đúng vạch thừa). Chấm tâm bán kính 10, màu `text`.
- Bản rút gọn: bỏ 8 vạch phụ, chỉ giữ 4 vạch ở 12/3/6/9 giờ, vạch thừa và kim, tăng nét lên khoảng 1,5 lần.
- Mạnh: khớp trực tiếp với tên kênh và motif timecode, dễ giải thích. Rủi ro: biểu tượng đồng hồ khá phổ biến, cần vạch thừa nổi bật để khác biệt.

**Phương án 2: "Broken Horizon" (đường chân trời đứt gãy)**, khung 512×512

- Ý tưởng: Trái Đất bị gián đoạn bởi một đứt gãy, nửa trên lệch khỏi nửa dưới. Gợi cả địa chất lẫn "thế giới bị ngắt".
- Vẽ vòng tròn bán kính 208 (tâm (256,256)), nét 12, màu `text`, không tô, tách thành hai cung bằng đường ngang y=232: **cung trên** (phần có y<232) dịch sang phải 32 px so với **cung dưới**. Hai đầu cung không khớp nhau, tạo bước nhảy.
- Đường đứt gãy: đoạn thẳng ngang y=232 từ x=48 đến x=464, nét 6, màu `accent`. (Tùy chọn, bản đầy đủ) thêm 2 vạch ngắn nét mảnh mỗi bên để gợi rung chấn.
- Bản rút gọn: bỏ vạch tùy chọn, tăng nét vòng và đường đứt gãy.
- Mạnh: hình dạng nhận ra nhanh nhất ở cỡ nhỏ, linh hoạt cho mọi loại thảm họa. Rủi ro: dễ giống logo tổ chức môi trường hoặc địa chất, cần giữ chi tiết đứt gãy sắc để khác.

**Phương án 3: "Quiet Signal" (tín hiệu lặng và một đỉnh nhọn)**, khung 512×512

- Ý tưởng: một đường tín hiệu phẳng kéo dài, rồi một đỉnh nhọn xuất hiện ở khoảng 70% chiều dài, đúng với "cao trào ngầm" trong công thức tập.
- Vòng: tròn bán kính 208, nét 10, màu `text`, không tô.
- Đường tín hiệu: nét 10, màu `accent`, đầu bo tròn, nối góc nhọn. Các điểm: (96,256), (300,256), (312,172), (324,340), (336,256), (416,256).
- Bản rút gọn: giữ vòng và đường tín hiệu, tăng nét lên khoảng 1,5 lần, rút bớt phần phẳng hai đầu cho đỉnh nhọn lớn hơn.
- Mạnh: độc đáo nhất, kể được cấu trúc kênh (lặng rồi bùng). Rủi ro: có thể bị đọc là biểu tượng nhịp tim/y tế, nên không thêm hình tim, không dùng màu đỏ.

**Quy tắc đánh giá khi so sánh (để Claude trong repo làm bảng so sánh, không tự chọn)**

| Tiêu chí | Cách kiểm tra |
|---|---|
| Đọc được ở cỡ nhỏ | Xem ở 512, 128, 48 px trên nền `bg` và nền trắng |
| Khác biệt | So với các biểu tượng đồng hồ, địa cầu, nhịp tim thông thường |
| Hợp câu chuyện kênh | Liên hệ với tên kênh và cấu trúc tập |
| Dùng được đơn sắc | Bản trắng và bản đen không mất ý nghĩa |

**Banner**: lưới mảnh, tagline *One impossible event. Every hour after.*, timecode, theo cùng palette. Ảnh nền điện ảnh (nếu cần) do chủ kênh tạo bằng AI, không tạo bằng code.

## 6. Thumbnail [ĐỀ XUẤT]

- Kích thước 1280×720. Kiểm tra ở cỡ rất nhỏ (như trên điện thoại) trước khi dùng.
- **Một chủ thể khổng lồ** chiếm khoảng 60% khung, kèm **một bóng người nhỏ** để thấy quy mô.
- Hình chủ thể theo cảm giác điện ảnh (hướng B): bóng tối nghiêng xanh chàm, vùng sáng ấm, hạt phim nhẹ, tương phản cao.
- Chữ tối đa 3–4 từ, một dòng, chữ đậm, chỉ một từ nhấn màu. Chữ bổ sung cho tiêu đề, không lặp lại.
- **Timecode cố định** ở góc trên trái, ví dụ `DAY 0 · 21:41`. **Thẻ `SIMULATION`** nhỏ nhưng luôn có ở góc dưới trái. Chừa trống góc dưới phải vì YouTube chèn nhãn thời lượng ở đó.
- Mỗi tập làm **3 phương án**, thử với nhau (dùng tính năng thử thumbnail trong YouTube Studio nếu kênh có).
- Cấm: giả bản tin, chữ "BREAKING", logo đài thật, hình gây hiểu nhầm là sự kiện đang xảy ra.

Phương án thumbnail tập 1:
1. Đường chân trời Manila dưới rèm cực quang xanh lục, chữ `THE SKY IS WRONG`.
2. La bàn quay tít trên nền cực quang, chữ `COMPASSES FAIL`.
3. Bóng người nhỏ ngước nhìn trời, cả thành phố mất điện phía sau, chữ `THEN THE POWER DIED`.

Công thức tiêu đề: *[Sự kiện bất khả thi, dạng câu hỏi "What if..."] | Hour-by-Hour Simulation*. Ví dụ: *What If the Northern Lights Appeared Over Manila Tonight? | Hour-by-Hour Simulation*. Tập nhắm khán giả Mỹ có thể thay Manila bằng thành phố cận nhiệt đới của Mỹ.

## 7. Âm thanh [ĐỀ XUẤT]

- Giọng đọc AI cố định cho cả kênh: trầm, chậm, ấm. Chọn một giọng rồi giữ nguyên.
- Lớp ambient chạy liền cả tập (gió, điện tĩnh, tiếng ồn xa), nhạc chỉ nổi lên ở điểm lật.
- Dấu âm thanh: một nốt trầm kéo dài ở đầu tập. Không có intro dài.

## 8. Nhãn giả tưởng và tuân thủ [BẮT BUỘC]

- Hiện nhãn trong khung hình ở đầu tập (khoảng 5 giây đầu): "Fictional simulation. Not a real event." Kèm thẻ `SIMULATION` nhỏ và cố định trong suốt video, và nhãn ở end card.
- Dòng đầu mô tả video nêu rõ đây là mô phỏng hư cấu. Ghi nguồn khoa học trong mô tả và end card.
- Khi tải lên YouTube Studio, **khai báo nội dung AI/altered content** nếu có cảnh chân thực do AI tạo ra hoặc chỉnh sửa đáng kể (YouTube cũng có thể tự gắn nhãn). Tra lại chính sách mới nhất mỗi khi đổi kiểu nội dung.
- Không giả bản tin thật, không dùng logo đài hay tên người dẫn chương trình thật, không dùng số người chết thật để dọa.
- Clip mô phỏng thường bị lan truyền như đoạn quay thật. Vì vậy nhãn giả tưởng phải nằm **trong khung hình**, không chỉ trong mô tả.
- Không bịa số liệu: dữ kiện nào chưa chắc đánh dấu **cần kiểm tra** trong manifest và ghi nguồn.
- Quy định kiếm tiền, nội dung sản xuất hàng loạt và nội dung AI hay thay đổi: tra bản mới nhất khi bật kiếm tiền.

## 9. Tập 1: Auroras Over the Equator

- **Tiền đề bất khả thi duy nhất**: từ trường Trái Đất sụp trong 24 giờ, cực quang xuất hiện trên vùng xích đạo.
- **Hook mở đầu**: "At 9:41 p.m., the northern lights appear over Manila."
- **Cao trào ngầm**: cảnh đẹp ở bề mặt, nguy hiểm ở thứ không nhìn thấy (la bàn quay tít, vệ tinh, lưới điện). Người xem nhận ra vẻ đẹp chính là triệu chứng.
- **Dữ kiện cần kiểm chứng trước khi viết lời dẫn** (nguồn gợi ý: NOAA, NASA, USGS): vai trò của từ trường với khí quyển và bức xạ; mối liên hệ giữa cực quang vĩ độ thấp và bão địa từ; ảnh hưởng tới GPS, liên lạc vô tuyến, vệ tinh, lưới điện (dòng cảm ứng địa từ); hành vi la bàn; sự suy yếu thực tế của từ trường và vùng Dị thường Nam Đại Tây Dương; các sự kiện lịch sử (Carrington 1859, mất điện Quebec 1989, bão địa từ tháng 5/2024).
- **Nguồn tài nguyên**:
  - *Chủ kênh tìm*: tư liệu cực quang và ảnh từ ISS (NASA, NOAA), cảnh đô thị ban đêm, trạm biến áp, la bàn cận cảnh.
  - *Chủ kênh tạo AI* (chỉ vài cảnh then chốt, khoảng 10–15%): đám đông ngước nhìn cực quang trên đường chân trời nhiệt đới, đường phố có phản chiếu cực quang.
  - *Claude tạo bằng code*: HUD timecode, sơ đồ từ quyển và vành cực quang lan xuống xích đạo trên bản đồ, đồng hồ đo bão địa từ (minh họa), đồ thị phụ tải điện, số vệ tinh mất liên lạc.
- Kịch bản chi tiết, danh sách cảnh và tài nguyên sẽ viết theo schema `episode-brief-template.md` sau khi dựng xong nhận diện.

## 10. Quan hệ với repo [ĐỀ XUẤT]

Dùng `make-documentary-video` làm nền và tạo **một skill mới** (tên gợi ý `make-impossible-hour`) chỉ bổ sung phần khác biệt, không sửa skill cũ và không sửa `render.mjs`/`virtual-clock.js` nếu không thật cần.

Cần làm hoặc kiểm tra:

- Tạo profile kênh mới theo `styleVersion` riêng (ví dụ `documentary/profiles/<channelId>/v1.json`) từ các token ở mục 5. Tên khóa cụ thể theo schema thật của `starter-v1`, đừng sửa `starter-v1`.
- Lớp ambient chạy liền và nhạc nổi lên đúng điểm lật (kiểm tra ducking và SFX hiện có có đủ không).
- Bộ thẻ đồ họa bằng code: HUD timecode, thẻ số liệu, bản đồ vành cực quang, đồng hồ đo, đồ thị phụ tải. Thành phần dùng lại được thì đưa vào thư viện `documentary/`.
- Chuyển động chậm trên ảnh, tinh chỉnh cho tập dài khoảng 25 phút.
- **Clip AI ngắn**: skill documentary hiện dựng từ ảnh, quy ước không dùng thẻ video khi render. Cần xem cách xử lý clip của `make-story-clip-video` có tái dùng được không.
- Nhãn giả tưởng hiển thị tự động ở đầu tập, thẻ `SIMULATION` cố định và end card.
- **Template thumbnail**: trang HTML riêng xuất PNG 1280×720 (kiểm tra có dùng được chức năng chụp của `render.mjs` hay cần script Puppeteer riêng), nhận tham số theo tập: tiêu đề chữ, màu cảnh, ảnh chủ thể, timecode.
- Font lưu cục bộ trong `fonts/`.
- Các quy tắc sẵn có của repo vẫn áp dụng: chỉ chụp thử, không tự render đầy đủ; không bịa thông tin; không hứa chuyện bản quyền, nhắc ghi nguồn.

## 11. Việc cần làm tiếp

1. Chủ kênh kiểm tra handle, tên miền, nhãn hiệu cho **The Impossible Hour**.
2. Claude trong repo dựng ba phương án logo (mục 5.4) và bảng so sánh. Chủ kênh chọn một.
3. Claude ở hội thoại viết kịch bản, danh sách cảnh, danh sách tài nguyên tập 1.
4. Chủ kênh chuẩn bị tài nguyên và giọng đọc.
5. Claude trong repo tạo profile kênh, skill, template thumbnail (mục 12).
6. Chạy `check`, `compile`, chụp thử, rồi render.

## 12. Yêu cầu bàn giao cho Claude trong repo

Đọc trước khi làm: `CLAUDE.md`, `.claude/skills/make-documentary-video/SKILL.md` và `reference.md`, `scripts/documentary/episode-brief-template.md`, `documentary/profiles/documentary-channel/starter-v1.json`, skill `new-video-format`, và tài liệu này.

**Việc cần làm, theo thứ tự**

1. **Profile kênh**: tạo `documentary/profiles/the-impossible-hour/v1.json` từ token ở mục 5.1 đến 5.3. Khóa cụ thể theo schema thật của `starter-v1`. Không sửa `starter-v1`.
2. **Ba phương án logo** theo mục 5.4. Với mỗi phương án tạo trong `brand/options/<số>-<tên>/`: `mark.svg`, `mark-small.svg`, `lockup-horizontal.svg`, `lockup-stacked.svg`, `mono-white.svg`, `mono-black.svg` (chữ chuyển thành đường nét). Tạo `brand/options/compare.html` và `compare.png` đặt cạnh nhau ba phương án ở các cỡ 512, 128, 48 px trên nền `bg` và nền trắng. **Dừng lại để chủ kênh chọn, không tự chọn**. Sau khi chủ kênh chọn thì chép bản được chọn thành `brand/logo-mark.svg`, `brand/logo-lockup-horizontal.svg`, `brand/logo-lockup-stacked.svg`.
3. **Skill mới** `.claude/skills/make-impossible-hour/SKILL.md` (kèm `reference.md` nếu cần), dùng `make-documentary-video` làm nền và chỉ bổ sung phần khác biệt ở mục 10. Skill mới chỉ **lắp dựng** như skill documentary: không nghiên cứu, không viết lại lời dẫn, không tạo ảnh/clip/TTS/nhạc nguồn mới. Thêm đúng một dòng vào bảng trong `CLAUDE.md`, không chép nội dung dạng vào `CLAUDE.md`.
4. **Template thumbnail**: trang HTML 1280×720 theo mục 6, xuất PNG theo tham số từng tập (chữ, màu cảnh, ảnh chủ thể, timecode). Kiểm tra dùng chức năng chụp của `tools/render.mjs` hay cần script Puppeteer riêng.
5. **Fixture nhỏ** (khoảng 30 giây, ảnh SVG và thoại tổng hợp) để chạy `check`, `compile`, chụp thử và `--audio-only` cho định dạng mới.

**Ràng buộc**

- Không sửa skill, video mẫu hoặc profile cũ. Không sửa `tools/render.mjs` và `tools/virtual-clock.js` trừ khi thật cần, và nếu sửa thì smoke-test dự án cũ.
- Không render đầy đủ, chỉ chụp thử và nháp ngắn. Dọn `snap_*.png` sau khi kiểm tra.
- Không bịa thông tin. Chỗ nào mâu thuẫn với schema hoặc quy ước thật của repo, nói rõ chỗ lệch và hỏi lại, không tự suy diễn.
- Mọi thông số nhận diện ở tài liệu này (trừ phần **[ĐÃ CHỐT]**) là đề xuất. Khi báo cáo, ghi rõ nhận diện còn chờ chủ kênh duyệt, không gọi là đã chốt.
- Nhãn giả tưởng ở mục 8 phải hiển thị tự động trong dựng.

**Hoàn thành khi**: profile `v1.json` chạy được với fixture; ba phương án logo cùng bảng so sánh có sẵn để chọn; skill mới và dòng trong `CLAUDE.md` đã tạo; template thumbnail xuất được PNG 1280×720; báo cáo cuối theo mẫu của skill documentary (file đã tạo, đã kiểm tra gì, còn thiếu gì, lệnh dùng lại).
