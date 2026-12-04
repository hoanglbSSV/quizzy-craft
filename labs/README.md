# labs/ — các dạng video thử nghiệm (demo, chưa hoàn thiện)

Những dạng ở đây đã dựng thử 1 lần, **chưa được chỉnh thành sản phẩm hoàn chỉnh**. Code vẫn chạy được (đã chụp thử sau khi chuyển vào `labs/`), nhưng skill của chúng nằm ở `labs/_skills/` nên Claude không tự gọi. Muốn làm nghiêm túc dạng nào: chuyển thư mục ra ngoài cạnh các mảng chính, đưa skill về `.claude/skills/` và viết lại cho đúng.

Mảng chính (ngoài `labs/`): `quiz/` (skill `make-quiz`), `promo/` (skill `make-promo-motion`), `documentary/` cho The Impossible Hour (skill `make-impossible-hour`).

| Thư mục | Dạng | Skill lưu trữ | Mẫu / dữ liệu | Chụp thử nhanh |
|---|---|---|---|---|
| `story-clip/` | kể chuyện từ ảnh + clip AI (mẫu "What If Minecraft Came to Life?"), 24fps | `_skills/make-story-clip-video` | `story-clip/videos/minecraft-real-world.js`, `scripts/minecraft-real-world/` | `node tools/render.mjs --page=labs/story-clip/index.html --data=labs/story-clip/videos/minecraft-real-world.js --fps=24 --formats=landscape --snap=20,48.8` |
| `music/` | music visualizer + lời đồng bộ, 1080p60, renderer riêng | `_skills/make-music-visualizer` | `music/data/violent-storm/`, `scripts/music-visualizer/` | `node labs/music/tools/render.mjs --snap=1,36.5` |
| `mv/` | MV dựng từ nhiều short AI + nhạc (Python + ffmpeg) | — | `mv/itachi/README.md`, `mv/MV_1/`, `mv/NEON_REIGN/` | `cd labs/mv/itachi && python build-mv.py --preview` |
| `apartment/` | video dọc giới thiệu căn hộ từ ảnh thật (KLK Develop) | `_skills/make-apartment-short` | `apartment/videos/klk-458-demo.js`, `scripts/apartment/` | `node tools/render.mjs --page=labs/apartment/index.html --data=labs/apartment/videos/klk-458-demo.js --formats=shorts --fps=30 --snap=3,20` |
| `invite/` | thiệp cưới động 9:16 | `_skills/make-wedding-invite` | `invite/invite-demo.js`, `scripts/wedding-invite/` | `node tools/render.mjs --page=labs/invite/index.html --data=labs/invite/invite-demo.js --formats=shorts --fps=30 --snap=3,14` |
| `kinetic/` | kinetic typography "chữ xếp thành hình" | `_skills/make-kinetic-typography` | `kinetic/milkshake-test.js`, `kinetic/bp.html`, video tham khảo `kinetic/ref/` | `node tools/render.mjs --page=labs/kinetic/index.html --data=labs/kinetic/milkshake-test.js --formats=shorts --fps=30 --snap=2.5,9.2` |
| `zoning/` | bản đồ phân khu 2D + cảnh 3D (three.js) | — | `zoning/zones-*.js`, ảnh `zoning/assets/` | `node labs/zoning/tools/zoning-snap.mjs`, `node labs/zoning/tools/scene3d-snap.mjs` |
| `hue2026/` | sổ tay A5 HTML → PDF | `_skills/make-handbook-pdf` | `hue2026/handbook.html`, `scripts/hue-2026/` | `node labs/hue2026/export-pdf.mjs --snap=1,4` |

Ghi chú:
- Ảnh/thoại/nguồn thô của các dạng này vẫn ở thư mục chung theo tên dự án: `images/<ten>/`, `audio/<ten>/`, `source/<ten>/`, tài liệu ở `scripts/<ten>/`.
- Trang trong `labs/<ten>/` cách gốc repo 2 cấp: đường dẫn tới tài nguyên chung dùng `../../`.
- `documentary/profiles/documentary-channel/` + `scripts/documentary/jellyfish-ufo/` (kênh documentary chung, demo Jellyfish UFO) cũng là thử nghiệm, nhưng nằm cùng engine documentary vì là fixture kiểm tra engine.
