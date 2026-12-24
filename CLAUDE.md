# Dự án: Video HTML → MP4 (kênh quiz trẻ em, quảng cáo/TVC, kênh The Impossible Hour, kênh WeltKompass)

Video dựng bằng HTML/CSS/JS rồi render tự động ra MP4 qua Puppeteer + ffmpeg (đồng hồ ảo → render xác định). Người dùng nói tiếng Việt.
Các mảng chính nằm trong bảng bên dưới. Các dạng thử nghiệm nằm trong `labs/`.

## Khi người dùng mô tả ý tưởng / đưa brief / kịch bản video
→ Rõ mảng thì gọi thẳng skill của mảng đó; chưa rõ thì gọi **new-video-format** (chọn mảng, hoặc hướng dẫn dựng dạng mới theo hợp đồng render chung).
Không sửa video/dữ liệu mẫu: mỗi video mới là một file/thư mục riêng. Không chép nội dung skill vào file này.

## Mảng chính
| Skill | Mảng | Thư mục |
|---|---|---|
| `make-quiz` | quiz trẻ em, nội dung tiếng Anh: emoji → lật thẻ (Shorts + ngang, 60fps), ảnh zoom A/B/C, mixed (nhân vật / ô khác / trí nhớ) | trang `quiz/` (`index.html`, `zoom.html`, `mixed/`), dữ liệu `videos/*.js` (mẫu `videos/quiz-data.js`), tài liệu `scripts/minecraft-*/`, `scripts/channel/` |
| `make-promo-motion` | quảng cáo / TVC / launch video motion graphic (GSAP, VO, nhạc khớp phách), thường tiếng Việt | `promo/<ten>/`: `promo/xlink/` (trạng thái: `source/xlink-hrm/XLINK_video_brief.md` mục 11), `promo/mobiwifi/` (trạng thái: `promo/mobiwifi/README.md`, tài liệu `scripts/mobiwifi-5g/`), `promo/fast-food/` (kinetic typography, trạng thái: `scripts/fast-food/README.md`), `promo/thuan-chay/` (performance ads dọc, đồng bộ theo whisper + ghép outro gốc bằng xfade, trạng thái: `scripts/thuan-chay/README.md`) |
| `make-impossible-hour` | kênh The Impossible Hour (bí ẩn / âm mưu / what-if): từ kịch bản → AI biên tập + kế hoạch hình + danh sách thoại/tư liệu → người dùng tạo VO/ảnh/clip → dựng bằng engine `documentary/` (đồ hoạ động code, chữ nhấn/chú thích căn theo từng từ bằng whisper) | engine `documentary/` (thư viện đồ hoạ `documentary/graphics/`), tập `scripts/impossible-hour/<tập>/` (mẫu `fosa-demo/`, catalog `_gfx-gallery/`, brief kênh `channel-brief.md`), nguồn `source/impossible-hour/`, ảnh/thoại `images|audio/documentary/<tập>/`, logo `brand/options/` |
| `make-weltkompass` | kênh WeltKompass (phim tài liệu địa lý tiếng Đức), từ tập 2: kịch bản + nguồn → micro-shot 4–6 s theo ngân sách hình v2 (B-roll 55–65 % / đồ hoạ + 3D 20–25 % / ảnh Commons trong khung 15–20 %, compile `--final` chặn nếu sai) → AI tìm/xem/tải B-roll Pixabay (`pixabay.mjs`, key trong `.env`) → `broll.mjs ingest` → dựng bằng engine `documentary/` *(cũng dùng chung engine/profile v2 cho kênh **Tiefenblick Doku** tại `scripts/tiefenblick-doku/`, nhưng bắt buộc tách chủ đề, bảng màu và kho nhạc nền riêng tại `audio/tiefenblick-doku/` theo `scripts/tiefenblick-doku/README.md`)* | profile + thư viện đồ hoạ `documentary/profiles/weltkompass/` (`v2.json`, `graphics/`), công cụ `documentary/tools/` (`pixabay.mjs`, `broll.mjs`, `fetch-commons.py`, `fetch-dem.py`, `prepare-render.py`), tập `scripts/weltkompass/<tập>/` và `scripts/tiefenblick-doku/<tập>/` (catalog `_v2-gallery/`; tập 1 v1 đã phát hành `scripts/documentary/iceland-45-fakten/`, bản dựng lại v2 `scripts/weltkompass/iceland-45-fakten-v2/`), B-roll/ảnh `images/documentary/<tập>/broll|commons/`, logo `brand/weltkompass/` |
| `make-wilde-typen` | Shorts động vật tiếng Đức của kênh Wilde Typen, dựng dọc bằng engine `documentary/` | `scripts/wilde-typen/<tập>/`, builder và đồ họa trong `scripts/wilde-typen/tools/` và `scripts/wilde-typen/graphics/` |
| `make-grenzgang-doku` | Shorts 9:16 (60fps) tiếng Đức của kênh Grenzgang Doku (`@GrenzgangDoku` — nghề nguy hiểm, sinh tồn, độ cao thị trường DACH): cắt EDL `-an`, che watermark bằng thẻ tài liệu, VO ElevenLabs 2 đoạn chừa lặng 2,5s, nhạc Dark Tension + Foley SFX, phụ đề Montserrat highlight 3 cụm vàng `#FFD600`, Zero Outro `0,15s` và thumbnail dọc | trang `grenzgang/`, công cụ & giọng `scripts/grenzgang-doku/tools/` + `voice.json`, tập `scripts/grenzgang-doku/<tập>/` (mẫu `ep01-wilde-orchidee/`), nguồn `source/Grenzgang Doku/`, clip/âm thanh `images|audio/grenzgang-doku/<tập>/` |

