# YouTube metadata – Pentagon Release 08 (en-US, 8:30)

> Tạo theo skill `youtube-metadata`. Mốc chương tính từ bản dựng hiện tại (VO thật) – đổi file thoại thì kiểm lại.
> Góc của tập: **phân tích sau tin nóng** (Release 08 ra 20/11/2026 – các kênh bản tin đã đăng; mình thắng bằng việc mở từng hồ sơ và chỉ ra chỗ dữ liệu không chứng minh được).

## 1. Tiêu đề – 3 bản để A/B test (≤ 60 ký tự, từ khoá đầu câu)
| # | Tiêu đề | Ký tự | Công thức | Ghi chú |
|---|---|---|---|---|
| **T1** (đăng mặc định) | **Pentagon UFO Files Reveal a Vault Plan for "Exotic Tissue"** | 58 | từ khoá + chi tiết cụ thể + động từ mạnh ("Reveal") | "Plan" giữ đúng sự thật: hầm chỉ là đề xuất |
| T2 | **Why Would the Pentagon Need a Vault for "Exotic Tissue"?** | 56 | câu hỏi mà video trả lời | hợp người xem lướt đề xuất |
| T3 | **The New Pentagon UFO Files Prove Less Than You Think** | 52 | đảo ngược kỳ vọng | đúng góc hoài nghi của kênh; tốt cho khán giả đã xem tin |

Tránh: "alien", "proof", "confirmed", "they're hiding" – tài liệu không nói vậy; tiêu đề hứa quá → người xem bỏ sớm → YouTube giảm đề xuất.

## 2. Thumbnail – 3 bản (đã dựng, 1280×720)
| Bản | File | Ý | Đi cùng tiêu đề |
|---|---|---|---|
| **A** | [thumbnail/thumb-a-vault.png](thumbnail/thumb-a-vault.png) | hầm trống + dòng THẬT trong D172 tô vàng + "A VAULT FOR 'EXOTIC TISSUE'?" | T1 / T2 |
| B | [thumbnail/thumb-b-radar.png](thumbnail/thumb-b-radar.png) | radar, đường bay bẻ góc + "MACH 2.5" | T3 |
| C | [thumbnail/thumb-c-split.png](thumbnail/thumb-c-split.png) | chia đôi: MACH 2.5 / "EXOTIC TISSUE"? | T1 |

Bản xem ở cỡ điện thoại: `thumbnail/*_preview.png`. Sửa chữ/màu trong `thumbnail/*.html` rồi chụp lại:
`node tools/thumbnail.mjs scripts/impossible-hour/pentagon-release-08/thumbnail/thumb-a-vault.html` (thay tên file cho B, C).
Thumbnail và tiêu đề **bổ sung cho nhau**, không lặp chữ: T1 nói "vault plan", thumbnail A hỏi "exotic tissue?".

