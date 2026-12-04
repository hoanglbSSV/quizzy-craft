# Dạng mixed: nhiều thể loại xen kẽ (`quiz/mixed/`)

Quy tắc chung, kiểm tra và báo cáo: `SKILL.md` của make-quiz. Phần dưới là riêng cho dạng mixed.

## Có gì sẵn
- Trang: `quiz/mixed/index.html`, `quiz/mixed/app.js`, `quiz/mixed/style.css`, `quiz/mixed/portrait.css` (bố cục dọc, chỉ bật khi `?format=shorts`, chừa đáy 380px).
- Dữ liệu mẫu (không sửa, copy ra `videos/<slug>.js`): `videos/minecraft-mixed-quiz.js` (ngang 1920×1080, 5:00, 18 câu) và `videos/minecraft-mixed-quiz-short.js` (Shorts 55,3s, 4 câu: Creeper / TNT-TMT / nhớ block / Skeleton).
- Kịch bản, danh sách 8 file thoại, thumbnail, bài đăng YouTube: `scripts/minecraft-mixed-quiz/`. Thoại: `audio/minecraft-mixed-quiz/`. Nhạc: `audio/bluelike_u-3-cream-soda-cute-bgm-271159.mp3`.
- Công cụ ảnh: `node quiz/mixed/tools/make-assets.mjs` (toạ độ chỉnh ở `quiz/mixed/tools/edits.json`) sinh nhân vật pixel-art vẽ bằng code → `images/minecraft-characters/` và 5 ảnh block bị chỉnh → `images/minecraft-mixed/`. Chép ảnh thật đè cùng tên là dùng được (PNG vuông nền trong suốt). Ảnh block gốc: `images/minecraft-blocks/` (không bị sửa).

## Ba thể loại (mỗi loại một phong cách)
| `type` | Cách chơi | Trường dữ liệu | Màu |
|---|---|---|---|
| `character` | Ảnh nhân vật bị che lưới 5×5, mở dần; chọn 1 trong 3 tên | `image`, `name`, `choices[3]`, `correct`, `mask.open = [[ô mở đầu],[ô mở thêm ở nửa giờ đếm]]` (ô 0..24 trái→phải, trên→xuống), `panel` (màu nền thẻ nếu nhân vật tối) | xanh lam |
| `odd` | Lưới ảnh giống nhau, một ô khác; tìm ô số mấy | `grid [cột,hàng]`, `image`, `oddImage`, `odd` (chỉ số ô), `names[2]`, `zoom {x,y,k}`, `edited`, `guide` | vàng cam |
| `memory` | Xem N block rồi một block biến mất; chọn block đó | `set[]` (kebab tên block), `after[]` (bỏ đúng 1 block), `choices[3]`, `correct`, `final` | tím hồng |

`rounds[]` = tên vòng, thế giới (Overworld / Caves / The End), màu, dòng phụ; nền đổi theo vòng. `timing` ngang: `{hook:15, round1Card:3, question:10, answer:4, round:5, outro:20, countdownStart:2}`; Shorts dùng `timing.question/answer` theo thể loại `{character, odd, memory}`, `memory:{label,memorize,guess}`, `hook.cues`, `outro.cues`.

## Quy trình
1. **Đọc brief**: chủ đề (nếu ngoài Minecraft: nêu rõ là đổi code ảnh/texture và nhân vật), số câu, số vòng, tỉ lệ 3 thể loại (mẫu xen kẽ character → odd → memory, mỗi vòng 6 câu), nhạc.
2. **Câu hỏi**: xác minh tên nhân vật/block có thật; lựa chọn gây nhiễu cùng nhóm; xoay vị trí đáp án đúng; độ khó tăng theo vòng (lưới odd 3×4 → 4×4 → 4×5; memory 4 → 5 → 6 block; mask mở ít ô hơn ở vòng khó). Cột 0 và 4 của lưới gần chỉ là nền nên mở sớm (`COL04`) để lưới không lộ hình dáng nhân vật.
3. **Ảnh odd**: ảnh chỉnh phải khác nhau rõ vừa đủ (đổi màu viền, xoá khoá rương, lệch vòng target...). Định nghĩa vùng chỉnh trong `edits.json` rồi chạy `make-assets.mjs`; `zoom {x,y,k}` hướng mắt tới chỗ khác biệt.
4. **Thoại tối giản**: chỉ ~8 file dùng lại theo loại: `hook`, `q-character/odd/memory`, `a-character/odd/memory`, `outro` (Shorts thêm `short-hook`, `short-outro` cắt từ hook/outro). Đọc trung tính, không nêu số câu/tên nhân vật. Giới hạn: hook ≤ 14.8s, q ≤ 2.0s. `voiceText` trong dữ liệu là nguồn để sinh danh sách: `node tools/voice-list.mjs videos/<slug>.js` (kiểm tra có đọc được loại `kind: 'mixed'` không; nếu không, viết danh sách tay vào `scripts/<ten>/`).
5. **Tổng thời lượng** = hook + thẻ vòng 1 + Σ câu + chuyển vòng + outro; ngang mẫu = 300s. Shorts ≤ 58s.
6. **Chụp thử** (luôn):
   `node tools/render.mjs --page=quiz/mixed/index.html --data=videos/<slug>.js --formats=landscape --fps=10 --snap=<giây,...>`
   Mốc: hook, mỗi thể loại một câu ở giây 3 (đang hỏi), ~6 (mở thêm), khi công bố; thẻ vòng; outro. Shorts: thêm `--formats=shorts` và kiểm đáy 380px. Xoá `out/snap_*.png` khi xong.
7. **Render (người dùng tự chạy, khuyên `--fps=30`)**:
   ngang `node tools/render.mjs --page=quiz/mixed/index.html --data=videos/<slug>.js --formats=landscape --fps=30`
   Shorts `node tools/render.mjs --page=quiz/mixed/index.html --data=videos/<slug>-short.js --formats=shorts --fps=30`

## Lỗi hay gặp
- `memory.after` phải bằng `set` trừ đúng một phần tử; nếu không đáp án mơ hồ.
- Ảnh nhân vật tối trên thẻ tối → đặt `panel`.
- Mask mở lộ hình dáng ngay từ đầu → đổi ô mở đầu.
- Quên cập nhật `audio.voice` khi thêm câu (scene `q{i}`/`a{i}` sinh từ vòng lặp trong file mẫu: giữ nguyên đoạn này).
- Đổi `timing` ở bản ngang phải đối chiếu lại với bảng timeline trong kịch bản.

Báo cáo thêm: nhân vật/ảnh nào còn là ảnh vẽ bằng code (gợi ý thay ảnh thật).
