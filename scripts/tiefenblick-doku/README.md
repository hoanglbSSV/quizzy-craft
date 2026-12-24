# Tiefenblick Doku (`@TiefenblickDokuDE`) — Hồ sơ kênh & Quy chuẩn vận hành

- **Tên kênh:** `Tiefenblick Doku`
- **Handle:** `@TiefenblickDokuDE` (`https://www.youtube.com/@TiefenblickDokuDE`)
- **Channel ID:** `UCXLOStaF3-wMKyhRhrdkd7w` *(chuyển đổi sạch từ xác kênh đã mở đủ 3/3 bậc Feature Eligibility · Advanced ngày 24/12/2026)*
- **Thị trường & ngôn ngữ:** DACH (`Germany`, Hochdeutsch `de-DE`, xưng `du`) · Category: `Education`
- **Tệp khán giả lõi:** Nam giới Đức `35–65+` xem trên TV phòng khách & mobile, yêu thích tư liệu thật 100%, nhịp điềm tĩnh kiểu ARTE / ZDF Terra X, hài khô tinh tế, **0% AI giật gân**.

---

## 1. Định vị 3 trụ cột (Tách ranh giới tuyệt đối với `WeltKompass`)

| Kênh | Lãnh thổ nội dung |
| :--- | :--- |
| **WeltKompass** | Địa lý · Đất nước · Nghịch lý xã hội/đời sống (*Island, Japan, Schweiz, Finnland…*) |
| **Tiefenblick Doku** | **1) Siêu công trình & Kỹ thuật cực hạn** (*Megaprojekte, cầu/hầm/đập/giàn khoan*) · **2) Lịch sử cận đại thế kỷ 20–21 ít người biết** (*Zeitgeschichte, Chiến tranh Lạnh hạ tầng/khoa học*) · **3) Sự thật kỹ thuật/lịch sử bất ngờ 100% có bằng chứng thật** |

---

## 2. Quy chuẩn sản xuất & Lịch đăng

