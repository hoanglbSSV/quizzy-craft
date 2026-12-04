# XLINK – Launching Video · Production Brief

> **Đối tượng đọc:** AI lập trình (Claude Sonnet 5.5) dựng video bằng HTML.
> **Hãy đọc hết file này trước khi viết dòng code đầu tiên.**
> **Trạng thái brief (cập nhật 12/11/2026): BẢN DỰNG TẠM** theo kịch bản và tính năng phần mềm. Chưa có VO, chưa có nhạc (nhạc sẽ do chủ dự án tìm và ghép sau). Thời lượng đã chốt **4:50 (290 s)**. **Video đầy đủ 290 s đã được dựng (mục 11).** Lời đọc đã tách thành 41 clip và có hướng dẫn tạo voice, chọn nhạc: xem `XLINK_voice_script.md`.
> **Nguồn:** (1) kịch bản "XLINK – Product Launching Video" (docx), (2) "XLink HRM – Manual Guide v1.0, 10/2026" (PDF 31 trang, có ảnh chụp màn hình phần mềm).
> Lời đọc (VO) trong file này là **nguyên văn từ kịch bản gốc, không được sửa chữ**. Phần thiết kế, chuyển cảnh, hiệu ứng, thời lượng từng nhịp là đề xuất của brief này.

---

## 0. Tóm tắt nhanh

- **Sản phẩm:** XLink HRM – "1-Stop HRTech Solution", phần mềm quản trị nhân sự trọn gói cho doanh nghiệp Việt Nam: hồ sơ, hợp đồng, chấm công GPS, lương, tuyển dụng, KPI, đánh giá, đào tạo, báo cáo (có Hỏi AI) và app điện thoại cho nhân viên.
- **Video:** 4 phút 50 giây (290 s), 16:9, 1920×1080, 30 fps. Giọng điệu: *Inspirational – Professional – Confident – Futuristic*.
- **Hành trình kể chuyện:** Thách thức quản trị → Giải pháp XLINK → Trải nghiệm hệ thống → Giá trị cho doanh nghiệp → Tuyên ngôn thương hiệu.
- **Ba thông điệp chính (Key Content)** dùng làm chữ trên màn hình:
  - `01` **ONE-STOP HRTECH** – Một hệ thống – Kết nối toàn bộ nghiệp vụ nhân sự.
  - `02` **SMART & CONNECTED** – Một nền tảng – Kết nối HR, nhà quản lý và nhân viên.
  - `03` **PEOPLE PERFORMANCE** – Từ quản trị nghiệp vụ đến nâng cao hiệu suất nguồn lực.
- **Ý tưởng hình ảnh xuyên suốt: "Dòng chảy dữ liệu".** Một đường sáng màu teal (lấy cảm hứng từ vệt cong trong logo XLink) chạy qua cả video. Cảnh 1 nó bị đứt gãy và rời rạc, cảnh 2 nó nối liền, cảnh 3–4 nó đi qua từng module và từng vai trò, cảnh 5 nó vươn lên, cảnh 6 nó vẽ ra logo. Lời thoại cảnh 4 nói đúng ý này: "Một dòng chảy dữ liệu xuyên suốt."
- **Tỉ lệ nhịp dựng:** khoảng 30% kể chuyện, 50–60% giới thiệu sản phẩm, 20% thương hiệu.

**Việc phải làm:** dựng video hoàn chỉnh (hình + phụ đề + âm thanh) từ HTML, xuất MP4 và file phụ đề SRT.

**Việc không được làm:**
- Không sửa chữ trong lời đọc (VO).
- Không dùng CDN, font, ảnh hay video từ internet khi render. Mọi thứ phải nằm trong repo.
- Không bịa tính năng hay con số ngoài những gì có trong tài liệu hướng dẫn (xem mục 7 về dữ liệu minh hoạ).
- Không dùng tên người, số liệu thật trong ảnh chụp ở cận cảnh (xem mục 2.5).
- Không dùng footage hay ảnh stock. Toàn bộ hình ảnh tự dựng bằng HTML/CSS/SVG/Canvas và ảnh chụp phần mềm.

---

## 1. Thông số đầu ra

| Hạng mục | Giá trị |
|---|---|
| Khung hình | 1920×1080 (16:9) |
| FPS | 30 |
| Tổng thời lượng | **4:50 (290 giây)**, xem mục 5 |
| Video | MP4, H.264, yuv420p, CRF 16–18 (hoặc bitrate ≥ 16 Mbps) |
| Âm thanh | AAC 48 kHz, stereo, độ to tổng ≈ −16 LUFS |
| Phụ đề | Tiếng Việt, **burn-in** trong video, và xuất kèm file `.srt` |
| Tên file | `out/xlink-launch-4k50.mp4`, `out/xlink-launch.vi.srt` |
| Safe area | Lề 96 px mọi cạnh cho chữ và logo. Phụ đề nằm trong 140 px phía dưới |

---

## 2. Nguồn dữ liệu và chuẩn bị asset

### 2.1 File đầu vào (người dùng đặt vào repo)

```
source/xlink-hrm/XLink-HRM-Manual Guide.pdf        (tên thật có dấu cách)
source/xlink-hrm/XLINK- video sản phẩm.docx
```

### 2.2 Trích ảnh từ PDF

1. Máy dựng **không có poppler** (`pdfimages`/`pdftoppm`) nhưng có Python + PyMuPDF (`import pymupdf`). Dùng `page.get_images()` để liệt kê ảnh nhúng và độ phân giải gốc, ghi vào `assets/images/_inventory.md`. **Đã kiểm tra:** PDF chứa ảnh nhúng nguyên bản **1200×750** cho ui-01…ui-17, 1210×844 (ui-18, 3 điện thoại), 800×844 (ui-19, 2 điện thoại), bìa 1240×1754. Trang ảnh khớp đúng bảng 2.3 (ui-01 = trang 5, ui-05 = trang 11…). Ảnh sắc nét, **không cần crop thủ công** như giả định ban đầu.
2. Trích bằng `pymupdf.Pixmap(doc, xref).save()` (tương đương `pdfimages -png`). Nếu ra đủ ảnh chụp màn hình, đổi tên theo ID ở bảng 2.3 (thứ tự ảnh trong PDF khớp thứ tự bảng).
3. Nếu không tách được (ảnh bị cắt hoặc ghép vào trang), dùng `pdftoppm -r 250 -png` rồi **crop thủ công** từng ảnh. Xem lại từng file bằng mắt để chắc chắn đã crop đúng.
4. Ảnh `ui-18` có **3 điện thoại trong một ảnh**, `ui-19` có **2 điện thoại**. Crop riêng từng điện thoại thành `ui-18a/b/c`, `ui-19a/b`.
5. Trang 1 (bìa) chứa logo XLink và bảng màu thương hiệu. Render trang 1 ở 300 dpi để lấy logo và để lấy mã màu bằng công cụ chấm màu (eyedropper).

### 2.3 Danh mục ảnh chụp màn hình

| ID | Tên (caption trong PDF) | Trang | Nội dung đáng dùng | Chất lượng / lưu ý | Dùng ở cảnh |
|---|---|---|---|---|---|
| ui-01 | Trang Tổng quan | 5 | Thanh menu 9 phân hệ; 4 ô cảnh báo; "Nhân sự đang làm việc 58"; "Biến động nhân sự 12 tháng" (đường area màu teal); "Đơn từ gần đây"; "Cơ cấu nhân sự" | **Ảnh đẹp nhất để mở màn sản phẩm.** Có tên người thật → xem 2.5 | S2, S4-HR |
| ui-02 | Danh mục | 7 | Cây cơ cấu tổ chức bên trái, chi tiết đơn vị bên phải | Dùng được. Có tên công ty trong ảnh | S3-A |
| ui-03 | Chấm công – Tổng quan | 9 | Các ô: có lịch làm, đã chấm công, đi trễ, nghỉ phép; "Việc cần xử lý"; "Kỳ công tháng 11/2026" | Phần lớn số liệu = 0, trông "trống" → **tự dựng lại** | S3-B (tham khảo) |
| ui-04 | Quản trị hệ thống | 10 | Bảng tài khoản, "Nhóm quyền & phạm vi" (ví dụ Cửa hàng trưởng · CH 99 Xuân Thủy) | Dùng được cho ý "phân quyền theo phạm vi". Có tên thật | S4-HR |
| ui-05 | Hồ sơ nhân viên | 11 | 4 thẻ số (58 đang làm, 1 thử việc, 9 cần bổ sung hồ sơ), danh sách có thanh % hoàn thiện hồ sơ | Dùng được. Có tên thật | S3-A, S3-D |
| ui-06 | Hợp đồng lao động | 12 | Bảng hợp đồng, trạng thái "Hiệu lực" | Dùng được, có tên thật | S3-A |
| ui-07 | Quyết định nhân sự | 13 | Bảng **trống** | **Không dùng ảnh gốc.** Tự dựng lại | S3-A |
| ui-08 | Thôi việc | 14 | Danh sách phiếu thôi việc | Không cần dùng | – |
| ui-09 | Bảo hiểm | 15 | Các ô số = 0 | **Không dùng ảnh gốc.** Tự dựng lại nếu cần | S3-A |
| ui-10 | Đơn từ | 17 | Danh sách **trống** | **Không dùng.** Tự dựng thẻ "Duyệt đơn" | S3-B, S4-QL |
| ui-11 | Bảng lương | 20 | Thanh tiến trình "Tính lương tháng", bảng đợt lương (Gross, Net, thuế TNCN), nút Tính / Duyệt | Dùng làm tham chiếu bố cục. Số liệu lẻ → **tự dựng lại cận cảnh** | S3-C |
| ui-12 | Chi lương | 21 | Phiếu thanh toán thôi việc | Không cần dùng | – |
| ui-13 | Tin tuyển dụng | 23 | Màn hình **trống**; có các tab Tổng quan, Kế hoạch & Nhu cầu, Tuyển dụng, Offer & Tiếp nhận, Báo cáo | **Không dùng ảnh gốc.** Tự dựng kanban | S3-D |
| ui-14 | Báo cáo công việc | 24 | Lịch tháng ghi nhật ký công việc, nút "Nộp báo cáo cho quản lý" | Dùng được cỡ nhỏ | S3-E, S4-QL |
| ui-15 | Mục tiêu & KPI | 25 | 4 ô BSC (Tài chính 40%, Khách hàng 25%, Quy trình nội bộ 20%, Học hỏi & phát triển 15%), bảng mục tiêu có thanh tiến độ và 12 cột mini theo tháng | **Ảnh giàu hình ảnh nhất, rất hợp để animate** | S3-E |
| ui-16 | Đào tạo | 26 | Bảng điều khiển: 5 người học, 90% hoàn thành, 81.9 điểm, biểu đồ cột "Lượt hoàn thành theo tháng" | Dùng được cỡ vừa | S3-F |
| ui-17 | Báo cáo | 27 | Ô nhập câu hỏi "Hỏi AI", các chip gợi ý, nút "Lập báo cáo" | Chưa có kết quả → **tự dựng lại có bảng và biểu đồ kết quả** | S3-G |
| ui-18a/b/c | App nhân viên: Trang chủ, Lịch làm, Yêu cầu | 28 | 3 màn hình điện thoại (nút "Chấm công vào 08:35", lịch tháng, lưới "Tạo đơn mới") | Dùng được. App dùng tông xanh chàm/tím, **khác tông teal của brand** → giữ nguyên, đặt trong khung điện thoại tối | S3-B, S4-NV |
| ui-19a/b | Phiếu lương và đơn nghỉ phép | 29 | Màn "Phiếu lương" (Tạm ứng lương 420.000đ, danh sách tháng), màn "Đơn nghỉ phép" | Dùng được | S3-C, S4-NV |

