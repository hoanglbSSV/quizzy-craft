# Minecraft Mixed Quiz — Prompt thumbnail YouTube 16:9

Đối chiếu nội dung đã triển khai trong `videos/minecraft-mixed-quiz.js`: 18 câu, 3 dạng gồm đoán nhân vật bị che, tìm hình khác biệt và nhớ block biến mất. Bộ đăng: [title, description và tags](minecraft-mixed-quiz-youtube-publish.md).

Ưu tiên **phương án A — FIND THE FAKE!**: đưa một câu đố thật lên thumbnail để người xem muốn thử tìm ngay. Đây là giả thuyết biên tập, chưa có dữ liệu thử trên kênh. Chưa có ảnh thumbnail cũ hoặc phân tích nguồn impressions nên chưa thể kết luận nguyên nhân CTR thấp.

Không cố đưa cả 3 cách chơi lên cùng thumbnail. Title sẽ nói rõ đây là Minecraft quiz gồm 18 thử thách; hình thumbnail tập trung vào một câu đố.

## A. Prompt chính — FIND THE FAKE!

Tham chiếu nên đính kèm nếu công cụ hỗ trợ:

- `images/minecraft-blocks/tnt.png`: TNT thường.
- `images/minecraft-mixed/tnt-tmt.png`: hình đã chỉnh trong video.

Dùng **9 hình minh họa** để bố cục thumbnail thoáng; lưới trong video là 12 hình. Không ghi đây là ảnh chụp nguyên khung của video. Giữ đúng cơ chế TNT/TMT. Nếu dùng nguyên khung video, giữ số lượng 12 của câu 5.

```text
Create a finished 16:9 YouTube thumbnail for an English-language Minecraft visual quiz. Output 3840x2160 if supported, otherwise the highest available 16:9 resolution. The image must remain clear at 320 pixels wide.

Build one simple, immediately playable visual puzzle. Use a dark navy background with a restrained purple glow. Place a large, clean 3-by-3 grid of nine Minecraft TNT blocks in the right 64% of the canvas. The blocks have crisp voxel geometry, red bodies, white label bands, consistent front-facing camera angles, identical lighting, identical size, and equal spacing. The front labels must be large and legible.

Use the supplied normal TNT reference for eight identical blocks. ONLY the middle-right block has the label TMT instead of TNT, using the supplied edited reference. Change only the middle letter. Match its size, color, position, lighting, and shadow to the other blocks. Exactly one difference. Do not highlight it, circle it, point at it, or reveal the answer.

Use the left 32% for the exact headline FIND THE FAKE! in very large bold yellow sans-serif letters, arranged on three short lines, with a thick dark outline. Add a small readable MINECRAFT QUIZ badge above it. Keep all text inside generous margins. Leave the bottom-right corner free of essential details.

Make the red and white blocks pop against the dark background. The mood is playful challenge and curiosity. Use only the puzzle and the headline: no characters, reaction faces, arrows, extra question marks, explosions, tiny captions, interface screenshots, or unsupported claims such as ONLY 1% CAN WIN. No official game logo. Keep voxel edges crisp, never photorealistic or rounded.
```

Nếu AI tạo sai chữ hoặc sai số ô, dùng ảnh tạo làm nền rồi ghép lưới bằng 2 asset thật trong editor. Phải kiểm tra đủ **8 TNT + 1 TMT**, không có ô bị biến dạng tạo khác biệt thứ hai. Nếu chữ headline sai, yêu cầu bỏ chữ và thêm `FIND THE FAKE!` sau bằng editor.

## B. Prompt thay thế — WHO'S HIDING?

Phương án này nhấn vào đoán nhân vật, tạo khác biệt rõ với A để so sánh. Đính kèm `images/minecraft-characters/steve.png`; dùng nhân vật bản game giống video.

```text
Create a 16:9 YouTube thumbnail for an English-language Minecraft character guessing quiz. Output 3840x2160 if supported, otherwise the highest available 16:9 resolution. Design for clear viewing at 320 pixels wide.

On the right 60% of the image, place a large square mystery portrait based on the supplied Minecraft Steve reference. Keep the original voxel appearance. Cover the portrait with a flat 5-by-5 grid of opaque dark square tiles. Reveal only a few scattered tiles showing small fragments of blue shirt, brown hair, and skin. Show enough to invite a guess but do not reveal the full face. All covered tiles must remain fully opaque. The visible pieces must belong to the same aligned portrait, with no mixed characters or invented body parts. Place one large yellow question mark over a covered part of the portrait.

On the left, set the exact words WHO'S HIDING? in huge bold white and yellow sans-serif lettering with a strong dark outline. Add a small MINECRAFT QUIZ badge above. Use a clean deep-purple background, a cyan border around the portrait, and a subtle rim glow. Maintain generous margins. Keep essential details away from the bottom-right corner.

Only two focal elements: the headline and the masked character portrait. No answer name, extra characters, multiple panels, arrows, fake statistics, official game logo, explosions, photorealism, or tiny text. Make the image feel like an inviting mystery from an actual quiz, not an action scene.
```

