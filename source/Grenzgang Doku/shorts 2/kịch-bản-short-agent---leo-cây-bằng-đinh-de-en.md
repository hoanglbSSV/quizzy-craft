# PRODUCTION SPEC — SHORT: LEO CÂY CHẾT BẰNG BÚA & ĐINH SẮT (DE & EN)

* **File nguồn (`SOURCE_VIDEO`):** `Chinh Phục Ngọn Cây Khô Cao Nhất Vùng Để Hái Hoa Lan, Vàng Seo Chớ Gặp Bất Ngờ! #vangseocho.mp4` (`10:06`)
* **Định dạng:** YouTube Shorts (`1080x1920`, 9:16) · **Thời lượng mục tiêu:** `25.0 giây` (**Zero Outro**, cắt cụt để ăn vòng lặp)
* **Phiên bản xuất:**
  1. **Tiếng Đức (`de-DE` — Kênh chủ lực):** Nhãn kênh `GRENZGANG DOKU`
  2. **Tiếng Anh (`en-US` — Kênh *Zero Margin*):** Nhãn kênh `ZERO MARGIN`

---

## 1. XỬ LÝ WATERMARK BẰNG NHÃN TÊN KÊNH (BẮT BUỘC)

Trong file nguồn, dòng watermark màu xanh lá **`FB,vàng seo chớ`** nằm nghiêng nhẹ ở vùng **1/4 dưới màn hình (khoảng `y = 70% – 82%`, căn giữa hơi lệch phải)**.

### Hướng dẫn che phủ tự nhiên cho Agent (GSAP / FFmpeg)

1. **Lớp nền phụ (Bottom Vignette):** Thêm một dải gradient tối mượt từ dưới lên (`opacity: 0%` ở `y = 65%` đến `opacity: 75%` ở đáy `y = 100%`) để làm dịu nền lá xanh và tăng độ tương phản cho chữ.
2. **Nhãn tên kênh (Channel Badge Overlay) đè trực tiếp lên vùng watermark:**
   * **Vị trí:** Đặt thanh badge nằm ngang cố định tại đúng tọa độ đè kín dòng `FB,vàng seo chớ` (khoảng `y = 74% – 79%`, căn giữa màn hình).
   * **Thiết kế:** Hộp bo góc gọn, nền đen mờ đặc (`rgba(15, 20, 25, 0.92)`), viền trái dày `4px` màu vàng cảnh báo `#FFD600`, đổ bóng nhẹ để che kín 100% chữ xanh bên dưới mà nhìn vẫn giống giao diện phim tài liệu chuẩn.
   * **Nội dung trên nhãn:**
     * Bản Đức: `GRENZGANG DOKU · DOKUMENTATION`
     * Bản Anh: `ZERO MARGIN · DOCUMENTARY`
3. **Vị trí Subtitle:** Đẩy toàn bộ phụ đề động lên **phía trên nhãn tên kênh** (khoảng `y = 60% – 68%`) để không bị đè vào badge và nằm gọn trong vùng an toàn của YouTube Shorts.
4. **Dòng cảnh báo nhỏ góc trên trái (`y = 6%`):**
   * Bản Đức: `Dokumentation · Nicht nachmachen`
   * Bản Anh: `Documentary · Do not attempt`

---

## 2. CHIẾN LƯỢC MIX ÂM THANH & CHỌN GIỌNG (VOICE CASTING)

### Hướng dẫn chọn giọng (Ưu tiên độ tự nhiên số 1)

* **Model:** Dùng model chất lượng cao nhất có độ biểu cảm tự nhiên (ví dụ `eleven_multilingual_v2`, **không dùng** bản rút gọn/tiết kiệm bị phẳng giọng).
* **Thông số gợi ý:** `stability: 0.32 – 0.40`, `similarity_boost: 0.75 – 0.80`, `style: 0.15 – 0.25`.
* **Sắc thái giọng:** Nam trung–trầm, hơi khàn nhẹ, kiểu người kể chuyện tài liệu đời thường (*gritty, grounded documentary narrator*). Tránh giọng phát thanh viên bóng bẩy.
* **Nhịp đọc:** Câu mở đầu (`Kein Seil. Kein Gurt.` / `No rope. No harness.`) đọc chậm, dứt khoát. Trước khoảng lặng `0:12.5`, hạ nhẹ tông giọng để chuyển mượt sang tiếng thở dốc thật.

