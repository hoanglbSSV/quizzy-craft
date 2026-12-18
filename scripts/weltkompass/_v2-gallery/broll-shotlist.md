# B-roll shotlist – WeltKompass v2 – Katalog der Bausteine

> Sinh tự động bởi `node documentary/tools/doc.mjs lists scripts/weltkompass/_v2-gallery/episode.json` – sửa trong episode.json (khối `broll` của asset) rồi chạy lại.

6 clip. Tìm trên [Pexels Videos](https://www.pexels.com/videos/) bằng từ khoá tiếng Anh dưới đây, tải bản **≥ 1920×1080 ngang** (chọn HD/4K), lưu **đúng tên file**.
Yêu cầu chung: không chữ/logo/watermark cháy trong hình; không cắt cảnh trong clip; máy quay ổn định hoặc chuyển động chậm; đúng địa điểm nếu ghi rõ.
Mỗi clip chỉ dùng cho một shot (không dùng lại). Clip có thể dài hơn – thời lượng tối thiểu tính theo shot + 1 giây đệm.

Tải xong: `node documentary/tools/broll.mjs ingest scripts/weltkompass/_v2-gallery/episode.json` (kiểm độ phân giải, chuẩn hoá H.264, báo clip còn thiếu).
Nên ghi link trang Pexels vào `images/documentary/wk-v2-gallery/broll/sources.txt`, mỗi dòng `<tên file đã tải> <link>` – ingest ghi link vào broll-report.md để làm sổ nguồn.

**Đã có 5/6.**

### s01 → `images/documentary/iceland-45-fakten/waterfall.mp4` · ≥ 8 s ✅
- **Lời (DE):** „Kapitel eins. Feuer und Eis.“
- **Tìm trên Pexels:** `Gullfoss waterfall Iceland` · `glacial river waterfall canyon`
- **Phải thấy:** Wasserfall in Schlucht, Weitwinkel
- **Tránh:** Menschen im Vordergrund, Text

### s02 → `images/documentary/iceland-45-fakten/strokkur.mp4` · ≥ 7 s ✅
- **Lời (DE):** „Ein Geysir bricht aus, alle paar Minuten.“
- **Tìm trên Pexels:** `geyser eruption Iceland` · `Strokkur geyser`
- **Phải thấy:** Geysir bricht aus, Dampf
- **Tránh:** Hochformat

### s03 → `images/documentary/iceland-45-fakten/lava.mp4` · ≥ 8 s ✅
- **Lời (DE):** „Rund neunzig Prozent der häuslichen Raumheizung stammen aus Erdwärme.“
- **Tìm trên Pexels:** `lava flow eruption night` · `volcano fissure eruption`
- **Phải thấy:** fließende Lava
- **Tránh:** Hawaii-Strände, Text

### s04 → `images/documentary/iceland-45-fakten/thingvellir-clip.mp4` · ≥ 8 s ✅
- **Lời (DE):** „Bei Krafla liegt das Lavafeld noch offen an der Oberfläche.“
- **Tìm trên Pexels:** `Thingvellir rift valley` · `Iceland rift valley panorama`
- **Phải thấy:** Grabenbruch, Felswände
- **Tránh:** Text, Drohnen-Logo

### s07 → `images/documentary/iceland-45-fakten/puffin-clip.mp4` · ≥ 6 s ✅
- **Lời (DE):** „An den Klippen brüten Papageitaucher.“
- **Tìm trên Pexels:** `Atlantic puffin cliff` · `puffins Iceland coast`
- **Phải thấy:** Papageitaucher am Felsen
- **Tránh:** Zoo, Gehege

### s11 → `images/documentary/wk-v2-gallery/broll/s11.mp4` · ≥ 8 s
- **Lời (DE):** „Am Hafen beginnt der Tag früh.“
- **Tìm trên Pexels:** `Reykjavik harbor aerial` · `Reykjavik old harbour boats`
- **Phải thấy:** Hafen von Reykjavík, Boote, Stadt im Hintergrund
- **Tránh:** Kreuzfahrtschiff-Werbung, Text
- **Ghi chú:** Demo: clip chưa có → placeholder + báo thiếu trong ingest
