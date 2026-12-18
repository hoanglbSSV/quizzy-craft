# SFinance Huế · Reels / TikTok

Bản dựng hiện hành dài 14,5 giây, 1080 × 1920, 60 fps. Ảnh tràn khung, chuyển điểm nhìn theo phách và cắt cận quạt ở cảnh hạn mức. Kịch bản khách nằm trong [client-script.md](client-script.md). Ba ảnh gốc nằm tại `source/sfinance-hue/`.

## Xem thử và render

Chuẩn bị bản nhạc cục bộ và tạo mix để xem trước có tiếng.

```powershell
node promo/sfinance-hue/tools/prepare-music.mjs
node tools/render.mjs --page=promo/sfinance-hue/index.html --data=promo/sfinance-hue/sfinance-hue.js --formats=shorts --fps=60 --out=out/sfinance-hue-v2 --audio-only
```

Mở `http://localhost:5173/promo/sfinance-hue/` sau khi chạy `node tools/serve.mjs`. Trang có nút phát và thanh tua.

Chụp thử giữa các cảnh và hai mốc cuối.

```powershell
node tools/render.mjs --page=promo/sfinance-hue/index.html --data=promo/sfinance-hue/sfinance-hue.js --formats=shorts --fps=60 --out=out/sfinance-hue-v2 --snap=0.65,2.81,3.15,4.12,5,5.55,6.63,7.4,9.46,10.15,11.75,14.45
```

Lệnh xuất MP4 H.264 ở `out/sfinance-hue-v2/sfinance-hue_shorts.mp4` (870 khung).

```powershell
node tools/render.mjs --page=promo/sfinance-hue/index.html --data=promo/sfinance-hue/sfinance-hue.js --formats=shorts --fps=60 --out=out/sfinance-hue-v2 --crf=18
```

## Thành phần

| Hạng mục | Bản dựng hiện tại |
| --- | --- |
| Hình | 3 ảnh khách gửi. Ảnh đội hình ngang đã cắt phần trên 43% để bỏ trọn băng rôn. Các góc cận giữa, trái, phải nối tiếp nhau, rồi lộ hai nửa đội hình theo chiều dọc. |
| Nhận diện | Tên SFinance Huế trình bày bằng chữ với bảng màu theo brief. Website đặt ở cảnh cuối. |
| Thoại | 4 đoạn ElevenLabs giọng TVC Ái Hạnh, ghép theo [voice-list.md](voice-list.md). Bản MP3 đã nằm trong repo để render cục bộ. |
| Nhạc và SFX | “House Fest” của Alejandro Magaña (A. M.), co nhịp đo được từ 124 lên 128 BPM, drop ở 3,00 giây. Hiệu ứng chuyển cảnh dùng bộ âm thanh tổng hợp của `promo/fast-food/`. |

Nhạc nguồn chỉ lưu cục bộ trong `out/sfinance-hue-v2/music/`. [Track House Fest trên Mixkit](https://mixkit.co/free-stock-music/house/) · [Giấy phép nhạc Mixkit](https://mixkit.co/license/modal/musicFree/)

Khi cần tạo lại VO, chạy `node --env-file=.env promo/sfinance-hue/tools/generate-voice.mjs` từ gốc repo. Có thể thêm mã câu, ví dụ `v02`, để chỉ tạo lại câu đó. File thô đã tải nằm trong `out/sfinance-hue/tts/` và được tái sử dụng khi câu và cấu hình giọng khớp.

## Điều kiện sản phẩm trong bản dựng

VO nói «Chuẩn bị căn cước công dân» và thẻ hình ghi «Chuẩn bị CCCD» vì điều kiện hồ sơ có thể thay đổi. Thẻ giải ngân ghi «Có thể giải ngân trong ngày» và «Sau khi hồ sơ được duyệt». Hạn mức dùng «đến 100 triệu» kèm dòng «Hạn mức theo hồ sơ được duyệt». [Thông tin khoản vay SFinance](https://www.sfinance.com.vn/kien-thuc/vay-100-trieu)
