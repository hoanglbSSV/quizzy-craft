# Quizzy Craft — Mô tả kênh và prompt ảnh bìa

## Đánh giá theo ảnh chụp kênh

- **Tên Quizzy Craft và handle @QuizzyCraft:** phù hợp với nội dung game, câu đố và khám phá; có thể giữ.
- **Avatar:** thỏ thám hiểm đeo tai nghe, khối dấu hỏi và tông tím tạo nhận diện riêng. Khi thu nhỏ, dòng chữ trong avatar khó đọc; nếu tinh chỉnh sau này, ưu tiên mặt thỏ và khối dấu hỏi. Không cần đổi mascot để tạo banner.
- **Mô tả hiện tại:** giọng thân thiện nhưng mở đầu `Wait... you KNOW this one!` chưa giới thiệu rõ chủ đề. Hai ví dụ pet qua emoji và mob trong bóng tối thu hẹp phạm vi so với các video mới về tinh mắt, trí nhớ và Minecraft ngoài đời thật. Cụm `quick gaming quizzes` cũng chưa bao quát cả video dài và clip khám phá.
- **Định hướng:** gaming quizzes, visual puzzles và imaginative adventures. Minecraft là nội dung chính hiện có; Roblox vẫn thuộc phạm vi kênh. Chưa cần đổi thành kênh chỉ Minecraft.
- Banner giúp người vào trang kênh hiểu nội dung và nhớ nhận diện. Chưa có dữ liệu để xem việc thiếu banner là nguyên nhân CTR thumbnail thấp.

## Description mới — copy nguyên khối

```text
Gaming quizzes, visual puzzles, and imaginative adventures with Minecraft and Roblox — welcome to Quizzy Craft!

Guess characters, mobs, pets, and blocks. Spot the odd picture, test your memory, and explore familiar game worlds in unexpected ways — including Minecraft reimagined in real life.

Enjoy quick Shorts and longer challenges. Play along, keep your own quiz score, and try again to beat your best!

Subscribe for more guessing games, visual challenges, and creative gaming adventures.

Fan-made entertainment. Not affiliated with Mojang, Microsoft, Roblox, or the developers of featured games.
```

Không ghi lịch đăng cố định khi chưa có lịch thực tế. Không cần nhồi hashtag hoặc danh sách tags vào mô tả kênh.

## Hướng ảnh bìa

Giữ **mascot thỏ + tím + vàng chanh**, bổ sung cyan để nối với thumbnail Minecraft hiện có. Ảnh bìa thể hiện thương hiệu kênh lâu dài; không dùng câu hỏi riêng của một tập như `FIND THE FAKE!` hoặc điểm `18/18`.

Chữ trong vùng giữa:

```text
QUIZZY CRAFT
GAMING QUIZZES & ADVENTURES
Minecraft • Roblox
```

Tham chiếu ảnh gốc: [brand/quizzy-craft/avatar.png](../../brand/quizzy-craft/avatar.png). Nếu công cụ không mở đường dẫn trong Markdown, chọn file `brand/quizzy-craft/avatar.png` ở gốc workspace và đính kèm khi gửi prompt. Dùng làm tham chiếu mascot, không dán nguyên avatar vuông cùng dòng chữ cũ vào banner.

## Prompt tạo banner

```text
Create a premium YouTube channel banner for QUIZZY CRAFT, a playful gaming channel featuring Minecraft and Roblox quizzes, visual puzzles, memory challenges, and imaginative adventures. Canvas: exactly 2560x1440 pixels.

Use the attached avatar as the identity reference. Preserve its friendly brown rabbit explorer, expressive eyes, tan explorer hat, purple headphones with lime-yellow accents, and glowing purple-cyan question-mark cube. Recompose these elements for a wide banner. Do not paste the square avatar or duplicate its existing lettering.

Design the full canvas as a vibrant deep-purple gaming universe with subtle cyan light trails, floating voxel blocks, a few glowing question marks, puzzle tiles, and small stylized pet silhouettes. Use rich purple, electric cyan, and lime-yellow accents. Keep the center calm and readable; place most decorative detail toward the outer edges. The mood is curious, welcoming, adventurous, and polished, with crisp stylized 3D illustration and soft cinematic lighting.

CRITICAL COMPOSITION: all essential branding must fit completely inside the centered inner rectangle x=560–2000, y=550–890. This is a narrow horizontal band within the full canvas, not the whole image. The upper and lower areas are background decoration only.

Inside that band, place a compact bust portrait of the rabbit on the left, with the full ears and headphones visible, holding the glowing question-mark cube. Fit the mascot approximately inside x=580–900, y=550–890.

To the right of the mascot, inside x=950–1980, place the exact channel name QUIZZY CRAFT as the dominant large readable text. Use playful bold lettering that echoes the reference: QUIZZY in bright magenta and CRAFT in lime-yellow, with controlled depth and strong contrast. Under it, add the smaller clean white tagline GAMING QUIZZES & ADVENTURES. Beneath that, add Minecraft • Roblox in smaller readable cyan-white text. Keep all three text lines completely within the central band.

Make the centered band look complete on its own when the top, bottom, and outer sides are cropped away. Continue the background seamlessly across the full canvas for wider views.

No extra slogans, upload schedules, subscriber counts, fake buttons, social icons, official game logos, large unrelated characters, outer borders, crop guides, or watermarks. Avoid clutter, excessive particles, unreadable ornamental fonts, distorted hands, and duplicate mascots.
```

## Nếu công cụ tạo chữ sai

Giữ phần minh họa đã tạo và yêu cầu chỉnh ảnh với câu sau; sau đó thêm đúng 3 dòng chữ bằng editor:

```text
Remove all lettering while preserving the composition, mascot, cube, lighting, and background. Keep the area x=950–1980, y=550–890 clean and dark enough for text to be added later. Do not move the rabbit or fill that area with new objects.
```

## Xuất ảnh và kiểm tra crop

Theo [YouTube Help — Channel branding](https://support.google.com/youtube/answer/10456525?hl=en), banner khuyến nghị 2560×1440, tối thiểu 2048×1152, dung lượng không quá 6MB. Vùng an toàn cho chữ/logo tại kích thước tối thiểu là 1235×338.

Quy đổi theo tỉ lệ sang canvas 2560×1440, vùng đó xấp xỉ **1544×423 ở chính giữa**. Vùng x=560–2000, y=550–890 trong prompt là vùng làm việc nhỏ hơn, có thêm khoảng đệm; đây là quy tắc bố cục đề xuất, không phải tọa độ YouTube công bố.

Xuất PNG hoặc JPG không quá 6MB. Trước khi Publish, xem preview điện thoại, máy tính và TV trong Studio. Tên kênh, tagline, mặt thỏ, tai nghe và cube cần còn nguyên trong preview điện thoại; phần ngoài chỉ là trang trí.
