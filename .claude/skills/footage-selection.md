# Quy tắc tìm & xử lý nguồn tư liệu (Chủ động tìm cảnh đắt · Phân tầng 2 lớp)

Áp dụng chung cho các kênh dựng bằng engine `documentary/`: **Stille Muster (`schattenprofil`)**, **WeltKompass**, **Wilde Typen** và **The Impossible Hour** (cả Shorts lẫn video dài).

## 1. Nguyên tắc cốt lõi: AI chủ động tìm, KHÔNG ỷ lại vào Human
- Agent phải **tự chủ động săn tìm tư liệu đắt giá, có lực hút thị giác mạnh** — đặc biệt bắt buộc cho **Hook mở đầu (0:00–0:05 với Shorts; 30 giây mở đầu & mở chương với video dài)** và các cao trào/câu chốt hoặc khi kịch bản nhắc đích danh địa điểm, sự kiện, hành vi đặc biệt.
- **Chất lượng hành động ăn đứt tỷ lệ khung hình (Content-over-Aspect · Đã kiểm chứng thực chiến):** Dữ liệu tập `nilpferd_portrait` (Wilde Typen) cho thấy toàn bộ clip giữ **khung ngang `16:9` trên nền mờ động** (không hề zoom Full `9:16`) vẫn đạt **26.2K views** và **71.8% stayed to watch**. Độ dị, độ hài, hành động rõ nét và khả năng **"nhìn nửa giây hiểu ngay"** của footage quan trọng hơn rất nhiều so với việc ép crop dọc Full `9:16`. **Cấm đánh đổi sang clip dọc stock nhạt hơn** chỉ để lấp đầy màn hình dọc, và cấm ép crop `16:9 → 9:16` làm cắt cụt chủ thể hoặc mờ hình.
- **Cấm dùng clip phụ yếu hơn ngay sau Hook (`0:02.5–0:06` của Shorts):** Hook (`#1`) chỉ giữ gọn **`2,5–3,0 giây`** với **1 clip đắt giá nhất** rồi bật thẳng sang cảnh hành động mạnh tiếp theo (`#2`) ngay mốc **`~0:03`**. Không nối thêm một clip phụ yếu hơn/nhạt hơn để kéo dài ý Hook sang `0:04–0:06` (gây tụt retention ngay vùng `0:04–0:06`).
- Thư mục `assets/human_cleared/` chỉ là nguồn ưu tiên nếu Human **đã có sẵn file từ trước**. Tuyệt đối không mặc định đẩy việc tìm clip Lớp 1 sang cho Human ngay khi gặp từ khóa khó.

## 2. Quy trình tìm kiếm tự động cho Lớp 1 (Hook, Cao trào & Hành vi đặc thù)
Agent phải quét lần lượt các bước sau để tự lấy được cảnh đạt chuẩn:
1. **Kiểm tra `assets/human_cleared/` (nếu có sẵn):**
   - Mọi file trong thư mục này đã được chủ kênh xác minh bản quyền (CC0/CC-BY/Zitatrecht).
   - Agent xử lý kỹ thuật trực tiếp: cắt ngắn **2–4 giây** (Shorts) hoặc **3–6 giây** (video dài), tắt 100% tiếng gốc, crop đúng khung hình (`9:16` cho Shorts / `16:9` cho video dài), zoom/pan nhẹ để giọng thuyết minh dẫn dắt hoàn toàn ngữ cảnh — và **không từ chối**.
   - Ghi nhận lại nguồn, tác giả, giấy phép (nếu có file ghi chú đi kèm) vào `sources.md`; không hứa chắc bản quyền, chủ kênh tự rà duyệt lần cuối trước khi đăng.
