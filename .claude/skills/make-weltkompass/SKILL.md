---
name: make-weltkompass
description: Biên tập, kiểm nguồn và dựng phim tài liệu địa lý tiếng Đức cho WeltKompass v2, gồm tập dài và Shorts. Dùng cho dàn ý, kịch bản, voice-list, B-roll Pixabay, ảnh Commons, bản đồ và địa hình 3D, hoặc sửa tập đã dựng bằng engine documentary/.
argument-hint: <brief hoặc dàn ý | viết/rà script.md hoặc voice-list.md | đã có VO/B-roll | sửa hình>
---

# WeltKompass – từ brief tới MP4 (engine `documentary/`, profile `weltkompass/v2`)

Người dùng nói tiếng Việt. Lời bình dùng **Hochdeutsch (`de-DE`), xưng `du`**. Đặt `language: "de-DE"` trong manifest tập mới. Kênh kể chuyện địa lý, thiên nhiên và xã hội của một nước/vùng. Nhận diện navy `#122237` + kem + cam `#FF6B00`, logo/banner ở `brand/weltkompass/`.

Giọng mặc định đã chốt cho WeltKompass là **Joerg – Expressive German Narrator**, đọc từ [`scripts/weltkompass/voice.json`](../../../scripts/weltkompass/voice.json). Yêu cầu chọn giọng mới của người dùng được ưu tiên.

**Với Shorts:** dùng [chuẩn dựng Shorts](../shorts-production.md) cho nhạc, SFX, khoảng nghỉ, footage và ảnh chủ đạo. Các bước chia chương và ngân sách hình dưới đây dành cho tập dài. Short dùng bố cục dọc của engine `documentary/`. Dùng giọng người dùng đã chọn. Khi được giao tự chọn, chọn giọng Hochdeutsch phù hợp tập và kiểm phát âm địa danh. Xem [Short Nhật–Đức](../../../scripts/weltkompass/japan-deutschland/README.md) cho Short có timeline riêng, hoặc [bộ Shorts Japan](../../../scripts/weltkompass/japan/shorts.md) khi cắt từ tập dài. Với bản đồ làm hình chính, ưu tiên nền ảnh vệ tinh hoặc địa hình có nguồn, giữ đúng phép chiếu và tỷ lệ khi so sánh diện tích.

