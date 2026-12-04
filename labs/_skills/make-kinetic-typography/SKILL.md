---
name: make-kinetic-typography
description: Làm video kinetic typography "chữ xếp thành hình" (kiểu chữ tạo thành cái ly, logo, chân dung…) bằng cách ĐỒ LẠI một ảnh typographic có sẵn - tách từng chữ cái thành layer riêng (SVG nhiều layer cho Illustrator + PNG từng layer cho After Effects + manifest), rồi animate (thả chữ lần lượt, sóng…) và render MP4. Dùng khi người dùng đưa ảnh/bản vẽ chữ xếp hình và muốn tách layer hoặc làm hiệu ứng chữ chuyển động theo hình đó. KHÔNG dùng để tự thiết kế hình chữ mới từ font (đã thử, không đạt).
argument-hint: <ảnh typographic nguồn (càng lớn càng tốt) + (tùy chọn) kịch bản, nhạc, tỉ lệ 9:16 / 16:9>
---

# Kinetic typography: đồ ảnh → layer → hiệu ứng (`labs/kinetic/`)

Mẫu: ly milkshake "Sidewalk Cafe has the best milkshakes in town" (ảnh tham chiếu **chỉ để thử**; bản quyền thuộc tác giả — video thương mại phải thay chữ/hình riêng). Quy ước chung: skill `new-video-format`.

## Bài học (đừng lặp lại)
- **Không dựng hình bằng font + uốn khung** (`labs/kinetic/build-shape-words.mjs`, giữ để tham khảo): chữ không bao giờ khớp nét/độ phủ của ảnh gốc. Yêu cầu "đồ lại" nghĩa là khớp ảnh gốc → **dò đường viền từ ảnh**.
- Ảnh càng lớn càng sát. Ảnh 347×487 vẫn đồ được (mép mềm); 424×600 tốt hơn. Xin ảnh lớn/PNG/vector gốc nếu có.

## Quy trình
1. **Đặt ảnh nguồn** vào `labs/kinetic/ref/`. Xem ảnh, ghi vùng cần loại (băng rôn, logo, viền): tham số `EX_TOP`/`EX_BOT` (px ảnh gốc).
2. **Tách mảng** (phóng 4×, mỗi mảng sáng liền nhau = 1 chữ/chi tiết; chia lớp màu sáng/đỏ-tối để cherry không dính chữ):
   `node labs/kinetic/trace-ref.mjs <ảnh> <ngưỡng=150> labs/kinetic/out/trace-<tên>.json <EX_TOP> <EX_BOT>`
   Nền xanh (r thấp) – nếu ảnh khác tông (nền sáng, chữ tối) phải đổi quy tắc trường giá trị trong `trace-ref.mjs`.
3. **Đánh số + xem**: `node labs/kinetic/build-layers.mjs labs/kinetic/out/trace-<tên>.json` → `labs/kinetic/out/layers/labels.png`. **Đọc ảnh đánh số (Read), phóng to vùng chữ nhỏ/dính** (ffmpeg crop) rồi viết `labs/kinetic/out/names-hq.json` (`{"id":["NHÓM","TÊN"]}`). Chữ dính nhau/bị cắt đôi: ghi chú, báo người dùng, không bịa.
4. **Xuất layer**: `node labs/kinetic/build-layers.mjs --png` → trong `labs/kinetic/out/layers/`:
   - `milkshake-layers.svg` — mỗi nhóm `<g id>` = 1 layer (Illustrator; nếu thành group thì Release to Layers), mỗi chữ = 1 path có id; đường viền đã làm trơn
   - `png/<NHÓM_TÊN>.png` — nền trong suốt, **cùng kích thước khung** (xếp chồng đúng vị trí trong After Effects/Premiere); `BACKGROUND.png`
   - `manifest.json` (tên, nhóm, tâm, bbox, màu) · `labels.png` · `preview.png`
   Không xuất được `.ai` (cần Illustrator).
