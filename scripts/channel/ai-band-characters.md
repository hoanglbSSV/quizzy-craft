# AI band — hai nhân vật xuyên suốt

Trạng thái: prompt thiết kế nhân vật, chưa có ảnh identity được chọn. Tên band, tên thành viên và vai trò biểu diễn chưa chốt. Dùng ID tạm `member-male` và `member-female`; ID phục vụ tổ chức file, không phải tên hiển thị.

Hướng chung: modern alternative rock, ảnh người thật, trang phục đen và phụ kiện bạc tiết chế. Chọn nữ tóc đen theo ảnh tham khảo thứ nhất; nam tóc tối và râu ngắn theo ảnh thứ hai. Đây là đề xuất khuôn mặt cụ thể để tạo thành viên mới. Hai người là thành viên band; không mặc định là một cặp tình nhân hoặc luôn xuất hiện chung trong mọi hero.

Tạo riêng từng người. Ảnh tham khảo người dùng gửi là reference về phong cách, trang phục và không khí; bộ sheet được chọn mới là nguồn identity cho các ảnh tiếp theo. Ánh sáng studio sạch giúp thấy mặt rõ hơn ảnh sân khấu mưa đêm. Chỉ tạo ảnh tĩnh ở bước này.

## 1. Prompt nhân vật nam

Đính kèm ảnh tham khảo thứ hai nếu thuận tiện, với vai trò style reference. Copy nguyên prompt:

```text
Create a photorealistic character reference sheet for one recurring male member of a contemporary alternative-rock duo. Use the attached reference only for the modern rock styling and grounded cinematic realism. Design one distinctive, believable adult musician.

Identity: a man around 30 years old, light olive skin with natural texture, a slightly elongated angular face, defined cheekbones, a strong but realistic jaw, straight medium-width nose, deep-set warm brown eyes, thick dark eyebrows, and short even dark stubble. Dark brown hair with short sides and a longer, slightly tousled top, a loose fringe swept toward his right. Lean athletic build, broad but natural shoulders. Calm, intense presence, relaxed mouth, subtle vulnerability rather than an aggressive expression.

Signature outfit: a fitted matte black leather biker jacket with restrained silver hardware, a plain charcoal crew-neck T-shirt, straight black jeans, black leather ankle boots, and one thin silver chain. Modern, understated and wearable.

One clean 2-by-2 contact sheet, showing exactly the SAME man in all four panels: upper left, a straight-on head-and-shoulders portrait looking into the camera; upper right, a three-quarter head-and-shoulders portrait; lower left, a clear side-profile head-and-shoulders portrait; lower right, a full-body front view with both hands relaxed and fully visible. Maintain identical facial structure, age, eye color, hairline, haircut, stubble and outfit across every panel. The portraits must show the face large and clearly.

Plain neutral medium-gray studio background, soft neutral key light and gentle fill, accurate skin tones, clear eyes, realistic pores, natural anatomy and consistent proportions. Sharp facial detail, natural portrait perspective, polished editorial music photography, square composition, highest available resolution.

Keep the face unobstructed. No sunglasses, hat, microphone, instrument, rain, dramatic colored lighting, beauty-filter skin, text, labels, logos or watermark. No additional people; the four panels are views of one person.
```

## 2. Prompt nhân vật nữ

Đính kèm ảnh tham khảo thứ nhất nếu thuận tiện, với vai trò style reference. Copy nguyên prompt:

```text
Create a photorealistic character reference sheet for one recurring female member of a contemporary alternative-rock duo. Use the attached reference only for the modern rock styling and grounded cinematic realism. Design one distinctive, believable adult musician.

Identity: a woman around 27 years old, fair skin with a subtle neutral-olive undertone and natural texture, an oval face with softly defined cheekbones, a gently tapered jaw, straight slender nose, almond-shaped gray-green eyes, defined dark eyebrows, and naturally shaped medium-full lips. Long jet-black hair falling below the shoulders, a slightly off-center part and loose soft waves; both eyes and the facial outline remain clearly visible. Slim build with realistic proportions. Self-possessed, quietly magnetic presence with a thoughtful expression and relaxed mouth. Subtle charcoal eyeliner and natural muted rose lips.

Signature outfit: a fitted black leather biker jacket with restrained silver hardware over a simple dark charcoal fitted top, high-waisted straight black jeans, black leather ankle boots, small silver hoop earrings and a delicate silver pendant necklace. Modern, understated and wearable, visually compatible with her male bandmate while retaining her own identity.

One clean 2-by-2 contact sheet, showing exactly the SAME woman in all four panels: upper left, a straight-on head-and-shoulders portrait looking into the camera; upper right, a three-quarter head-and-shoulders portrait; lower left, a clear side-profile head-and-shoulders portrait; lower right, a full-body front view with both hands relaxed and fully visible. Maintain identical facial structure, age, eye color, hairline, hair color, hair length, makeup, jewelry and outfit across every panel. The portraits must show the face large and clearly.

Plain neutral medium-gray studio background, soft neutral key light and gentle fill, accurate skin tones, clear eyes, realistic pores, natural anatomy and consistent proportions. Sharp facial detail, natural portrait perspective, polished editorial music photography, square composition, highest available resolution.

Keep the face unobstructed. No sunglasses, hat, microphone, instrument, rain, dramatic colored lighting, beauty-filter skin, text, labels, logos or watermark. No additional people; the four panels are views of one person.
```

## 3. Chọn và giữ identity

Tạo từng sheet riêng và xem kỹ xem các góc có thật sự cùng mặt không. Nếu mặt khác nhau giữa panel, chọn khuôn mặt ở ảnh chính diện làm master rồi tạo lại các góc từ ảnh đó. Không xem contact sheet là đạt chỉ vì đúng layout.

Sau khi chọn, lưu đề xuất:

```text
images/music/band/member-male/reference-sheet-v1.png
images/music/band/member-male/face-front-v1.png
images/music/band/member-male/face-three-quarter-v1.png
images/music/band/member-female/reference-sheet-v1.png
images/music/band/member-female/face-front-v1.png
images/music/band/member-female/face-three-quarter-v1.png
```

Giữ đúng định dạng thật của file. Ảnh face có thể crop từ sheet nếu đủ nét; nếu không, dùng mặt đã chọn làm reference để tạo portrait riêng độ phân giải cao. Không overwrite master khi thử biến thể.

Khi tạo hero hoặc ảnh biểu diễn: đính kèm ảnh identity tương ứng, chỉ rõ người nào là reference nào; dùng mô tả khuôn mặt đã chốt và thêm bối cảnh/chuyển động sau. Prompt chữ hoặc seed riêng lẻ không bảo đảm giữ đúng người. Trang phục có thể thay theo bài; cấu trúc mặt, màu mắt, màu tóc và đặc điểm nhận dạng phải theo master. Chưa mặc định gán nhạc cụ hoặc vai hát khi người dùng chưa quyết định.

Với VIOLENT STORM, hero vách đá hiện tại giữ làm tham khảo môi trường; chưa là hero final của band. Chốt hai identity trước, sau đó thiết kế lại cách xuất hiện của một hoặc cả hai thành viên và chừa vùng lời.