- **Định dạng:** **Long-form thuần 100%** (`10–14 phút`, `32–35 cue`, `~1.500–1.700 từ` tiếng Đức) — **0 Shorts** trong ít nhất 6–8 tập đầu để khóa sạch tệp khán giả Long-form TV/Browse DACH.
- **Cấu trúc kịch bản:** `1 Nghịch lý – 4 Chương` + **Luật 60–90 giây** + **Mỏ neo nước Đức (*DACH-Anker*)** + **Mặt tối trung thực ở Chương 4** (áp dụng đầy đủ quy chuẩn tại `.claude/skills/write-youtube-script/weltkompass.md`).
- **Voiceover SSOT:** [voice.json](voice.json) — **Joerg** (`4LGl9vcIlBA26XGSPOpo`, bắt buộc `eleven_multilingual_v2`, `speed: 0.98`, `stability: 0.50`). Viết số bằng chữ tiếng Đức trong `script.md`, đổi lại chữ số chuẩn Duden trong `.de.srt`.
- **Nhạc nền chuẩn kênh (Công thức SSOT — tách hẳn khỏi *WeltKompass*):**
  - **CẤM tuyệt đối** dùng lại nhạc địa lý/du ký nhẹ (`greenrocketaudio-real-life-612733.mp3`, `flow-of-curiosity-115695.mp3`) của *WeltKompass*, nhạc hài pizzicato của *Wilde Typen*, hoặc nhạc kinh dị nặng gây mệt tai trên TV.
  - **Tiêu chí chọn bài mới (nếu tìm thêm trên Pixabay / YouTube Audio Library):**
    1. **Khớp 3 trụ cột kênh:** Tông *modern engineering / historical documentary* kiểu ARTE / ZDF Terra X — sâu lắng, trang nghiêm, dàn dây trầm + pulse nhẹ có sức nặng kỹ thuật/lịch sử, không trống đập gắt.
    2. **Sạch bản quyền tuyệt đối:** Bắt buộc kiểm tra trên trang bài nhạc Pixabay `hasYoutubeContentId: false` (không có icon khiên Content ID), non-AI (`Authentic`), dài `≥ 2:00` (lý tưởng `3:30–4:30` để lặp ít và nối vòng mượt trong tập `10–14 phút`).
    3. **Nghe duyệt bằng tai thật** ít nhất 90 giây đầu + đoạn cuối trước khi đưa vào `episode.json`.
  - **Công thức mix chuẩn (khớp `tools/render.mjs`):**
    - Quy đổi độ lớn theo `mean_volume` của track (`-19 dB` → `volume: 0.26`; `-15 dB` → `volume: 0.17`; `-11 dB` → `volume: 0.12`), luôn giữ `filter: "highpass=f=40"`, `fadeIn: 1.5`, `fadeOut: 3.0`, `duck: { threshold: 0.04, ratio: 3.2, attack: 25, release: 700 }`, `targetLufs: -16`.
  - **Kho nhạc sạch đã duyệt của kênh tại `audio/tiefenblick-doku/`:**
    - **Chính (lịch sử · siêu công trình · Chiến tranh Lạnh):** `delosound-history-historical-music-442837.mp3` (*History Historical Music* — DELOSound, `4:03`, `mean -19.2 dB`, `volume: 0.26`, `hasYoutubeContentId: false`, [Pixabay](https://pixabay.com/music/main-title-history-historical-music-442837/)).
    - **Phụ (phân tích kỹ thuật trầm · chiêm nghiệm):** `miromaxmusic-documentary-510200.mp3` (*Documentary* — MiroMaxMusic, `4:04`, `mean -14.7 dB`, `volume: ~0.17`, `hasYoutubeContentId: false`, [Pixabay](https://pixabay.com/music/ambient-documentary-510200/)).
- **Tư liệu:** 100% ảnh/video thật (Wikimedia Commons, Archive.org PD, NASA/ESA, GFZ, Pixabay) — **cấm từ khóa/cảnh chiến tranh máu me nhạy cảm BKT**.
- **Nhận diện thương hiệu:** [branding/avatar.png](branding/avatar.png) (`800×800`) · [branding/banner.png](branding/banner.png) (`2560×1440`, màu `#0C121B` · `#F8FAFD` · `#F0B840`, font `Montserrat` + `Barlow Condensed`).
- **Lịch đăng cố định:** **Chủ Nhật · `22:30` VN (đông) / `21:30` VN (hè)** (`16:30 CET/CEST` Đức) — `7 ngày/tập`, lệch hoàn toàn với *Wilde Typen Long* và *WeltKompass*.
- **Kỷ luật bảo vệ seed:**
  - Chờ đủ **48 giờ** sau khi đổi tên/Avatar/Banner (`24/12 · 13:49` → an toàn từ **`26/12 · 14:00`** trở đi; lịch Public đẹp nhất cho EP01: **Chủ Nhật `27/12/2026 · 22:30 VN`**).
  - **CẤM** tự mở link public từ IP Việt Nam hoặc gửi link qua Zalo.

---

## 3. Quy trình 2 pha bắt buộc (Draft → Adversarial Review)

Để tránh lỗi "tự viết tự duyệt", mọi tập mới của **Tiefenblick Doku** bắt buộc tách bạch **2 pha** trước khi tạo VO ElevenLabs hoặc chốt đăng:

1. **Pha 1 · Bản nháp (Draft):** Viết trọn `script.md` + `brief.md` và dựng/render bản nháp HTML → PNG thumbnail (`tools/thumbnail.mjs`).
2. **Pha 2 · Adversarial Review (Bắt buộc — đọc lại như khán giả DACH khó tính):** Soi độc lập **3 hạng mục cứng**:
   - **Mâu thuẫn số liệu & logic giữa các cue:** Đối chiếu chéo mọi con số, đơn vị mét/°C, niên độ từ Hook tới câu kết; không tự mâu thuẫn giữa các chương và không lặp nguyên văn tiêu đề lên chữ lớn thumbnail.
   - **Chữ / logo / màu giả lọt trong ảnh gốc thumbnail:** Soi kỹ biển hiệu, địa điểm trong ảnh thật và độ tự nhiên của màu ảnh (cấm xoay hue giả tạo kiểu `hue-rotate(192deg)` làm biến màu vật liệu thật; cấm ảnh sai địa danh).
   - **Độ đọc thật trên `_preview.png` cỡ `168×94`:** Mở xem trực tiếp bản preview `168×94` (có hộp thời lượng); loại bỏ mọi tag chữ nhỏ bị nhòe (`<30px`), tránh lặp chữ giữa các badge và giữ sạch tuyệt đối góc dưới phải (`x: 960–1280, y: 540–720`).

---

## 4. Lộ trình 5 tập đầu dự kiến

1. **EP01 (`kola-bohrung` — Đã chốt kịch bản):** *Warum die Menschheit bei 12.262 Metern Tiefe aufgeben musste* (Kola SG-3 `12.262 m` + KTB Windischeschenbach Bayern `9.101 m`) → [script.md](kola-bohrung/script.md) · [brief.md](kola-bohrung/brief.md).
2. **EP02 (Đề xuất):** *Fehmarnbelttunnel* — 18 km hầm dìm lớn nhất thế giới Đức ↔ Đan Mạch (nỗi đau hạ tầng/thủ tục Đức).
3. **EP03 (Đề xuất):** *Troll A* — 1,2 triệu tấn bê tông cao 472 m kéo nổi 7 ngày qua biển Bắc.
4. **EP04 (Đề xuất):** *Atlantropa* — Kế hoạch có thật của kiến trúc sư München rút cạn Địa Trung Hải (1928–1952).
5. **EP05 (Đề xuất):** *Project Azorian / Glomar Explorer* — Con tàu giả khai thác mỏ biển sâu gắp vật thể từ độ sâu 5.000 m (1974).
