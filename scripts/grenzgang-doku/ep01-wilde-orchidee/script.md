# DACH EXTREM-JOBS / SURVIVAL DOKU — SHORT EP01 (EDL & CHANNEL SETUP)

**Nguồn video gốc:** `Cành Khô có cây hoa lan Nằm Tận Nơi Xa Nhất...mp4` (9:16, 8:12)\
**Thời lượng Output mục tiêu:** `34.5 giây` (1080x1920, 60fps)\
**Chi phí ước tính:** \~215 credit ElevenLabs (`eleven_flash_v2_5` / `eleven_turbo_v2_5`)

---

## PHẦN 1: THÔNG SỐ KỸ THUẬT & XỬ LÝ FILE CHO AGENT

* **Tắt 100% âm thanh gốc:** Dùng cờ `-an` khi chạy FFmpeg `trim` từng phân đoạn.
* **Xử lý Watermark `"vàng seo chở"` (BẮT BUỘC):**
  * *Ưu tiên 1:* Thay bằng file gốc sạch không dính chữ (nếu mốc thời gian khớp).
  * *Ưu tiên 2 (nếu dùng file hiện tại):* Zoom khung hình lên `115%` và dịch nhẹ sang trái để đẩy chữ ra ngoài khung, **hoặc** đặt 1 thẻ nhãn tài liệu nền tối mờ (`rgba(0,0,0,0.65)`) ghi `DOKU · SÜDOSTASIEN` đè gọn lên đúng vị trí chữ đó.
* **Nhãn an toàn BKT (Brand Safety):** Chèn dòng chữ nhỏ, mảnh, độ mờ 70% ở góc trên bên trái xuyên suốt video: `Dokumentation · Bitte nicht nachmachen`.
* **Cấu hình Voice Đức (ElevenLabs):**
  * Model: `eleven_flash_v2_5` hoặc `eleven_turbo_v2_5`
  * Preset: Stability `40%` | Style `20%` | Speed `1.05x` (giọng kể tài liệu trầm, dứt khoát).
* **Quy tắc Mix Audio:**
  * Voice Đức: `-3 dB` đến `-1 dB`
  * SFX (Gió trên cao, gỗ mục nứt, nhịp tim, dao cạo gỗ): `-10 dB` đến `-8 dB`
  * Nhạc nền (*Dark Tension / Cinematic Drone*): `-18 dB` đến `-15 dB` (bật Auto-ducking xuống `-22 dB` khi có voice, đẩy lên `-14 dB` ở đoạn tắt voice `00:15.5 – 00:18.0`).
* **Subtitle tiếng Đức:** Font `Montserrat ExtraBold`, chữ trắng viền đen mỏng, hiện từng cụm 2–3 từ ở vùng an toàn giữa màn hình (cao hơn đáy 35%). Highlight màu vàng tươi (`#FFD600`) đúng 3 cụm từ khóa: `OHNE SEIL`, `WILDE ORCHIDEE`, `NUR EINE HAND`.
* **Zero Outro:** Cắt cụt video và nhạc sau đúng `0.15s` kể từ khi dứt chữ cuối cùng (`tun?`), không fade-out.

---

## PHẦN 2: BẢNG TIMELINE CẮT CỨNG (EDL) CHO AGENT

