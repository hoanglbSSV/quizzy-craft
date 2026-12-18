# Thuần Chay.vn · Bột Nghệ Gạo Lứt: Performance Ads 9:16

**Phiên bản hiện hành (18/12/2026): bản demo khoảng 23,7 giây**, gồm Phần 1 Hook, Phần 2 Curcumin, packshot CTA không lời và outro gốc. Footage khách chưa gửi, nên mọi cảnh quay hiện là stock Pixabay dùng tạm. Voice là bản AI demo (**Saigon Lily**, `eleven_v3`).

- Spec gốc: [production-spec.md](production-spec.md) (lưu nguyên văn)
- Lời đọc gốc: [client-script.md](client-script.md)
- Code: [promo/thuan-chay/](../../promo/thuan-chay/). Dữ liệu dùng chung (cụm phụ đề, mốc theo từ, footage, âm thanh) nằm trong [script.js](../../promo/thuan-chay/script.js).

## Quy trình (mọi mốc bám theo từ do whisper trả về, không ghi số giây cứng)

```bash
node promo/thuan-chay/tools/voice.mjs demo        # voice AI (ElevenLabs eleven_v3 · Saigon Lily, có cache). Đã có voice khách thì bỏ bước này
node promo/thuan-chay/tools/sync.mjs demo         # faster-whisper large-v3 → so khớp lời → promo/thuan-chay/thuan-chay-demo.js + out/thuan-chay/thuan-chay-demo.vi.srt
#   voice thật của khách:  node promo/thuan-chay/tools/sync.mjs demo --voice="<đường dẫn file>"
node promo/thuan-chay/tools/prep.mjs              # crop 9:16 + chỉnh màu eq(0.03/1.04/1.08) + H.264 GOP ngắn → assets/clips/
node tools/render.mjs --page=promo/thuan-chay/index.html --data=promo/thuan-chay/thuan-chay-demo.js --formats=shorts --fps=30 --out=out/thuan-chay --snap=2,4.6,9.8,12.6,14.5,18.2   # chụp thử
node tools/render.mjs --page=promo/thuan-chay/index.html --data=promo/thuan-chay/thuan-chay-demo.js --formats=shorts --fps=30 --out=out/thuan-chay --crf=16          # render (người dùng tự chạy)
node promo/thuan-chay/tools/finish.mjs demo --shots=2,9.8,14.5,18.2,20   # nối outro gốc bằng ffmpeg xfade 0.25 s → out/thuan-chay/thuan-chay-demo_final.mp4 + ảnh kiểm tra
```

Xem trực tiếp trong trình duyệt: mở `promo/thuan-chay/index.html` (có thể thêm `?t=12.5`, hoặc `?safe=1` hay ô "safe-zone" để bật lưới vùng UI TikTok/Reels có thể che: trên 130 px, dưới 300 px, cột phải 130 px).

Kiểm safe-zone ngày 18/12: logo, card và pill đều nằm ngoài vùng bị che. Nếu dùng vùng đáy dè dặt hơn (370 px, khi mô tả TikTok dài hai dòng), Subtext ở `bottom 310` và nút CTA ở `bottom 330` lấn vào khoảng 60 px. Spec đang khoá vị trí 310, nên chỉ dời lên khi khách đồng ý.

