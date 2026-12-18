---
name: youtube-metadata
description: Tạo gói đăng YouTube cho một video đã dựng trong repo – 3 tiêu đề để A/B test, 2–3 thumbnail dựng bằng HTML rồi chụp PNG 1280×720, mô tả có hook + mốc chương + nguồn + CTA, tags, ghim bình luận, kế hoạch A/B và cài đặt khi đăng. Dùng khi người dùng xin "metadata", "tiêu đề", "thumbnail", "mô tả", "đăng YouTube" cho một tập/video (Impossible Hour, quiz, promo).
argument-hint: <thư mục tập/video, vd scripts/impossible-hour/pentagon-release-08>
---

# Gói đăng YouTube (tiêu đề · thumbnail · mô tả)

Người dùng nói tiếng Việt; **chữ trong tiêu đề/thumbnail/mô tả theo ngôn ngữ video**, phần giải thích/ghi chú cho người dùng viết tiếng Việt.
Đầu ra: `<thư mục tập>/youtube-metadata.md` + `<thư mục tập>/thumbnail/thumb-*.html|png`. Mẫu đầy đủ: `scripts/impossible-hour/pentagon-release-08/youtube-metadata.md` + `thumbnail/`.

## 0. Đọc trước khi viết
- Kịch bản đã duyệt (`script.md` / `voice[].text`), mục ⚠ dữ kiện, nguồn (`sources`). **Tiêu đề/thumbnail không được hứa điều video không nói** (vd tài liệu ghi "exotic material or tissue" → không viết "alien tissue"; hầm là "plan" → không viết "built").
- Mốc chương: lấy từ dữ liệu đã compile (cue mở chương). Impossible Hour:
  ```
  node -e "const fs=require('fs'),vm=require('vm');const c={window:{}};vm.runInNewContext(fs.readFileSync('out/documentary/<id>/<id>.js','utf8'),c);const D=c.window.QUIZ_DATA.doc;const f=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');for(const id of ['v01','v09'])console.log(id,f(D.cues.find(x=>x.id==id).start))"
  ```
  Mốc đầu luôn `0:00`; ≥ 3 mốc, mỗi chương ≥ 10 giây (điều kiện để YouTube bật chương).
- Thời điểm: chủ đề đang nóng? Nếu kênh bản tin đã phủ (≥ 1–2 ngày sau sự kiện) → chọn **góc phân tích** ("…explained", "what the files actually say", "…prove less than you think").

## 1. Tiêu đề – luôn đưa 3 bản khác công thức (để A/B)
Quy tắc chung: **≤ 60 ký tự** (đếm bằng node), **từ khoá người xem gõ ở đầu câu** (tên sự kiện/nhân vật/vấn đề cụ thể), **tối đa 1 từ cảm xúc mạnh**, có con số/chi tiết cụ thể nếu được, không IN HOA cả câu, không emoji.
Chọn 3 trong các công thức (đã kiểm chứng phù hợp):
| Công thức | Khi nào | Ví dụ |
|---|---|---|
| Từ khoá + chi tiết cụ thể | luôn có 1 bản này (bắt tìm kiếm) | *Pentagon UFO Files Reveal a Vault Plan for "Exotic Tissue"* |
| Câu hỏi video trả lời được | chủ đề bí ẩn/"vì sao" | *Why Would the Pentagon Need a Vault for "Exotic Tissue"?* |
| Đảo ngược kỳ vọng | khi video có dữ liệu thật để chứng minh | *The New Pentagon UFO Files Prove Less Than You Think* |
| Xu hướng + hệ quả | sau tin nóng | *After Release 08: 3 Files Nobody Can Explain* |
| Cảm xúc đời thường + con số | kênh kể chuyện/gia đình (không dùng cho Impossible Hour) | — |
Không dùng: chủ đề tình dục/drama gây hiểu lầm; từ "proof/confirmed/exposed" khi tài liệu không nói vậy; tiêu đề giống hệt tiêu đề kênh khác.

