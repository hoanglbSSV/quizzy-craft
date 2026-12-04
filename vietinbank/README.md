# Làm mờ QR trong TVC VietinBank

Video gốc: `4K_VIETVER_TVC VTB_NP 1509.mp4` — 3840×2160, 25 fps, 1.822 khung hình, dài 72,88 giây.

Video kết quả: **`4K_VIETVER_TVC_VTB_NP_1509_QR_blurred.mp4`**.

Bản xuất đã kiểm tra: khoảng 149 MB, 3840×2160, 25 fps, đủ 1.822 khung hình. SHA-256 của dữ liệu gói âm thanh trùng bản gốc. Hình dài 72,88 giây; container MP4 dài 72,896 giây do giữ nguyên gói AAC cuối. Ảnh đối chiếu nằm ở `out/vietinbank/qr-blur-comparison.jpg`; kết quả kiểm tra ở `out/vietinbank/validation.json`.

QR được phủ Gaussian blur có mép mềm. Các mã trên bảng, màn hình điện thoại, hiệu ứng vé và bản đồ có vùng che riêng. Khi có hai mã cùng xuất hiện, cả hai được che. Bản xuất giữ độ phân giải 4K và sao chép luồng âm thanh AAC từ bản gốc; hình ảnh được mã hóa lại bằng H.264 CRF 18.

## Cách hoạt động

`qr-tracks.json` chứa khoảng thời gian và các mốc vị trí đã kiểm tra cho riêng video này. Tọa độ tính trên khung tham chiếu 640×360; bốn góc theo thứ tự trên trái, trên phải, dưới phải, dưới trái. `end` là thời điểm kết thúc, không bao gồm khung hình ở thời điểm đó.

`blur-qr.py track` dùng optical flow theo hai chiều giữa các mốc để bám chuyển động. Những đoạn hiệu ứng đồ họa dùng nội suy. Đây là quy trình bám có mốc kiểm tra, cần đặt lại mốc khi đổi video; bộ dò QR đơn thuần bỏ sót nhiều mã bị nghiêng, nhòe và che khuất trong TVC này.

`subtitle-protection.png` giữ lại nét chữ phụ đề tiếng Anh ở đầu video khi chữ nằm chồng lên QR. Các tệp trung gian, môi trường Python và nhật ký nằm trong `out/vietinbank/`. Việc xử lý chạy cục bộ, không gọi API AI.

## Chạy lại từ gốc repo bằng PowerShell

Cần Python 3.12, `ffmpeg` và `ffprobe` có trong PATH. Video gốc không bị ghi đè; lệnh xuất sẽ dừng nếu tên tệp kết quả đã tồn tại. Khi chạy lại, hãy chọn một tên kết quả mới.

```powershell
python -m venv out/vietinbank/.venv
out/vietinbank/.venv/Scripts/python.exe -m pip install -r vietinbank/requirements.txt

ffmpeg -n -i "vietinbank/4K_VIETVER_TVC VTB_NP 1509.mp4" -an -vf scale=1280:720 -c:v libx264 -preset ultrafast -crf 19 out/vietinbank/proxy-1280.mp4

out/vietinbank/.venv/Scripts/python.exe vietinbank/blur-qr.py track out/vietinbank/proxy-1280.mp4 vietinbank/qr-tracks.json out/vietinbank/tracking.json

out/vietinbank/.venv/Scripts/python.exe vietinbank/blur-qr.py mask out/vietinbank/tracking.json out/vietinbank/qr-mask-complete.mkv
```

Có thể kiểm tra một đoạn ngắn trước khi xuất toàn bộ:

```powershell
out/vietinbank/.venv/Scripts/python.exe vietinbank/blur-qr.py render "vietinbank/4K_VIETVER_TVC VTB_NP 1509.mp4" out/vietinbank/qr-mask-complete.mkv out/vietinbank/check-33s.mp4 --start 32.76 --seconds 3
```

Xuất toàn bộ khi cần:

```powershell
out/vietinbank/.venv/Scripts/python.exe vietinbank/blur-qr.py render "vietinbank/4K_VIETVER_TVC VTB_NP 1509.mp4" out/vietinbank/qr-mask-complete.mkv vietinbank/4K_VIETVER_TVC_VTB_NP_1509_QR_blurred.mp4 --log out/vietinbank/render-4k.log
```

Muốn tạo thêm bản xem thử 720p không âm thanh, thêm `--input out/vietinbank/proxy-1280.mp4 --preview out/vietinbank/preview-720p.mp4` vào lệnh `mask`. Bước này lâu hơn việc chỉ tạo mask.

## Điều chỉnh

- Sửa `start`, `end`, `keys` trong `qr-tracks.json` để chỉnh thời điểm và vị trí; sau đó chạy lại `track` và `mask`.
- `padding` tăng vùng che quanh bốn góc, tính theo tỷ lệ kích thước mã.
- Độ mờ khi xuất đặt tại `gblur=sigma=18` trong `blur-qr.py`.
- MP4/MKV và `out/` đã được repo loại khỏi Git. Giữ bản gốc để có thể thay đổi mức blur và xuất lại.
