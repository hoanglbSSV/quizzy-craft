# labs/music/ — music visualizer (nền video lặp + mưa hạt + lời đồng bộ)

Bài đầu tiên: **violent-storm** (dữ liệu `labs/music/data/violent-storm/`). Brief: `scripts/music-visualizer/violent-storm/`.

## Lệnh (đã chạy thực tế)
| Việc | Lệnh |
|---|---|
| Chuẩn bị nền lặp từ clip 10 s (xoá watermark, crossfade 1,5 s → chu kỳ 8,5 s, 204 khung) | `node labs/music/tools/prep-loop.mjs` |
| Đo features (energy/bass/mid/high @100 Hz) từ PCM 44,1 kHz | `node labs/music/tools/analyze.mjs` |
| Nhận dạng giọng hát (cần `pip install faster-whisper`; tải model ~1,5 GB lần đầu) | `python labs/music/tools/transcribe.py medium.en` (≈ 8 phút CPU) |
| Sinh lyrics.json + sections.json từ bảng anchor | `node labs/music/tools/build-lyrics.mjs` |
| **Preview** play/pause/tua + sửa timing | `node labs/music/tools/serve.mjs` → mở URL in ra |
| Chụp khung kiểm tra | `node labs/music/tools/render.mjs --snap=1,36.5,140` |
| Clip thử | `node labs/music/tools/render.mjs --from=27 --to=42` |
| Render toàn bài (11.716 khung, ước ~31 phút theo đo 160 ms/khung) | `node labs/music/tools/render.mjs` → `out/music/violent-storm/violent-storm-1080p60.mp4` |

Render bị ngắt: chạy lại đúng lệnh, tiếp tục từ đoạn dở. Mỗi lần xong có `*.render-report.json`.

## Sửa timing lời (quan trọng)
Mọi cue đang là `draft`. Mở preview: ↑/↓ chọn cue, **S** đặt start = vị trí đang phát, **E** đặt end, **V** đổi draft/verified,
**D** tải `lyrics.json` → chép đè `labs/music/data/violent-storm/lyrics.json` rồi render lại. (Chạy lại `build-lyrics.mjs` sẽ ghi đè bản sửa tay — hãy sửa bảng trong script hoặc đừng chạy lại.)

## Hợp đồng
`window.musicReady` (Promise) · `window.renderAt(t)` (async, hàm thuần của thời gian; mưa/gain/glow tính từ seed + feature đã làm mượt trước).
