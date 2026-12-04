# 8 ảnh AI — jellyfish-ufo

Đây là prompt để chủ kênh tạo ảnh bằng công cụ họ chọn. Chưa có ảnh nào được tạo. Không cần tạo clip AI. Asset ID trong manifest là tên file không có đuôi, ví dụ `ai-jellyfish`.

## Cách giữ đồng nhất và giảm số lần tạo

1. Tạo **A02** trước để chọn silhouette duy nhất cho giả thuyết UFO; giữ ảnh làm reference. Đây là thiết kế minh họa, không phải phục dựng xác thực vật thể Alaska/Iraq.
2. Tạo **A06** dựa trên A02 để thử hình dạng trong cảnh giả định. Chỉ tiếp tục khi hai ảnh hợp chất hình; không cần biến chúng giống tư liệu cổ thật.
3. Dùng A02 làm style reference cho A01/A03/A04/A05. Chỉ A06 cần lặp hình dạng của vật thể. A07/A08 là vật thể thông thường có hình dạng độc lập, không ép chúng giống UFO.
4. Tám ảnh là đủ cho bản này. Những lần đổi crop trong manifest không phải yêu cầu tạo thêm ảnh. Không có nhân vật xuất hiện lại cần khóa gương mặt.

File đích đều ở `images/documentary/jellyfish-ufo/`. Ưu tiên 2560×1440 hoặc lớn hơn, 16:9; ảnh chủ thể giữ cách mép ≥12%, chừa phần đáy khoảng 20% cho phụ đề. Không burn-in chữ hoặc nhãn; repo thêm chữ đúng chính tả.

## Style chung — thêm vào cuối mỗi prompt

```text
Cinematic investigative documentary illustration, restrained realism with a subtle editorial painterly finish, charcoal black and slate blue palette, muted warm amber accents, soft atmospheric depth, natural restrained contrast, fine subtle grain, coherent materials, widescreen 16:9 composition, generous negative space, no text, no typography, no watermark, no logo. Not a claimed documentary photograph. No neon science-fiction interface, no laser beams, no gratuitous horror, no excessive lens flare. Keep the bottom fifth visually quiet for captions.
```

### A01 — ai-alaska

- File: `images/documentary/jellyfish-ufo/ai-alaska.png`
- Nhãn: **AI illustration**. Cảnh bối cảnh khái quát, không tái dựng chính xác vị trí nhân chứng.
- Focal point khởi đầu: `[0.5, 0.42]`. Dùng mở/kết và những đoạn nói về quan sát bầu trời.

```text
A broad atmospheric view inspired by a midsummer evening on the outskirts of Anchorage, Alaska. Low spruce treetops along the lower third, distant subdued mountain ridges, lingering cool daylight beneath layered clouds. A faint natural rainbow may be visible, but there is no unidentified object, no aircraft and no person. Quiet unsettled anticipation, believable northern landscape, sky occupies two thirds of the composition. Do not depict an identifiable military base or claim an exact witness viewpoint.
```

### A02 — ai-jellyfish

- File: `images/documentary/jellyfish-ufo/ai-jellyfish.png`
- Nhãn: **AI illustration**. Ảnh master của **thiết kế giả định**.
- Chủ thể gần `[0.55, 0.40]`, chiếm khoảng 25–30% chiều cao, không cắt các dải rủ. Giữ ảnh này làm reference cho A06.

```text
A speculative visual concept of a jellyfish-shaped unidentified aerial silhouette, suspended against an empty overcast slate-blue sky. A compact rounded upper mass, irregular soft-edged dark material, several uneven hanging ribbon-like appendages. It must remain visually ambiguous, without eyes, a face, glowing organs, engines or a recognizable spacecraft hull. Very restrained silver-gray edge light, broad empty sky around the entire silhouette. Present this as an editorial imagination of an unknown shape, not a recreation of a specific sighting. Single coherent silhouette, no extra duplicated objects.
```

### A03 — ai-desk

- File: `images/documentary/jellyfish-ufo/ai-desk.png`
- Nhãn: **AI illustration**. Hồ sơ trang trí, không chứa tài liệu hay con dấu giả.
- Focal point `[0.5, 0.45]`; không có chữ nhỏ cần đọc.

```text
An understated investigator's desk viewed obliquely from above: a blank off-white notebook, a pencil, plain unmarked folders and a small pool of warm desk-lamp light within a dark slate room. No readable writing, no government seals, no red string conspiracy board, no classified stamps, no invented evidence, no recognizable photographs. Use the contrast of empty paper and surrounding shadow to suggest an unanswered question. No people or hands.
```

