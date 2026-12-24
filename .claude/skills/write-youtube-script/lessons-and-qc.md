# Kho bài học xương máu, Quy chuẩn kỹ thuật (SSOT) & Mẫu Prompt sửa 0-credit

*Nguồn sự thật duy nhất (Single Source of Truth) cho mọi quy chuẩn kỹ thuật, thông số giọng đọc, lỗi cấm lặp lại và mẫu sửa 0-credit dùng chung cho cả 6 kênh.*

---

## 1. Bảng lỗi thực tế cấm lặp lại

| Tập / Kênh | Lỗi thực tế đã gặp | Quy tắc phòng tránh triệt để |
| :--- | :--- | :--- |
| **Hà mã (`Nilpferd`)** | Badge `#5 PANZER AFRIKAS` tràn mép phải; thiếu dấu phẩy sau `süß`; lo phóng 4:3 cắt mất đầu hà mã; nối thêm clip sở thú nhạt sau Hook tạo cú rơi `0:04–0:06`. | Badge góc trên **`≤ 13 ký tự`**; rà dấu phẩy tiếng Đức chuẩn Duden; giữ **Cinema Frame `16:9` nền mờ** khi chủ thể chạm sát hai mép; cắt gọn `#1` đúng **`2.5–3.2s`** rồi nhảy thẳng sang `#2`. |
| **Chuột túi (`Känguru`, `1.4K`, `54%` APV)** | Retention tốt ở Hook (`91%` tại `20%`) nhưng **rụng thẳng xuống `35%` ở `51%`**: (1) Title hứa `5 Gründe` nhưng thoại kể văn xuôi không đánh số `Zweitens..Fünftens`; (2) `15.5s` đầu chỉ có đúng **3 shot** dài lê thê (`5.36s · 4.77s · 5.35s`); (3) tốc độ VO giữ chậm `1.00x`, trắng `pop` & `sfx: []` suốt 25s đầu; (4) đuôi cụt `0.20s`. | **Luật cứng Format B:** Title hứa `5 Gründe / 5 Beweise` bắt buộc **đánh số mốc rõ trong thoại** (`Zweitens..Fünftens`); khóa `#1 ≤ 3.2s`, **tối thiểu `4` shot trong `0:00–0:10`** (không shot đơn nào `> 4.0s`, chia 2 góc cho ý dài `4–4.5s`); đặt **`1–2` `pop` phản ứng + `shortsBeats`** trong `0:03–0:15`; giữ VO hoạt ngôn `speed 1.06` và đuôi động SSOT `+0.50–0.75s`. |
| **Leo cây đóng đinh (`ep02-eisennagel`)** | Bản 1 dính SFX tiếng thở cực giả & tiếng búa phòng thu lệch nhịp; hộp che watermark quá to và đặc; phụ đề nuốt cụm `EIN GANZER`; chữ cuối `tun?` bị cắt cụt. | Xóa sạch SFX ghép ngoài, dùng **Raw Audio thật**; thu gọn hộp che watermark (`opacity ~0.60`, viền trái `#FFD600`); đối chiếu phụ đề 1:1 với lời thoại; áp luật đuôi Shorts ở Mục 2. |
| **Bạch tuộc Otto (`Krake Otto`)** | Ép crop full `9:16` lên clip độ phân giải thấp (`Shuol1999`, `MartinThoma`) gây vỡ hạt nặng; lọt cảnh tay người cầm nắp hộp nhựa đỏ ở `0:15` làm gãy bối cảnh thủy cung. | Khóa cứng độ phân giải trước khi crop (clip `<1080p` cấm zoom full `9:16`); bắt buộc qua cổng **`Candidate Check`** để loại clip sai bối cảnh/độ nét kém. |
| **Orcas (`Port & Starboard` V1)** | Gộp số liệu `"fünf Meter"` với vụ solo 2 phút dễ bị tệp Đức bắt lỗi phóng đại; Title trùng tập Long; đặt badge Thumbnail góc trên lệch nhận diện kênh; từ khóa `"shark tonic immobility"` vơ nhầm clip thợ lặn lật cá mập chanh. | Kiểm chứng số liệu chính xác từng sự kiện; tách góc Title Short khác Long; đặt badge Thumbnail Wilde Typen ở **giữa–dưới**; cấm dùng clip sai loài làm thế thân. |
| **Manul, Panda, Honigjäger (Đuôi video)** | Rule cũ `Zero Outro 0.2s` khiến agent cắt sập sau chữ cuối `0.1s` và chặt ngang câu nhạc như rút phích cắm; chữ lớn phía trên lặp nguyên văn phụ đề bên dưới (`RUND UM DIE UHR!`, `-50 °C WARME PFOTEN`). | Áp **Luật đuôi Shorts SSOT** (Mục 2). Đổi chữ lớn sang câu phản ứng bổ trợ (`WARUM EIGENTLICH?!`, `HAUPTSACHE WARM!`). |
| **Honigjäger / Nghề nguy hiểm (Âm thanh & Hình ảnh)** | Tiếng rít/xào (hiss) sau khi tách vocal bị đẩy lên `0 dB` gây chói tai; nguy cơ lọt frame lộ mặt người quay; nguy cơ viết *"Kein Seil"* khi hình có dây đai ngang hông; sót nhãn `• DOKU` sang kênh US. | Áp EQ (`HP ~80Hz` + `LP ~3.5–4.5kHz`), nền `-18..-20 dB`, khoảng lặng vàng `-6..-3 dB`; blacklist 100% dải giây lộ mặt; kiểm 100% độ trung thực câu thoại với frame; tách sạch nhãn DE (`• DOKU`) vs EN (`• DOC`/`• POV`). |
| **Clip động vật AI (Bói cá)** | Lọt clip AI giả cảnh chim bói cá nằm trên đá chờ cá tự chui vào mỏ. | Soi kỹ tập tính tự nhiên và độ đứng im bất thường của mặt nước/nền để loại thẳng clip AI. |
| **WeltKompass (Island, Japan, Namibia, Norwegen)** | Zalo/VN IP làm nhiễu seed DACH; tiền tố `[Tên nước]:` kẹt CTR `1.8–1.9%`; *Namibia* trễ lời hứa 5 phút + dính từ khóa nhạy cảm (`Konzentrationslager`, `Vernichtungskrieg`, `Völkermord`) + up trùng bản Private bị `21` impressions; *Norwegen* nhồi 30+ ý làm AVD tụt `1:16`. | Cấm mở link public từ IP VN / Zalo; bỏ tiền tố `[Tên nước]:`; áp Luật 60–90s + 1 Nghịch lý – 4 Chương; tránh từ khóa/cảnh nhạy cảm; không rào đón hành chính. |
| **WeltKompass EP06 (`Finnland` Thumbnail & SRT)** | Agent chọn ảnh lệch ngữ cảnh (ghi băng tuyết nhưng trời xám, ghi hầm bí mật nhưng hiện ga tàu có máy bán hàng `1,50€` + khách dùng điện thoại, 2 vế split đều tông lạnh); lỗi chính tả `jahrzehntelang` ở `v029`; phương án Thumb C yếu làm loãng A/B. | Soi kỹ ngữ cảnh ảnh & tương phản nóng/lạnh trên mock-up `168×94 px` có hộp thời lượng; chỉ A/B 2 bản mạnh ngang nhau; rà kỹ chính tả viết hoa Duden trong SRT. |
| **Subsurface & Tiefenblick EP01 (`Kola`)** | Câu chốt `v033` viết `"five miles"` tự mâu thuẫn kỷ lục `7.6 miles`; Thumb B US dùng ảnh tháp có chữ **`KTB`** (Đức) nhưng gắn số liệu Nga `40,230 FT` và chữ **`IT MELTED`** sai khoa học cạnh `356°F`; Thumb B Đức nhồi 5 cụm chữ (`28px` nhòe tịt ở `168×94`), lặp Title T2 và dùng `hue-rotate(192deg)` làm gỉ sắt hóa xanh giả; **bản dựng đầu mượn luôn nhạc địa lý `Real Life` của *WeltKompass*** gây trùng sonic identity và sai sắc thái siêu công trình/lịch sử. | Áp bắt buộc **Quy trình 2 pha (Draft → Adversarial Review)** ở Mục 2D cho cả 2 kênh mới: đối chiếu chéo số liệu mọi cue, soi chữ/logo/màu trên ảnh gốc, và duyệt độ đọc thật trên `_preview.png` cỡ `168×94`. **Nhạc nền bắt buộc tách theo chủ đề kênh:** Tiefenblick Doku dùng kho nhạc sạch riêng tại `audio/tiefenblick-doku/` (`delosound-history-historical-music-442837.mp3`, `volume: 0.26`, `0% Content ID`, xem `scripts/tiefenblick-doku/README.md`), cấm mượn nhạc địa lý nhẹ của WeltKompass. |
| **Pinned Comment (nhiều tập)** | Lặp đi lặp lại cụm mở đầu `"Mal ehrlich:"`. | Áp **Luật đa dạng hóa Pinned Comment** (Mục 2). |

