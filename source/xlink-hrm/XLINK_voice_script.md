# XLINK – Kịch bản lời đọc, mốc thời gian, tạo voice ElevenLabs và chọn nhạc nền

> Cập nhật 12/11/2026. Video 4:50 (290 s), 16:9. Lời đọc dưới đây là **nguyên văn kịch bản gốc** (docx), chỉ **tách thành 41 câu/clip** để (1) tạo voice từng câu, (2) bám khớp hình theo từng câu, (3) thay thoại thật vào là video tự căn lại.
> File liên quan: `XLINK_voice_list.csv` (mở bằng Excel/Google Sheets, có sẵn cột "văn bản gửi ElevenLabs"), `xlink/timeline.js` (nguồn thời gian), `xlink/tools/*.mjs`.

---

## 1. Cách tôi thiết kế lời đọc và mốc thời gian

- **Không sửa chữ.** Mọi clip giữ đúng lời kịch bản. Chỉ tách ở dấu chấm hoặc cụm ý để mỗi clip một hơi đọc (khoảng 1–10 giây).
- **Ba cụm ngắn** ở S1 ("Dữ liệu phân tán." / "Quy trình thiếu kết nối." / "Nghiệp vụ nhân sự vận hành thủ công.") và ba câu cuối S4 ("Một hệ thống." / "Nhiều vai trò." / "Một dòng chảy dữ liệu xuyên suốt.") được tách riêng vì mỗi câu gắn với một chữ lớn hiện trên màn hình.
- **Khung cảnh giữ nguyên theo brief 290 s:** S1 35 s · S2 30 s · S3 130 s (7 nhịp) · S4 40 s · S5 30 s · S6 25 s.
- **Mốc bắt đầu từng clip** do `xlink/timeline.js` tính: mỗi nhịp có "lề đầu" 0,3–0,8 s, giữa các clip nghỉ 0,6 s (S1 đặt mốc tay để chữ khoá khớp). Độ dài từng clip hiện là **ước lượng** (~3,7 âm tiết/giây, cố ý chậm để dư chỗ). Tổng thoại ước tính ≈ 215 s trên 290 s, còn dư cho nhạc và khoảng thở.
- **Hình bám theo lời:** chip, node, thẻ, con trỏ xuất hiện đúng khi từ khoá được đọc (tính tỉ lệ theo số âm tiết trong clip). Khi có thoại thật, chạy `node xlink/tools/vo-durations.mjs` thì mọi mốc tự cập nhật theo độ dài thật. Độ lệch còn lại là vài phần mười giây trong phạm vi một câu; muốn khớp từng từ cần thêm bước căn chỉnh thời gian từng từ (whisper), chưa làm.
- **Trần thời gian:** nếu một câu thoại thật dài hơn nhịp chứa nó, `check-timeline.mjs` báo "TRÀN". Cách xử lý: đọc nhanh hơn một chút, hoặc báo tôi nới nhịp đó và co nhịp khác (tổng vẫn 290 s).

## 2. Danh sách clip (41 file)

Đặt tên file đúng như cột "File" (`v01.mp3` … `v41.mp3`), bỏ vào `xlink/audio/vo/`. Bản đầy đủ có thêm cột "văn bản gửi ElevenLabs" và "hướng đọc" trong `XLINK_voice_list.csv`.

