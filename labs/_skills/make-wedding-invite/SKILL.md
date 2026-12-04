---
name: make-wedding-invite
description: Làm thiệp mời động (animated invitation) dạng video dọc 9:16, 1080×1920, 30fps, ~24s, tiếng Việt, đăng Instagram Reels/Story, từ bộ ảnh minh hoạ màu nước (cửa + dấu sáp, phong cảnh, vọng đình, cặp đôi, phong thư) + nhạc. Dùng khi người dùng muốn thiệp cưới/tiệc dạng video với typography chuyển động và nhạc nền. Mẫu "Minh Anh & Gia Huy" (demo) trong labs/invite/.
argument-hint: <thông tin sự kiện + bộ ảnh + nhạc>
---

# Thiệp mời động (labs/invite/)

Quy ước chung: skill `new-video-format`. Render qua `tools/render.mjs`. Trang là **hàm thuần của thời gian** `renderAt(t)` (không GSAP, không CSS animation) nên `--snap` chính xác ở mọi mốc.

## Tệp
| Tệp | Vai trò |
|---|---|
| `labs/invite/invite-demo.js` | Nội dung chữ (`INVITE.text`), token màu, mốc cảnh (`scenes`), cấu hình nhạc (`QUIZ_DATA.audio`). **Thông tin trong bản demo là GIẢ** (`demo: true`). |
| `labs/invite/index.html`, `style.css` | Các lớp: giấy → thế giới phong cảnh (3 dải thị sai) → cặp đôi → ánh sáng → cửa 3D → cảnh giấy (mặt nạ loang) → canvas hiệu ứng → chữ → vignette/grain/fade |
| `labs/invite/app.js` | `renderAt(t)`, canvas (bụi sáng, tia nắng, mảnh dấu sáp, cánh hoa), SFX tổng hợp (không có cao độ), hợp đồng render |
| `labs/invite/tools/prepare-assets.mjs` | Ảnh gốc `source/<bộ ảnh>/1..6.png` → `labs/invite/assets/*` (cắt sát, làm mềm mép bị cắt thẳng, hạt giấy). **Không sửa ảnh gốc.** |
| `labs/invite/fonts.css`, `labs/invite/fonts/` | Font cục bộ (OFL): Cormorant Garamond, Be Vietnam Pro (subset latin + latin-ext + vietnamese) |

## Dòng thời gian (24s)
0–4.3 cửa khép + dấu sáp + "Trân trọng kính mời" · 4.3–8 dấu sáp vỡ, cửa mở 3D, tia nắng, cánh hoa · 8.3–11.6 vọng đình hiện, cặp đôi bước vào, camera tiến chậm · 11.6–15 tên cô dâu chú rể (mặt nạ quét mềm hai phía) · 15–19 cảnh giấy: ngày giờ, địa điểm · 19–24 phong thư, lời kết, RSVP, mờ về kem để lặp mượt.
Mốc chữ/hình nằm tuyệt đối trong `app.js` (`build()` cho chữ từng ký tự, `renderAt` cho hình).

## Làm thiệp mới / đổi thông tin
1. **Chữ**: sửa `INVITE.text` trong `invite-demo.js`. Chuỗi phải NFC (app đã `normalize('NFC')`). Dòng dài > ~40 ký tự ở cỡ 50px sẽ tràn: tách dòng.
2. **Ảnh khác**: đổi nguồn trong `prepare-assets.mjs`, chạy `node labs/invite/tools/prepare-assets.mjs`. Kiểm: ảnh nền trong suốt có bị cắt thẳng mép không (`gazebo` cần `fadeEdges`), cửa rộng 900px được phóng 1.2× (đổi `background-size` nếu khác).
3. **Nhạc**: chép vào `audio/invite/`, sửa `audio.music`. Không dùng SFX có cao độ vì không biết tông nhạc.
4. Chụp thử, soát dấu tiếng Việt (ậ, ệ, ỡ, ở, Đ), vùng an toàn Reels (trên ~230px, dưới ~380px không để chữ quan trọng).

## Lệnh
- Xem trực tiếp: mở `labs/invite/index.html` (thanh tua, `?t=12.6`).
- Chụp thử: `node tools/render.mjs --page=labs/invite/index.html --data=labs/invite/invite-demo.js --formats=shorts --fps=30 --out=out/invite --snap=0.8,3,4.6,5.8,7,9.5,12.6,14,16.5,18,20,22.4`
- Nghe thử âm: `... --audio-only` → `out/invite/invite-demo_mix.wav` (đo -13.3 LUFS, đỉnh -1.1 dBFS)
- Render (người dùng tự chạy): `node tools/render.mjs --page=labs/invite/index.html --data=labs/invite/invite-demo.js --formats=shorts --fps=30 --out=out/invite --crf=16` → `out/invite/invite-demo_shorts.mp4`
- Xoá `out/invite/snap_*.png` sau khi xem.

## Lỗi hay gặp
- **Dấu "&" của Pinyon Script** trông như chữ "A": dùng "&" của Cormorant italic. (Pinyon đã bỏ khỏi dự án.)
- Chữ viết tay hay lệch dấu tiếng Việt: chỉ dùng cho tên ngắn, và luôn chụp thử.
- Ảnh nền trong suốt bị cắt thẳng mép (6.png) hiện đường dọc: làm mềm alpha trong `prepare-assets.mjs`.
- Phóng ảnh > ~1.12 lần sẽ mềm (ảnh gốc 1080 = độ phân giải đầu ra).
- Tia nắng vẽ trên mặt cửa trông giả: chỉ vẽ trong khe hở giữa hai cánh (đã clip theo phép chiếu phối cảnh 2300px).
- Reveal chữ cuối phải xong trước khi mờ kem (23.2s); đổi `total` thì sửa mốc fade ở cuối `renderAt` và thanh review (`max`).

## Bản quyền / nội dung
Ảnh minh hoạ và nhạc do người dùng cung cấp: cần kiểm tra điều khoản thương mại và quyền dùng nhạc trên Instagram (tài khoản business hạn chế hơn cá nhân) trước khi giao khách/đăng. Không bịa thông tin sự kiện: bản demo gắn nhãn giả, thay trước khi gửi.