---

## 2. Luật kỹ thuật dùng chung (SSOT)

### A. Luật đuôi Shorts chống "cụt ngủn" (Bắt buộc — thay thế hoàn toàn rule cũ `0.2s`)
- **Không làm Intro/Outro** chào hỏi hay kêu gọi Subscribe; vào thẳng khoảnh khắc đắt giá ngay `0:00`.
- Sau âm cuối cùng của voiceover, **chừa tối thiểu `+0.50s` đến `+0.75s` footage ĐANG CHUYỂN ĐỘNG THẬT** (**cấm freeze-frame**, **cấm cắt sát `0.1–0.2s`**).
- **Fade-out mượt** cả nhạc nền lẫn âm môi trường trong **`0.40–0.50s` cuối** (về hẳn im lặng trước frame cuối `~0.05s`, không chặt ngang phách).
- Câu kết phải là **cú chốt hài khô** hoặc **câu hỏi mở** — tránh câu trần thuật hạ giọng gây cảm giác lửng ý.
- Không khóa cứng thời lượng video theo số từ ước đoán — timeline luôn bám theo **`độ dài file audio thật + đuôi hình động (+0.50–0.75s)`**.

### B. Cú pháp tách lớp TTS (chữ) vs. Phụ đề / SRT (số)
Quy ước bắt buộc để vừa giúp ElevenLabs đọc mượt, vừa tránh đốt chữ số dài (như `hundertzwanzigtausend`) lên phụ đề cứng:
- **Với Shorts (`Wilde Typen`, `GRENZGANG DOKU`, `Zero Margin`):**
  - Trong bảng EDL & lời thoại hiển thị, **giữ chữ số gọn** (`120.000 €`, `50 m`, `2023`, `30 €/Liter`) cho phụ đề cứng.
  - Khi cần ép phát âm cho ElevenLabs (năm dài, số lớn, tên riêng tiếng Anh xen tiếng Đức), ghi chú inline ngay trong cột/khối VO theo cú pháp **`120.000 Euro [TTS: hundertzwanzigtausend Euro]`** hoặc tách riêng 2 dòng **`VO (TTS)`** và **`Subtitle`**.