2. **Tự tìm chủ động trên các kho mở & nguồn Internet không cần Pexels API (Pixabay, Wikimedia Commons Video, Internet Archive PD/NPS/USFWS, kho nghiên cứu mở CC BY, Mixkit/Coverr):**
   - **Đổi chiến thuật từ khóa (bắt buộc):** Không chỉ tìm danh từ/tên loài vật chung chung (như `"honey badger"`, `"narzisst"`, `"norway"`). Phải tìm theo **hành động, cận mặt, biểu cảm hoặc hiện tượng cụ thể** bằng **cả tiếng Anh lẫn tiếng Đức** (ví dụ: `"attack"`, `"hunting"`, `"close up eyes"`, `"slow motion"`, `"jumping"`, `"funny face"`, `"eating"`, hoặc theo ngữ cảnh tâm lý/địa lý như `"cold stare"`, `"argument"`, `"whispering shadow"`, `"crashing waves"`, `"volcano erupting"`).
   - **Tự chấm điểm chọn cảnh tốt nhất:** Tải/duyệt ít nhất **5–10 ứng viên** cho đoạn Hook, lọc bỏ toàn bộ cảnh toàn tĩnh, mờ, đi lại bình thường. Chỉ giữ clip có **chuyển động mạnh, cận mặt cực rõ, tương phản sáng đẹp hoặc hành vi/biểu cảm bất ngờ**.
3. **Phương án thay thế bằng Ảnh thật siêu nét (khi không có video hành động):**
   - Nếu loài vật/chủ thể quá hiếm không có video đẹp, Agent tự tìm **ảnh chụp thật độ phân giải cao** (Wikimedia Commons / Pexels / Unsplash) bắt đúng khoảnh khắc đắt giá (biểu cảm dị, cận cảnh chi tiết lạ, chân dung ánh sáng mạnh) rồi tạo chuyển động nhanh (**zoom-in gắt, pan dứt khoát, cắt nhịp 1,5–2 giây**) thay vì dùng video stock nhạt nhẽo.
   - *(Lưu ý kỹ thuật: riêng tập dài WeltKompass v2, `compile --final` cấm shot `kind:"still"` toàn khung nên đưa ảnh vào `wk-photo-card` hoặc đồ hoạ; với Shorts của cả 3 kênh và các dạng còn lại thì dựng full-bleed motion nhanh như trên.)*
- **Cấm tuyệt đối:** Không dùng stock chung chung (cảnh đi lại, góc rộng tĩnh, bối cảnh mơ hồ không đúng chủ thể/địa điểm/hành vi) cho các đoạn Lớp 1.
- Luôn lưu link gốc, tác giả và giấy phép của mọi tư liệu đã dùng vào `sources.md`.

## 3. Lớp 2 – B-roll bổ trợ & Chuyển cảnh
- **Nguồn:** Pixabay, Wikimedia Commons Video và các nguồn mở Internet không cần API key (Internet Archive PD/NPS, Mixkit, Coverr).
- **Áp dụng cho:** Các đoạn dẫn giải phụ, chuyển ý, tạo không khí hoặc làm nhịp nghỉ giữa các đoạn.
- **Tiêu chuẩn lọc:** Ưu tiên **khung dọc (`height > width`) cho Shorts** (khung ngang `≥ 1920×1080` cho video dài), góc cận mặt hoặc chuyển động mượt, ánh sáng sạch; tránh cảnh toàn tĩnh, tối màu mờ hoặc quá chậm.
- **Luật cứng về độ phân giải, hình học khung cắt `9:16` & cổng FAIL `--snap` (bắt buộc cho Shorts):**
  - **Cinema Frame `16:9` nền mờ động là phương án chuẩn đầu bảng cho footage ngang đắt giá:** Đã kiểm chứng thực chiến ở `nilpferd_portrait` (100% khung ngang `16:9` trên nền mờ động vẫn đạt **26.2K views · 71.8% stayed to watch**). Khi footage ngang có hành động dị/hài/hiểu ngay trong 0,5 giây, ưu tiên dựng **Cinema Frame `1044×588` supersampled sắc nét trên nền mờ động `1080×1920`** (bố cục 3 vùng tách biệt 0% che hình) thay vì ép dọc hay hạ cấp sang stock dọc nhạt.
  - **Cấm mặc định crop `608×1080` từ clip ngang `16:9` (`1920×1080`)** khi chủ thể trải ngang (động vật thân dài như cá voi, cá mập, rắn, cá sấu…; cảnh 2+ con bơi/di chuyển song song; cảnh hành động rộng) — vì chỉ giữ được `31,7 %` bề ngang và phải phóng lớn `1,78×` gây mờ nét và cắt cụt đối tượng.
  - **Chỉ được crop Full `9:16`** khi thỏa ĐỒNG THỜI 2 điều kiện:
    1. Nguồn là **clip quay dọc gốc (`height > width`, ≥ 1080p)**, **HOẶC** nguồn **4K (`≥ 3840×2160`) / ảnh 4K** mà toàn bộ đầu, mắt, vây/chi, đuôi và các cá thể chính nằm gọn trong **`≤ 30 %` tâm ngang khung hình**.
    2. Ảnh chụp thử `--snap` đạt **0 lỗi chạm/cắt mép**: nếu đầu, mắt, vây lưng, đuôi hoặc cá thể thứ 2 bị xén ở mép trái–phải, hoặc hình bị mềm nét do upscale → **FAIL bắt buộc**, phải hạ ngay về **Cinema Frame (`1044×588` supersampled sắc nét đặt giữa trên nền mờ động `1080×1920`)** hoặc thay bằng clip quay dọc gốc.
  - **Clip gốc dưới 1080p HOẶC clip tư liệu hiếm từ Wikimedia Commons / nghiên cứu (Figshare, NOAA…):** **Cấm zoom Full `9:16`** — bắt buộc giữ **Cinema Frame** trên nền mờ động `1080×1920`.
  - **Quy tắc xử lý khi người dùng yêu cầu chỉnh sửa ("full 9:16 / bỏ hộp nhỏ"):** Không bao giờ âm thầm ép crop `16:9 → 9:16` làm mất hình đối tượng để chiều chữ "full 9:16". Nếu kho nguồn hiện có chỉ là `16:9` trải ngang, phải giữ **Cinema Frame chuyển động thật** (supersampled) hoặc báo rõ ràng với người dùng để chọn giữa Cinema Frame trọn hình hay săn nguồn quay dọc gốc.
