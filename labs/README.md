# labs/ — các dạng video thử nghiệm (demo, chưa hoàn thiện)

Những dạng ở đây đã dựng thử 1 lần, **chưa được chỉnh thành sản phẩm hoàn chỉnh**. Code vẫn chạy được (đã chụp thử sau khi chuyển vào `labs/`), nhưng skill của chúng nằm ở `labs/_skills/` nên Claude không tự gọi. Muốn làm nghiêm túc dạng nào: chuyển thư mục ra ngoài cạnh các mảng chính, đưa skill về `.claude/skills/` và viết lại cho đúng.

Mảng chính (ngoài `labs/`): `quiz/` (skill `make-quiz`), `promo/` (skill `make-promo-motion`), `documentary/` cho The Impossible Hour (skill `make-impossible-hour`).

| Thư mục | Dạng | Skill lưu trữ | Mẫu / dữ liệu | Chụp thử nhanh |
|---|---|---|---|---|
| `story-clip/` | kể chuyện từ ảnh + clip AI (mẫu "What If Minecraft Came to Life?"), 24fps | `_skills/make-story-clip-video` | `story-clip/videos/minecraft-real-world.js`, `scripts/minecraft-real-world/` | `node tools/render.mjs --page=labs/story-clip/index.html --data=labs/story-clip/videos/minecraft-real-world.js --fps=24 --formats=landscape --snap=20,48.8` |
| `music/` | music visualizer + lời đồng bộ, 1080p60, renderer riêng | `_skills/make-music-visualizer` | `music/data/violent-storm/`, `scripts/music-visualizer/` | `node labs/music/tools/render.mjs --snap=1,36.5` |
| `mv-abstract/` | MV trừu tượng 3D Three.js + Radar/Địa chấn đa stem + lời nghệ thuật, 1080p60 | — | `mv-abstract/data/violent-storm/`, `mv-abstract/README.md` | `node labs/mv-abstract/tools/render.mjs --slug=violent-storm --snap=4.8,28.65,137` |
| `mv/` | MV dựng từ nhiều short AI + nhạc (Python + ffmpeg) | — | `mv/itachi/README.md`, `mv/MV_1/`, `mv/NEON_REIGN/` | `cd labs/mv/itachi && python build-mv.py --preview` |
| `apartment/` | video dọc giới thiệu căn hộ từ ảnh thật (KLK Develop) | `_skills/make-apartment-short` | `apartment/videos/klk-458-demo.js`, `scripts/apartment/` | `node tools/render.mjs --page=labs/apartment/index.html --data=labs/apartment/videos/klk-458-demo.js --formats=shorts --fps=30 --snap=3,20` |
| `invite/` | thiệp cưới động 9:16 | `_skills/make-wedding-invite` | `invite/invite-demo.js`, `scripts/wedding-invite/` | `node tools/render.mjs --page=labs/invite/index.html --data=labs/invite/invite-demo.js --formats=shorts --fps=30 --snap=3,14` |
| `kinetic/` | kinetic typography "chữ xếp thành hình" | `_skills/make-kinetic-typography` | `kinetic/milkshake-test.js`, `kinetic/bp.html`, video tham khảo `kinetic/ref/` | `node tools/render.mjs --page=labs/kinetic/index.html --data=labs/kinetic/milkshake-test.js --formats=shorts --fps=30 --snap=2.5,9.2` |
| `kinetic-editorial/` | *The Hidden Cost of Fast Food*, kinetic typography và flat SVG, 30 giây (chữ = lettering đồ hoạ theo brief) | — | `scripts/kinetic-editorial/demo.json`, `scripts/kinetic-editorial/brief.md` | Theo mục bên dưới |
| `zoning/` | bản đồ phân khu 2D + cảnh 3D (three.js) | — | `zoning/zones-*.js`, ảnh `zoning/assets/` | `node labs/zoning/tools/zoning-snap.mjs`, `node labs/zoning/tools/scene3d-snap.mjs` |
| `hue2026/` | sổ tay A5 HTML → PDF | `_skills/make-handbook-pdf` | `hue2026/handbook.html`, `scripts/hue-2026/` | `node labs/hue2026/export-pdf.mjs --snap=1,4` |

Ghi chú:
- Ảnh/thoại/nguồn thô của các dạng này vẫn ở thư mục chung theo tên dự án: `images/<ten>/`, `audio/<ten>/`, `source/<ten>/`, tài liệu ở `scripts/<ten>/`.
- Trang trong `labs/<ten>/` cách gốc repo 2 cấp: đường dẫn tới tài nguyên chung dùng `../../`.
- `documentary/profiles/documentary-channel/` + `scripts/documentary/jellyfish-ufo/` (kênh documentary chung, demo Jellyfish UFO) cũng là thử nghiệm, nhưng nằm cùng engine documentary vì là fixture kiểm tra engine.

## Kinetic editorial

Demo tiếng Anh có 4 cảnh bắt đầu tại 0, 7, 14 và 22 giây. Bản ngang 1920×1080 ở 30 fps có 900 khung. Chạy các lệnh ở gốc repo sau khi cài dependency.

```powershell
node labs/kinetic-editorial/tools/prepare-data.mjs
node tools/render.mjs --page=labs/kinetic-editorial/index.html --data=out/kinetic-editorial/demo-data.js --formats=landscape --fps=30 --out=out/kinetic-editorial --snap=1.5,4.4,8.4,12.5,16.5,20,23.2,25.6,29.8
```

Để xuất toàn bộ, chạy lệnh trên và bỏ `--snap`. File xuất là `out/kinetic-editorial/demo-data_landscape.mp4`.

Đặt VO tại `audio/kinetic-editorial/vo-01.wav` đến `vo-04.wav` rồi chạy lại `prepare-data.mjs`. Mỗi clip cần vừa khung thời gian của cảnh sau 0,32 giây delay. Ví dụ, cảnh 7 giây chứa tối đa 6,68 giây VO. Tool dùng `ffprobe` và Python có `faster-whisper` cho các clip hiện có. Có thể chọn model bằng `--model=small.en` và chọn Python bằng biến môi trường `DOC_PYTHON`. Với cảnh chưa có clip, tool ghi mốc ước lượng theo âm tiết vào `scripts/kinetic-editorial/words.json`. Các cảnh đó phát im lặng khi render.

Để xem và tua hình trong trình duyệt, chạy `node tools/serve.mjs` và mở `/labs/kinetic-editorial/index.html`.