### 2.4 Logo
- Logo XLink gồm: chữ **XLink** đậm, vệt cong gradient teal → xanh đậm phía trên, dòng phụ **1-Stop HRTech Solution** (chữ "1-Stop" màu teal).
- Cắt logo từ trang 1. Nếu chỉ có bản raster, tạo 2 biến thể:
  - Nền sáng: dùng nguyên bản (nền trắng → `mix-blend-mode: multiply`).
  - Nền tối: bản trắng một màu (`filter: brightness(0) invert(1)`), hoặc yêu cầu bản vector từ khách hàng.
- Nếu có SVG, ưu tiên SVG để animate được nét vẽ vệt cong.

### 2.5 Quy tắc dùng ảnh chụp màn hình (bắt buộc)

1. **Độ phân giải:** ảnh trong PDF có thể thấp hơn 1080p. Tính hệ số phóng: `scale ≤ (độ rộng ảnh gốc ÷ độ rộng hiển thị)`. Không phóng quá mức đó, tránh ảnh bị vỡ. Muốn cận cảnh thì **dùng component tự dựng lại** (mục 7), không zoom ảnh gốc.
2. **Quyền riêng tư:** chủ dự án đã xác nhận **được dùng ảnh gốc trong tài liệu, kể cả tên người**. Cận cảnh vẫn ưu tiên component dựng lại với dữ liệu hư cấu (đã làm: bảng lương, kanban, lịch ca, duyệt đơn…). Tên người hư cấu dùng trong component: Nguyễn Thị Lan, Phạm Minh Châu, Trần Văn Minh, Lê Thu Hà.
3. **Màn hình trống** (ui-03, ui-07, ui-09, ui-10, ui-13, ui-17): không dùng ảnh gốc, dùng component dựng lại.
4. Đặt nhãn nhỏ **"Dữ liệu minh họa"** (≥ 20 px, độ mờ 50%) ở góc dưới phải trong các cảnh showcase.

---

## 3. Kỹ thuật dựng

### 3.1 Nguyên tắc bắt buộc
- **Timeline xác định (deterministic) và tua được (seekable):** toàn bộ animation chạy trên **một master timeline** (khuyến nghị GSAP, cài từ npm, không dùng CDN). Gọi `timeline.time(t)` ra đúng một khung hình duy nhất. Không dùng `Date.now()`, `requestAnimationFrame` tự do, CSS `animation`/`transition` không điều khiển được, hay `Math.random()` không có seed.
- Mọi yếu tố ngẫu nhiên (hạt, vị trí mảnh vỡ, grain) dùng **PRNG có seed** cố định.
- **Render theo từng khung hình:** tua timeline → chụp khung (Puppeteer) → ghép bằng ffmpeg cùng audio. **Dùng lại `tools/render.mjs` của repo này** (đồng hồ ảo `tools/virtual-clock.js`, render theo đoạn, tự tiếp tục khi bị ngắt). Trang HTML chỉ cần đúng hợp đồng `__quizReady / __quizPlay / __quizAudio / __quizTotalSeconds / __quizTimeline`; chạy với `--fps=30 --formats=landscape`.
- **Font cài local** qua npm (`@fontsource/inter`, nhớ nhúng subset `vietnamese` và `latin-ext`). Không dùng Google Fonts.
- **Không phụ thuộc plugin trả phí.** Vẽ nét SVG bằng `stroke-dasharray` / `stroke-dashoffset`.
- Hiệu ứng nặng (`backdrop-filter`, `blur` lớn, `box-shadow` lớn) được phép vì render offline, nhưng giữ bán kính blur ≤ 40 px để thời gian render hợp lý.
- Tách mã: mỗi cảnh một module (`s1.js` … `s6.js`), mỗi component một file, thời gian lấy từ `timeline.json`, không hard-code rải rác.

### 3.2 Cấu trúc thư mục

Không tách repo: mã nằm trong `promo/xlink/` của repo hiện tại và dùng chung `tools/render.mjs` + đồng hồ ảo.

```
promo/xlink/
├─ index.html, xlink.css, fonts.css, fonts/ (Inter, có subset vietnamese), vendor/gsap.min.js
├─ timeline.js         # NGUỒN THỜI GIAN: cảnh, nhịp, 41 clip lời đọc, phụ đề (dùng cả trong Node)
├─ vo-durations.js     # độ dài thật của file thoại (trống = dùng ước lượng)
├─ core.js             # master timeline GSAP, PRNG seed, SFX dựng offline
├─ comps.js            # chip, khung máy tính/điện thoại, con trỏ, SVG...
├─ scenes/             # s1.js, s2.js, s3a.js (A,B,C), s3b.js (D,E,F,G), s4.js, s5.js, s6.js
├─ boot.js             # hạt, grain, phụ đề burn-in, hợp đồng với render.mjs
├─ xlink-launch.js     # dữ liệu video (khối audio: voice, music)
├─ assets/ui (ui-01…ui-19b), assets/logo (logo-dark.png do khách cấp, logo-white.png)
├─ audio/vo/ (v01.mp3…v41.mp3, chưa có), audio/music.mp3 (chưa có)
└─ tools/              # check-timeline, vo-durations, vo-list, xlink-srt
```
(Đầu ra ở `out/` gốc repo.)

### 3.3 `config/timeline.json` (tối thiểu)

```json
{
  "fps": 30, "width": 1920, "height": 1080, "duration": 290,
  "scenes": [
    {"id":"s1","name":"The Challenge","start":0,"end":35},
    {"id":"s2","name":"The Solution","start":35,"end":65},
    {"id":"s3","name":"One Platform","start":65,"end":195},
    {"id":"s4","name":"Smart & Connected","start":195,"end":235},
    {"id":"s5","name":"The Impact","start":235,"end":265},
    {"id":"s6","name":"Brand Reveal","start":265,"end":290}
  ],
  "beats": [
    {"id":"s3a","start":65,"end":86},  {"id":"s3b","start":86,"end":95},
    {"id":"s3c","start":95,"end":107}, {"id":"s3d","start":107,"end":127},
    {"id":"s3e","start":127,"end":152},{"id":"s3f","start":152,"end":172},
    {"id":"s3g","start":172,"end":195},
    {"id":"s4a","start":195,"end":203},{"id":"s4b","start":203,"end":208},
    {"id":"s4c","start":208,"end":214},{"id":"s4d","start":214,"end":228},
    {"id":"s4e","start":228,"end":235},
    {"id":"s5a","start":235,"end":243},{"id":"s5b","start":243,"end":255},
    {"id":"s5c","start":255,"end":265},
    {"id":"s6a","start":265,"end":271},{"id":"s6b","start":271,"end":280},
    {"id":"s6c","start":280,"end":282},{"id":"s6d","start":282,"end":287},
    {"id":"s6e","start":287,"end":290}
  ]
}
```

### 3.4 Quy trình làm việc (làm theo thứ tự, dừng kiểm tra sau mỗi phase)

1. **Phase 0 – Asset:** trích ảnh, crop logo và điện thoại, lập `_inventory.md`. Kiểm tra từng ảnh bằng mắt.
2. **Phase 1 – Nền tảng:** `tokens.css`, nhúng font, component `flow-line`, `device-frame`, `callout`, `caption`. Render thử **10 giây** gồm một câu tiếng Việt đủ dấu (ví dụ "Quản trị nhân sự tích hợp, nhất quán") để kiểm tra font và dấu không bị cắt.
3. **Phase 2 – Dựng từng cảnh** theo thứ tự S2 → S3 → S4 → S6 → S1 → S5 (làm cảnh có sản phẩm trước vì rủi ro cao nhất). Mỗi cảnh render riêng rồi xem lại ảnh khung tại các mốc chính.
4. **Phase 3 – Âm thanh:** VO (nếu có), nhạc, SFX, ducking (mục 8).
5. **Phase 4 – Ghép và QA:** render đủ 290 giây, chạy checklist mục 9.

