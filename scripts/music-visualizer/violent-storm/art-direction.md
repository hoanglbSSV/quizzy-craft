# VIOLENT STORM — Art direction và prompt Flow

> **Định hướng hiện hành:** nhân vật nữ của AI band trên sân thượng, thành phố hiện đại với đèn LED, bão và chuyển động nhẹ. Dùng [hero-rooftop-prompts.md](hero-rooftop-prompts.md) cho prompt ảnh và video. Nội dung vách đá bên dưới được giữ làm hồ sơ phương án cũ, không dùng để tạo hero mới.

Concept được chọn: **The Storm Before Me**. Thiết kế dựa trên lời người dùng cung cấp và phép đo năng lượng sơ bộ, chưa dựa trên nghe đánh giá âm điệu. Người dùng đã tạo ảnh bằng Flow; hero được lưu nguyên bản tại `images/music/violent-storm/hero.png`, PNG 2752×1536. Prompt dưới đây được giữ làm hồ sơ thiết kế. Phương án chuyển động tùy chọn ở [motion-prompts.md](motion-prompts.md).

## 1. Ý tưởng chủ đạo

Một người trưởng thành nhìn từ phía sau, đứng trên vách đá ướt phía phải khung hình, hướng về biển và một mặt bão khổng lồ. Người nhỏ trong cảnh, tư thế vững nhưng căng thẳng. Bão là thứ vừa hấp dẫn vừa đe dọa; tránh tư thế ăn mừng hoặc tuyệt vọng hoàn toàn.

Biển, vách đá và người là lựa chọn diễn giải hình ảnh, không phải chi tiết được lời xác nhận. Cách này giữ nghĩa mở cho “break free” và “have mercy”, đồng thời tạo điều kiện làm mưa, sương và ánh sáng với một ảnh nền duy nhất.

Hướng khác đã cân nhắc: chân dung cận với bão phản chiếu trong mắt. Không chọn cho bản đầu vì khó chừa vùng lời rộng và phản ứng hạt dễ che khuôn mặt.

## 2. Bố cục và màu

Quy chiếu theo khung 1920×1080; ảnh 4K dùng tọa độ nhân đôi.

| Thành phần | Thiết kế |
|---|---|
| Chủ thể | Một người trưởng thành không xác định giới, áo khoác dài tối màu; nhìn từ sau, không cần chi tiết mặt. Không vũ khí hoặc giáp. |
| Vị trí người | Quanh x=1470, chân y=910; cao khoảng 260–310 px. Không đứng sát mép nguy hiểm theo tư thế hành động. |
| Đường chân trời | Khoảng y=630, ưu tiên đường nét mềm và tương phản thấp phía trái. |
| Vùng lời | x=140, y=340, rộng 1040, cao 370; nền mây/biển đơn giản, không có chớp hoặc đá sáng cắt qua. |
| Focal point phụ | Ánh sáng xanh bạc xa ở khoảng x=1360, y=400; không đặt sát chữ. |
| Chất liệu | Cinematic painted realism, chi tiết môi trường có chọn lọc, không giống ảnh game hoặc poster hành động. |
| Chuyển động nền | Một pan/zoom rất nhẹ toàn ảnh; không giả định có layer tách riêng. |

Palette: nền `#0B111B`, biển `#172A3A`, mây `#40586B`, sáng bão `#9BC9D8`, chữ `#EAF2F5`. Một chút phản sáng xám ấm `#9C9589` trên đá để tách chất liệu; không dùng cam/lửa làm màu chủ đạo.

## 3. Prompt chính — copy vào Flow

```text
Create a single cinematic landscape still image for an atmospheric music lyric video titled Violent Storm. The title is context only: do not draw any text.

A solitary adult figure, seen from behind in a dark weathered long coat, stands firmly on a broad wet coastal cliff ledge in the right quarter of the composition. Their posture conveys both fascination and tension as they face an immense storm approaching across the ocean. Arms remain low and natural, shoulders slightly tense. The figure feels small against the scale of nature. No visible facial details, no weapons, no armor.

Use a wide 16:9 composition. Place the figure around 77 percent of the image width, with their feet around 84 percent of image height and the figure occupying roughly 26 percent of image height. Keep the ocean horizon around 58 percent of image height. A massive layered storm front fills the distant sky, with a restrained pale cyan opening inside the clouds to the right of center. The sea is rough but distant, with plausible wave scale and no giant breaking wave near the figure.

Reserve a broad quiet area across the left and middle-left, between 7 and 61 percent of image width and 31 and 66 percent of image height, for lyrics to be added later. This area should contain soft dark cloud and sea shapes, low local contrast, subdued detail, and no bright lightning, foreground objects or hard lines.

Art direction: cinematic painted realism, a carefully composed atmospheric environment illustration with believable rock and ocean textures, subtle painterly surfaces, volumetric depth, and restrained highlights. Dark blue-black #0B111B, deep steel-blue #172A3A, slate clouds #40586B, and a limited pale cyan #9BC9D8 storm glow. The figure has a delicate cool rim light. The wet cliff has tiny muted warm-gray reflections, never orange firelight.

The emotional tone is sublime, ominous and strangely exhilarating: the moment of confronting something irresistible, not a victory pose. Preserve rich shadow detail. The brightest region stays on the right half, away from the future lyrics.

Deliver a clean still image in 16:9, preferably 3840 by 2160 pixels. Keep a little extra compositional room around the figure and cliff so a subtle camera zoom will remain safe. No lettering, captions, logos, watermark, border, split panels, fantasy creatures, ships or extra people. No dense rain streaks, foreground particles, lens flare or motion blur baked into the image; those will be added separately in video. No large white lightning bolt or full-sky white flash.
```

Nếu Flow chỉ cho chọn preset kích thước, chọn ngang 16:9 chất lượng cao nhất rồi kiểm tra kích thước thực. Prompt không bảo đảm công cụ xuất đúng 4K hoặc đúng tọa độ; bố cục cần xem lại trên ảnh kết quả.

## 4. Chọn ảnh và vị trí lưu

Tạo 2–4 ứng viên nếu thuận tiện, chọn ảnh có vùng trái đủ sạch và dáng người rõ. Lưu ảnh đã chọn tại `images/music/violent-storm/hero.png` hoặc giữ định dạng thật và cập nhật đường dẫn trong brief. Không đổi đuôi JPEG thành PNG mà không chuyển định dạng.

Ảnh đạt khi: chỉ một người; không lỗi tay/chân rõ; art không quá tối mất chi tiết; khu vực lời không tranh tương phản; pan/zoom không cắt người hoặc lộ mép. Chưa có hero image thì renderer có thể dựng layout thử, nhưng phải báo asset thiếu.

## 5. Prompt chỉnh sửa khi cần

Các prompt dưới là phương án có điều kiện, chưa phải nhận xét về ảnh thực tế.

Nếu chữ khó đọc ở nửa trái:

```text
Keep the existing figure, cliff, color palette and right-side storm composition. Simplify only the left 60 percent of the image: soften cloud texture, suppress bright highlights and hard edges, and create a broad dark low-contrast region from 31 to 66 percent of image height for lyrics added later. Preserve atmospheric depth. Add no text or new objects.
```

Nếu nhân vật quá lớn hoặc cảnh quá giống poster anh hùng:

```text
Preserve the storm environment and painterly realism. Reduce the solitary figure to roughly one quarter of the image height, keep them in the right quarter, and replace any triumphant gesture with a quiet grounded stance, arms low, seen from behind. Emphasize the overwhelming scale of the distant storm. Keep the left lyric area quiet and empty of objects.
```
