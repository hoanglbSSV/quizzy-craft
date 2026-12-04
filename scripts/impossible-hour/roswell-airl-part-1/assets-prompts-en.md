# Prompt tiếng Anh để sao chép — Roswell / Airl, phần 1

Đọc yêu cầu bằng tiếng Việt trong [assets.md](assets.md). File này chỉ chứa prompt tiếng Anh để dán vào công cụ tạo ảnh/clip. Không phải lời thoại và không đưa nội dung này lên video. Mỗi clip dùng chính ảnh tham chiếu đã duyệt làm khung hình đầu.

## Cách dùng bản cập nhật v3

Các mục **a01, a13, a14, a16, a17, a18, a19, c01, c04** bên dưới đã được thay prompt. Danh sách tạo lại: [regeneration-report.md](regeneration-report.md).

1. Với **a17**, đính kèm ảnh alien cận mặt người dùng gửi. Chọn ảnh đó làm tham chiếu ngoại hình trong công cụ đang dùng; bỏ logo và nút phát. Ảnh tổng gallery chỉ để chỉ ra kết quả cũ chưa đạt.
2. Tạo a17 mới trước. Khi đã có ảnh đạt, đính kèm **a17 mới** khi tạo a18/a19/a01/a13/a16. Giữ cấu trúc mặt, da và tỷ lệ; không dùng lại alien cũ làm mẫu.
3. c01 dùng khung hình đầu a01 mới; c04 dùng a17 mới. Prompt khung đầu bên dưới để dựng ảnh gốc, không dùng thay ảnh tham chiếu khi tạo chuyển động.
4. a14 là túi y tế, không có alien; dùng prompt mới để sửa chất liệu và dáng túi độc lập.

Prompt mới có mũi thấp và đường miệng khép theo ảnh mẫu, là diễn giải hình ảnh khác một số chi tiết trong lời kể sách. Không thay lời đọc hoặc tuyên bố đây là hình giải phẫu đã xác thực. Các nhãn minh họa/tái dựng vẫn được giữ khi dựng.

## a01

**Phòng đối thoại im lặng** — `a01-silent-room.png`

Prompt tạo ảnh:

```text
A wide eye-level live-action view of a plain dim 1940s-style interview room, two simple full-size wooden chairs facing each other, An anonymous adult female flight nurse in a plain restrained 1940s-style uniform, shown from behind or in indistinct profile with her face unidentifiable, no readable insignia or logos seated on the left, and the alien seated on the right. Use the newly approved a17 portrait as the strict alien identity reference, alongside the user-supplied close-up. Preserve a large open gap between the two chairs for later diagram overlays. The nurse's normal adult size establishes the alien's short stature without infant-like proportions. A single soft practical source from high camera-left lights both subjects and the room consistently; chair feet meet the floor, hands rest naturally, subtle body weight in the seat and contact shadows beneath both chairs. A 35mm lens look, enough depth of field to keep the two figures materially believable. No medical examination equipment, no legible papers or official emblems.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

## a02

**Bút chì và sổ ghi chép** — `a02-pencil-and-notebook.png`

Prompt tạo ảnh:

```text
Close-up of anonymous adult hands holding a pencil above a notebook, ambiguous handwritten marks entirely out of focus, no readable transcript, subject in lower right with dark negative space above. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a03

**Bưu kiện trên bàn** — `a03-parcel-on-desk.png`

Prompt tạo ảnh:

```text
Plain already-open unmarked brown paper parcel on a dark desk beside a folded letter, ivory paper, lamplight, no address, postage, readable text or military seal, parcel low in frame. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a04

**Bầu trời sao tối** — `a04-dark-starfield.png`

Prompt tạo ảnh:

```text
A restrained deep black night sky with sparse stars above a thin anonymous desert horizon, large uncluttered dark center, no craft or invented constellations. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a08

**Điện thoại quay số** — `a08-rotary-phone.png`

Prompt tạo ảnh:

```text
A plain rotary telephone on a wooden desk in a dim interior, no people, no visible brand, telephone on left with open negative space to right, generic storytelling prop rather than historical evidence. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a09

**Bóng nữ y tá** — `a09-nurse-silhouette.png`

Prompt tạo ảnh:

```text
An anonymous adult female flight-nurse figure in a plain period-appropriate 1940s uniform, shown from behind or as an indistinct silhouette, face not identifiable, no readable insignia, standing by a dim plain doorway, shoulder and rear view, empty space on left, no identifiable real-person portrait. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a10

