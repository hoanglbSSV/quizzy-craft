# Video 3 — Prompt thumbnail ngang và Shorts

## Ý đồ thiết kế

Một thumbnail kể được hai điều ngay khi nhìn nhỏ: **nhân vật Minecraft quen thuộc, bối cảnh ngoài đời thật**. Creeper gặp chó tạo cảm giác bất ngờ và thân thiện; rồng giữa nhà cao tầng cho thấy quy mô kỳ ảo. Đây là hai cảnh độc lập trong video, trình bày bằng hai vùng hình rõ ràng.

Chọn **Creeper là điểm nhìn chính**, Ender Dragon là điểm nhìn thứ hai. Không đưa đủ 5 nhân vật vào ảnh; giữ Herobrine làm bất ngờ cuối video. Không cần ảnh nhân vật gốc nhỏ ở góc vì Creeper và rồng đã giữ hình khối đặc trưng Minecraft.

Chữ duy nhất: **`MINECRAFT IRL?`**. Thumbnail gợi chủ đề, title đặt câu hỏi về cả thế giới. Tông chung: xanh Creeper + vàng nắng + xanh xám thành phố; tương phản rõ, cảm giác phiêu lưu, có chút tinh nghịch.

## 1. Prompt tạo ảnh 16:9

**Chuẩn bị tham chiếu nếu công cụ hỗ trợ:**

- Ảnh nhân vật `source/video 3/image/Creeper.png` và `source/video 3/image/Ender Dragon.png` để khóa hình dáng.
- Một khung từ `source/video 3/video/Creeper.mp4` ở khoảng giây 5–7: có cả Creeper và chó, trước đoạn confetti.
- Một khung từ `source/video 3/video/Ender Dragon.mp4` khoảng giây 1–3: rồng giữa nhà cao tầng.

Ưu tiên khung video làm tham chiếu chất liệu và bối cảnh; ảnh PNG giúp giữ thiết kế nhân vật. Nếu chỉ được đính kèm hai ảnh, dùng hai khung video. Nếu không dùng ảnh tham chiếu, prompt vẫn mô tả đủ chủ thể nhưng độ giống footage có thể giảm.

Chọn tỉ lệ **16:9**, xuất **1920×1080** hoặc kích thước 16:9 cao nhất công cụ hỗ trợ. Dán prompt tiếng Anh sau:

```text
Create a polished 16:9 YouTube thumbnail for a narrated fan-made video about Minecraft characters appearing in the real world. Use the supplied reference images to preserve the Creeper and Ender Dragon designs and the visual style of the footage.

Art direction: cinematic adventure with playful curiosity. Photorealistic environments and a realistic golden dog, combined with unmistakably block-shaped, pixel-textured Minecraft characters. The characters must retain their original Minecraft geometry. Natural lighting, believable contact shadows, crisp silhouettes, controlled color grading, immediate readability at mobile thumbnail size.

COMPOSITION: an intentional two-scene editorial composite, approximately 55% garden on the left and 45% city on the right, joined by a subtle diagonal division. Clearly present these as two different encounters. Keep the layout clean and readable, with two strong focal subjects.

LEFT, PRIMARY FOCUS: a large recognizable green Creeper in a sunlit real suburban garden with grass, a wooden fence, and softly blurred flowers. Its square head and black pixel face are prominent, with a slight curious head tilt. A friendly golden dog stands beside it, turning its muzzle toward the Creeper as if greeting it. Keep the dog natural and recognizable. Both faces must remain clearly visible and separated. The Creeper is the largest subject in the overall thumbnail. Use warm afternoon light and fresh green tones. Keep the relationship friendly and intriguing. Do not reveal the confetti surprise from the video.

RIGHT, SECONDARY FOCUS: a recognizable black block-shaped Ender Dragon with subtle purple eyes glides between realistic glass skyscrapers above a city street at golden hour. Place its head and angular wings against a brighter sky for clear separation. Use the buildings to communicate scale. Keep the head and most of the wing silhouette inside the canvas. The city is intact and peaceful.

TEXT: reserve a clean, slightly darkened area in the upper-left, above the Creeper's face. Render only the exact text "MINECRAFT IRL?" in two lines: "MINECRAFT" then "IRL?". Use large bold condensed sans-serif lettering, warm white for MINECRAFT and bright yellow for IRL?, with a clean dark outline and a restrained shadow. Keep all text comfortably inside the canvas and readable at small size. Do not use the official Minecraft logo. Do not cover either face or the dragon's head with text.

Finish: strong subject-background separation, selective sharpness on the characters, simplified supporting scenery, bright midtones, restrained cinematic contrast. Communicate wonder and an unexpected encounter, with the visual promise of Minecraft entering our world.

Avoid: additional characters, Steve, Enderman, Herobrine, duplicate Creepers, humanoid or organic redesigns, rounded Minecraft geometry, altered pixel faces, extra limbs, malformed dog anatomy, cropped subject faces, cropped dragon head, fire, explosions, destruction, horror, threatening behavior, confetti, busy collages, arrows, circles, emojis, UI elements, watermarks, extra words, and letterboxing.
```

**Nếu AI viết chữ sai:** thay đoạn `TEXT` bằng câu dưới, tạo ảnh không chữ rồi đặt chữ thủ công. Cách này giúp giữ chính xác chữ và căn lề.

