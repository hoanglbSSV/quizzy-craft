# Prompt ảnh AI — Video 1 (Fosa de las Marianas)

Dùng cho Midjourney / Flux / Imagen / ChatGPT image. Prompt viết tiếng Anh. Tất cả ảnh: **ngang 16:9, không chữ, không logo**, tối và nhiều khoảng trống để tôi pan/zoom chậm và đặt đồ họa.
Tên file đặt đúng theo tiêu đề từng mục (ví dụ `v08-cameron-esfera.png`); tạm để trong `Video 1/source/`.

## Khối phong cách (dán cuối MỌI prompt)

```
cinematic, photorealistic, near-black deep ocean palette, teal and indigo shadows, very low key lighting, subtle film grain, volumetric haze, high contrast, shallow depth of field, no text, no watermark, no logo, 16:9
```

Midjourney thêm: `--ar 16:9 --style raw --v 7` (đổi theo phiên bản bạn có).
Negative (nếu công cụ có ô riêng): `text, letters, watermark, logo, cartoon, bright colors, cluttered, extra limbs, deformed hands, recognizable celebrity face`.

## Ảnh cần tạo (theo thứ tự ưu tiên)

### v02-ventana-agrietada (hook, kính nứt) — ĐÃ CÓ, prompt giữ để tạo lại nếu cần
```
Inside the cramped steel crew sphere of a 1960 deep-sea bathyscaphe, seen from behind the shoulders of two men in dark clothing, a small thick round window with a single thin hairline crack spreading across the glass, faint blue-green water light coming through, dim amber glow from old analog gauges, rivets and curved steel walls, claustrophobic, tense silence
```
Biến thể: thêm `extreme close-up of the cracked window, light refracting through the crack` (dùng cho v22 lúc nhắc lại tiếng nứt).
Lưu ý: để hai người **quay lưng / chỉ là bóng**, không cần mặt.

### v08-cameron-esfera (khoang cầu một người)
```
A tiny spherical submersible cockpit barely over one meter wide, a lone man curled up with knees bent among glowing small screens and cables, seen mostly as a silhouette from behind, cold blue light from the monitors, tight cramped space, loneliness and pressure
```
Lưu ý: bóng người, không mô phỏng gương mặt người thật (tránh giống Cameron).

### v16-columna-1 / 2 / 3 (cột nước tối dần) — 3 biến thể a, b, c
Biến thể a = `v16-columna-1` (200 m, còn chút sáng):
```
Open ocean seen from underwater, a faint beam of dim blue light from far above fading into darkness below, floating particles, vast empty water, calm and eerie
```
Biến thể b = `v16-columna-2` (1.000 m, gần như đen):
```
Deep ocean almost completely black, only a very faint teal glow far above, drifting marine snow particles, tiny specks catching the light, immense emptiness
```
Biến thể c = `v16-columna-3` (hadal, đen tuyệt đối):
```
Pure black abyss with only sparse drifting white specks of marine snow, a barely visible gradient of dark indigo, sense of infinite depth, minimal
```

### v30-sombra-megalodon (bóng cá mập)
```
A colossal shark silhouette far away in dark murky water, only a vague massive shadow outlined against faint blue haze, no visible details, no teeth shown, sense of immense scale and mystery, vast empty ocean around it
```
Lưu ý: chỉ là bóng, **đừng cho thấy quái vật rõ** (kịch bản đang bác bỏ truyền thuyết).

### v33-pez-caracol (chỉ khi không tìm được ảnh thật)
```
A small translucent pale snailfish with a soft gelatinous body and delicate fins, swimming slowly above fine pale seafloor sediment in total darkness, lit by a single soft submersible light from the side, visible faint internal structure, ghostly, scientific documentary look
```

### v36-xenofioforo (chỉ khi không tìm được ảnh thật)
```
A pale sponge-like single-celled organism the size of a hand resting on dark fine seafloor sediment, irregular folded sandy texture, lit by a submersible spotlight from one side, deep-sea documentary photo, quiet and alien
```

### v43-fondo-vacio (câu hỏi cuối)
```
Empty flat deep seafloor of pale fine sediment stretching into darkness, a single tiny distant light source in the far background, vast negative space, silence, wide shot
```

### v04-esfera-sola (tùy chọn)
```
A small steel sphere submersible hanging alone in black water, tiny against the vast darkness, a single warm light glowing from its small window, faint particles drifting, extreme wide shot, loneliness
```

## Mẹo
- Tạo 3–4 lượt mỗi prompt, chọn ảnh **tối nhất và ít chi tiết nhất**. Ảnh càng đơn giản thì lỗi AI càng ít lộ khi chạy full HD.
- Nếu ảnh ra sáng quá, tôi chỉnh tối/vignette khi dựng; không cần chạy lại.
- Giữ cùng một công cụ và cùng khối phong cách cho cả bộ để màu đồng nhất với thumbnail hiện có.
- Ảnh trông chân thực do AI tạo: nhớ bật khai báo "altered/synthetic content" khi tải lên YouTube. Trong video, tôi gắn nhãn "Ilustración/Recreación" tự động.
