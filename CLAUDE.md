# Dự án: Video HTML → MP4 (kênh quiz trẻ em, quảng cáo/TVC, kênh The Impossible Hour)

Video dựng bằng HTML/CSS/JS rồi render tự động ra MP4 qua Puppeteer + ffmpeg (đồng hồ ảo → render xác định). Người dùng nói tiếng Việt.
Ba mảng chính được chú trọng; mọi dạng khác là thử nghiệm trong `labs/`.

## Khi người dùng mô tả ý tưởng / đưa brief / kịch bản video
→ Rõ mảng thì gọi thẳng skill của mảng đó; chưa rõ thì gọi **new-video-format** (chọn mảng, hoặc hướng dẫn dựng dạng mới theo hợp đồng render chung).
Không sửa video/dữ liệu mẫu: mỗi video mới là một file/thư mục riêng. Không chép nội dung skill vào file này.

## Mảng chính
| Skill | Mảng | Thư mục |
|---|---|---|
| `make-quiz` | quiz trẻ em, nội dung tiếng Anh: emoji → lật thẻ (Shorts + ngang, 60fps), ảnh zoom A/B/C, mixed (nhân vật / ô khác / trí nhớ) | trang `quiz/` (`index.html`, `zoom.html`, `mixed/`), dữ liệu `videos/*.js` (mẫu `videos/quiz-data.js`), tài liệu `scripts/minecraft-*/`, `scripts/channel/` |
| `make-promo-motion` | quảng cáo / TVC / launch video motion graphic (GSAP, VO, nhạc khớp phách), thường tiếng Việt | `promo/<ten>/`: `promo/xlink/` (trạng thái: `source/xlink-hrm/XLINK_video_brief.md` mục 11), `promo/mobiwifi/` (trạng thái: `promo/mobiwifi/README.md`, tài liệu `scripts/mobiwifi-5g/`) |
| `make-impossible-hour` | kênh The Impossible Hour (bí ẩn / âm mưu / what-if): từ kịch bản → AI biên tập + kế hoạch hình + danh sách thoại/tư liệu → người dùng tạo VO/ảnh/clip → dựng bằng engine `documentary/` (đồ hoạ động code, chữ nhấn/chú thích căn theo từng từ bằng whisper) | engine `documentary/` (thư viện đồ hoạ `documentary/graphics/`), tập `scripts/impossible-hour/<tập>/` (mẫu `fosa-demo/`, catalog `_gfx-gallery/`, brief kênh `channel-brief.md`), nguồn `source/impossible-hour/`, ảnh/thoại `images|audio/documentary/<tập>/`, logo `brand/options/` |

Thử nghiệm (demo, chưa hoàn thiện): `labs/` — mục lục và lệnh chụp thử ở `labs/README.md`, skill lưu trữ ở `labs/_skills/` (không tự gọi).

## Cấu trúc
```
quiz/  promo/  documentary/     code 3 mảng chính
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
- Đăng YouTube (tiêu đề, thumbnail, mô tả, A/B): skill **youtube-metadata** → `<thư mục tập>/youtube-metadata.md` + `thumbnail/` (`node tools/thumbnail.mjs <thumb.html>` chụp PNG 1280×720).
- `npm install` một lần. Chụp thử: `node tools/render.mjs --page=<trang> --data=<dữ liệu> --snap=1.5,6,10` (nhanh, luôn chạy trước khi render).
- Render bị ngắt: chạy LẠI ĐÚNG LỆNH, script tiếp tục từ đoạn dở (`out/**/*.parts-*/`).
- Trang trong thư mục con: đường dẫn dữ liệu/ảnh/âm thanh luôn tính từ gốc repo (trang 2 cấp dùng `../../`, trang `quiz/*.html` dùng `<base href="../">`).
- Media nặng (`*.mp4`, `*.wav`, `*.mov`, `*.zip`, `*.rar`) và `out/` không đưa vào git (`.gitignore`).
- `README.md` – hướng dẫn cho chủ kênh.

## Quy tắc
- Render: AI KHÔNG BAO GIỜ render toàn bộ video – luôn đưa lệnh để người dùng tự chạy. AI chỉ chụp thử (`--snap`), nghe mix (`--audio-only`) và khi thật cần xem chuyển động thì render một đoạn ngắn (`--limit=N --fast`, N ≤ 30).
- Dọn file `out/**/snap_*.png` sau khi kiểm tra xong.
- Sửa code dùng chung (`tools/*`, `quiz/style.css`, engine `documentary/`) → chụp lại video mẫu của các mảng bị ảnh hưởng.
- Không hứa chuyện bản quyền: ảnh nhân vật là tài sản của nhà phát triển game, nhắc người dùng dùng ảnh gameplay tự chụp
  / ghi nguồn / ghi "fan-made, not affiliated".
- Không bịa thông tin game/sản phẩm (tên pet, độ hiếm, giá, thông số...). Nếu không chắc, hỏi lại hoặc đánh dấu cần kiểm tra.