```text
TEXT AREA: leave clean, slightly darkened negative space in the upper-left above the Creeper's face, reserved for a two-line headline to be added later. Generate no text, letters, logos, or symbols anywhere in the image.
```

Overlay thủ công tại canvas 1920×1080: vùng bắt đầu khoảng x=100, y=70; `MINECRAFT` khoảng 120px, `IRL?` khoảng 165px, font Anton/Bebas Neue hoặc font sans đậm tương đương. Viền than đậm 8–12px là điểm khởi đầu; điều chỉnh sau khi xem ảnh. Giữ vùng dưới phải thoáng để không mất chi tiết quan trọng khi có nhãn thời lượng.

## 2. Prompt chuyển ảnh ngang đã duyệt thành 9:16

Đính kèm **ảnh thumbnail 16:9 vừa tạo và đã chọn** làm ảnh tham chiếu chính. Chọn chế độ edit/image-to-image nếu công cụ có; đặt tỉ lệ **9:16**, kích thước **1080×1920**. Có thể đính kèm lại khung video gốc làm tham chiếu phụ nếu nhân vật bắt đầu bị đổi hình.

Đây là một bản thiết kế lại bố cục theo chiều dọc, không phải crop giữa hoặc kéo giãn ảnh ngang. Dán prompt:

```text
Use the attached approved 16:9 thumbnail as the primary visual reference. Redesign this same thumbnail into a finished 9:16 portrait cover for the YouTube Shorts version of the same Minecraft-in-the-real-world video.

Preserve the reference image's Creeper design, exact green pixel face, block-shaped geometry, golden dog's appearance, Ender Dragon design, lighting direction, color palette, and cinematic photographic finish. Maintain visual continuity with the original cover. Recompose and reconstruct the scene regions for portrait; do not squeeze the landscape image or simply crop its center.

PORTRAIT LAYOUT: two distinct scene regions arranged vertically, joined by a subtle diagonal transition. The upper region contains the Ender Dragon flying between glass skyscrapers at golden hour. Make the dragon's head and angular wing silhouette easy to recognize in the narrow frame, with clear sky behind them. The lower-middle region is the main focal area: the large green Creeper and friendly golden dog in the sunlit real garden, facing toward each other. Keep both faces fully visible, clearly separated, and comfortably within the image. Preserve the Creeper's curious head tilt. Give the Creeper more visual weight than the dog. Keep the two encounters visually distinct.

At 1080x1920, keep the headline and key facial features within the central area approximately x=90 to 900 and y=300 to 1480. This is a working composition guide for the artwork. Leave the outer edges and bottom 15% visually simple, using only supporting scenery there. Do not place important features near the far-right edge.

TEXT: remove the old landscape text and typeset the exact same words again for portrait: "MINECRAFT" on the first line and "IRL?" on the second. Place the compact headline in a clean area around the transition between city and garden, roughly y=700 to 960, without covering the dragon's head, Creeper's face, or dog's face. Match the original bold lettering, warm white and bright yellow colors, dark outline, and restrained shadow. Keep the text large enough to read on a phone.

Maintain photorealistic scenery, a naturally proportioned dog, and faithfully block-shaped Minecraft characters. Deliver a clean, balanced portrait cover with a clear hierarchy: Creeper first, dragon second, friendly dog third. Keep the mood adventurous, curious, and welcoming.

Avoid: stretching, black bars, blurry filler panels, a tiny landscape image pasted onto a portrait canvas, missing dog, cut-off faces, dragon head outside the image, extra characters, duplicate subjects, redesigned character faces, extra limbs, organic or realistic-monster versions of the Minecraft characters, fire, destruction, horror, confetti, arrows, interface elements, extra text, logos, or watermarks.
```

Nếu ảnh ngang ban đầu không có chữ, thay đoạn `TEXT` bằng chỉ dẫn tạo vùng trống tương tự ở giữa; giữ bản dọc không chữ rồi thêm `MINECRAFT / IRL?` thủ công. Nên dùng cùng một quy trình chữ cho cả hai bản để đồng nhất.

## 3. Chọn kết quả cuối

- Thu nhỏ bản ngang về khoảng **320×180** và bản dọc về **180×320**. Trong một cái nhìn phải nhận được Creeper, thế giới thật và rồng.
- Giữ đúng mặt pixel Creeper; chó không biến dạng, rồng không thành rồng da vảy kiểu fantasy thông thường.
- Chữ chỉ có `MINECRAFT IRL?`, đủ lớn, không che mặt. Khi hình quá chật, giảm chi tiết nền trước khi giảm kích thước chủ thể.
- Thumbnail mô tả các cảnh có trong video; không thêm cháy nổ, thành phố đổ nát hoặc Herobrine tấn công.

## 4. Dùng ảnh dọc cho Shorts

Theo [hướng dẫn thumbnail hiện tại của YouTube](https://support.google.com/youtube/answer/72431?hl=en), custom thumbnail cho Shorts được thêm từ YouTube Studio trên máy tính. Nếu tài khoản chưa hiện tùy chọn này, [ứng dụng YouTube hỗ trợ chọn một khung trong Short](https://support.google.com/youtube/answer/10343433?co=GENIE.Platform%3DAndroid&hl=en).

Ảnh 9:16 ở đây là asset cover độc lập. Không cần thay đổi video đang render. Chỉ dùng cách chọn khung nếu trong video thật có khung phù hợp; một ảnh nằm ngoài video không tự trở thành khung có thể chọn.