---

## 4. Hệ thống thiết kế (Design System)

### 4.1 Ý tưởng chủ đạo: "Dòng chảy dữ liệu"

- **Flow line:** đường SVG stroke 4–6 px, gradient teal-300 → teal-500 → cyan, có glow nhẹ (`drop-shadow`). Nó là "sợi chỉ đỏ" nối các cảnh.
- **Node:** chấm tròn trên đường, đại diện module hoặc vai trò. Node sáng lên đúng lúc VO nhắc tới.
- **Diễn tiến của đường:**

| Cảnh | Trạng thái đường |
|---|---|
| S1 | Đứt gãy, xám, rối, các mảnh trôi rời nhau |
| S2 | Một tia teal quét qua, các mảnh khớp lại thành đường liền |
| S3 | Đường đi qua 7 module, mỗi module là một node |
| S4 | Đường toả ra 3 vai trò rồi hợp lại thành một |
| S5 | Đường vươn lên thành đường tăng trưởng |
| S6 | Đường vẽ ra vệt cong của logo, rồi logo hiện |

- **Gợi hình từ bìa tài liệu:** vòng tròn nhạt lớn ở góc trên phải và mảng cong gradient teal → xanh đậm ở dưới. Dùng lại các hình này làm nền ở S2 và S6 để đồng bộ nhận diện.

### 4.2 Bảng màu (ước lượng từ bìa và giao diện; **dùng công cụ chấm màu trên logo/bìa để chốt lại**)

```css
:root{
  /* Nền & mực */
  --ink-950:#0A1020;   /* nền tối nhất */
  --ink-900:#11172B;   /* navy của chữ "MANUAL", nền tối chính */
  --deep-teal:#17374A; /* điểm cuối gradient bìa */
  /* Teal thương hiệu */
  --teal-600:#0D8C82;  /* nút/UI trong phần mềm */
  --teal-500:#1FA89E;  /* màu chữ "GUIDE", màu nhấn chính */
  --teal-400:#3CC4B7;
  --teal-300:#7ADBD0;  /* chữ/nét trên nền tối */
  --cyan-glow:#45E6D3; /* chỉ dùng cho glow, hạt, tia sáng */
  /* Nền sáng */
  --mint-50:#EEF9F7;
  --mint-100:#DDF3EF;
  --white:#FFFFFF;
  /* Trung tính (dùng cho S1 "hỗn loạn") */
  --gray-100:#F3F5F8; --gray-400:#9AA3B2; --gray-600:#5B6577;
  /* Cảnh báo (rất ít, chỉ S1) */
  --amber:#F5A524; --danger:#E5484D;
  /* Gradient thương hiệu giống bìa */
  --grad-brand:linear-gradient(120deg,#22A89E 0%,#1B6B73 45%,#17374A 100%);
}
```

**Logic màu theo hành trình:**

| Cảnh | Nền | Nhấn |
|---|---|---|
| S1 | Tối, lạnh, giảm bão hoà: `#0B0F17 → #151B26` | Xám, một chút amber/đỏ (< 10% diện tích) |
| S2 | Chuyển sang navy → gradient teal | Teal bừng sáng |
| S3, S4 | `--ink-900` → `--ink-950`, các cửa sổ UI sáng nổi lên | Teal, cyan |
| S5 | **Sáng** (trắng → `--mint-50`) để "thở", cảm giác tích cực | Teal đậm + navy |
| S6 | `--grad-brand` giống bìa | Trắng, cyan |

**Lưu ý tương phản:** chữ trắng nhỏ trên nền `--teal-500` chỉ đạt khoảng 2.9:1 → **không dùng**. Chữ nhỏ dùng nền navy hoặc `--teal-600`; teal-500/300 chỉ làm màu nhấn trên nền tối. Tương phản chữ thường ≥ 4.5:1, chữ lớn ≥ 3:1.

### 4.3 Typography

- **Font duy nhất: Inter** (khớp với font trong tài liệu), cài local, có subset tiếng Việt.
- Thang chữ (1080p):

| Vai trò | Cỡ | Weight | Ghi chú |
|---|---|---|---|
| Từ khoá lớn / tên module | 96–140 px | 800 | IN HOA, tracking −0.02em |
| Tiêu đề câu | 56–72 px | 700 | |
| Nhãn chương (`01 — ONE-STOP HRTECH`) | 26–28 px | 600 | IN HOA, tracking +0.2em, màu teal-300 (giống chữ "TÀI LIỆU" ở bìa) |
| Chip / callout | 26–30 px | 600 | |
| Phụ đề VO | 38–40 px | 500 | |
| Nhãn "Dữ liệu minh họa" | 20 px | 500 | độ mờ 50% |

- **Dấu tiếng Việt:** `line-height` tối thiểu **1.2** cho chữ lớn, và thêm `padding-top: 0.15em` cho khung `overflow:hidden` của hiệu ứng trượt chữ (để dấu mũ, dấu hỏi không bị cắt). Số dùng `font-variant-numeric: tabular-nums`.
- Thuật ngữ giữ nguyên tiếng Anh: HRTech, KPI, AI, GPS, eNPS. Tên thương hiệu luôn viết **XLINK** (in hoa) như kịch bản, đừng tự đổi thành "Xlink".

### 4.4 Bố cục
- Khung 1920×1080, lưới 12 cột, lề 96 px.
- **Khung showcase (S3):** hai bố cục luân phiên để tránh đơn điệu:
  - **L1:** chữ bên trái (x 96–680), khung thiết bị bên phải (x 720–1824).
  - **L2:** đảo ngược.
- Chân trang trái: **7 chấm tiến trình** (module hiện tại sáng teal).

### 4.5 Khung hiển thị giao diện (UI frame)
- **Khung máy tính:** bo góc 16 px, viền 1 px trắng 14%, thanh tiêu đề giả ba chấm nhỏ, bóng đổ mềm, viền sáng teal rất nhẹ. Giữ tỉ lệ ảnh gốc.
- **Khung điện thoại:** bo 44 px, viền tối 10–12 px, tai thỏ nhỏ.
- **Nghiêng 3D nhẹ:** `perspective: 1600px`, `rotateY ±6–8°`, `rotateX 3–4°`; trôi chậm (parallax) trong suốt nhịp.
- **Glass panel** cho thẻ phụ: `rgba(255,255,255,.07)`, `backdrop-filter: blur(20px)`, viền `rgba(255,255,255,.14)`.

### 4.6 Nguyên tắc chuyển động

| Loại | Easing | Thời lượng |
|---|---|---|
| Xuất hiện (chữ, thẻ) | `expo.out` | 0.5–0.8 s |
| Camera, chuyển cảnh | `power3.inOut` | 0.8–1.0 s |
| Chip / callout pop | `back.out(1.4)` (chỉ chip) | 0.45 s |
| Nổi nhẹ nền | `sine.inOut` | 4–6 s vòng lặp |
| Stagger giữa phần tử | – | 0.06–0.12 s |

- Không có cắt cứng (hard cut) và không có fade-through-black, trừ khoảnh khắc "đóng băng" cuối S1.
- Mọi chuyển động **đi theo hướng của đường dòng chảy** (trái → phải, hoặc từ dưới lên ở S5).
- Phần tử mới xuất hiện đúng lúc VO nhắc tới, **trễ không quá 0.15 s** so với từ khoá.
- Mỗi giây luôn có ít nhất một chuyển động nhỏ (trôi nhẹ, hạt, glow thở), nhưng không để mắt bị "nhiễu" khi VO đang nói điểm quan trọng.

### 4.7 Thư viện chuyển cảnh

| Mã | Tên | Mô tả | Dùng ở |
|---|---|---|---|
| T1 | **Spark → Line sweep** | Tia teal nhỏ giữa màn hình giãn thành đường ngang quét hết màn, kèm flash trắng 3 khung, nền đổi sang navy-teal phía sau đường quét | S1 → S2 |
| T2 | **Mask expand from card** | Thẻ dashboard (ui-01) nở ra thành toàn khung, trở thành khung nền của module A | S2 → S3 |
| T3 | **Line carry** | Đường dòng chảy "kéo" cảnh cũ ra khỏi khung và dẫn cảnh mới vào, node dịch sang module kế tiếp, 0.8 s, chồng nhau 0.3 s | giữa các nhịp S3 |
| T4 | **Node zoom-through** | Camera lao vào node cuối của S3, node trở thành hub trung tâm XLINK của S4 | S3 → S4 |
| T5 | **Circle reveal** | Vòng tròn mở rộng từ góc (gợi vòng tròn nhạt ở bìa) làm đổi nền: tối → sáng (S4→S5), sáng → gradient (S5→S6) | S4 → S5, S5 → S6 |

### 4.8 Thư viện hiệu ứng

