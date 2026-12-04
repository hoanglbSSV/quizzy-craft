# Đầu vào, manifest và preset — video căn hộ

Nguồn thiết kế: `scripts/apartment/skill-brief.md`, `klk-develop-brand-direction.md`, `klk-458/production-brief.md` (+ `storyboard.html`).

## Nhập ảnh nhanh
- Đặt ảnh JPG/PNG/WebP vào `images/apartment/<slug>/` (giữ tên gốc). EXIF orientation được xử lý (preflight đọc kích thước đã đổi chiều; Chrome tự xoay khi hiển thị).
- `draft-manifest.mjs` bỏ ảnh hỏng và ảnh trùng nội dung (kèm cảnh báo), chia cảnh theo số ảnh và thời lượng (mặc định `6×số ảnh+6`, kẹp 20–45s): hero → các cảnh `editorial-wide` (ảnh chưa dùng) hoặc `detail-split` (tái dùng ảnh với vai trò chi tiết) → `brand-close`. Chữ sinh ra chỉ là tiêu đề trung tính (“Không gian thật.”, “Góc nhìn 1.”) — **phải viết lại sau khi xem ảnh**.
- Ảnh phải thật sự nhìn thấy mới được nhắc trong chữ. “Sofa tông xám”, “đèn sàn” có căn cứ ảnh; “70 m²”, “2 phòng ngủ”, “smart home”, “view sông”, “sẵn sàng bàn giao” thì không, trừ khi người dùng cung cấp.

## Ba lớp thông tin
**Dữ kiện người dùng** (`listing`, `claims basis:"user"`) · **chi tiết nhìn thấy** (`basis:"visible"` + `asset`) · **cảm nhận sáng tạo** (`basis:"creative"`, vd. “Dấu ấn riêng”; không biến thành khẳng định pháp lý/tiện ích).

## Manifest (`window.QUIZ_DATA`) — trường
| Trường | Ghi chú |
|---|---|
| `version:1`, `id`, `mode` | `mode`: `draft` (cho placeholder khi thiếu ảnh) · `demo` · `final` (bắt buộc đủ ảnh) |
| `output` | `{width:1080,height:1920,fps,duration}` — v1 chỉ khổ dọc |
| `profile` | `klk-modern-luxury-v1` · `neutral-modern-v1` (`labs/apartment/profiles.js`) |
| `brand` | tuỳ chọn, ghi đè profile: `{name, sub, emblem}`; `false` = không header thương hiệu |
| `listing` | `displayName, assetSetCode, price, areaM2, bedrooms, bathrooms, contact`; `null` = ẩn, không bao giờ in chữ `null`. `contact` chuỗi hoặc mảng dòng |
| `cta` | chữ CTA; mặc định “Nhắn tin để tìm hiểu thêm” (không tự tạo số điện thoại/URL/QR) |
| `assets[]` | `{id, file, room?, adjust?:{brightness,contrast,saturate}}`; `file` tính từ gốc repo |
| `scenes[]` | liên tục từ 0 đến `duration`, giây tuyệt đối; xem dưới |
| `audio` | `{music:null, voice:[], sfx:"none"}` — schema music/voice như `render.mjs` |
| `claims[]` | `{text, basis, asset?}` — preflight cảnh báo chữ giống dữ kiện (m², triệu, phòng ngủ, smart home, view…) không có `user` claim |

## Trường chung của cảnh
`id, start, end, preset, asset, theme('dark'|'light'), headline (mảng dòng hoặc chuỗi có \n), accentLine (chỉ số dòng tô màu nhấn), headlineSize, kicker, caption, smallprint, transition ('wipe-up'|'wipe-left'|'fade' hoặc {type,dur}; cảnh mới trượt/mờ vào ở cuối cảnh trước, dur mặc định 0,8s; chỉ dùng transform/opacity nên mượt), motion {from,to,pan:[dx,dy],origin:[x,y],drift:[[u0,v0],[u1,v1]]} (mặc định zoom 1→1,08; drift = trượt tiêu điểm qua ảnh rộng trong khung dọc, hợp ảnh toàn cảnh; false = tĩnh), focal [u,v], crop [u0,v0,u1,v1], showFacts`. Chữ tự thu cỡ (tối thiểu 76px) cho vừa; quá rộng → lỗi preflight.

