# Công thức Kịch bản EDL · GRENZGANG DOKU (`de-DE`) & Zero Margin (`en-US`)

*Chuyên ngách nghề nguy hiểm, sinh tồn, độ cao (*Sweaty Palms*) — cảm giác tài liệu thô thật 100%.*

> Thông số Voice ElevenLabs (`Joerg` DE / `Adam` EN, bắt buộc `eleven_multilingual_v2`), luật đuôi Shorts (`+0.50–0.75s` hình động + fade-out `0.40–0.50s`), cú pháp tách `[TTS: ...]` và luật Pinned Comment xem tại nguồn duy nhất [lessons-and-qc.md](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot).

---

## 1. Quy ước đường dẫn file chống ghi đè (Khớp 100% pipeline `make-grenzgang-doku`)

- **Bản Đức (`GRENZGANG DOKU`):** `scripts/grenzgang-doku/<slug-de>/script.md` *(vd. `scripts/grenzgang-doku/ep04-drahtnetz/script.md`)*
- **Bản Mỹ (`Zero Margin`):** `scripts/grenzgang-doku/<slug-en>-en/script.md` *(vd. `scripts/grenzgang-doku/ep04-wire-mesh-en/script.md` — **thư mục riêng có hậu tố `-en`**, dùng chung clip đã cắt `-an` qua `"clipDir": "images/grenzgang-doku/<slug-de>"` trong `episode.json`)*
- **Tuyệt đối KHÔNG ghi đè `script.md` của bản Đức.** Nếu mới viết bản nháp tiếng Anh trước khi tạo thư mục `<slug-en>-en/`, tạm lưu là `script-en.md` và chuyển sang `<slug-en>-en/script.md` khi dựng.

---

## 2. Cấu trúc chuẩn Short POV (`~24–26 giây`)

Timeline thực tế luôn bám theo **`độ dài audio thật + đuôi hình động (+0.50–0.75s)`**.

| Nhịp | Mốc tham khảo | Nội dung & Mục tiêu | Âm thanh (3 lớp) |
| :--- | :--- | :--- | :--- |
| **Khoảng lặng vàng #1** | `0:00.0 – 0:01.2` | **Không voice, tắt nhạc.** Mở thẳng khung POV chênh vênh / khói / độ cao đắt giá nhất để kéo người xem vào hiện trường ngay lập tức. | Raw Audio thật (gió/ong/khói/tiếng leo, đã lọc vocal & EQ hiss) ở **`-6 dB` đến `-3 dB`**. |
| **Hook phủ định** | `0:01.2 – 0:05.5` | Liệt kê ngắn gọn những thứ họ **KHÔNG có** (chỉ nói đúng những gì thật sự KHÔNG có trên hình!). VD: `Kein Schutzanzug – nur ein Hoodie und ein Drahtnetz.` / `No suit. Just a hoodie and wire mesh.` | Voice `-2 dB`, Dark Drone `-24` đến `-26 dB`, Raw Audio nền `-18` đến `-20 dB`. |
| **Độ cao & Rủi ro** | `0:05.5 – 0:11.5` | Nêu con số độ cao / rủi ro cụ thể + hậu quả nếu sai một li (`null Spielraum` / `zero margin for error`). | Nhấn dứt khoát tại dấu `:` và con số. |
| **Khoảng lặng vàng #2** | `0:11.5 – 0:13.5` | **Tắt voice & tắt nhạc `~1.5–2.5s`** tại cảnh macro / nhìn xuống vực sâu / đàn ong bu kín ống kính. Ẩn badge cho thoáng khung. | Đẩy Raw Audio thật lên **`-6 dB` đến `-3 dB`** (không ép `0 dB` gây rít). |
| **Giải mã & Giá trị** | `0:13.5 – 0:20.5` | Giải mã họ đang làm gì / lấy thứ gì + con số thu nhập hoặc giá trị quy đổi thật (`rund 30 Euro pro Liter`, `Monatslohn`). | Nhạc Dark Tension vào mượt lại dưới voice. |
| **Thử thách / Câu hỏi chốt** | `0:20.5 – 0:24.8` | Thử thách kế tiếp (leo ngược xuống / tổ nhỏ nhưng rủi ro vẫn đủ) + **câu hỏi mở về mức giá / sự đánh đổi** (`Würdest du das tun?` / `Would you do this for $32 a liter?`) để kích bình luận. | Không hạ giọng trần thuật lửng lơ. |
| **Đuôi hình động** | **`+0.50s – +0.75s` cuối** | Tiếp tục chuyển động thật của hiện trường theo [luật đuôi Shorts SSOT](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot). | Fade-out mượt nhạc + Raw Audio `0.40–0.50s` cuối về im lặng trước `~0.05s`. |