| Hiệu ứng | Mô tả | Ghi chú |
|---|---|---|
| **Kinetic type** | Chữ trượt lên từng từ trong khung ẩn, stagger 0.06–0.08 s | Dùng cho từ khoá |
| **Spotlight crop** | Làm tối phần còn lại, sáng vùng cần chú ý (hình chữ nhật bo góc) | Dùng trên ảnh gốc thay cho zoom mạnh |
| **Callout chip** | Viên thuốc trắng/navy, chấm teal, ghi tên tính năng bằng tiếng Việt; một đường mảnh nối tới vùng | ≤ 3 chip cùng lúc |
| **Cursor** | Con trỏ SVG trắng viền navy, di chuyển theo đường cong, click có vòng gợn teal 0.5 s | Dùng khi "bấm" Tính lương, Duyệt, Công bố |
| **Counter roll** | Số đếm từ 0 lên giá trị, `tabular-nums` | Lương, KPI, % |
| **Progress draw** | Thanh/vòng tiến độ chạy tới giá trị | KPI, đào tạo |
| **Typing** | Gõ từng ký tự theo thời gian (tính từ `t`, không dùng timer) | Ô "Hỏi AI" |
| **Particles** | Hạt nhỏ trôi chậm, PRNG có seed, ≤ 150 hạt | Nền S2–S6 |
| **Glow thở** | Glow quanh node đang active | |
| **Grain + vignette** | Nhiễu hạt tĩnh đổi theo seed mỗi 2 khung, vignette nhẹ | Mạnh ở S1, rất nhẹ sau đó |
| **Chromatic aberration** | Lệch kênh màu 2–3 px | **Chỉ S1** |
| **Light sweep** | Vệt sáng quét chéo qua logo | S6 |

### 4.9 Phụ đề (caption)
- Chữ trắng, Inter 500, 38–40 px, nằm trong viên bo góc nền `rgba(10,16,32,.6)` với `backdrop-filter: blur(10px)`. Cùng một kiểu cho mọi cảnh, kể cả cảnh nền sáng (S5).
- Tối đa **2 dòng × 42 ký tự**, ngắt dòng theo dấu câu, giữ cụm danh từ liền nhau.
- Cách tạo: tách VO theo dấu câu, gán thời gian theo (ưu tiên) **mốc từ thật từ `vo.wav`** (dùng công cụ căn chỉnh thời gian như whisper có timestamp từng từ). Nếu chưa có VO: chia đều theo **số âm tiết** trong cửa sổ thời gian của nhịp tương ứng.
- Phụ đề tuyệt đối không đè lên callout; nếu va chạm, đẩy callout lên, không đẩy phụ đề.

### 4.10 Hướng âm thanh (tóm tắt, chi tiết ở mục 8)
Electronic corporate hiện đại, 120 BPM, tăng dần, cao trào khi logo xuất hiện ở S6. Căn các chuyển cảnh chính vào nhịp (lưới 0.5 s).

---

## 5. Thời lượng chốt

Kịch bản gốc có **ba con số lệch nhau**: tiêu đề docx ghi 4:45; mốc thời gian chạy đến 04:55; cộng bảng phân đoạn (35+30+140+40+30+30) ra 5:05. Chủ dự án **chọn 4:50 (290 giây)**. So với bản brief 295 s trước đó, bớt 5 s ở S3 (cảnh dài nhất, co giãn được nhất). Nội dung VO giữ nguyên.

| Cảnh | Gốc (bảng docx) | **Chốt** | Lý do |
|---|---|---|---|
| S1 The Challenge | 35 s | **35 s** | giữ |
| S2 The Solution | 30 s | **30 s** | giữ |
| S3 One Platform | 140 s | **130 s** | bớt 1 s ở 5 nhịp (S3-A, D, E, F, G) |
| S4 Smart & Connected | 40 s | **40 s** | giữ |
| S5 The Impact | 30 s | **30 s** | đoạn chữ dày nhất (~4,5 âm tiết/giây), không nên ngắn hơn |
| S6 Brand Reveal | 30 s | **25 s** | khớp mốc thời gian gốc |

| Cảnh | Bắt đầu | Kết thúc | Thời lượng |
|---|---|---|---|
| S1 The Challenge | 00:00 | 00:35 | 35 s |
| S2 The Solution | 00:35 | 01:05 | 30 s |
| S3 One Platform | 01:05 | 03:15 | 130 s |
| S4 Smart & Connected | 03:15 | 03:55 | 40 s |
| S5 The Impact | 03:55 | 04:25 | 30 s |
| S6 Brand Reveal | 04:25 | 04:50 | 25 s |
| **Tổng** | | | **290 s = 4:50** |

> **Mốc thời gian trong mục 6 là dự kiến**, tính theo số âm tiết của lời đọc. **Chưa có VO**, nên khi có `vo.wav` thật phải **khoá lại mọi mốc theo âm thanh** (cập nhật `timeline.json`) và có thể phải co/giãn S3, S5. 290 s là trần: nếu VO đọc dài hơn, cắt bớt hiệu ứng, không cắt chữ VO.

---

## 6. Storyboard chi tiết

Quy ước: **VO** = lời đọc nguyên văn. **Chữ** = chữ hiện trên màn hình. **Asset** = ảnh/component dùng.

---

### S1 · THE CHALLENGE · 00:00 – 00:35

**Mục tiêu cảm xúc:** lạnh, ngột ngạt, rối. Người xem nhận ra vấn đề của chính mình.
**Nền:** `#0B0F17 → #151B26`, grain mạnh, vignette, chromatic aberration nhẹ trên các mảnh.

**VO (nguyên văn):**
> Trong một doanh nghiệp, con người luôn là nguồn lực quan trọng nhất.
> Nhưng khi doanh nghiệp phát triển, quy mô nhân sự ngày càng mở rộng, bài toán quản trị cũng trở nên phức tạp hơn.
> Dữ liệu phân tán. Quy trình thiếu kết nối. Nghiệp vụ nhân sự vận hành thủ công. Nhà quản lý mất nhiều thời gian tổng hợp thông tin, nhưng vẫn khó có được bức tranh toàn diện về nguồn lực và hiệu suất tổ chức.
> Đã đến lúc doanh nghiệp cần một cách tiếp cận mới.

| Mốc (dự kiến) | Hình ảnh | Chữ | Chuyển động / hiệu ứng | Âm thanh |
|---|---|---|---|---|
| 00:00–00:06 | Nền gần đen. Một chấm teal nhỏ nhấp nháy ở giữa (con người = nguồn lực quan trọng nhất). Chấm nhân lên thành lưới các chấm tròn, mỗi chấm là một "nhân sự" | – | Lưới nở ra: 8 → 60 → ~400 chấm, `expo.out`, stagger theo khoảng cách tới tâm | Drone trầm, nhịp tim chậm |
| 00:06–00:14 | Các chấm bị nối bằng đường xám rối như mạng nhện, chồng chéo, vài đường đứt | – | Đường dệt vào nhau, nhấp nháy, rung 1–2 px (dùng `steps` 12 fps cho cảm giác giật) | Nhịp tim nhanh dần |
| 00:14–00:20 | Thẻ giấy tờ giả lập trôi lơ lửng: bảng Excel, hợp đồng giấy, tờ ghi chú, lịch, bong bóng chat. Chúng lệch hàng, chồng nhau, mờ/nét xen kẽ. Dấu "!" nhỏ màu amber | **Dữ liệu phân tán.** | Từ khoá trượt lên cạnh dưới trái, 120 px, trắng. Khi từ khoá hiện: các thẻ văng ra xa nhau | Tiếng giấy sột soạt, 1 tick glitch |
| 00:20–00:26 | Đường nối đứt gãy, các node tách rời, vài mảnh va nhau | **Quy trình thiếu kết nối.** | Từ khoá thay chỗ từ khoá trước (cũ trượt ra, mới trượt vào). Đường đứt "co giật" | Tick glitch |
| 00:26–00:31 | Một biểu tượng bàn phím/bảng tính dày đặc ô, con trỏ nhập tay liên tục, số liệu trôi như thác; một người quản lý (hình tròn + vai) bị vây quanh bởi các thẻ, thiếu bức tranh tổng thể | **Vận hành thủ công.** | Thẻ ùa vào từ mọi phía rồi **đóng băng giữa chừng**; màu giảm bão hoà dần về xám | Âm trầm kéo dài, riser rất nhẹ |
| 00:31–00:35 | Mọi thứ đứng yên, tối dần. Ở giữa chỉ còn một tia sáng teal nhỏ | **Đã đến lúc cần một cách tiếp cận mới.** (cỡ vừa, trắng, xuất hiện từ từ) | Tia sáng nhỏ sáng dần, chuẩn bị cho T1 | Riser tăng, **im lặng 0.3 s** trước điểm chuyển |

**Chuyển sang S2:** T1 (Spark → Line sweep) tại 00:35.

---

### S2 · THE SOLUTION · 00:35 – 01:05

**Mục tiêu cảm xúc:** bừng sáng, nhẹ nhõm, "à, đây rồi".
**Nền:** gradient navy → teal, vòng tròn nhạt lớn ở góc phải trên và mảng cong dưới (gợi bìa). Hạt cyan lơ lửng.

**VO (nguyên văn):**
> Giới thiệu XLINK – 1-Stop HRTech Solution.
> Giải pháp phần mềm quản trị nhân sự tích hợp, kết nối toàn bộ vòng đời nhân sự trên một hệ thống thống nhất.
> Từ quản trị hồ sơ, chấm công, tiền lương, tuyển dụng đến quản trị hiệu suất, KPI, đánh giá và đào tạo.
> XLINK giúp doanh nghiệp chuẩn hóa quy trình, kết nối dữ liệu và nâng cao hiệu quả quản trị nguồn lực.

