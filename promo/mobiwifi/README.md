# MobiWifi 5G — motion graphic 30s (HTML → MP4)

**VO V6 — 25/11/2026 (ưu tiên hơn mọi ghi chú VO bên dưới):** khách thu lại **một file liền mạch** `audio/vo2/new voice.m4a` (28,39s). Đã tách thành 8 đoạn tại quãng lặng giữa câu → `audio/vo3/v01…v08.mp3` (không đổi tốc độ, giữ nhịp đọc tự nhiên; `start` = mốc cắt trong file gốc, `MOBI.voice` trong `mobiwifi-launch.js`). Lời có thêm “lắp đặt lâu”, “Đừng lo, **đã có** MobiWifi…”; hook vẫn 3 dòng chữ (MẠNG CHẬM / KÉO CÁP / KHOAN TƯỜNG). **Canh nhịp lại bằng bảng `WARP`** (đầu `app.js` và `app-portrait.js`, phải sửa cả hai): ánh xạ thời gian thiết kế cũ → thời gian thật, nên hoạt hoạ giữ nguyên, chỉ co/giãn theo lời. Cắt cảnh thật (trên phách nhạc 0,5s): 3,0 · 8,5 · 10,5 · 13,5 · 16,5 · 20,0 · 25,0. Đã đổi thêm: thẻ ưu đãi 2 vào lúc 22,3s; thẻ mượn/mua nhấn ở 18,56s/19,28s (`optionCues`); coverage + URL cuối hiện ở ≈26,05s; `endLayoutHold` = 27,6 (thời gian thiết kế). Thoại kết thúc 27,87s. Chưa render MP4 đầy đủ; đã chụp duyệt 23 mốc cho cả ngang và dọc, `--audio-only` đạt (30s).

**Bản dọc 9:16 (1080×1920) — thêm 25/11/2026:** `portrait.html` + `style-portrait.css` + `app-portrait.js`, dẫn xuất từ bản ngang (dùng chung `mobiwifi-launch.js`, `assets/`, VO, nhạc, SFX, mốc thời gian; **chỉ khác bố cục**: chữ căn giữa, thẻ 2 phương án và 2 thẻ ưu đãi xếp dọc, cảnh kết xếp một cột, nền cảnh nhà/văn phòng vẽ lại, dây nguồn rủ xuống ổ điện phía dưới-phải). Nội dung chính nằm trong y ≈ 120–1580 (tránh vùng giao diện Shorts/Reels). Bản ngang `index.html`/`app.js` giữ nguyên. **Sửa nội dung/màu/VO ở `mobiwifi-launch.js` thì áp cho cả hai; sửa hoạt hoạ hoặc toạ độ phải sửa ở cả `app.js` và `app-portrait.js`.** Riêng bảng nền `surfaces` của bản dọc nằm trong `app-portrait.js` (tách khỏi dữ liệu vì elip tính theo khung dọc).

```powershell
# chụp thử (xoá out/mobiwifi-5g/snap_*.png sau khi xem)
node tools/render.mjs --page=promo/mobiwifi/portrait.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=shorts --fps=30 --out=out/mobiwifi-5g --snap=2.2,5.8,8.8,12.2,14.5,17.5,23.4,28.5
# render đầy đủ -> out/mobiwifi-5g/mobiwifi-launch_shorts.mp4 (kỳ vọng 1080×1920, 30/1, 900 khung)
node tools/render.mjs --page=promo/mobiwifi/portrait.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=shorts --fps=30 --out=out/mobiwifi-5g --crf=18
```
Chỉnh thẩm mỹ 25/11: logo MobiFone to hơn (rộng 400px) và sát mép trên (top 70px), cảnh kết dùng cùng vị trí logo; chữ/thẻ thu nhỏ theo thang cỡ chữ thống nhất (hook 80px, tiêu đề cảnh 54–62px, số lớn 128–230px, thẻ rộng 780–840px) và canh giữa.

