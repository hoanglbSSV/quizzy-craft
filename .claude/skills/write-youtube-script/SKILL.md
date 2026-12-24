---
name: write-youtube-script
description: Lên ý tưởng, định hướng chiến lược, viết mới, biên tập, review kịch bản, phân tích sức khỏe kênh / đồ thị YouTube Studio và soạn prompt sửa 0-credit cho hệ thống 6 kênh YouTube (Wilde Typen, GRENZGANG DOKU, Zero Margin, WeltKompass, Tiefenblick Doku, Subsurface). Dùng khi người dùng muốn chọn chủ đề, viết kịch bản Short hoặc Long-form (de-DE / en-US), chuyển thể DE sang US, đọc báo cáo Studio Insights / Retention hoặc tạo gói kịch bản + Creative Packaging nháp nạp thẳng vào pipeline dựng của repo.
argument-hint: <tên kênh (wilde-typen | grenzgang | zero-margin | weltkompass | tiefenblick-doku | subsurface) + chủ đề / ảnh Studio / yêu cầu>
---

# Write YouTube Script · Hệ thống lên kịch bản, chiến lược & chẩn đoán 6 kênh

Skill tổng hợp toàn bộ công thức, quy chuẩn SSOT và bài học thực chiến cho hệ thống 6 kênh:
- **Wilde Typen** (`de-DE` — Động vật hài khô, Shorts + Long-form)
- **GRENZGANG DOKU** (`de-DE` — Nghề nguy hiểm / POV độ cao DACH, Shorts)
- **Zero Margin** (`@NoSafetyNetDocs`, `en-US` — Nghề nguy hiểm / POV Mỹ, Shorts)
- **WeltKompass** (`de-DE` — Tài liệu địa lý/văn hóa/nghịch lý DACH, Long-form `10–14 phút`)
- **Tiefenblick Doku** (`@TiefenblickDokuDE`, `de-DE` — Long-form thuần `10–14 phút`, 0 Shorts: siêu công trình, lịch sử cận đại thế kỷ 20–21, sự thật kỹ thuật kiểu ARTE / ZDF Terra X)
- **Subsurface** (`@SubsurfaceDocsUS`, `en-US` — Long-form thuần `10–13 phút`, 0 Shorts: "Vỏ Bí ẩn – Ruột Sự thật", nhân bản ~90% footage thật từ *Tiefenblick Doku* sang chuẩn US)

**Ngôn ngữ giao tiếp với người dùng:** Tiếng Việt. **Ngôn ngữ kịch bản / phụ đề / metadata:** đúng ngôn ngữ kênh (`de-DE` chuẩn Duden hoặc `en-US`).

## Tài liệu tham chiếu theo mảng (đọc đúng file trước khi làm)

| Khi làm việc với... | Đọc bắt buộc |
|---|---|
| Chiến lược chung, lịch đăng Đông/Hè (DST), YPP 2027, quản trị chủ đề & tập Benchmark | [channels-strategy.md](channels-strategy.md) |
| Chẩn đoán sức khỏe kênh, phân tích ảnh chụp / đồ thị YouTube Studio (Reach, CTR, Retention, Audience) | [analytics-audit.md](analytics-audit.md) |
| Kịch bản **Wilde Typen** (Shorts Format B / A / C & Long-form `9–13:30 phút` + Short mồi) | [wilde-typen.md](wilde-typen.md) |
| Kịch bản EDL **GRENZGANG DOKU (`de-DE`)** & **Zero Margin (`en-US`)** | [grenzgang-zero-margin.md](grenzgang-zero-margin.md) |
| Kịch bản Long-form DACH **WeltKompass** (`10–14 phút`, 1 Nghịch lý – 4 Chương) | [weltkompass.md](weltkompass.md) |
| **SSOT kỹ thuật:** bảng lỗi cấm lặp lại, luật đuôi Shorts, cú pháp tách TTS/SRT, bảng Voice ElevenLabs, luật Footage/Crop `9:16`, mẫu **Prompt sửa 0-credit** | [lessons-and-qc.md](lessons-and-qc.md) |