| File | Nhịp | Lời đọc (nguyên văn) | Ước tính | Bắt đầu |
|---|---|---|---|---|
| `v01.mp3` | S1 | Trong một doanh nghiệp, con người luôn là nguồn lực quan trọng nhất. | 3.9s | 00:01.5 |
| `v02.mp3` | S1 | Nhưng khi doanh nghiệp phát triển, quy mô nhân sự ngày càng mở rộng, bài toán quản trị cũng trở nên phức tạp hơn. | 7.0s | 00:06.2 |
| `v03.mp3` | S1 | Dữ liệu phân tán. | 1.4s | 00:14.0 |
| `v04.mp3` | S1 | Quy trình thiếu kết nối. | 1.7s | 00:16.4 |
| `v05.mp3` | S1 | Nghiệp vụ nhân sự vận hành thủ công. | 2.5s | 00:18.8 |
| `v06.mp3` | S1 | Nhà quản lý mất nhiều thời gian tổng hợp thông tin, nhưng vẫn khó có được bức tranh toàn diện về nguồn lực và hiệu suất tổ chức. | 8.0s | 00:21.8 |
| `v07.mp3` | S1 | Đã đến lúc doanh nghiệp cần một cách tiếp cận mới. | 3.3s | 00:30.4 |
| `v08.mp3` | S2 | Giới thiệu XLINK – 1-Stop HRTech Solution. | 2.2s | 00:37.0 |
| `v09.mp3` | S2 | Giải pháp phần mềm quản trị nhân sự tích hợp, kết nối toàn bộ vòng đời nhân sự trên một hệ thống thống nhất. | 6.9s | 00:39.9 |
| `v10.mp3` | S2 | Từ quản trị hồ sơ, chấm công, tiền lương, tuyển dụng đến quản trị hiệu suất, KPI, đánh giá và đào tạo. | 6.7s | 00:47.5 |
| `v11.mp3` | S2 | XLINK giúp doanh nghiệp chuẩn hóa quy trình, kết nối dữ liệu và nâng cao hiệu quả quản trị nguồn lực. | 6.4s | 00:54.9 |
| `v12.mp3` | S3A | Bắt đầu với nền tảng quản trị nhân sự tập trung. | 3.3s | 01:05.8 |
| `v13.mp3` | S3A | Từ cơ cấu tổ chức, hồ sơ nhân viên, hợp đồng lao động, quyết định nhân sự đến bảo hiểm, định biên và lịch sử công tác. | 8.0s | 01:09.7 |
| `v14.mp3` | S3A | Mọi thay đổi được quản lý theo quy trình và lưu vết trên hệ thống. | 4.4s | 01:18.3 |
| `v15.mp3` | S3B | Chấm công linh hoạt với định vị GPS, quản lý ca làm việc, lịch làm, nghỉ phép và quy trình duyệt đơn. | 6.5s | 01:26.5 |
| `v16.mp3` | S3C | Dữ liệu công được kết nối với hợp đồng, phụ cấp, bảo hiểm và thuế để hỗ trợ tính lương, duyệt lương và công bố phiếu lương minh bạch. | 8.4s | 01:35.6 |
| `v17.mp3` | S3D | Từ đề xuất nhu cầu tuyển dụng, đăng tin, tiếp nhận hồ sơ ứng viên, quản lý các vòng phỏng vấn đến gửi thư mời nhận việc. | 7.9s | 01:47.8 |
| `v18.mp3` | S3D | Ứng viên trúng tuyển có thể chuyển thành hồ sơ nhân viên trên cùng hệ thống, hạn chế nhập liệu lặp lại. | 6.4s | 01:56.3 |
| `v19.mp3` | S3E | XLINK kết nối mục tiêu từ cấp công ty, phòng ban đến từng nhân viên. | 4.7s | 02:07.8 |
| `v20.mp3` | S3E | Thiết lập và phân bổ KPI, theo dõi kết quả, báo cáo công việc, đánh giá hiệu suất và xếp loại nhân viên. | 6.8s | 02:13.1 |
| `v21.mp3` | S3E | Giúp nhà quản lý theo dõi tiến độ thực hiện mục tiêu và nhìn rõ kết quả đóng góp của từng cá nhân. | 6.5s | 02:20.5 |
| `v22.mp3` | S3F | Không dừng lại ở đánh giá hiệu suất, XLINK hỗ trợ tổ chức đào tạo, xây dựng khóa học, giao lộ trình học tập, theo dõi kết quả và mức độ hoàn thành. | 9.8s | 02:32.8 |
| `v23.mp3` | S3F | Từng bước kết nối hoạt động học tập với yêu cầu năng lực và hiệu quả công việc. | 5.2s | 02:43.2 |
| `v24.mp3` | S3G | Với hệ thống báo cáo trực quan, nhà quản lý có thể khai thác dữ liệu theo phạm vi được phân quyền. | 6.4s | 02:52.8 |
| `v25.mp3` | S3G | Đặc biệt, tính năng Hỏi AI cho phép đặt câu hỏi bằng ngôn ngữ tự nhiên và nhận kết quả dưới dạng bảng, biểu đồ. | 7.3s | 02:59.8 |
| `v26.mp3` | S3G | AI còn hỗ trợ soạn nội dung khóa học từ tài liệu nội bộ. | 4.1s | 03:07.6 |
| `v27.mp3` | S4A | Không chỉ dành cho bộ phận nhân sự, XLINK kết nối mọi vai trò trong doanh nghiệp. | 5.3s | 03:15.8 |
| `v28.mp3` | S4B | HR quản lý và kiểm soát nghiệp vụ tập trung. | 3.0s | 03:23.4 |
| `v29.mp3` | S4C | Nhà quản lý theo dõi công việc, phê duyệt và đánh giá hiệu suất. | 4.2s | 03:28.4 |
| `v30.mp3` | S4D | Nhân viên chủ động chấm công, đăng ký nghỉ phép, theo dõi lịch làm, xác nhận bảng công, xem phiếu lương và cập nhật thông tin cá nhân ngay trên điện thoại. | 9.3s | 03:34.4 |
| `v31.mp3` | S4E | Một hệ thống. | 1.1s | 03:48.3 |
| `v32.mp3` | S4E | Nhiều vai trò. | 1.1s | 03:49.9 |
| `v33.mp3` | S4E | Một dòng chảy dữ liệu xuyên suốt. | 2.2s | 03:51.6 |
| `v34.mp3` | S5A | Với XLINK, doanh nghiệp từng bước chuyển đổi từ quản lý nghiệp vụ rời rạc sang quản trị nhân sự có hệ thống. | 6.9s | 03:55.7 |
| `v35.mp3` | S5B | Chuẩn hóa quy trình. Kết nối dữ liệu. Minh bạch trách nhiệm. Nâng cao năng lực quản lý và tạo nền tảng cho việc ra quyết định dựa trên dữ liệu. | 8.9s | 04:03.4 |
| `v36.mp3` | S5C | Bởi vì quản trị nhân sự hiệu quả không chỉ là quản lý những gì doanh nghiệp đang có, mà còn là phát triển những gì doanh nghiệp có thể trở thành. | 9.1s | 04:15.4 |
| `v37.mp3` | S6A | XLINK – không chỉ là một phần mềm quản trị nhân sự. | 3.6s | 04:25.7 |
| `v38.mp3` | S6B | XLINK là giải pháp kết nối công nghệ, quy trình và con người, đồng hành cùng doanh nghiệp trên hành trình chuyển đổi và phát triển nguồn lực. | 8.3s | 04:31.3 |
| `v39.mp3` | S6C | XLINK. | 0.9s | 04:40.6 |
| `v40.mp3` | S6D | Kết nối công nghệ – Tối ưu nhân tài – Nâng tầm năng suất. | 3.6s | 04:42.3 |
| `v41.mp3` | S6E | The future of HR starts here. | 1.9s | 04:47.3 |

