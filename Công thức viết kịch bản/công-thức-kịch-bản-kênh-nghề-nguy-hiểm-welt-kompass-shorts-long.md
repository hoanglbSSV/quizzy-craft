# PLAYBOOK KỊCH BẢN — KÊNH NGHỀ NGUY HIỂM & WELT KOMPASS

* **Hệ kênh áp dụng:** *Grenzgang Doku* (`de-DE`), *Zero Margin* (`en-US`), *Al Límite Real* (`es-ES`), và kênh Long-form tài liệu/khám phá *Welt Kompass*.
* **Bản sắc kênh (DNA):** Phim tài liệu thô chân thực (*Raw POV Documentary*), độ cao chóng mặt (*Sweaty Palms*), giá trị con người & sinh tồn.
* **Nguyên tắc tối thượng:** **Tuyệt đối không dùng SFX giả/lệch nhịp** (tiếng thở kịch, tiếng búa phòng thu) và **không dùng footage AI**. Âm thanh thật tại hiện trường (*Raw Audio*) là vũ khí giữ chân mạnh nhất.

---

## PHẦN 1: CÔNG THỨC SHORTS — NGHỀ NGUY HIỂM / POV (24 – 26 GIÂY)

### 1. Thông số & Xử lý kỹ thuật

* **Thời lượng vàng:** `24 – 26 giây` (không kéo dài quá 30s để tránh tụt *Stayed to watch*).
* **Xử lý Watermark nguồn:** Dùng **Nhãn tên kênh (Channel Badge)** dạng thanh mảnh, nền đen bán trong suốt (`opacity ~0.60`), viền trái màu vàng `#FFD600` đặt khít lên vùng watermark gốc. Đẩy Subtitle lên phía trên nhãn.
* **Dòng cảnh báo góc trên trái:** `Dokumentation · Nicht nachmachen` (DE) / `Documentary · Do not attempt` (EN).

### 2. Chiến lược Mix 3 lớp âm thanh & Chọn giọng

* **Voice Casting:** Nam trung–trầm, hơi khàn nhẹ, kiểu người kể chuyện tài liệu đời thường (*gritty, grounded documentary narrator*), dùng model chất lượng cao (`eleven_multilingual_v2`), `stability: 0.30 – 0.40`. Tránh giọng phát thanh viên bóng bẩy.
* **Lớp 1 — Voiceover:** `-1 dB` đến `-3 dB`, câu ngắn, dứt khoát.
* **Lớp 2 — Nhạc nền (Dark Drone / Tension):** Rất nhỏ (`-24 dB` đến `-28 dB`), **tắt hẳn** ở các khoảng lặng vàng.
* **Lớp 3 — Raw Audio (Âm thanh gốc từ clip):** Giữ lót `-14 dB` xuyên suốt và **đẩy lên `0 dB` ở 2 khoảng lặng vàng**:
  * **Khoảng lặng #1 (`0:00.0 – 0:01.2`):** Tiếng hành động nguy hiểm thật (tiếng búa đóng đinh, tiếng gió rít trên cao, tiếng cành cây kêu) mở màn trước khi voice vào.
  * **Khoảng lặng #2 (`~0:12.5 – 0:15.0`):** Ngắt voice & nhạc trong `2 – 2,5 giây` ngay tại góc quay chóng mặt nhất để khán giả nghe trọn tiếng thở thật và tiếng gió.

### 3. Cấu trúc kịch bản 25 giây (Zero Outro)

* **`0:00 – 0:05` (Hook thị giác + Rủi ro):** Vào thẳng cảnh nguy hiểm nhất. Liệt kê nhanh những thứ họ **KHÔNG có** (`Kein Seil. Kein Gurt.` / `No rope. No harness.`).
* **`0:05 – 0:12` (Độ cao & Hậu quả):** Đưa con số độ cao/rủi ro cụ thể (`30 Meter` / `100 feet`) + 1 lỗi nhỏ là trả giá bằng mạng sống.
* **`0:12 – 0:15` (Khoảng lặng vàng):** Góc quay nhìn xuống vực + Raw Audio thật.
* **`0:15 – 0:21` (Giải mã mục tiêu & Tiền bạc):** Tiết lộ lý do họ liều mạng + **con số giá trị/thu nhập cụ thể** (VD: `Monatslohn` / `$XXX`) để thỏa mãn tò mò.
* **`0:21 – 0:25` (Cú chốt mở + Loop):** Nhấn thêm thử thách tiếp theo (VD: phải leo ngược xuống) + 1 câu hỏi ngắn (`Würdest du das tun?` / `Would you ever do this?`). Chừa `0,2s` tròn chữ cuối rồi cắt lặp.

