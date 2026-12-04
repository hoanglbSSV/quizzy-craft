# YouTube metadata — Pentagon Release 07

> Tạo ngày 2026-12-04 theo skill [youtube-metadata](../../../.claude/skills/youtube-metadata/SKILL.md).
> Nội dung đăng: **English (en-US)**. Ghi chú vận hành: tiếng Việt.
> Căn theo `episode.json` và bản compile `out/documentary/pentagon-release-07/pentagon-release-07.js`: **77 cue, 591,348 giây (9:51)**. Hai cue v33/v57 đã bị bỏ; không đưa nội dung của chúng vào mô tả.
> Góc đăng: **phân tích hồ sơ**, vì ngày phát hành ghi trong dự án là 23/10/2026, đã qua hơn một tháng. Tránh “just released”, “breaking” và lời hứa giải thích dứt điểm nguồn gốc vật thể.

## 1. Tiêu đề — 3 bản để A/B

| Bản | Tiêu đề | Ký tự | Công thức / mục đích |
|---|---|---:|---|
| **T1 · mặc định** | **Pentagon UFO Files: The Silent 13–15 ft Black Triangle** | **54** | Từ khoá + số đo cụ thể trong memo AARO; kích thước là ước lượng được thuật lại. |
| T2 | **Black Triangle UFO: What Did the Federal Agents See?** | **52** | Câu hỏi mà phần File 01 trả lời bằng lời khai và tài liệu. |
| T3 | **Pentagon Release 07 Leaves the Black Triangle Unexplained** | **57** | Đảo ngược kỳ vọng: hồ sơ được công bố nhưng vẫn chưa xác định được vật thể. |

Số ký tự được kiểm bằng Node từ chính chuỗi Unicode trong file. Mỗi bản ≤ 60 ký tự, không có emoji hoặc từ cảm xúc mạnh. T1 dùng **13–15 ft theo D176**; D043 ước lượng **9–15 ft**. Không biến ước lượng thành số đo cảm biến.

Không dùng “alien craft confirmed”, “TR-3B proof”, “1,800 mph”, “military base” hoặc “real UFO photo”: video không chứng minh các cách gọi đó. Địa điểm chỉ được mô tả là **a sensitive national security site**.

## 2. Thumbnail — 3 bản HTML → PNG

| Bản | PNG để tải lên | Chữ lớn | Ý chính / ghép tiêu đề |
|---|---|---|---|
| **A · mặc định** | [thumb-a-silence.png](thumbnail/thumb-a-silence.png) | **ZERO SOUND. ZERO TRACE.** | Sống núi chạng vạng, tam giác minh hoạ và dòng D176 có thật. Ghép T1 hoặc T2: tiêu đề nêu vật thể/nhân chứng, thumbnail nêu chi tiết trong lời kể. |
| B | [thumb-b-drone.png](thumbnail/thumb-b-drone.png) | **A DRONE?** | Phóng đoạn D043 ghi “delta wing drone”, giữ dấu hỏi vì đây là so sánh của nhân chứng. Ghép T1/T2/T3. |
| C | [thumb-c-letter.png](thumbnail/thumb-c-letter.png) | **77 YEARS. SAME ANSWER.** | Lá thư 1949 và ghi chú gốc “Insufficient Data”; đối chiếu sự chưa có kết luận năm 2026. Ghép T3; có thể thử với T1. |

- Tất cả PNG: **1280×720**, dưới 2 MB. Mỗi bản có [preview A](thumbnail/thumb-a-silence_preview.png), [preview B](thumbnail/thumb-b-drone_preview.png), [preview C](thumbnail/thumb-c-letter_preview.png) gồm **320×180 + 168×94** để soát chữ.
- Bản A: tam giác là silhouette vẽ bằng SVG trên nền AI có sẵn của tập, có nhãn **ILLUSTRATION · NOT TO SCALE**. Không có đèn ở ba góc, vệt động cơ hoặc hiệu ứng giả ảnh chụp cảm biến. “Zero sound / zero trace” tóm tắt **lời kể và cuộc khảo sát được thuật trong hồ sơ**, không phải kết quả đo âm lượng bằng 0.
- Bản B chỉ dùng crop tài liệu; không biến “most resembling” thành kết luận drone đã được xác nhận.
- Bản C so sánh **hai vụ riêng biệt**, không nói một vật thể đã tồn tại 77 năm. Hai chữ mực đỏ là ảnh crop từ thư, không phải con dấu tự tạo.
- Tài liệu lấy từ PNG đã có trong dự án, crop tránh logo/con dấu cơ quan. Bút dạ dùng `mix-blend-mode: multiply`, vòng đỏ là chú thích biên tập.
- Font cục bộ: Barlow Condensed 700 + JetBrains Mono 700. Nền `#0A0D12`, đỏ `#E01818`, cam chạng vạng `#FFB35C`.