## 3. Văn bản gửi ElevenLabs (khác "nguyên văn" ở chỗ nào)

Chữ **hiển thị trên video luôn là nguyên văn**. Riêng chuỗi **gửi cho giọng đọc** tôi đổi cách viết vài từ để giọng tiếng Việt không đọc nhầm (cột "văn bản gửi ElevenLabs" trong CSV đã áp dụng sẵn):

| Nguyên văn | Gửi TTS | Lý do |
|---|---|---|
| XLINK | `X Link` | viết hoa liền có thể bị đánh vần từng chữ |
| 1-Stop HRTech Solution | `One-Stop H R Tech Solution` | tránh đọc "một-stop" |
| AI | `A I` | **quan trọng:** "AI" liền dễ bị đọc thành "ai" (đại từ). "Hỏi AI" phải nghe là "hỏi ây-ai" |
| KPI, GPS, HR | `K P I`, `G P S`, `H R` | đọc rõ từng chữ cái |

**Cách đọc tên XLINK cần chốt với khách** (tôi không biết khách đọc "ích-linh", "ích-link" hay "ếch-link"). Thử 3 cách viết trên clip `v08` rồi chọn một, sau đó thay đồng loạt: `X Link` · `Ích Link` · `Ích Linh`. Nếu giọng vẫn đọc sai, dùng **Pronunciation Dictionary** của ElevenLabs (thêm cách đọc cho từ "XLINK"); tính năng này khác nhau theo mô hình và gói, bạn kiểm tra trong giao diện hiện tại.

Lưu ý khác:
- Hai câu có tiếng Anh (`v08` có "One-Stop H R Tech Solution", `v41` "The future of H R starts here.") đọc bằng cùng giọng; nếu giọng Việt đọc tiếng Anh nghe lệch quá, tạo riêng bằng một giọng đa ngữ cùng tông.
- Mỗi clip tạo một lần, **không để khoảng lặng thừa** đầu/cuối (cắt trong Audacity hoặc CapCut nếu có). Xuất MP3 ≥ 128 kbps, hoặc WAV.
- `v03`–`v05`, `v31`–`v33`, `v39` rất ngắn: nghe thử riêng, đọc **dứt khoát**, hạ giọng ở cuối câu.