**Tập giấy đánh máy** — `a10-typed-pages.png`

Prompt tạo ảnh:

```text
Old paper sheets and a folded letter on a desk, type-like marks blurred beyond reading, no classification marks, stamps, signatures or letterhead, a visual metaphor for described papers rather than a facsimile. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a11

**Chiếc ghế trống** — `a11-empty-chair.png`

Prompt tạo ảnh:

```text
An empty plain chair across a dark desk, telephone off to one side, low lamplight, no person or memorial symbolism, large black negative space. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a12

**Đường sa mạc ban đêm** — `a12-desert-road-night.png`

Prompt tạo ảnh:

```text
A generic New Mexico desert road at night, distant vehicle lights, no identifiable base signs or invented location evidence, cinematic muted horizon. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a13

**Cảnh tiếp xúc từ xa** — `a13-distant-encounter-sit.png`

Prompt tạo ảnh:

```text
An imagined distant night-time desert encounter, a wide 35mm environmental composition. The same alien from the newly approved a17 portrait sits quietly on the ground in the right half of the frame, small within the landscape. Preserve the same head silhouette, gray-green skin and mature thin body proportions; do not exaggerate facial details beyond what this camera distance would resolve. A weak off-camera vehicle lamp from the left creates believable contact shadow and a small patch of illumination on sand and stones. Sparse indistinct scattered debris remains secondary and out of focus. No identifiable spacecraft design, bodies, readable military markings, searchlights or supernatural glow.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

## a14

**Túi y tế** — `a14-medical-bag.png`

Prompt tạo ảnh:

```text
Photorealistic live-action prop photograph: a small plain worn dark-brown leather medical satchel with a rigid hinged top frame, a box-shaped body, two short stitched leather handles and a simple dull metal clasp. It suggests an older civilian medical bag without claiming to reproduce a specific verified military issue model. Set it directly on compacted sandy desert soil in the lower-left foreground, centered near x=0.36, y=0.68. The leather has visible irregular grain, stitched seams, realistic folds at the base and handle joints, modest scuffed edges and a light uneven dust deposit. The bag has believable weight: its base sits flat with slight compression and a narrow contact shadow, a few grains of sand against the edge. One weak off-camera flashlight from upper-left casts a physically consistent shadow onto the same ground; restrained reflected fill reveals the dark leather without making it glow. A 50mm lens look, the bag and nearby ground in focus, the night-time desert background softly out of focus, wide dark negative space above. Natural dark brown, charcoal and dusty earth colors, fine restrained film grain and believable exposure. No travel duffel, cylindrical sports bag, long shoulder strap, rolling luggage, giant modern zipper, shiny synthetic leather, pristine showroom product, illustration, 3D render, plastic toy, dramatic neon rim light, medical cross, military emblem, label, readable text, hands, wounds or watermark. Landscape 16:9. This is a staged illustrative prop, not a documented Roswell artifact.
```

## a15

**Hành lang căn cứ minh họa** — `a15-base-corridor.png`

Prompt tạo ảnh:

```text
An anonymous sparse 1940s institutional corridor with one dim doorway, no official signs, no real-world base reconstruction claim, low contrast light. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## a16

**Hai ghế đối diện, góc ngang** — `a16-facing-chairs-side.png`

Prompt tạo ảnh:

```text
A side view of two plain wooden chairs facing one another in exactly the same room and lighting as the newly approved a01 image. An anonymous adult female flight nurse in a plain restrained 1940s-style uniform, shown from behind or in indistinct profile with her face unidentifiable, no readable insignia or logos listens on the left, the alien from the newly approved a17 portrait sits on the right. Preserve its elongated head, angular facial profile, subdued nose and closed mouth crease, textured gray-green skin and long neck folds. Its slender hands rest naturally with three distinct digits each; the feet are grounded. Both figures are quiet and still, no touching and no readable documents. A 50mm normal-lens look at seated eye height, restrained focus falloff, physically consistent shadows from one soft source high to camera-left. Match the established chairs, wardrobe and character scale rather than redesigning them.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

## a17

**Chân dung Airl — ảnh chuẩn tạo hình** — `a17-airl-portrait.png`

Prompt tạo ảnh:

