# WILDE TYPEN — SHORT SCRIPT (SEAMLESS LOOP 28s)

**Chủ đề:** Krähe (Quạ đen & Thí nghiệm ghi thù 17 năm — Univ. of Washington)\
**Định dạng:** YouTube Shorts (9:16, 1080x1920, 60fps)\
**Thời lượng mục tiêu:** 27–29 giây (\~76 từ tiếng Đức, \~500 ký tự)\
**Chi phí ước tính:** \~250 credit ElevenLabs (`eleven_flash_v2_5` / `eleven_turbo_v2_5`)

---

## 1. Cấu hình Audio & Kỹ thuật bắt buộc (Agent Specs)

* **TTS Model:** `eleven_flash_v2_5` hoặc `eleven_turbo_v2_5`
* **Voice Preset:** Stability `40%` | Style `25%` | Speed `1.07x`
* **Seamless Loop (CỰC KỲ QUAN TRỌNG):**
  * Xóa hoàn toàn khoảng lặng đầu/cuối file MP3 bằng FFmpeg.
  * Cắt cụt đuôi video sau đúng **0.10–0.15 giây** kể từ khi dứt âm cuối cùng (`weiter.`).
  * **Zero Outro:** Không fade-out nhạc, không màn hình đen, không lời chào, để câu cuối nối thẳng vào `Genau deshalb...` ở `0:00`.
* **Tỷ lệ hình ảnh:** Tối thiểu **70–80% footage động** (ưu tiên 100% video ở 6 giây đầu và 5 giây cuối). Không dùng ảnh tĩnh đứng yên quá 1.5 giây.
* **Vị trí nguồn (`Quelle:`):** Đẩy sát **mép trái** màn hình (tránh bị cụm nút Like/Comment/Share bên phải của YouTube Shorts che mất).

---

## 2. Lời thoại gốc tiếng Đức (Copy-paste cho ElevenLabs)

```text
Genau deshalb solltest du eine Krähe niemals verärgern. Diese Vögel vergessen dein Gesicht nämlich nicht. Forscher setzten eine gruselige Maske auf und fingen ein paar Krähen kurz ein. Das Ergebnis? Noch siebzehn Jahre später wurde jeder mit dieser Maske sofort aus der Luft attackiert. Das Beste daran: Selbst Krähen, die damals noch gar nicht geboren waren, machten mit. Sie merken sich nicht nur Feinde – sie geben dein Fahndungsfoto einfach an ihre Kinder weiter.
```

---

## 3. Bảng phân cảnh chi tiết (Scene-by-Scene)

| Mốc giây | Lời thoại (`de-DE`) | Hình ảnh / Stock Keywords / GSAP Overlay | Audio & SFX |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:03** | **Genau deshalb solltest du eine Krähe niemals verärgern.** | **Clip 1 (0–1.5s):** Cận cảnh quạ đen mở mỏ kêu (`crow calling closeup`, `raven closeup`). GSAP zoom nhanh `100% → 115%` + rung khung hình nhẹ.<br>**Overlay chữ to giữa màn hình:** `NIEMALS VERÄRGERN!` (màu trắng/đỏ, viền đen dày). | **`0:00`:** Đập SFX tiếng quạ kêu gắt (`KRÄH!`) + bass thump nhẹ. Nhạc nền tiết tấu nhanh vào ngay. |
| **0:03 – 0:09** | **Diese Vögel vergessen dein Gesicht nämlich nicht. Forscher setzten eine gruselige Maske auf und fingen ein paar Krähen kurz ein.** | **Clip 2 (3–5s):** Quạ nhìn chằm chằm (`black bird staring`). Thêm đồ họa **GSAP HUD quét khuôn mặt màu đỏ**.<br>**Clip 3 (5–7s):** Người đeo mặt nạ / bóng người đi trên phố (`creepy mask person`, `person walking street`).<br>**Clip 4 (7–9s):** Quạ vỗ cánh bay loạn (`crow flying`, `flock of crows`).<br>**Text mép trái dưới:** `Quelle: Univ. of Washington` | SFX tiếng *beep-beep* quét nhận diện khuôn mặt khi HUD xuất hiện. |
| **0:09 – 0:15** | **Das Ergebnis? Noch siebzehn Jahre später wurde jeder mit dieser Maske sofort aus der Luft attackiert.** | **Clip 5 (9–12s):** Đàn quạ đậu kín cành cây/dây điện (`crows on wire`, `crows tree`). Đè **GSAP Counter nhảy số nhanh `1 → 17 JAHRE`**.<br>**Clip 6 (12–15s):** Cảnh quạ sà xuống / lao từ trên cao (`crow diving`, `bird attacking air`). | SFX tiếng lật lịch / đồng hồ tua nhanh khớp với bộ đếm `17 JAHRE`. |
| **0:15 – 0:21** | **Das Beste daran: Selbst Krähen, die damals noch gar nicht geboren waren, machten mit.** | **Clip 7 (15–18s):** Cận mặt 2 con quạ quay đầu nhìn nhau (`two crows looking`).<br>**Clip 8 (18–21s):** Cả đàn quạ bay rợp trời theo cùng một hướng (`flock of crows flying`). | **NGẮT TRẮNG NHẠC `0.35s`** ngay sau chữ `Das Beste daran:`, thả nhạc quay lại đúng nhịp chữ `machten mit`. |
| **0:21 – 0:28** | **Sie merken sich nicht nur Feinde – sie geben dein Fahndungsfoto einfach an ihre Kinder weiter.** | **Clip 9 (21–24.5s):** Hiệu ứng **GSAP đóng dấu đỏ `GESUCHT`** (Truy nã) đập mạnh lên khung hình.<br>**Clip 10 (24.5–28s):** Ảnh/clip quạ con trên tổ (`baby crows nest`), sau đó cắt nhanh về cận mắt quạ đen zoom sát. **Cắt cụt sau `0.1s`** để nối thẳng về `0:00`. | SFX tiếng đóng dấu *THUMP* đúng chữ `Fahndungsfoto`. **Không fade-out nhạc.** |

---

## 4. Metadata xuất bản (YouTube Studio)

* **Title:** `Leg dich NIEMALS mit einer Krähe an… 🐦‍⬛`
* **Tags / Hashtags (Mô tả):** `#wildeTypen #krähe #tierfakten #fakten #shorts`
* **Pinned Comment (Ghim ngay sau khi đăng):**

  > `Ganz ehrlich: Hast du schon mal eine Krähe geärgert – oder fütterst du sie lieber vorsichtshalber mit Nüssen? 👇`