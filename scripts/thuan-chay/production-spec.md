# PRODUCTION SPEC: PERFORMANCE ADS — BỘT NGHỆ GẠO LỨT THUẦN CHAY (40s)

> Bản gốc người dùng gửi ngày 18/12/2026 (tên file gốc `thuan_chay_bot_nghe_40s.md`). Lưu nguyên văn, không sửa. Trạng thái dựng và các điểm lệch ghi ở [README.md](README.md).

* **Format:** Vertical `9:16` (`1080x1920`), `30fps`
* **Brand:** Thuần Chay.vn
* **Tổng thời lượng mục tiêu:** \~40s nội dung + 1.87s Outro gốc (`outtro mới.mp4`) ≈ `41.5s – 42s`
* **Sync Rule:** Dùng `faster-whisper` lấy timestamp từ file audio (voice AI nháp hoặc voice thật của khách) để điều khiển mốc hiện chữ và chuyển cảnh theo **câu/từ**, KHÔNG hardcode cứng số giây để dễ thay voice thật sau này.

---

## 1. BRAND STYLE LOCK & DESIGN TOKENS (KHÓA CỨNG CSS)

Agent **BẮT BUỘC** dùng đúng bộ biến màu và thông số dưới đây, đồng bộ 100% với outro gốc của Thuần Chay.vn:

```css
:root {
  /* Màu chủ đạo (trích từ Outro & Brief) */
  --brand-primary: #17AA7B;       /* Xanh ngọc chủ đạo — dùng cho Subtext, số liệu, nút CTA */
  --brand-mint: #2EC88A;          /* Xanh lá tươi — dùng cho gradient mềm */
  --brand-soft-bg: #EBFBF5;       /* Nền xanh bạc hà cực nhạt — dùng cho pill/badge */
  --brand-white: #FFFFFF;         /* Trắng tinh khiết — nền card, chữ trên nút CTA */
  --brand-text-dark: #1A3A30;     /* Xanh rêu đậm thay cho đen tuyền — dùng cho chữ phụ */
  --brand-star: #F5A623;          /* Vàng ấm — CHỈ dùng cho icon ngôi sao 5⭐ */

  /* Gradient đồng bộ Outro */
  --brand-gradient: linear-gradient(135deg, #2EC88A 0%, #17AA7B 60%, #149688 100%);
  --card-glass: rgba(255, 255, 255, 0.92);

  /* Typography */
  --font-main: 'Montserrat', sans-serif;

  /* Bo góc & Đổ bóng dịu */
  --radius-card: 22px;
  --radius-pill: 999px;
  --shadow-soft: 0 10px 28px rgba(23, 170, 123, 0.16);
}
```

### LUẬT CẤM (ANTI-PATTERNS — TUYỆT ĐỐI KHÔNG VI PHẠM)

1. **CẤM màu chói/gắt:** Không dùng màu đỏ tươi, vàng neon, đen tuyền `#000000`, hay lớp phủ tối (`dark vignette` / `dark overlay`) lên video sản phẩm.
2. **CẤM chuyển động giật cục:** Không dùng `shake`, `glitch`, `flash`, `zoom-punch` gắt, `elastic` hay `bounce` mạnh. Toàn bộ GSAP chỉ dùng `ease: "power2.out"` hoặc `"sine.inOut"`.
3. **CẤM chữ trần khó đọc:** Không đặt chữ `#17AA7B` trần trực tiếp lên cảnh ly nghệ vàng sáng mà không có nền pill trắng mờ hoặc bóng mềm. Không dùng viền đen (`black stroke`) kiểu meme.
4. **CẤM tự vẽ lại Outro:** Cuối clip phải ghép trực tiếp file outro gốc của khách bằng FFmpeg crossfade.

---

## 2. HỆ THỐNG 4 UI COMPONENT TÁI SỬ DỤNG & SAFE-ZONE

Mọi đồ họa trong 40 giây chỉ được phép lắp ghép từ đúng 4 component sau (đảm bảo đồng nhất 100%):

1. **Persistent Logo (Xuyên suốt 0s → hết phần CTA, ẩn trước khi vào Outro):**
   * Đặt góc trên bên trái (`top: 150px; left: 56px`), kích thước gọn (`width: 170px`), hiển thị rõ trên nền sáng nhờ `drop-shadow` cực nhẹ hoặc nền trắng mờ `opacity: 0.15`.
2. **Subtext Bar (Phụ đề chính — chuẩn brief):**
   * Vị trí: `bottom: 310px` (khóa an toàn trên vùng mô tả & nút tương tác TikTok/Reels).
   * Style: Font `Montserrat` (`700 Bold`, `42px`), chữ màu `#17AA7B`, nằm trong khung pill nền `rgba(255, 255, 255, 0.92)` có `backdrop-filter: blur(8px)`, `padding: 12px 26px`, bo góc `16px`, đổ bóng `--shadow-soft`.
   * Hiển thị tối đa 1–2 dòng ngắn (4–7 từ/lần), chuyển nhẹ bằng `opacity + translateY(8px -> 0)` trong `0.2s`.