| Mốc (dự kiến) | Hình ảnh | Chữ | Chuyển động / hiệu ứng | Âm thanh |
|---|---|---|---|---|
| 00:35–00:41 | Tia sáng (T1) quét ngang, các mảnh rối của S1 bị hút theo, **khớp lại thành một đường teal liền**. Đường vẽ vệt cong → **logo XLINK** hiện, dòng phụ "1-Stop HRTech Solution" gõ ra (chữ "1-Stop" màu teal) | **1-Stop HRTech Solution** | Light sweep qua logo, glow thở. Nền đổi sang navy-teal | **Drop** nhạc: kick vào, pad sáng lên (đổi từ thứ sang trưởng), whoosh T1 |
| 00:41–00:50 | Đường chạy ngang giữa màn hình, trên đường hiện **cụm 7 node** chưa gán nhãn, tượng trưng "vòng đời nhân sự" | `01 — ONE-STOP HRTECH` (nhãn chương, trên trái) | Node bật lần lượt trái → phải mỗi 0.2 s, đường sáng theo | Arp nhẹ chạy theo nhịp |
| 00:50–00:58 | **7 node nhận nhãn đúng lúc VO nhắc:** Hồ sơ → Chấm công → Tiền lương → Tuyển dụng → KPI → Đánh giá → Đào tạo. Mỗi nhãn là chip có icon đường nét | Chip theo từng từ khoá VO | Node đang được nhắc sáng mạnh + phóng 1.15×, các node khác dim 60% | Mỗi node một nốt nhạc tăng dần cao độ |
| 00:58–01:05 | Phía sau 7 node, ảnh **ui-01 (Tổng quan)** hiện mờ nghiêng 3D như "bộ não" hệ thống. Ba cụm chữ ghép dọc theo đường | **CHUẨN HÓA QUY TRÌNH · KẾT NỐI DỮ LIỆU · NÂNG CAO HIỆU QUẢ QUẢN TRỊ** (3 cụm xuất hiện lần lượt theo VO) | Dashboard từ mờ → rõ dần, chuẩn bị nở ra (T2) | Riser ngắn |

**Chuyển sang S3:** T2 (Mask expand from card) tại 01:05. Thẻ ui-01 nở ra thành khung nền module A.

---

### S3 · ONE PLATFORM – COMPLETE HR MANAGEMENT · 01:05 – 03:15 (130 s)

**Mục tiêu cảm xúc:** đầy đủ, mạch lạc, tin cậy. **Đây là 50% nội dung sản phẩm.**
**Nền:** `--ink-900 → --ink-950`, hạt nhẹ, flow line chạy xuyên suốt ở đáy. Nhãn chương `01 — ONE-STOP HRTECH` ở trên trái, 7 chấm tiến trình ở dưới trái.
**Mẫu chung cho mỗi nhịp:** tên module (IN HOA, 72–96 px, trượt vào 0.6 s) → khung giao diện (L1/L2 luân phiên) → callout theo VO → cursor "bấm" khi nhắc hành động → thoát 0.4 s, T3 sang nhịp sau.

#### S3-A · HỒ SƠ & QUẢN TRỊ NHÂN SỰ TẬP TRUNG · 01:05 – 01:26 (21 s) · Bố cục L1
**VO:**
> Bắt đầu với nền tảng quản trị nhân sự tập trung.
> Từ cơ cấu tổ chức, hồ sơ nhân viên, hợp đồng lao động, quyết định nhân sự đến bảo hiểm, định biên và lịch sử công tác. Mọi thay đổi được quản lý theo quy trình và lưu vết trên hệ thống.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 01:05–01:10 | **ui-02** (cây tổ chức) trong khung máy tính. Cây được vẽ đè lên: các nhánh sáng lên lần lượt từ gốc | Tên module: **QUẢN TRỊ NHÂN SỰ** · chip "Cơ cấu tổ chức" | Đường kẻ cây vẽ theo `stroke-dashoffset` |
| 01:10–01:19 | **Chồng thẻ** trượt kế tiếp nhau: ui-02 → ui-05 (hồ sơ NV, thanh % hoàn thiện chạy) → ui-06 (hợp đồng) → thẻ dựng lại "Quyết định điều chuyển" → thẻ dựng lại "Bảo hiểm" → "Định biên" | Chip lần lượt: *Hồ sơ nhân viên · Hợp đồng lao động · Quyết định nhân sự · Bảo hiểm · Định biên* | Mỗi thẻ vào 0.5 s, thẻ cũ lùi sau xuống 92% và mờ. Chip gạch chân đúng từ VO |
| 01:19–01:26 | Component **Dòng thời gian lịch sử công tác** (xem mục 7): Vào làm 01/11 → Hợp đồng thử việc → Điều chuyển 01/12. Đường dọc vẽ xuống, mỗi mốc hiện dấu tick | Chip: **Lưu vết · Theo quy trình** | Đường vẽ dần, dấu tick bật `back.out` |

#### S3-B · CHẤM CÔNG · 01:26 – 01:35 (9 s) · Bố cục L2
**VO:**
> Chấm công linh hoạt với định vị GPS, quản lý ca làm việc, lịch làm, nghỉ phép và quy trình duyệt đơn.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 01:26–01:29 | Điện thoại (**ui-18a**, Trang chủ có nút "Chấm công vào") bên cạnh component **Bản đồ GPS**: vòng bán kính **150 m** quanh ghim "CH Quận 1", chấm người dùng đi vào vòng → "✓ Đã chấm công 08:35" | **CHẤM CÔNG** · chip "Định vị GPS · bán kính 150 m" | Vòng bán kính nở nhịp thở, chấm đi vào, click ripple |
| 01:29–01:32 | Component **Lịch ca tuần**: "Ca sáng 07:00–15:00", "Ca chiều 14:00–22:00", các ô màu trượt vào | Chip "Ca làm việc · Lịch làm" | Các ô ca xếp vào ô lịch lần lượt |
| 01:32–01:35 | Thẻ dựng lại **Đơn nghỉ phép** → cursor bấm **Duyệt** → ô lịch ngày đó đổi nhãn "P" | Chip "Nghỉ phép · Duyệt đơn" | Cursor đi cong, click ripple, nút đổi trạng thái |

#### S3-C · TIỀN LƯƠNG · 01:35 – 01:47 (12 s) · Bố cục L1
**VO:**
> Dữ liệu công được kết nối với hợp đồng, phụ cấp, bảo hiểm và thuế để hỗ trợ tính lương, duyệt lương và công bố phiếu lương minh bạch.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 01:35–01:40 | 4 ô nhỏ **Công · Hợp đồng · Phụ cấp · Bảo hiểm & Thuế TNCN** bay dọc theo đường dòng chảy và hội tụ vào bảng lương | **TIỀN LƯƠNG** · chip theo từng ô | 4 luồng hội tụ, tạo hiệu ứng "nạp dữ liệu" |
| 01:40–01:44 | Component **Bảng lương dựng lại** (mục 7): Gross → trừ bảo hiểm → thuế → **Thực lĩnh** đếm số. Thanh bước: **Tính → Duyệt → Khoá → Công bố**, cursor bấm lần lượt | Counter roll cho số tiền | Số đếm 0.8 s, mỗi bước sáng teal khi cursor click |
| 01:44–01:47 | Điện thoại **ui-19a (Phiếu lương)** hiện bên phải, chip "Công bố phiếu lương minh bạch" | Chip | Điện thoại trượt vào, nghiêng 3D |

#### S3-D · TUYỂN DỤNG · 01:47 – 02:07 (20 s) · Bố cục L2
**VO:**
> Từ đề xuất nhu cầu tuyển dụng, đăng tin, tiếp nhận hồ sơ ứng viên, quản lý các vòng phỏng vấn đến gửi thư mời nhận việc. Ứng viên trúng tuyển có thể chuyển thành hồ sơ nhân viên trên cùng hệ thống, hạn chế nhập liệu lặp lại.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 01:47–01:55 | Component **Kanban tuyển dụng** (mục 7) 5 cột: *Nhu cầu → Tin tuyển dụng → CV Inbox → Phỏng vấn → Offer*. Một thẻ ứng viên di chuyển qua từng cột, mỗi cột sáng khi VO nhắc | **TUYỂN DỤNG** · chip theo cột | Thẻ trượt cột sang cột 1.5 s/cột, ease `power2.inOut` |
| 01:55–01:59 | Thẻ **Thư mời nhận việc** (Offer) bật ra, dấu tick xác nhận ngày đi làm | Chip "Gửi thư mời nhận việc" | Thẻ vào từ dưới lên, ripple |
| 01:59–02:07 | Thẻ ứng viên **biến hình (morph)** thành thẻ hồ sơ nhân viên (giống ui-05). Bên cạnh vài biểu tượng "nhập liệu lặp" (bản sao dữ liệu) mờ dần và bị gạch | Chip **Không nhập liệu lại**; nhãn "Cùng một hệ thống" | Morph 0.9 s, các bản sao tan thành hạt |

#### S3-E · KPI & HIỆU SUẤT · 02:07 – 02:32 (25 s) · Bố cục L1 → toàn khung
**VO:**
> XLINK kết nối mục tiêu từ cấp công ty, phòng ban đến từng nhân viên.
> Thiết lập và phân bổ KPI, theo dõi kết quả, báo cáo công việc, đánh giá hiệu suất và xếp loại nhân viên. Giúp nhà quản lý theo dõi tiến độ thực hiện mục tiêu và nhìn rõ kết quả đóng góp của từng cá nhân.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 02:07–02:15 | Component **Cây mục tiêu**: "Doanh thu 120 tỷ" (công ty) → các cửa hàng → từng nhân viên. Cây mọc từ đường dòng chảy; số bên dưới chia nhỏ dần | **KPI & HIỆU SUẤT** · chip "Công ty → Phòng ban → Nhân viên" | Nhánh mọc `expo.out`, số chia nhỏ đếm xuống |
| 02:15–02:24 | **ui-15** (KPI & BSC) làm cảnh trung tâm. Spotlight lần lượt: 4 ô BSC → thanh tiến độ → 12 cột mini theo tháng. Ảnh **ui-14** (Báo cáo công việc) nhỏ ở góc, cursor bấm "Nộp báo cáo" | Chip "Phân bổ KPI · Theo dõi kết quả · Báo cáo công việc · Đánh giá hiệu suất" (xuất hiện theo VO) | Thanh/cột mini dựng lại phủ lên và chạy từ 0 → giá trị; spotlight chuyển vùng 0.6 s |
| 02:24–02:32 | Component **Thẻ đánh giá cá nhân**: vòng tiến độ ~95%, sao đánh giá 1–5, nhãn **Xếp loại** | Chip "Kết quả đóng góp của từng cá nhân" | Vòng tiến độ chạy, sao sáng lần lượt |

