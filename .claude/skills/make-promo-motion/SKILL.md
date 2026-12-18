---
name: make-promo-motion
description: 'Làm video motion graphic giới thiệu/quảng cáo sản phẩm, TVC quảng cáo 15–60s và launch video (thường tiếng Việt, ngang 1920×1080 và/hoặc dọc 9:16, 30fps, 15s đến vài phút) bằng HTML + GSAP: nhiều cảnh, lời đọc VO bám timeline, nhạc dựng khớp phách, token màu theo nhận diện thương hiệu. Dùng khi người dùng có brief khách hàng/sản phẩm (logo, packshot, kịch bản VO) và muốn video quảng cáo hoặc launch video. Mẫu: XLINK HRM (4:50) và MobiWifi 5G (30s).'
argument-hint: <brief sản phẩm + kịch bản VO + logo/packshot + thời lượng>
---

# Motion graphic quảng cáo (promo/xlink/, promo/mobiwifi/)

Mỗi dự án một thư mục `promo/<ten>/`. Ngôn ngữ hiển thị theo brief (thường **tiếng Việt**: kiểm tra dấu/ font hỗ trợ `vietnamese`). Quy ước chung: skill `new-video-format`. Render qua `tools/render.mjs` (đồng hồ ảo).

## Hai mẫu, chọn mẫu gần nhất rồi copy sang `promo/<ten>/`
| | `promo/mobiwifi/` (30s) | `promo/xlink/` (4:50) |
|---|---|---|
| Cấu trúc | một `app.js`, `renderAt(t)` tính đủ trạng thái tại mọi mốc; GSAP master timeline paused cho chữ/panel, hàm thuần theo t cho cáp/sóng/số/hạt | tách theo cảnh: `timeline.js` (nguồn thời gian), `scenes/s1…s6.js`, `core.js`, `comps.js`, `boot.js` |
| Dữ liệu | `mobiwifi-launch.js`: `MOBI.tokens/surfaces/text/voice`, `audio`, cờ `VOICE_READY`/`MUSIC_READY` | `xlink-launch.js` (audio) + `timeline.js` (SCENES, BEATS, 41 CLIPS thoại với `text`, `beat`, `at/gap/lead`) |
| Hợp lý khi | video ngắn nhịp nhanh, hoạt họa tinh chỉnh từng khung | video dài nhiều chương, thoại nhiều, cần phụ đề SRT |
| Xem trực tiếp | mở `index.html` (nút ▶, thanh tua, `?t=20.6`) | tương tự `?t=` |

**Bản dọc 9:16:** mobiwifi có `portrait.html` + `app-portrait.js` + `style-portrait.css` (dùng chung dữ liệu/VO/nhạc, chỉ đổi bố cục; render `--formats=shorts`). Làm bản dọc cho dự án khác: copy cách này, không tham số hoá app ngang đã duyệt.