Thử nghiệm (demo, chưa hoàn thiện): `labs/` — mục lục và lệnh chụp thử ở `labs/README.md`, skill lưu trữ ở `labs/_skills/` (không tự gọi).

## Cấu trúc
```
quiz/  promo/  documentary/  grenzgang/   code các mảng chính (documentary/ dùng chung cho Impossible Hour + WeltKompass + Wilde Typen; grenzgang/ cho Grenzgang Doku Shorts 60fps)
labs/                           dạng thử nghiệm (+ labs/_skills/)
videos/                         dữ liệu từng video quiz
scripts/<ten>/                  kịch bản, danh sách thoại, brief (mục lục: scripts/README.md)
source/<ten>/  images/  audio/  fonts/   nguồn thô, ảnh, thoại + nhạc, font cục bộ
brand/                          nhận diện kênh (logo Impossible Hour, avatar Quizzy Craft)
tools/                          render.mjs, virtual-clock.js, voice-list.mjs, remove-bg.mjs, serve.mjs, thumbnail.mjs, brand/
out/                            đầu ra render (không vào git)
```

## Chung cho mọi dạng
- `tools/render.mjs` – Puppeteer render MP4 (`--page --data --formats --fps --snap --limit --fast --audio-only --crf --no-sfx/--no-voice/--no-music`); mặc định `--page=quiz/index.html --data=videos/quiz-data.js`. `tools/virtual-clock.js` – đồng hồ ảo.
- Lên ý tưởng, viết/review kịch bản & soạn prompt sửa 0-credit cho 6 kênh (**Wilde Typen**, **GRENZGANG DOKU**, **Zero Margin**, **WeltKompass**, **Tiefenblick Doku**, **Subsurface**): skill **write-youtube-script** (`.claude/skills/write-youtube-script/SKILL.md`).
- Đăng YouTube (tiêu đề, thumbnail, mô tả, A/B): skill **youtube-metadata** → `<thư mục tập>/youtube-metadata.md` + `thumbnail/` (`node tools/thumbnail.mjs <thumb.html>` chụp PNG 1280×720).
- **Wilde Typen**: khi dựng mỗi tập, luôn làm và render thumbnail dọc 1080×1920 theo [công thức thumbnail Wilde Typen](scripts/wilde-typen/thumbnail-formula.md). Kiểm tra ảnh thu nhỏ và giao PNG cùng tập.
- **Giọng mặc định thị trường Đức (`de-DE`)**: mọi video cho các kênh thị trường Đức (WeltKompass, Wilde Typen và các tập tiếng Đức mới) mặc định dùng giọng **Joerg – Expressive German Narrator** (`voice_id: 4LGl9vcIlBA26XGSPOpo`, `eleven_multilingual_v2`, lưu tại `scripts/weltkompass/voice.json` và `scripts/wilde-typen/voice.json`), trừ khi người dùng yêu cầu chọn giọng khác. Riêng **Wilde Typen** (Shorts động vật hài hước): lưu giọng dự phòng khi hết gói ElevenLabs trả phí (`402 paid_plan_required`) là **George – Warm, Captivating Storyteller** (`JBFqnCBsd6RMkjVDRZzb`, `fallback` trong `scripts/wilde-typen/voice.json`, tự động chuyển qua `generate-voice.mjs`), kèm rule audio sắc nét (`speed 1.05x–1.08x`, `stability ~0.38`, `style ~0.22`), đập âm thanh thật của con vật ngay `0:00` trước lời đọc và cắt trắng nhạc nền `0,3–0,4 s` trước câu twist + câu đùa chốt cuối.
- `npm install` một lần. Chụp thử: `node tools/render.mjs --page=<trang> --data=<dữ liệu> --snap=1.5,6,10` (nhanh, luôn chạy trước khi render).
- Render bị ngắt: chạy LẠI ĐÚNG LỆNH, script tiếp tục từ đoạn dở (`out/**/*.parts-*/`).
- Trang trong thư mục con: đường dẫn dữ liệu/ảnh/âm thanh luôn tính từ gốc repo (trang 2 cấp dùng `../../`, trang `quiz/*.html` dùng `<base href="../">`).
- Media nặng (`*.mp4`, `*.wav`, `*.mov`, `*.zip`, `*.rar`) và `out/` không đưa vào git (`.gitignore`).
- `README.md` – hướng dẫn cho chủ kênh.