Trạng thái: đã chụp duyệt các cảnh và chuyển cảnh, render thử 3s đạt; **chưa render MP4 đầy đủ**. Xem trực tiếp: mở `promo/mobiwifi/portrait.html` (`?t=20.6`).

**Cập nhật mới nhất 19/11/2026 (phản hồi khách V6) — ưu tiên hơn mọi ghi chú bên dưới, kể cả đoạn 18/11:** nền đổi sang **mesh gradient xanh đậm loang đậm–nhạt** (navy `#040A3E` → royal `#0A1E8E` + vầng azure/cyan/tím nhẹ, `MOBI.surfaces`) cộng **aurora trôi chậm** (`#aurora`, đứng yên trong đoạn đóng băng hook) và **halo quanh máy** (`#glow`, mọi cảnh có máy); dây hook dùng cùng gradient cyan–tím–magenta với dải sóng (`gRib/gRibB/gRibC/gRibD`, có glow); **bỏ viên giá 137.000Đ góc phải** ở cảnh “2 phương án”; dây nguồn nằm lớp sau máy, neo theo mép máy thật và phích đi đầu dây (không còn dây lơ lửng/đứt); chữ “/THÁNG” và nhãn “PHƯƠNG ÁN 2” dùng xanh MobiFone `#0061AF` (bỏ teal); hộp quà và từng thiết bị (điện thoại/laptop/TV) có hào quang, hộp quà giữ sáng đến hết cảnh. Chi tiết: [scripts/mobiwifi-5g/client-feedback-v6.md](../scripts/mobiwifi-5g/client-feedback-v6.md). Chưa render MP4 đầy đủ; `node promo/mobiwifi/tools/check-end-frame.mjs` đã cập nhật và đạt.

**Cập nhật trước đó 18/11/2026 — ưu tiên hơn các ghi chú lịch sử bên dưới:** đã phục hồi màu nền V1 gốc (`#0A0F53 / #0F0877 / #280D75`), chữ trắng/cyan; bỏ chữ vàng ở 400 Mbps và chữ tím xám trên thẻ sáng. Tên sản phẩm ở cảnh giới thiệu và cảnh kết dùng logo “5G / mobiwifi” tải từ website MobiFone Hà Nội (`assets/mobiwifi-5g-logo.png`, nguồn trong JSON cạnh ảnh). Kịch bản và bộ VO V5 hiện tại giữ nguyên. Kiểm tra / ảnh duyệt / MP4 của đợt này nằm ở `out/mobiwifi-v1-logo/`; `node promo/mobiwifi/tools/check-end-frame.mjs` đã cập nhật theo yêu cầu phục hồi V1. Các đoạn V5/V5.1 bên dưới lưu lịch sử và không còn mô tả màu runtime.

**Phản hồi mới về nền V5 — chưa áp hiệu chỉnh V5.1:** khách thấy nền nhợt nhạt. [Brief hiệu chỉnh theo hai ảnh gốc](../scripts/mobiwifi-5g/background-correction-v5-1.md) thay bảng màu pastel V5 bằng cyan/azure/royal tươi; có màu đo và [so sánh tám cảnh](../scripts/mobiwifi-5g/background-review-v5-1/index.html). Đọc phần này trước các hướng nền cũ bên dưới. Runtime vẫn là V5 agent đã sửa; VO mới còn chờ.

