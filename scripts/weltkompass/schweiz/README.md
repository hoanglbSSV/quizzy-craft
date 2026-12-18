# WeltKompass 05 · Die Schweiz

Tập Long tiếng Đức, khung ngang 16:9, dựng theo chuẩn **WeltKompass v2**. Lời bình giữ nguyên 35 cue (`v001`–`v035`, 1.925 từ Hochdeutsch `de-DE`, xưng `du`), thu bằng giọng mặc định **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`, `scripts/weltkompass/voice.json`). Timeline thực tế theo bản thu dài **13:31** (`811,16s`).

## Thống kê dựng & Ngân sách hình v2

- **Tổng số micro-shot:** 152 shot (trung bình **5,34 giây/shot**, 0 shot > 8 giây, 0 lỗi `--final`).
- **Tỉ lệ ngân sách thật:** B-roll **64,2%** `[55–65]` · Đồ hoạ + 3D **20,9%** `[20–25]` · Khung ảnh Commons **14,9%** `[15–20]` (đạt chuẩn v2).
- **Chống lỗi slide thuyết trình & phong cách AI:**
  - `kinetic-atlas`: **0/8** (không dùng bất kỳ slide gạch đầu dòng nền phẳng nào).
  - Toàn bộ 8 đồ hoạ riêng (`wk-schweiz-gfx.mjs`) là bản đồ vector địa lý (châu Âu khóa biển, đảo EU), mặt cắt kiến trúc pháo đài Alpen-Réduit, đường cong ổn định CHF, hóa đơn giấy Zürich đặt trên clip Pizza thật, thanh so sánh giá CH/DE trên clip siêu thị, khế ước xã hội trên clip đường phố Zürich và thước đo trưng cầu dân ý 2012 trên nền Bern hoàng hôn.
  - 7 chặng bay địa hình 3D nối tiếp (`wk-terrain-schweiz.mjs`) dựng từ dữ liệu độ cao thật **NOAA ETOPO 2022**.
  - 64 clip B-roll 1080p H.264 thật từ Pixabay (đã kiểm mắt từng tờ ảnh thu nhỏ, 0% clip AI, 0% watermark) + 25 ảnh thật Wikimedia Commons (≥ 1920px, CC BY / CC BY-SA / CC0 / Public Domain, có credit `Foto: …`).
- **Âm thanh sạch Content ID:**
  - Nhạc nền: *Real Life* – `greenrocketaudio` (`audio/documentary/schweiz/greenrocketaudio-real-life-612733.mp3`, Pixabay Content License, Clean-Playlist, không dùng bài blacklist).
  - SFX: 35 điểm chạm (`soft-whoosh` cho chuyển chương & bản đồ 3D, `tick` cho số liệu/hóa đơn/trưng cầu dân ý, `paper` cho ảnh tư liệu & phiếu bầu 1918).

## Tệp bàn giao

| Tệp | Nội dung |
| --- | --- |
| [script-original.md](script-original.md) | Kịch bản gốc do người dùng cung cấp |
| [script.md](script.md) · [voice-list.md](voice-list.md) | Kịch bản sản xuất & danh sách 35 cue thoại |
| [sources.md](sources.md) | Bảng nguồn dữ kiện (BABS, BFS, HLS, EDA, SBB, Bundeskanzlei, NOAA) |
| [episode.json](episode.json) · [shot-plan.txt](shot-plan.txt) | Manifest v2 & bảng phân cảnh 152 micro-shot |
| [broll-shotlist.md](broll-shotlist.md) · [broll-report.md](broll-report.md) | Danh mục & báo cáo chuẩn hoá 64/64 clip 1080p H.264 |
| [assets.md](assets.md) · [commons-index.json](../../../source/documentary/schweiz/commons-index.json) | Danh mục 89 tư liệu & sổ credit ảnh Wikimedia Commons |
| [youtube-metadata.md](youtube-metadata.md) | 3 tiêu đề A/B, mô tả có mốc chương, tags, bình luận ghim, kế hoạch A/B |
| [Thumbnail A](thumbnail/thumb-a-alpen-chalet.png) · [B](thumbnail/thumb-b-viadukt.png) · [C](thumbnail/thumb-c-festung.png) | 3 phương án thumbnail 1280×720 dùng ảnh thật Commons |

## Lệnh xuất MP4 1080p30 hoàn chỉnh

Dữ liệu final và track thoại ghép liền `voice-master.wav` đã sẵn sàng trong `out/documentary/schweiz/final/`. Chạy từ gốc repo:

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/schweiz/final/schweiz.js --formats=landscape --fps=30 --out=out/documentary/schweiz/final --crf=18
```

Mốc chương nằm tại `out/documentary/schweiz/timestamps.txt`. Nếu quá trình xuất bị ngắt giữa chừng, chỉ cần chạy lại đúng lệnh trên để tiếp tục từ đoạn dở.