- **Với Long-form (`WeltKompass`, `Wilde Typen Long`):**
  - **Viết số bằng chữ tiếng Đức ngay trong cue `v001..`** (`zweitausenddreiundzwanzig`, `fünfzigtausend`, `hundertzwanzigtausend Euro`) để nạp thẳng vào pipeline TTS tự động.
  - Luôn ghi kèm lưu ý hậu kỳ: **chuyển số về dạng chữ số chuẩn (`2023`, `50.000`, `120.000 €`) trong tệp `.de.srt` cuối cùng**.

### C. Luật đa dạng hóa Pinned Comment
- **CẤM lặp đi lặp lại cụm mở đầu `"Mal ehrlich:"`** giữa các tập.
- Luân phiên 4 kiểu mở: *(1) Hỏi trực diện 1 lựa chọn A/B*, *(2) Hỏi mức giá / sự đánh đổi bằng con số trong tập*, *(3) Câu đố / bình chọn nhanh bằng 1 từ*, *(4) Dẫn nhẹ sang video Long-form liên quan đã Public*.

### D. Quy trình 2 pha bắt buộc cho 2 kênh mới (`Tiefenblick Doku` & `Subsurface`)
Để triệt tiêu lỗi "tự viết tự duyệt", mọi tập kịch bản + thumbnail của **Tiefenblick Doku (`de-DE`)** và **Subsurface (`en-US`)** bắt buộc chạy qua **2 pha tách biệt**:
1. **Pha 1 · Draft:** Tạo bản nháp `script.md`, `brief.md` và render bản nháp thumbnail (`node tools/thumbnail.mjs`).
2. **Pha 2 · Adversarial Review (đóng vai khán giả khó tính soi độc lập 3 điểm cứng):**
   - **(1) Mâu thuẫn số liệu & logic giữa các cue:** Đối chiếu chéo từ Hook đến câu chốt (độ sâu, nhiệt độ, niên độ, đơn vị đo, không phóng đại sai khoa học).
   - **(2) Chữ / logo / màu giả lọt trong ảnh gốc thumbnail:** Kiểm tra trực tiếp từng vùng ảnh thật (cấm lộ biển/logo sai địa điểm như `KTB` gắn cho hố Nga, cấm `hue-rotate` đổi màu phi tự nhiên, cấm lặp nguyên văn Title).
   - **(3) Độ đọc thật trên `_preview.png` cỡ `168×94`:** Mở ảnh preview thu nhỏ kiểm tra bằng mắt; bỏ hoặc tăng cỡ mọi dòng chữ `<30px` bị nhòe, giữ sạch vùng hộp thời lượng góc dưới phải (`x: 960–1280, y: 540–720`).