**Đợt V5.1 (18/11/2026): nền đã chỉnh lại theo `scripts/mobiwifi-5g/background-correction-v5-1.md` — cyan `#31BAFF` → azure `#0E9EFE` → royal `#1755D4`, tím `#5E3382` ở mép trái, không còn pha trắng/lavender (`MOBI.surfaces`, `#glow`, `gTable`, `--night`). Mô tả nền ở đoạn V5 ngay dưới là bản cũ, đã thay.** **Đợt V5 (phản hồi khách 18/11/2026) — ĐÃ áp vào runtime, trừ VO:** logo trắng–đỏ đặt thẳng lên nền (không hộp); nền xanh chuyển sắc trung-sáng dùng chung 8 cảnh (`MOBI.surfaces`, vùng chữ trái sâu hơn, góc phải-trên sâu cho logo, lavender góc dưới); dây hook + dải tín hiệu + vòng sóng xanh–tím (`SLATE`, `SIG`); chữ nhấn cyan→lavender trên nền xanh, xanh–tím đậm trên thẻ sáng; hook gọn hơn (nút thắt thấp, hai icon xếp dọc cùng chất liệu). **VO V5 đã có:** gốc `audio/vo2-raw/`, dùng bản `audio/vo2-fit/` (`tools/fit-voice.mjs`); xem `scripts/mobiwifi-5g/voice-list.md`. Kiểm tra: `node promo/mobiwifi/tools/check-end-frame.mjs` (đã cập nhật cho V5), `node promo/mobiwifi/tools/capture-review.mjs <tên> [--transitions]`. Chưa render MP4 đầy đủ.

Tiếng Việt · 1920×1080 · 30fps · 900 khung · bản ngang. Style hiện hành: `scripts/mobiwifi-5g/style-v1-refresh.md`; phục hồi **màu nền** V1 tăng tươi nhẹ, giữ kịch bản V2. `production-brief.md` và `timeline.json` lưu kịch bản V1 cũ để đối chiếu.

## Trạng thái — BRIEF V2 + chỉnh V5 (bản DRAFT; phần mô tả bên dưới là lịch sử trước V5, nền/logo/màu dây đã thay như đoạn trên)

Brief V2 (8 cảnh): 00–03 hook nhanh · 03–07 reveal + cắm điện · 07–10 tốc độ 400 · 10–13 đa thiết bị (nhà → văn phòng) · 13–16 giá 137.000Đ · 16–20 mượn/mua · 20–26 hộp quà + ưu đãi · 26–30 end frame.
Brief V1 (8 cảnh) lưu ở `archive/` (app-v1.js, mobiwifi-launch-v1.js).

| Hạng mục | Trạng thái |
|---|---|
| Hình + chuyển động | **Nền V1 tăng tươi đã duyệt, giữ nguyên gradient.** Thêm mạch công nghệ mờ phía sau nội dung. Khung kết căn chung trục x=1340 cho logo / CTA / chữ / URL; navy `#0C1B50` đỡ logo trắng–đỏ, CTA đỏ có ánh lướt nhẹ. Sau 27,1s chỉ giữ layout / chữ; line quanh máy, nền mạch và ánh CTA vẫn chuyển động đến 30s. Giữ kịch bản và các mốc V2 |
| Thiết bị | Packshot `assets/wifi5g.png` (khách cung cấp). Ổ điện + dây nguồn + đầu cắm là đồ hoạ vẽ thêm (ảnh mặt trước không có dây) |
| Logo | **MobiFone trắng-đỏ** `assets/mobifone-logo-white-red.png` — lấy từ `hanoi.mobifone.vn/styles/img/MBF_QuyChuanLogo_160219-03.png` (bản gốc ở `source/mobifone/branding/web/`). Cũng có sẵn logo "mobiwifi" trắng-đỏ ở cùng thư mục (`mobiwifi-white-red.png`), chưa dùng |
| Landing | `hanoi.mobifone.vn/wifi5g` (đã bỏ dấu `/` cuối, chưa có QR) |
| Nhạc | **26/11/2026: đổi sang `audio/atlasaudio-digital-technology-617560.mp3`** (không dính Content ID) → `node promo/mobiwifi/tools/build-music-atlas.mjs` → `audio/music-edit.mp3` (99,5→120 BPM, 0–3s mở đầu nhẹ, nhảy sang đoạn sôi động ở 3,0s; kick rơi đúng lưới 0,5s; `volume` 0.26 để cân loudness với bản cũ). Bản Pixabay cũ lưu `music-edit-old-pixabay.mp3` (`music.mp3` + `build-music.mjs`) |
| VO | **Cần thu lại** (lời brief V2) → `audio/vo2/v01…v08.mp3`, danh sách: `scripts/mobiwifi-5g/voice-list.md`. Hiện đang trộn tạm bộ V2 cũ (`VOICE_READY=true`), chưa phải lời V5 |
| Cần khách xác nhận | "Cước chỉ 100K/tháng khi mua thiết bị" vs 137.000Đ/tháng; brief ghi "ba thẻ" ưu đãi nhưng chỉ có 2 (đã làm 2 thẻ) |
| Bỏ so với V1 | Các câu điều kiện draft (tốc độ / vùng phủ / giá quy đổi) — brief V2 không có |

