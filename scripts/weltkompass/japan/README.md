# WeltKompass 03 · Japan

**Japan: Warum dieses Land gleichzeitig in der Zukunft und in der Vergangenheit lebt** – profile `weltkompass/v2`.

Bản dựng final dài **22:01.280**, gồm 96 cue thoại và 212 shot. Đã chuẩn bị 34 clip B-roll 1920×1080 và 34 ảnh/tư liệu Commons. Phụ đề tiếng Đức xuất riêng.

| Tài liệu | Nội dung |
| --- | --- |
| [script-original.md](script-original.md) | Dàn ý gốc (34 cue), nguyên văn |
| [script.md](script.md) | Lời Đức đã biên tập + chỉ dẫn hình từng nửa cue (`B/C/S/P/D/T/A/G`, ứng viên clip `a\|b\|c`) – **sửa ở đây** |
| [sources.md](sources.md) | Nguồn dữ kiện và niên độ của số liệu xuất hiện trong lời đọc |
| [broll-plan.json](broll-plan.json) | 34 clip Pixabay 1920×1080 (mã → id, mô tả, `minRate` cho clip có người) |
| [broll-pool.json](broll-pool.json), [broll-report.md](broll-report.md) | Kho ứng viên Pixabay và báo cáo kiểm file đã chuẩn hoá |
| [commons.json](commons.json), [commons-index.json](../../../source/documentary/japan/commons-index.json) | Tên file Commons, tác giả, giấy phép và link gốc của từng ảnh |
| [graphics/wk-terrain-japan.mjs](graphics/wk-terrain-japan.mjs) | Địa hình 3D (ETOPO 2022) + 11 trận động đất lớn (USGS) cho chế độ `seismic` |
| [tools/build-manifest.py](tools/build-manifest.py) | Sinh `episode.json` + `commons.json` từ script.md (đừng sửa tay episode.json) |
| [voice-list.md](voice-list.md), [voice-timing.json](voice-timing.json), [words.json](words.json) | Bản thu theo chương, thời lượng và mốc từng từ |
| [broll-shotlist.md](broll-shotlist.md), [assets.md](assets.md) | Sinh bởi `doc.mjs lists` |
| [shorts.md](shorts.md) | Năm Short dọc, hook, thumbnail, metadata và lệnh render |

## Timeline đã dựng

- B-roll 59,3%, đồ hoạ/3D 24,5%, ảnh Commons 16,2%. Trung bình 6,23 giây mỗi shot. `check --final` còn cảnh báo 26 shot dài hơn 8 giây.
- B-roll: 34 file Pixabay, mỗi file chia tối đa **7 đoạn** (tập này ghi đè `budget.clipSegments.maxSegments` của profile qua khoá `budget` trong manifest), clip chậm tới 0,72× (clip có người ≥ 0,8–0,9×).
- Shot B-roll từ 7 giây có đủ clip ứng viên được tách theo mốc từ của VO. Nửa sau dùng đoạn clip khác.
- Gán clip: bộ giải min-conflicts chọn trong danh sách ứng viên của từng shot (seed cố định → lặp lại được). Báo "Không chia được clip" → nới danh sách ứng viên của các shot được nêu.
- 3D: 14 shot `wk-terrain-japan` bay nối tiếp (toàn cảnh → Hokkaidō → Honshū → Kantō → Japangraben (seismic) → Tōhoku → Ost-Tokio → Kasukabe → Kagoshima → Tōkaidō → Nagoya → Großraum Tokio → Ise → toàn cảnh).
- Lời đọc giữ theo bản thu. Chú thích ghi niên độ số người từ 100 tuổi (tháng 9/2025) và cư dân nước ngoài (cuối 2024). Mốc nhân lực chăm sóc 2040 được trình bày theo mức tăng nhu cầu so với năm 2022.

## Render và xuất phụ đề

Chạy từ gốc repo. MP4 dùng dữ liệu final và một track VO đã ghép. FFmpeg 9.0.2 trong `out/` xử lý ghép tiếng trên máy này vì bản trên PATH gặp lỗi ở bộ lọc âm thanh.

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/japan/ffmpeg-runtime/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan/final/japan.js --formats=landscape --fps=30 --out=out/documentary/japan/final --crf=18

python -X utf8 documentary/tools/export-srt.py scripts/weltkompass/japan --out out/documentary/japan/final/japan.de.srt
```

Mốc chương nằm trong `out/documentary/japan/timestamps.txt`.

## Khi sửa tập

Nếu có bản thu mới, chạy `py -3.11 -X utf8 scripts/weltkompass/japan/tools/prepare-voice.py` với Python có faster-whisper. Script đọc 10 MP3 gốc trong `audio/documentary/japan/` và lưu các WAV cùng thư mục.

```powershell
python -X utf8 scripts/weltkompass/japan/tools/build-manifest.py
node documentary/tools/doc.mjs check scripts/weltkompass/japan/episode.json --final
node documentary/tools/doc.mjs compile scripts/weltkompass/japan/episode.json --final
python -X utf8 documentary/tools/prepare-render.py japan
```

Sau khi đổi mốc thoại, xuất lại SRT theo lệnh ở trên. Lệnh `doc.mjs lists` sinh lại danh sách tư liệu và ghi đè `voice-list.md` bằng danh sách theo từng cue.
