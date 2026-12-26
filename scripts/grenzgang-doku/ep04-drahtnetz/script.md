# GRENZGANG DOKU — SHORT #2: HOODIE & DRAHTNETZ IN 50 METERN

* **Kênh:** GRENZGANG DOKU (`de-DE` — Thị trường DACH)
* **Video nguồn:** `2 Ngày 1 đêm săn mật ong rừng già.mp4` (đoạn `03:30 – 05:10`, sẵn khung dọc `9:16`)
* **Thời lượng chuẩn:** **`25.0 giây`** (Zero Outro, chừa đúng **`0.2s`** đuôi âm tròn chữ để loop mượt về `0:00`)
* **Lịch đăng cố định:** `22:30` giờ Việt Nam (\~`16:30` giờ Đức mùa đông), đăng cách Short #1 tối thiểu 1 ngày
* **Con số thực tế đã chốt:** Độ cao **`~50 Meter`** · Giá mật ong rừng: **`800.000 VNĐ/lít ≈ rund 30 Euro pro Liter`**

---

## 1. PACKAGING (Tối ưu Shorts Feed & Tranh luận)

### Title (Chọn 1 trong 2 — dưới 50 ký tự, tách hẳn Short #1 EP03)

* **Option 1 (Khuyên dùng — 48 ký tự):** `Kein Schutzanzug: Im Hoodie gegen Riesenbienen 😳`
* **Option 2:** `Alles riskiert… und dann war das Nest zu klein`

### Description

```text
Kein Schutzanzug, nur Hoodie und Drahtnetz gegen tausende wütende Riesenbienen – fast 50 Meter über dem Abgrund für rund 30 Euro pro Liter. Dokumentation, nicht nachmachen.

#honigjäger #gefährlichejobs #doku #grenzgangdoku #pov #shorts
```

### Thumbnail Concept (100% frame thật, KHÔNG AI)

* **Frame gốc:** **`04:35`** (người leo đội mũ lưới sắt giữa biển khói trắng xóa mù mịt).
* **Chữ lớn (góc trên, font đậm, viền đen dày):**
  * Dòng 1 (`#FFFFFF`): `50 METER.`
  * Dòng 2 (`#FFD600`): `NUR DRAHTNETZ!`

### Pinned Comment (Ghim ngay khi đăng)

> `Ganz ehrlich: Würdest du für rund 30 Euro pro Liter im Hoodie in 50 Metern Höhe gegen diesen Schwarm antreten?`

---

## 2. VOICE CASTING & AUDIO MIX (Chống "mùi AI")

* **Model bắt buộc:** `eleven_multilingual_v2` (**KHÔNG** dùng `flash_v2_5` / `turbo_v2_5`).
* **Hướng dẫn chọn giọng (Voice Casting):**
  * Nam trung–trầm, hơi khàn nhẹ, giọng tài liệu đời thường (*gritty, grounded documentary narrator*).
  * Thông số gợi ý: `stability: 0.34` · `similarity_boost: 0.78` · `style: 0.16`.
* **Mix 3 lớp âm thanh:**
  1. **Voiceover (`de-DE`):** `-1 dB` đến `-2 dB`.
  2. **Raw Audio (ĐÃ LỌC GIỌNG TIẾNG VIỆT):** Tách sạch lời nói VN, chỉ giữ tiếng khói/gió/ong vo ve thật (`-14 dB` lót nền, đẩy **`0 dB` ở `0:00.0–0:01.2` và `0:11.5–0:13.5`**).
  3. **Nhạc nền (Dark Drone / Tension):** `-26 dB`, tắt hẳn ở 2 khoảng lặng vàng. **Cấm chèn SFX giả.**

---

## 3. LỜI THOẠI FULL (`de-DE`)

> `Kein Schutzanzug – nur ein Hoodie und ein Drahtnetz vor dem Gesicht.` `Fast 50 Meter unter ihm: der Abgrund. Direkt über ihm: tausende wütende Riesenbienen.` `Wasser und Rauch kommen nur per Seil hoch. Jeder Fehler hier oben hat null Spielraum.` `Das Nest ist kleiner als erhofft – trotzdem volle Gefahr. Für rund 30 Euro pro Liter. Würdest du das tun?`