```text
A restrained near-frontal head-and-upper-chest portrait of the same alien as the user-supplied close-up reference, turned only 10 to 15 degrees. Include the full crown of the tall head, neck, collarbones and upper shoulders; hands completely outside the frame. Place the face slightly right of center around x=0.63, with dark negative space on the left for later graphics. Near-black physical background. A single large soft source above and to camera left reveals the orbital folds, mottled forehead, cheek contours and neck texture, with a small weak reflected fill from below. An 85mm portrait-lens look, moderate depth of field with both eyes and the facial skin in focus. Serious, quiet, physically present, not a beauty portrait.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

## a18

**Airl ngồi toàn thân** — `a18-airl-seated.png`

Prompt tạo ảnh:

```text
A full-body live-action view of the alien from the newly approved a17 portrait seated in a plain adult-size wooden chair in the same interview room. Preserve the identical elongated head, angular face, glossy black almond eyes and finely textured muted gray-green skin. The ribcage is narrow and the abdomen lean rather than rounded like a toddler; collarbones and joints are subtly visible without grotesque emaciation. The feet rest on the floor and carry weight; the forearms rest lightly on the thighs with hands visible and fingers naturally separated. Exactly three visible digits per hand and per foot, with coherent joints and realistic contact shadows. A 50mm lens at seated chest height, full head, hands and feet inside frame, single soft side light, no posing, height ruler, medical scan or examination props.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

## a19

**Bàn tay ba ngón** — `a19-three-digit-hand.png`

Prompt tạo ảnh:

```text
A photographic macro close-up of a single alien hand and the beginning of its thin wrist resting on a dark worn wooden tabletop. Use the newly approved a17 alien portrait as the skin and anatomy reference. Exactly THREE separate elongated articulated digits TOTAL, each entire digit and fingertip visible, no additional thumb or hidden fourth finger. Arrange the fingers loosely separated so the count is unmistakable. Muted cool gray-green skin with fine pores, tiny irregular mottling, subtle shallow veins, delicate wrinkles across the knuckles and believable skin compression against the table. Slim nonhuman joints, nails inconspicuous, not a pink human hand. A soft light from upper camera-left reveals the skin texture and a small contact shadow; moderate macro depth of field keeps all three fingertips readable. Physically present organic tissue rather than glossy plastic, smooth vinyl, a sculpted toy or a 3D game asset. No X-ray, diagram, injury, extra limbs, logo, writing or watermark; landscape 16:9, an imagined reconstruction rather than a specimen photograph.
```

## a20

**Trái Đất trong đêm** — `a20-earth-night-concept.png`

Prompt tạo ảnh:

```text
A distant stylized Earth at night in mostly empty black space, no spacecraft, no radar contacts, no overlays, a conceptual backdrop rather than a surveillance image. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

## c01

**Máy quay tiến vào phòng đối thoại** — `c01-silent-room.mp4`

Ảnh tham chiếu / khung hình đầu:

```text
A wide eye-level live-action view of a plain dim 1940s-style interview room, two simple full-size wooden chairs facing each other, An anonymous adult female flight nurse in a plain restrained 1940s-style uniform, shown from behind or in indistinct profile with her face unidentifiable, no readable insignia or logos seated on the left, and the alien seated on the right. Use the newly approved a17 portrait as the strict alien identity reference, alongside the user-supplied close-up. Preserve a large open gap between the two chairs for later diagram overlays. The nurse's normal adult size establishes the alien's short stature without infant-like proportions. A single soft practical source from high camera-left lights both subjects and the room consistently; chair feet meet the floor, hands rest naturally, subtle body weight in the seat and contact shadows beneath both chairs. A 35mm lens look, enough depth of field to keep the two figures materially believable. No medical examination equipment, no legible papers or official emblems.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

Prompt chuyển động:

```text
Use the newly approved a01 image as the exact first frame; its alien must already match the newly approved a17 portrait. Six seconds, one continuous almost imperceptible camera push toward the space between the two chairs. Preserve facial identity, head proportions, fine mottled skin texture, uniform, chairs, practical light direction and floor contact shadows across every frame. Both seated figures remain still. No blinking, talking, lip movement, head turns, invented gestures, face morphing, skin smoothing, CGI restyling, new objects, cuts, text, logo or watermark. Landscape 16:9; no generated speech or music.
```

## c02

**Máy quay tiến về bưu kiện** — `c02-parcel-reveal.mp4`

Ảnh tham chiếu / khung hình đầu:

