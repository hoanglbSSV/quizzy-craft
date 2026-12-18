# WeltKompass · Short 01 · Svalbard-Rentier

Short dọc 1080 × 1920, 30 fps, 18 giây. Bốn cảnh cắt thẳng tại giây 0, 4, 9 và 14. Chữ Anton/Montserrat, điểm nhấn vàng `#FFD600`, nhạc không lời 105 BPM và whoosh ở đầu từng cảnh.

## Bản dựng

[Timeline và lời trên hình](svalbard-reindeer.js) · [Bố cục và hiệu ứng chữ](graphics/short-text.js) · [Nhạc gốc](make-music.py)

| Mốc Short | Hình | Xử lý tư liệu |
| --- | --- | --- |
| 00:00–00:04 | Cận một con tuần lộc Svalbard trên lãnh nguyên Brøggerhalvøya | Từ 00:16.75 của nguồn. Crop dọc và zoom 100% → 108%. |
| 00:04–00:09 | Núi tuyết bên bờ vịnh ở Svalbard | Từ 04:39.50 của nguồn, phát ở 0,8×. |
| 00:09–00:14 | Nhóm tuần lộc đang gặm trên lãnh nguyên | Từ 00:33 của nguồn. Ba cụm vàng xuất hiện cách nhau 0,5 giây. |
| 00:14–00:18 | Hai con tuần lộc di chuyển ở dải đất ven biển | Từ 00:00.15 của nguồn. Mũi tên chỉ xuống vùng liên kết bên dưới tên kênh. |

Ba cảnh động vật dùng video tư liệu độ phân giải gốc 640 × 480, quay tháng 8. Tuyết xuất hiện ở cảnh núi. Mốc −40 °C được trình bày là mức có thể gặp vì trạm sân bay Svalbard từng đo −46,3 °C. Lớp lông dày làm con vật trông tròn, còn mỡ dự trữ cung cấp năng lượng khi thiếu thức ăn. Câu kết nói rõ phạm vi tự nhiên của phân loài. [Viện Khí tượng Na Uy](https://www.met.no/kss/_/attachment/download/b7f2887b-245e-46a1-a947-2d88743c250a%3A4295871194f1c3a227a7cb8a4f13dd81661533a2/riksantikvaren-klima-report-03-2016.pdf#page=44) · [Viện Địa cực Na Uy](https://npolar.no/en/species/svalbard-reindeer/)

## Xuất MP4 từ gốc repo

```powershell
$env:FFMPEG_PATH = (Resolve-Path 'out/documentary/norwegen/ffmpeg-runtime/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v9.0.2.exe').Path
$env:FFPROBE_PATH = 'ffprobe'
node tools/render.mjs --page=documentary/index.html --data=scripts/weltkompass/svalbard-reindeer/svalbard-reindeer.js --formats=portrait --fps=30 --out=out/documentary/svalbard-reindeer --crf=18
```

Media cục bộ nằm ở `images/documentary/svalbard-reindeer/broll/` và `audio/documentary/svalbard-reindeer/`. Có thể tạo lại nhạc bằng `py -3.11 scripts/weltkompass/svalbard-reindeer/make-music.py` với Python có NumPy.

## Đăng YouTube

**Tiêu đề** `Warum Rentiere auf Spitzbergen so extrem rund sind 🦌 #norwegen #geografie #fakten`

**Ảnh bìa 9:16** [RUND GEGEN DIE KÄLTE](../../../out/documentary/norwegen/short-covers/01-svalbard-reindeer.jpg). Ảnh tuần lộc của Vsevolod Rudyi đã cắt dọc và thêm chữ. [Ảnh gốc](https://commons.wikimedia.org/wiki/File:Rangifer_tarandus_platyrhynchus_399575419.jpg) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

**Related Video** Chọn tập 2 *Norwegen: Wie ein Land am Rand der Arktis die Regeln Europas neu schreibt* trong YouTube Studio sau khi tải Short lên. Liên kết hiện dưới tên kênh. [YouTube Help](https://support.google.com/youtube/answer/14075157?hl=en)

**Credit để dán vào mô tả**

```text
Rentier-Aufnahmen von Superchilum (CC BY-SA 3.0):
https://commons.wikimedia.org/wiki/File:Reindeer_Svalbard.ogv
https://commons.wikimedia.org/wiki/File:Reindeers_Svalbard_1.ogv
https://commons.wikimedia.org/wiki/File:Reindeers_Svalbard_2.ogv
https://creativecommons.org/licenses/by-sa/3.0/

Winteraufnahme von Context_news (CC BY-SA 4.0), aus «Why the fastest warming place on earth can’t quit coal»:
https://commons.wikimedia.org/wiki/File:Why_the_fastest_warming_place_on_earth_can%E2%80%99t_quit_coal.webm

Bearbeitung: Ausschnitte, Hochformat, Text, eigene Musik und Soundeffekte. Die bearbeitete Fassung steht unter CC BY-SA 4.0:
https://creativecommons.org/licenses/by-sa/4.0/
```
