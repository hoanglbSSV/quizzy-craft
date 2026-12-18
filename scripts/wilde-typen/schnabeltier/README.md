# Wilde Typen · Short 02 · Das Schnabeltier

Short tiếng Đức dọc **1080×1920, 30 fps, 87,05 giây**. Timeline gồm 34 cảnh, 67 cụm phụ đề và 22 hiệu ứng âm thanh. Dùng engine `documentary/`, giọng Alexander và bộ đồ họa [Wilde Typen](../graphics/wt-kit.js) của tập [Honigdachs](../honigdachs/README.md).

| Hạng mục | Bàn giao |
|---|---|
| Kịch bản | [Bản gốc](script-original.md), [phân cảnh đã biên tập](script.md) và [nguồn dữ kiện](sources.md) |
| Thoại | [7 cue tiếng Đức](voice-list.md), MP3 tại `audio/wilde-typen/schnabeltier/`, [mốc Whisper large-v3](words-raw.json) |
| Hình | 7 clip Pixabay, 2 clip Wikimedia Commons và 7 ảnh Commons. Ảnh UV, trứng, vòng dò điện và sơ đồ tiêu hóa có nhãn “Illustration”. Cảnh bơi trong bể có nhãn “Sydney Aquarium”. |
| Nhạc | “Sneaky Mischief” của backgroundmusicmaster, dùng lại tệp nhạc của tập 01. Nhạc vào ở giây 2 và một số điểm cắt căn theo phách. |
| Thumbnail Shorts | Hai PNG 1080×1920 theo [công thức Wilde Typen](../thumbnail-formula.md), đã rà ở cỡ 135×240 và 68×120. |
| Kiểm tra | Đã rà ảnh chụp của 34 cảnh. Bản mix stereo 48 kHz đạt −13,8 LUFS và đỉnh −1,1 dBTP. |

## Dựng và xuất

Chạy từ gốc repo. Đoạn mở đầu 12 giây nằm ở `out/wilde-typen/schnabeltier/draft/schnabeltier_portrait.mp4`. Bản mix nằm ở `out/wilde-typen/schnabeltier/schnabeltier_mix.wav`.

```powershell
node scripts/wilde-typen/schnabeltier/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/schnabeltier/schnabeltier.js --formats=portrait --fps=30 --out=out/wilde-typen/schnabeltier --snap=1.5,6,10,30.8,49,67.4,80.3,85.4
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/schnabeltier/schnabeltier.js --formats=portrait --fps=30 --out=out/wilde-typen/schnabeltier --crf=18
```

Lệnh cuối xuất `out/wilde-typen/schnabeltier/schnabeltier_portrait.mp4`.

## Thumbnail Shorts

- **A** · [DER GRÖSSTE NATUR-FEHLER?](thumbnail/thumb-a.png), ảnh *Hobart Rivulet Platypus* của PeteWalsh13, CC BY-SA 4.0. [Ảnh gốc](https://commons.wikimedia.org/wiki/File:Hobart-rivulet-platypus-2025.jpg)
- **B** · [SÄUGETIER LEGT EIER?!](thumbnail/thumb-b.png), ảnh *Duck-billed platypus surfacing, Scottsdale* của Charles J. Sharp, CC BY-SA 4.0. [Ảnh gốc](https://commons.wikimedia.org/wiki/File:Duck-billed_platypus_(Ornithorhynchus_anatinus)_surfacing_Scottsdale.jpg)
- Hai bản dùng bố cục Honigdachs không gắn logo. Ảnh chính đã cắt cận và chỉnh sáng. Huy hiệu “Ente? Fast!” dùng khung cắt từ clip của robert_arangol. [Pixabay](https://pixabay.com/videos/id-50958/)

```powershell
node tools/thumbnail.mjs scripts/wilde-typen/schnabeltier/thumbnail/thumb-a.html scripts/wilde-typen/schnabeltier/thumbnail/thumb-b.html --size=1080x1920
```

## Tạo lại tư liệu

Chỉ cần chạy các lệnh tương ứng nếu thiếu file hoặc sửa lời. Nếu thay MP3, dùng `build.mjs --align` để căn lại theo file mới. Lệnh này dùng `faster-whisper` trong Python 3.11. Có thể đặt `DOC_PYTHON` để chọn Python khác.

```powershell
node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs schnabeltier
node --env-file=.env documentary/tools/pixabay.mjs fetch scripts/wilde-typen/schnabeltier/episode.json --portrait
py -3.11 documentary/tools/fetch-commons.py scripts/wilde-typen/schnabeltier/episode.json --width 1920 --min-width 900
node scripts/wilde-typen/schnabeltier/tools/prep-media.mjs
node scripts/wilde-typen/schnabeltier/tools/build.mjs --align
```

## Credit tư liệu

- Video Commons đã cắt đoạn, bỏ âm thanh và đặt trong khung dọc. Jim Buzbee, *Platypus.ogv*, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). TheNickster, *Dance of the platypus*, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). [Tidbinbilla](https://commons.wikimedia.org/wiki/File:Platypus.ogv) · [Sydney Aquarium](https://commons.wikimedia.org/wiki/File:Ornithorhynchus_anatinus_-Sydney_Aquarium,_Sydney,_Australia_-swimming-6a.ogv)
- Ảnh Commons đã đổi kích thước và đặt lại khung. Charles J. Sharp (2 ảnh, một ảnh có phiên bản nhuộm màu UV), Issac I Navarro, Maria Grist và PeteWalsh13 theo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Tranh của Frederick Polydore Nodder và ảnh mẫu vật của Vertebrate Zoology Curator theo [CC0](https://creativecommons.org/publicdomain/zero/1.0/). [Trang gốc từng ảnh](../../../source/documentary/schnabeltier/commons-index.json)
- Video Pixabay của robert_arangol, PolishSights, Simonus18, adege, padrinan, Copley_Studios và StefWithAnF. [Link từng clip](../../../images/documentary/schnabeltier/broll/sources.txt)
- Nhạc “Sneaky Mischief” của backgroundmusicmaster (Pixabay Music). Giọng tổng hợp Alexander – Deep TV Narrator (ElevenLabs).