### 4. Packaging Shorts

* **Thumbnail:** Chọn frame hội tụ đủ **độ cao chóng mặt + hành động tay rõ nét + mục tiêu**. Chữ 2–3 từ cỡ lớn đặt ở khoảng trời trống (`NUR MIT NÄGELN!` / `ONLY NAILS!`).
* **Pinned Comment:** Hỏi thẳng về **mức giá/tiền** để kích thích tranh luận (`Bei welchem Preis würdest du da hochklettern?` / `How much money would it take for you to do this?`).

---

## PHẦN 2: CÔNG THỨC LONG-FORM — WELT KOMPASS (8 – 15 PHÚT)

### 1. Định vị nội dung *Welt Kompass*

* **Chủ đề:** Khám phá những nghề nguy hiểm nhất thế giới, những vùng đất khắc nghiệt/bị cô lập nhất hành tinh, hoặc những tuyến đường/công trình sinh tử nơi con người đối mặt với thiên nhiên.
* **Phong cách:** Tài liệu hiện đại chuẩn truyền hình Đức (nhịp gọn, tôn trọng nhân vật, giàu thông tin địa lý–kinh tế–xã hội, không giật gân rẻ tiền).

### 2. Cấu trúc kịch bản 6 phần (Tối ưu Watch Time & AVD > 50%)

1. **`0:00 – 0:50` (The Hook & High Stakes):**
   * Bắt đầu bằng 1 cảnh quay POV nghẹt thở nhất (kèm `3 – 5 giây` Raw Audio).
   * Đặt ngay nghịch lý trung tâm: *Tại sao giữa thế kỷ 21 vẫn có những con người chấp nhận rủi ro sinh tử ở nơi này?*
2. **`0:50 – 2:30` (Tọa độ & Bối cảnh — *Der Kompass*):**
   * Dùng bản đồ đồ họa (Map Zoom) định vị chính xác vùng đất/độ cao/khí hậu khắc nghiệt.
   * Đưa 3 con số cốt lõi (nhiệt độ, độ cao, tỷ lệ tai nạn hoặc mức thu nhập thực tế).
3. **`2:30 – 6:00` (Hành trình & Kỹ thuật sinh tồn):**
   * Đi sâu vào quy trình làm việc/di chuyển từng bước. Giải thích *tại sao* họ dùng công cụ thô sơ thay vì máy móc hiện đại (yếu tố địa hình, chi phí, truyền thống).
   * Cài **Pattern Interrupt** mỗi `60 – 90 giây` (chuyển sang bản đồ, cận cảnh công cụ, hoặc `3 giây` chỉ có âm thanh hiện trường).
4. **`6:00 – 9:30` (Điểm gãy & Rủi ro thực tế — *The Zero Margin*):**
   * Phân tích tình huống nguy hiểm nhất (thời tiết đổi đột ngột, sạt lở, hỏng thiết bị). Giọng đọc trầm xuống, nhịp cắt nhanh hơn.
5. **`9:30 – 12:00` (Giá trị nhân văn & Kinh tế — *The Payoff*):**
   * Hoàn thành công việc/chuyến đi. Nói rõ số tiền họ kiếm được đổi lại cho gia đình và ý nghĩa thực sự đằng sau công việc đó (tạo cảm xúc đọng lại, kéo Like và Comment chất lượng).
6. **`12:00 – 12:45` (Kết mở & Điều hướng):**
   * 1 câu đúc kết giàu sức nặng về giới hạn của con người, sau đó nối trực tiếp sang 1 tập *Welt Kompass* khác cùng chủ đề.

---

## PHẦN 3: CHECKLIST KIỂM DUYỆT TRƯỚC KHI XUẤT FINAL

* \[ \] **Âm thanh thật 100%:** Đã xóa sạch SFX ghép ngoài bị giả/lệch nhịp; giữ Raw Audio tự nhiên khớp hình từng miligiây.
* \[ \] **Watermark sạch & thẩm mỹ:** Hộp nhãn tên kênh vừa khít, gọn gàng, không che mất góc nhìn xuống vực.
* \[ \] **Phụ đề khớp 100% voice:** Không nuốt từ, không sai chính tả/dấu câu.
* \[ \] **Đuôi âm tròn chữ:** Chừa `0,2 giây` cuối cho Shorts để loop mượt.