### Phân ranh giới vai trò giữa các skill
- **`write-youtube-script` (skill này):** Chiến lược chủ đề, chẩn đoán Studio Insights, viết/biên tập kịch bản, **Creative Packaging nháp** đi kèm kịch bản (2–3 Title A/B, ý tưởng góc ảnh Thumbnail A/B, 1–2 Pinned Comment gắn câu chốt), và **Prompt sửa 0-credit**.
- **`make-wilde-typen` / `make-grenzgang-doku` / `make-weltkompass`:** Dựng video tự động từ kịch bản đã chốt (thu VO, săn footage, timeline, mix âm thanh, `.srt`, thumbnail PNG).
- **`youtube-metadata`:** Chốt **Studio Package cuối sau khi render** (timecode `KAPITEL` chính xác theo timeline thật, Description đầy đủ link nguồn chính thống, credit Wikimedia/Pixabay, Tags ~460 ký tự, checklist cài đặt YouTube Studio).

---

## Quy trình làm việc chuẩn (5 bước)

### Bước 0 · Kỷ luật chẩn đoán & kiểm tra hiện trạng repo
1. **Chống trùng chủ đề (SSOT):** Trước khi đề xuất ý tưởng mới, **bắt buộc quét trực tiếp thư mục `scripts/<kênh>/`** trong repo làm nguồn sự thật duy nhất (kết hợp đối chiếu tập Benchmark & ứng viên tại [channels-strategy.md](channels-strategy.md#5-quản-trị-chủ-đề-và-tập-benchmark-tránh-trùng-lặp)).
2. **Nếu người dùng hỏi hiệu suất / gửi ảnh Studio:** Đọc và làm đúng quy trình trong [analytics-audit.md](analytics-audit.md) — không phán bao bì khi thiếu 3 nhóm dữ liệu (*Reach / Engagement / Audience*), chưa đọc `script.md` và chưa kiểm mốc `48–72h`.
3. **Nếu sửa bản dựng đã có VO:** Mặc định xuất **Prompt sửa 0-credit** theo mẫu tại [lessons-and-qc.md](lessons-and-qc.md#5-quy-tắc-tiết-kiệm-chi-phí-và-mẫu-prompt-sửa-0-credit).

### Bước 1 · Chốt kênh, định dạng & góc kể
- **Wilde Typen Shorts:** Xoay vòng **Format B** (`~60–70%`, `22–28s`, vùng vàng `22–25s` / `55–65 từ`), **Format A** (`~20%`, `25–28s`), **Format C** (`~10–20%`, `12–15s`, bắt buộc `10–30 từ`).
- **Wilde Typen Long:** `9–13:30 phút` (`~1.400–1.800 từ`, `28–38 cue`), giữ giọng hài khô/lật kèo + kèm 1 Short mồi `24–28s` trỏ `Related Video`.
- **GRENZGANG DOKU / Zero Margin:** Short POV `~25s` với 2 Khoảng lặng vàng; tách 2 tập từ cùng 1 nguồn phải đổi hẳn góc kể, Title, câu mở Description và tông màu Thumbnail.
- **WeltKompass Long:** `10–14 phút` (`~32–35 cue`, `~1.500–1.700 từ`), cấu trúc **1 Nghịch lý – 4 Chương**.
- **Tiefenblick Doku Long (`de-DE`, 0 Shorts):** `10–14 phút` (`~32–35 cue`, `~1.500–1.700 từ`), áp khung **1 Nghịch lý – 4 Chương** + Mỏ neo Đức (*DACH-Anker*) + nhạc nền riêng tại `audio/tiefenblick-doku/` (tách ranh giới tuyệt đối với *WeltKompass*, xem `scripts/tiefenblick-doku/README.md`).
- **Subsurface Long (`en-US`, 0 Shorts):** `10–13 phút` (`~32–35 cue`, `~1.600–1.800 từ`), dùng **Imperial trước** (`ft`, `miles`, `°F`, `USD`), cài mỏ neo văn hóa/lịch sử Mỹ và bao bì tối giản 2 từ kiểu LEMMiNO / Fern (xem `scripts/subsurface/README.md`).
- **Fact-check & Visual Honesty:** Tuyệt đối không bịa/gộp số liệu phóng đại và không viết thoại trái với hình ảnh thực tế trên frame.

### Bước 2 · Viết kịch bản theo công thức kênh & 7 luật cốt lõi
Đọc tài liệu kênh tương ứng và luôn tuân thủ 7 luật cốt lõi (thông số chi tiết đặt tập trung tại [lessons-and-qc.md](lessons-and-qc.md)):
1. **100% footage/ảnh thật:** Cấm kịch bản trông chờ video AI, ảnh AI giả tạo, slideshow lười hay SFX hoạt hình/giả tạo chèn lên cảnh tài liệu thực tế.
2. **Chống "cụt ngủn" cuối Shorts:** Áp đúng [luật đuôi Shorts SSOT](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot) (`+0.50–0.75s` footage chuyển động thật, fade-out mượt `0.40–0.50s` cuối, câu chốt hài khô hoặc câu hỏi mở).
3. **Chặn cú rơi Retention `0:04–0:06` (Shorts):** Hook / `#1` gọn trong `2.5–3.2s` bằng 1 cảnh đắt nhất rồi bật thẳng sang `#2`; cấm clip phụ yếu sau Hook và cấm ảnh tĩnh sau cao trào/ở đoạn chốt.
4. **Voiceover chuẩn tự nhiên:** Bắt buộc `eleven_multilingual_v2` theo [bảng SSOT Voiceover](lessons-and-qc.md#4-quy-chuẩn-voiceover-elevenlabs-ssot-cho-cả-4-kênh) (KHÔNG dùng `eleven_turbo_v2_5`, `eleven_flash_v2_5` hay `Lukas`).
5. **Tách lớp TTS (chữ) vs. Phụ đề/SRT (số):**
   - *Shorts:* Giữ chữ số gọn (`120.000 €`, `50 m`, `2023`) trong EDL/phụ đề; ghi phát âm inline `120.000 Euro [TTS: hundertzwanzigtausend Euro]` hoặc tách dòng `VO (TTS)` / `Subtitle`.
   - *Long-form:* Viết số bằng chữ tiếng Đức ngay trong cue `v001..` cho TTS, kèm lưu ý hậu kỳ chuyển lại chữ số chuẩn trong `.de.srt`.
6. **Chính tả sạch & cấm lặp chữ 3 lớp:** Tiếng Đức chuẩn Duden (viết hoa 100% danh từ, đúng `–`, cấm phẩy thừa trước `und`/`oder`, không rào đón hành chính); chữ lớn trên hình không lặp nguyên văn Badge/Phụ đề; không rò rỉ nhãn ngôn ngữ (`• DOKU` DE vs. `• DOC`/`• POV` EN).
7. **An toàn BKT & Chính sách YouTube:** Format C bắt buộc `10–30` từ voice; tránh từ khóa/cảnh nhạy cảm gây `Potential earning limitations`; luôn nhắc xuất `.de.srt` / `.en.srt` khớp timeline cuối.

### Bước 3 · Xuất Creative Packaging (Nháp) đi kèm kịch bản
- **Title A/B (`2–3` phương án mạnh ngang nhau):** `≤ 60 ký tự` (Shorts ưu tiên `≤ 50 ký tự`), bỏ tiền tố `[Tên nước]:` ở WeltKompass, tách hẳn Title giữa Short mồi và bản Long.
- **Ý tưởng góc ảnh Thumbnail A/B (100% ảnh thật, 0% AI):** Chỉ định đúng **2 phương án mạnh ngang nhau** (không thêm bản C yếu), nêu rõ khung ảnh/chữ 1/3–1/4 trên (`#FFFFFF` + `#FFD600`, viền đen dày) và né góc dưới phải `x:960–1280, y:540–720` trên 16:9.
- **Pinned Comment (`1–2` phương án):** Gắn với câu chốt tập, tuân thủ [luật đa dạng hóa Pinned Comment](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot).
- **Lịch đăng gợi ý:** Theo bảng Đông/Hè (DST) tại [channels-strategy.md](channels-strategy.md#2-lịch-đăng-chuẩn-theo-giờ-việt-nam-mùa-đông-và-hè-dst).
- *(Sau khi dựng/render xong video, chuyển sang skill `youtube-metadata` để hoàn thiện Studio Package cuối gồm timecode chương thật, Description + nguồn chính thống, credit ảnh/nhạc, Tags và cài đặt Studio.)*

### Bước 4 · Chuẩn bàn giao vào Repo Pipeline (Đường dẫn không ghi đè & sạch TTS)
- **Wilde Typen Short:** `scripts/wilde-typen/<slug>/script-original.md` (theo khung Mục 5A của [wilde-typen.md](wilde-typen.md#5-khung-bàn-giao-chuẩn)).
- **Wilde Typen Long:** `scripts/wilde-typen/<slug>/script.md` **chỉ chứa cue thoại tiếng Đức thuần `v001..` và kết thúc ngay sau cue cuối** (theo khung Mục 5B của [wilde-typen.md](wilde-typen.md#5-khung-bàn-giao-chuẩn)); `Fact-check` + `Creative Packaging (Nháp)` trả trực tiếp trong câu trả lời hoặc lưu riêng `brief.md`; **Short mồi** lưu riêng theo chuẩn Short tại `scripts/wilde-typen/<slug>-short/script-original.md`.
- **GRENZGANG DOKU (`de-DE`):** `scripts/grenzgang-doku/<slug-de>/script.md` (theo [grenzgang-zero-margin.md](grenzgang-zero-margin.md#5-khung-bàn-giao-chuẩn)).
- **Zero Margin (`en-US`):** `scripts/grenzgang-doku/<slug-en>-en/script.md` *(thư mục riêng hậu tố `-en`, khớp 100% pipeline `make-grenzgang-doku`, tuyệt đối không ghi đè `script.md` bản Đức; nếu nháp tạm trong thư mục bản Đức thì dùng `script-en.md`)*.
- **WeltKompass Long:** `scripts/weltkompass/<slug>/script.md` **chỉ chứa cue thoại tiếng Đức thuần `### v001`..`### v035` và kết thúc ngay sau cue cuối** (theo [weltkompass.md](weltkompass.md#6-khung-bàn-giao-chuẩn)); `Creative Packaging (Nháp)` + Fact-check trả trực tiếp trong câu trả lời hoặc lưu riêng `brief.md`; không cần tách tay `voice-list.md` trừ khi được yêu cầu.
- **Tiefenblick Doku (`de-DE`):** `scripts/tiefenblick-doku/<slug>/script.md` (chỉ chứa cue thoại tiếng Đức thuần `### v001`.. sạch TTS) + `brief.md` (Creative Packaging, Fact-check & bảng đổi chữ số cho `.de.srt`); bắt buộc qua cổng Adversarial Review 2 pha.
- **Subsurface (`en-US`):** `scripts/subsurface/<slug>/script.md` (chỉ chứa cue thoại tiếng Anh Mỹ thuần `### v001`.. sạch TTS) + `brief.md`; bắt buộc qua cổng Adversarial Review 2 pha.

### Bước 5 · Self-Check & Cổng Adversarial Review 2 pha (Bắt buộc cho `Tiefenblick Doku` & `Subsurface`)
- [ ] Đã quét `scripts/<kênh>/` đảm bảo không trùng chủ đề?
- [ ] Số liệu & lời thoại khớp 100% thực tế và khung hình?
- [ ] Shorts đủ đuôi hình động `+0.50–0.75s` + fade-out `0.40–0.50s` + Hook `#1` gọn `2.5–3.2s` + tách đúng `[TTS: ...]`?
- [ ] Long-form đáp ứng Luật `60–90s` (WeltKompass / Tiefenblick / Subsurface) / Hook `0:00–0:45` + vòng lật kèo (Wilde Typen Long), Open Loop, viết số bằng chữ trong cue + ghi chú đổi số ở `.de.srt` / `.en.srt`?
- [ ] Không lặp chữ 3 lớp, đúng Duden/US English, đường dẫn file không ghi đè bản DE/EN, và Pinned Comment không lặp `"Mal ehrlich:"`?
- [ ] **Riêng 2 kênh mới (`Tiefenblick Doku` & `Subsurface`) — Bắt buộc tách 2 pha:**
  - **Pha 1:** Tạo bản nháp kịch bản + render bản nháp thumbnail.
  - **Pha 2 (Adversarial Review):** Đọc/soi lại như khán giả khó tính theo đúng **3 hạng mục cứng** tại [lessons-and-qc.md](lessons-and-qc.md#2-luật-kỹ-thuật-dùng-chung-ssot): *(1) mâu thuẫn số liệu/logic giữa các cue*, *(2) chữ/logo/màu giả lọt trong ảnh gốc thumbnail*, và *(3) độ đọc thật trên `_preview.png` cỡ `168×94`*. Chỉ chốt sau khi cả 3 hạng mục đều đạt.