3. **Social Proof Pop-up Card (Dùng ở Hook 0–3s):**
   * Card trắng bo góc `22px`, viền mảnh `1.5px solid #C8F2E4`, bóng mềm `--shadow-soft`.
   * Số liệu nổi bật (`1 TRIỆU+`, `40.000`) in đậm `Montserrat 800` màu `#17AA7B`, kèm dãy 5 ngôi sao màu `#F5A623`.
4. **USP Benefit Pill (Dùng ở đoạn thân 7–34s):**
   * Đặt ở nửa trên khung hình (`top: 290px – 420px`, không đè mặt mẫu và không chạm subtext).
   * Khung pill nền `--brand-soft-bg` (`#EBFBF5`) hoặc trắng mờ, chấm tròn/icon mảnh màu `#17AA7B`, chữ `Montserrat 700` màu `#1A3A30` (từ khóa chính tô `#17AA7B`).
   * Có thể trang trí thêm 1 nét cong mảnh (`organic arc`) mờ ở góc khung hình để ăn khớp ngôn ngữ thiết kế của outro gốc.

---

## 3. KỊCH BẢN PHÂN CẢNH CHI TIẾT (40s + OUTRO)

### PHẦN 1: HOOK & SOCIAL PROOF (\~00:00 – 00:07)

* **Voice-over:** *"Hơn 1 triệu lượt bán, 40 ngàn đánh giá 5 sao! Bột Nghệ Gạo Lứt Thuần Chay có gì mà được nhiều khách hàng tin tưởng đến vậy?"*
* **Cảnh quay (Source khách):**
  * *Shot 1 (0–3s):* Cảnh mẫu nữ uống ly bột nghệ tươi cười, ánh sáng sáng ấm.
  * *Shot 2 (3–7s):* Cảnh mẫu giơ hộp sản phẩm lên ngang tầm mắt, mỉm cười thân thiện.
* **Đồ họa GSAP:**
  * *Nhịp câu 1:* Bung liên tiếp 2 **Social Proof Pop-up Card** từ giữa-trên trượt nhẹ lên (`y: 24 -> 0`, `duration: 0.4s`):
    * Card 1: `1 TRIỆU+ lượt bán`
    * Card 2: `40.000 đánh giá ⭐⭐⭐⭐⭐`
  * *Nhịp câu 2:* Thu gọn 2 card, hiện **USP Pill** tiêu đề nhỏ phía trên: `Bột Nghệ Gạo Lứt Thuần Chay?`
* **SFX & Chuyển cảnh:** SFX intro *soft chime / pop nhẹ* lúc 2 card hiện ra. Chuyển giữa Shot 1 → Shot 2 bằng `cross-dissolve 0.25s`.

---

### PHẦN 2: THÀNH PHẦN CHÍNH — NGHỆ CURCUMIN (\~00:07 – 00:17)

* **Voice-over:** *"Với thành phần chính là nghệ chứa rất nhiều curcumin, nổi tiếng với công dụng giúp bụng khỏe hơn, da căng mịn, mờ thâm và cải thiện tình trạng da không đều màu."*
* **Cảnh quay (Kết hợp source khách + source trám ngoài):**
  * *Shot 3 (\~2.5s):* Cảnh đặt sản phẩm lên bàn sáng + cận cảnh hộp sản phẩm.
  * *Shot 4 (\~2.5s):* Thao tác múc muỗng bột nghệ mịn.
  * *Shot 5 (\~2.5s):* **Source trám ngoài:** Củ nghệ tươi cắt lát / bột nghệ vàng rơi nhẹ trên nền sáng sạch.
  * *Shot 6 (\~2.5s):* Cận cảnh ly bột nghệ vàng sánh mịn, tay đặt hộp sản phẩm vào khung hình.
* **Đồ họa GSAP (Hiện tuần tự theo lời đọc, KHÔNG hiện 5 dòng cùng lúc):**
  * Nhịp *"nghệ chứa rất nhiều curcumin"*: Hiện Pill 1 → `Nghệ • Giàu Curcumin`
  * Nhịp *"bụng khỏe hơn"*: Hiện Pill 2 → `Chống oxy hóa • Bụng khỏe`
  * Nhịp *"da căng mịn, mờ thâm..."*: Thay bằng Pill 3 → `Da căng mịn • Mờ thâm sáng da`
* **SFX & Chuyển cảnh:** SFX *soft whoosh* cực êm khi chuyển sang source củ nghệ. Chuyển cảnh `cross-dissolve 0.25s` kết hợp Ken Burns cực chậm (`scale: 1.0 -> 1.04`).

---

### PHẦN 3: THÀNH PHẦN KẾT HỢP — GẠO LỨT (\~00:17 – 00:24)