#### S3-F · ĐÀO TẠO · 02:32 – 02:52 (20 s) · Bố cục L2
**VO:**
> Không dừng lại ở đánh giá hiệu suất, XLINK hỗ trợ tổ chức đào tạo, xây dựng khóa học, giao lộ trình học tập, theo dõi kết quả và mức độ hoàn thành.
> Từng bước kết nối hoạt động học tập với yêu cầu năng lực và hiệu quả công việc.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 02:32–02:41 | **ui-16** (Đào tạo) trong khung; cạnh đó thẻ khóa học dựng lại (video, tài liệu, bài kiểm tra). Nút **"Soạn bằng AI"** có sparkle, tài liệu biến thành dàn bài khóa học | **ĐÀO TẠO** · chip "Xây dựng khóa học · Lộ trình học · Hoàn thành" | Sparkle hạt, tài liệu "tan" thành các mục |
| 02:41–02:52 | Component **Lộ trình học** (các node nối nhau) gán vào vai trò "Nhân viên bán hàng"; vòng tiến độ 90%; sau đó **một đường nối từ lộ trình học sang biểu đồ KPI** của S3-E | Chip "Năng lực → Hiệu quả công việc" | Đường nối vẽ, biểu đồ KPI nhỏ hiện phản hồi đi lên |

#### S3-G · BÁO CÁO & HỎI AI · 02:52 – 03:15 (23 s) · Toàn khung, trung tâm
**VO:**
> Với hệ thống báo cáo trực quan, nhà quản lý có thể khai thác dữ liệu theo phạm vi được phân quyền.
> Đặc biệt, tính năng Hỏi AI cho phép đặt câu hỏi bằng ngôn ngữ tự nhiên và nhận kết quả dưới dạng bảng, biểu đồ. AI còn hỗ trợ soạn nội dung khóa học từ tài liệu nội bộ.

| Mốc | Hình ảnh | Chữ / callout | Chuyển động |
|---|---|---|---|
| 02:52–03:00 | Bảng điều khiển **báo cáo** dựng lại (đường nhân sự 12 tháng, biểu đồ tròn nghỉ việc, cột chi phí). Một **huy hiệu khoá "Theo phạm vi phân quyền"**: khi chuyển bộ lọc từ "Toàn công ty" sang "CH Quận 1", số liệu và biểu đồ co lại | **BÁO CÁO** · chip "Theo phạm vi được phân quyền" | Biểu đồ vẽ dần, bộ lọc chuyển 0.5 s |
| 03:00–03:09 | **Hỏi AI** phóng to toàn khung, viền gradient teal → cyan phát sáng. Gõ câu: *"Số nhân viên nghỉ việc theo cửa hàng quý 3"* → vòng sparkle xử lý → **bảng và biểu đồ** hiện ra | **HỎI AI** (từ khoá lớn) · chip "Ngôn ngữ tự nhiên → Bảng, biểu đồ" | Typing theo `t`, kết quả `expo.out`; SFX "ding" khi có kết quả |
| 03:09–03:15 | Tài liệu nội bộ (icon PDF/Word) → **Soạn bằng AI** → dàn bài khóa học hiện ra (lặp lại ngắn gọn S3-F) | Chip "Soạn khóa học từ tài liệu nội bộ" | Tài liệu trượt vào nút AI, hạt phát ra |

**Chuyển sang S4:** T4 (Node zoom-through). Camera lao vào node cuối, node thành hub XLINK.

---

### S4 · SMART & CONNECTED · 03:15 – 03:55 (40 s)

**Mục tiêu cảm xúc:** kết nối, thân thiện, "ai cũng dùng được".
**Nền:** navy sâu; ở giữa là **hub XLINK**, đường dòng chảy nối ra 3 node vai trò: **HR · Nhà quản lý · Nhân viên**. Xung dữ liệu (chấm sáng) chạy dọc đường giữa các node, tạo cảm giác "dòng chảy".
**Nhãn chương:** `02 — SMART & CONNECTED`.

**VO (nguyên văn):**
> Không chỉ dành cho bộ phận nhân sự, XLINK kết nối mọi vai trò trong doanh nghiệp.
> HR quản lý và kiểm soát nghiệp vụ tập trung.
> Nhà quản lý theo dõi công việc, phê duyệt và đánh giá hiệu suất.
> Nhân viên chủ động chấm công, đăng ký nghỉ phép, theo dõi lịch làm, xác nhận bảng công, xem phiếu lương và cập nhật thông tin cá nhân ngay trên điện thoại.
> Một hệ thống. Nhiều vai trò. Một dòng chảy dữ liệu xuyên suốt.

| Nhịp / mốc | Hình ảnh | Chữ | Chuyển động / hiệu ứng |
|---|---|---|---|
| **S4-A** 03:15–03:23 | Hub XLINK ở giữa, ba node vai trò (HR, Quản lý, Nhân viên) hiện ra, đường nối từng cái | `02 — SMART & CONNECTED`, "Một nền tảng – Kết nối HR, nhà quản lý và nhân viên." | Đường toả ra 3 hướng 0.8 s, node pop. Xung dữ liệu bắt đầu chạy |
| **S4-B** 03:23–03:28 (HR) | Node HR phóng to: **ui-01** hoặc **ui-04 (Phân quyền)** trong khung máy tính, spotlight vào "Nhóm quyền & phạm vi" | Chip "HR · Quản lý & kiểm soát nghiệp vụ tập trung" | Camera trượt sang HR, các node khác dim |
| **S4-C** 03:28–03:34 (Quản lý) | Camera sang node Quản lý: thẻ **Duyệt đơn** dựng lại (Duyệt / Từ chối) và thẻ KPI nhóm + **ui-14** nhỏ | Chip "Quản lý · Theo dõi công việc · Phê duyệt · Đánh giá hiệu suất" | Cursor bấm **Duyệt**, thẻ đổi sang "Đã duyệt", vòng KPI chạy |
| **S4-D** 03:34–03:48 (Nhân viên, 14 s) | Node Nhân viên: **3 điện thoại** xoè dạng quạt (ui-18a Trang chủ, ui-18b Lịch làm, ui-18c Yêu cầu), thêm ui-19a (Phiếu lương). Mỗi điện thoại sáng lên theo VO: *chấm công → đăng ký nghỉ phép → theo dõi lịch làm → xác nhận bảng công → xem phiếu lương → cập nhật thông tin cá nhân* | Chip lần lượt cho từng hành động. **Chip phụ (tuỳ chọn):** "Dùng ngay trên trình duyệt, không cần tải từ App Store" (có trong tài liệu) | Quạt điện thoại xoay nhẹ, điện thoại đang nhắc sáng và tiến lên trước, mỗi 1.5–2.5 s đổi |
| **S4-E** 03:48–03:55 | Camera lùi lại thấy cả 3 node, các đường **hợp nhất** thành một đường dòng chảy sáng chạy ngang màn hình | **Một hệ thống.** / **Nhiều vai trò.** / **Một dòng chảy dữ liệu xuyên suốt.** (3 dòng kinetic, mỗi dòng 1 câu VO) | Xung dữ liệu chạy nhanh hơn rồi hội tụ. Chuẩn bị T5 |

**Chuyển sang S5:** T5 (Circle reveal) tại 03:55, nền từ tối sang sáng.

---

### S5 · THE IMPACT · 03:55 – 04:25 (30 s)

**Mục tiêu cảm xúc:** nhẹ nhõm, tự tin, truyền cảm hứng. **Nền sáng** (trắng → `--mint-50`) để "thở" sau 4 phút nền tối.
**Nhãn chương:** `03 — PEOPLE PERFORMANCE` · "Từ quản trị nghiệp vụ đến nâng cao hiệu suất nguồn lực."

**VO (nguyên văn):**
> Với XLINK, doanh nghiệp từng bước chuyển đổi từ quản lý nghiệp vụ rời rạc sang quản trị nhân sự có hệ thống.
> Chuẩn hóa quy trình. Kết nối dữ liệu. Minh bạch trách nhiệm. Nâng cao năng lực quản lý và tạo nền tảng cho việc ra quyết định dựa trên dữ liệu.
> Bởi vì quản trị nhân sự hiệu quả không chỉ là quản lý những gì doanh nghiệp đang có, mà còn là phát triển những gì doanh nghiệp có thể trở thành.

