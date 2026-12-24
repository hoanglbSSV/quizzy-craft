---
name: make-impossible-hour
description: Làm tập video dài cho kênh "The Impossible Hour" (bí ẩn, thuyết âm mưu, what-if giả tưởng; ngôn ngữ theo tập) từ KỊCH BẢN người dùng dán vào - AI biên tập kịch bản cho người dùng duyệt, lập kế hoạch hình (ảnh/clip AI ít mà đủ + đồ hoạ động tự vẽ bằng code + chữ nhấn/chú thích bám từng từ), sinh danh sách thoại (tên file) và danh sách tư liệu (mô tả, từ khoá tìm, prompt AI), rồi dựng bằng engine documentary/ (căn từ whisper, compile, chụp thử, render 1920×1080 30fps). Dùng khi người dùng đưa kịch bản/ý tưởng tập mới của kênh, đưa file thoại/tư liệu đã chuẩn bị, hoặc muốn sửa/nâng cấp hình ảnh tập documentary.
argument-hint: <dán kịch bản tập mới | "đã có thoại/tư liệu" + scripts/impossible-hour/<tập> | sửa một đoạn>
---

# The Impossible Hour – từ kịch bản tới MP4 (engine `documentary/`)

Người dùng nói tiếng Việt; ngôn ngữ video theo tập (`language`). Kênh: chuyện bí ẩn / thuyết âm mưu / what-if – giữ chân người xem bằng **giọng đọc + kịch bản + hình luôn có chuyển động bám lời**. Nhận diện nền = profile `v2` (đen/đỏ, Barlow Condensed); **mỗi tập phải có biến tấu riêng** (khối `style` + motif hình) để kênh không bị đánh giá là đều đều/lặp. Brief kênh gốc (cũ, nhiều mục [ĐỀ XUẤT]): `scripts/impossible-hour/channel-brief.md`.

Phân vai: **AI** biên tập kịch bản, lập kế hoạch hình, viết đồ hoạ động, dựng. **Người dùng** duyệt kịch bản, tạo giọng đọc (TTS/thu) và tư liệu (tìm ảnh, tạo ảnh/clip AI) đúng tên file AI đưa ra.

## Quy trình (mỗi bước dừng ở chỗ ghi ⏸ để người dùng làm/duyệt)

**0. Nhận kịch bản.** Tạo `scripts/impossible-hour/<tập>/` (slug chữ thường-gạch ngang). Lưu nguyên văn vào `script-original.md`. Hỏi (một lượt, chỉ khi chưa rõ): ngôn ngữ/thị trường, độ dài mục tiêu, giọng (nam/nữ, tốc độ), có nhạc nền chưa.

**1. Biên tập → `script.md`.** Theo `planning.md` mục 1: chia cue `v01…` (1–3 câu, 5–15 giây), viết cho TTS đọc trơn, móc mở đầu, điểm lật mỗi 2–3 phút, cắt câu thừa, đánh dấu dữ kiện "⚠ cần kiểm tra" (không tự bịa/khẳng định). Đầu file: bảng thay đổi so với bản gốc + lý do. ⏸ **Chờ người dùng duyệt/sửa.**

**2. Kế hoạch hình → `episode.json` + `graphics/*.js`.** Theo `planning.md` mục 2–4: chọn motif + `style` riêng của tập, ngân sách tư liệu vừa phải, mỗi cue một nhịp hình (shot/đồ hoạ/chữ nhấn/chú thích, sự kiện mới mỗi 3–6 giây), mốc gắn vào từ (`"@từ"`). Ưu tiên module có sẵn (`documentary/graphics/README.md`); khái niệm riêng của tập → viết module mới trong `scripts/impossible-hour/<tập>/graphics/`. Mỗi asset có `brief` + (`search` hoặc `prompt`, clip thêm `motionPrompt`).
   Rồi chạy:
   - `node documentary/tools/doc.mjs lists <episode.json>` → `voice-list.md` (tên file + lời + bản liền để dán TTS) và `assets.md` (mô tả, từ khoá, prompt, shot dùng).
   - `node documentary/tools/doc.mjs compile <episode.json>` (preview: thiếu VO → thời lượng ước tính; thiếu ảnh → placeholder) và **chụp thử các shot đồ hoạ** để người dùng xem trước hướng hình (đồ hoạ không cần tư liệu).
   ⏸ **Giao người dùng**: đường dẫn `voice-list.md`, `assets.md`, ảnh chụp preview; nói rõ thư mục đặt file (`audio/documentary/<tập>/`, `images/documentary/<tập>/`).

**3. Người dùng tạo thoại + tư liệu**, đặt đúng tên. (Đổi đuôi mp3/wav/png/jpg được – báo AI để sửa `file` trong manifest.)