### Mix 3 lớp âm thanh (Điểm giữ chân chính)

1. **Voiceover:** `-1 dB` đến `-3 dB` (rõ, sạch).
2. **Nhạc nền (Dark Drone / Tension Ambient):** Để cực nhỏ `-24 dB` đến `-28 dB`, **tắt hẳn (mute)** trong 2 khoảng lặng vàng.
3. **Âm thanh gốc (`Raw Audio` — Tiếng búa đập + Tiếng thở dồn dập + Gió):**
   * Giữ lót xuyên suốt phía sau voice ở mức `-14 dB` đến `-16 dB` (lọc nhẹ tạp âm rè nếu cần nhưng **tuyệt đối không lọc mất tiếng thở và tiếng búa**).
   * **Khoảng lặng vàng #1 (`0:00.0 – 0:01.2`):** Đẩy `Raw Audio` lên `0 dB` (chỉ có 2 tiếng búa đập đinh *CỐP! CỐP!* + gió rít) trước khi voice vào.
   * **Khoảng lặng vàng #2 (`0:12.5 – 0:15.0`):** Ngắt toàn bộ voice & nhạc nền trong **2,5 giây**, đẩy `Raw Audio` lên `0 dB` để khán giả nghe trọn **tiếng thở dồn dập nặng nề + tiếng cành cây khô**.

---

## 3. BẢNG DỰNG CHI TIẾT (EDL — 25.0 GIÂY, ZERO OUTRO)

| Mốc giây xuất | Đoạn cắt từ `SOURCE_VIDEO` | Hành động hình ảnh | Mix âm thanh & Highlight (`#FFD600`) |
| :--- | :--- | :--- | :--- |
| **`0:00.0 – 0:01.2`**<br>*(Hook SFX)* | `00:56.0 – 00:57.2` | Bám sát thân cây chết, vung búa đập mạnh vào đinh sắt. | **Raw Audio `0 dB`** (tiếng búa *CỐP! CỐP!*). Chưa vào voice. |
| **`0:01.2 – 0:05.0`**<br>*(Hook Voice)* | `00:57.2 – 00:59.5` → cắt nhanh sang `01:08.0 – 01:10.0` | Đập đinh trên thân cây dựng đứng giữa biển rừng, không dây bảo hộ. | Vào Voice Phần 1. Highlight: `KEIN SEIL` / `NO ROPE`, `EISENNÄGEL` / `IRON NAILS`. |
| **`0:05.0 – 0:10.0`**<br>*(Leo cao)* | `04:38.0 – 04:40.5` → `05:10.0 – 05:12.5` | Tự đóng thang đinh lên thân cây chết, đứng dạng chân trên cành cong giơ búa. | Giữ tiếng búa + tiếng thở lót `-15 dB`. Highlight: `30 METER` / `100 FEET`, `TOTER BAUM` / `DEAD TREE`. |
| **`0:10.0 – 0:12.5`**<br>*(Căng thẳng)* | `07:38.0 – 07:40.5` | Góc quay 360° nhìn thẳng xuống vực sâu qua đôi giày vải đỏ. | Giọng hạ thấp căng thẳng. Highlight: `LOCKERER NAGEL` / `LOOSE NAIL`. |
| **`0:12.5 – 0:15.0`**<br>*(Khoảng lặng vàng)* | `07:40.5 – 07:42.0` → `07:20.0 – 07:21.5` | Đứng chênh vênh rồi ôm chặt thân cây thở dốc giữa gió. | **TẮT VOICE & NHẠC.** Đẩy **Raw Audio `0 dB`** (tiếng thở dồn dập + gió rít). |
| **`0:15.0 – 0:21.0`**<br>*(Giải mã mục tiêu)* | `05:45.0 – 05:48.0` → `06:15.0 – 06:18.0` | Cận cảnh tay giữ thân cây, dùng dao tách bụi lan rừng khổng lồ trên ngọn. | Vào Voice Phần 2 + nhạc nền nhẹ. Highlight: `WILDE ORCHIDEE` / `WILD ORCHID`, `MONATSLOHN` / `MONTH'S PAY`. |
| **`0:21.0 – 0:25.0`**<br>*(Chốt + Loop)* | `07:12.0 – 07:14.0` → `08:20.0 – 08:22.0` | Đứng hẳn trên cành ngang giữa trời rồi bắt đầu tụt ngược xuống từng chiếc đinh. | Cắt cụt lập tức ngay sau chữ cuối (**Zero Outro**) để bật vòng lặp về `0:00`. |