* **Voice-over:** *"Kết hợp cùng gạo lứt giàu chất xơ, ăn no lâu, đỡ thèm ăn vặt. Đặc biệt phù hợp với chị em muốn giữ dáng nha!"*
* **Cảnh quay:**
  * *Shot 7 (\~3.5s):* **Source trám ngoài:** Hạt gạo lứt rơi chậm (`slow-motion`), ánh sáng tự nhiên.
  * *Shot 8 (\~3.5s):* Cảnh rót nước ấm vào ly và khuấy đều bột nghệ hòa tan mịn màng.
* **Đồ họa GSAP:**
  * Hiện cặp **USP Pill** gọn ở góc trên:
    * `Gạo lứt giàu chất xơ`
    * `No lâu • Hỗ trợ giữ dáng`
* **SFX & Chuyển cảnh:** SFX *subtle bubble/water* hoặc *chime nhẹ* khi rót nước khuấy bột. Chuyển cảnh mượt `0.25s`.

---

### PHẦN 4: TRẢI NGHIỆM VỊ GIÁC & THỜI ĐIỂM UỐNG (\~00:24 – 00:34)

* **Voice-over:** *"Không quá nồng, vị nghệ thơm nhẹ hòa cùng mùi ngũ cốc, rất dễ uống! Muốn thư giãn, dưỡng nhan thì uống buổi tối, còn muốn dạ dày khỏe thì uống buổi sáng."*
* **Cảnh quay:**
  * *Shot 9 (\~3.5s):* Cảnh mẫu ngửi hương thơm và nhấp ngụm bột nghệ với biểu cảm thư giãn.
  * *Shot 10 (\~3.5s):* Cận cảnh ly nghệ bốc hơi nhẹ / ánh sáng dịu.
  * *Shot 11 (\~3.0s):* Cảnh đặt hộp bột nghệ vào góc bàn gọn gàng.
* **Đồ họa GSAP:**
  * Nhịp *"vị nghệ thơm nhẹ..."*: Hiện Pill `Thơm nhẹ ngũ cốc • Dễ uống`.
  * Nhịp *"uống buổi tối... uống buổi sáng"*: Hiện song song 2 **Card nhỏ mềm** (nền trắng mờ, icon tối giản):
    * `🌙 Buổi tối: Thư giãn, dưỡng nhan`
    * `☀️ Buổi sáng: Dạ dày khỏe`
* **SFX & Chuyển cảnh:** SFX *soft ding* nhẹ khi 2 mốc Sáng / Tối xuất hiện.

---

### PHẦN 5: PACKSHOT & CTA (\~00:34 – 00:40)

* **Voice-over:** *"Muốn chăm sóc bản thân từ bên trong, đặt ngay Bột Nghệ Gạo Lứt Thuần Chay để trải nghiệm nhé!"*
* **Cảnh quay:**
  * *Shot 12 (\~6s):* Packshot hộp Bột Nghệ Gạo Lứt Thuần Chay đặt cạnh ly nước vàng đẹp, ánh sáng rực rỡ nhất clip (`zoom-in` mượt `1.0 -> 1.05`).
* **Đồ họa GSAP:**
  * Ẩn khung subtext hoặc giữ nhẹ phía trên nút CTA.
  * Hiện nút **CTA Pill** lớn (`background: var(--brand-gradient)`, chữ trắng `Montserrat 800`, viền sáng mảnh): **`MUA NGAY`** kèm hiệu ứng nhịp thở nhẹ (`scale: 1.0 <-> 1.03`, êm ái, không nhấp nháy gắt).
* **SFX:** *Soft bell / sparkle* kết thúc nhẹ nhàng.

---

### PHẦN 6: OUTRO THƯƠNG HIỆU (\~00:40 – 00:42)

* **Xử lý FFmpeg:** Nối trực tiếp file gốc `outtro mới.mp4` (`1.866s`) ngay sau Phần 5 bằng bộ lọc `xfade=transition=fade:duration=0.25`.
* Giảm dần nhạc nền (`audio fade-out 0.6s`) khớp đúng nhịp khép màn hình logo **Thuần Chay.vn**.

---

## 4. CHỈNH MÀU & ÂM THANH (FFMPEG POST-PROCESSING)

* **Color Grading (Tươi sáng, sạch sẽ):** Áp dụng bộ lọc nhẹ cho toàn bộ source quay thô để đồng đều độ sáng: tăng sáng nhẹ (`brightness=+0.03`), tăng độ trong/tươi vừa phải (`saturation=1.08`, `contrast=1.04`), giữ tông trắng sạch và màu vàng nghệ tươi tự nhiên.
* **Nhạc nền (BGM):** Chọn nhạc acoustic guitar hoặc piano nhẹ nhàng, vui tươi (`BPM 95–110`), hạ âm lượng xuống khoảng `-20dB` đến `-22dB` (ducking mượt dưới giọng đọc), tuyệt đối không dùng nhạc EDM/trap mạnh.