---

## 3. Luật sắt cho kịch bản & EDL Nghề nguy hiểm

1. **Trung thực 100% với khung hình (*Visual Honesty*):**
   - **TUYỆT ĐỐI KHÔNG** viết *"Kein Seil / Kein Gurt / No rope / No harness"* nếu trong khung hình có nhìn thấy dây an toàn hay đai ngang hông. Khán giả Đức & Mỹ soi từng frame.
   - Quy đổi con số trung thực theo thực tế nguồn (VD: `800.000 VNĐ/lít ≈ rund 30 Euro pro Liter` bản DE, `around $32 a liter` bản EN; `~50 Meter` ↔ `~160 feet`).
2. **Bảo vệ danh tính 100% (*Face Blacklist*):**
   - Khi lập bảng EDL từ video nguồn, **bắt buộc ghi rõ toàn bộ dải giây lộ mặt người quay/nhân vật** (VD: `Khóa đen 03:30–03:31, 04:58–05:00, 05:05–05:09`) để agent chặn cứng khi cắt FFmpeg.
3. **Tách sạch âm thanh & Chống "mùi AI":**
   - **Cấm tuyệt đối** chèn SFX giả/nhân tạo lên cảnh tài liệu thực tế (như tiếng thở hổn hển phim kinh dị hay tiếng búa phòng thu lặp nhịp — bài học từ `ep02-eisennagel`).
   - Với video nguồn có người nói tiếng Việt/ngoại ngữ: yêu cầu **tách bỏ 100% vocal gốc** (Demucs/filter) để **0% lọt lời thoại nguồn**, sau đó **áp EQ xử lý tiếng rít/xào (hiss)** (`High-pass ~80 Hz` + `Low-pass mềm ~3.5–4.5 kHz`), mức nền `-18 dB` đến `-20 dB` dưới voice và `-6 dB` đến `-3 dB` ở 2 khoảng lặng vàng.
   - Voice casting & thông số chuẩn cho cả `GRENZGANG DOKU` và `Zero Margin` lấy đúng theo [bảng SSOT Voiceover](lessons-and-qc.md#4-quy-chuẩn-voiceover-elevenlabs-ssot-cho-cả-4-kênh).
4. **Quy tắc tách 2 tập từ cùng 1 video nguồn (Chống *Swiped away* & *Repetitious content*):**
   - Đăng cách nhau **tối thiểu 1 ngày**.
   - **Bắt buộc đổi hẳn 4 thứ:** (1) Góc kể / mâu thuẫn trung tâm, (2) Cấu trúc Title, (3) Câu mở Description, (4) Frame & tông màu Thumbnail. Không dùng lặp cảnh Hook.
5. **Che Watermark nguồn (nếu có):** Hộp nhãn mảnh (1–2 dòng gọn), nền đen bán trong suốt `opacity ~0.60` (hoặc nền tối vừa khít nếu nguồn có glow mạnh), viền trái `#FFD600`. Không làm hộp đen đặc quá to che tầm nhìn xuống vực.
6. **Chuyển thể `GRENZGANG DOKU` (DE) → `Zero Margin` (US):**
   - Chỉ nhân bản sau khi bản Đức đã chốt Final.
   - Đổi sạch 100% hệ đo & tiền tệ (`Meter → feet`, `Euro → dollars $`) và 100% nhãn UI (`• DOKU` → `• DOC`/`• POV`; `Dokumentation · Nicht nachmachen` → `Documentary · Do not attempt`). Không để sót bất kỳ từ tiếng Đức nào sang bản Mỹ và ngược lại.
   - Badge phải đổi khớp từng cảnh — không để kẹt badge cảnh cũ sang cảnh kết.

---

## 4. Creative Packaging (Nháp) & Thumbnail `9:16`

- **Thumbnail (`1080×1920`):** 100% **frame thật** nét nhất từ video (không AI), thấy rõ độ cao/vực sâu/hành động; chữ ít, gọn đặt ở vùng trời/khoảng trống phía trên (`#FFFFFF` + `#FFD600`, viền đen dày), không đè chủ thể/vực sâu.
- **Title A/B:** Ngắn gọn `≤ 50 ký tự`, có con số cụ thể + tương phản rủi ro/giá tiền (VD DE: `50 Meter hoch, nur ein Drahtnetz – für 30 €/Liter 😳`; VD EN: `160 ft up in a hoodie for $32 a liter`).
- **Pinned Comment:** Câu hỏi đánh đổi trực diện theo con số thực tế (tuân thủ [luật Pinned Comment SSOT](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot)).

---

## 5. Khung bàn giao chuẩn

```markdown
# <GRENZGANG DOKU | ZERO MARGIN> — SHORT #<N>: <TIÊU ĐỀ TẬP>

* **Kênh:** GRENZGANG DOKU (`de-DE`) / Zero Margin (`en-US`, `@NoSafetyNetDocs`)
* **Đường dẫn bàn giao:** `scripts/grenzgang-doku/<slug-de>/script.md` (DE) | `scripts/grenzgang-doku/<slug-en>-en/script.md` (EN)
* **Video nguồn:** `<tên file>` (đoạn `MM:SS – MM:SS`, tỷ lệ khung hình)
* **Thời lượng mục tiêu:** `~25.0s` (bám `audio thật + đuôi hình động SSOT`)
* **Con số thực tế đã chốt:** Độ cao `...` · Giá trị/Thu nhập `...`
* **Lịch đăng gợi ý:** `15:00` VN (DE đông) / `22:00` & `07:00` VN (US đông) — lùi 1h mùa hè

## 1. Creative Packaging (Nháp)
* **Title A/B (2 phương án ≤ 50 ký tự):** ...
* **Thumbnail 9:16 (100% frame thật):** Frame `MM:SS` · Chữ góc trên (`#FFFFFF` + `#FFD600`)
* **Pinned Comment (1–2 phương án):** ...

## 2. Voice & Audio Mix (3 lớp)
* **Voiceover:** Theo bảng SSOT (`voice.json` DE / `voice-en.json` EN, bắt buộc `eleven_multilingual_v2`), mức `-2 dB`.
* **Raw Audio (đã lọc 100% vocal nguồn + EQ HP ~80Hz / LP ~4kHz):** `-18..-20 dB` nền, **`-6..-3 dB`** tại 2 Khoảng lặng vàng.
* **Dark Drone:** `-26 dB` (tắt ở 2 Khoảng lặng vàng, fade-out mượt `0.45s` cuối). **Cấm SFX giả.**

## 3. Lời thoại Full (`de-DE` / `en-US` — giữ chữ số gọn, ghi `[TTS: ...]` nếu cần)
* **Đoạn 1 (`v01`):** `...`
* *(Khoảng lặng vàng #2: `~2.0s`)*
* **Đoạn 2 (`v02`):** `...`

## 4. Bảng EDL chi tiết (KHÔNG LỘ MẶT)
| Mốc Short | Nguồn cắt (`MM:SS`) | Lời thoại | Badge / Overlay | Âm thanh (3 lớp) |
| :--- | :--- | :--- | :--- | :--- |
| `0:00.0–0:01.2` | ... | *(Khoảng lặng vàng #1)* | `Dokumentation · Nicht nachmachen` + `• ...` | Raw Audio `-5 dB`, tắt nhạc |
| ... | ... | ... | ... | ... |
| `Cuối (+0.60s)` | Giữ chuyển động thật | *(Hết chữ cuối)* | — | Fade-out mượt `0.45s` về im lặng trước `0.05s` |

## 5. Checklist bắt buộc cho Agent
* [ ] **Blacklist cấm lộ mặt:** Khóa cứng các dải giây `MM:SS–MM:SS`, `...`
* [ ] **Trung thực hình ảnh:** Đã kiểm mọi câu phủ định khớp 100% frame.
* [ ] **Lọc sạch vocal gốc + EQ hiss:** 0% lọt lời gốc, không ép tiếng rít lên `0 dB`.
* [ ] **Đuôi hình động & `.srt`:** `+0.50–0.75s` chuyển động thật + xuất `.de.srt` / `.en.srt`.
```
