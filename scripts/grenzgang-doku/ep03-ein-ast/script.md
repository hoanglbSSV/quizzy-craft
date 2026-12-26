# GRENZGANG DOKU — SHORT #1: NUR EIN AST IN 50 METERN HÖHE

* **Kênh:** GRENZGANG DOKU (`de-DE` — Thị trường DACH)
* **Video nguồn:** `2 Ngày 1 đêm săn mật ong rừng già.mp4` (đoạn `03:30 – 05:10`, sẵn khung dọc `9:16`)
* **Thời lượng chuẩn:** **`25.0 giây`** (Zero Outro, chừa đúng **`0.2s`** đuôi âm tròn chữ để loop mượt về `0:00`)
* **Lịch đăng cố định:** `22:30` giờ Việt Nam (\~`16:30` giờ Đức mùa đông)
* **Con số thực tế đã chốt:** Độ cao **`~50 Meter`** · Giá mật ong rừng: **`800.000 VNĐ/lít ≈ rund 30 Euro pro Liter`**

---

## 1. PACKAGING (Tối ưu Shorts Feed & Tranh luận)

### Title (Chọn 1 trong 2 — dưới 50 ký tự)

* **Option 1 (Khuyên dùng):** `50 Meter hoch, nur ein Ast… für 30 € pro Liter 🐝`
* **Option 2:** `Hinweg einfach, Rückweg tödlich – Honigjäger POV`

### Description

```text
Fast 50 Meter über dem Dschungel, nur auf Nägeln und einem einzelnen Ast – für rund 30 Euro pro Liter echten Waldhonig. Dokumentation, nicht nachmachen.

#honigjäger #gefährlichejobs #doku #grenzgangdoku #pov #shorts
```

### Thumbnail Concept (100% frame thật, KHÔNG AI)

* **Frame gốc:** **`03:54`** (găng tay đỏ chỉ dọc cành gỗ thô trên nền vực xanh thẳm).
* **Chữ lớn (góc trống trên/giữa, font đậm, viền đen dày):**
  * Dòng 1 (`#FFFFFF`): `50 METER.`
  * Dòng 2 (`#FFD600`): `30 € / LITER!`

### Pinned Comment (Ghim ngay khi đăng)

> `Ganz ehrlich: Bei welchem Preis pro Liter würdest du in 50 Metern Höhe über diesen einzelnen Ast klettern? 👇`

---

## 2. VOICE CASTING & AUDIO MIX (Chống "mùi AI")

* **Model bắt buộc:** `eleven_multilingual_v2` (**KHÔNG** dùng `flash_v2_5` / `turbo_v2_5`).
* **Hướng dẫn chọn giọng (Voice Casting):**
  * Nam trung–trầm, hơi khàn nhẹ, kiểu người kể chuyện phim tài liệu đời thường (*gritty, grounded documentary narrator*), tuyệt đối tránh giọng phát thanh viên bóng bẩy.
  * Thông số gợi ý: `stability: 0.34` · `similarity_boost: 0.78` · `style: 0.16`.
* **Mix 3 lớp âm thanh (LƯU Ý ĐẶC BIỆT VỀ TIẾNG VIỆT GỐC):**
  1. **Voiceover (`de-DE`):** `-1 dB` đến `-2 dB`, câu ngắn, dứt khoát.
  2. **Raw Audio (ĐÃ LỌC GIỌNG TIẾNG VIỆT):** **Bắt buộc chạy tách vocal (Demucs / audio filter)** để xóa sạch lời thuyết minh tiếng Việt trong file gốc, **chỉ giữ tiếng gió rừng & tiếng ong vo ve thật**. Lót nền `-14 dB`, đẩy lên **`0 dB` ở 2 khoảng lặng vàng** (`0:00.0–0:01.2` và `0:11.5–0:13.5`).
  3. **Nhạc nền (Dark Drone / Minimal Tension):** `-26 dB`, **tắt hẳn** ở 2 khoảng lặng vàng. **Cấm chèn SFX thở hổn hển giả / tiếng đóng đinh lệch nhịp.**

---

## 3. LỜI THOẠI FULL (`de-DE`)

> `Kein Gerüst. Kein Profi-Anzug. Fast 50 Meter hoch – nur auf Nägeln und einem einzelnen Ast.` `Hoch über dem Dschungel hängt das erste Nest. Hinüber ist einfach. Der Rückweg? Lebensgefährlich.` `Ein Bündel Rauch, ein Griff unter den Ast – und wilder Honig fließt mitten im Schwarm.` `Der Preis für dieses Risiko? Rund 30 Euro pro Liter. Würdest du da rübergehen?`

