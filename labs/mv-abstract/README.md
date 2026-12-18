# labs/mv-abstract/ — Abstract 3D Storm & Telemetry MV

MV trừu tượng 100% nội bộ (không nhân vật AI, không lipsync, không rủi ro likeness): kết hợp **Three.js WebGL 3D** (khí quyển mây bão GLSL, địa hình địa chấn wireframe, 5.200 hạt xoáy, lõi hình học + 3 dải sóng phản ứng riêng theo stem giọng hát, vòng sóng xung kích trên từng cú drop) + **HUD Radar / Isobar / Địa chấn 2 kênh** + **Typography nghệ thuật 3 cấp độ**.

Dự án đầu tiên: **violent-storm** (1920×1080 @ 60fps, 195,27 giây, 138,46 BPM).

## Lệnh sử dụng (chạy từ gốc repo)

| Việc | Lệnh |
|---|---|
| Phân tích đa stem (`music` + `vocals`) → `signals.json` @ 60Hz | `node labs/mv-abstract/tools/analyze-stems.mjs --slug=violent-storm` |
| **Preview tương tác** (nghe nhạc + tua chương + chỉnh timing lời) | `node labs/mv-abstract/tools/serve.mjs --slug=violent-storm` |
| Chụp khung kiểm tra các mốc (PNG) | `node labs/mv-abstract/tools/render.mjs --slug=violent-storm --snap=4.8,18.6,28.65,36.8,137,188` |
| Render clip thử 10 giây (kiểm chuyển động trước khi xuất full) | `node labs/mv-abstract/tools/render.mjs --slug=violent-storm --from=25 --to=35 --fast` |
| **Render toàn bài 1080p60** (khuyến nghị `--fast` JPEG96 ~30 phút; bỏ `--fast` nếu cần PNG lossless; có thể dùng `--fps=30` để giảm nửa thời gian) | `node labs/mv-abstract/tools/render.mjs --slug=violent-storm --fast` |

- Render bị ngắt giữa chừng: **chạy lại đúng lệnh cũ**, script tự tiếp tục từ part chưa xong (`out/mv-abstract/<slug>/*.parts-*/`).
- Đầu ra: `out/mv-abstract/violent-storm/violent-storm-abstract-1080p60.mp4` + `*.render-report.json`.
- Nếu máy không chạy được GPU ANGLE trong headless Chrome, thêm cờ `--sw` (hoặc script tự fallback sang SwiftShader).

## Duyệt timing lời trước khi render toàn bài
Bộ `lyrics.json` hiện đang ở trạng thái `draft` (từ Whisper). Mở preview (`serve.mjs`):
- `Space`: phát / dừng · `←` / `→`: tua 2 giây · các nút `V1`, `P1`, `C1`... nhảy nhanh tới từng đoạn.
- `↑` / `↓`: chọn cue lời · `S`: đặt mốc bắt đầu · `E`: đặt mốc kết thúc · `V`: đánh dấu `verified`.
- `D`: tải `lyrics.json` mới và ghi đè vào `labs/mv-abstract/data/violent-storm/lyrics.json`.