## 4. Gợi ý chọn giọng ElevenLabs

Kịch bản gốc yêu cầu: *giọng Việt Nam chuyên nghiệp, nữ hoặc nam trung tính, truyền cảm, tự tin, không đọc quá nhanh. Tone: Inspirational – Professional – Confident – Futuristic.* Tôi không kiểm được danh sách giọng hiện có trong thư viện ElevenLabs của bạn nên **không nêu tên giọng cụ thể**; hãy chọn theo tiêu chí:

**Tiêu chí chọn (ưu tiên từ trên xuống)**
1. Ngôn ngữ **tiếng Việt**, phát âm đủ 6 thanh, không "ngọng" dấu hỏi/ngã, không đọc kiểu giọng Tây.
2. Giọng **chuẩn Bắc (Hà Nội) hoặc trung tính** cho video doanh nghiệp toàn quốc. Nếu khách chủ yếu ở TP.HCM thì giọng Nam chuẩn vẫn ổn; hỏi khách.
3. Chất giọng: **ấm, rõ, hơi trầm, nhịp vừa**, kiểu phát thanh viên / MC giới thiệu sản phẩm, không "bán hàng" ồn ào.
4. Hai ứng viên nên thử song song: **(A) nữ, khoảng 28–40 tuổi, ấm, tự tin**; **(B) nam trung (baritone nhẹ), khoảng 30–45 tuổi, điềm tĩnh**. Nghe cả hai trên `v09` (giới thiệu), `v36` (truyền cảm hứng) và `v39` (từ "XLINK." đơn lẻ).
5. Đọc được tiếng Anh ở mức chấp nhận (cho `v41`).

**Cách tìm**
- Voice Library → lọc *Language: Vietnamese*; use case gợi ý: *Narrative & Story*, *Advertisement*, *Informative & Educational*. Nghe mẫu rồi **dán nguyên câu `v09` và `v38`** vào ô thử, đừng chỉ nghe mẫu có sẵn.
- Hoặc dùng **Voice Design** (tạo giọng từ mô tả). Mô tả gợi ý (tiếng Anh, model hiểu tốt):
  *"A Vietnamese female (or gender-neutral) corporate narrator, late 20s to 30s, warm and confident, clear standard Hanoi accent, medium-low pitch, calm and steady pacing, inspirational and professional, like a technology product launch video voice-over."*
  Bản nam: thay "female" bằng "male", "medium-low" bằng "low-medium".

**Mô hình và thiết lập tham khảo** (tên mục có thể khác theo phiên bản giao diện, hãy thử và nghe):
- Mô hình: **Eleven Multilingual v2** (ổn định, ít lỗi dấu) hoặc **Eleven v3** nếu tài khoản có (biểu cảm hơn). Thử cả hai trên `v09`.
- Stability ≈ 45–55 (đủ cảm xúc, không dao động); Similarity ≈ 75; Style ≈ 10–20 (cao quá dễ "diễn"); Speaker boost bật.
- Tốc độ (Speed) 0,95–1,00 để "không đọc quá nhanh".
- **Hướng đọc theo cảnh** (cũng có trong cột "hướng đọc" của CSV): S1 trầm, nghiêm; S2 bừng sáng; S3 rõ ràng đều nhịp; S4 thân thiện; S5 truyền cảm, chậm; S6 tự hào, dứt khoát.
- Dùng **một giọng duy nhất cho cả 41 clip**, đừng đổi giọng giữa chừng.

## 5. Sau khi có file thoại

1. Đặt 41 file vào `xlink/audio/vo/` (`v01.mp3` … `v41.mp3`).
2. `node xlink/tools/vo-durations.mjs` — đo độ dài thật, ghi `xlink/vo-durations.js`.
3. `node xlink/tools/check-timeline.mjs` — xem clip nào tràn nhịp (nếu có, báo tôi chỉnh).
4. `node xlink/tools/xlink-srt.mjs` — xuất `out/xlink-launch.vi.srt` theo mốc thật.
5. Chụp kiểm tra vài mốc: `node tools/render.mjs --page=xlink/index.html --data=xlink/xlink-launch.js --formats=landscape --fps=30 --snap=...`
6. Render đầy đủ (lệnh ở mục 7).

## 6. Nhạc nền: gợi ý tìm trên Pixabay

(Tôi hiểu "pixelpay" là **Pixabay**.) Brief yêu cầu: *Electronic Corporate, hiện đại, nhịp tăng dần, cao trào ở phần ra mắt sản phẩm, khoảng 120 BPM.*