---

## 4. BẢNG EDL CHI TIẾT (`25.0s` — KHÔNG LỘ MẶT)

| Thời gian Short | Nguồn cắt (`video_1.mp4`) | Lời thoại (`de-DE`) | Badge / Overlay | Âm thanh (3 lớp) |
| :--- | :--- | :--- | :--- | :--- |
| **`0:00.0 – 0:01.2`** | `03:52.0 – 03:53.2` | *(Khoảng lặng vàng #1 — không voice)* | `Dokumentation · Nicht nachmachen` + `• 50 METER HÖHE` | Raw Audio gió/rừng (đã lọc lời VN) **`0 dB`**, **tắt nhạc**. |
| **`0:01.2 – 0:05.8`** | `03:53.5 – 03:56.0` → `03:32.2 – 03:34.2` | `Kein Gerüst. Kein Profi-Anzug. Fast 50 Meter hoch – nur auf Nägeln und einem einzelnen Ast.` | `• NUR EIN AST` | Voice `-2 dB`, Dark Drone `-26 dB`, nền rừng `-14 dB`. |
| **`0:05.8 – 0:11.5`** | `03:49.0 – 03:51.5` → `03:42.0 – 03:44.0` → `03:35.5 – 03:37.0` | `Hoch über dem Dschungel hängt das erste Nest. Hinüber ist einfach. Der Rückweg? Lebensgefährlich.` | `• RÜCKWEG: RISKANT` | Nhấn lạnh chữ `Lebensgefährlich.` |
| **`0:11.5 – 0:13.5`** | `04:04.5 – 04:06.5` | *(Khoảng lặng vàng #2 — macro tổ ong trên vực)* | *(Ẩn badge cho thoáng khung)* | Đẩy tiếng **ong vo ve thật** (lọc sạch lời VN) lên **`0 dB`**, **tắt nhạc**. |
| **`0:13.5 – 0:19.2`** | `04:02.0 – 04:03.5` → `04:08.0 – 04:09.5` → `04:10.5 – 04:13.5` | `Ein Bündel Rauch, ein Griff unter den Ast – und wilder Honig fließt mitten im Schwarm.` | `• ECHTER WALDHONIG` | Giữ rõ tiếng ong bay dưới voice `-2 dB`. |
| **`0:19.2 – 0:24.8`** | `04:18.0 – 04:19.3` → `04:20.2 – 04:22.0` → `05:01.0 – 05:03.8` | `Der Preis für dieses Risiko? Rund 30 Euro pro Liter. Würdest du da rübergehen?` | `• RUND 30 € / LITER` | Nhấn rõ con số `30 Euro pro Liter`. Fade gọn nhạc trước `0:24.8`. |
| **`0:24.8 – 0:25.0`** | Giữ chuyển động `05:03.8 – 05:04.0` | *(Tròn âm cuối chữ `rübergehen?`)* | — | Chừa đúng **`0.2s`** trước khi loop mượt về `0:00`. |

---

## 5. CHECKLIST BẮT BUỘC CHO AGENT

* \[ \] **Cấm lấy nhầm cảnh lộ mặt:** Khóa đen `03:30–03:31`, `04:58–05:00`, `05:05–05:09`.
* \[ \] **Lọc sạch giọng tiếng Việt gốc:** Không được để lọt tiếng nói VN ở bất kỳ giây nào; nếu tách vocal chưa sạch thì hạ Raw Audio đoạn đó xuống `-24 dB` và lấy đoạn tiếng gió/ong sạch cùng clip đắp vào (cấm SFX giả).
* \[ \] **Không viết sai sự thật:** Tuyệt đối không ghi "Kein Seil" vì clip `05:01–05:04` có dây đai bảo hiểm ngang hông.
* \[ \] **Chính tả Đức & UI:** Viết hoa đủ danh từ (`Gerüst`, `Profi-Anzug`, `Meter`, `Nägeln`, `Ast`, `Dschungel`, `Nest`, `Rückweg`, `Bündel`, `Rauch`, `Griff`, `Honig`, `Schwarm`, `Preis`, `Risiko`, `Euro`, `Liter`). Badge gọn, không tràn mép phải.
* \[ \] **Đuôi âm:** Chừa đủ `0.2s` cuối sau `rübergehen?`.