Sửa [thumb.css](thumbnail/thumb.css) hoặc từng HTML rồi chụp lại:

```powershell
node tools/thumbnail.mjs scripts/impossible-hour/pentagon-release-07/thumbnail/thumb-a-silence.html scripts/impossible-hour/pentagon-release-07/thumbnail/thumb-b-drone.html scripts/impossible-hour/pentagon-release-07/thumbnail/thumb-c-letter.html
```

Các crop giữ nguyên nội dung ảnh nguồn; lệnh tái tạo chạy từ gốc repo:

```powershell
ffmpeg -y -v error -i images/documentary/pentagon-release-07/d03-d176-acoustic-silence-page.png -vf crop=1400:138:180:950 -frames:v 1 scripts/impossible-hour/pentagon-release-07/thumbnail/d176-silence-crop.png
ffmpeg -y -v error -i images/documentary/pentagon-release-07/d04-d043-fbi-fd302-p1.png -vf crop=1430:310:135:1260 -frames:v 1 scripts/impossible-hour/pentagon-release-07/thumbnail/d043-drone-crop.png
ffmpeg -y -v error -i images/documentary/pentagon-release-07/d06-d181-arnold-letter-1949.png -vf crop=665:124:1030:2160 -frames:v 1 scripts/impossible-hour/pentagon-release-07/thumbnail/d181-answer-crop.png
```

## 3. Mô tả — điền credit rồi dán nguyên khối

```text
Pentagon UFO files describe a black triangle and "absolute acoustic silence."
We examine Release 07: the witness accounts, the theories, and the gaps.

Release 07, dated October 23, 2026, includes an AARO memo and an FBI witness statement about a matte black triangular object near a sensitive national security site in the western United States. The AARO memo estimates a 13–15 ft wingspan; the FBI statement gives 9–15 ft. These are witness estimates, not instrument measurements.

We follow the reported climb, hover and disappearance into a canyon, compare possible explanations, and read a handwritten 1949 letter to Kenneth Arnold. For each file: what the documents say, why it matters, and where the evidence stops.

CHAPTERS
0:00 "Absolute acoustic silence"
1:07 File 01 — The silent black triangle
2:40 Why hovering and heat matter
3:18 Where the triangle evidence stops
4:16 File 02 — Drone, secret aircraft, or something else?
6:28 File 03 — Historical UFO reports
7:03 The 1949 letter to Kenneth Arnold
8:13 "Insufficient data" — 1949 to 2026
8:50 What Pentagon Release 07 actually tells us
9:31 Your verdict on the silent triangle

For anyone following UFO and UAP disclosures who wants to examine the records and their limits.

What do you think the silent triangle was? Comment 1, 2 or 3:
1 — A secret American aircraft
2 — A rival nation's surveillance drone
3 — Something still unexplained
Unexplained means unidentified; it does not establish an extraterrestrial origin.

Subscribe to The Impossible Hour for more document-led investigations. Continue with our Release 08 episode on the proposed vault for "exotic material or tissue": [ĐIỀN URL video Pentagon Release 08]

SOURCES
• U.S. Department of War — PURSUE / UFO records, Release 07: https://www.war.gov/ufo/
  DOW-UAP-D176 — AARO memorandum, triangular UAP, 2026
  FBI-UAP-D043 — FD-302 witness statement, triangular object, 2026
  DOW-UAP-D181 — Percy Mackey's letter to Kenneth Arnold, May 1, 1949
  DOW-UAP-D158 — Prince George, British Columbia, 1953
• Earlier UAP releases referenced in the video: https://www.war.gov/ufo/
• Gerald K. Haines — "CIA's Role in the Study of UFOs, 1947–1990," Studies in Intelligence (1997):
  https://www.cia.gov/resources/csi/studies-in-intelligence/studies-in-intelligence-1997/cias-role-in-the-study-of-ufos-1947-1990

CREDITS
• Document scans: U.S. Department of War / war.gov/ufo; FBI (FBI-UAP-D043).
• Historical photographs: [ĐIỀN tác giả, URL nguồn và giấy phép cho B-29, U-2, Avalon/Catalina, tít báo flying saucer 1947]
• Western U.S. map: [ĐIỀN tác giả, URL nguồn và giấy phép bản đồ]
• Music: Pixabay — [ĐIỀN tên bài, tác giả, URL trang bài và thông tin giấy phép đã lưu]
• Sound effects: Pixabay — [ĐIỀN tên, tác giả, URL và thông tin giấy phép cho desert-wind, helicopter-flyby, paper-letter]

Some scenes are AI-generated illustrations or reconstructions, labeled on screen. The triangle silhouette and diagrams are schematic, not photographs or sensor recordings of the object. This independent documentary examines witness reports and released records; it does not claim proof of extraterrestrial craft or affiliation with any government agency.

#UFO #UAP #PentagonUFOFiles
```

