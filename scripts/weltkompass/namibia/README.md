# WeltKompass 04 · Namibia

Tập Long tiếng Đức, khung ngang 16:9, dựng bằng WeltKompass v2. Bản lời 2.975 từ, 94 cue, năm chương. Timeline theo bản thu thật dài **21:00**. Chủ đề xuyên suốt là cách địa lý ven biển, khai thác kim cương và lịch sử thuộc địa định hình các đô thị Namibia.

Timeline có 274 micro-shot, gồm khoảng 56,9% B-roll, 24,5% đồ họa và 18,5% khung ảnh theo thời lượng. Manifest dùng 86 clip Pixabay và 54 ảnh Commons. Ảnh của từng địa điểm giữ cho các cảnh về Kolmannskuppe và Deadvlei bám đúng lời. Clip minh họa toàn khung có nhãn *Symbolbild*. Cảnh cửa biển Swakopmund và ảnh xác tàu Eduard Bohlen ở Conception Bay có nhãn riêng.

| Tệp | Nội dung |
| --- | --- |
| [script-original.md](script-original.md) | Bản tiếng Đức được giao, lưu nguyên văn |
| [script.md](script.md) | Lời mở rộng và sáu cue đã sửa theo góp ý |
| [voice-list.md](voice-list.md) · [words.json](words.json) | Lời Đức và mốc từng từ từ ElevenLabs |
| [sources.md](sources.md) | Nguồn dữ kiện, giai thoại X-quang và hiện trạng Hyphen |
| [episode.json](episode.json) | Manifest v2 sinh từ lời Đức và kế hoạch hình |
| [broll-shotlist.md](broll-shotlist.md) · [broll-report.md](broll-report.md) | Tên clip, đoạn dùng, trạng thái và link Pixabay |
| [assets.md](assets.md) · [sổ nguồn Commons](../../../source/documentary/namibia/commons-index.json) | Danh mục tư liệu và credit |
| [Thumbnail PNG](thumbnail/thumb-namibia.png) · [kiểm tra cỡ nhỏ](thumbnail/thumb-namibia_preview.png) | 1280 × 720, chữ **VERSUNKEN IM SAND** trên ảnh thật tại Kolmannskuppe |

VO do ElevenLabs thu theo chương, dùng giọng **Joerg – Expressive German Narrator** (`4LGl9vcIlBA26XGSPOpo`) từ [preset chung WeltKompass](../voice.json), cùng Voice ID với Short Japan–Deutschland. Đã cắt theo cue và căn mốc từ nguyên bản của API vào 94 WAV. Cue v028 dùng bản thu riêng đã kiểm lại hai từ Namdeutsch. Master dùng khi xuất MP4 nằm ở `out/documentary/namibia/final/voice-master.wav`.

Cảnh bánh mở đầu dùng nền bờ Đại Tây Dương. Đồ họa v028 hiện **lekker** và **Bakkie** theo lời đọc trên cảnh xe chạy qua đường cát. v050 dùng ảnh bên trong bệnh viện Kolmannskuppe trên nền cồn cát. v060 minh họa đường chảy tới Sossusvlei trên ảnh thung lũng Tsauchab. v090 dùng ảnh trạm điện gió chụp năm 2017 tại Lüderitz và ghi mốc dự kiến cho Hyphen. Cả sáu cảnh số liệu có nền video. Hai cảnh mật độ dân số và diện tích Conservancies dùng thêm thanh tỷ lệ. Bản đồ dùng địa hình NOAA ETOPO 2022 trên tuyến Swakopmund, Đại Tây Dương, Kolmannskuppe, cửa sông Oranje và Sossusvlei.

Nhạc nền **Real Life** của greenrocketaudio (`audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3`, Pixabay Content License), với ducking dưới lời. Timeline dùng `soft-whoosh`, `paper` và `tick` cho chuyển bản đồ, tư liệu và số liệu. Credit ảnh thumbnail và chi tiết giấy phép nằm ở [sources.md](sources.md).

## Xuất MP4 1080p30

Dữ liệu final và master VO đã chuẩn bị trong `out/documentary/namibia/final/`. Chạy từ gốc repo.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/namibia/final/namibia.js --formats=landscape --fps=30 --out=out/documentary/namibia/final --crf=18
```

Mốc chương nằm trong `out/documentary/namibia/timestamps.txt`.

## Dựng lại dữ liệu sau khi sửa lời hoặc hình

Nếu đổi lời, sinh manifest trước khi tạo lại VO. Script ElevenLabs dùng bản thu đã lưu cho các chương có lời và preset trùng khớp. Nếu chuyển workspace, lấy lại các clip đã chọn bằng `node documentary/tools/pixabay.mjs fetch $ep` và ảnh bằng `python documentary/tools/fetch-commons.py $ep --width 1920`.

```powershell
$ep = 'scripts/weltkompass/namibia/episode.json'
python scripts/weltkompass/namibia/tools/build-episode.py
node --env-file=.env scripts/weltkompass/namibia/tools/generate-voice.mjs
if ($LASTEXITCODE -ne 0) { throw 'Tạo VO thất bại' }
node --env-file=.env scripts/weltkompass/namibia/tools/generate-voice.mjs --retake=v028
if ($LASTEXITCODE -ne 0) { throw 'Tạo lại cue v028 thất bại' }
python scripts/weltkompass/namibia/tools/prepare-voice.py
if ($LASTEXITCODE -ne 0) { throw 'Cắt và căn VO thất bại' }
node documentary/tools/broll.mjs ingest $ep
python scripts/weltkompass/namibia/tools/build-episode.py
node documentary/tools/doc.mjs check $ep --final
if ($LASTEXITCODE -ne 0) { throw 'Kiểm final thất bại' }
node documentary/tools/doc.mjs compile $ep --final
if ($LASTEXITCODE -ne 0) { throw 'Compile final thất bại' }
python documentary/tools/prepare-render.py namibia
```