**Từ khoá tìm (thử theo thứ tự)**
- `corporate technology` · `technology corporate` · `corporate inspiring electronic`
- `futuristic corporate` · `innovation technology` · `tech presentation` · `product launch`
- `uplifting corporate` · `motivational technology` · `cinematic technology build`
- Lọc: *Music*, *Genre: Electronic / Corporate / Cinematic*, *Mood: Inspiring / Uplifting / Confident*, **thời lượng từ 3:00 trở lên** (càng gần 4:50 càng tốt), chọn bản **không lời (instrumental)**.
- Tránh: nhạc có lời, EDM festival quá mạnh, nhạc vui kiểu ukulele, piano buồn, trailer quá dữ dội.

**Cấu trúc nên có (hoặc tự dựng bằng cách cắt ghép)**

| Mốc trong video | Nhạc cần có |
|---|---|
| 0:00 – 0:35 (S1) | Căng, trầm, **không có trống kick**, riser dần ở 5 s cuối; tông thứ càng tốt |
| **0:35.0 (drop)** | Kick + bass vào, đổi sang sáng/trưởng, trùng với tia sáng quét và logo hiện |
| 0:35 – 3:15 (S2–S3) | Groove đều ~120 BPM: arp, bass, hi-hat; thêm lớp dần |
| 3:15 – 3:55 (S4) | Giảm bass, giữ arp, thêm pad, thân thiện hơn |
| 3:55 – 4:40 (S5) | Build-up tăng dần, snare roll trước cao trào |
| **≈ 4:40.6 (cao trào)** | **Hit + riser kết thúc đúng lúc logo hiện** (mốc đọc "XLINK."; có thể lệch vài giây khi có thoại thật, chạy `check-timeline.mjs` để biết mốc chính xác) |
| 4:42 – 4:50 | Hợp âm trưởng kéo dài, tắt dần 0,8 s cuối |

Rất khó có sẵn một bản nhạc khớp mọi mốc. Thực tế nên **chọn 1 bản có "drop" rõ**, dùng Audacity hoặc CapCut để **dựng đoạn mở căng dài 35 s** (hoặc dời "drop" về đúng 0:35), lặp đoạn groove cho đủ độ dài, đưa đoạn cao trào/outro của bản nhạc về mốc 4:40. Nếu bản nhạc không có phần căng không-kick cho S1, dùng 35 s đầu của một bản ambient/drone rồi crossfade sang bản electronic.

**Đã làm với bài nhạc bạn thêm (`xlink/audio/music.mp3`, 135 s)**: phân tích phổ cho thấy bài có mở đầu build đến ~22,95 s, DROP ở 22,95 s, groove 55 ô nhịp (~132 BPM) đến 122,55 s rồi nhát cuối và vang tàn. `node xlink/tools/build-music.mjs` dựng thành `music-edit.mp3` (293 s): đẩy DROP về đúng 0:35, lặp groove theo ô nhịp, cho nhát cuối trùng clip `v39` ("XLINK."), hạ nhẹ ở S4. **Chạy lại script này mỗi khi đổi độ dài thoại** (sau `vo-durations.mjs`).

**Kỹ thuật ghép**: lưu thành `xlink/audio/music.mp3` (từ 4:50 trở lên, 48 kHz), mở dòng `music:` trong `xlink/xlink-launch.js` (đang tắt); tool tự hạ nhạc khi có thoại (khoảng 9 dB). Muốn lệch đầu bài nhạc, thêm `start: giây` vào khối `music`.
**Giấy phép**: kiểm tra điều khoản ngay trên trang từng bài nhạc tại thời điểm tải (điều khoản có thể thay đổi; một số bài có thể bị Content ID bắt khi đăng YouTube). Lưu lại link bài và ngày tải.

## 7. Lệnh render

```
node tools/render.mjs --page=xlink/index.html --data=xlink/xlink-launch.js --formats=landscape --fps=30 --crf=18
```
Ước tính 30–60 phút (khoảng 8.700 khung). Render bị ngắt thì chạy lại đúng lệnh. Muốn xem nhanh: thêm `--fast --limit=60`. Đầu ra: `out/xlink-launch_landscape.mp4` (đổi tên thành `xlink-launch-4k50.mp4`) kèm `_sfx.wav`. Phụ đề burn-in nằm sẵn trong hình; file `.srt` xuất bằng `xlink-srt.mjs`.

