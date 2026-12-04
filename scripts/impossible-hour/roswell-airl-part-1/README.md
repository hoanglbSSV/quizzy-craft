# Roswell / Airl — phần 1 trong 3 phần

> **2026-12-03 – bản đồ hoạ v2, cần render lại.** Dựng lại hình theo đúng lời đọc: 102 shot (trước 84), chữ nhấn bám từng từ (stamp/number/quote), chú thích trỏ trên ảnh, nháy/rung/SFX ở từ chốt; viết lại `silent-contact` (sóng ý nghĩ trên ảnh a16/a01, 4 chế độ), `source-chain` (thẻ hồ sơ giấy, dây đỏ, con dấu, timeline, mờ dần), `airl-profile` (so chiều cao, gạch mũi/miệng/tai theo từ, mắt chớp vs không chớp, đếm ngón, vessel); thêm `dossier` và `versus` (chép từ Fosa). VO, nhạc, `bed.wav` giữ nguyên. Bản shot cũ: `episode.v1-backup.json`. MP4 bên dưới là bản v1 – chạy lại lệnh render (mục *Dựng lại*, bỏ qua bước prepare/build-bed) để có bản mới.

**Bản v1 đã xuất MP4.** Thời lượng thực tế khoảng **11:14**, khung ngang 1920×1080, 30 fps. Kịch bản, VO, chữ trên video và metadata YouTube dùng tiếng Anh; hướng dẫn sản xuất dùng tiếng Việt.

## Bản dựng và nội dung đăng

- [MP4 hoàn chỉnh](../../../out/documentary/roswell-airl-part-1/roswell-airl-part-1_landscape.mp4) — khoảng 265 MB, H.264 và AAC stereo.
- [Ảnh tổng quan lấy từ MP4](../../../out/documentary/roswell-airl-part-1/export-overview.jpg).
- [Kết quả kiểm tra MP4](../../../out/documentary/roswell-airl-part-1/export-validation.json) — codec, thời lượng, 20.212 khung hình, giải mã toàn bộ và mức âm đều đạt.
- [Bản phối âm WAV](../../../out/documentary/roswell-airl-part-1/roswell-airl-part-1_mix.wav).
- [Báo cáo dựng và xử lý tư liệu](assembly-report.md).
- [Tiêu đề, description có mốc chương và tags](youtube-metadata.md).

## Tài nguyên đã nhận

Đã nhận đủ **80 file VO và 24 file hình/clip**. Bản dựng dùng 23 mã hình/clip và 24 cảnh đồ họa trong tổng số 84 cảnh. Không đổi lời đọc hoặc ghi đè media gốc.

```text
audio/documentary/roswell-airl-part-1/
  v01.mp3 ... v80.mp3
  music/                   nhạc người dùng cung cấp
  sfx/                     hiệu ứng người dùng cung cấp
  prepared/bed.wav          nhạc/SFX đã phối, có ducking khi ghép VO
images/documentary/roswell-airl-part-1/
  a01-...png ... a20-...png  một số ảnh nguồn dùng .jpg
  c01-...mp4 ... c04-...mp4  clip gốc giữ nguyên
  prepared/                bìa sách có lề và clip chuyển động từ ảnh
out/documentary/roswell-airl-part-1/
  roswell-airl-part-1.js
  roswell-airl-part-1_landscape.mp4
```

Đường dẫn tính từ gốc repo. Tên file thực tế được lưu trong [episode.json](episode.json), gồm cả `a13-distant-encounter-sit.png`.

## File làm việc

| File | Nội dung |
|---|---|
| [script.md](script.md) | Kịch bản tiếng Anh đã duyệt |
| [narration-en.txt](narration-en.txt) | 80 đoạn lời đọc tiếng Anh |
| [voice-list.md](voice-list.md) | Danh sách VO và chỉ dẫn đọc |
| [assets.md](assets.md) | Danh sách hình/clip bằng tiếng Việt |
| [assets-prompts-en.md](assets-prompts-en.md) | Prompt tiếng Anh để sao chép |
| [regeneration-report.md](regeneration-report.md) | Lịch sử yêu cầu sửa tạo hình |
| [audio-guide.md](audio-guide.md) | Hướng dẫn tìm giọng, nhạc, SFX |
| [media-credits.md](media-credits.md) | Thông tin nguồn tư liệu được cung cấp |
| [sources.md](sources.md) | Nguồn cho nội dung và ghi chú đối chiếu |
| [words.json](words.json) | Mốc từ được căn từ 80 file VO thực tế |
| [prepare-media.py](prepare-media.py) | Tạo bố cục bìa sách và clip chuyển động từ ảnh |
| [build-bed.mjs](build-bed.mjs) | Phối nhạc nền và 11 điểm hiệu ứng theo timeline |
| [verify-export.py](verify-export.py) | Kiểm tra MP4 sau xuất và tạo ảnh tổng quan từ file thực tế |

## Dựng lại

Chạy từ gốc repo. Không cần tạo lại media trung gian nếu đã có `prepared/`.

```powershell
python scripts/impossible-hour/roswell-airl-part-1/prepare-media.py
node documentary/tools/doc.mjs compile scripts/impossible-hour/roswell-airl-part-1/episode.json
node scripts/impossible-hour/roswell-airl-part-1/build-bed.mjs
node documentary/tools/doc.mjs compile scripts/impossible-hour/roswell-airl-part-1/episode.json --final
node tools/render.mjs --page=documentary/index.html --data=out/documentary/roswell-airl-part-1/roswell-airl-part-1.js --formats=landscape --fps=30 --out=out/documentary/roswell-airl-part-1 --fast --crf=18
python scripts/impossible-hour/roswell-airl-part-1/verify-export.py
```

Nếu đổi VO, chạy lại `doc.mjs align` trước compile. Nếu render bị ngắt, chạy lại đúng lệnh render để tiếp tục các đoạn đã hoàn tất. Bản dựng có cảnh AI chân thực; khai báo altered/synthetic content khi đăng YouTube.
