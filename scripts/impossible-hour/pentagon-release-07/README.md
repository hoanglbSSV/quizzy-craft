# Pentagon Release 07 – hướng dẫn chuẩn bị (bước 3)

Kịch bản: ĐÃ DUYỆT (2026-12-04), tiếng Anh en-US, 79 cue, ~1.400 từ, ước ~9:40. Lời chuẩn nằm ở `episode.json` → `voice[]` (giống hệt [script.md](script.md)).

## Bạn cần làm
| Việc | Danh sách chi tiết | Đặt file vào |
|---|---|---|
| 79 file thoại (cùng giọng tập 08: nam trầm, chậm) | [voice-list.md](voice-list.md) – có bản liền để dán vào TTS | `audio/documentary/pentagon-release-07/v01.mp3 … v79.mp3` |
| 8 tài liệu chính thức (trang PDF chụp thành PNG) – thư 1949 (d06) **đã có** | [assets.md](assets.md) mục "Tư liệu chính thức" | `images/documentary/pentagon-release-07/` |
| 4 ảnh tư liệu thật cần tìm (B-29, F-86D, Avalon 1940s, bản đồ miền Tây Mỹ) – U-2, núi Rainier, tít báo 1947 **dùng lại tập 08** | [assets.md](assets.md) mục "Ảnh tư liệu thật" | `images/documentary/pentagon-release-07/` |
| 6 ảnh AI + 5 clip AI (5 giây, image→video từ chính ảnh AI) | [assets.md](assets.md) mục "Ảnh tạo bằng AI", "Clip tạo bằng AI" | `images/documentary/pentagon-release-07/` |
| 1 nhạc nền (hoặc dùng lại nhạc tập 08) | [assets.md](assets.md) mục "Nhạc nền & âm thanh" | `audio/documentary/pentagon-release-07/music/music-bed.mp3` |

Đặt **đúng tên file** như trong danh sách (đuôi jpg/png/mp3/wav khác được – báo AI để sửa).
Đồ hoạ động (≈ 50 shot: sống núi + đường bay 3 pha, 9 khung hình, ảnh nhiệt, thanh độ ồn, so sánh kích thước, bảng giả thuyết, ô bảo mật, 1949 ↔ 2026…) do code vẽ – không cần chuẩn bị. Xem trước: `out/documentary/pentagon-release-07/preview-graphics-1…4.png`.

## Khi gửi lại, báo AI giúp
- Kết quả kiểm các mục ⚠ trong [script.md](script.md), quan trọng nhất:
  - **v29**: 9 hình trong FBI-UAP-D043 có đúng là *một ảnh sống núi + hình tam giác đặt vào* không (nếu là ảnh thật → sửa lời trước khi thu).
  - **v12/v13**: "at dusk", cảm biến chính trên giá ba chân hướng chỗ khác (D176).
  - **v36**: cụm "delta wing drone" / "unmanned aerial system" trong D043.
  - **v54–v57**: chi tiết D158 (Prince George 1953) và D156 (Guam 1956).
  - **v40**: câu chữ nghiên cứu CIA (Haines 1997) về U-2/A-12 – "more than half".
- Số trang + vị trí dòng "absolute acoustic silence" (d03) và "warrants further investigation" (d09) để AI căn khung tô.
- Nguồn + giấy phép của từng ảnh tìm được và của nhạc (để ghi credit).

## Mốc nối với tập 08
- Thư 1949 (D181) chính là file `d09` tập 08 đã tải nhầm → nay là tư liệu chính của File 03.
- v61 nêu tên Kenneth Arnold (vụ núi Rainier 1947 mà tập 08 đã kể) → nối hai tập; có thể ghim liên kết tập 08 ở cuối video/mô tả.

## Lưu ý bản quyền / minh bạch
- PDF từ war.gov/ufo là tài liệu chính phủ Mỹ (thường là public domain) – ghi "Source: U.S. Department of War / war.gov/ufo".
- Ảnh/clip AI (tam giác, đặc vụ in bóng, hẻm núi, hàng rào, Avalon 1949, sân bay 1953) luôn có nhãn "Illustration"/"Reconstruction" trên hình; khi đăng nhớ bật khai báo **altered/synthetic content** trong YouTube Studio.
- Không tạo trang tài liệu giả: trích dẫn trên thẻ giấy (excerpt) là chữ đặt lại, có ghi "Excerpt · mã tài liệu"; thumbnail dùng trang D176 thật.

