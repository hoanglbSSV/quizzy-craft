# KỊCH BẢN SẢN XUẤT VIDEO NGẮN (FB REELS / TIKTOK) - TEAM SFINANCE HUẾ

## 1. Tổng quan Dự án & Ý tưởng (Creative Concept)
* **Thương hiệu:** SFinance (Khu vực Huế) – Website: `https://www.sfinance.com.vn/`
* **Concept chủ đạo:** *Beat-Sync Energy / Biến hình đồng đội* (Kết hợp chuyển động camera giật nhịp bass, kinetic typography và voiceover nữ trẻ trung).
* **Mục tiêu:** 
  * Thể hiện sự chuyên nghiệp, năng động, gắn kết của đội ngũ nhân sự tại Huế ("người thật, việc thật").
  * Thu hút khách hàng có nhu cầu vay tiêu dùng/xoay vốn cuối năm (hạn mức 10 – 100 triệu) thông qua thông điệp minh bạch, tinh gọn, tuân thủ nghiêm ngặt chính sách quảng cáo tài chính trên Facebook/TikTok.
* **Thời lượng:** 14.5 giây.
* **Định dạng xuất file:** `1080x1920` (Tỷ lệ 9:16), `60fps`, định dạng `.mp4` (H.264).

---

## 2. Chỉ dẫn Âm thanh & Voiceover (Dành cho Audio Agent / ElevenLabs)

### A. Cấu hình Giọng đọc (ElevenLabs TTS)
* **Ngôn ngữ:** Tiếng Việt (`vi-VN`).
* **Tiêu chí chọn Voice trên ElevenLabs:** 
  * **Giới tính & Độ tuổi:** Nữ trẻ (22 – 28 tuổi).
  * **Phong cách (Style/Tags):** `Energetic` (Năng động), `Cheerful` (Tươi vui), `Confident` (Tự tin), `Conversational` (Tự nhiên như trò chuyện), tốc độ nói nhanh vừa phải (`1.05x - 1.1x`), phát âm chuẩn tiếng Việt rõ ràng, không bị ngọng dấu.
  * **Thông số gợi ý (Voice Settings):** Stability `0.45` (để giữ biểu cảm tự nhiên, nhấn nhá theo nhịp), Similarity Boost `0.75`, Style Exaggeration `0.35`.

### B. Kịch bản Lời thoại (Voiceover Script)
*(Lưu ý: Agent cần cắt khoảng lặng (trim silence) giữa các câu để khớp chính xác vào các mốc thời gian bên dưới).*

| Mốc thời gian | Lời thoại (Text-to-Speech Input) | Ghi chú ngữ điệu (Delivery) |
| :--- | :--- | :--- |
| **00:00.2 – 00:02.7** | "Cuối năm cần vốn xoay xở công việc?" | Giọng hỏi cao tông, tò mò, tạo điểm dừng (Hook). |
| **00:03.1 – 00:06.0** | "Có ngay team SFinance Huế hỗ trợ tận nơi!" | Dứt khoát, hào hứng, nhấn mạnh vào tên thương hiệu và địa phương. |
| **00:06.3 – 00:10.8** | "Hạn mức đến một trăm triệu, chỉ cần căn cước công dân, không cần thế chấp!" | Nhịp nhanh, rõ từng quyền lợi (100 triệu, CCCD, không thế chấp). |
| **00:11.1 – 00:14.2** | "Nhắn tin ngay để kiểm tra hạn mức miễn phí nhé!" | Thân thiện, kêu gọi hành động (CTA) nhẹ nhàng, tươi sáng. |

### C. Nhạc nền & Hiệu ứng âm thanh (BGM & SFX)
* **Nhạc nền (BGM):** Nhạc beat điện tử tiết tấu nhanh / Phonk nhẹ hoặc nhạc trend *giật biến hình* (125–130 BPM), có điểm rơi (Beat Drop) tại giây `00:03.0`. Âm lượng BGM để mức `-14dB` đến `-16dB` khi có voice, đẩy lên `-8dB` ở các đoạn chuyển cảnh.
* **SFX (Hiệu ứng âm thanh):**
  * `00:02.8`: Tiếng *Whoosh* + *Riser* (tiếng rít tăng dần trước cú drop).
  * `00:03.0`: Tiếng *Bass Impact* (tiếng trống đập mạnh).
  * `00:08.6` / `00:09.1` / `00:09.6`: Tiếng *Pop / Click* nhẹ khớp với từng dòng bullet hiện ra.
  * `00:13.8`: Tiếng *Ting* (âm thanh thông báo nhận tiền/tin nhắn).

---

## 3. Quản lý Tư liệu Đầu vào & Quy tắc Crop (Dành cho Vision/Render Agent)

Bộ tư liệu gồm 3 ảnh tĩnh chụp tập thể tại khu vực công cộng ở Huế (lưu ý: bối cảnh chụp tại sân vận động chỉ là địa điểm check-in, **không** đề cập đến giải đấu thể thao trong nội dung):

