# WeltKompass 02 · Norwegen

Bản dựng theo `weltkompass/v2` và quy trình Island v2. Lời bình tiếng Đức gồm 3.111 từ, 105 cue và 210 micro-shot. Timeline theo file thu thực tế dài 20:54.

| Tài liệu | Nội dung |
| --- | --- |
| [script-original.md](script-original.md) | Khung Master nguyên văn gồm 49 shot gợi ý |
| [script.md](script.md) | Kịch bản Hochdeutsch đã biên tập và chỉ dẫn hình từng shot |
| [sources.md](sources.md) | Nguồn dữ kiện và nguồn cho đồ họa, tài liệu |
| [voice-list.md](voice-list.md) và [voice-chapters.md](voice-chapters.md) | Văn bản thu ElevenLabs theo cue và theo chương |
| [voice-timing.json](voice-timing.json) và [words.json](words.json) | Thời lượng cue, mốc cắt hình, mức âm lượng và kết quả căn từng từ |
| [broll-shotlist.md](broll-shotlist.md) và [broll-report.md](broll-report.md) | Danh sách clip theo shot, nguồn và kết quả kiểm file 1920 × 1080 |
| [pexels-shotlist.md](pexels-shotlist.md) | Danh sách rút gọn các MP4 còn thiếu |
| [commons.json](commons.json) | Kế hoạch ảnh tư liệu. Credit và giấy phép nguồn tải nằm trong `source/documentary/norwegen/commons-index.json` |
| [episode.json](episode.json) | Manifest được sinh từ kịch bản, tư liệu và timing |
| [shorts.md](shorts.md) | Năm Short dọc, hook mở đầu, ảnh bìa và lệnh render |

## Lời bình và tư liệu

- 65 file MP3 gốc nằm trong `audio/documentary/norwegen/chapters/`. Timeline dùng 105 WAV cắt theo cue từ bản thu, giữ nguyên lời đọc. Cắt bớt khoảng lặng ở mép file, cân âm lượng và chỉnh nhẹ tốc độ để nằm trong 20–21 phút.
- `v001–v059` lấy từ từng file riêng. `03-vertrauen-v060-v068` là phần còn lại của chương 3. Ba file Spitzbergen lần lượt bao phủ `v069–v072`, `v073–v077`, `v078–v089`. Chương 5 dùng `v090–v102`, kết bài dùng `v103–v105`.
- 81 clip Pixabay bản 1920 × 1080 phục vụ 177 shot có video hoặc nền video. `broll-plan.json` lưu điểm vào nguồn và tốc độ cho từng shot. Các đoạn dùng chung clip cách nhau ít nhất một giây trên nguồn. Các cảnh minh họa mang nhãn `Symbolbild` khi cần phân biệt địa điểm.
- Phần mở đầu dùng ảnh Trái Đất Blue Marble của NASA và biên giới Natural Earth cho cú xoay rồi tiến vào Na Uy. Màn hình danh sách thuế dùng dữ liệu mẫu. Phần Hiệp ước Spitzbergen ghép ảnh người dùng cung cấp với bản quét của Hội Quốc Liên.

## Kiểm và render

Chạy từ gốc repo sau khi chỉnh dữ liệu sản xuất. Căn lại điểm cắt và khoảng nguồn trong `broll-plan.json` nếu thay VO hoặc đổi clip.

```powershell
$ep = 'scripts/weltkompass/norwegen/episode.json'
python scripts/weltkompass/norwegen/tools/build-manifest.py
node documentary/tools/doc.mjs lists $ep
python scripts/weltkompass/norwegen/tools/pexels-shotlist.py
node documentary/tools/doc.mjs check $ep --final
node documentary/tools/doc.mjs compile $ep --final
python documentary/tools/prepare-render.py norwegen
```

Bản FFmpeg có trên PATH của máy gặp lỗi khi ghép âm thanh. Lệnh xuất MP4 dùng FFmpeg 9.0.2 đã đặt trong thư mục `out/` cho tập này.

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/norwegen/ffmpeg-runtime/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=out/documentary/norwegen/final/norwegen.js --formats=landscape --fps=30 --out=out/documentary/norwegen/final --crf=18 --no-sfx
```

Bản compile xuất mốc YouTube tại `out/documentary/norwegen/timestamps.txt`. File dựng cuối dùng một bản lời bình liên tục `out/documentary/norwegen/final/voice-master.wav`.
