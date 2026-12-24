# Công thức Kịch bản Long-form DACH · WeltKompass (`de-DE`)

*Công thức đã chứng minh trên Tập 05 (Schweiz) & Tập 06 (Finnland), cập nhật 23/12/2026.*

---

## 1. Quy mô & Nhịp phát hành chuẩn

- **Thời lượng mục tiêu:** **`10–14 phút`** (tối ưu `9–13 phút`, khoảng **`32–35 cue`** `v001`..`v035`, **`~1.500–1.700 từ`** tiếng Đức).
- **Tần suất đăng:** **`7 ngày/tập`**, khung **`22:30` VN (đông) / `21:30` VN (hè)** (`16:30` giờ Đức).
- **Ngôn ngữ & giọng điệu:** Hochdeutsch (`de-DE`), xưng `du`, kể như trò chuyện với một người bạn thông minh (tham khảo gu tài liệu ARTE / ZDF / `@GOLOVOLOMTV` — sâu sắc, tò mò, điểm hài khô tỉnh bơ, không sáo rỗng).
- **Giọng đọc:** Theo [bảng SSOT Voiceover](lessons-and-qc.md#4-quy-chuẩn-voiceover-elevenlabs-ssot-cho-cả-4-kênh) (`Joerg` trong `scripts/weltkompass/voice.json`, bắt buộc `eleven_multilingual_v2`; **KHÔNG dùng Lukas**, **KHÔNG dùng `turbo_v2_5`/`flash_v2_5`**).

---

## 2. Năm lỗi chết người (TUYỆT ĐỐI KHÔNG LẶP LẠI)

| Lỗi chết người | Bằng chứng thực tế | Luật sắt phòng tránh |
| :--- | :--- | :--- |
| **1. Nhiễu tệp gốc (*Seed Audience Pollution*)** | *Island* dính `33.4%` External từ Zalo; *Japan* có `84` views / `25` unique (`3.4x`). | **CẤM** tự mở link public từ IP VN & **CẤM** gửi link qua Zalo. Chỉ kiểm tra trong YouTube Studio hoặc file render cục bộ. |
| **2. Bẫy tiêu đề `[Tên nước]: ...` kiểu sách giáo khoa** | Khán giả DACH đã quen phim tài liệu 20–45p miễn phí của ARTE, ZDF Terra X, NDR → tiền tố `[Tên nước]:` làm CTR Browse kẹt `1.8–1.9%`. | **BỎ HOÀN TOÀN** tiền tố `[Tên nước]:`. Kéo thẳng cú sốc/nghịch lý lên đầu tiêu đề (`≤ 60 ký tự` để không bị cắt `…` trên mobile). |
| **3. Trễ lời hứa (*Delayed Payoff*) & Tạp hóa chủ đề** | *Namibia* giảng khí tượng suốt 17 cue (~5 phút đầu) mới tới thành phố Đức; *Norwegen* nhồi >30 chủ đề nhỏ trong 21p (~40s/ý) khiến AVD tụt còn `1:16`. | Áp **Luật 60–90 giây** + gói gọn đúng **1 Nghịch lý – 4 Chương** (`~2.5–3.5 phút/chương`). Loại thẳng mọi dữ kiện rời rạc không phục vụ câu hỏi trung tâm. |
| **4. Rào trước đón sau hành chính (*Administrative Hedging*)** | Các câu *"con số này chưa đủ để kết luận..."*, *"thực tế nghĩa là sau khi trừ lạm phát..."* tự dội nước lạnh vào nhịp kể. | Thay bằng dữ kiện cụ thể kèm điều kiện/niên độ gọn ngay trong câu. Không bao giờ tự phá hứng câu chuyện. |
| **5. Từ khóa/Hình ảnh nhạy cảm & Re-upload trùng lặp** | *Namibia* chỉ được `21` impressions (`0%` Browse) do up bản Private dính `Potential earning limitations`, up lại y hệt metadata và nhắc thẳng `Konzentrationslager`, `Vernichtungskrieg`, `Völkermord`. | Tuyệt đối tránh từ khóa nhạy cảm kích hoạt hạn chế kiếm tiền. Với chủ đề NATO / biên giới / lịch sử căng thẳng, chỉ dùng **bản đồ, cột mốc, ảnh ngoại giao** — **CẤM** cảnh khí tài chiến đấu/đụng độ. Không re-upload trùng metadata bản bị hạn chế. |

---

## 3. Công thức Kịch bản "1 Nghịch lý – 4 Chương"

### A. Hook (`0:00–0:55`, khoảng `v001–v004`)
1. **Cú sốc giác quan:** Đặt người xem ngay giữa một khoảnh khắc đời thực cụ thể (thời gian, nhiệt độ, không gian — VD: *3 giờ chiều tháng 12 ở Helsinki, trời đen kịt, `-15 °C`, ngay dưới chân là cả một thành phố thứ hai trong đá hoa cương*).
2. **Nghịch lý trung tâm:** Đối lập 2 thực tế tưởng chừng không thể cùng tồn tại.
3. **Câu hỏi kéo xem:** Đặt câu hỏi trung tâm + hé mở *"cái giá thầm lặng không nằm trên bưu thiếp"* → bước thẳng vào Chương 1. **Không** chào hỏi, không điểm danh mục lục chương.

### B. Luật 60–90 giây (BẮT BUỘC)
- Chậm nhất ở mốc **`1:00–1:30`** (ngay đầu Chương 1), kịch bản phải bước thẳng vào giải mã lời hứa trên Tiêu đề & Thumbnail. Không vòng vo địa lý/khí hậu tổng quát.

### C. Ba chương triển khai (`Kapitel 1 → Kapitel 3`)
- Mỗi chương giải quyết 1 lớp nguyên nhân của nghịch lý, theo nhịp: **Tình huống con người cụ thể → Ma sát/mâu thuẫn → Cơ chế địa lý/kỹ thuật/xã hội → Hệ quả bất ngờ**.
- **Open Loop cuối mỗi chương:** Kết chương bằng 1 câu hỏi hoặc mâu thuẫn lửng kéo người xem sang chương tiếp theo (VD: *"Doch dicke Betonwände erklären noch lange nicht, warum die Menschen im Dunkeln nicht durchdrehen..."*).
- **Điểm chạm thị hiếu Đức (Cài tự nhiên xuyên suốt):** So sánh trực tiếp với những nỗi đau quen thuộc hằng ngày của người Đức:
  - Tàu **Deutsche Bahn** trễ chuyến vs. tàu nước bạn (SBB...).
  - Kẹt tuyết 10 cm ở Đức đã hỗn loạn giao thông.
  - Giá thuê nhà / chi phí sinh hoạt / hóa đơn.
  - Phạt tốc độ cố định cho đại gia ở Đức vs. phạt theo thu nhập (Phần Lan/Thụy Sĩ).
  - Thủ tục giấy tờ, khai thuế, máy fax (*Bürokratie / Faxgerät*).
  - Mua hàng hoàn thuế / săn đồ rẻ qua biên giới.

### D. Chương 4 — Mặt tối trung thực (`Der Preis ...`)
- Khán giả Đức cực kỳ dị ứng với kiểu tô hồng một chiều (*zu schön um wahr zu sein*).
- Luôn dành **Chương 4** bóc tách sòng phẳng cái giá phải trả (giá cả/thuế, cô đơn/trầm cảm mùa đông, biến động kinh tế, địa chính trị — giữ giọng khách quan, tránh từ khóa nhạy cảm BKT).

### E. Cầu nối Binge-watch (`20 giây cuối` — CTA + End Screen)
- Kết bài dẫn mượt sang **đúng 1 tập liên quan ĐÃ PUBLIC trên kênh** (luôn kiểm tra thứ tự lịch đăng để không bị cụt link — VD: Tập 06 *Finnland* lên sau Tập 05 *Schweiz* để nối cầu End Screen sang *Schweiz*; Tập 05 *Schweiz* nối sang *Island*).

---

## 4. Quy chuẩn viết Cue & Văn bản nạp thẳng Pipeline Repo

Repo WeltKompass chạy khép kín 6 bước tự động từ file `script.md`. Khi chốt kịch bản:
- **Chỉ cần giao `scripts/weltkompass/<slug>/script.md`** chuẩn cấu trúc cue `### v001`, `### v002`… — **không cần tách tay `voice-list.md`** trừ khi người dùng yêu cầu.
- **Tách lớp TTS vs. SRT (theo [quy chuẩn SSOT](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot)):** Viết số bằng chữ tiếng Đức ngay trong cue `v001..` để ElevenLabs đọc mượt (VD: `minus fünfzehn Grad`, `dreihundert Kilometer`, `zweitausenddreiundzwanzig`, `hundertzwanzigtausend Euro`), và chuyển số về dạng chữ số chuẩn trong `.de.srt` ở bước hậu kỳ.
- **Chính tả chuẩn Duden** (VD: `Jahrzehntelang` đầu câu viết hoa, kiểm kỹ danh từ ghép và dấu câu để `.de.srt` sạch 100%).
- **Không nói kiểu chỉ vào màn hình:** Loại sạch *"auf diesem Foto siehst du"*, *"im Video erkennt man"*, *"auf dem Bildschirm"*. Mô tả thẳng hiện tượng ngoài đời.
- **Đổi macron cho TTS** (`ō → o`, `ū → u`, VD: `Hokkaido`, `Tokaido`) nếu có địa danh nước ngoài; đặt ghi chú phát âm nếu gặp tên hiếm.
- Đọc thêm `.claude/skills/make-weltkompass/writing.md` khi cần rà chi tiết nguồn dẫn và đối chiếu niên độ số liệu.

---

## 5. Creative Packaging (Nháp), Thumbnail `1280×720` & Kiểm duyệt Agent

### Tiêu đề (A/B 2–3 phương án mạnh ngang nhau)
- **≤ 60 ký tự**, bỏ hoàn toàn tiền tố `[Tên nước]:`.
- Ví dụ chuẩn: `Warum niemand die Schweiz erobern kann (360.000 Bunker)` · `Warum die Niederlande eigentlich längst unter Wasser liegen müssten`.

### Thumbnail (`1280×720 px`)
- **Vùng cấm tuyệt đối (Góc dưới phải `x: 960–1280, y: 540–720`):** Nơi YouTube đè hộp thời lượng (`13:32`, `11:33`…).
- **Vùng chữ chính:** 1/3 phía trên (`y: 25–290 px`), tối đa **2–4 từ cực lớn**, phối **Trắng `#FFFFFF` + Vàng `#FFD600`**, viền đen dày, bóng đổ mềm.
- **Badge phụ (nếu có):** Góc dưới **TRÁI**, cực ngắn gọn (VD: `-15 °C · 15 UHR`).
- **Chất liệu & A/B:** 100% ảnh chụp thật độ phân giải cao (Wikimedia Commons/Pixabay), 0% ảnh AI; chỉ A/B **2 phương án mạnh ngang nhau**.

### Cảnh báo kiểm duyệt ảnh tự động từ Agent (Bài học Tập 06 Finnland)
Soi kỹ 3 bẫy ngữ cảnh & luôn duyệt trên mock-up `168×94 px` có hộp thời lượng giả lập:
1. **Lệch thời tiết / từ khóa** (chữ ghi *"dưới lớp băng"* nhưng ảnh trời xám không tuyết).
2. **Lệch độ bí ẩn / bối cảnh** (chữ ghi *"thành phố ngầm bí mật"* nhưng lấy ảnh ga tàu điện ngầm có máy bán hàng `1,50€` và khách bấm điện thoại).
3. **Thiếu tương phản cảm xúc** (split-screen 2 vế cùng tông lạnh xám thay vì đối lập nóng/lạnh rõ rệt).

---

## 6. Khung bàn giao chuẩn

> **Quy tắc giữ sạch `script.md` (tránh lỗi parser / TTS):** File `scripts/weltkompass/<slug>/script.md` **chỉ chứa tiêu đề tập, metadata ngắn đầu file và các cue thoại tiếng Đức thuần**, **kết thúc ngay sau cue cuối (`v032` / `v035`)**. **KHÔNG** nhồi `Creative Packaging (Nháp)` hay `Fact-check` vào trong `script.md` — trả trực tiếp trong câu trả lời cho người dùng (hoặc lưu riêng tại `scripts/weltkompass/<slug>/brief.md`).

```markdown
# <Tiêu đề không tiền tố [Tên nước]: (≤ 60 ký tự)>

- **Tập / Slug:** WeltKompass <Số tập> · `<slug>` (`de-DE`, Hochdeutsch, xưng `du`)
- **Quy mô:** `10–14 phút` (`32–35 cue`, `~1.500–1.700 từ` tiếng Đức)
- **Giọng đọc:** Theo chuẩn SSOT (`scripts/weltkompass/voice.json` — Joerg, `eleven_multilingual_v2`)
- **Nghịch lý trung tâm:** <Tóm tắt 1 câu>
- **Cầu nối End Screen:** Dẫn sang tập đã Public `<Tên tập đã Public>`
- **Lưu ý hậu kỳ SRT:** Số liệu trong cue viết bằng chữ tiếng Đức cho TTS; chuyển về chữ số chuẩn trong `.de.srt`.

## Hook · <Tên hook>

### v001
<Cú sốc giác quan mở đầu — 2–4 câu gọn, số viết bằng chữ tiếng Đức>

### v002
<Mở rộng thực tế đối lập>

### v003
<Nghịch lý trung tâm>

### v004
<Câu hỏi kéo xem + hé mở mặt tối -> vào thẳng Kapitel 1>

## Kapitel 1 · <Tên chương 1 — bước thẳng vào trả lời lời hứa trong 60–90s đầu>

### v005
...

## Kapitel 2 · <Tên chương 2>

### v011
...

## Kapitel 3 · <Tên chương 3>

### v017
...

## Kapitel 4 · <Der Preis ... — Mặt tối trung thực>

### v024
...

## Fazit · <Kết & Cầu nối Binge-watch (`20s cuối`)>

### v030
...

### v032
<Câu chốt tổng hợp + dẫn mượt sang tập đã Public trên kênh>
```

**Bàn giao ngoài `script.md` (trả trong câu trả lời hoặc lưu riêng `brief.md`):**
- **Creative Packaging (Nháp):** 2–3 Title A/B (`≤ 60 ký tự`, bỏ tiền tố `[Tên nước]:`), 2 phương án Thumbnail 16:9 A/B (100% ảnh thật, né góc dưới phải), 1–2 Pinned Comment (tuân thủ SSOT).
- **Fact-check & Nguồn chính thống:** liệt kê ngắn số liệu/niên độ để đối chiếu ở bước `youtube-metadata`.
