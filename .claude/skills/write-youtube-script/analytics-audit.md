# Chẩn đoán sức khỏe kênh & Phân tích đồ thị YouTube Studio

Dùng tài liệu này khi người dùng gửi ảnh chụp YouTube Studio, hỏi tình trạng khỏe/yếu của kênh, hoặc cần mổ xẻ hiệu suất một tập trước khi quyết định giữ nguyên, sửa bao bì hay rút bài học cho tập mới.

---

## 1. Dữ liệu đầu vào tối thiểu trước khi kết luận (Kỷ luật chẩn đoán)

**KHÔNG BAO GIỜ** vội phán thumbnail/tiêu đề kém hoặc xúi sửa hàng loạt khi thiếu bất kỳ nhóm dữ liệu nào sau đây:

1. **Nhóm Reach (Phân phối):** *Impressions*, *Impressions CTR (%)*, *Traffic Sources* (*Browse, Suggested, Shorts feed, External, Search*).
2. **Nhóm Engagement (Giữ chân):** Đồ thị *Audience Retention*, tỷ lệ **Intro `0:30`** (Long) hoặc **Stayed to watch** (Shorts), **AVD** (*Average view duration*), **APV** (*Average percentage viewed*).
3. **Nhóm Audience (Độ sạch tệp):** *Unique viewers* (đối chiếu với tổng *Views*), phân bổ địa lý (**DACH: DE/AT/CH** hoặc **US**), và *Engaged views* (với Shorts).
4. **Ngữ cảnh tập & thời gian mẫu:**
   - Đọc trực tiếp `script.md` / `script-original.md` của tập trong repo (nếu có) để đối chiếu lời hứa bao bì với cấu trúc kịch bản.
   - Kiểm tra xem chủ kênh có **vừa thay Title/Thumbnail trong vòng `< 48–72 giờ`** để test hay không (chưa đủ mẫu thì không kết luận).

---

## 2. Ma trận chẩn đoán cho Long-form (`WeltKompass` & `Wilde Typen Long`)

| Tín hiệu trên YouTube Studio | Chẩn đoán gốc rễ | Hướng xử lý đúng |
| :--- | :--- | :--- |
| **`Views / Unique viewers > 2.0x`** trên video ít view, hoặc lọt nguồn **`External`** (Zalo / IP VN — như *Island* `33.4%` Zalo, *Japan* `84/25 = 3.4x`) | **Nhiễu tệp gốc (*Seed Audience Pollution*)** — hệ thống bị lệch tín hiệu địa lý DACH. | **Không đổ lỗi oan cho thumbnail/tiêu đề.** Khóa luật cấm mở link public từ IP VN / gửi Zalo; chờ hoặc dồn lực tập kế tiếp sạch seed. |
| **`Impressions < 50`** và **`0% Browse`** sau `48–72h` (như *Namibia* `21` imp) | **Cờ hạn chế phân phối / trùng lặp** — kiểm tra ngay cờ `Potential earning limitations`, tiền sử re-upload trùng metadata bản Private, hoặc từ khóa/cảnh nhạy cảm (*Konzentrationslager, Vernichtungskrieg, Völkermord*, khí tài đụng độ). | Xóa bản Private dính cờ cho sạch kênh; không re-upload trùng metadata; rút luật an toàn chủ đề/từ khóa cho tập mới. |
| Có sóng **Browse** nhưng **`CTR < 2.5%`**, trong khi giữ chân tốt (**`Intro 0:30 ≥ 60%`**, **`AVD ≥ 30%`**; benchmark *Island*: `67.7%` intro / `35%` AVD) | **Tắc ở bao bì (Packaging)** — kịch bản ổn nhưng người xem không bấm. Thường do bẫy tiền tố `[Tên nước]:`, tiêu đề `> 60 ký tự` bị cắt `…`, chữ/chi tiết bị hộp thời lượng góc dưới phải đè, hoặc ảnh bìa thiếu tương phản ở cỡ `168×94 px`. | Chỉ chỉnh **1–2 lỗi bao bì cụ thể** (bỏ tiền tố `[Tên nước]:`, kéo cú sốc lên đầu, thay ảnh đúng ngữ cảnh/tương phản) nếu video vẫn đang có nhịp Browse; chạy A/B đúng **2 bản mạnh ngang nhau**. |
| **`CTR` ổn (`≥ 3.5–4%`)** nhưng đường Retention **rơi dựng đứng trong `1–3 phút` đầu** hoặc **`AVD < 20–25%`** (như *Norwegen* `1:16` từ imp) | **Tắc ở cấu trúc kịch bản** — *Delayed Payoff* (vi phạm Luật `60–90s`), nhồi tạp hóa quá nhiều ý rời rạc, hoặc *Administrative Hedging* làm nguội mạch kể. | **Không tốn công đổi thumbnail liên tục** trên video đã hết sóng Browse. Bỏ qua tập cũ yếu nền, khóa bài học cho tập mới. |

---

## 3. Ma trận chẩn đoán cho Shorts (`Wilde Typen`, `GRENZGANG DOKU`, `Zero Margin`)

### A. Đọc ngưỡng *Stayed to Watch* (Swipe rate)
- **`< 55%` (Yếu):** Hỏng `0:00–0:02` (Hook mờ nhạt, ảnh tĩnh/stock chậm, không hiểu ngay trong `0.5s`, hoặc trùng khung mở đầu tập trước khiến khán giả tưởng video cũ).
- **`55–69%` (Trung bình–Khá):** Vượt ngưỡng test cơ bản — cần soi kỹ điểm rơi `0:04–0:06` và đường cong Retention để tối ưu thành bản đẩy sóng.
- **`≥ 70%` (Khỏe):** Đạt chuẩn bứt sóng (benchmark `Nilpferd`: **`71.8%` stayed to watch**, `26.2K` views, `77%` Germany).