**4. Dựng.**
   1. `doc.mjs check <episode.json>` – file thiếu/sai tên, cập nhật `status: "ready"`.
   2. `doc.mjs align <episode.json>` – mốc từng từ bằng faster-whisper (CPU; lần đầu vài phút; cache theo file) → `words.json`. Làm lại mỗi khi đổi file thoại/lời.
   3. `doc.mjs compile <episode.json>` – xem dòng `Mốc "@từ" ƯỚC LƯỢNG`: phải rỗng sau align (từ nào whisper nghe khác chữ → đổi anchor sang từ gần đó).
   4. Chụp thử theo lệnh compile in ra (`--shots=s03,s04` để lọc). Soát: chữ tràn/đè, hiệu ứng rơi đúng từ, nhãn minh hoạ, vùng trống quá lâu. Sửa → compile → chụp lại. Xoá `out/documentary/<tập>/snap_*.png` khi xong.
   5. `--audio-only` nghe mix (VO rõ, nhạc hạ khi có lời, SFX thưa). Nháp `--limit=20 --fast` nếu cần duyệt chuyển động.
   6. Render đầy đủ: **người dùng tự chạy** – AI chỉ đưa lệnh (~5–8 phút cho mỗi 1,5 phút video), không tự render toàn bộ; AI chỉ render đoạn ngắn `--limit=N --fast` (N ≤ 30) khi cần soát chuyển động. Bản phát hành: `compile --final` sạch lỗi.

## Bất biến kỹ thuật (đừng phá khi sửa engine)
- **Chuẩn Graphic B-roll Kit cho tập mới tạo về sau (không sửa/render lại tập cũ đã dựng):** ưu tiên dùng 6 module trung lập kênh trong `documentary/graphics/` (`geo-map`, `terrain-tour`, `parallax-25d`, `compare-bars`, `timeline-band`, `stat-callout`) qua JSON config (`theme: "archival-dark"` hoặc `themeOverrides` riêng của tập). Cấm tự gõ tay polygon địa lý (> 8 cặp tọa độ), cấm khởi tạo `new THREE.WebGLRenderer()` bên ngoài `documentary/graphics/stage-3d.mjs`, cấm hộp KPI `border-left` dày / `backdrop-filter`; bắt buộc pass cổng `gfx-lint` trong `doc.mjs check/compile` (0 ERROR) trước khi render full.
- `renderAt(t)` / `update(S,t)` của module là hàm thuần của thời gian; không `fetch`, `Date`, random ngoài seed, `<video>.play()`/`<audio>` (clip được seek theo khung), không tải mạng khi render.
- Timeline từ VO đo thật; `range`/`at` là phần của file VO hoặc `"@từ"`; đổi VO → align + compile lại, không sửa giây bằng tay. Dữ liệu `out/documentary/<id>/<id>.js` sinh tự động.
- Sửa `documentary/player.js|player.css|doc.mjs|graphics/*` → compile + chụp lại `scripts/impossible-hour/_gfx-gallery/episode.json` (catalog), `fosa-demo`, `fosa-marianas` và catalog WeltKompass `scripts/weltkompass/_v2-gallery/episode.json` (skill `make-weltkompass`) để chắc không hỏng.
- Nhãn trung thực: ảnh `illustration/reconstruction` tự gắn nhãn; số ước lượng → `texts` kiểu `note`; thuyết âm mưu trình bày là "giả thuyết/người ta cho rằng", không dựng tài liệu giả trông như thật, không giả logo/bản tin thật. Tập giả tưởng (what-if) dùng `styleVersion: "v1"` (có nhãn "Fictional simulation", HUD) hoặc thêm `texts` note rõ ràng.

## Tài liệu kèm
- [footage-selection.md](../footage-selection.md) – quy tắc tìm & xử lý nguồn tư liệu (AI chủ động săn cảnh đắt cho Lớp 1: kiểm tra `assets/human_cleared/` nếu có, đổi từ khóa hành động/cận mặt EN+DE trên Wikimedia Commons/Pexels/Pixabay, duyệt 5–10 ứng viên cho Hook, ảnh thật siêu nét + motion nhanh khi thiếu video đẹp; Lớp 2 không lặp quá 2 lần/video; chỉ xuất `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]` sau khi vét cạn ≥ 3 bộ từ khóa).
- `planning.md` – biên tập kịch bản, nhịp hình, ngân sách tư liệu, motif/biến tấu theo tập, cách viết prompt, mẫu shot.
- `reference.md` – schema đầy đủ: các loại shot, `texts`, `callouts`, `camera`, `clip`, mốc `"@từ"`, transition/SFX/motion của profile v2, giới hạn.
- `documentary/graphics/README.md` – thư viện đồ hoạ động + API viết module.
- Mẫu chạy được: `scripts/impossible-hour/fosa-marianas-v2/` (**tập 1 đầy đủ 12:25, 98 shot, 8 module đồ hoạ động – mẫu chuẩn để copy**), `fosa-demo/` (90 giây đầu của nó), `_gfx-gallery/` (catalog không cần VO), `fosa-marianas/` (bản cũ toàn ảnh tĩnh, để so sánh).

## Báo cáo cuối mỗi bước
Bước 1: đường dẫn `script.md`, tóm tắt thay đổi, các dữ kiện ⚠. Bước 2: số file thoại / tư liệu (ảnh tìm, ảnh AI, clip AI) / đồ hoạ code, đường dẫn hai danh sách + ảnh preview, motif + style của tập. Bước 4: đã kiểm gì, còn thiếu gì, lệnh render.
Logo/nhận diện: các phương án ở `brand/options/` (chưa chốt; logo đang dùng `source/impossible-hour/fosa-marianas/source/logo.svg`). Handle/nhãn hiệu kênh chưa kiểm. Nhắc khai báo "altered/synthetic content" trên YouTube Studio khi có cảnh AI chân thực.