## 3. Mô tả (dán nguyên khối)
```
The Pentagon just released its eighth batch of UFO files – and one 2009 report describes plans for an underground vault in North Las Vegas to store "exotic material or tissue." We open the 4 most talked-about files from Release 08 and check what the documents actually say… and where the evidence stops.

On November 20, 2026, the Department of War published 40 documents and 3 military videos on war.gov/ufo (PURSUE). Inside: a Bigelow Aerospace vault proposal, a 2023 radar track that would mean Mach 2.5 – if it was one object – three CENTCOM sensor videos, and a 1953 sighting by Lockheed's Kelly Johnson, the engineer behind the U-2 and SR-71.

In this video:
0:00 "Exotic material… or tissue"
0:54 File 01 – The underground vault (DOW-UAP-D172)
2:25 File 02 – The Mach 2.5 radar track (DOW-UAP-D165)
4:10 File 03 – Three CENTCOM videos from the Middle East
5:10 File 04 – The Lockheed engineer who saw a "cloud" (1953)
6:24 Bonus – 1947 and the 1952 CIA files
7:32 What Release 08 really tells us
8:12 Which file is hardest to explain?

For anyone following the UAP disclosures who wants the documents, not the hype.

👉 Which file is hardest to explain? Comment 1, 2, 3 or 4.
🔔 Subscribe – when Release 09 drops, we open those files next.

SOURCES
• U.S. Department of War – PURSUE, Release 08 (Nov. 20, 2026): https://www.war.gov/ufo/
  DOW-UAP-D172 (BAASS Ten-Month Report, July 2009) · DOW-UAP-D165 (2023 radar detection) · DOW-UAP-D206 (Lockheed sighting report, 1953–54) · CIA records (1952) · CENTCOM videos (2020, 2023, 2026)
• Official documents and videos: U.S. Department of War / war.gov/ufo
• Photos: [ĐIỀN tác giả + giấy phép: Pentagon, DIA seal, Robert Bigelow, Bigelow Aerospace, Kelly Johnson, U-2, SR-71, Concorde, lenticular cloud, Mount Rainier, 1947 newspaper]
• Music: [ĐIỀN nguồn + giấy phép]

Some scenes are AI illustrations or reconstructions and are labeled on screen. Diagrams are schematic. This video presents documents and open questions; it does not claim proof of extraterrestrial craft.

#UFO #UAP #PentagonUFOFiles
```
- 2 dòng đầu (~150 ký tự) hiện ngoài trang tìm kiếm → đã chứa từ khoá "Pentagon", "UFO files", "exotic material or tissue".
- Hashtag: tối đa 3 (3 cái đầu hiện trên tiêu đề).

## 4. Tags (tác dụng nhỏ – chủ yếu cho lỗi chính tả/biến thể)
```
pentagon ufo files, pentagon ufo files release 8, ufo files release 08, uap files, war.gov/ufo, pursue ufo files, declassified ufo documents 2026, bigelow aerospace vault, exotic material or tissue, baass report, aawsap, mach 2.5 radar track, centcom ufo video, kelly johnson ufo 1953, cia flying saucer 1952, department of war ufo, ufo news december 2026, the impossible hour
```

## 5. Kế hoạch A/B (YouTube Studio → "Test & compare")
1. Đăng với **T1 + thumbnail A**.
2. Nếu kênh có Test & compare: thử **thumbnail A / B / C** trước (giữ T1). YouTube chọn bản thắng theo **tỷ lệ thời gian xem**, không chỉ CTR.
3. Sau khi có bản thumbnail thắng → thử tiêu đề T1 / T2 / T3.
4. Chưa có quyền: đổi tay **mỗi lần một thứ**, giữ ≥ 3–4 ngày, so CTR + thời lượng xem trung bình cùng khoảng ngày sau đăng.
5. Mốc kiểm: 2 giờ, 24 giờ, 72 giờ sau đăng (Analytics → Reach: impressions CTR; Engagement: average view duration, đường giữ chân ở 0:30).

## 6. Cài đặt khi đăng
- **Altered or synthetic content: CÓ** (hầm trống, người trên trang trại, phòng radar 1950, đám đông – AI chân thực, đã gắn nhãn).
- Made for kids: **Không**. Danh mục: Education (hoặc News & Politics nếu đăng sớm khi còn nóng). Ngôn ngữ video + tiêu đề: English.
- Chương tự động: bật (mô tả đã có 0:00).
- Màn hình kết thúc 8:20–8:30: 1 video của kênh + nút đăng ký.
- Bình luận ghim: `Which file is hardest to explain? 1 – the vault plan, 2 – the Mach 2.5 track, 3 – the CENTCOM videos, 4 – Kelly Johnson's "cloud". I'll read every answer.`
- Bài Community (nếu có tab): ảnh thumbnail B + câu hỏi "Mach 2.5 at 70,000 ft – one object or several?" 1 ngày sau đăng để kéo người xem cũ.
