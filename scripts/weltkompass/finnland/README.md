# WeltKompass 06 · Finnland

Tập Long tiếng Đức, khung ngang 16:9, dựng theo chuẩn **WeltKompass v2**. Lời bình giữ trọn 32 cue (`v001`–`v032`, 1.670 từ Hochdeutsch `de-DE`, xưng `du`), thu bằng giọng mặc định của kênh **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `scripts/weltkompass/voice.json`). Timeline thực tế theo bản thu dài **11:33** (`693,61s`).

## Thống kê dựng & Ngân sách hình v2

- **Tổng số micro-shot:** 133 shot (trung bình **5,22 giây/shot**, 0 shot > 8 giây, 0 lỗi & 0 cảnh báo `--final`).
- **Tỉ lệ ngân sách thật:** B-roll **62,6%** `[55–65]` · Đồ hoạ + 3D **20,9%** `[20–25]` · Khung ảnh Commons **16,4%** `[15–20]` (đạt chuẩn vàng v2).
- **Chống lỗi slide thuyết trình & phong cách AI:**
  - `kinetic-atlas`: **0/8** (không dùng bất kỳ slide gạch đầu dòng nền phẳng nào).
  - Toàn bộ 10 đồ hoạ riêng (`wk-finnland-gfx.mjs`, dùng trên 12 shot) là bản đồ địa chính trị Bắc Âu (biên giới Đông 1.340 km & NATO 4/4/2023), hải đồ Vịnh Phần Lan (`Helsinki ↔ Tallinn · 2 Std.`), mặt cắt đường phố sưởi *Fernwärme*, mặt cắt kiến trúc địa chất hai tầng Helsinki + cửa thép khóa `72 Std.`, tỉ lệ Sauna trên nền lửa gỗ thật, thước đo `2,0 m` bến xe buýt trên nền phố thật, thang đo *World Happiness Report*, lưới 12 chiếc ví rơi Helsinki (`11/12`), so sánh phạt tốc độ theo thu nhập (`200 €` vs `> 120.000 €`), và chữ khái niệm editorial (`Kalsarikännit`, `SISU`).
  - 6 chặng bay địa hình 3D nối tiếp (`wk-terrain-finnland.mjs`) dựng từ dữ liệu độ cao thật **NOAA ETOPO 2022**.
  - 89 clip B-roll 1080p H.264 thật từ Pixabay (đã soi từng tờ contact sheet, 0% clip AI, 0% watermark) + 22 ảnh thật Wikimedia Commons (≥ 1920px, CC0 / CC BY / CC BY-SA / Public Domain, hiện credit `Foto: …`).
- **Âm thanh sạch Content ID:**
  - Nhạc nền: *Real Life* – `greenrocketaudio` (`audio/documentary/finnland/greenrocketaudio-real-life-612733.mp3`, Pixabay Content License, Clean-Playlist đã kiểm chứng, loại trừ bài blacklist).
  - SFX: 41 điểm chạm gồm 3 SFX chuẩn v2 (`soft-whoosh`, `tick`, `paper`) và 4 SFX tổng hợp chuyên biệt cho tập (`winter-wind`, `sub-drop`, `steel-lock`, `steam-hiss`).

## Tệp bàn giao

| Tệp | Nội dung |
| --- | --- |
| [script-original.md](script-original.md) | Kịch bản gốc do người dùng cung cấp |
| [script.md](script.md) · [voice-list.md](voice-list.md) | Kịch bản sản xuất & danh sách 32 cue thoại |
| [sources.md](sources.md) | Bảng nguồn dữ kiện (Stadt Helsinki, Helen, Sisäministeriö, Kela, Poliisi, WHR, NATO, NOAA) |
| [episode.json](episode.json) · [shot-plan.txt](shot-plan.txt) | Manifest v2 & bảng phân cảnh 133 micro-shot |
| [broll-shotlist.md](broll-shotlist.md) · [broll-report.md](broll-report.md) | Danh mục & báo cáo chuẩn hoá 89/89 clip 1080p H.264 |
| [assets.md](assets.md) · [commons-index.json](../../../source/documentary/finnland/commons-index.json) | Danh mục 111 tư liệu & sổ credit 22 ảnh Wikimedia Commons |
| [finnland.de.srt](../../../out/documentary/finnland/finnland.de.srt) | Phụ đề `.srt` tiếng Đức khớp timeline cuối (189 dòng, `00:11:31,506`) |
| [youtube-metadata.md](youtube-metadata.md) | 3 tiêu đề A/B, mô tả có 6 mốc chương thật, tags, bình luận ghim, kế hoạch A/B |
| [Thumbnail A](thumbnail/thumb-a-dunkel-platz1.png) · [B](thumbnail/thumb-b-stadt-unter-eis.png) | 2 phương án thumbnail A/B 1280×720 (+ preview 168×94 có badge `11:33`) dùng 100% ảnh thật Commons |

## Lệnh xuất MP4 1080p30 hoàn chỉnh

Dữ liệu final và track thoại ghép liền `voice-master.wav` đã sẵn sàng trong `out/documentary/finnland/final/`. Chạy từ gốc repo:

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/finnland/final/finnland.js --formats=landscape --fps=30 --out=out/documentary/finnland/final --crf=18
```

Mốc chương nằm tại `out/documentary/finnland/timestamps.txt`. Phụ đề tiếng Đức sẵn sàng tải lên YouTube Studio nằm tại `out/documentary/finnland/finnland.de.srt`. Nếu quá trình xuất bị ngắt giữa chừng, chỉ cần chạy lại đúng lệnh trên để tiếp tục từ đoạn dở.
