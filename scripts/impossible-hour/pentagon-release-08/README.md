# Pentagon Release 08 – hướng dẫn chuẩn bị (bước 3)

Kịch bản: ĐÃ DUYỆT (2026-12-03), tiếng Anh en-US, 72 cue, ~11 phút. Lời chuẩn nằm ở `episode.json` → `voice[].text`.

## Bạn cần làm
| Việc | Danh sách chi tiết | Đặt file vào |
|---|---|---|
| 72 file thoại (giọng nam trầm, chậm) | [voice-list.md](voice-list.md) – có bản liền để dán vào TTS | `audio/documentary/pentagon-release-08/v01.mp3 … v72.mp3` |
| 12 tư liệu chính thức (9 trang PDF chụp thành PNG + 3 video CENTCOM) | [assets.md](assets.md) mục "Tư liệu chính thức" | `images/documentary/pentagon-release-08/` |
| 13 ảnh tư liệu thật (tìm trên Wikimedia/NASA…) | [assets.md](assets.md) mục "Ảnh tư liệu thật" | `images/documentary/pentagon-release-08/` |
| 8 ảnh AI + 4 clip AI (5 giây, image→video) | [assets.md](assets.md) mục "Ảnh tạo bằng AI", "Clip tạo bằng AI" | `images/documentary/pentagon-release-08/` |
| 1 nhạc nền (tuỳ chọn thêm âm nền) | [assets.md](assets.md) mục "Nhạc nền & âm thanh" | `audio/documentary/pentagon-release-08/music-bed.mp3` |

Đặt **đúng tên file** như trong danh sách (đuôi jpg/png/mp3/wav khác được – báo AI để sửa).
Đồ hoạ động (36 shot: radar, mặt cắt hầm, phép tính tốc độ, hồ sơ…) do code vẽ – không cần chuẩn bị.

## Khi gửi lại, báo AI giúp
- Số trang + vị trí dòng "exotic material or tissue" (d03) và câu phản biện radar (d06, chép nguyên văn).
- Giây bắt đầu đoạn zoom vào 2 vật thể trong video CENTCOM 2026 (c03).
- Kết quả kiểm các mục ⚠ trong [script.md](script.md) (kích thước hầm, "lenticular cloud… over the witnesses' objections", phi công 1947…). Mục nào sai → AI sửa lời trước khi bạn thu thoại, hoặc bạn thu lại cue đó.
- Nguồn + giấy phép của từng ảnh tìm được và của nhạc (để ghi credit).

## Lưu ý bản quyền / minh bạch
- PDF và video từ war.gov/ufo là tài liệu chính phủ Mỹ (thường là public domain) – ghi "Source: U.S. Department of War / war.gov/ufo".
- Ảnh AI luôn có nhãn "Illustration"/"Reconstruction" trên hình; khi đăng nhớ bật khai báo **altered/synthetic content** trong YouTube Studio.
- Không dùng logo/con dấu giả; con dấu DIA chỉ dùng ảnh gốc, không ngụ ý được bảo trợ.

## Trạng thái dựng (2026-12-04)
- Đã dựng xong: 72 VO đã căn từng từ (`words.json`), 86 shot, nền nhạc `audio/documentary/pentagon-release-08/prepared/bed.wav` (dựng bằng `build-bed.mjs` từ nhạc 4:14 lặp + radar ping/glitch/giấy). Tổng 8:30, mix ≈ −15,5 LUFS. `compile --final` sạch lỗi.
- Đã kiểm trên tài liệu gốc: hầm 5.000 sq ft / tường-sàn-trần 3 ft / 15–20 ft đất (D172 trang 3) ✔; câu radar 12 giây nguyên văn (D165) ✔; 1.500 báo cáo · 250 tháng 7 · 20% chưa giải thích (CIA 1952) ✔.
- File KHÔNG dùng (sai nội dung / không hợp): d07 (hình vẽ "UFOB" của Dale Smith – vụ khác, không phải Kelly Johnson), d09 (thư 1949 gửi Kenneth Arnold, không phải hồ sơ 1947), a10 (bản đồ đường mòn có watermark, không có Agoura/Point Mugu), a11 (bản đồ tô riêng Ả Rập Xê Út). Đã thay bằng đồ hoạ. Nếu tìm được đúng trang hình vẽ của Johnson trong D206 → đặt tên `d07-d206-johnson-sketch.jpg` và báo AI để đưa lại vào v54.
- 4 ảnh độ phân giải thấp (a07, a12, a13, a14) đã đóng khung 16:9 ở `images/documentary/pentagon-release-08/prepared/`; có bản lớn hơn thì thay file gốc và báo AI.
- Còn ⚠: "lenticular cloud" (v55) chưa đối chiếu được vì chưa có trang D206 đúng.

## Render (bạn tự chạy, ~30–45 phút)
```
node tools/render.mjs --page=documentary/index.html --data=out/documentary/pentagon-release-08/pentagon-release-08.js --formats=landscape --fps=30 --out=out/documentary/pentagon-release-08 --crf=18
```
Bị ngắt thì chạy lại đúng lệnh. Đổi file thoại → `doc.mjs align` + `compile` + `build-bed.mjs` + `compile` rồi mới render.
