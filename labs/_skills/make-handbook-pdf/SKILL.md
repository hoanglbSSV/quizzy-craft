---
name: make-handbook-pdf
description: Làm ấn phẩm trang tĩnh HTML → PDF/bản in (sổ tay du lịch, brochure, cẩm nang) khổ A5 dọc nhiều trang, tiếng Việt, kèm bản đọc tương tác trên web (lật trang, in). Dùng khi người dùng muốn sổ tay/tài liệu in hoặc PDF thay vì video. Mẫu "Huế 2026" trong labs/hue2026/ (12 trang A5).
argument-hint: <chủ đề + nội dung/dàn ý + số trang + phong cách>
---

# Sổ tay / ấn phẩm PDF (labs/hue2026/)

Không qua `tools/render.mjs` (không phải video). Quy ước chung (chụp thử trước, đừng bịa dữ kiện): skill `new-video-format`. Nội dung tiếng Việt có dấu (kiểm tra font).

## Có gì sẵn
- `labs/hue2026/handbook.html` (các `<section class="page ...">` theo thứ tự trang, ghi chú `<!-- ===== Trang NN — Tên ===== -->`), `style.css`, `handbook.js` (lật trang, tab mùa, ghi chú localStorage, nút in), `export-pdf.mjs`, `fetch-assets.mjs` (tải ảnh Wikimedia + ghi `assets/credits.json`), `assets/` (ảnh, font Noto Serif), `README.md`.
- Nội dung gốc/style/kịch bản phim đi kèm: `scripts/hue-2026/hue-2026-handbook.md`, `-style.md` (bảng màu theo vai trò, font, cỡ chữ, khổ A5 148×210mm, lề 12–15mm, bleed 3mm nếu in tràn lề), `-kich-ban.md` (phim 6 phút, chưa làm).
- Xuất: `node labs/hue2026/export-pdf.mjs` → `out/hue-2026-handbook.pdf` (`emulateMedia print`, `preferCSSPageSize`, `printBackground`). Chụp trang: `node labs/hue2026/export-pdf.mjs --snap=1,4,9` → `out/snap_hue_NN.png` (viewport 700×900, scale 2).

## Quy trình
1. **Chốt nội dung gốc** thành file `scripts/<ten>/<ten>-handbook.md` (theo trang: tiêu đề, thân bài, ghi chú, nguồn). Dữ kiện có thật (địa điểm, giờ mở cửa, giá, số điện thoại): đối chiếu nguồn, không chắc thì đánh dấu "cần kiểm tra", không bịa. Ghi nguồn ảnh/giấy phép.
2. **Style** vào `scripts/<ten>/<ten>-style.md`: hướng sáng tạo, bảng màu theo vai trò (giấy nền, mực, nhận diện, màu theo chương), font (Noto Serif tên chương, Noto Sans thân bài; kiểm đủ dấu tiếng Việt), cỡ chữ (tên 30–36pt, chương 22–26pt, thân 10,5–11,5pt, dòng 1,45, chú thích ≥ 9pt).
3. **Copy `labs/hue2026/` sang `<ten>/`** (đổi tên, xoá `assets` ảnh cũ và `credits.json`, sửa `title`, đường dẫn trong `export-pdf.mjs` đang trỏ `handbook.html` và tên PDF). Dàn từng trang đúng thứ tự: mỗi `.page` cố định khổ A5; nội dung tràn trang là lỗi, rút bớt hoặc tách trang.
4. **Ảnh**: chưa có ảnh thật → khung giữ chỗ `.photo`; lấy ảnh Wikimedia bằng `fetch-assets.mjs` (sửa danh sách `items`) rồi giữ `credits.json` + hộp "Tư liệu & nguồn ảnh" ở trang cuối. Ảnh khách/tự chụp: ghi nguồn. Minh hoạ nhỏ vẽ bằng CSS/SVG.
5. **Kiểm tra** (luôn, theo lô vài trang một): `node <ten>/export-pdf.mjs --snap=1,2,3` rồi đọc `out/snap_*.png`: chữ tràn/cắt, dấu tiếng Việt, lề gáy, tương phản màu, ảnh méo, thứ tự trang. Xoá `out/snap_*.png` sau khi xem.
6. **Xuất PDF** `node <ten>/export-pdf.mjs` (nhanh, có thể tự chạy). Kiểm tra số trang = số `.page` (ví dụ 12) và mở thử: `ffprobe` không dùng cho PDF; dùng đọc trang bằng Read (pages) khi cần.
7. In ghim giữa: số trang bội số 4. Nếu in tràn lề, xác nhận yêu cầu nhà in.

## Lỗi hay gặp
- In từ trình duyệt thường: bật "Đồ hoạ nền", tắt header/footer; `export-pdf.mjs` đã xử lý bằng `printBackground`.
- Font hệ thống thiếu → chữ nhảy font, nên dùng font cục bộ trong `assets/`.
- `networkidle0` treo nếu có tài nguyên mạng: chỉ dùng file cục bộ.
- Đang còn trang chưa dàn (Huế: 08–12) → ghi trạng thái ở đầu README để người sau tiếp tục.

## Báo cáo cuối
Trang đã dàn / còn lại, nguồn ảnh + giấy phép, các dữ kiện cần xác minh, lệnh chụp/xuất, vị trí PDF.
