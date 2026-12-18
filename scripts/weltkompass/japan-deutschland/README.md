# WeltKompass · Japan und Deutschland

**Japan ist größer als Deutschland. Warum wirkt es kleiner?**

Short dọc 1080 × 1920, 30 fps, dài 44,20 giây. Lời bình tiếng Đức dùng **Joerg – Expressive German Narrator** trên ElevenLabs. Phụ đề bám mốc từng từ. Nhạc nền dùng bản *Thinking Music* của wafflemusic do người dùng cung cấp.

| Mốc | Hình |
| --- | --- |
| 0:00–0:05 | So sánh Nhật và Đức trên ảnh vệ tinh Blue Marble, cùng tỷ lệ và đồng diện tích |
| 0:05–0:14 | Bản đồ Mercator và phép chiếu Equal Earth, dùng cùng ảnh nền và đường biên |
| 0:14–0:25 | Fuji nhìn từ hồ Kawaguchi, rồi vùng đồng bằng ven sông |
| 0:25–0:35 | Địa hình Kantō theo NOAA ETOPO 2022, sau đó là Tokyo Skytree |
| 0:35–0:44 | Vịnh Tokyo và ảnh công trình G-Cans tại Kasukabe |

[Lời tiếng Đức](voice-list.md) · [Mốc theo từ của bản thu gốc](words.json)

## Xuất MP4

Chạy từ gốc repo. Dữ liệu dựng và các tệp mix đã tạo trong `out/documentary/japan-deutschland/`.

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/japan/ffmpeg-runtime/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan-deutschland/japan-deutschland.js --formats=portrait --fps=30 --out=out/documentary/japan-deutschland --crf=18
```

Sau khi dọn `out/`, đặt `FFMPEG_PATH` trỏ tới FFmpeg 9 đã kiểm ở trên hoặc bản FFmpeg tương thích trên máy, rồi chạy `node scripts/weltkompass/japan-deutschland/build.mjs`. Hai tệp MP3 đầu vào nằm tại `audio/documentary/japan-deutschland/`. Chỉ chạy `generate-voice.mjs` với `node --env-file=.env` khi cần thu lại.

`prepare-maps.mjs` tái tạo đường biên từ Natural Earth v5.1.2. `py -3.11 scripts/weltkompass/japan-deutschland/prepare-satellite.py` dùng Pillow và NumPy để tái chiếu ảnh Blue Marble theo cùng lưới tọa độ rồi lưu năm ảnh WebP.

## Thumbnail dọc

[Ảnh bìa 1080 × 1920](../../../out/documentary/japan-deutschland/thumbnail/japan-deutschland-thumb.png). Bản bìa dùng cùng bản đồ vệ tinh với video và tăng cỡ chữ `GRÖSSER?` cho màn hình nhỏ.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/japan-deutschland/cover.js --formats=portrait --fps=30 --out=out/documentary/japan-deutschland/thumbnail --snap=0
Move-Item -Force -LiteralPath 'out/documentary/japan-deutschland/thumbnail/snap_portrait_0s.png' -Destination 'out/documentary/japan-deutschland/thumbnail/japan-deutschland-thumb.png'
```

## Nguồn và credit

- Diện tích năm 2021 theo bảng so sánh của MLIT. Nhật 377.975 km², Đức 357.581 km². Hình dùng đường biên giản lược từ Natural Earth và số diện tích làm tròn từ bảng MLIT. [MLIT · diện tích](https://www.mlit.go.jp/policy/shingikai/content/001706700.pdf#page=4) · [Natural Earth · dữ liệu public domain](https://www.naturalearthdata.com/about/terms-of-use/)
- Ảnh nền vệ tinh *Blue Marble: Next Generation*, ảnh tổng hợp tháng 7/2004. Đã tái chiếu, cắt và chỉnh màu để làm nổi đường biên. [NASA Earth Observatory · Blue Marble](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/)
- Hình chiếu, địa hình và công trình thoát lũ. [ICA · Mercator và Equal Earth](https://icaci.org/files/documents/factsheets/world_map_projections_2026-03-16.pdf) · [MLIT · địa hình Nhật Bản](https://www.mlit.go.jp/river/basic_info/english/land.html) · [Chính quyền Tokyo · đồng bằng Kantō](https://www.kankyo.metro.tokyo.lg.jp/documents/d/english/Tokyo-Biodiversity-Strategy_en#page=32) · [MLIT · G-Cans](https://www.ktr.mlit.go.jp/edogawa/edogawa00576.html)
- Ảnh G-Cans của Kunitaka NIIDATE, CC BY-SA 2.0, thu kích thước để đặt vào khung. [Wikimedia Commons · ảnh gốc](https://commons.wikimedia.org/wiki/File:Metropolitan_Area_Outer_Underground_Discharge_Channel_%2810886145804%29.jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)
- B-roll Pixabay từ tập Japan. [Fuji](https://pixabay.com/videos/id-257186/) · [Đồng bằng ven sông](https://pixabay.com/videos/id-111801/) · [Tokyo Skytree](https://pixabay.com/videos/id-256109/) · [Vịnh Tokyo](https://pixabay.com/videos/id-213815/)
- Nhạc nền *Thinking Music* của wafflemusic, tệp `wafflemusic-thinking-music-191716.mp3` do người dùng cung cấp. Bản mix giãn nhẹ để khớp thời lượng và giảm nhạc khi có lời.

Trong YouTube Studio, gắn tập dài *Japan: Warum dieses Land gleichzeitig in der Zukunft und in der Vergangenheit lebt* làm Related Video. [YouTube Help](https://support.google.com/youtube/answer/14075157?hl=en)