## C. Prompt chuyển thumbnail 16:9 có sẵn thành Shorts 9:16

Đính kèm **ảnh thumbnail 16:9 đã tạo** làm ảnh đầu vào. Đây là yêu cầu chỉnh bố cục dựa trên ảnh, không cần tạo lại ý tưởng. Bản dọc chỉ nên thể hiện câu đố có trong Shorts thực tế; nếu Shorts không có câu TNT/TMT thì dùng thumbnail nhân vật hoặc câu đố tương ứng.

```text
Use the attached 16:9 Minecraft quiz thumbnail as the source image. Adapt it into a polished vertical 9:16 YouTube Shorts cover, 1080x1920 or 2160x3840. Recompose the existing elements for portrait viewing while preserving the original design identity, colors, Minecraft voxel style, exact headline wording, and puzzle content.

Place the existing headline near the upper center in large bold lettering, using two or three short lines as needed. Place the puzzle underneath as the main focal point. Extend the original dark navy and purple background naturally to fill the portrait canvas.

For the TNT puzzle, preserve the exact total number of blocks and the same single altered label. If the source contains nine blocks, use three rows of three. If it contains twelve, use four rows of three. All normal labels must read TNT; only the original altered block must read TMT. Preserve the identity of that altered block when repositioning it. Keep all blocks identical in scale, angle, lighting, and shadow, apart from that one letter. Make the label bands readable on a phone. Do not reveal the answer with a circle, arrow, glow, or different size.

Keep the headline and every puzzle block together in the central area. At 1080x1920, use approximately x=90–900 and y=230–1450 for essential content, scaling these coordinates proportionally for a larger output. Leave generous space at the top, right edge, and bottom. Let the background fill those margins. These are working composition margins, not a guarantee against every interface crop.

Rearrange and resize the individual elements rather than stretching the landscape image or cropping away puzzle blocks. Keep text crisp. Do not add new words, characters, fake statistics, extra puzzle differences, logos, borders, or blurred duplicate-image panels. The result should look intentionally designed as a vertical cover, not a landscape picture pasted onto a portrait background.
```

Nếu thumbnail đầu vào là `WHO'S HIDING?`, thay đoạn bắt đầu `For the TNT puzzle` bằng:

```text
For the hidden-character puzzle, preserve the same character, the exact visible image fragments, and all opaque covering tiles. Place the mystery portrait below the headline and make it large. Do not reveal extra parts of the character, change its identity, or add an answer label. Preserve the original question mark if present.
```

Sau khi tạo, kiểm tra lại số block, chữ TNT/TMT và headline. Nếu AI làm sai, dùng ảnh đầu vào và asset thật để ghép lại. Theo hướng dẫn hiện tại, YouTube Studio trên máy tính hỗ trợ tải custom thumbnail cho Shorts với tài khoản đã xác minh, khuyến nghị tỉ lệ 9:16. [YouTube Help](https://support.google.com/youtube/answer/72431?hl=en).

## Hoàn thiện và đánh giá

- Xem ảnh ở chiều rộng 320px: cần đọc được headline và hiểu cách chơi. Với A, nhãn TNT/TMT phải đủ rõ để câu đố có thể giải; nếu quá nhỏ thì tăng kích thước nhãn hoặc dùng B.
- Không chèn `99% FAIL`, `ONLY 1%`, `IMPOSSIBLE` hoặc điểm số giả. Dùng thử thách có trong nội dung làm lý do bấm.
- Giữ title giống nhau khi so sánh riêng hai thumbnail. Với video đủ điều kiện, YouTube cho thử tối đa 3 title/thumbnail và chọn dựa trên watch time. Tính năng này **không áp dụng cho video Made for Kids**. [YouTube Help — A/B testing](https://support.google.com/youtube/answer/16391400?hl=en).
- Nếu đổi thủ công, ghi thời điểm đổi và so sánh CTR cùng nguồn impressions; hai giai đoạn không phải thử nghiệm đồng thời. Xem cả thời lượng xem sau click, không suy ra ảnh tốt hơn từ vài lượt hiển thị.
- Xuất JPG hoặc PNG 16:9; có thể làm bản JPG dưới 2MB để tiện tải lên từ điện thoại. Hướng dẫn hiện tại khuyến nghị ảnh video 3840×2160; giới hạn dung lượng phụ thuộc thiết bị tải lên. [YouTube Help — Custom thumbnails](https://support.google.com/youtube/answer/72431?hl=en).