## Preset (5) — bố cục lấp đầy khung, chữ lớn
| Preset | Dùng khi | Trường riêng |
|---|---|---|
| `hero-reveal` | mở đầu: ảnh phủ toàn khung (focal/drift chọn vùng), lớp phủ màu, tiêu đề lớn ở dưới, kicker, rail | `smallprint`, `focal`, `motion` |
| `editorial-wide` | toàn cảnh: tiêu đề trên (mặc định) + ảnh tràn ngang cao tới ~1710px, hoặc ảnh phía trên và tiêu đề dưới | `titlePos:'top'|'bottom'`, `photoH`, `revealDir`, `showFacts` |
| `indexed-features` | ảnh tràn ngang + điểm số bám ảnh (có vòng xung) + chú giải lớn bên dưới | `callouts:[{text,anchor,show:[a,b]}]`, tối đa 2 cùng lúc; đánh số 01/02/03 theo thứ tự trong cảnh, chú giải xếp theo số |
| `detail-split` | crop lớn tràn ngang + ảnh toàn cảnh nhỏ góc dưới phải từ cùng file (khung vàng chỉ vùng crop) | `focal`, `contextAsset`, `contextWidth`, `bigWidth` |
| `brand-close` | ảnh nền phủ màu, tiêu đề lớn, CTA 176px, liên hệ (nếu có) | `ctaY`, `headlineY`, `cta`, `showFacts`, `smallprint` |

Mọi cảnh có chân khung: số cảnh, mã bộ ảnh (`listing.assetSetCode` nếu có) và thanh tiến độ toàn video ở vùng đáy.

Thông số thương mại (giá/diện tích/phòng) chỉ là lớp tuỳ chọn: `showFacts:true` ở `editorial-wide` hoặc `brand-close`, và chỉ hiện mục không null. Cần preset mới thật sự mới thêm (hàm trong `PRESETS` ở `labs/apartment/app.js` + tên trong `PRESETS` của `preflight.mjs`); đừng tạo template riêng cho từng cảnh/căn hộ.

## Callout và crop
- `anchor` là `[x,y]` chuẩn hoá, gốc trái-trên, trong ảnh đã chỉnh hướng; engine tự chiếu qua scale/crop/pan/zoom, nên marker bám ảnh ở mọi khung. Tọa độ ước lượng từ quan sát chỉ là điểm xuất phát: **chụp style frame và dời cho đúng vật**.
- Anchor ra ngoài hoặc sát mép phần nhìn thấy trong khoảng `show` → lỗi preflight.
- 4:3 phủ kín 9:16 mất ~58% chiều ngang: crop dọc chỉ dùng cho chi tiết đã chọn kèm toàn cảnh (`detail-split`), ảnh tổng quan giữ gần tỉ lệ gốc.

## Vùng đọc và cỡ chữ (1080×1920)
Chữ quan trọng nằm trong `x=72..960`, `y≤1540`; đáy ~380px chỉ có chân khung/ảnh, không chứa thông tin quyết định (lề dự phòng, kiểm lại trên nền tảng đích). Ảnh và lớp phủ được tràn khung. Headline 104–132px (tự thu tới tối thiểu 76), caption 48px, chú giải 50px, kicker/smallprint 30px, CTA 52px. Chữ phải đọc được trên điện thoại ở kích thước thật: không thu nhỏ để nhét chữ, hãy rút ngắn câu. Preflight kiểm chữ tràn ngang, vượt đáy vùng đọc và chồng nhau.

## Hợp đồng renderer (đã có trong `labs/apartment/app.js`)
`QUIZ_DATA`, `__quizReady` (chờ font Inter vietnamese + ảnh; lỗi ảnh ở mode ≠ draft làm Promise lỗi với thông điệp cụ thể), `__quizTotalSeconds`, `__quizTimeline` (`{id,start}` mỗi cảnh), `__quizPlay`, `__quizAudio` (null khi `sfx:"none"`), `__stepTo` (bọc, dựng khung theo mốc), `__snapTo(ms)`. `renderAt(t)` là hàm thuần của t. Trang nhận `?data=<đường dẫn từ gốc repo>&format=shorts&t=<giây>`.

## Lỗi hay gặp
- “tiêu đề rộng hơn 820px”: rút chữ hoặc chia dòng; đừng hạ cỡ chữ quá nhỏ.
- “có lúc hiện 3 nhãn”: dời `show` hoặc bớt nhãn (tối đa 2).
- Timeline hở/chồng: `start` cảnh sau phải bằng `end` cảnh trước; `end` cuối = `duration`.
- Ảnh trùng góc: dùng lại với vai trò khác (toàn cảnh → chi tiết), không lặp zoom để kéo dài.
- Font Inter nằm ở `labs/apartment/fonts/` (local, có subset vietnamese); không tải mạng.

## Kết quả đã kiểm (phiên tạo skill)
Demo `labs/apartment/videos/klk-458-demo.js` (42s, 7 cảnh): preflight đạt, đã chụp style frame giữa cảnh/chuyển cảnh/callout lượt hai, seek tiến/lùi nhất quán. Đã thử: bộ chỉ ảnh với profile trung tính (không logo/giá/diện tích), 1 ảnh dọc, ảnh trùng, thiếu file/ảnh hỏng, anchor bị crop, chữ dài, timeline hở, chữ giống dữ kiện. **Chưa render MP4** và chưa kiểm số khung/ffprobe, audio, tốc độ render.