| STT | Timeline Output | Cắt từ file gốc (`start → end`) | Hình ảnh thực tế | Voice Đức (`de-DE`) | SFX & Nhạc nền |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **01** | `00:00.0 – 00:02.5` | `00:00.0 → 00:02.5` | Hai tay cầm dao rựa, nhìn xuống tán rừng sâu hun hút. | *Über dreißig Meter über dem Abgrund –* | `00:00.0` Đập **Riser + Bass Sub Drop** + nền gió rít trên cao (`high_altitude_wind`). Nhạc Drone trầm vào nhẹ. |
| **02** | `00:02.5 – 00:05.0` | `00:03.5 → 00:06.0` | Tay bám cành khô, góc máy liếc dọc xuống vực sâu. | *ohne Seil, auf einem morschen Ast.* | SFX vỏ cây sột soạt (`wood_scrape`). Giữ Drone trầm (`-20 dB`). |
| **03** | `00:05.0 – 00:07.5` | `00:15.5 → 00:18.0` | Tay chỉ thẳng ra đầu cành khô dài ngoằng giữa thung lũng. | *Wofür riskiert dieser Mann sein Leben?* | SFX `whoosh` nhẹ khi chỉ tay. Bắt đầu vào **nhịp trống tim / tick-tock chậm** (`-18 dB`). |
| **04** | `00:07.5 – 00:10.5` | `01:01.0 → 01:04.0` | Hai tay trần trượt trên thân cành trơn nhẵn, bò ra ngoài. | *Jeder Zentimeter nach vorn kann der letzte sein.* | Tiếng tay ma sát gỗ + gió rít mạnh hơn. Nhịp trống tăng dần (`-16 dB`). |
| **05** | `00:10.5 – 00:13.0` | `02:54.0 → 02:56.5` | Cành thu hẹp dần, gỗ khô bạc màu. | *Das Holz ist trocken und brüchig.* | **SFX gỗ mục kêu cót két / nứt nhẹ** (`wood_creak_crack`) đúng chữ *brüchig*. Đẩy lớp dây căng (*tense strings*). |
| **06** | `00:13.0 – 00:15.5` | `03:44.0 → 03:46.5` | Ngoái nhìn lại thân cây chính tít phía sau. | *(Ngừng voice 0,5s)* | SFX gió quật mạnh vào mic (`wind_gust`). Giữ lớp dây căng. |
| **07** | `00:15.5 – 00:18.0` | `05:24.0 → 05:26.5` | Ngồi vắt vẻo chót vót đầu cành, nhìn thẳng xuống vực. | **(TẮT VOICE 2,5s — Để hình ảnh gây lạnh sống lưng)** | **NGẮT TRẮNG NHẠC `0,4s`** ở `00:15.5`. Đập **nhịp tim đôi (`heartbeat_double`) + tiếng cành rắc nhẹ**, rồi thả âm trầm vào lại. |
| **08** | `00:18.0 – 00:21.5` | `04:09.5 → 04:13.0` | Cận cảnh đầu cành rỗng ruột và cây lan rừng mọc chơ vơ. | *Sein Ziel hängt ganz am Ende: eine seltene wilde Orchidee.* | SFX `reveal_hit` nhẹ khi lộ cây lan. Nhạc chuyển tông kịch tính + tò mò. |
| **09** | `00:21.5 – 00:25.0` | `05:36.0 → 05:39.5` | Dùng mũi dao dài tách gốc lan khỏi vỏ cây. | *Sammler zahlen dafür oft mehr als einen Monatslohn.* | SFX lưỡi dao cạo gỗ (`knife_scrape_wood`). Đẩy nhạc lên cao trào nhẹ (`-15 dB`). |
| **10** | `00:25.0 – 00:28.0` | `05:49.0 → 05:52.0` | Cầm trọn cây lan rừng trên tay giữa không trung. | *Ein falscher Griff – und alles ist vorbei.* | Tiếng gió vù qua tai. Đỉnh nhịp trống ở `00:27.5`. |
| **11** | `00:28.0 – 00:31.5` | `06:18.0 → 06:21.5` | Một tay ôm lan, bò giật lùi dọc cành hẹp về trong. | *Für den Rückweg bleibt ihm nur eine Hand frei.* | Tiếng gỗ kêu kẽo kẹt nhẹ. Giảm nhẹ độ dồn (`-18 dB`). |
| **12** | `00:31.5 – 00:34.5` | `06:59.0 → 07:02.0` | Nhìn lại cả đoạn cành khô dài hun hút vừa chinh phục. | *Würdest du das jemals tun?* | Gió lặng đột ngột. **Cắt cụt nhạc + video sau `0,15s` (Zero Outro).** |

---

## PHẦN 3: LỜI THOẠI SẠCH TIẾNG ĐỨC (CHIA 2 ĐOẠN ĐỂ GIỮ KHOẢNG LẶNG 2,5s)

**Đoạn 1 (`00:00.0 – 00:13.0`):**

```text
Über dreißig Meter über dem Abgrund – ohne Seil, auf einem morschen Ast. Wofür riskiert dieser Mann sein Leben? Jeder Zentimeter nach vorn kann der letzte sein. Das Holz ist trocken und brüchig.
```

*(Chừa khoảng lặng 2,5 giây cho Cảnh 07: `00:15.5 – 00:18.0`)*

**Đoạn 2 (`00:18.0 – 00:34.5`):**

```text
Sein Ziel hängt ganz am Ende: eine seltene wilde Orchidee. Sammler zahlen dafür oft mehr als einen Monatslohn. Ein falscher Griff – und alles ist vorbei. Für den Rückweg bleibt ihm nur eine Hand frei. Würdest du das jemals tun?
```

---

## PHẦN 4: METADATA XUẤT BẢN & THUMBNAIL CHO SHORT EP01

### 1. Tiêu đề & Mô tả (YouTube Studio)

