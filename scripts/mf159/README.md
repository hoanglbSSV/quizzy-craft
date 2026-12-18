# SIM MobiFone MF159 — TVC motion (v4, 40 giây, 1920×1080, 30fps)

**Phiên bản hiện hành: v4, tinh chỉnh ngày 15/12/2026.** Trang dựng `promo/mf159/v4/index.html` dùng dữ liệu, thoại và mốc cắt tại `promo/mf159/v4/mf159-v4.js`. [Phương án và phản hồi khách](client-feedback-brief-v4.md)

## v4

- Nền ombré xanh sáng–cobalt đậm và vệt sáng nhẹ ở đáy xuyên suốt. Cảnh data dùng hai vùng, với hình shipper hoặc học sinh ở phía sáng và khối quyền lợi xanh ở phía còn lại.
- Hook ba cột của Video 2 thêm nhãn pin cạn `0 MB` nhấp nháy. Từ “Đã có SIM MobiFone” ở **15,77 giây** dùng bố cục và nhịp hiệu ứng Video 1. Cảnh SIM sử dụng lớp nhân vật đã tách nền của v3 để ghép trên nền mới. Các cảnh data và gọi dùng clip Video 1, riêng clip chủ shop được tách nền xanh.
- Các cảnh lần lượt bắt đầu ở 0 (hook), 4,27 (shipper), 8,85 (chủ shop), 12,49 (học sinh), 15,77 (SIM), 20,63 (data), 25,23 (gọi), 28,58 (giá) và 31,26 giây (kết). Đoạn kết bám bố cục Video 2, CTA đỏ chữ trắng và URL vào sớm. Logo góc phải lên 16 px, logo khung kết lên 24 px.
- VO giữ đủ lời, tăng tốc 6% từ các file v3 đã cắt lặng. Khoảng nghỉ giữa chín đoạn thoại là 0,23–0,33 giây. Nhạc dùng bài atlasaudio của Video 1, mở ở 15,77 giây, giảm mức nền và duck theo VO.
- Sau khi có các clip v2 và v3, chạy `node promo/mf159/tools/prepare-v4.mjs` để tạo `audio/vo-v4/`, `audio/music-v4.mp3` và `assets/clips-v4/shopwin.mp4`. Khi mở qua `node tools/serve.mjs`, trang xem có thanh tua. Có thể thêm `?t=22.8` vào URL để xem khung 180GB.
- [Các khung kiểm tra](../../out/mf159v4/tinh-chinh/mf159-v4-khung-kiem-tra.jpg) · [Mix WAV](../../out/mf159v4/tinh-chinh/mf159-v4_mix.wav)

```powershell
node tools/render.mjs --page=promo/mf159/v4/index.html --data=promo/mf159/v4/mf159-v4.js --formats=landscape --fps=30 --out=out/mf159v4/tinh-chinh --snap=3.2,6,10,14.85,19.45,22.8,24.45,27.7,30.2,39.85
node tools/render.mjs --page=promo/mf159/v4/index.html --data=promo/mf159/v4/mf159-v4.js --formats=landscape --fps=30 --out=out/mf159v4/tinh-chinh --crf=18
```

