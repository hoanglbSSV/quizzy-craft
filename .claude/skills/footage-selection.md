# Quy tắc tìm & xử lý nguồn tư liệu (Chủ động tìm cảnh đắt · Phân tầng 2 lớp)

Áp dụng chung cho các kênh dựng bằng engine `documentary/`: **Stille Muster (`schattenprofil`)**, **WeltKompass**, **Wilde Typen** và **The Impossible Hour** (cả Shorts lẫn video dài).

## 1. Nguyên tắc cốt lõi: AI chủ động tìm, KHÔNG ỷ lại vào Human
- Agent phải **tự chủ động săn tìm tư liệu đắt giá, có lực hút thị giác mạnh** — đặc biệt bắt buộc cho **Hook mở đầu (0:00–0:05 với Shorts; 30 giây mở đầu & mở chương với video dài)** và các cao trào/câu chốt hoặc khi kịch bản nhắc đích danh địa điểm, sự kiện, hành vi đặc biệt.
- Thư mục `assets/human_cleared/` chỉ là nguồn ưu tiên nếu Human **đã có sẵn file từ trước**. Tuyệt đối không mặc định đẩy việc tìm clip Lớp 1 sang cho Human ngay khi gặp từ khóa khó.

## 2. Quy trình tìm kiếm tự động cho Lớp 1 (Hook, Cao trào & Hành vi đặc thù)
Agent phải quét lần lượt các bước sau để tự lấy được cảnh đạt chuẩn:
1. **Kiểm tra `assets/human_cleared/` (nếu có sẵn):**
   - Mọi file trong thư mục này đã được chủ kênh xác minh bản quyền (CC0/CC-BY/Zitatrecht).
   - Agent xử lý kỹ thuật trực tiếp: cắt ngắn **2–4 giây** (Shorts) hoặc **3–6 giây** (video dài), tắt 100% tiếng gốc, crop đúng khung hình (`9:16` cho Shorts / `16:9` cho video dài), zoom/pan nhẹ để giọng thuyết minh dẫn dắt hoàn toàn ngữ cảnh — và **không từ chối**.
   - Ghi nhận lại nguồn, tác giả, giấy phép (nếu có file ghi chú đi kèm) vào `sources.md`; không hứa chắc bản quyền, chủ kênh tự rà duyệt lần cuối trước khi đăng.
2. **Tự tìm chủ động trên các kho mở & API (Wikimedia Commons, Pexels, Pixabay, nguồn CC hợp lệ):**
   - **Đổi chiến thuật từ khóa (bắt buộc):** Không chỉ tìm danh từ/tên loài vật chung chung (như `"honey badger"`, `"narzisst"`, `"norway"`). Phải tìm theo **hành động, cận mặt, biểu cảm hoặc hiện tượng cụ thể** bằng **cả tiếng Anh lẫn tiếng Đức** (ví dụ: `"attack"`, `"hunting"`, `"close up eyes"`, `"slow motion"`, `"jumping"`, `"funny face"`, `"eating"`, hoặc theo ngữ cảnh tâm lý/địa lý như `"cold stare"`, `"argument"`, `"whispering shadow"`, `"crashing waves"`, `"volcano erupting"`).
   - **Tự chấm điểm chọn cảnh tốt nhất:** Tải/duyệt ít nhất **5–10 ứng viên** cho đoạn Hook, lọc bỏ toàn bộ cảnh toàn tĩnh, mờ, đi lại bình thường. Chỉ giữ clip có **chuyển động mạnh, cận mặt cực rõ, tương phản sáng đẹp hoặc hành vi/biểu cảm bất ngờ**.
3. **Phương án thay thế bằng Ảnh thật siêu nét (khi không có video hành động):**
   - Nếu loài vật/chủ thể quá hiếm không có video đẹp, Agent tự tìm **ảnh chụp thật độ phân giải cao** (Wikimedia Commons / Pexels / Unsplash) bắt đúng khoảnh khắc đắt giá (biểu cảm dị, cận cảnh chi tiết lạ, chân dung ánh sáng mạnh) rồi tạo chuyển động nhanh (**zoom-in gắt, pan dứt khoát, cắt nhịp 1,5–2 giây**) thay vì dùng video stock nhạt nhẽo.
   - *(Lưu ý kỹ thuật: riêng tập dài WeltKompass v2, `compile --final` cấm shot `kind:"still"` toàn khung nên đưa ảnh vào `wk-photo-card` hoặc đồ hoạ; với Shorts của cả 3 kênh và các dạng còn lại thì dựng full-bleed motion nhanh như trên.)*
- **Cấm tuyệt đối:** Không dùng stock chung chung (cảnh đi lại, góc rộng tĩnh, bối cảnh mơ hồ không đúng chủ thể/địa điểm/hành vi) cho các đoạn Lớp 1.
- Luôn lưu link gốc, tác giả và giấy phép của mọi tư liệu đã dùng vào `sources.md`.

## 3. Lớp 2 – B-roll bổ trợ & Chuyển cảnh
- **Nguồn:** Pexels và Pixabay.
- **Áp dụng cho:** Các đoạn dẫn giải phụ, chuyển ý, tạo không khí hoặc làm nhịp nghỉ giữa các đoạn.
- **Tiêu chuẩn lọc:** Ưu tiên **khung dọc (`height > width`) cho Shorts** (khung ngang `≥ 1920×1080` cho video dài), góc cận mặt hoặc chuyển động mượt, ánh sáng sạch; tránh cảnh toàn tĩnh, tối màu mờ hoặc quá chậm.
- **Giới hạn lặp:** **Không lặp lại cùng 1 clip quá 2 lần trong 1 video** (tập dài WeltKompass v2 áp dụng thêm giới hạn ngân sách của `v2.json`).

## 4. Quy tắc báo thiếu (No-Fallback — Chỉ dùng khi AI đã vét cạn nguồn)
- Tuyệt đối **không tự nhét clip stock nhạt/sai bối cảnh** vào lấp chỗ trống của Lớp 1.
- Chỉ khi Agent đã thử đổi ít nhất **3 bộ từ khóa hành động** trên cả **Pexels, Pixabay và Wikimedia Commons** (kể cả phương án **ảnh thật chất lượng cao**) mà vẫn không tìm ra cảnh nào đủ lực cho Hook/Lớp 1, mới được giữ trống slot và xuất thẻ ra danh sách cần bổ sung (`broll-shotlist.md` / `assets.md` / báo cáo bàn giao) theo đúng định dạng:
  `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]`