### A04 — ai-desert

- File: `images/documentary/jellyfish-ufo/ai-desert.png`
- Nhãn: **AI illustration**. Không dùng để chứng minh hình địa họa cụ thể.
- Focal point `[0.5, 0.40]`.

```text
A wide elevated view inspired by the arid coastal desert of southern Peru, muted ochre gravel plains and distant barren ridges beneath a pale cool dawn sky. Ancient landscape atmosphere, stillness and enormous scale. The ground is completely free of recognizable geoglyphs, symbols, alien figures or fabricated archaeological features. This is landscape mood illustration only, not a survey photograph of Nazca.
```

### A05 — ai-cave

- File: `images/documentary/jellyfish-ufo/ai-cave.png`
- Nhãn: **AI illustration**. Hang giả định, không gán di chỉ/quốc gia/niên đại.
- Focal point `[0.52, 0.43]`; giữ vách trống rõ ở giữa.

```text
Interior of a fictional unoccupied rock shelter with a broad naturally textured stone wall, lit by a low soft amber light from outside the frame. Cool deep shadows near the entrance, restrained dusty mineral colors, a contemplative sense of time. Absolutely no cave paintings, inscriptions, artifacts, bones, people or archaeological excavation markers. A quiet empty setting for a clearly hypothetical storytelling sequence, not a real identified heritage site.
```

### A06 — ai-cave-hypothesis

- File: `images/documentary/jellyfish-ufo/ai-cave-hypothesis.png`
- Nhãn bắt buộc: **AI illustration — fictional cave art**.
- Reference A02 cho hình dạng; A05 cho vách đá/chất sáng. Không đặt tên văn hóa hoặc tự thêm niên đại.
- Focal point `[0.52, 0.40]`; motif nằm trọn trong 55% giữa khung.

```text
Create an explicitly imagined concept illustration inside the same fictional rock shelter as the cave reference. On the central stone wall, place one simple stylized red-ochre drawing inspired by the supplied speculative jellyfish silhouette reference: a rounded cap with several hanging irregular lines. Preserve the broad visual motif only; do not simulate a known archaeological painting. Keep the entire image visibly editorial and lightly painterly rather than an evidence photograph. No archaeological labels, no dates, no tribal attribution, no researchers, no newly discovered artifact presentation. The drawing is invented for a thought experiment. No text.
```

### A07 — ai-kite

- File: `images/documentary/jellyfish-ufo/ai-kite.png`
- Nhãn: **AI illustration — kite hypothesis**.
- Focal point `[0.53, 0.38]`. Phải thấy rõ đây là một chiếc diều thông thường, không hình ảnh vật thể đã được nhận dạng ở Alaska.

```text
A conventional large octopus-shaped fabric kite flying above an anonymous open field under an overcast sky. A soft rounded inflated fabric head, long lightweight trailing fabric legs, visible panel seams and one clearly visible tether line descending diagonally toward the ground. No operator is needed in frame. Present the ordinary kite construction clearly, as a possible category of explanation, not as a reconstruction or identification of the Anchorage object. No military base, no rainbow and no dramatic UFO glow.
```

### A08 — ai-balloons

- File: `images/documentary/jellyfish-ufo/ai-balloons.png`
- Nhãn: **AI illustration — balloon hypothesis**.
- Focal point `[0.52, 0.40]`. Giữ dây/ribbon và toàn bộ chùm trong khung.

```text
A small irregular cluster of ordinary reflective party balloons, some fully inflated and some partly deflated, drifting in a neutral gray sky. Several thin ribbons hang beneath them, slightly tangled. Show plausible foil wrinkles and soft reflections, without turning the cluster into a designed creature. Not thermal imagery, not a copy of the Al Taqaddum footage, not an exact reconstruction of any incident. This is a clear explanatory illustration of a balloon-cluster hypothesis. No logos or readable printing.
```

## Kiểm trước khi giao agent

- Đúng tám tên file và đuôi; không phải ảnh preview trong trang công cụ tạo ảnh.
- A02/A06 cùng motif nhưng cả hai vẫn được nhận diện là minh họa; không gọi A06 là “tranh cổ được tìm thấy”.
- A01 không tự xuất hiện UFO; A04 không tự sinh địa họa; A05 không tự sinh tranh vách đá.
- A07 có dây neo/seam để phục vụ giải thích, không dùng nó như chi tiết quan sát được trong clip thật.
- Không dùng AI để chỉnh D01–D08. Nếu cần sửa chỉ sửa ảnh A; giữ nguyên bản tư liệu D.