Hai dòng hook dài khoảng 150 ký tự. Phần credit chỉ liệt kê ảnh có dùng trong bản compile; ảnh F-86D và hồ sơ Guam D156 không được đưa vào mô tả vì cue v57 đã bỏ. Mốc chương lấy từ cue hiện tại, làm tròn xuống giây; mốc đầu đặt 0:00. Nếu đổi VO, compile lại hoặc thêm intro thì tính lại toàn bộ mốc.

## 4. Tags — 18 tags

```text
pentagon ufo files, pentagon release 07, ufo files release 7, black triangle ufo, silent black triangle, absolute acoustic silence, triangular uap, aaro memo, DOW-UAP-D176, FBI-UAP-D043, DOW-UAP-D181, delta wing drone, kenneth arnold, catalina island ufo, ufo documents 2026, uap disclosure, the impossible hour, insufficient data
```

Chuỗi hiện tại 330 ký tự, gồm dấu phẩy và khoảng trắng. Không thêm từ khoá “alien proof” hoặc tin nóng ngoài nội dung tập.

## 5. Bình luận ghim

```text
What was the silent triangle? 1 — a secret American aircraft, 2 — a rival nation's surveillance drone, or 3 — something still unexplained. Leave a number and the detail that most influenced your choice. "Unexplained" doesn't mean "extraterrestrial."

Next file: our Release 08 investigation into the proposed vault for "exotic material or tissue": [ĐIỀN URL video Pentagon Release 08]
```

## 6. Kế hoạch A/B