1. **`img_circle.jpg` (Ảnh 1 - Đội hình xếp vòng tròn):**
   * *Xử lý:* Lấy tâm điểm zoom tại chai nước màu cam ở chính giữa vòng tròn (`x: 0.5, y: 0.62`).
2. **`img_lineup.jpg` (Ảnh 2 - Đội hình đứng hàng ngang giơ nắm đấm):**
   * *Xử lý BẮT BUỘC:* Khi crop sang khung dọc `9:16`, **cắt bỏ hoàn toàn 35% phần phía trên** (nơi có băng rôn giải bóng rổ) để tránh gây hiểu nhầm bối cảnh. Chỉ lấy trọn khối đội hình áo cam và mảng kiến trúc tường màu cam phía sau (`x: 0.5, y: 0.68`).
3. **`img_stairs.jpg` (Ảnh 3 - Đội hình ngồi bậc thang cầm quạt "100 TRIỆU"):**
   * *Xử lý:* Tận dụng cho 3 phân cảnh cuối (cận cảnh quạt 100 triệu, pan ngang thông số, và zoom-out toàn cảnh cầu thang có dòng chữ *"Tuổi trẻ thời gian phải mở"* trên trần).

---

## 4. Bảng Phân cảnh Chi tiết (Timeline Breakdown)

* **Bảng màu nhận diện:** Cam thương hiệu `#FF6600` | Vàng nhấn `#FFD600` | Trắng `#FFFFFF` | Đen nền chữ `#111111`.
* **Font chữ:** `Montserrat ExtraBold` hoặc `Anton` (Hỗ trợ đầy đủ dấu tiếng Việt).

| Scene | Thời gian | Tư liệu | Chuyển động Camera & Hiệu ứng (Code/GSAP/FFmpeg) | Text Overlay (Kinetic Typography) |
| :--- | :--- | :--- | :--- | :--- |
| **01 (Hook)** | `00:00.0` – `00:03.0` | `img_circle.jpg` | **3D Vortex Zoom-in:** Scale từ `1.0` lên `2.2`, xoay `0° → 35°` xoáy thẳng vào tâm vòng tròn. Kèm `directional blur` nhẹ ở viền. Kết thúc bằng **White Flash** (2 frame trắng `opacity: 0.85`). | **CUỐI NĂM CẦN VỐN?**<br>*(Nền đen bo góc, chữ trắng, từ "CẦN VỐN" tô vàng `#FFD600`)* |
| **02 (Drop 1)** | `00:03.0` – `00:06.2` | `img_lineup.jpg` *(Đã crop bỏ băng rôn)* | **Punch-in + Camera Shake:** Scale giật từ `1.65` về `1.20` (easing `expo.out`), rung lắc nhẹ `±8px` trong `0.4s` đầu, sau đó pan ngang mượt từ trái qua phải. | **CÓ TEAM SFINANCE HUẾ**<br>Hỗ trợ tài chính tiêu dùng |
| **03 (Drop 2)** | `00:06.2` – `00:08.5` | `img_stairs.jpg` | **Cut thẳng + Beat Bounce:** Crop cận nhóm ngồi giữa cầm quạt cam. Scale giật `1.45 → 1.22` đúng nhịp trống. | **HẠN MỨC ĐẾN 100 TRIỆU**<br>*(Highlight số "100 TRIỆU" cỡ lớn)* |
| **04 (USP)** | `00:08.5` – `00:11.0` | `img_stairs.jpg` | **Diagonal Pan:** Lướt chéo từ góc dưới trái lên góc trên phải qua các chiếc quạt "100". Các thẻ text trượt lần lượt từ cạnh phải vào. | `08.6s`: **✓ Chỉ cần CCCD**<br>`09.1s`: **✓ Không thế chấp tài sản**<br>`09.6s`: **✓ Giải ngân nhanh trong ngày** |
| **05 (CTA)** | `00:11.0` – `00:14.5` | `img_stairs.jpg` | **Smooth Zoom-out:** Thu nhỏ mượt từ `1.25` về `1.0` lấy trọn khung hình cầu thang cam. Phủ gradient tối `35%` ở 1/3 dưới màn hình. | **SFINANCE KHU VỰC HUẾ**<br>Inbox nhận tư vấn miễn phí 👇 |

---

## 5. Cấu hình JSON cho Render Pipeline

