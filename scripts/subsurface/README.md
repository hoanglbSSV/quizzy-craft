# Subsurface (`en-US`) — Hồ sơ kênh & Quy chuẩn vận hành

- **Tên kênh:** `Subsurface`
- **Handle:** `@SubsurfaceDocsUS` (`https://www.youtube.com/@SubsurfaceDocsUS`)
- **Channel ID:** `UC6ovEQ4YFun-FPl0f_qDymQ` *(chuyển đổi sạch từ xác kênh `Stille Patronen` đã mở đủ 3/3 bậc Feature Eligibility · Advanced ngày 24/12/2026)*
- **Thị trường & ngôn ngữ:** United States (`en-US`, US/UK/CA/AU) · Category: `Education`
- **Phong cách lõi:** **"Vỏ Bí ẩn – Ruột Sự thật" (*Crafted Faceless*)** — theo hệ quy chiếu *LEMMiNO · Fern · Real Engineering · Neo*: Bao bì tạo *Curiosity Gap* tối giản 2 từ, ruột 100% lịch sử thật / siêu công trình / hồ sơ giải mật / sự cố kỹ thuật có bằng chứng xác minh, **0% thuyết âm mưu bịa / 0% AI slop**.

---

## 1. Quy chuẩn sản xuất & Lịch đăng

- **Định dạng:** **Long-form thuần 100%** (`10–13 phút`, `32–35 cue`, `~1.600–1.800 từ` tiếng Anh Mỹ) — **0 Shorts** để giữ sạch tuyệt đối tệp khán giả Long-form RPM cao (`$6–$15+` US).
- **Hệ đo & Mỏ neo:** Luôn dùng **Imperial trước** (`feet`, `miles`, `inches`, `°F`, `USD`), cài mỏ neo văn hóa/lịch sử Mỹ (NASA, Quốc hội Mỹ, Chiến tranh Lạnh, hải quân/kỹ thuật Mỹ) — không dịch thẳng từ bản Đức.
- **Voiceover SSOT:** [voice.json](voice.json) — **Adam** (`pNInz6obpgDQGcFmaJgB`) · fallback **Brian** (`nPczCjzI2devNBz1zQrb`), bắt buộc `eleven_multilingual_v2`, `speed: 0.99`, `stability: 0.46`, `style: 0.08`.
- **Nhận diện thương hiệu:** [branding/avatar.png](branding/avatar.png) (`800×800`) · [branding/banner.png](branding/banner.png) (`2560×1440`, màu `#060A10` · `#F5F9FD` · `#38BDF8`, font `Montserrat` + `JetBrains Mono` + `Barlow Condensed`).
- **Tái sử dụng thông minh:** Dùng chung ~90% kho ảnh/clip thật đã săn của `Tiefenblick Doku`, tái cấu trúc riêng kịch bản + bao bì tối giản 2 từ kiểu US.
- **Lịch đăng cố định:** `7 ngày/tập` — **Thứ Sáu hoặc Thứ Bảy · `22:00` VN (đông) / `21:00` VN (hè)** (`10:00 AM EST / 07:00 AM PST` Mỹ).
- **Kỷ luật chờ 48 giờ & bảo vệ seed:**
  - Chờ đủ **48 giờ** sau khi hoàn tất đổi tên + đổi Country sang US + Publish Avatar/Banner rồi mới bật Public Tập #1.
  - **CẤM** tự mở link public từ IP Việt Nam hoặc gửi link qua Zalo.

---

## 2. Quy trình 2 pha bắt buộc (Draft → Adversarial Review)

Để tránh lỗi "tự viết tự duyệt", mọi tập mới của **Subsurface** bắt buộc chạy tách bạch **2 pha** trước khi tạo VO ElevenLabs hoặc chốt đăng:

1. **Pha 1 · Bản nháp (Draft):** Viết trọn `script.md` + `brief.md` và dựng/render bản nháp HTML → PNG thumbnail (`tools/thumbnail.mjs`).
2. **Pha 2 · Adversarial Review (Bắt buộc — đọc lại như khán giả khoa học/kỹ thuật Mỹ khó tính):** Soi độc lập **3 hạng mục cứng**:
   - **Mâu thuẫn số liệu & logic giữa các cue:** Đối chiếu chéo mọi con số, đơn vị Imperial, mốc thời gian từ Hook tới câu chốt (không tự mâu thuẫn giữa các chương, không hạ thấp kỷ lục ở câu kết, không phóng đại sai khoa học như `IT MELTED` ở `356°F`).
   - **Chữ / logo / bối cảnh lọt trong ảnh gốc thumbnail:** Soi từng chi tiết nền ảnh thật (cấm lộ biển hiệu/logo sai địa điểm như tháp `KTB` gắn cho số liệu Nga; cấm ảnh lệch thực tế).
   - **Độ đọc thật trên `_preview.png` cỡ `168×94`:** Mở xem trực tiếp ảnh preview cỡ điện thoại; loại bỏ hoặc phóng to mọi lớp chữ bị mờ/nhòe (`<30px`), giữ tối đa 2–3 vùng chữ và trống tuyệt đối vùng hộp thời lượng góc dưới phải (`x: 960–1280, y: 540–720`).

---

## 3. Tập #1 đã chốt kịch bản & Thumbnail A/B chuẩn Mỹ
- **EP01 (`kola-superdeep`):** *Why Russia Sealed the Deepest Hole on Earth* → [script.md](kola-superdeep/script.md) · [brief.md](kola-superdeep/brief.md) · [Thumb A](kola-superdeep/thumbnail/thumb-a-sealed.png) · [Thumb B](kola-superdeep/thumbnail/thumb-b-limit.png).