## Quy tắc
- Render: AI KHÔNG BAO GIỜ render toàn bộ video – luôn đưa lệnh để người dùng tự chạy. AI chỉ chụp thử (`--snap`), nghe mix (`--audio-only`) và khi thật cần xem chuyển động thì render một đoạn ngắn (`--limit=N --fast`, N ≤ 30).
- **Xuất phụ đề `.srt` bắt buộc:** Khi xuất/bàn giao kết quả cho mọi video có thoại (kể cả khi tắt phụ đề cứng trên hình), luôn phải xuất kèm tệp phụ đề `.srt` khớp timeline cuối (ví dụ `<out>/<slug>.de.srt` / `<slug>.en.srt` bằng `documentary/tools/export-srt.py` hoặc xuất trực tiếp từ builder) và giao đường dẫn `.srt` cùng sản phẩm.
- Dọn file `out/**/snap_*.png` sau khi kiểm tra xong.
- Sửa code dùng chung (`tools/*`, `quiz/style.css`, engine `documentary/`) → chụp lại video mẫu của các mảng bị ảnh hưởng (engine `documentary/` dùng chung cho Impossible Hour và WeltKompass).
- Không hứa chuyện bản quyền: ảnh nhân vật là tài sản của nhà phát triển game, nhắc người dùng dùng ảnh gameplay tự chụp
  / ghi nguồn / ghi "fan-made, not affiliated".
- **Nhạc nền & Content ID:** Không dùng lại bài `bearstockmusic-clear-thinking-587756.mp3` (*Clear Thinking*) cho tập mới vì đã dính YouTube Content ID claim. Ưu tiên nhạc sạch từ YouTube Audio Library, các bài Pixabay không có nhãn Content ID (`hasYoutubeContentId: false`, tải kèm License Certificate nếu cần) và **bắt buộc chọn đúng chủ đề/vibe từng kênh** (không dùng chung mặc định 1 bài cho mọi kênh):
  - **WeltKompass (địa lý · đời sống):** bài sạch trong kho như `audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3`.
  - **Tiefenblick Doku (siêu công trình · lịch sử cận đại · ARTE/ZDF Terra X):** cấm dùng lại nhạc địa lý nhẹ của WeltKompass; dùng kho nhạc sạch riêng tại `audio/tiefenblick-doku/` (mặc định `delosound-history-historical-music-442837.mp3`, `volume: 0.26`, xem công thức đầy đủ tại `scripts/tiefenblick-doku/README.md`).
- Không bịa thông tin game/sản phẩm (tên pet, độ hiếm, giá, thông số...). Nếu không chắc, hỏi lại hoặc đánh dấu cần kiểm tra.