## Trạng thái từng hạng mục

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Design token, 4 component, safe-zone | ✅ đúng spec | Phong cách Editorial Organic (bỏ chấm tròn halo SaaS, logo halo mềm không đóng hộp, packshot studio có bóng tiếp xúc 2 tầng, dải cong đồng bộ outro). Logo `top 150 / left 56 / 170 px`, Subtext `bottom 310`, Card/Tag trong `top 292–550` |
| Đồng bộ theo whisper | ✅ | Khớp 55/62 âm tiết (`DOC_ALIGN_PROMPT=0` tránh drop câu đầu). Card, tag, cắt cảnh, phụ đề và SFX đều suy ra từ `CUES` / `CUTS` |
| Voice | ⚠ AI demo | "Saigon Lily" (`WFDoCi084FlAxSbpBEfC`, nữ miền Nam ấm áp), `eleven_v3`, dài 19,33 s. Đọc chuẩn dấu tiếng Việt và phát âm tự nhiên từ "curcumin" |
| Footage | ⚠ **TẠM** Pixabay | Xem bảng nguồn bên dưới. Thay bằng footage khách: sửa `CLIPS` trong script.js rồi chạy `prep.mjs` |
| Packshot | ⚠ ảnh web | Ảnh lon chính thức trên thuanchay.vn, đã tách nền (`assets/can.png`, 540×760). Nên xin khách file packshot gốc độ phân giải cao |
| Logo | ✅ | PNG chính thức trên thuanchay.vn (`source/thuan-chay/web/`) |
| Outro | ✅ | Ghép nguyên file gốc bằng `xfade` 0.25 s (finish.mjs). File gốc không có tiếng |
| Nhạc | ⚠ tạm | *Real Life* của greenrocketaudio, 105,5 BPM, bài sạch đã kiểm trong kho. Không phải acoustic/piano đúng mô tả spec, cần chọn bài khác cho bản chính thức. Sau ducking nhạc ở −21,2 dB so với giọng. Fade-out 0,6 s ở cuối |
| SFX | ⚠ tạm | `assets/sfx/`: pop (card), tick (pill), whoosh (cắt sang nghệ), ding (CTA). Chưa có chime, sparkle hay tiếng nước |
| Phụ đề `.srt` | ✅ | `out/thuan-chay/thuan-chay-demo.vi.srt` (sinh mỗi lần sync) |

## Nguồn dùng tạm

| Cảnh | File | Nguồn |
|---|---|---|
| hook (thay Shot 1) | `source/thuan-chay/stock/s1b-woman-bed-sip.mp4` | Pixabay video 86867 |
| rice (thay Shot 5: nghệ trám) | `s3-turmeric-rice.mp4` | Pixabay video 319815 |
| sip (thay Shot 9) | `s1-woman-sip.mp4` | Pixabay video 78736 |
| skin (da căng mịn) | `s5-skin-glow.mp4` | Pixabay video 178472 |
| nền packshot (ảnh mờ ly nghệ) | `s4-golden-latte.jpg` | Pixabay ảnh 3492107 |
| lon sản phẩm, logo | `source/thuan-chay/web/` | thuanchay.vn (xem `sources.txt`) |

Chi tiết link nằm trong `source/thuan-chay/stock/sources.txt`. Giấy phép Pixabay Content License cho phép dùng miễn phí. Cảnh người mẫu stock không phải người của thương hiệu, **không dùng cho bản phát hành**.

## Lệch so với spec trong bản demo (có chủ đích)

- Bản demo chỉ dựng Phần 1 và 2, cộng packshot CTA không lời (2,2 s) để có cảnh nút MUA NGAY và cảnh nối outro.
- Shot 2 (mẫu giơ hộp) và Shot 3/4/6 chưa có footage. Thay bằng cảnh hero motion: lon trên nền mint với các vòng cong lấy từ outro.
- Phụ đề hiện cả lúc card social proof đang trên màn hình, đúng như spec, dù hai thứ trùng nội dung.

## Cần khách xác nhận / cung cấp

1. Footage quay sản phẩm: Shot 1–4, 6, 8–12. Clip iPhone HEVC vẫn dùng được vì `prep.mjs` tự chuyển sang H.264.
2. Voice thật. Nếu dùng voice AI, khách duyệt giọng và cách đọc "curcumin".
3. Câu công dụng trên pill: "Chống oxy hóa" **không có trong lời đọc**. Thêm vào đó các câu "Mờ thâm sáng da", "dạ dày khỏe", "hỗ trợ giữ dáng": TikTok và Meta hay từ chối quảng cáo thực phẩm có câu nhận công dụng sức khoẻ.
4. File packshot gốc của lon (PNG nền trong, độ phân giải cao).
5. Nhạc nền acoustic hoặc piano cho bản chính thức (có giấy phép).