## Quy trình
1. **Nhận brief và đóng băng sự thật**: tên sản phẩm, thông điệp, kịch bản VO nguyên văn của khách (lưu vào `scripts/<ten>/client-script.md`), số liệu/giá/điều kiện, URL, logo/packshot khách cung cấp (đặt `source/<ten>/` gốc, bản dùng ở `promo/<ten>/assets/`). **Không bịa thông số/giá/vùng phủ**; điều kiện chưa rõ (vd giá vs "cước chỉ 100K") → ghi vào mục "Cần khách xác nhận" trong README. Ảnh/logo thiếu → dùng ảnh sample được ghi nhãn rõ, nhắc thay trước khi phát hành.
2. **Tài liệu dẫn đường** trong `scripts/<ten>/`: `README.md` (trạng thái), `production-brief.md` (cảnh, mốc giây, chỉ đạo hình), `voice-list.md` (file thoại + giới hạn độ dài theo khe cảnh), style (token màu theo vai trò, font, nền), tham khảo (`reference-analysis.md`: phân biệt quan sát và đề xuất). Có phản hồi khách nhiều đợt → viết brief hiệu chỉnh riêng (ví dụ `client-feedback-brief-v5.md`, `background-correction-*.md`) thay vì sửa chồng lên brief cũ; bản cũ lưu `archive/`.
3. **Thiết kế token trước**: màu theo vai trò (`tokens`), bảng nền từng cảnh (`surfaces`), font local (`assets/fonts.css`, Inter có subset vietnamese; không tải mạng). Khách chê màu → đo màu từ ảnh khách đưa, sửa token, chụp so sánh trước/sau (`capture-review.mjs`).
4. **Cảnh và timeline**: mọi mốc hình **tuyệt đối theo giây** hoặc bám clip thoại (xlink: `XL_TL.at/when`; mobiwifi: `voice[].start`). Mọi cắt cảnh nằm trên phách nhạc nếu có nhạc (120 BPM → 0,5s). Giữ khung cuối ổn định (end frame: logo / CTA / URL cùng trục), phần động nền (đường sóng, ánh CTA) vẫn chạy tới hết video để không "đơ" ở giây cuối.
5. **Thoại**: có file → mobiwifi `node promo/mobiwifi/tools/fit-voice.mjs` (cắt lặng, rút quãng ngắt, tăng tốc nhẹ, ghi `end`), đổi `VOICE_READY=true`; xlink `node promo/xlink/tools/vo-durations.mjs` rồi `node promo/xlink/tools/check-timeline.mjs` (in lịch + cảnh báo TRÀN nhịp). Chưa có thoại → trộn tạm hoặc bỏ qua (render chỉ cảnh báo). Phụ đề burn-in chỉ cho câu chưa hiện thành chữ lớn (xlink `CAP_HIDE`); SRT: `node promo/xlink/tools/xlink-srt.mjs`.
6. **Nhạc**: `node promo/<ten>/tools/build-music.mjs` (co/giãn về BPM đích, cắt, crossfade, nhát cuối trùng câu chốt/logo). Phân tích BPM: `python promo/mobiwifi/tools/analyze-music.py <mp3>`. Cấu hình `audio.music {file, volume, fadeIn, fadeOut, filter}`, `duck`, `targetLufs -16`. Chọn nhạc có quyền sử dụng.
7. **Kiểm tra** (luôn trước render): chụp khung theo mốc cảnh
   `node tools/render.mjs --page=promo/<ten>/index.html --data=promo/<ten>/<ten>-launch.js --formats=landscape --fps=30 --out=out/<ten> --snap=<giây,...>`
   Mốc: giữa mỗi cảnh + mọi chuyển cảnh + 2 mốc cuối. Soát: chữ tràn/dấu tiếng Việt bị cắt, logo nền đủ tương phản, packshot đúng tỉ lệ, số liệu khớp VO, safe area. Script kiểm riêng: `node promo/mobiwifi/tools/check-end-frame.mjs [--preview]`. Duyệt chuyển động: `--limit=8 --fast`. Xoá `out/**/snap_*.png` sau khi xem.
8. **Render (người dùng tự chạy)**: `node tools/render.mjs --page=promo/<ten>/index.html --data=promo/<ten>/<ten>-launch.js --formats=landscape --fps=30 --out=out/<ten> --crf=18`. Kiểm file: `ffprobe -show_entries stream=width,height,r_frame_rate,nb_frames` (kỳ vọng 1920×1080, 30fps, đúng số khung).

## Lỗi hay gặp
- Thoại dài hơn khe cảnh: rút lời hoặc tăng nhẹ tốc độ ≤ ×1.08; dồn mốc cảnh sau cho khớp (ghi lý do trong dữ liệu).
- Dây/đường cong morph giữa các hình cần **cùng topology** (cùng số điểm neo) mới nội suy mượt.
- GSAP: dùng timeline paused và `seek/progress` theo `t`, không `play()`; không `Date`, `Math.random` ngoài PRNG seed.
- Nền sáng làm logo trắng mất nét: dùng khối nền navy đỡ logo hoặc vùng gradient sâu phía logo.
- Khách phản hồi nhiều vòng: ghi rõ phiên bản hiện hành trong README (đầu file) để người sau không dùng nhầm hướng cũ.

## Báo cáo cuối
Cảnh/thời lượng đã dựng, trạng thái từng hạng mục (hình, VO, nhạc, logo, URL) dạng bảng, mục cần khách xác nhận, lệnh snap/render, file còn thiếu.
