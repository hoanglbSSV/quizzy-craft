# Huế 2026 — Sổ tay tương tác

Mở `handbook.html` trực tiếp bằng Chrome hoặc Edge, hoặc qua máy chủ tĩnh của workspace. Không cần build. Ảnh đã lưu tại `assets/`; font Inter dùng bản có sẵn trong `node_modules` của workspace, có font hệ thống dự phòng.

- Máy tính: hai trang mỗi lần. Bấm mũi tên, phím ← / → hoặc tab mùa để lật.
- Điện thoại: một trang mỗi lần; có thể vuốt ngang để lật, cuộn dọc bên trong trang để đọc hết nội dung dài.
- “Viết một lời hẹn” mở trang ghi chú. Ghi chú lưu bằng localStorage trên trình duyệt hiện tại; trạng thái báo nếu trình duyệt chặn lưu.
- “In sổ tay” mở hộp thoại in, hiển thị đủ 12 trang A5. Chọn in nền để giữ màu giấy và bìa. Khi xuất bằng trình duyệt, tắt header/footer mặc định.
- Hỗ trợ thiết lập giảm chuyển động của hệ điều hành; không chạy hiệu ứng lật khi thiết lập này bật.

Xuất PDF bằng tiện ích sẵn có:

```powershell
node labs/hue2026/export-pdf.mjs
```

Chụp kiểm tra các trang theo bố cục in:

```powershell
node labs/hue2026/export-pdf.mjs --snap=1,3,9
```

Nguồn dữ kiện nằm trong từng trang. Tác giả, giấy phép và liên kết ảnh nằm trong hộp “Tư liệu & nguồn ảnh” ở trang 12 và `assets/credits.json`. Minh họa bó hương và cửa sổ mưa dùng CSS. `fetch-assets.mjs` là tiện ích tải lại ảnh và metadata, cần mạng; không chạy khi đọc sổ tay. Ảnh cũ không được giới thiệu là ảnh chụp năm 2026.