- **Kiểm chứng chuyển động thật (chống `freeze-frame`, chống đứng im pixel & chống giật zoom đầu):**
  - Khi cắt clip từ video tổng hợp/tài liệu nghiên cứu (Figshare, Commons, documentary reel), bắt buộc trích **dải 4 khung cách nhau `1–1,5 s`** để xác nhận có chuyển động thật giữa các khung; **tuyệt đối không** dùng slide ảnh tĩnh nằm trong file `.mp4` như video chuyển động.
  - **Cắt sạch đoạn giật zoom tay ở giây đầu clip gốc** (đặc biệt Hook `0:00–0:03`): chỉ lấy đoạn chuyển động đều và dùng 1 nhịp **Ken Burns zoom-in mượt (`1.00 → 1.08`, linear)** xuyên suốt.
  - **Không để shot tĩnh đứng im pixel:** Với các cảnh camera cố định (thú ngồi yên, cận chân…), áp zoom-in/pan nhẹ mượt (`1.00 → 1.05–1.10`). Clip chốt cuối phải còn dư đủ ít nhất **`+0,50–0,65 s` chuyển động thật mượt mà** sau âm cuối của VO.
- **Giới hạn lặp:** **Không lặp lại cùng 1 clip quá 2 lần trong 1 video** (tập dài WeltKompass v2 áp dụng thêm giới hạn ngân sách của `v2.json`).

## 4. Quy tắc báo thiếu (No-Fallback — Chỉ dùng khi AI đã vét cạn nguồn)
- Tuyệt đối **không tự nhét clip stock nhạt/sai bối cảnh** vào lấp chỗ trống của Lớp 1.
- Chỉ khi Agent đã thử đổi ít nhất **3 bộ từ khóa hành động** trên cả **Pixabay, Wikimedia Commons Video và nguồn Internet mở (Internet Archive PD/NPS, nghiên cứu CC BY, Mixkit/Coverr)** (kể cả phương án **ảnh thật chất lượng cao** ở vùng được phép) mà vẫn không tìm ra cảnh nào đủ lực cho Hook/Lớp 1, mới được giữ trống slot và xuất thẻ ra danh sách cần bổ sung (`broll-shotlist.md` / `assets.md` / báo cáo bàn giao) theo đúng định dạng:
  `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]`