```text
Plain already-open unmarked brown paper parcel on a dark desk beside a folded letter, ivory paper, lamplight, no address, postage, readable text or military seal, parcel low in frame. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

Prompt chuyển động:

```text
A single slow camera push toward the already-open unmarked parcel. Papers and objects stay still; no hands enter. Six seconds, one continuous shot, 16:9, no text, no watermark.
```

## c03

**Máy quay trôi trên đường đêm** — `c03-night-road.mp4`

Ảnh tham chiếu / khung hình đầu:

```text
A generic New Mexico desert road at night, distant vehicle lights, no identifiable base signs or invented location evidence, cinematic muted horizon. Cinematic archival-inspired reconstruction, charcoal shadows, warm ivory paper, restrained pale radar-green rim light, fine film grain, no fake archival border, 16:9, no text, no logos, no watermark.
```

Prompt chuyển động:

```text
One slow forward camera drift along the empty road. No cuts, no new vehicles or signs appear. Six seconds, one continuous shot, 16:9, no text, no watermark.
```

## c04

**Máy quay tiến về mặt Airl** — `c04-airl-close.mp4`

Ảnh tham chiếu / khung hình đầu:

```text
A restrained near-frontal head-and-upper-chest portrait of the same alien as the user-supplied close-up reference, turned only 10 to 15 degrees. Include the full crown of the tall head, neck, collarbones and upper shoulders; hands completely outside the frame. Place the face slightly right of center around x=0.63, with dark negative space on the left for later graphics. Near-black physical background. A single large soft source above and to camera left reveals the orbital folds, mottled forehead, cheek contours and neck texture, with a small weak reflected fill from below. An 85mm portrait-lens look, moderate depth of field with both eyes and the facial skin in focus. Serious, quiet, physically present, not a beauty portrait.

Use the separately attached close-up alien image supplied by the user as the appearance reference, not the screenshot of the old image gallery. Preserve the reference head silhouette and facial proportions: a tall enlarged cranium, a narrow angular lower face tapering to a small chin, pronounced orbital contours and cheekbones, large oblique almond-shaped glossy black eyes with small irregular environmental reflections, no visible eye whites, no external ears or hair. Match the very shallow nasal structure with tiny nostril-like depressions and the faint thin closed mouth crease visible in that reference; keep these understated and completely still. The skin is muted cool gray-green with uneven pigmentation, fine mottling, tiny pores, subtle shallow veins, fine wrinkles around the eye sockets and temples, and natural folds on the long slender neck. Skin has a mostly matte, slightly translucent organic response to light; only the eyes have a wet sheen. It must feel like a physically present nonhuman organism with weight and anatomy, with subtle natural asymmetry and an unreadable, serious expression.

The nonhuman body is approximately 1.2 meters tall, with a narrow ribcage, restrained visible collarbones, bony shoulders, a long thin neck, slender elongated limbs and low muscle mass. This is a mature nonhuman entity, not a human infant or a cute toddler. Exactly three long articulated digits in total on each visible hand, no additional thumb; exactly three digits on each visible foot. Keep the anatomy coherent, non-graphic and unsexualized; no human genital anatomy, wounds, exposed organs or excessive emaciation.

Photorealistic live-action cinematic reconstruction with believable practical creature-effects realism, photographed in a real physical environment. Use one motivated soft light source, physically consistent shadows, subtle reflected fill and grounded contact shadows; preserve fine surface detail without oversharpening. Restrained cool gray-green skin, charcoal surroundings and muted warm practical light where present; no luminous green rim lighting. Fine restrained film grain, natural contrast and plausible lens depth of field. Do not copy any logo, video play button, player controls, border or caption from the reference. Avoid a cartoon, animation, game character, stylized 3D render, toy, collectible, smooth vinyl, glossy plastic, rubber mannequin, doll eyes, oversized round baby head, cute expression, glowing eyes, glowing skin, fantasy armor or a horror-monster redesign. Landscape 16:9, no text, no logos, no watermark. This is an imagined scene, not an authentic historical photograph.
```

Prompt chuyển động:

```text
Use the newly approved a17 portrait as the exact first frame and identity anchor. Six seconds, a single very slow camera push toward the stationary face. Keep the same tall cranium, angular cheeks, gray-green skin pores and mottling, eye-socket folds, neck creases, faint shallow nose and thin closed mouth crease. Preserve the original light and small natural eye reflections; the eyes remain open and the mouth stays closed. No blink, eye rotation, lip movement, breathing animation, head turn, smile, face morphing, glossy plastic smoothing, added anatomy or changing skin color. No cuts, player overlay, logo, text or watermark, landscape 16:9; no generated speech or music.
```