5. **Animate**: `node labs/kinetic/make-page-data.mjs` (đóng gói path vào `labs/kinetic/assets/milkshake-layers-data.js`) → trang `labs/kinetic/index.html` + `app.js` (hàm thuần `renderAt(t)`, đúng hợp đồng `render.mjs`) + dữ liệu `labs/kinetic/milkshake-test.js` (thứ tự, nhịp, thời gian rơi, sóng). Trang dùng **path vector**, không dùng PNG (53 PNG khung đầy ≈ 860MB giải nén).
6. **Chụp thử trước**: `node tools/render.mjs --page=labs/kinetic/index.html --data=labs/kinetic/milkshake-test.js --formats=shorts --fps=30 --out=out/kinetic --snap=1,2.5,4.5,6.5,8.2,9.2,11` → xem, rồi **xoá `out/kinetic/snap_*.png`**.
7. **Render** (đoạn 12s ≈ 35s; vẫn chỉ chạy khi người dùng cần): bỏ `--snap`, thêm `--crf=18` → `out/kinetic/milkshake-test_shorts.mp4`.

## Điểm gắn cứng vào mẫu milkshake (đổi khi làm hình khác)
- `names-hq.json`, `order` trong `milkshake-test.js`, tên layer trong `fastFrom` (ống hút, cherry).
- `build-layers.mjs`: nối cuống cherry từ các đoạn tối (`color[0]<140`, `bbox[3]<110`) và tìm thân cherry theo màu đỏ; ảnh khác thì bỏ/đổi đoạn này.
- `app.js`: `SIZE` (k, cy) căn hình giữa khung cho 9:16 và 16:9 (bản ngang chưa chụp thử); hiệu ứng rơi/nảy/sóng nằm trong `place()`.

## Quy tắc
- Hiệu ứng là hàm thuần của thời gian; không `Math.random` (dùng PRNG có seed như `rng()` trong `app.js`); không fetch.
- Audio mặc định không có (`__quizAudio()` trả `null`). Có nhạc/SFX thì khai trong `QUIZ_DATA.audio` (schema `new-video-format`).
- Báo cáo cuối: file layer + cách dùng từng loại, chữ dính/chưa chắc cách ghép, lệnh chụp thử/render, điểm cần người dùng xác nhận (bản quyền ảnh nguồn, ảnh lớn hơn, nhạc/thoại).

## Biến thể: ảnh nền trắng + chữ đen/đỏ, kim quay + zoom (mẫu đồng hồ huyết áp `labs/kinetic/bp-*`)
- Ảnh: `labs/kinetic/ref/bp-gauge.png` (2730×1536, nền trắng). `node labs/kinetic/bp-segment.mjs` → tách **kim (NEEDLE, lấp cả chữ trắng bên trong, quay quanh chốt)** + ~350 mảng PNG alpha (nhóm DIAL_ARC/TICK/NUM, RING_TEXT, SPEED_LEFT, BURST, BIGNUM, FOOTER_*) vào `labs/kinetic/out/bp/layers/`, kèm `assets/bp-layers-data.js`, `out/bp/groups.png` (tô màu theo nhóm), `recomposed.png` (ghép lại để so với ảnh gốc). Hằng số đo tay (chốt `HUB`, đầu kim `TIP`, tâm mặt `DC`, ngưỡng nhóm) nằm đầu file → đổi khi dùng ảnh khác.
- Trang `labs/kinetic/bp.html` + `bp-app.js` + dữ liệu `bp-gauge.js` (chỉ 16:9). Dùng PNG gốc nên zoom tối đa ≈1.4× (không mờ). Vạch chia/số hiện khi kim quét qua góc của chúng; cung lộ bằng mặt nạ conic; nhãn bị kim che một phần (`touch`) hiện sau khi kim dừng.
- Chụp thử: `node tools/render.mjs --page=labs/kinetic/bp.html --data=labs/kinetic/bp-gauge.js --formats=landscape --fps=30 --out=out/kinetic --snap=1.2,3.4,4.6,10.5`; render: bỏ `--snap`, thêm `--crf=18`.
