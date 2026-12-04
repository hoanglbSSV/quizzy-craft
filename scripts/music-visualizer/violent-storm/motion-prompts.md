# VIOLENT STORM — chuyển động nền nhẹ cho Flow

> **Cập nhật concept:** dùng [prompt rooftop hiện hành](hero-rooftop-prompts.md) cho nữ thành viên, tóc/mép áo, LED và mây. Prompt biển/vách đá trong tài liệu này là phương án cũ. Phần xử lý lỗi audio và các nguyên tắc kiểm tra loop vẫn là tài liệu tham khảo.

Ngày: 13/11/2026. Đề xuất sáng tạo: thử một clip cinemagraph từ hero đã chọn, không cần tạo video AI cho toàn bộ bài. Người dùng đã thử và Flow báo `Audio generation failed`; chưa có clip đạt kiểm tra hoặc seamless loop thực tế.

## 0. Cách thử lại sau lỗi Audio generation failed

Screenshot ghi lỗi tạo âm thanh, không ghi vi phạm nội dung hoặc lỗi chuyển động. Chưa có căn cứ kết luận độ dài prompt, câu “No dialogue or music” hoặc ảnh đầu vào gây ra lỗi.

Google hướng dẫn bật **Return silent videos** trong project settings để Flow có thể trả video không tiếng khi gặp lỗi audio; video được trả thành công vẫn tính credit như thường. Với clip nền cho bài này, audio không cần thiết. Vào project → Settings ở góc trên phải → bật Return silent videos. Không nhầm với Sound on hover, vốn chỉ điều khiển nghe khi rê chuột. [FAQ lỗi audio](https://support.google.com/flow/answer/16353333?hl=en), [cài đặt project](https://support.google.com/flow/answer/16935308?hl=en-PH).

Dùng hero làm start frame, giữ model và các thiết lập hình hiện tại ở lượt thử đầu để tránh đổi nhiều yếu tố. Dùng prompt rút gọn sau, chỉ mô tả chuyển động hình; việc trả clip im lặng do setting phía trên xử lý. Tạm bỏ yêu cầu loop, thêm lại sau khi đã có một clip ổn định.

```text
Use the supplied image as the starting frame. One continuous shot with a locked tripod camera.

Animate small, slow ripples across the existing ocean. Let the clouds drift almost imperceptibly from left to right. A light breeze gently moves only the loose lower hem of the coat toward screen right.

Keep the person's pose and position fixed. Keep the cliff, horizon and framing unchanged. Preserve the original colors, steady lighting and quiet dark area on the left. Keep the bright cloud opening stable.

All movement is subtle and natural. The result should look almost like a still photograph, with no cuts or dramatic changes.
```

Nếu vẫn lặp đúng lỗi audio dù đã bật setting, thử một lần với model còn lại đang có trên tài khoản. Nếu tiếp tục lỗi, lưu thông tin lượt tạo và gửi feedback trong Flow; không coi viết lại prompt nhiều lần là cách khắc phục chắc chắn lỗi hệ thống. Chưa xác nhận setting này giải quyết được lượt tạo cụ thể của người dùng.

## 1. Đánh giá ảnh gốc

Ảnh đã được lưu nguyên bản tại `images/music/violent-storm/hero.png`, PNG 2752×1536. Đủ pixel cho khung 1920×1080 và zoom nhẹ trong brief; đây không phải ảnh 4K. Tỷ lệ hơi rộng hơn 16:9; dùng cover crop rất nhẹ, không kéo giãn. Giữ bản gốc để fallback.

Vùng trái ít chi tiết sáng, thích hợp đặt lời. Nhân vật phía phải, mép áo đã mở về phía phải khung; chọn hướng gió trái sang phải để chuyển động tiếp nối tư thế này. Biển chiếm phần lớn nửa dưới nên một lượng chuyển động nhỏ có thể tạo cảm giác sống rõ hơn so với chỉ pan ảnh.

Ưu tiên: nước chuyển động thấp, mây rất thấp, tà áo thấp nhất. Đầu, thân, tay, chân, mép đá và vị trí camera phải ổn định. Không thêm sét/chớp hoặc thay đổi độ sáng vào video nền; Canvas sẽ điều khiển glow theo nhạc.

## 2. Chọn model và cách thử

Tôi nghiêng về **Omni 1.2 Flash cho lượt thử đầu** nếu giao diện của người dùng có model đó: Google công bố tăng khả năng bám reference, chỉnh sửa nhiều lượt và clip tới 15 giây. Đây là lý do chọn thử cho mục tiêu giữ hình; chưa có A/B trên ảnh này để kết luận tốt hơn Veo. [Công bố Omni 1.2 Flash](https://blog.google/innovation-and-ai/technology/developers-tools/introducing-gemini-omni-1-2-flash/).

**Veo 3.1 Lite** là lựa chọn thử thay thế: tài liệu Google xác nhận image-to-video, 16:9, 720p/1080p và thời lượng 4/6/8 giây qua API. Các tùy chọn hiện trên tài khoản Flow có thể khác API. So sánh credit thực tế trước khi chọn; không suy ra model nào rẻ hơn trong Flow từ giá API. [Công bố Veo 3.1 Lite](https://blog.google/innovation-and-ai/technology/ai/veo-3-1-lite/).

Thiết lập đề xuất:

- Dùng ảnh gốc làm **start frame** trong chế độ image-to-video/frames-to-video nếu giao diện cung cấp, không chỉ gửi ảnh làm tham khảo phong cách.
- Omni: thử 10–12 giây nếu có tùy chọn; Veo Lite: thử 8 giây. Đây là lựa chọn cho dự án, không phải cam kết về menu Flow.
- Chọn 16:9. Thử 720p nếu cần tiết kiệm, nhưng bản được chọn cần kiểm tra/xuất 1080p; xem kỹ chi tiết khi upscale.
- Camera locked/static; motion low nếu có thanh điều khiển. Prompt vẫn cần nói rõ chuyển động dù có preset.
- Tắt audio nếu có tùy chọn. Nếu model sinh tiếng sóng/gió, bỏ toàn bộ audio clip khi dựng; chỉ dùng MP3 của bài.
- Một kết quả đầu để đánh giá; nếu lỗi thì sửa đúng yếu tố lỗi bằng prompt follow-up, chưa cần tạo hàng loạt.

Prompt tập trung vào chuyển động, vì ảnh đã cung cấp cảnh và style. Đây cũng là hướng dẫn image-to-video của Google. [Hướng dẫn prompt chính thức](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/video/best-practice).

## 3. Prompt chính — dùng cho cả Omni và Veo

```text
Animate the supplied image as a restrained living photograph. Use it as the starting frame and preserve its composition, subject placement, rock geometry, horizon, colors and painterly detail throughout one continuous shot.

The camera is locked on a tripod. The existing ocean surface has small, slow, natural wave motion; narrow foam lines gently form and dissolve without large surges. The cloud layers drift almost imperceptibly from left to right, keeping the bright opening in the same region and at stable brightness. A light breeze from left to right causes only the loose lower hem of the subject's coat to flutter softly toward screen right and settle, with small irregular movement rather than a repeated flapping gesture.

The subject's head, torso, arms, hands, legs and feet remain still and unchanged. The cliff remains rigid. Keep the left half dark, quiet and low contrast for lyrics added later. The overall impression is a still image that quietly breathes, not an action scene. Motion stays gentle and consistent from beginning to end, suitable for a long ambient background. Keep the ending composition and exposure close to the beginning for loop editing.

No camera movement, zoom, reframing, cuts, walking, turning, new objects, dramatic waves, lightning, exposure pulsing, heavy rain, foreground particles, text or logos. No dialogue or music.
```

Chỉ yêu cầu ending gần beginning để dễ dựng nối; không bảo đảm loop liền. Không mô tả lại toàn bộ art prompt hoặc thêm cụm “epic action”, “violent camera”, “dramatic storm escalation” vì sẽ khuyến khích chuyển động quá lớn.

## 4. Bản rút gọn nếu chuyển động quá mạnh

```text
Use the supplied image as a fixed starting composition. Create a near-still cinemagraph with a locked camera and stable exposure. Animate only small ripples in the existing sea, extremely slow cloud drift, and a barely visible flutter at the lower coat hem toward screen right. Keep the person, cliff, horizon and bright cloud opening fixed. Preserve the quiet dark area on the left for later lyrics. Maintain the same framing throughout, with no progression or new action. No camera motion, body motion, large waves, lightning, rain overlay, text, dialogue or music. The result should look almost still at first glance.
```

## 5. Prompt sửa một lỗi cụ thể

Nếu người di chuyển hoặc đổi hình; dùng chỉnh sửa nhiều lượt nếu model/giao diện hỗ trợ, nếu không tạo lại từ ảnh gốc:

```text
Keep the current ocean and cloud motion. Lock the subject's head, torso, arms, hands, legs and feet exactly to their initial positions and shapes. Reduce coat motion to a tiny flutter of the lowest loose fabric only. Keep the camera and cliff perfectly stationary. Preserve the initial colors and exposure.
```

Nếu có zoom hoặc camera drift:

```text
Remove all camera motion. Keep every fixed landmark, the horizon and the subject at exactly the same screen coordinates and scale throughout. Preserve only the subtle existing water, cloud and lower coat-hem motion. Maintain stable lighting and framing.
```

Nếu xuất hiện ánh sáng chớp hoặc mây đổi quá nhiều:

```text
Keep the original cloud silhouettes and bright opening almost unchanged. Reduce cloud movement to barely perceptible slow drift. Hold exposure, color temperature and the brightness of the opening steady throughout. Preserve the subtle ocean and coat-hem motion. No lightning or flashes.
```

## 6. Vòng lặp và bàn giao cho Claude Code

Lưu clip tải về tại `source/video music/motion/violent-storm-ambient-v1.mp4`. Giữ file gốc, FPS và độ phân giải thật; không đặt tên 1080p60 nếu chưa kiểm tra.

Nếu giao diện/model có first + last frame, có thể thử cùng hero cho cả hai và thêm: `Return gently to the starting arrangement by the final frame, without a sudden reset or freeze.` Đây chỉ là cách thử có điều kiện; cùng ảnh đầu/cuối không bảo đảm vận tốc ở điểm nối khớp nhau. Nếu clip bị đông hình ở cuối, ưu tiên một đoạn start-frame ổn định rồi dựng nối.

Chỉ dùng clip khi:

1. Camera, đường chân trời, người và đá không drift/morph; phần áo chuyển động vẫn gắn đúng thân.
2. Sóng/mây không che mất vùng lời hoặc tạo chi tiết lạ; không có tự động đổi ngày/đêm, chớp sáng hoặc scene cut.
3. Phát thử ít nhất ba vòng và xem cả đoạn chuyển. Nếu chưa liền, chọn đoạn con ổn định rồi thử overlap/crossfade 0,6–1 giây. Chỉ chấp nhận nếu không thấy bóng đôi ở người, đá hoặc đường chân trời; không khẳng định mọi clip đều chữa được bằng crossfade.
4. Không dùng ping-pong/reverse toàn clip làm mặc định: sóng và bọt chạy ngược dễ lộ. Nếu không tìm được điểm nối sạch, tạo lại với chuyển động thấp hơn hoặc trở về ảnh tĩnh.
5. Bỏ audio của clip; nhạc MP3 là nguồn âm thanh duy nhất.

Bản dựng đề xuất: clip nền lặp + mưa Canvas + glow phản hồi nhạc + lyrics. Giữ tốc độ clip 1× ban đầu; không thay đổi tốc độ playback theo bass. Gió của hạt mưa ngả xuống phải cho nhất quán với áo/mây. Không thêm lớp sương dày nếu clip đã có hơi nước.

Với render từng khung, Claude cần seek video tới thời gian nguồn tính từ `t`, chờ frame giải mã phù hợp, rồi mới vẽ/capture; không để video nền tự chạy bằng wall clock. Trong vùng crossfade cần hai frame nguồn đúng thời gian. Không coi `seeked` đơn thuần hoặc `requestAnimationFrame` là bằng chứng mọi frame video đã sẵn sàng; dùng tín hiệu frame/metadata thích hợp và kiểm tra đầu ra.

Kiểm tra FPS thật bằng ffprobe. Timeline đầu ra 60fps không biến clip 24/30fps thành chuyển động 60fps tự nhiên; giữ frame lặp theo cadence nguồn là lựa chọn ban đầu. Nếu cần nội suy, thử riêng trên sóng, bọt và tà áo rồi kiểm tra artifacts trước khi dùng toàn bài.

Tạo loop một lần và tái dùng cho cả 195 giây; không cần tạo từng đoạn video AI phủ toàn bài. Audio-reactive particles và lời cung cấp biến thiên theo cấu trúc nhạc. Giữ ảnh tĩnh làm fallback chính thức nếu clip không đạt.
