# FAST FOOD – Cái giá của sự tiện lợi

Motion graphic / kinetic typography 16:9, tổng **120 giây** (người dùng chốt 12/12/2026; brief gốc ghi 90 giây). Dựng bằng code thuần (phương án A, skill `make-promo-motion`), code ở `promo/fast-food/`.

**Phiên bản hiện hành: demo 30 giây đầu (cảnh 01 + 02), chưa nhạc, chưa VO thật.**

## Trạng thái

| Hạng mục | Trạng thái |
|---|---|
| Cảnh 01 FAST + FOOD (0 → ~17,3s) | Đã dựng: va chạm chữ, uốn vòng, kim đồng hồ quét lộ pizza, lật thành hamburger, lùi máy ra bàn tiệc, DELICIOUS? CONVENIENT? |
| Cảnh 02 CÁM DỖ (~17,3 → 30s) | Đã dựng: không khí trầm xuống, nhân vật, dòng thức ăn vào dạ dày (x-quang), lịch MỖI NGÀY, ĐƯỜNG · MUỐI · CHẤT BÉO / KHÔNG LÀNH MẠNH, nhân vật béo dần, dạ dày báo đỏ |
| Cảnh 03–06 (30 → 120s) | Chưa dựng (dàn ý: [production-brief.md](production-brief.md)) |
| VO | Chưa có. Mốc từ đang **ước lượng** 5 âm tiết/giây; hình bám theo từ nên sẽ tự dời khi có VO thật ([voice-list.md](voice-list.md)) |
| Nhạc | Người dùng tự tìm (không dùng trong demo) |
| SFX | Tổng hợp bằng code (`promo/fast-food/sfx.js`): whoosh, va chạm, tích tắc, pop, nuốt, bíp cảnh báo |
| Font | Anton + Plus Jakarta Sans có subset tiếng Việt (OFL), cục bộ `promo/fast-food/assets/fonts/` |
| Bàn giao file Canva | Người dùng tự liên hệ khách (repo không xuất được file Canva; có thể giao SVG tách lớp) |

## Lệnh

```powershell
node promo/fast-food/tools/prepare-data.mjs        # sau khi thêm/sửa VO hoặc sửa scripts/fast-food/vo.json
node tools/render.mjs --page=promo/fast-food/index.html --data=promo/fast-food/fast-food-demo.js --formats=landscape --fps=30 --out=out/fast-food --snap=0.8,3.3,6.4,8.5,15.2,18.6,23.4,29.9
node tools/render.mjs --page=promo/fast-food/index.html --data=promo/fast-food/fast-food-demo.js --formats=landscape --fps=30 --out=out/fast-food --crf=18
```

Xem trực tiếp: `node tools/serve.mjs` rồi mở `/promo/fast-food/index.html` (nút Play, thanh tua, `?t=12.5`).

## Lỗi chữ / nội dung trong brief đã sửa

| Brief gốc | Dùng trong video | Lý do |
|---|---|---|
| KENETIC TYPOGRAPHY | KINETIC TYPOGRAPHY | chính tả (chỉ trong tài liệu) |
| “rong nhịp sống hiện đại…” | “Trong nhịp sống hiện đại…” | thiếu chữ |
| oganic | **bỏ ORGANIC** khỏi từ khoá cảnh 06 | mục 8 của brief: không đồng nhất organic với lành mạnh |
| SCIENTICALLY | SCIENTIFICALLY → đề xuất câu chốt **EAT SLOWLY · EAT SMART · STAY HEALTHY** | chính tả; “scientifically” đọc gượng trên màn hình |
| STRONG HEAL | STAY HEALTHY | sai nghĩa |
| “nâng cao sức đề kháng” (bị ngắt dòng “sức đề / kháng”) | giữ nguyên | chỉ là ngắt dòng |
| “chuyển thành ẢNH pizza” | pizza **minh hoạ** phẳng | brief mục 2: không trộn ảnh thật với minh hoạ |
| Chỉ số trên máy đo huyết áp (cảnh 03–04) | số minh hoạ, không đọc trong VO, không ghi như dữ kiện | brief mục 8 |

## Quyết định dựng (demo)

- Câu hỏi “Vậy điều gì đang thực sự diễn ra bên trong cơ thể…?” chuyển sang **đầu cảnh 03 (30s)**: lời cảnh 01 + 02 trong brief dài ~32s, không vừa 30s nếu giữ câu hỏi.
- Ranh giới cảnh 01/02 không cố định ở 15s mà theo VO: cảnh 02 bắt đầu ngay trước “Thế nhưng…”.
- Món ăn “bung ra từ nhiều hướng” (cảnh 02 trong brief) được làm ngay khi VO đọc danh sách món (cảnh 01): mỗi món bay vào đúng lúc được gọi tên.
- Lịch “MỖI NGÀY” ở cảnh 02 nhấn ý **thói quen lặp lại**, không phải một bữa ăn (brief mục 8).
- Chữ không dùng khung sticker / bóng đổ cứng; chữ hỏi vẽ nét rồi mới tô (“chữ cách điệu nét”).

## Cần khách xác nhận

1. Tổng 120 giây (brief ghi 90 giây) và việc chuyển câu hỏi sang cảnh 03.
2. Câu chốt tiếng Anh đề xuất: EAT SLOWLY · EAT SMART · STAY HEALTHY (thay “EAT SLOWLY, SCIENTICALLY, STRONG HEAL”).
3. Hình thức bàn giao thay cho file Canva.
4. Phong cách nhân vật (khối phẳng tối giản như demo) trước khi dựng cảnh bệnh viện và cảnh vận động.
