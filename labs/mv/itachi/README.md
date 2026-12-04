# MV Itachi — dựng từ 43 short AI + nhạc orchestral

Âm thanh gốc của short bị bỏ; nhạc duy nhất: `intro orchestral.wav` (199,92s). Video ra 1920×1080, 24fps (đúng fps nguồn), dài đúng bằng nhạc.

## Chạy
```
cd labs/mv/itachi
python build-mv.py --preview     # 960x540, ~vài phút, để duyệt nhịp cắt  -> out/itachi-mv-preview.mp4
python build-mv.py               # 1920x1080 CRF17                          -> out/itachi-mv.mp4
python build-mv.py --snap 49.3,111.8 --preview   # chụp khung theo giây (xoá out/snap_*.jpg sau khi xem)
```
Toàn bộ kế hoạch nằm ở bảng `PLAN` đầu `build-mv.py` (T = giây cảnh hiện đủ, clip, điểm vào, kiểu chuyển, zoom). Sửa số rồi chạy lại.

## Cấu trúc theo nhạc (đo từ file)
| Giây | Nhạc | Hình |
|---|---|---|
| 0–14 | mở êm, lên dần | 1 (bãi chiến trường), 2 (ẵm em) |
| 14–45 | chủ đề 1 | 3, 4, 5, 6 (ký ức: anh–em, Uchiha, Shisui) |
| 45–49 | **khoảng lặng** | 7 mắt Sharingan thức tỉnh |
| 49.3 | **cú đánh rất mạnh** | chớp trắng → 8 Danzo |
| 49–79 | trầm, căng, mỗi cụm 7,6s | 8, 9, 10, 11 (Danzo, cha mẹ, nhà tắt đèn, Sasuke nhỏ) |
| 79.6–178 | cao trào, ô nhịp 1,9s | 12–27: rời làng → Akatsuki → quạ → đối đầu → trận chiến 18A–H → Susanoo 19A–E → rắn/dấu nguyền → hoà giải |
| 178–200 | nhạc tắt dần | 29, 29b, 30 (về ngôi nhà, chạm trán, kết bằng cảnh tan vào em bé — vòng về cảnh 2) |

Nguyên tắc cắt: chuyển cảnh **kết thúc đúng trên phách/cú đánh**; đoạn calm dùng crossfade dài + zoom đẩy chậm, đoạn cao trào cắt cứng theo ô nhịp 1,9s (hoặc nửa ô), chớp trắng ở các cú nổ (49.3, 111.8, 135.5).

## Xử lý hình
- Cắt viền đen (letterbox) của clip 7, 18F, 19C và dải đen 4px của các clip khác → fill 16:9.
- Xoá ngôi sao mờ góc phải dưới (delogo) ở clip có dấu (danh sách `WATERMARK`).
- Tông chung: contrast +, bão hoà −, bóng hơi lạnh / sáng hơi ấm, vignette, hạt phim; mở/đóng từ đen.
- Clip ngắn hơn khoảng cần phủ được làm chậm ≤ 10% (không thấy được).

## Ghi chú
- Thứ tự theo tên file (1…30; biến thể A/B nối tiếp). Cốt truyện suy từ hình, chưa có lời thoại.
- Short cắt ngắn: 18B, 18C, 18D, 18F, 19B, 19C, 19E, 21, 23, 24A, 24B (1,9–2,8s) để vừa nhạc. Muốn dùng dài hơn → cần nhạc dài hơn, hoặc bỏ bớt cảnh.
- Nội dung là nhân vật Naruto (Kishimoto/Shueisha): đăng công khai nên ghi "fan-made, not affiliated"; kiểm tra quyền dùng nhạc.
- `work/`: công cụ phân tích (nhịp, contact sheet), `work/filter.txt` là filtergraph sinh tự động.