### B. Đọc đường cong Audience Retention Shorts
- **Rơi mạnh ở `0:04–0:06`:** Lỗi kéo dài Hook / `#1` quá `3.2s` hoặc chèn thêm clip phụ yếu hơn ngay sau Hook → khóa cứng `#1` trong `2.5–3.2s` rồi bật thẳng sang `#2`.
- **Rơi ở `3–5 giây` cuối:** Lỗi lộ dấu hiệu sắp kết (outro, câu trần thuật hạ giọng lửng lơ) hoặc bị cắt cụt đuôi → áp [luật chống cụt](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot) (`+0.50–0.75s` hình động + fade-out mượt `0.40–0.50s` + cú chốt hài khô / câu hỏi mở).
- **Mục tiêu `APV` (tỷ lệ xem lại / Re-watch):**
  - Vùng vàng **`22–26s` (Format B / POV):** **`APV ≥ 95–105%`**.
  - Định dạng ngắn **`12–15s` (Format C):** **`APV ≥ 100–120%`**.

### C. Đọc tỷ lệ địa lý & *Engaged Views* (Mốc YPP `01/02/2027`)
- Xác nhận phần lớn lượt xem rơi đúng tệp mục tiêu (**DACH: Đức/Áo/Thụy Sĩ** cho kênh `de-DE`; **US** cho `Zero Margin`).
- Theo dõi tỷ lệ **`Engaged views / Tổng views`** (mức bình thường `~40–60%`) để tính tốc độ tiến tới mốc **`20 triệu` engaged views / 90 ngày** (xét duyệt YPP `01/02/2027`) và ngưỡng duy trì **`10 triệu` / 90 ngày** (xem thêm [channels-strategy.md](channels-strategy.md#3-kinh-tế-youtube-dach-và-mốc-ypp-01022027)).

---

## 4. Khám sức khỏe tổng thể kênh (Channel Health Trend)

Khi đánh giá sức khỏe kênh, **không chỉ nhìn 1 tập đơn lẻ** — bắt buộc đối chiếu chuỗi **`3–5` tập gần nhất** trên 4 trục:
1. **(a) Xu hướng Impressions / Browse qua từng tập:** Đường phân phối đang mở rộng dần, đi ngang ở trần test hay bị nén giảm liên tiếp?
2. **(b) Tỷ lệ *Returning viewers* & độ sạch địa lý DACH / US:** Người xem cũ có quay lại đón tập mới không, và tỷ trọng khán giả có giữ đúng thị trường mục tiêu (`DE/AT/CH` hoặc `US`) thay vì bị loãng sang khu vực khác?
3. **(c) Độ đều nhịp đăng theo lịch chuẩn:** Kênh có duy trì đúng tần suất và khung giờ Đông/Hè (DST) tại [channels-strategy.md](channels-strategy.md#2-lịch-đăng-chuẩn-theo-giờ-việt-nam-mùa-đông-và-hè-dst) hay bị ngắt quãng / dồn ca?
4. **(d) Hiệu quả kéo traffic chéo `Related Shorts → Long-form` *(nếu kênh có Long)*:** Các Short đang có view đã gắn `Related Video` trỏ về tập Long tương ứng chưa, và có tạo được lưu lượng chuyển tiếp thực tế sang Long-form không?

---

## 5. Định dạng Báo cáo Chẩn đoán chuẩn (Bắt buộc gọn, thẳng thắn)

Mọi phân tích hiệu suất trả cho người dùng phải theo đúng 3 phần sau — **không liệt kê dàn trải 10 lỗi nhỏ**:

```markdown
### 1. Bảng chấm điểm 4 trụ — <Tên tập / Kênh>
| Trụ cột | Chỉ số chính | Đánh giá | Nhận định 1 dòng |
| :--- | :--- | :---: | :--- |
| **Phân phối (Reach)** | ... imp · ...% Browse/Feed | 🟢 / 🟡 / 🔴 | ... |
| **Bao bì (CTR / Stayed)** | ...% | 🟢 / 🟡 / 🔴 | ... |
| **Giữ chân (Retention)** | Intro / AVD / APV | 🟢 / 🟡 / 🔴 | ... |
| **Độ sạch tệp (Audience)** | ...% DACH/US · V/UV | 🟢 / 🟡 / 🔴 | ... |

### 2. Một nút cổ chai lớn nhất
> **[Nêu đúng 1 nguyên nhân gốc rễ quyết định nhất, dẫn chứng thẳng bằng số liệu + mốc giây/kịch bản]**

### 3. Một quyết định hành động dứt khoát
Chọn **đúng 1** trong 4 hướng:
1. **Giữ nguyên chờ đủ mẫu 72h** *(khi mới đăng hoặc vừa đổi bao bì < 48–72h)*
2. **Chỉ chỉnh 1–2 lỗi bao bì cụ thể** *(khi kịch bản/giữ chân khỏe và còn sóng phân phối)*
3. **Xuất Prompt sửa 0-credit cho video sắp đăng** *(dùng mẫu tại `lessons-and-qc.md`)*
4. **Bỏ qua tập cũ yếu nền, khóa bài học cho tập mới** *(khi kịch bản gốc yếu hoặc đã hết sóng Browse)*
```