| Nhịp / mốc | Hình ảnh | Chữ | Chuyển động / hiệu ứng |
|---|---|---|---|
| **S5-A** 03:55–04:03 | **Gọi lại S1:** các mảnh rời rạc xám (bảng tính, giấy tờ) hiện lại trên nền sáng rồi **tự xếp thẳng hàng thành lưới gọn gàng màu teal** | "Rời rạc" (xám, mờ dần) → "Có hệ thống" (navy + teal) | Các mảnh bay về đúng ô, từng cái 0.05 s, `expo.out`. Đây là khoảnh khắc "trước – sau" |
| **S5-B** 04:03–04:15 | Bốn khối lớn hiện lần lượt, mỗi khối một icon nét teal: **CHUẨN HÓA QUY TRÌNH** → **KẾT NỐI DỮ LIỆU** → **MINH BẠCH TRÁCH NHIỆM** → **QUYẾT ĐỊNH DỰA TRÊN DỮ LIỆU**. Khối cuối mở ra một biểu đồ đường đi lên (đường dòng chảy biến thành đường tăng trưởng) | Kinetic type, 96–120 px, mỗi khối 1.7–2 s | Ba khối đầu trượt vào cạnh nhau, khối thứ tư chiếm giữa màn hình với biểu đồ |
| **S5-C** 04:15–04:25 | Một **vòng tròn đặc nhỏ** ("những gì đang có") nở thành các vòng đồng tâm rồi **bậc thang đi lên** ("có thể trở thành"); đường dòng chảy vươn tới góc trên phải ra khỏi khung | Hai cụm nhấn: **"đang có"** (navy, 56 px) → **"có thể trở thành"** (teal-600, 88 px, đậm) | Chữ "có thể trở thành" bung to dần, đường vươn lên. Chuẩn bị T5 sang gradient thương hiệu |

**Chuyển sang S6:** T5 lần hai, vòng tròn nở từ góc phải trên (giống vòng tròn nhạt ở bìa) và đổi nền sang `--grad-brand`.

---

### S6 · BRAND REVEAL · 04:25 – 04:50 (25 s)

**Mục tiêu cảm xúc:** tự hào, dứt khoát, đáng nhớ.
**Nền:** `--grad-brand` giống bìa tài liệu, vòng tròn nhạt lớn + mảng cong, hạt cyan. Logo trắng ở giữa.

**VO (nguyên văn):**
> XLINK – không chỉ là một phần mềm quản trị nhân sự.
> XLINK là giải pháp kết nối công nghệ, quy trình và con người, đồng hành cùng doanh nghiệp trên hành trình chuyển đổi và phát triển nguồn lực.
> XLINK.
> Kết nối công nghệ – Tối ưu nhân tài – Nâng tầm năng suất.
> The future of HR starts here.

| Nhịp / mốc | Hình ảnh | Chữ | Chuyển động / hiệu ứng |
|---|---|---|---|
| **S6-A** 04:25–04:31 | Nền gradient, đường dòng chảy chạy ngang rồi **cuộn lại**, ba hạt đại diện *công nghệ – quy trình – con người* | "XLINK – không chỉ là một phần mềm quản trị nhân sự." (phụ đề lớn giữa màn, 56 px) | Đường cuộn, hạt hội tụ về giữa |
| **S6-B** 04:31–04:40 | Ba biểu tượng **Công nghệ · Quy trình · Con người** nối thành một vòng liên kết, rồi quay quanh hub nhỏ | Ba nhãn nhỏ xuất hiện theo VO | Vòng quay chậm, glow thở; nhạc **tăng dần đến cao trào** |
| **S6-C** 04:40–04:42 | **Đường dòng chảy vẽ vệt cong của logo → logo XLINK hiện** (bản trắng), **hit** nhạc + riser kết thúc | **XLINK.** (logo trắng ở giữa, rộng tối thiểu 560 px) | Light sweep chéo qua logo, flash trắng 3 khung, particles phát tán |
| **S6-D** 04:42–04:47 | Dưới logo, dòng khẩu hiệu hiện từng cụm | **Kết nối công nghệ – Tối ưu nhân tài – Nâng tầm năng suất.** (Inter 600, 44 px, tracking +0.04em) | Ba cụm trượt vào lần lượt 0.25 s, dấu gạch ngang chạy theo |
| **S6-E** 04:47–04:50 | Giữ khung logo, đường viền sáng thở nhẹ | **The future of HR starts here.** (Inter 500, 36 px, màu teal-300, không in nghiêng) | Hiện nhanh 0.4 s, giữ; **âm thanh tắt dần** ở 0.8 s cuối, hình giữ nguyên |

> Màn kết (end card) **không ghi thông tin liên hệ** vì chưa có dữ liệu. Nếu khách hàng cung cấp website/hotline, thêm vào biến `config/contact.json` và hiện ở S6-E dưới khẩu hiệu.

---

## 7. Component HTML cần tự dựng

Tất cả component dùng **dữ liệu hư cấu**, đánh dấu "Dữ liệu minh họa". Tông giao diện bám theo phần mềm thật: thanh trên navy đậm, nút teal đậm (`--teal-600`), thẻ trắng bo 12 px, chữ Inter.

| Component | Dùng ở | Nội dung minh hoạ (dựa trên ví dụ trong tài liệu hướng dẫn) |
|---|---|---|
| `FlowLine` | Mọi cảnh | Đường SVG, tham số: path, tiến độ vẽ, độ sáng, gradient |
| `DeviceFrame` | S2–S4 | Khung máy tính / điện thoại, nghiêng 3D, nhận ảnh |
| `Callout` / `Chip` | Mọi cảnh | Viên thuốc + đường nối, vào/ra theo mốc |
| `Cursor` | S3, S4 | Con trỏ đi theo đường cong, click ripple |
| `OrgTree` | S3-A | Khối Văn phòng (Phòng Nhân sự, Kế toán), Khối Cửa hàng (CH Quận 1, CH Thủ Đức) |
| `HistoryTimeline` | S3-A | Nguyễn Thị Lan: Vào làm 01/11 → Hợp đồng thử việc (2 tháng) → Điều chuyển |
| `GpsMap` | S3-B | Ghim "CH Quận 1", vòng bán kính 150 m, chấm người dùng, "✓ Đã chấm công 08:35" |
| `ShiftGrid` | S3-B | Ca sáng 07:00–15:00, Ca chiều 14:00–22:00 |
| `LeaveApproval` | S3-B, S4-C | Đơn nghỉ phép năm 20–21/11, nút Duyệt / Từ chối |
| `PayrollTable` | S3-C | Lương cơ bản 8.000.000; phụ cấp cơm 30.000 × 26 ngày; thưởng 1.500.000 → **Gross 10.280.000**; khấu trừ bảo hiểm −840.000; thuế TNCN 0; **Thực lĩnh 9.440.000**. Thanh bước: Tính → Duyệt → Khoá → Công bố. *(Số minh hoạ, không nêu công thức pháp lý)* |
| `RecruitKanban` | S3-D | 5 cột: Nhu cầu, Tin tuyển dụng, CV Inbox, Phỏng vấn, Offer. Thẻ ứng viên hư cấu |
| `GoalTree` | S3-E | Doanh thu công ty 120 tỷ → CH Quận 1 / CH Thủ Đức → nhân viên bán hàng |
| `ScoreCard` | S3-E | Vòng ~95%, sao 1–5, nhãn xếp loại |
| `LearningPath` | S3-F | Khóa "Quy trình bán hàng" (14 ngày đầu), vị trí Nhân viên bán hàng, chứng nhận có mã QR |
| `ReportDashboard` | S3-G | Đường nhân sự 12 tháng, tròn nghỉ việc, cột chi phí; bộ lọc phạm vi |
| `AskAI` | S3-G | Ô nhập, gõ "Số nhân viên nghỉ việc theo cửa hàng quý 3", bảng kết quả 3–4 hàng + biểu đồ cột |
| `Particles` | S2–S6 | PRNG có seed |
| `Caption` | Toàn video | Theo mục 4.9 |

**Quy tắc dữ liệu hư cấu:** tên người dùng ví dụ trong tài liệu (Nguyễn Thị Lan, Hà, Minh) hoặc tên chung chung; avatar là chữ cái đầu trên nền màu; không dùng ảnh người. Không đưa số CCCD, số tài khoản, số điện thoại thật.

---

## 8. Âm thanh

### 8.1 Giọng đọc (VO) — CHƯA CÓ
- Giọng Việt Nam chuyên nghiệp, nữ hoặc nam trung tính, truyền cảm, tự tin, **không đọc quá nhanh**.
- Nếu có `assets/audio/vo.wav`: dùng làm chuẩn thời gian, căn lại toàn bộ `timeline.json` và phụ đề theo âm thanh.
- **Hiện chưa có VO** (danh sách 41 clip, cách tạo bằng ElevenLabs và gợi ý chọn giọng: `XLINK_voice_script.md`): dựng bản "câm" kèm phụ đề theo mốc dự kiến, để sẵn điểm gắn VO (khối `audio.voice` trong file dữ liệu, `render.mjs` tự ghép và hạ nhạc). **Không tự tạo giọng đọc** trừ khi người dùng yêu cầu. Nên có ít nhất bản đọc thử sớm, vì yêu cầu trễ ≤ 0,15 s chỉ kiểm chứng được khi có VO. Căn mốc từng từ cần công cụ alignment (whisper hoặc tương đương), hiện chưa cài.

### 8.2 Nhạc nền — chủ dự án tự tìm (Pixabay) và ghép sau; từ khoá và mốc cần khớp: `XLINK_voice_script.md` mục 6
- Nếu có `music.wav`: dùng, căn chuyển cảnh với nhịp bằng phát hiện onset.
- **Không tự tổng hợp nhạc.** Chủ dự án sẽ chọn nhạc (nên có bản quyền rõ ràng) và ghép sau (khối `audio.music` trong file dữ liệu, hoặc ghép ở phần mềm dựng). Bảng dưới là **gợi ý cấu trúc để chọn nhạc và canh chuyển cảnh**, 120 BPM (một nhịp = 0.5 s):