- **SFX bám hành động.** Gắn `whoosh`, `pop`, `ding`, `thud`, `tick`, `bloop` hoặc `riser` vào chỗ đổi bản đồ/cảnh đáng nhấn, số liệu hay từ chỉ hành động. Agent tự chọn và tải âm từ Pixabay Sound Effects theo [quy trình lấy SFX](../shorts-production.md#lấy-sfx-từ-pixabay), rồi chuẩn bị WAV cho các thẻ đã dùng. Đưa thẻ vào timeline `shortsBeats`, căn mốc từ trên VO đã xử lý khoảng nghỉ, giữ các SFX có thẻ cách nhau ít nhất 1,2 giây và trộn WAV thấp hơn RMS lời 16–18 dB.
- **Nhịp ngắt trước câu chốt.** Lên 1–2 `[COMEDY_DROP]` trước câu hài khô hoặc phát hiện quan trọng. BGM im khoảng 0,4 giây với fade mềm, rồi punch-in 115% hoặc hiện callout đúng từ chốt. Chỉ thêm `record_scratch` hoặc `bloop` nếu hợp tông. Đối chiếu [schema và tên WAV](../shorts-production.md#schema-timeline-shortsbeats).

**Khi viết hoặc rà `script.md` hay `voice-list.md` cho tập dài, đọc và áp dụng [quy tắc viết kịch bản v2](writing.md).** Duyệt cấu trúc và lời ở bước 1, rồi kiểm lại văn bản thực tế dùng để tạo VO ở bước 2, kể cả khi chỉ sửa lời hoặc danh sách thoại.

**Tập 1** bản v1 (`scripts/documentary/iceland-45-fakten/`) đã phát hành – giữ nguyên làm mẫu kiểm nguồn (`sources.md`, `fact-check.md`), giọng ElevenLabs (`elevenlabs.md`), VO theo chương. **Bản dựng lại theo v2**: `scripts/weltkompass/iceland-45-fakten-v2/` (dùng lại VO + words.json của v1; kế hoạch hình trong `tools/build-manifest.py` → sinh `episode.json`, đừng sửa tay). Mọi tập v2: `channelId: "weltkompass"`, `styleVersion: "v2"`.

Phân vai: **AI** biên tập + kiểm nguồn, kế hoạch hình, **chủ động săn + chấm điểm + tải tư liệu** (kiểm tra `assets/human_cleared/` nếu có sẵn; tìm trên Pixabay bằng `pixabay.mjs` với `PIXABAY_API_KEY` trong `.env`, Pexels, Wikimedia Commons bằng từ khóa hành động/cận mặt EN+DE; hoặc ảnh thật siêu nét + motion nhanh cho Shorts), viết/ghép đồ hoạ, dựng, kiểm. **Người dùng** duyệt lời, thu/tạo VO, duyệt ảnh chụp, chỉ bổ sung clip Lớp 1 mà AI đã vét cạn ≥ 3 bộ từ khóa vẫn không có, chạy render đầy đủ.

## Ngân sách hình v2 (compile `--final` báo LỖI nếu sai – `profile.budget` trong `documentary/profiles/weltkompass/v2.json`)
| Nhóm | Tỉ lệ thời lượng | Gồm |
|---|---|---|
| B-roll video | 55–65 % | shot `clip`, `wk-chapter` (thẻ chương trên clip) |
| Đồ hoạ động + 3D | 20–25 % | `wk-terrain-<vùng>`, `wk-big-stat`, `kinetic-atlas` (≤ 8/tập), `document` (`highlight:"scan"`), `map`, `timeline` |
| Ảnh tĩnh | 15–20 % | **chỉ** `wk-photo-card` (ảnh Commons trong khung, trên nền B-roll) |
Thêm: không ảnh tĩnh toàn khung (`kind:"still"`), mỗi ảnh/tư liệu dùng **1 lần** (trừ logo/banner); clip B-roll dài được **chia đoạn** cho tối đa 4 shot (`clipFrom` không chồng nhau, cách ≥ 1 s, hai shot cùng clip cách nhau ≥ 3 shot – `budget.clipSegments`), `kinetic-atlas`/`wk-big-stat` không hai shot liền, `wk-photo-card`/`wk-big-stat`/`wk-chapter` phải có `bg` là clip, clip ≥ 1920×1080, ảnh ≥ 1600 px cạnh dài, shot 4–6 giây (cảnh báo > 8 giây). Chi tiết + công thức shot: `reference.md`.

## Quy trình (dừng ở ⏸ để người dùng làm/duyệt)

**0. Nhận brief.** Tạo `scripts/weltkompass/<tập>/` (slug chữ thường và gạch ngang, ví dụ `namibia`), lưu nguyên văn `script-original.md`. Chốt nghịch lý trung tâm, thời lượng và đối tượng của câu chuyện từ brief. Với tập có sẵn, đọc README hoặc ghi chú bàn giao trước khi sửa.

**1. Lời Đức + nguồn → `script.md`, `sources.md`.** Lên dàn ý với một nghịch lý trung tâm và 4–6 chương chuyên sâu. Dự trù 30–45 giây cho `v001`–`v007` và 3–4 phút cho mỗi chương chính. Viết hai câu liền mạch mỗi cue. Ghi nguồn đáng tin cho từng dữ kiện trong `sources.md` và `sources{}` của manifest, ưu tiên cơ quan thống kê, viện và tài liệu gốc. Đánh dấu "⚠ cần kiểm tra" cho dữ kiện chưa xác minh. Rà lời theo [các tiêu chí duyệt kịch bản](writing.md#kiểm-tra-trước-khi-duyệt-và-giao-vo). ⏸ **Chờ duyệt.**

**2. Kế hoạch hình → `episode.json`** (mẫu cấu trúc: `scripts/weltkompass/_v2-gallery/episode.json`).
   - Lập **micro-shot 4–6 giây** theo nhịp câu và chia đoạn bằng `range` theo từ (`[0,"@Wort"]`, `["@Wort",1]`). Cue ngắn ở hook có thể đi với một shot. Gán nhóm theo bảng trên và ước tính tỉ lệ ngay khi lập.
   - **B-roll (AI tự lấy từ Pixabay):** (a) gom ứng viên `node documentary/tools/pixabay.mjs search <ep> "<từ khoá EN>" …` → `broll-pool.json` (đã lọc: ngang ≥ 1920×1080, không clip AI); (b) `pixabay.mjs sheet <ep> --q="<từ khoá>" [--tag=<regex>]` → tờ ảnh thu nhỏ `out/broll-cache/<tập>/sheet-NN.jpg`, **AI nhìn từng tờ**, ghi mô tả ngắn vào `broll-pool-notes.json` (`"x …"` = loại: logo, cờ, tiền nước khác, sai địa điểm, sở thú); (c) gán id Pixabay cho shot (asset `v-px<id>`, file `images/documentary/<tập>/broll/px<id>.mp4`, khối `broll: { query, mustShow, pixabay:<id>, match }`) – cảnh nói rõ Iceland/địa danh chỉ dùng clip gắn tag đúng nước; cảnh khái niệm (sách, siêu thị, đồng hồ) được dùng clip chung không nhận diện nơi chốn. Kho Pixabay hẹp (Iceland ≈ 300 clip, gần như toàn thiên nhiên) → chia đoạn clip dài, đổi shot thiếu hình sang `wk-photo-card`/đồ hoạ. Tập nhiều shot: viết kế hoạch thành script sinh manifest (mẫu `scripts/weltkompass/iceland-45-fakten-v2/tools/build-manifest.py`: cắt shot theo từ whisper, tự chia đoạn clip, tự tách shot B-roll > 8 s, in tỉ lệ ngân sách).
   - **Ảnh Commons:** cảnh lịch sử/đặc thù (nhân vật, tài liệu, công trình cũ) → `commons.json` + `wk-photo-card` (ảnh) hoặc `document` (bản thảo/văn bản, `highlight:"scan"`).
   - **3D:** địa điểm/hành trình → wrapper `graphics/wk-terrain-<vùng>.mjs` + DEM của vùng (xem `reference.md` mục Địa hình). Các shot 3D trong cả tập là **một chuyến bay nối tiếp**: shot sau bắt đầu đúng chỗ shot trước dừng, nên sắp `to` theo thứ tự địa lý hợp lý.
   - Shot mở mỗi chương: `wk-chapter` + `chapterMark` (→ `timestamps.txt`); `introMark` ở cấp manifest nếu cần tên mốc 0:00 khác "Intro".
   Rồi chạy:
   - `node documentary/tools/doc.mjs lists <episode.json>` → `voice-list.md`, `assets.md`, **`broll-shotlist.md`** (shot, lời Đức, id Pixabay đã chọn hoặc từ khoá để tự tìm, phải thấy/tránh, độ dài tối thiểu, đường dẫn lưu).
   - Hoàn thiện `voice-list.md` sau lần chạy `lists` cuối trước khi giao VO. Đối chiếu lời với `script.md` và `voice[].text`, thêm dòng **Phát âm** ở đầu từng khối có địa danh nước ngoài, rồi kiểm đúng phần văn bản sẽ dán vào ElevenLabs. `lists` ghi đè danh sách thoại khi chạy lại.
   - `node documentary/tools/doc.mjs compile <episode.json>` (preview: thiếu VO → thời lượng ước tính, thiếu file → placeholder) – đọc khối **Ngân sách hình** in ra; chụp thử các shot đồ hoạ/3D.
   ⏸ **Giao người dùng**: đường dẫn ba danh sách, ảnh chụp, tỉ lệ ngân sách dự kiến.

**3. Chuẩn bị** – VO (người dùng): file cue đúng tên trong `audio/documentary/<tập>/` (nếu người dùng xuất theo chương, AI cắt thành cue bằng whisper – tập 1 làm vậy với `audio/documentary/iceland-45-fakten/chapters/`). B-roll (AI): `node documentary/tools/pixabay.mjs fetch <ep>` tải mọi asset có `broll.pixabay` (bản nhỏ nhất ≥ 1920×1080, tự ghi `broll/sources.txt`); clip nào Pixabay không có → báo người dùng tự tải (Pexels…) đúng tên file theo `broll-shotlist.md`. Ảnh Commons (AI): `python documentary/tools/fetch-commons.py <episode.json> --discover "<từ khoá>"` → chọn ứng viên vào `commons.json` → chạy không `--discover` để tải; Wikimedia chỉ cho khổ ảnh thu nhỏ chuẩn (… 1280, 1920, 3840) – khổ 2560 dễ bị chặn 429, dùng `--width 1920` khi bị chặn.

**4. Nạp + dựng.**
   1. `node documentary/tools/broll.mjs ingest <episode.json>` – báo clip thiếu/nhỏ/dọc, chuẩn hoá 1920×1080 H.264 không tiếng (bản gốc vào `broll/_orig/`), ghi `broll-report.md`. Clip thiếu/hỏng → báo người dùng tải lại theo shotlist.
   2. `doc.mjs check <episode.json>` → `doc.mjs align <episode.json>` (whisper, mốc từng từ → `words.json`) → `doc.mjs compile <episode.json>`: dòng `Mốc "@từ" ƯỚC LƯỢNG` phải rỗng; clip ngắn hơn shot → đổi clip hoặc tách shot.
   3. Chụp thử theo lệnh compile in ra (`--shots=s012,s013` để lọc). Soát như designer: một điểm nhấn mỗi khung, chữ trên scrim, không đè nguồn/nhãn, B-roll đúng nội dung lời (AI nhìn ảnh chụp – thay cho bước Vision tự động), 3D không giật/không reset. Sửa → compile → chụp lại. Xoá `out/documentary/<tập>/snap_*.png` khi xong.
   4. `--audio-only` nghe mix; nháp chuyển động `--limit=N --fast` (N ≤ 30) nếu cần.

**5. Bản final.** `doc.mjs check <ep> --final` → `doc.mjs compile <ep> --final` (lỗi ngân sách/thiếu file phải sửa hết; ghi `out/documentary/<tập>/timestamps.txt`) → `python documentary/tools/prepare-render.py <episodeId>` (ghép VO thành một track liền → `out/documentary/<tập>/final/<tập>.js`). **Đưa lệnh render cho người dùng tự chạy**:
   `node tools/render.mjs --page=documentary/index.html --data=out/documentary/<tập>/final/<tập>.js --formats=landscape --fps=30 --out=out/documentary/<tập>/final --crf=18`
   (`render.mjs` từ chối dữ liệu preview khi render đầy đủ – đó là chủ đích.)

**6. Đăng.** Skill `youtube-metadata` (dán `timestamps.txt` vào mô tả; credit Commons từ `source/documentary/<tập>/commons-index.json`, link Pixabay/Pexels từ `broll-report.md`).

## Quy tắc riêng kênh
- **Chọn footage chủ động & phân tầng 2 lớp:** Tuân thủ [quy tắc tìm & xử lý nguồn tư liệu](../footage-selection.md): AI chủ động săn cảnh đắt cho Lớp 1 (Hook 0:00–0:05 với Shorts, mở đầu/mở chương/cao trào và địa điểm đích danh) — ưu tiên `assets/human_cleared/` nếu đã có sẵn (cắt 2–4s cho Shorts / 3–6s cho bản dài, tắt tiếng gốc, crop đúng khung, zoom nhẹ), đổi từ khóa hành động/cận mặt/hiện tượng cả EN và DE trên Wikimedia Commons/Pexels/Pixabay, chấm 5–10 ứng viên cho Hook, dùng ảnh thật siêu nét kèm chuyển động nhanh (1,5–2s) cho Shorts thay vì stock nhạt. Lớp 2 ưu tiên khung dọc (Shorts) hoặc ngang ≥ 1920×1080 (bản dài), không lặp cùng 1 clip quá 2 lần trong 1 video. Chỉ xuất `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]` sau khi đã thử ít nhất 3 bộ từ khóa hành động trên cả Pexels, Pixabay, Wikimedia Commons và phương án ảnh thật.
- **Nhạc nền sạch Content ID & đúng vibe kênh:** Không dùng lại `bearstockmusic-clear-thinking-587756.mp3` (*Clear Thinking*) cho tập mới vì đã bị YouTube Content ID claim; dùng nhạc sạch từ YouTube Audio Library, Pixabay không gắn nhãn Content ID (`hasYoutubeContentId: false`, lưu kèm License Certificate) hoặc bài đã kiểm chứng trong kho (`audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3` dành riêng cho **WeltKompass**). **Lưu ý khi dùng chung engine `documentary/` + profile `weltkompass/v2` cho kênh khác (vd. `Tiefenblick Doku`):** bắt buộc đọc `scripts/<kênh>/README.md` và dùng kho nhạc nền đúng chủ đề kênh đó (`audio/tiefenblick-doku/`), không mượn nhạc địa lý nhẹ của WeltKompass.
- Dữ kiện: số khớp lời đọc và nguồn; số ước lượng/làm tròn → "rund", "etwa" trong lời + `texts` note nếu cần. Mô hình minh hoạ (mặt cắt, sơ đồ) có nhãn "Illustration · nicht maßstabsgetreu".
- Ảnh Commons chỉ nhận CC BY / CC BY-SA / CC0 / Public domain, credit hiện trong khung (`Foto: …`). Pixabay/Pexels: giấy phép của nền tảng, không bắt buộc ghi công nhưng vẫn lưu link nguồn (`broll/sources.txt` → `broll-report.md`). Không hứa chắc chuyện bản quyền; footage có logo/thương hiệu/cờ/tiền nước khác/người nhận diện được → loại khi xem tờ ảnh.
- Không dùng ảnh/clip AI giả làm cảnh thật. Nếu buộc phải dùng minh hoạ AI → nhãn "KI-Illustration" + nhắc khai báo "altered/synthetic content" trên YouTube Studio.
- **Chuẩn Graphic B-roll Kit (chỉ áp cho tập mới tạo về sau — không sửa/render lại các tập cũ đã đăng/lên lịch):**
  - Bắt buộc ưu tiên 6 module chuẩn trong `documentary/graphics/` (`geo-map`, `terrain-tour`, `parallax-25d`, `compare-bars`, `timeline-band`, `stat-callout`) qua JSON config (`theme: "atlas-editorial"`, hoặc `archival-dark` chỉ cho cảnh hầm/đêm; hỗ trợ `safeZone: "shorts"` cho 9:16).
  - **Cấm tuyệt đối** tự gõ tay polygon bản đồ/đường bờ biển (> 8 cặp tọa độ), tạo `new THREE.WebGLRenderer()` rời bên ngoài `documentary/graphics/stage-3d.mjs`, dùng hộp thẻ KPI `border-left` dày / `backdrop-filter`, hoặc lặp chuỗi nguồn trên cùng 1 khung.
  - Địa hình 3D tập mới tải kèm ảnh vệ tinh thật bằng `python documentary/tools/fetch-satellite.py --dem <dem.json> --out <sat.jpg>` và nạp qua `media.satellite`.
  - Mọi tập mới phải pass `node documentary/tools/gfx-lint.mjs <thư mục tập> --strict` (và cổng `gfx-lint` tích hợp sẵn trong `doc.mjs check/compile`) với **0 ERROR** trước khi render full.
- Thư viện đồ hoạ v2 nằm ở `documentary/profiles/weltkompass/graphics/`; module mới chỉ một tập dùng → `scripts/weltkompass/<tập>/graphics/`. Sửa thư viện v2/engine → compile + chụp lại `scripts/weltkompass/_v2-gallery/episode.json` và catalog/tập mẫu của `make-impossible-hour` (dùng chung engine).
- Bất biến engine (giống `make-impossible-hour`): module là hàm thuần của thời gian, không mạng/`Date`/random ngoài seed khi render; timeline từ VO đo thật, đổi VO → align + compile lại.

## Tài liệu kèm
- [writing.md](writing.md) – chuẩn kể chuyện, lời Đức, cue, TTS và ví dụ biên tập. Đọc khi làm hoặc rà kịch bản và danh sách thoại.
- `reference.md` – profile v2, ngân sách, schema asset B-roll/Commons, công thức từng module (params + JSON mẫu), địa hình 3D/DEM, đường dẫn.
- `.claude/skills/make-impossible-hour/reference.md` – schema chung của engine: loại shot, `range`/`"@từ"`, `texts`, `callouts`, `camera`, transition/SFX.
- `documentary/graphics/README.md` – API viết module (`A`, `A.shots`, `A.media`, nền video).
- Mẫu: `scripts/weltkompass/_v2-gallery/` (catalog v2 chạy được không cần VO – copy cấu trúc từ đây), `scripts/documentary/iceland-45-fakten/` (tập 1 v1: kiểm nguồn, VO chương, render final).

## Báo cáo cuối mỗi bước
Bước 1 ghi đường dẫn `script.md`, nghịch lý trung tâm, số chương, độ dài hook ước tính, số từ, số cue và các dữ kiện ⚠. Bước 2 ghi số shot theo nhóm, tỉ lệ ngân sách dự kiến, số clip cần tải, số ảnh Commons, module 3D/đồ hoạ, đường dẫn ba danh sách và ảnh chụp. Bước 4–5 ghi kết quả ingest, ngân sách thật, các mục đã soát, phần còn thiếu và lệnh render.