## 2. Thumbnail – 2–3 bản HTML → PNG
- Với **Wilde Typen**, dùng [công thức thumbnail Shorts của kênh](../../../scripts/wilde-typen/thumbnail-formula.md) và render PNG dọc 1080×1920 trong quá trình dựng mỗi tập.
- Mỗi bản: **1 ý chính, ≤ 4 chữ lớn**, 1 chủ thể rõ, tương phản mạnh, **bổ sung chứ không lặp tiêu đề**. Đọc được ở 168×94 (thanh đề xuất).
- Chất liệu ưu tiên: khung hình/đồ hoạ của chính video, **tài liệu thật** (crop + bút dạ quang `mix-blend-mode:multiply` + vòng đỏ), ảnh tư liệu có giấy phép. Ảnh AI chỉ làm nền không khí.
- Cấm: con dấu "TOP SECRET/DECLASSIFIED" giả trông như thật, logo cơ quan/thương hiệu, mũi tên chỉ vào thứ không có trong video, mặt người thật bị chỉnh sửa.
- Dựng: `<tập>/thumbnail/thumb.css` (font cục bộ `fonts/…`, đường dẫn tương đối) + `thumb-a-*.html`, `thumb-b-*.html`… (1280×720, mẫu: Pentagon Release 08). Crop tài liệu bằng ffmpeg vào `thumbnail/`. Chụp:
  `node tools/thumbnail.mjs <tập>/thumbnail/thumb-a-x.html <tập>/thumbnail/thumb-b-y.html`
  → `thumb-*.png` (+ `thumb-*_preview.png` cỡ điện thoại). **Mở PNG ra xem** (cả bản preview) và sửa trước khi giao.
- Nhận diện theo mảng: Impossible Hour = nền tối #0A0D12, Barlow Condensed 700 IN HOA, đỏ #E01818 + 1 màu nhấn của tập; quiz trẻ em = màu sáng, chữ to, nhân vật/ô đố (xem `scripts/channel/quizzy-craft-branding.md`); promo = theo nhận diện khách hàng (thường khách tự đăng).

## 3. Mô tả – khung (viết theo ngôn ngữ video)
1. **Hook 2 dòng đầu (~150 ký tự, hiện ngoài trang tìm kiếm)**: lặp từ khoá chính + lời hứa của video.
2. **Bối cảnh** 1–2 câu (sự kiện, ngày, nguồn).
3. **Mốc chương** `0:00 …` (tên chương chứa từ khoá phụ).
4. **Đối tượng** 1 câu ("For anyone who…").
5. **CTA**: câu hỏi bình luận (trả lời bằng 1 số/1 từ) + đăng ký kèm lý do (tập sau là gì) – mở vòng lặp sang video tiếp.
6. **SOURCES**: link nguồn chính + mã tài liệu; credit ảnh/nhạc (để `[ĐIỀN …]` nếu người dùng chưa đưa).
7. **Minh bạch**: cảnh AI có nhãn, sơ đồ minh hoạ, không khẳng định điều chưa có bằng chứng.
8. Tối đa 3 hashtag.

## 4. Phần còn lại của file
- **Tags**: 12–20, từ khoá chính + biến thể + tên riêng + tên kênh (tác dụng nhỏ – đừng tốn công).
- **Kế hoạch A/B**: đăng bản T1 + thumbnail mạnh nhất; "Test & compare" thử thumbnail trước rồi tới tiêu đề (YouTube chọn theo **tỷ lệ thời gian xem**); không có quyền → đổi tay mỗi lần 1 thứ, giữ ≥ 3–4 ngày, so CTR + average view duration; mốc kiểm 2h / 24h / 72h.
- **Cài đặt**: Altered/synthetic content (CÓ nếu có cảnh AI chân thực), Made for kids (quiz trẻ em = Có → tắt bình luận/thông báo, CTA bình luận bỏ đi), danh mục, ngôn ngữ, màn hình kết thúc, bình luận ghim, bài Community (nếu có).

## 5. Báo cáo cho người dùng (tiếng Việt)
Đường dẫn `youtube-metadata.md`, 3 tiêu đề (số ký tự), đường dẫn các thumbnail PNG, những ô `[ĐIỀN …]` người dùng còn phải điền, cảnh báo dữ kiện ⚠ còn mở có thể ảnh hưởng tiêu đề.