## v3 — Video 2 (08/12/2026, 45s)
- **Clip nhân vật quay lại trên nền xanh lá** (#00FF00 phẳng, camera tĩnh, ≥ 8s, không cây xanh / chi tiết xanh lá) → `source/Mobifone Vid 2/v3-green/`
  → `node promo/mf159/tools/key-clips.mjs [id]` tách nền thành MP4 "packed alpha" (màu trên, mặt nạ dưới, 24→30 fps bằng cách lặp khung nguồn để tránh bóng đôi) ở `promo/mf159/assets/clips-v3/`;
  thêm clip mới = thêm dòng vào bảng `CLIPS` (vùng cắt `box`), kiểm tra 1 khung: `--check=<id>@<giây>`.
- Trang ghép nhân vật bằng WebGL (`promo/mf159/v3/clipgl.js`, có chỉnh màu), nền dựng bằng code + hạt mịn chống dải màu, GSAP timeline paused (DrawSVG, MotionPath).
- Chữ nhấn **xanh MobiFone**, đỏ chỉ còn ở logo và chấm trạng thái nhỏ; logo MobiFone góc phải từ giây 0; VO tốc độ gốc (bỏ ×1,32) → video ~40s.
- Render có motion blur: thêm `--mblur=4` (chậm hơn ~4 lần). Bộ đếm và tư thế nhân vật giữ cùng trạng thái qua các mẫu của một khung 30 fps.
- Cảnh: hook 3 cột 0–4,9 · shipper –9,85 · chủ shop –13,85 · học sinh –17,5 · **18,0 đổi trạng thái** (navy → xanh MobiFone, vòng mở + chớp, nhạc bùng) · SIM MF159 –23,45 · data –28,4 · gọi miễn phí + giá –34,9 · end –45.
- Nền xanh xuyên suốt: nỗi đau = navy trầm + vài mảng bối cảnh tối giản (nhà/đường, kệ, cửa sổ), giải pháp = xanh MobiFone sáng + vòng tròn mờ. Clip Hội tụ dùng cho cả SIM / data / gọi / end (cắt vùng `data-rect`). Không dùng: clip 6A/6B/Chủ shop & Giá/End Frame cũ.
- Nhóm chủ shop và học sinh ở cảnh SIM, gọi và kết bám mép phải để phần tay chạm biên trong clip nguồn không tạo đường cắt giữa khung. Hai thẻ quyền lợi gọi và giá đặt bên trái.
- Thoại: `node promo/mf159/tools/fit-voice-v3.mjs` (tốc độ gốc, cắt lặng) → `audio/vo-v3/`; mốc `MF3.vo`. Đổi thoại → chạy lại, chỉnh `vo`/`cuts`.
- Nhạc: **gốc, tổng hợp bằng code** `node promo/mf159/tools/build-music-v3.mjs` → `audio/music-v3.mp3` (Am căng → riser → bùng 18s → C trưởng sáng; không bản quyền bên thứ ba). Volume 0.2 ≈ 10 LU dưới giọng. Muốn dùng bài có bản quyền: thay `audio.music.file`.
- Mix: −13,3 LUFS, đỉnh −1,1 dB, không tràn thoại.
- Lệnh: chụp thử `node tools/render.mjs --page=promo/mf159/v3/index.html --data=promo/mf159/v3/mf159-v3.js --formats=landscape --fps=30 --out=out/mf159v3 --snap=2,7,12,16,21,26,31,34,40`
  render `node tools/render.mjs --page=promo/mf159/v3/index.html --data=promo/mf159/v3/mf159-v3.js --formats=landscape --fps=30 --out=out/mf159v3 --mblur=4 --crf=18`
- Xem trước: `node tools/serve.mjs` → http://localhost:5173/promo/mf159/v3/index.html (có thanh tua, không tiếng; `?t=20`).
- Đã chốt với người dùng: nền xanh xuyên suốt + nền vector tối giản (phương án 1); nhạc AI tự chọn → nhạc gốc tổng hợp.
- Cần khách xác nhận: nút MUA SIM NGAY đang trắng chữ xanh (không đỏ); VO vẫn là bản thu cũ (chưa thu lại 2 sắc thái — tách trạng thái
  bằng nhịp nghỉ 18s + đổi nền + đổi nhạc); số tiền cước / số đơn / thời gian gọi trong cảnh nỗi đau là minh hoạ; số liệu gói theo kịch bản khách.

## STYLE v2 — Video 1 (07/12/2026, 30s)

- Trang: `promo/mf159/index.html` · dữ liệu/chữ/VO: `promo/mf159/mf159-launch.js` · hình: `app.js` (bảng WARP thiết kế→thật), `style.css` (token ở `:root`)
- Kịch bản khách: `client-script.md` · production bible: `source/Mobifone Vid 2/brief_5g_mobifone.md`

## Hệ thiết kế v2
| Giai đoạn | Nền | Chữ | Nhấn |
|---|---|---|---|
| 0–11,5s nỗi đau | clip + lớp phủ sáng phía đồ hoạ (`.scrim`) | mực `#0F1B2D`, không hộp, vạch đỏ dẫn | từ khoá `<em>` đỏ, thanh phương trình mực│đỏ |
| 11,5–30s giải pháp | xanh đậm–nhạt navy `#002B6B` → `#0066B3` → `#1E8BEA` | trắng | khối **MF159 đỏ đặc** (`.mfBadge`) dùng ở cảnh SIM, giá, end frame |

## Trạng thái
| Hạng mục | Trạng thái |
|---|---|
| Hình 9 cảnh | ✔ v2, đã chụp kiểm tra |
| VO | ✔ `audio/vo/` (gốc) → `audio/vo-fit/` qua `tools/fit-voice.mjs`: cắt lặng, rút nghỉ, tăng tốc đều **×1,32** để giữ 30s (người dùng chọn). Lời gốc ~38,6s |
| Nhạc | tạm: atlasaudio 120 BPM, drop 11,5s (`tools/build-music.mjs`) |
| Logo / SIM | logo trắng–đỏ chính thức, SIM 5G khách cấp |
| Clip nhân vật | `tools/prep-assets.mjs [id…]` (clip `study` đã dựng lại 07/12 do file hỏng) |
| Mix | 30,0s, −14 LUFS, đỉnh −1,1 dB |

## Cần khách xác nhận
- VO ×1,32 nghe có chấp nhận được không; nếu thu lại: tổng lời nên ≤ 27s, rồi chạy lại `fit-voice.mjs`, chép `start/end` vào `voice[]`, chỉnh WARP.
- Số liệu (180GB/6GB ngày, nội mạng < 10 phút, 200 phút ngoại mạng, 159.000đ, chưa gồm phí hoà mạng) theo kịch bản khách — chưa đối chiếu trang gói cước.
- Số tiền cước / số đơn hàng trong cảnh nỗi đau là minh hoạ.

## Lệnh
```
node tools/render.mjs --page=promo/mf159/index.html --data=promo/mf159/mf159-launch.js --formats=landscape --fps=30 --out=out/mf159 --snap=2.8,5.8,8.8,14.8,20.9,29.5
node tools/render.mjs --page=promo/mf159/index.html --data=promo/mf159/mf159-launch.js --formats=landscape --fps=30 --out=out/mf159 --crf=18
```