```json
{
  "project": "sfinance_hue_reel_concept1",
  "resolution": { "width": 1080, "height": 1920 },
  "fps": 60,
  "duration": 14.5,
  "audio_config": {
    "voiceover": {
      "provider": "elevenlabs",
      "language": "vi",
      "voice_profile": "female_young_energetic_upbeat",
      "speed": 1.08,
      "stability": 0.45,
      "similarity_boost": 0.75
    },
    "bgm_bpm": 128,
    "beat_drop_timestamp": 3.0
  },
  "brand_palette": {
    "primary": "#FF6600",
    "highlight": "#FFD600",
    "text_light": "#FFFFFF",
    "bg_dark": "#111111"
  },
  "scenes": [
    {
      "id": "scene_01_hook",
      "asset": "img_circle.jpg",
      "start": 0.0,
      "end": 3.0,
      "crop_focus": { "x": 0.5, "y": 0.62 },
      "motion": {
        "type": "vortex_zoom_in",
        "scale_from": 1.0,
        "scale_to": 2.2,
        "rotate_deg": [0, 35],
        "easing": "power3.in"
      },
      "transition_out": { "type": "white_flash", "duration": 0.15 },
      "overlays": [
        {
          "text": "CUỐI NĂM CẦN VỐN?",
          "start": 0.2,
          "end": 2.8,
          "position": { "x": "50%", "y": "22%" },
          "animation": "pop_scale"
        }
      ]
    },
    {
      "id": "scene_02_drop_lineup",
      "asset": "img_lineup.jpg",
      "start": 3.0,
      "end": 6.2,
      "crop_focus": { "x": 0.5, "y": 0.68, "exclude_top_ratio": 0.35 },
      "motion": {
        "type": "punch_in_pan",
        "scale_from": 1.65,
        "scale_to": 1.2,
        "pan_x": [-40, 40],
        "shake_intensity": 8,
        "shake_duration": 0.4,
        "easing": "expo.out"
      },
      "overlays": [
        {
          "text": "CÓ TEAM SFINANCE HUẾ",
          "subtext": "Hỗ trợ tài chính tiêu dùng",
          "start": 3.1,
          "end": 6.1,
          "position": { "x": "50%", "y": "78%" },
          "animation": "slide_up_bounce"
        }
      ]
    },
    {
      "id": "scene_03_limit_100m",
      "asset": "img_stairs.jpg",
      "start": 6.2,
      "end": 8.5,
      "crop_focus": { "x": 0.48, "y": 0.58 },
      "motion": {
        "type": "beat_bounce",
        "scale_from": 1.45,
        "scale_to": 1.22,
        "easing": "back.out(1.7)"
      },
      "overlays": [
        {
          "text": "HẠN MỨC ĐẾN 100 TRIỆU",
          "start": 6.3,
          "end": 8.4,
          "position": { "x": "50%", "y": "20%" },
          "animation": "stamp_impact"
        }
      ]
    },
    {
      "id": "scene_04_usp_bullets",
      "asset": "img_stairs.jpg",
      "start": 8.5,
      "end": 11.0,
      "crop_focus": { "x": 0.55, "y": 0.65 },
      "motion": {
        "type": "diagonal_pan",
        "scale": 1.35,
        "pan_x": [-30, 30],
        "pan_y": [30, -30]
      },
      "overlays": [
        { "text": "✓ Chỉ cần CCCD", "start": 8.6, "end": 10.9, "y": "64%" },
        { "text": "✓ Không thế chấp tài sản", "start": 9.1, "end": 10.9, "y": "71%" },
        { "text": "✓ Giải ngân nhanh trong ngày", "start": 9.6, "end": 10.9, "y": "78%" }
      ]
    },
    {
      "id": "scene_05_outro_cta",
      "asset": "img_stairs.jpg",
      "start": 11.0,
      "end": 14.5,
      "crop_focus": { "x": 0.5, "y": 0.45 },
      "motion": {
        "type": "smooth_zoom_out",
        "scale_from": 1.25,
        "scale_to": 1.0,
        "easing": "power2.out"
      },
      "overlays": [
        {
          "text": "SFINANCE KHU VỰC HUẾ",
          "subtext": "Inbox nhận tư vấn miễn phí 👇",
          "start": 11.1,
          "end": 14.5,
          "position": { "x": "50%", "y": "80%" },
          "animation": "pulse_cta"
        }
      ]
    }
  ]
}
```

---

## 6. Caption & Hashtag Đăng tải (Tuân thủ Chính sách Nền tảng)

* **Lưu ý kiểm duyệt:** Tuyệt đối không sử dụng các từ khóa nhạy cảm như *"vay tiền nóng"*, *"nợ xấu bao đậu"*, *"cho vay nặng lãi"* để tránh bị bóp tương tác (shadowban).
* **Caption mẫu:**
  > Cuối năm cần xoay vốn công việc hay sắm sửa cho gia đình tại Huế? Cứ để đội hình áo cam SFinance hỗ trợ! 🧡
  > ✨ Hạn mức tiêu dùng từ 10 – 100 triệu
  > ✨ Thủ tục tinh gọn chỉ cần CCCD, không thế chấp
  > ✨ Tư vấn trực tiếp, minh bạch từng khoản phí
  > 👉 Nhắn tin ngay cho tụi mình để kiểm tra hạn mức miễn phí nhé!
* **Hashtag:** `#SFinance #SFinanceHue #TaiChinhTieuDung #HoTroTaiChinh #Hue #NguoiHue #TeamWork #ReelsVietnam`