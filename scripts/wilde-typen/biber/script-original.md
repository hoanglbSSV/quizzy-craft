# WILDE TYPEN — SHORT: DER BIBER (FORMAT A)

* **Kênh:** Wilde Typen (`de-DE` — Thị trường DACH)
* **Format:** Format A (*1 câu chuyện khoa học thật / hành vi thông minh hài khô*, `~24.5–25.5 giây`, **`61 từ` thực đọc** + đuôi hình động SSOT `+0.60s` + fade-out mượt `0.45s`)
* **Voice:** Theo chuẩn SSOT (`scripts/wilde-typen/voice.json` — Joerg, fallback George, bắt buộc `eleven_multilingual_v2`)
* **Lịch đăng gợi ý:** **`26/12/2026 · 22:30 VN`** (`16:30 CET` Đức mùa đông — gắn `Related Video` trỏ về **Long EP02 *Nilpferd*** chỉ khi tập Long EP02 đã **Public** trước đó; nếu Long EP02 chưa Public thì trỏ về Orca Long #1 `q_89OF34bSk`!)

## 1. Creative Packaging (Nháp)
* **Title A/B (≤ 50 ký tự):**
  * Option A: `Dieses Geräusch macht jeden Biber wahnsinnig 🦫🔊` *(49 ký tự)*
  * Option B: `Warum Biber sogar Lautsprecher vergraben 😳🦫` *(45 ký tự)*
* **Thumbnail 9:16 (100% ảnh thật, khung sáng rõ ngoài trời):** Ảnh cận mặt hải ly sắc nét đang gặm cành cây lộ rõ cặp răng cửa màu cam nổi bật trên nền sông/cỏ nắng sáng (nhận diện `< 0.5s`, 0% cảnh tối mờ) · Chữ 1/4 trên: `EIN GERÄUSCH` (Trắng `#FFFFFF`) / `REICHT AUS!` (Vàng `#FFD600`, viền đen dày) · Badge giữa-dưới (gọn mobile): `850 M DAMM` *(10 ký tự)*.
* **Pinned Comment (1–2 phương án, không lặp `"Mal ehrlich:"`):**
  * `Der Biber duldet null Lärm am Fluss – wäre der bei uns im deutschen Ordnungsamt direkt Abteilungsleiter? 👇`
  * `Orange Eisenzähne und 850-Meter-Dämme: Hättest du gedacht, dass ein einfacher Lautsprecher ihn so triggert?`

## 2. Lời thoại Full (`de-DE` — đúng **`61 từ` thực đọc**, không tính ngoặc `[TTS: ...]`, chuẩn Duden)
> `Dieses Tier kann ein Geräusch absolut nicht ausstehen. Mit eisenhaltigen Zähnen fällt der Biber Bäume – und baut bis zu 850 Meter [TTS: achthundertfünfzig Meter] lange Dämme. Doch sein Gehirn hat einen Reflex: Forscher stellten einen Lautsprecher mit Wasserplätschern auf trockenen Boden. Sofort schleppte er Äste und Schlamm heran – und begrub die Box komplett. Kein Fluss. Kein See. Kein Wasser. Hauptsache, hier herrscht endlich Ruhe.`

*(Kiểm đếm từng từ thực đọc: `8` + `15` + `15` + `12` + `11` = **`61 từ`**, chuẩn vùng vàng Format A `~25s` ở `speed 1.06`. Đã chuẩn hóa giống đại từ `der Biber ... er`, cụm `bis zu 850 Meter lange Dämme` và logic `Kein Wasser ... hier`.)*

## 3. Bảng EDL chi tiết (0% lặp chữ 3 lớp · Khóa Hook ≤ 3.2s)

| Mốc dự kiến | Lời thoại (`de-DE`) | Badge (≤ 13 ký tự) | Chữ nhấn lớn (0% lặp Badge/Thoại) | Yêu cầu Footage THẬT (sáng rõ `0:00`!) | Ghi chú Âm thanh / SFX |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0:00.0–0:03.2` | `Dieses Tier kann ein Geräusch absolut nicht ausstehen.` *(8 từ ≈ 2.75s)* | `DER BIBER` | `OHREN ZU!` | **Cảnh `0:00` sáng rõ 100% (1 shot duy nhất):** Hải ly thật ngồi trên bờ sông nắng sáng, ngoái đầu lắng nghe rồi hành động ngay (nhận diện `< 0.5s`, **cắt thẳng sang cảnh 2 ở `0:03.2`** để chặn cú rơi `0:04–0:06`). | **Đập tiếng nước chảy róc rách thật (`Wasserplätschern`, `0:00.0–0:00.45`)** trước khi VO vào — khớp trực tiếp câu thoại *"kann ein Geräusch absolut nicht ausstehen"*. |
| `0:03.2–0:08.5` | `Mit eisenhaltigen Zähnen fällt der Biber Bäume – und baut bis zu 850 Meter [TTS: achthundertfünfzig Meter] lange Dämme.` *(15 từ ≈ 5.3s)* | `BAUMEISTER` | `AUS DEM ALL!` | Cắt 2 góc thật (`~2.65s/shot`): Cận cặp răng cửa màu cam gặm vỏ cây sắc nét → góc rộng đập gỗ hải ly vắt ngang dòng sông nắng (Cinema Frame `16:9` nền mờ động nếu clip ngang `<1080p`). | Nhạc nền plucky/sneaky (`~116 BPM`, sạch Content ID), `whoosh` mềm khi chuyển sang góc rộng đập. |
| `0:08.5–0:14.0` | `Doch sein Gehirn hat einen Reflex: Forscher stellten einen Lautsprecher mit Wasserplätschern auf trockenen Boden.` *(15 từ ≈ 5.5s)* | `EXPERIMENT` | `NUR EIN TON!` | Cắt 2 góc **100% footage/ảnh thật** (`~2.75s/shot`): Hải ly cảnh giác vểnh tai nhìn chăm chú → footage/ảnh thật loa đặt trên bãi cỏ/đất khô kèm lớp đồ họa sóng âm mảnh (cấm tuyệt đối ảnh/clip AI!). | Chèn nhẹ `~0.6s` tiếng suối róc rách thật dưới cụm `mit Wasserplätschern`. |
| `0:14.0–0:18.4` | `Sofort schleppte er Äste und Schlamm heran – und begrub die Box komplett.` *(12 từ ≈ 4.4s)* | `VOLL-EINSATZ` | `BAUSTELLE!` | Cắt 2 góc **100% footage thật** (`~2.2s/shot`): Hải ly ngoạm cành cây lớn kéo phăng phăng trên bờ → hải ly ôm bùn đất bằng hai chân trước đắp kín mô đất/cành cây (ghép cắt cảnh mượt, không dùng clip AI chôn loa). | Nhịp pizzicato đẩy nhẹ theo tốc độ kéo cành. |
| `0:18.4–0:24.2` | `Kein Fluss. Kein See. Kein Wasser. Hauptsache, hier herrscht endlich Ruhe.` *(11 từ ≈ 4.9s + drop + nhịp 3 dấu chấm)* | `ORDNUNGSAMT` | `STILLGELEGT!` | Cắt 3 góc thật nhanh cho 3 cụm đầu (bãi cỏ khô / mô cành cây đắp kín / mặt hải ly nghiêm túc), rồi giữ 1 cảnh thật hải ly bơi thong dong cực hài lòng giữa mặt hồ phẳng lặng cho câu chốt. | **`[COMEDY_DROP]`:** Dìm nhạc nền `-12 dB` trong `0.35s` ngay sau `Kein Wasser.` rồi nhả cú chốt `Hauptsache, hier herrscht endlich Ruhe.` tỉnh bơ (cấm thêm outro kêu gọi bấm link!). |
| `0:24.2–0:24.8` | *(Đuôi hình động `+0.60s`)* | `ORDNUNGSAMT` *(giữ nguyên)* | — | Tiếp tục chuyển động thật hải ly lướt nhẹ tạo vệt sóng phẳng trên mặt nước sáng tới frame cuối (**cấm freeze-frame**). | **Fade-out mượt `0.45s`** cả nhạc nền & âm nước êm về im lặng hoàn toàn trước `0.05s`. |

## 4. Fact-check & Checklist Agent
* **Nguồn khoa học đã đối chiếu:**
  * Lớp men răng cửa hải ly chứa hàm lượng sắt (*Eisen*) tạo màu cam đậm, siêu cứng và tự mài sắc (*Gordon et al., Science, 2015*).
  * Đập hải ly dài nhất thế giới được ghi nhận tại *Wood Buffalo National Park* (Alberta, Canada) dài khoảng `850 m`, quan sát rõ từ ảnh vệ tinh (*Parks Canada* / *NASA*).
  * Thí nghiệm loa phát tiếng nước chảy trên mặt đất khô của nhà động vật học Thụy Điển **Lars Wilsson (1971)**: âm thanh nước róc rách là kích thích bản năng (*Schlüsselreiz*) khiến hải ly đắp cành cây và bùn phủ kín chiếc loa dù không có dòng nước nào.
* [ ] **CẢNH BÁO CỨNG FOOTAGE (Cảnh 3–4):** Cảnh loa trên đất khô và hải ly đắp cành/bùn bắt buộc dùng **100% footage/ảnh thật ghép cắt cảnh mượt** — **tuyệt đối không sinh ảnh/clip AI cảnh hải ly chôn loa**.
* [ ] **SFX Hook `0:00`:** Dùng tiếng nước chảy róc rách thật (`Wasserplätschern`) để khớp trực tiếp câu thoại mở đầu.
* [ ] **Chặn cú rơi `0:04–0:06`:** Khóa chặt Hook đầu ở đúng `3.2s` (1 shot duy nhất, không kéo dài sang giây 4–5).
* [ ] **0% lặp chữ 3 lớp:** Đã rà từng hàng giữa Badge (`≤ 13 ký tự`), Chữ nhấn lớn (`AUS DEM ALL!`, `STILLGELEGT!`) và Phụ đề (sạch 100% lỗi lặp `endlich`).
* [ ] **Sạch bộ lọc BKT & giữ APV cao:** Không dùng từ nhạy cảm; kết trọn vẹn bằng cú chốt hài khô để kéo Re-watch `100%+`.
* [ ] **Kỹ thuật dựng:** Qua cổng `Candidate Check`, giữ Cinema Frame `16:9` nền mờ động cho clip ngang/`<1080p`, cấm clip AI/ảnh tĩnh đoạn chốt, xuất kèm `out/wilde-typen/biber/biber.de.srt` khớp timeline cuối (giữ chữ số gọn `850 Meter`).