* **Title (38 ký tự):** `30 Meter hoch – OHNE Seil auf morschem Ast 😱` *(Phương án 2 thiên tài liệu: `Lebensgefahr für eine einzige Pflanze 🌿`)*
* **Description:**

  ```text
  Über 30 Meter über dem Boden, ohne jede Sicherung, auf einem trockenen Ast – alles für eine seltene wilde Orchidee im Hochland Südostasiens.
  
  Hinweis: Dies ist eine dokumentarische Aufnahme realer Arbeitsbedingungen. Bitte niemals nachmachen.
  
  #extremjobs #höhenangst #doku #überleben #shorts
  ```
* **Pinned Comment (Ghim ngay sau khi đăng):**

  > `Ganz ehrlich: Ab welchem Betrag würdest du auf diesen Ast klettern – oder niemals im Leben? 👇`

### 2. Ý tưởng Thumbnail / Cover Frame cho Shorts

*Lưu ý: Trên YouTube Shorts, bạn chọn trực tiếp khung hình bìa (Thumbnail) ngay lúc upload trên app YouTube điện thoại để kéo CTR ở trang chủ (Browse Feed) và trang kênh.*

* **Khung hình đắt nhất để chọn làm Cover:** Mốc **`05:24` (Cảnh 07)** hoặc **`00:01` (Cảnh 01)** — góc POV thấy rõ đôi chân/đôi tay trên cành cây trắng mốc, phía dưới là khoảng không sâu hun hút phủ rừng xanh.
* **Text Overlay (nếu muốn chèn cố định 0,2s đầu để làm bìa cực hút):**
  * 2 dòng ngắn giữa màn hình, font `Anton` / `Montserrat ExtraBold`, chữ trắng/vàng viền đen dày:
    * Dòng 1: `OHNE SEIL` (Màu đỏ `#FF3B30` hoặc vàng `#FFD600`)
    * Dòng 2: `30 METER HOCH` (Màu trắng `#FFFFFF`)
  * Tuyệt đối không đặt chữ ở 20% trên cùng và 30% dưới cùng để không bị giao diện Shorts che.

---

## PHẦN 5: METADATA TẠO KÊNH MỚI THỊ TRƯỜNG DACH (NGÂM 3–5 NGÀY)

### 1. Đề xuất Tên kênh & Handle (Phong cách Tài liệu / Sinh tồn gọn gàng)

1. **Grenzgang Doku** (`@GrenzgangDoku`) — *Nghĩa: "Đi trên lằn ranh", rất chất Đức, bao trọn cả nghề nguy hiểm, sinh tồn, độ cao.* **(Khuyên dùng)**
2. **ExtremAlltag** (`@ExtremAlltagDE`) — *Nghĩa: "Đời thường khắc nghiệt", cực hợp cho các nghề mưu sinh nguy hiểm khắp thế giới.*
3. **Am Limit Doku** (`@AmLimitDoku`) — *Ngắn gọn, dễ nhớ, đúng gu kênh tài liệu DACH.*

### 2. Cài đặt chuẩn DACH (YouTube Studio → Settings)

* **Country of residence:** `Germany (Deutschland)`
* **Default video language:** `German (Deutsch)`
* **Category:** `People & Blogs` hoặc `Education` (khuyên dùng `Education` để tăng độ tin cậy về Brand Safety cho các cảnh mạo hiểm).
* **Channel Keywords:** `extremjobs, gefährlichste jobs der welt, höhenangst, survival doku, realität, abenteuer, dokumentation deutsch, am limit, handwerk extrem, naturgewalten`

### 3. Giới thiệu kênh (Channel Description — Tiếng Đức chuẩn)

```text
Willkommen bei Grenzgang Doku!

Hier zeigen wir die extremsten Jobs, gefährlichsten Arbeitswege und härtesten Überlebensgeschichten weltweit – echt, ungeschönt und kompakt dokumentiert.

Von schwindelerregenden Höhen bis in die tiefsten Wälder: Wie Menschen jeden Tag ans Limit gehen, um zu überleben.

⚠️ Hinweis: Alle gezeigten Aufnahmen dienen ausschließlich der Dokumentation realer Lebens- und Arbeitsbedingungen. Bitte niemals nachmachen.
```

### 4. Bộ nhận diện tối giản (Branding)

* **Avatar:** Nền tối `#0F1419`, chữ viết tắt `GD` (font dày, sắc nét) kèm 1 đường gạch chéo hoặc viền cảnh báo màu vàng đen/đỏ cam (`#FF5722` hoặc `#FFD600`).
* **Banner:** Ảnh rừng núi/vách đá tối màu, chữ giữa: `GRENZGANG DOKU` — dòng phụ: `ECHTE EXTREME · WELTWEIT`.