---

## 3. Quy chuẩn săn Footage 3 tầng, Candidate Check & Khóa Crop `9:16`

Đồng bộ với `.claude/skills/footage-selection.md`:
1. **Tầng 1 (Hook & cảnh sự kiện thật):** Tái sử dụng clip đã lọc từ tập Long cùng chủ đề → kênh nghiên cứu / nhiếp ảnh gia độc lập / YouTube `CC BY` / `assets/human_cleared/`. Hạn chế tối đa hãng bản quyền gắt (`BBC`, `NatGeo`, `Discovery`, `Storyful`, `ViralHog`, `Reuters`). Ghi credit mảnh `Quelle: [...]`. **Không lấy stock bơi dạo (Pexels/Pixabay) làm Hook hay cảnh đinh.**
2. **Tầng 2 (Dự phòng cảnh hiếm):** Ảnh tư liệu/khoa học độ nét cao kèm pan/zoom chậm (Ken Burns) — **cấm dùng ngay sau cảnh hành động cao trào hoặc ở đoạn chốt Shorts**. Thà dùng ảnh tĩnh nét đúng loài còn hơn video mờ hoặc sai loài.
3. **Tầng 3 (Trám cảnh chốt hành động mạnh):** Stock 4K (Pexels/Pixabay ≥ 1080p).

- **Cổng duyệt `Candidate Check` trước khi render (cho cảnh đinh khó):** Agent xuất 2–3 ứng viên mỗi shot đinh (link, độ phân giải, ảnh preview, nguồn/giấy phép, xác nhận đúng loài & đúng hành vi) để duyệt trước khi dựng.
- **Khóa Crop `9:16` theo độ phân giải:**
  - Clip gốc **`1080p` sắc nét / `4K`** (và chủ thể gọn trong khung): cho phép crop **full `9:16`**.
  - Clip gốc **`720p–<1080p`**, tư liệu hiếm (YouTube/Wikimedia/nghiên cứu), hoặc cảnh có chủ thể trải dài hai mép (kiểu *Nilpferd*): **CẤM zoom full `9:16`** — bắt buộc giữ **Cinema Frame `16:9` / `4:3` trên nền mờ động**.
  - **Loại thẳng mọi clip gốc dưới `720p`.**

---

## 4. Quy chuẩn Voiceover ElevenLabs (SSOT cho cả 6 kênh)

- **Model bắt buộc cho TẤT CẢ 6 kênh:** **`eleven_multilingual_v2`** — ưu tiên độ tự nhiên lên số 1, **tuyệt đối KHÔNG dùng** `eleven_turbo_v2_5` hay `eleven_flash_v2_5` vì giọng rất giả. **KHÔNG dùng giọng Lukas.**