| Đoạn | Thời gian | Cảm giác |
|---|---|---|
| Intro căng | 0:00–0:35 | Drone trầm, nhịp tim, **không có kick**; tông thứ (ví dụ Am); riser trong 5 s cuối |
| Drop | 0:35 | Kick + bass vào, pad sáng, **đổi sang trưởng** (ví dụ C) |
| Groove chính | 0:35–3:15 | Arp + bass + hi-hat đều; mỗi nhịp S3 thêm/bớt một lớp nhạc (thêm lớp khi chuyển module) |
| Nhẹ nhàng, thân thiện | 3:15–3:55 | Giảm bass, giữ arp, tăng pad |
| Build-up | 3:55–4:40 | Tăng dần, snare roll cuối S5 |
| **Cao trào** | 4:40–4:42 | Hit + riser kết thúc đúng lúc logo hiện |
| Kết | 4:42–4:50 | Hợp âm trưởng kéo dài, tắt dần 0.8 s cuối |

- **Ducking:** nhạc giảm ~12 dB khi VO đang nói (attack 150 ms, release 400 ms). Lưu ý `render.mjs` hiện hạ ~9 dB bằng sidechain; chỉnh tham số nếu cần.

### 8.3 Hiệu ứng âm thanh (SFX), âm lượng thấp, không lấn VO

| SFX | Khi nào |
|---|---|
| Sột soạt giấy, tick glitch | S1, khi từ khoá hiện |
| Whoosh nhẹ | Mỗi chuyển cảnh T1–T5 |
| "Pop" mềm | Chip/callout hiện |
| Click mềm | Cursor bấm |
| Tick đếm số | Counter roll |
| "Ding" sáng | Kết quả Hỏi AI xuất hiện |
| Riser + hit | Trước và đúng lúc logo S6 |

### 8.4 Trộn âm
VO ở mức chính, nhạc −12 dB dưới VO, SFX −18 dB. Độ to tổng khoảng **−16 LUFS**, peak ≤ −1 dBTP. `render.mjs` chưa có chuẩn hóa loudness (chỉ `alimiter`): thêm `loudnorm` ở bước ghép cuối. Fade-out âm thanh 0.8 s cuối video.

---

## 9. Checklist QA (làm trước khi giao)

**Nội dung**
- [ ] VO trên phụ đề **khớp từng chữ** với kịch bản gốc, không sót, không thêm.
- [ ] Mọi tính năng/chữ hiển thị đều có trong tài liệu hướng dẫn. Không có con số "thật" lẫn trong dữ liệu hư cấu.
- [ ] Tên thương hiệu luôn là **XLINK**; "1-Stop HRTech Solution" viết đúng.

**Hình ảnh**
- [ ] Chụp khung tại các mốc: 00:03, 00:18, 00:33, 00:45, 01:10, 01:29, 01:41, 01:58, 02:18, 02:37, 03:04, 03:25, 03:40, 04:00, 04:17, 04:41, 04:49 (mốc theo bảng thời lượng 290 s). Xem từng ảnh.
- [ ] Không chữ nào bị cắt, đặc biệt **dấu tiếng Việt** (Ế, Ộ, Ử, Ữ…).
- [ ] Mọi chữ nằm trong safe area 96 px. Phụ đề không đè callout.
- [ ] Ảnh chụp màn hình không bị vỡ hạt (không phóng quá hệ số cho phép ở mục 2.5).
- [ ] Không hiện tên/số liệu thật đọc được ở cận cảnh.
- [ ] Đủ tương phản (chữ thường ≥ 4.5:1).
- [ ] Không có khung hình trống/nhấp nháy bất thường ở các điểm chuyển cảnh.

**Âm thanh & đồng bộ**
- [ ] Phần tử xuất hiện trễ không quá 0.15 s so với từ khoá VO.
- [ ] Chuyển cảnh chính khớp nhịp (sai số ≤ 1 khung).
- [ ] Ducking hoạt động, VO luôn rõ.

**Kỹ thuật**
- [ ] Render hai lần cho cùng một khung hình ra ảnh **giống hệt** (chứng minh timeline xác định).
- [ ] Tổng thời lượng đúng 290 giây (±1 khung). Xuất được `.mp4` và `.srt`.
- [ ] Repo chạy được từ đầu chỉ với `npm install` và một lệnh render, không cần mạng.

---

## 10. Giả định và điểm cần xác nhận

1. **Thời lượng 4:50** (mục 5) đã được chủ dự án chọn.
2. **Giọng đọc và nhạc**: chưa có. VO do chủ dự án cung cấp sau; nhạc chủ dự án tự ghép. Mốc thời gian là dự kiến.
3. **Logo:** dùng `source/xlink-hrm/logo.png` do chủ dự án cấp (900×369, PNG trong suốt, chữ trắng + vệt teal, dành cho nền tối), sao chép thành `promo/xlink/assets/logo/logo-dark.png`. Bản trắng một màu (`logo-white.png`) suy ra từ kênh trong suốt, dùng trên nền gradient ở S6 và trong hub S4. Chưa có bản vector nên hiệu ứng "vẽ nét vệt cong" làm bằng mask quét và một nét SVG tự vẽ, không bám đúng đường cong logo.
4. **Dữ liệu trong ảnh chụp** (tên người, tên công ty trong phần mềm demo): chủ dự án đã xác nhận được dùng. Nên báo khách một lần cho chắc trước khi phát hành.
5. **Bảng màu** đã chấm từ bìa: GUIDE `#25A5A4`, gradient dưới `#1E8C8D → #186B71 → #143848`, vòng tròn nền `#F0F9F8`. Gần với bảng ước lượng ở 4.2, giữ nguyên bảng 4.2.
6. **Thông tin liên hệ** ở màn kết chưa có.
7. **Phiên bản tiếng Anh / rút gọn** (60–90 giây) chưa nằm trong phạm vi brief.
8. **Brief là bản dựng tạm** theo kịch bản và tính năng phần mềm. Component dựng lại (bảng lương, kanban…) dùng số hư cấu đã ghi ở mục 7; chủ dự án cần duyệt lại khi có bản chính thức.
9. Câu "Dùng ngay trên trình duyệt, không cần tải từ App Store" (S4-D) chưa đối chiếu lại với PDF, giữ ở mức tuỳ chọn cho đến khi kiểm.

---

## 11. Trạng thái bản dựng (12/11/2026)

**Đã dựng đủ 6 cảnh, 290 s, đã kiểm tra bằng ảnh chụp ở khoảng 90 mốc** (chưa xem video chạy liên tục, chưa render bản đầy đủ).

- **S1** lưới chấm → mạng đứt gãy → thẻ giấy tờ lệch kênh màu → người quản lý bị vây quanh, thác số, giảm bão hoà. **S2** T1 (tia sáng quét), logo thật, 7 node + chip theo từng từ khoá, 3 cụm giá trị, ui-01 nở ra (T2). **S3** đủ 7 nhịp: A (cây tổ chức, chồng thẻ ui-02/05/06 + quyết định/bảo hiểm/định biên dựng lại, lịch sử công tác), B (điện thoại + bản đồ GPS 150 m, lịch ca, duyệt đơn), C (4 luồng dữ liệu → bảng lương, con trỏ bấm Tính/Duyệt/Công bố, phiếu lương), D (kanban tuyển dụng, thư mời, morph thành hồ sơ, bản sao tan thành hạt), E (cây mục tiêu, ui-15 + spotlight, ui-14 + con trỏ, thẻ đánh giá), F (ui-16, thẻ khóa học + Soạn bằng AI, lộ trình học → biểu đồ KPI), G (dashboard báo cáo + khoá phạm vi, Hỏi AI gõ chữ + bảng + biểu đồ, tài liệu → soạn bằng AI). **S4** hub + 3 vai trò, camera thu nhỏ, HR (ui-04), Quản lý (duyệt đơn, KPI, ui-14), Nhân viên (quạt 4 điện thoại sáng theo VO), hợp nhất thành một dòng chảy. **S5** nền sáng, T5 circle reveal, rời rạc → có hệ thống, 4 khối (khối 4 mở biểu đồ), đang có → có thể trở thành. **S6** vòng tròn nở, dòng chảy cuộn, Công nghệ · Quy trình · Con người, logo, khẩu hiệu, "The future of HR starts here."
- **Phụ đề burn-in** theo 2 dòng × 42 ký tự, bỏ lặp ở các câu đã hiện thành chữ lớn (`CAP_HIDE` trong `boot.js`); `.srt` đủ 62 dòng xuất bằng `promo/xlink/tools/xlink-srt.mjs`.
- **SFX** (whoosh, pop, click, tick đếm số, ding, glitch, sột soạt, riser, hit) lên lịch theo mốc tuyệt đối, dựng offline, kiểm tra ghép âm thanh bằng một lần render thử 40 s (`--limit=40 --fast`).
- **Render**: khoảng 0,16–0,2 s/khung ở bản thử → ước tính 25–45 phút cho 8.700 khung. Vì cảnh S1 có grain dày nên bitrate cao (khoảng 28 Mbps ở 40 s đầu với `--fast`); dùng `--crf=18` hoặc 20 cho bản giao.
- **Chưa làm / hạn chế đã biết:**
  - Chưa có VO và nhạc (xem `XLINK_voice_script.md`). Mốc từng từ khoá chỉ là ước lượng theo tỉ lệ âm tiết trong câu, chưa căn từng từ.
  - Chưa có chuẩn hoá loudness −16 LUFS (chỉ `alimiter`), ducking nhạc khoảng 9 dB.
  - Logo không có vector; vệt cong logo "vẽ ra" ở S2/S6 là mô phỏng.
  - Các số trong component (bảng lương, kanban, báo cáo…) là hư cấu, có nhãn "Dữ liệu minh họa" ở S3–S4.
  - Chưa kiểm tra bằng mắt toàn bộ video chạy liên tục (chuyển động, nhịp, độ mượt): bạn nên xem bản render nháp (`--fast --limit=60`) trước khi render đầy đủ.