---

## 4. BẢNG EDL CHI TIẾT (`25.0s` — KHÔNG LỘ MẶT)

| Thời gian Short | Nguồn cắt (`video_1.mp4`) | Lời thoại (`de-DE`) | Badge / Overlay | Âm thanh (3 lớp) |
| :--- | :--- | :--- | :--- | :--- |
| **`0:00.0 – 0:01.2`** | `04:33.5 – 04:34.7` | *(Khoảng lặng vàng #1 — giữa biển khói)* | `Dokumentation · Nicht nachmachen` + `• MITTEN IM RAUCH` | Raw Audio gió/khói/ong (đã lọc lời VN) **`0 dB`**, **tắt nhạc**. |
| **`0:01.2 – 0:05.8`** | `04:35.0 – 04:38.0` → `04:30.2 – 04:32.0` | `Kein Schutzanzug – nur ein Hoodie und ein Drahtnetz vor dem Gesicht.` | `• NUR EIN DRAHTNETZ` | Voice `-2 dB`, Dark Drone `-26 dB`, nền `-14 dB`. |
| **`0:05.8 – 0:11.5`** | `04:23.0 – 04:25.8` → `04:39.5 – 04:42.2` | `Fast 50 Meter unter ihm: der Abgrund. Direkt über ihm: tausende wütende Riesenbienen.` | `• 50 M ABGRUND` | Nhấn dứt khoát dấu hai chấm (`:`). |
| **`0:11.5 – 0:13.5`** | `04:45.5 – 04:47.5` | *(Khoảng lặng vàng #2 — đàn ong bay kín ống kính)* | *(Ẩn badge cho thoáng khung)* | Đẩy tiếng **ong vo ve thật** (lọc sạch lời VN) lên **`0 dB`**, **tắt nhạc**. |
| **`0:13.5 – 0:19.0`** | `04:26.2 – 04:29.2` → `04:49.5 – 04:52.0` | `Wasser und Rauch kommen nur per Seil hoch. Jeder Fehler hier oben hat null Spielraum.` | `• NULL SPIELRAUM` | Nhấn lạnh `null Spielraum.` |
| **`0:19.0 – 0:24.8`** | `04:43.0 – 04:44.6` → `04:54.5 – 04:56.8` → `05:02.0 – 05:03.6` | `Das Nest ist kleiner als erhofft – trotzdem volle Gefahr. Für rund 30 Euro pro Liter. Würdest du das tun?` | `• RUND 30 € / LITER` | Tuyệt đối bỏ `04:58–05:00` (tránh lộ mặt). Fade gọn nhạc trước `0:24.8`. |
| **`0:24.8 – 0:25.0`** | Giữ chuyển động `05:03.6 – 05:03.8` | *(Tròn âm cuối chữ `tun?`)* | — | Chừa đúng **`0.2s`** trước khi loop mượt về `0:00`. |

---

## 5. CHECKLIST BẮT BUỘC CHO AGENT

* \[ \] **Cấm lấy nhầm cảnh lộ mặt:** Khóa đen `03:30–03:31`, `04:58–05:00`, `05:05–05:09`.
* \[ \] **Lọc sạch giọng tiếng Việt gốc:** Đảm bảo 0% lọt lời VN, giữ riêng tiếng gió/ong thật.
* \[ \] **Chính tả Đức & UI:** Viết hoa đủ danh từ (`Schutzanzug`, `Hoodie`, `Drahtnetz`, `Gesicht`, `Meter`, `Abgrund`, `Riesenbienen`, `Wasser`, `Rauch`, `Seil`, `Fehler`, `Spielraum`, `Nest`, `Gefahr`, `Euro`, `Liter`). Badge gọn, không tràn mép phải.
* \[ \] **Đuôi âm:** Chừa đủ `0.2s` cuối sau `tun?`.