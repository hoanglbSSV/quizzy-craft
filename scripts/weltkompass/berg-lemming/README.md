# WeltKompass · Short 02 · Berglemming

18 giây, 1080 × 1920, 30 fps. Bốn cảnh cắt thẳng, chữ Anton/Montserrat màu vàng `#FFD600` và nhạc gốc không lời 115 BPM. Toàn bộ chữ, credit và mũi tên nằm trong vùng 40%–65% chiều cao. Mức chỉnh nhạc nền −14 dB và pop/thud −18 dB.

[Timeline và lời trên hình](berg-lemming.js) · [Hiệu ứng chữ, rung và nối vòng](graphics/short-text.js) · [Nhạc gốc](make-music.py)

## Bản dựng

| Thời gian | Hình và nhịp dựng | Nguồn |
| --- | --- | --- |
| 00:00–00:04 | Lemming ló mặt khỏi kẽ đá. Punch-in lúc 00:01. | [Mouagip, Berglemming 2](https://commons.wikimedia.org/wiki/File:Berglemming_2.JPG) · CC0, ảnh chụp miền bắc Thụy Điển |
| 00:04–00:09 | Toàn cảnh sườn núi tuyết ở Hafjell, dùng đoạn từ 00:02.80. | [invisiblepower, Pixabay](https://pixabay.com/videos/id-6660/) |
| 00:09–00:14 | Lemming ở miệng hốc tuyết. Hình rung nhẹ khoảng 2% lúc chữ `QUIEKT UND DROHT ER.` bật lên. | [kgleditsch, Lemming in snow](https://commons.wikimedia.org/wiki/File:Lemming_in_snow.jpg) · [file Flickr đã dùng](https://www.flickr.com/photos/40243275@N00/2484633208/) · CC BY-SA 2.0 |
| 00:14–00:18 | Núi tuyết trong ánh chạng vạng ở Lofoten, dùng đoạn từ 00:00.45. Mũi tên dẫn về Related Video. Hoà hình về ảnh hook ở 0,38 giây cuối. | [AntonioMorenilla, Pixabay](https://pixabay.com/videos/id-36786/) |

Nguồn thực địa ghi nhận tiếng kêu cảnh báo khi người đến gần, phản ứng trước thú săn mồi và khả năng cắn tự vệ. Các cá thể có thể bỏ chạy hoặc đứng im tùy tình huống và khoảng cách. Bản dựng dựa trên các hành vi này, với mốc cân nặng tối đa khoảng 130 g. [Nghiên cứu của Malte Andersson](https://link.springer.com/article/10.1007/s00265-014-1868-7) · [Store norske leksikon](https://snl.no/lemen)

## Xuất MP4 từ gốc repo

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/norwegen/ffmpeg-runtime/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=scripts/weltkompass/berg-lemming/berg-lemming.js --formats=portrait --fps=30 --out=out/documentary/berg-lemming --crf=18
```

Media cục bộ nằm ở `images/documentary/berg-lemming/` và `audio/documentary/berg-lemming/`. Dùng `py -3.11 scripts/weltkompass/berg-lemming/make-music.py` với NumPy để tạo lại nhạc.

## Đăng YouTube

**Tiêu đề** `Dieses winzige Tier in Norwegen schreit sogar Menschen an #norwegen #tiere #fakten`

**Ảnh bìa 9:16** [KLEIN. ABER LAUT.](../../../out/documentary/norwegen/short-covers/02-berg-lemming.jpg), dùng lại ảnh mở đầu của Mouagip (CC0).

**Related Video** Chọn tập 2 *Norwegen: Wie ein Land am Rand der Arktis die Regeln Europas neu schreibt* sau khi tải Short lên. [YouTube Help](https://support.google.com/youtube/answer/14075157?hl=en)

**Credit để dán vào mô tả**

```text
Fotos: Mouagip, „Berglemming 2“ (CC0), Ausschnitt:
https://commons.wikimedia.org/wiki/File:Berglemming_2.JPG
kgleditsch, „Lemming in snow“ (CC BY-SA 2.0), Ausschnitt und Kamerabewegung:
https://commons.wikimedia.org/wiki/File:Lemming_in_snow.jpg
https://creativecommons.org/licenses/by-sa/2.0/
Bearbeitete Fotosequenz „Lemming in snow“: CC BY-SA 2.0.

Landschaftsvideos: invisiblepower (Hafjell) und AntonioMorenilla (Lofoten), Pixabay Content License:
https://pixabay.com/videos/id-6660/
https://pixabay.com/videos/id-36786/
https://pixabay.com/service/license-summary/
```
