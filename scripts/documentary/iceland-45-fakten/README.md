# WeltKompass · Island: 45 Fakten

**Trạng thái 07/12/2026:** Visual v2 đã duyệt qua [20 khung tĩnh](../../../out/documentary/iceland-45-fakten/pilot-review-v2.jpg). Đã căn bảy file lời bình tiếng Đức thành 95 cue cho 194 shot và cân mức âm lượng giữa các chương. Timeline final **21:39.8**, 1920×1080, 30 fps.

## Duyệt và giao đầu vào

1. **Duyệt lời Đức:** [script.md](script.md) · [nguồn theo từng Fakt](sources.md) · [brief gốc](script-original.md). Bản v1 khoảng 3.159 từ. Các thay đổi so với brief được ghi ở cuối bảng nguồn.
2. **Chọn giọng nam:** [hướng dẫn ElevenLabs](elevenlabs.md) có bộ lọc, thiết lập thử, đoạn A/B và tên Iceland cần nghe kiểm. Khi chốt giọng, lấy lời từ [voice-list.md](voice-list.md) và xuất **`v001.wav`–`v006.wav`** cho khoảng 83 giây đầu. Có thể xuất thêm `v007.wav` để nghe hết mục Silfra. Đặt file trong `audio/documentary/iceland-45-fakten/`. Giao tên giọng, model và settings cùng file để các đoạn sau khớp nhau.
3. **Duyệt visual:** [pilot-review-v2.jpg](../../../out/documentary/iceland-45-fakten/pilot-review-v2.jpg) dùng đúng 20 mốc của v1. Mở và tua trực tiếp qua `node tools/serve.mjs` với URL `/documentary/index.html?format=landscape&data=out/documentary/iceland-45-fakten/iceland-45-fakten.js`. Tạo dữ liệu bằng compile nếu máy chưa có `out/`.
4. **Tư liệu:** [assets.md](assets.md) chỉ từng file đang dùng. Visual v2 dùng **34 ảnh Commons mới** và có hai ảnh dự phòng. [Sổ nguồn](../../../source/documentary/iceland-45-fakten/source-log.md) ghi link, tác giả, giấy phép, phạm vi của dữ liệu địa hình và nguồn động đất. [Script thu thập](tools/fetch-commons.py) có chế độ tìm ứng viên và tải lại những file đã duyệt.
5. **VO đã nhận:** bảy file MP3 trong `audio/documentary/iceland-45-fakten/chapters/` theo [lời từng chương](voice-chapters.md). Cue WAV nằm cạnh thư mục `chapters/`. [words.json](words.json) lưu mốc từ dựa trên bản thu.

## Cấu trúc hình và dựng

| Phần | Dữ kiện | Trục kể |
|---|---|---|
| Hook | — | Surtsey, địa nhiệt, tên riêng, ghi nhận muỗi năm 2025. |
| Feuer und Eis | 1–9 | Sống núi, Silfra, núi lửa, băng, địa nhiệt và hạ tầng. |
| Leben am Rand | 10–18 | Động vật, Surtsey và cách chế biến, bảo quản thực phẩm. |
| Namen und Geschichten | 19–27 | Tên theo cha/mẹ, phả hệ, văn học, từ mới và folklore. |
| Der Alltag auf der Insel | 28–36 | NATO, cứu hộ, hồ bơi, giao thông và thể chế. |
| Licht, Wetter und Wandel | 37–45 | Ánh sáng theo mùa, giá, thời tiết, khủng hoảng, du lịch và quan trắc Reykjanes. |

Nhận diện navy, kem và cam lấy từ [logo](../../../brand/weltkompass/logo.png) và [banner](../../../brand/weltkompass/banner.png). [Profile WeltKompass](../../../documentary/profiles/weltkompass/v1.json) bật typography, nhãn nguồn và chuyển động ảnh riêng. Các ảnh phù hợp dùng hai lớp parallax 2.5D với mặt nạ feather. Chương 1 dùng mặt cắt địa chất. Chương 2–5 lần lượt dùng vách biển, bản thảo, phố Laugavegur và cực quang Jökulsárlón.

Mô-đun Three.js trong `graphics/` dựng địa hình từ ETOPO, với góc nhìn 37–42°, đổ bóng, DOF theo depth buffer, đường bay và pin radar. Bản final cho thấy toàn khối kiến tạo vào khoảng 0:29, ảnh lặn giới thiệu Silfra ở 1:06, cú lao 3D vào khe nứt ở 1:13 rồi đến ảnh dưới nước thứ hai. Các panel v1 được thay bằng kinetic typography và sơ đồ chuyển động. Phần độ dài ban ngày dùng hai vòng cung thiên văn cùng thang 24 giờ.

## Lệnh kiểm tập

`episode.json` giữ lời và shot để dựng. Sau khi đổi lời đã duyệt, cập nhật manifest và chạy lại `lists` để làm mới danh sách thoại và tư liệu. Dãy mốc dưới đây ghi lại các điểm duyệt của pilot v2 theo timeline ước tính cũ.

```powershell
$ep = 'scripts/documentary/iceland-45-fakten/episode.json'
node documentary/tools/doc.mjs check $ep
node documentary/tools/doc.mjs compile $ep
node tools/render.mjs --page=documentary/index.html --data=out/documentary/iceland-45-fakten/iceland-45-fakten.js --formats=landscape --fps=30 --out=out/documentary/iceland-45-fakten/v2-frames --snap=3.8,12.5,18.5,27.1,35,49,66.6,73.5,79.4,87,106.2,293.1,323,424.5,603,888.4,1172,1180.3,1405.1,1490
```

## Render bản final

Từ gốc repo, tạo lại dữ liệu final và đường lời bình WAV đã cân mức nếu cần:

```powershell
$ep = 'scripts/documentary/iceland-45-fakten/episode.json'
node documentary/tools/doc.mjs check $ep --final
node documentary/tools/doc.mjs compile $ep --final
python scripts/documentary/iceland-45-fakten/tools/prepare-render.py
```

Chạy lệnh bên dưới khi dữ liệu trong `out/documentary/iceland-45-fakten/final/` đã sẵn sàng. Bản final dùng một đường lời bình liên tục để FFmpeg xử lý tuần tự.

```powershell
node tools/render.mjs --page=documentary/index.html --data=out/documentary/iceland-45-fakten/final/iceland-45-fakten.js --formats=landscape --fps=30 --out=out/documentary/iceland-45-fakten/final --crf=18
```

Nhạc nền do người dùng cung cấp, dùng ở mức nhỏ và tự hạ khi có lời. [Clear Thinking của bearstockmusic](https://pixabay.com/music/lofi-clear-thinking-587756/) · [Pixabay Content License](https://pixabay.com/service/license-summary/)

Năm MP4 tư liệu được giữ local theo quy ước repo. Nếu máy khác thiếu file, lấy đúng trang gốc và trích đoạn theo [sổ nguồn](../../../source/documentary/iceland-45-fakten/source-log.md).