---

## 4. LỜI THOẠI CHẠY TTS (CHIA 2 PHẦN ĐỂ CHỪA KHOẢNG LẶNG 2,5 GIÂY)

### A. Bản Tiếng Đức (`de-DE`)

* **Phần 1 (`0:01.2 – 0:12.5`):**

```text
Kein Seil. Kein Gurt. Nur ein Hammer – und ein paar Eisennägel. Dreißig Meter über dem Dschungel hämmert er sich seine eigene Leiter in einen toten Baum. Ein einziger lockerer Nagel – und es gibt kein Zurück.
```

* *(Chừa 2,5 giây Raw Audio tiếng thở dồn dập từ `0:12.5 – 0:15.0`)*
* **Phần 2 (`0:15.0 – 0:25.0`):**

```text
Sein Ziel hängt ganz oben: eine seltene wilde Orchidee. Für Sammler oft ein ganzer Monatslohn. Und jetzt muss er den ganzen Weg rückwärts wieder runter. Würdest du das tun?
```

### B. Bản Tiếng Anh (`en-US` — *Zero Margin*)

* **Phần 1 (`0:01.2 – 0:12.5`):**

```text
No rope. No harness. Just a hammer — and a handful of iron nails. A hundred feet above the jungle, he hammers his own ladder straight into a dead tree. One loose nail — and it’s over.
```

* *(Chừa 2,5 giây Raw Audio tiếng thở dồn dập từ `0:12.5 – 0:15.0`)*
* **Phần 2 (`0:15.0 – 0:25.0`):**

```text
His target is at the very top: a rare wild orchid worth a full month's pay. Now he has to climb all the way back down. Would you ever do this?
```

---

## 5. THUMBNAIL & METADATA ĐĂNG KÊNH

### Thumbnail (Xuất trực tiếp từ frame đắt giá nhất)

* **Frame chọn:** **`05:12` – `05:14`** (đứng dạng hai chân trên cành cây chết cong queo, tay giơ búa cao đóng đinh, bụi lan rừng ngay cạnh mặt, vực rừng sâu phía dưới).
* **Xử lý:** Đặt nhãn tên kênh che gọn watermark xanh lá ở phía dưới; thêm chữ lớn viền đen ở khoảng trời trắng phía trên cùng:
  * Bản Đức: **`NUR MIT NÄGELN!`**
  * Bản Anh: **`ONLY NAILS!`**

### Metadata Bản Đức (`de-DE`)

* **Title:** `Er hämmert Nägel in einen toten Baum – 30m hoch, ohne Seil 😨`
* **Description:**

```text
30 Meter über dem Dschungel, kein Seil, kein Gurt – nur ein Hammer und ein paar Eisennägel in einem toten Baum. Warum riskiert er alles für diesen Aufstieg?

Dokumentarische Aufnahmen aus dem Hochland Südostasiens. Bitte nicht nachmachen.

#gefährlichejobs #höhenangst #extrem #überleben #kurzdoku #shorts
```

* **Pinned Comment:**

```text
Ganz ehrlich: Bei welchem Preis würdest du da hochklettern – oder niemals im Leben? 👇
```

### Metadata Bản Anh (`en-US` — *Zero Margin*)

* **Title:** `100 Feet Up Using ONLY Nails & a Hammer… No Rope 😨`
* **Description:**

```text
100 feet above the jungle floor — no rope, no harness, just a hammer and a handful of iron nails driven into a dead tree. Why would anyone risk everything to reach the top?

Documentary footage from the highlands of Southeast Asia. Please do not attempt.

#dangerousjobs #sweatypalms #heights #survival #minidocumentary #shorts
```

* **Pinned Comment:**

```text
Be honest: how much money would it take for you to climb that dead tree with just nails? 👇
```