## Trạng thái dựng (2026-12-04) – SẴN SÀNG RENDER
- Thoại: 77 cue đã căn mốc từng từ (`words.json`). v42 và v48 căn lại bằng `--noprompt --vad` vì whisper bỏ sót câu đầu. Tổng 103 shot, dài **9:51**, mix ≈ −15,4 LUFS. `compile --final` sạch lỗi.
- Tư liệu:
  - 7 PDF một trang đã đổi sang PNG 200 dpi; file gốc giữ ở `images/documentary/pentagon-release-07/source-pdf/`.
  - 5 clip AI đã xoá dấu ✦ (watermark), bản sạch nằm ở `prepared/`.
  - a02, a06 (ảnh nhỏ) đã đóng khung 16:9; a08 (bản đồ) đã đảo sang nền tối, cũng ở `prepared/`.
  - Thoại, nhạc và SFX đã chuyển từ thư mục ảnh sang `audio/documentary/pentagon-release-07/`.
- Nền nhạc `audio/documentary/pentagon-release-07/prepared/bed.wav` dựng bằng [build-bed.mjs](build-bed.mjs):
  - Nhạc Pixabay lặp lại, hạ gần như tắt ở v01, cuối v06, v20 và v68.
  - Gió sa mạc chạy dưới File 01; trực thăng ở từ "Helicopters"; tiếng giấy ở các cảnh lá thư.
- Đã đối chiếu với PDF gốc:
  - D176 ✔: 13–15 ft; ~10 s bay lên; 200–300 ft; ~20 s lơ lửng; 2–3 s vào hẻm núi; "absolute acoustic silence"; late-dusk; cảm biến chính trên giá ba chân hướng đông; ống nhòm và monocular nhiệt; nhiệt đều, không có điểm nóng; sáng hôm sau khảo sát không thấy gì.
  - D043 ✔: "delta wing drone"; 9–15 ft; nóng hơn môi trường.
  - Trang hình FBI ✔: ảnh sống núi thật, có vệt tam giác đặt vào.
  - Thư 1949 ✔.
- **ĐÃ BỎ 2 cue vì lời đã thu sai so với tài liệu gốc.** Video vẫn liền mạch khi bỏ hai cue này.
  - v33 nói hồ sơ không cho biết khoảng cách. Sai: D176 ghi vật thể cách **1,4–3,2 dặm**, và nhân chứng nói ở 1,4 dặm thì drone nhỏ vẫn nghe rõ.
  - v57 nói phi công Guam "chased" ánh sáng và "it turned out to be a balloon". Sai: D156 chỉ nói phi công *thấy* đèn nhấp nháy. Bóng thám không chỉ là một khả năng; nếu không phải thì báo cáo ghi "cannot be readily explained".
  - Muốn đưa lại: thu 2 câu dưới đây, đặt thành `audio/documentary/pentagon-release-07/v33.mp3` và `v57.mp3`, rồi báo AI.
    - v33: *And here's a detail that makes it stranger. The memo puts the object between one point four and three point two miles away. The agents said even a small drone at that distance would have been clearly audible.*
    - v57: *Not every old case is a mystery. In nineteen fifty-six, a fighter pilot near Guam reported a blinking light. The Air Force's best guess was a lighted weather balloon, launched earlier that night.*
- Còn ⚠:
  - D158 trang 1 không có chi tiết "hai lính gác B-29 / ~150 ft", có thể nằm ở trang 2. Nên mở PDF đầy đủ để kiểm.
  - d09 không phải trang có câu "warrants further investigation". Câu này lấy theo trích dẫn của báo chí (CBS).
- Ghi credit khi đăng: ảnh B-29, F-86D, Avalon và bản đồ (nguồn + giấy phép); nhạc và SFX Pixabay (tên bài + tác giả).

## Render (bạn tự chạy, ~35–45 phút)
```
node tools/render.mjs --page=documentary/index.html --data=out/documentary/pentagon-release-07/pentagon-release-07.js --formats=landscape --fps=30 --out=out/documentary/pentagon-release-07 --crf=18
```
Bị ngắt thì chạy lại đúng lệnh. Nếu đổi file thoại: chạy `doc.mjs align`, rồi `compile`, rồi `build-bed.mjs`, rồi `compile` lần nữa, sau đó mới render.