Khi xem trực tiếp, thanh dưới cùng (ngoài khung video) hiện nhãn trạng thái; thanh này **không** có trong video render.

## Cấu trúc

- `index.html`, `style.css`, `app.js` — giao diện, chuyển động, SFX. `renderAt(t)` tính đủ trạng thái ở bất kỳ mốc nào (không phụ thuộc đã chạy qua cảnh trước); GSAP master timeline (paused) cho chữ/panel, hàm thuần theo t cho cáp/sóng/số/hạt.
- `mobiwifi-launch.js` — token màu theo vai trò, bảng nền `MOBI.surfaces` kế thừa V1 (gồm hook và end frame), `endLayoutHold` chỉ giữ layout cuối, nội dung chữ, mốc VO và cấu hình âm thanh (`QUIZ_DATA.audio`; cờ `VOICE_READY`/`MUSIC_READY`).
- `assets/` — packshot wifi5g.png, logo, font Inter (local). `vendor/gsap.min.js`. `audio/vo2/` — nơi đặt file thoại V2 (`audio/vo/` là thoại V1 cũ).
- Dải cáp/sóng: mỗi dải 13 điểm neo → 12 đoạn cubic (cùng topology) nên nội suy được giữa các hình (nút thắt → sóng → nhánh kết nối → viền panel → dải sáng end frame).

## Chạy

Xem trực tiếp: mở `promo/mobiwifi/index.html` trong Chrome (có nút ▶/❚❚, thanh tua và link nhảy tới các mốc review). `?t=20.6` để mở sẵn tại một mốc.

Chạy từ gốc workspace:

```powershell
# chụp 8 khung review (đọc xong nhớ xoá out/mobiwifi-5g/snap_*.png)
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --snap=2.2,5.8,9.5,13.7,17.2,20.6,23.4,28.5
# preview chuyển động 8s đầu (cáp → sóng → reveal), nhanh (~30s)
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --limit=8 --fast
# render bản đầy đủ 30s (hình + VO + nhạc + SFX) -> out/mobiwifi-5g/mobiwifi-launch_landscape.mp4
node tools/render.mjs --page=promo/mobiwifi/index.html --data=promo/mobiwifi/mobiwifi-launch.js --formats=landscape --fps=30 --out=out/mobiwifi-5g --crf=18
```

Kiểm tra file: `ffprobe -v error -show_entries stream=width,height,r_frame_rate,nb_frames -of default=nw=1 out/mobiwifi-5g/mobiwifi-launch_landscape.mp4` (kỳ vọng 1920×1080, 30/1, 900 khung hình).

## Trước khi phát hành

URL thật và logo trắng–đỏ đã được áp dụng. VO V5 vẫn đang chờ file thu mới (đang dùng bộ V2 cũ); trạng thái nội dung / audio ở bảng trên. [Trang so sánh hiện hành và preview chuyển động 4 giây cuối](../scripts/mobiwifi-5g/style-review/index.html). Kiểm tra mới: `node promo/mobiwifi/tools/check-end-frame.mjs --preview`; ảnh / báo cáo / clip ngắn / code trước sửa ở `out/mobiwifi-cta-tech/`. Chưa xuất lại MP4 đầy đủ; file MP4 cũ chưa phản ánh thay đổi này.