| Kênh | File config | Giọng chính (+ Fallback 402) | Model | Thông số chuẩn |
| :--- | :--- | :--- | :--- | :--- |
| **WeltKompass** (`de-DE`) | `scripts/weltkompass/voice.json` | **Joerg** (`4LGl9vcIlBA26XGSPOpo`) | `eleven_multilingual_v2` | `stability: 0.50`, `similarity_boost: 0.75`, `style: 0`, `speed: 0.98` |
| **Tiefenblick Doku** (`de-DE`) | `scripts/tiefenblick-doku/voice.json` | **Joerg** (`4LGl9vcIlBA26XGSPOpo`) | `eleven_multilingual_v2` | `stability: 0.50`, `similarity_boost: 0.75`, `style: 0`, `speed: 0.98` |
| **Subsurface** (`en-US`) | `scripts/subsurface/voice.json` | **Adam** (`pNInz6obpgDQGcFmaJgB`) → **Brian** (`nPczCjzI2devNBz1zQrb`) | `eleven_multilingual_v2` | `stability: 0.46`, `similarity_boost: 0.78`, `style: 0.08`, `speed: 0.99` |
| **Wilde Typen** (`de-DE`) | `scripts/wilde-typen/voice.json` | **Joerg** (`4LGl9vcIlBA26XGSPOpo`) → **George** (`JBFqnCBsd6RMkjVDRZzb`) | `eleven_multilingual_v2` | `stability: 0.38`, `similarity_boost: 0.75`, `style: 0.22`, `speed: 1.06`, `loudness: -16` |
| **GRENZGANG DOKU** (`de-DE`) | `scripts/grenzgang-doku/voice.json` | **Joerg** (`4LGl9vcIlBA26XGSPOpo`) → **George** (`JBFqnCBsd6RMkjVDRZzb`) | `eleven_multilingual_v2` | `stability: 0.34`, `similarity_boost: 0.78`, `style: 0.16`, `speed: 1.05`, `loudness: -14` |
| **Zero Margin** (`en-US`) | `scripts/grenzgang-doku/voice-en.json` | **Adam** (`pNInz6obpgDQGcFmaJgB`) → **Brian** (`nPczCjzI2devNBz1zQrb`) | `eleven_multilingual_v2` | `stability: 0.34`, `similarity_boost: 0.78`, `style: 0.16`, `speed: 1.06`, `loudness: -14` |

---

## 5. Quy tắc tiết kiệm chi phí và Mẫu Prompt sửa 0-credit

Khi người dùng review bản dựng nháp và phát hiện lỗi hình, phụ đề, badge, âm thanh hoặc đuôi video, **luôn soạn Prompt sửa 0-credit** (không tạo lại voice ElevenLabs) theo khung sau để chạy ngay trong repo:

```markdown
### Prompt sửa 0-credit cho `<tên-tập>` (KHÔNG chạy lại ElevenLabs VO)

**Ràng buộc bắt buộc:**
- Giữ nguyên 100% file audio VO hiện có (`*.mp3` hoặc `v*.wav`) và file căn từ tương ứng — **0 credit ElevenLabs**.
- Sau khi sửa: chạy `--snap` ở các mốc đổi cảnh/badge/cuối video và `--audio-only` để kiểm tra mix, dọn `snap_*.png`, cập nhật lại tệp `.de.srt` / `.en.srt` khớp timeline cuối và trả lệnh render full để tôi tự chạy.

**Danh sách chỉnh sửa cụ thể:**
1. **Hình ảnh / Footage / Khung hình:**
   - [VD: Đổi cảnh `0:08–0:11` sang Cinema Frame 16:9 nền mờ động vì clip gốc <1080p bị vỡ nét khi crop full 9:16.]
   - [VD: Xóa đoạn lộ mặt `04:58–05:00`, thay bằng cảnh chuyển động thật.]
2. **Chống cụt cuối video & Mix âm thanh:**
   - Giữ tối thiểu `+0.60s` footage ĐANG CHUYỂN ĐỘNG THẬT sau chữ cuối (không freeze-frame).
   - Fade-out mượt nhạc nền & âm môi trường trong `0.45s` cuối về im lặng trước frame cuối `0.05s`.
   - [Nếu nghề nguy hiểm: EQ hiss `HP 80Hz / LP 4kHz`, hạ Raw Audio nền `-18..-20 dB`, khoảng lặng vàng `-5 dB`, đảm bảo 0% vocal tiếng Việt lọt.]
3. **Phụ đề, Badge, Chữ lớn & Chính tả:**
   - [VD: Sửa chữ lớn đoạn kết từ `...` sang `...` để không lặp phụ đề.]
   - [VD: Sửa chính tả Duden `...` → `...` và chuẩn hóa chữ số trong `.de.srt`.]
   - [VD: Kiểm tra badge đổi đúng cảnh và không tràn mép phải.]
4. **Thumbnail (nếu có):**
   - [VD: Thay ảnh nền Thumb B đúng bối cảnh tuyết/hầm thật, rút gọn badge góc dưới trái, né vùng cấm góc dưới phải `x:960–1280, y:540–720`, chụp lại + kiểm `_preview.png`.]
```