1. **Đăng mặc định: T1 + thumbnail A.** Đây là lựa chọn biên tập ban đầu, chưa có dữ liệu hiệu suất của kênh để khẳng định bản thắng.
2. Trong Studio máy tính → Details → **A/B Testing / Test & compare** (tuỳ giao diện), chọn **Thumbnail only**: thử A / B / C, giữ nguyên T1.
3. Để bài thử hoàn tất rồi giữ thumbnail thắng và thử T1 / T2 / T3 bằng **Title only**, nếu tài khoản có tuỳ chọn đó. YouTube đánh giá theo **watch time / watch time share**, không chỉ CTR; thử nghiệm có thể cần vài ngày đến hai tuần. Không sửa tiêu đề/thumbnail giữa lúc đang test vì có thể dừng bài thử. [Hướng dẫn YouTube](https://support.google.com/youtube/answer/13861714?hl=en).
4. Nếu chỉ có thử thumbnail thì dùng tính năng đó trước; nếu không có A/B Testing, đổi tay **mỗi lần một yếu tố**, giữ mỗi bản ít nhất **3–4 ngày**. So CTR, average view duration và nguồn impressions tương đương. Đổi tay không phải thử ngẫu nhiên: tệp khán giả và lưu lượng thay đổi theo tuổi video, nên kết quả chỉ có tính tham khảo.
5. Kiểm **2 giờ**: thumbnail/tiêu đề/mốc chương hiển thị đúng. Kiểm **24 giờ**: impressions, CTR và giữ chân 0:30. Kiểm **72 giờ**: thời lượng xem trung bình, watch time và diễn biến bài thử. Không chốt bản thắng từ lượng hiển thị quá ít hoặc tự kết thúc test chỉ vì đã đến 72 giờ.

## 7. Cài đặt khi đăng

| Mục | Đề xuất |
|---|---|
| Ngôn ngữ video / metadata | **English (United States)** |
| Danh mục | **Education** — góc đọc và phân tích tài liệu |
| Made for kids | **Không** — phim tài liệu điều tra cho khán giả phổ thông |
| AI use / Altered or synthetic content | **Có** — video có cảnh AI chân thực tái dựng sống núi, nhân chứng, hẻm núi và cảnh lịch sử; giữ nhãn Illustration/Reconstruction trên hình. [YouTube: khai báo nội dung AI](https://support.google.com/youtube/answer/14328491?hl=en). |
| Chương | Dùng các mốc thủ công trong mô tả: ≥ 3 mốc, bắt đầu 0:00, mỗi chương ≥ 10 giây. Chương thủ công thay thế chương tự động. [YouTube: Video Chapters](https://support.google.com/youtube/answer/9884579?hl=en). |
| Phụ đề | Thêm phụ đề tiếng Anh đã rà tên riêng và mã tài liệu: AARO, Kenneth Arnold, Percy Mackey, D176/D043. |
| Playlist | Chọn playlist Pentagon UFO Files / The Impossible Hour đang có; nếu chưa có, đặt tên **Pentagon UFO Files Explained**. |
| Bình luận | Bật bình luận; ghim khối ở mục 5 sau khi thay URL. |
| Màn hình kết thúc | Chọn video Release 08 + nút đăng ký trong 20 giây cuối (**9:31–9:51**). Xem trước để tránh che ba lựa chọn ở CTA; thu ngắn còn 5–10 giây và chọn vùng trống nếu cần. Chỉ chọn video khi đã có URL công khai. |
| Visibility / lịch đăng | Chủ kênh chọn theo lịch hiện tại; gói này chưa đăng hoặc thay đổi gì trên YouTube. |

## 8. Community post — nếu kênh có tính năng

Dùng thumbnail B, đăng khoảng một ngày sau video; thay URL trước khi dùng:

```text
"Most resembling a delta wing drone." That's how one federal agent described the black triangle.

But the AARO memo also reports hovering and "absolute acoustic silence." Which detail matters most to you?

1 — The shape
2 — The silence
3 — The limits of the evidence

We open the actual records in our Release 07 investigation: [ĐIỀN URL video Pentagon Release 07]
```

## 9. Credit còn thiếu và dữ kiện ⚠

**Các ô cần điền trước khi dùng từng phần:**

- `[ĐIỀN URL video Pentagon Release 08]` — mô tả, bình luận ghim; nếu tập 08 chưa công khai, bỏ câu dẫn liên kết và thêm lại sau.
- `[ĐIỀN tác giả, URL nguồn và giấy phép cho B-29, U-2, Avalon/Catalina, tít báo flying saucer 1947]`.
- `[ĐIỀN tác giả, URL nguồn và giấy phép bản đồ]`.
- `[ĐIỀN tên bài, tác giả, URL trang bài và thông tin giấy phép đã lưu]` — nhạc Pixabay.
- `[ĐIỀN tên, tác giả, URL và thông tin giấy phép cho desert-wind, helicopter-flyby, paper-letter]` — SFX Pixabay.
- `[ĐIỀN URL video Pentagon Release 07]` — chỉ cần khi dùng Community post.

**Phạm vi đối chiếu dữ kiện:**

- Đã đọc các ảnh scan có sẵn: **D176** có “Absolute acoustic silence”, **D043** có “delta wing drone”, **D181** có ngày 1/5/1949 và “Insufficient Data”. Các thumbnail dùng đúng các chi tiết này. Số đo T1 theo đối chiếu D176 được ghi trong README và lời đọc hiện tại.
- **⚠ Chưa xác minh lại bản phát hành trực tiếp trên war.gov**: công cụ web không truy cập được trang gốc trong phiên này. Ngày 23/10/2026, phân nhóm Release 07 và mã tài liệu theo dữ liệu/scan của dự án; không ghi rằng vừa được đối chiếu online. Các nguồn YouTube Help và trang CIA đã truy cập được.
- **⚠ v54–v55 / D158:** README còn ghi chưa tìm thấy chi tiết “hai lính gác B-29 / khoảng 150 ft” trong trang 1 đang có. Không dùng chi tiết này làm tiêu đề, thumbnail hay hook mô tả; nội dung video vẫn cần kiểm trang tiếp theo.
- **⚠ v47 / “warrants further investigation”:** README ghi d09 hiện có không phải trang chứa câu này; trích dẫn đang theo báo chí. Gói này không đặt câu đó lên thumbnail hoặc dùng như trích nguyên văn trong mô tả. Nếu muốn dùng, bổ sung đúng trang nguồn hoặc link bài báo cụ thể.
- **⚠ v30 / hơn 30 giây so với khoảng 3 giây:** còn trong lời đọc. Crop D043 trang 1 đang có chưa hiện câu về tổng thời lượng. Không dùng cặp số đó làm tiêu đề/thumbnail của gói này; kiểm toàn bộ D043 trước khi quảng bá riêng góc chênh lệch thời gian.
- **Đã loại nội dung sai khỏi metadata:** không nhắc lại câu v33 cũ “không biết khoảng cách”; không nhắc v57 cũ rằng Guam đã được kết luận chắc chắn là bóng thám không. Không dùng lời hứa “Release 08 sắp tới” vì tập 08 đã có dự án riêng.

## 10. Kiểm tra đầu ra

- Đã chụp HTML bằng `tools/thumbnail.mjs`, mở cả PNG đầy đủ và preview để kiểm; sửa vị trí credit và vùng highlight sau lượt xem đầu.
- Tiêu đề được đếm từ file; tags được đếm số lượng và ký tự; mốc chương được so với dữ liệu compile, kể cả độ dài chương cuối.
- Tất cả font/ảnh trong HTML dùng tài nguyên cục bộ; không tải font từ mạng.
- Chỉ thêm gói metadata/thumbnail cho tập 07; không render toàn bộ video và không đổi lời đọc, timeline hoặc code dùng chung.
