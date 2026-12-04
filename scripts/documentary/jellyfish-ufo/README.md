# Demo 01 — The Jellyfish UFO: Why Does It Look So Familiar?

Brief sản xuất • 18/11/2026 • Khán giả US • tiếng Anh • 1920×1080, 30fps • mục tiêu 13–15 phút.

**Trạng thái:** đã có góc kể, lời dẫn nháp hoàn chỉnh, phân cảnh, prompt và manifest tương thích schema v1. Chưa có ảnh AI, ảnh tư liệu được tải về, VO hoặc nhạc. Hai sơ đồ SVG đã chuẩn bị sẵn. Có thể compile để xem cấu trúc bằng placeholder; chưa đủ đầu vào để xuất bản cuối.

## 1. Bắt đầu từ đây

| Bạn cần chuẩn bị | Số file | Hướng dẫn |
|---|---:|---|
| Ảnh AI minh họa | **8** | [asset-prompts.md](asset-prompts.md): prompt tiếng Anh, tên file, bố cục và thứ tự tạo |
| Khung hình thật / ảnh / ảnh chụp tài liệu | **8** | [source-pack.md](source-pack.md): link cụ thể, nội dung cần lấy, cách ghi nguồn |
| Thoại tiếng Anh | **18** | [voice-list.md](voice-list.md): đọc nguyên văn từng đoạn, xuất `v01.wav`…`v18.wav` |
| Nhạc nền không lời | **1, tùy chọn** | Một bed ambient bí ẩn, cùng một track cho cả tập; cung cấp file và thông tin nguồn/quyền dùng |
| Hiệu ứng âm thanh mới, clip AI, ảnh thumbnail | **0** | Không thuộc bộ đầu vào cần thiết cho bản demo này |

Tám ảnh tư liệu không phải tám lần tìm độc lập: **hai khung hình từ cùng clip Alaska; hai từ cùng video Iraq; bốn ảnh còn lại là ảnh Nazca, trang UNESCO, bài Midjourney và trang đánh giá DVIDS**. Không cần tìm tranh hang động thật cho phiên bản này: phần hang động được viết rõ là một hình dung giả định bằng AI.

Nếu bạn tải được hai clip nguồn, chỉ cần đặt chúng vào `source/documentary/jellyfish-ufo/originals/alaska-source.mp4` và `iraq-source.mp4`, ghi nguồn trong source log. Agent có thể dùng ffmpeg chọn khung và crop thành D01–D04 cho bạn; không cần tự chụp bốn ảnh này. Player vẫn dựng từ các ảnh trích, không cần thêm khả năng phát clip.

Đọc brief → tìm tư liệu thật trước → đọc lại lời dẫn cùng tư liệu → tạo thử A02 và A06 để chốt chất ảnh → tạo sáu ảnh AI còn lại → xuất 18 file VO → giao agent dựng. Nếu tư liệu thật không khớp lời dẫn, sửa nội dung trong `episode.json` trước khi tạo VO.

## 2. Ý tưởng và lời hứa với khán giả

**Câu hỏi:** Một vật thể giống sứa trên bầu trời có thể khiến chúng ta nhìn những hình ảnh cổ đại theo cách khác như thế nào? Có bằng chứng nối các thời kỳ, hay chính cách ghép hình đang tạo ra mối liên hệ?

Thể loại: documentary bí ẩn, điều tra hình ảnh, có giả thuyết UFO/ancient visitors. Không khí nghiêm túc, hơi bất an, cho người xem thời gian quan sát. Không có nhân vật dẫn hình; không cần tạo gương mặt nhân chứng.

Video đi từ Alaska sang một hồ sơ quân sự ở Iraq, rồi mở câu hỏi về Nazca và hang động. Vụ Iraq có kết luận chính thức được đưa ngay trong chương đó. Tư liệu Nazca dùng để xác lập địa điểm và bối cảnh thật, **không được gọi hình nhện là hình sứa**. Cảnh hang động AI là một thí nghiệm kể chuyện được thông báo ngay trong lời dẫn và nhãn hình.

**Tên làm việc:** The Jellyfish UFO: Why Does It Look So Familiar?

Không dùng các khẳng định như “cùng một thực thể suốt hàng nghìn năm”, “NASA xác nhận người ngoài hành tinh”, “quân đội che giấu radar”, hoặc “video Alaska đã được chứng minh không phải CGI”. Chưa có tư liệu hỗ trợ các câu đó trong bộ nguồn này.

## 3. Mạch kể và liên kết tài nguyên

Thời lượng từng đoạn phụ thuộc file VO đo thật. Tổng dự kiến được tính từ số từ ở [voice-list.md](voice-list.md), không kéo dài cảnh để ép đủ 15 phút.

| Cue | Nội dung | Hình chính |
|---|---|---|
| v01–v02 | Hook và hồ sơ Alaska: một hình dạng khó gọi tên | D01, D02, A01, A02 |
| v03–v04 | Tách điều quan sát được khỏi giả định; khoảng cách đánh lừa kích thước | D01, D02, A03, G01 |
| v05–v06 | Hồ sơ Iraq và đánh giá chính thức của AARO | D03, D04, D08, A08 |
| v07–v09 | Mở giả thuyết cổ đại; Nazca có thật, liên hệ UFO chưa được chứng minh | A04, D05, D06, A03 |
| v10–v11 | Hang động giả định; một gallery trong cộng đồng Midjourney | A05, A06, D07 |
| v12–v13 | Trình bày giả thuyết mạnh nhất và những dấu vết nó phải để lại | A02, A03, G02 |
| v14–v16 | Các khả năng thông thường, phép thử hình dạng và nhu cầu dữ liệu | A07, A08, G01, G02 |
| v17–v18 | Điều gì thực sự có thể thay đổi kết luận; trở lại bầu trời Alaska | A01, A02, D01, A03 |

Lời dẫn chuẩn nằm ở `episode.json → voice[].text`. `voice-list.md` là bản xuất để copy vào công cụ TTS, không phải một kịch bản thứ hai để sửa độc lập.

## 4. Nhận diện hình ảnh và nhịp dựng

- Tham chiếu tạm: nền than đen, xanh xám lạnh, điểm sáng vàng nhạt; cảm giác hồ sơ điều tra điện ảnh. Không phủ neon, HUD khoa học viễn tưởng hoặc glitch dày.
- Tất cả cảnh A dùng nhãn **AI illustration**. A06 dùng **AI illustration — fictional cave art**. Nhãn nằm trên player, không yêu cầu công cụ tạo ảnh viết chữ.
- Tư liệu D giữ màu và nội dung gốc; crop/phóng hình học được, không AI enhance hoặc vẽ thêm xúc tu, dây diều, sao trời.
- Mỗi ảnh dùng nhiều lần ở các vị trí có ý nghĩa. Ưu tiên thay đổi giữa ảnh toàn cảnh, tài liệu, sơ đồ và thẻ câu hỏi thay vì tạo thêm ảnh.
- Manifest có nhịp dựng khởi đầu. Sau khi đo VO, agent được điều chỉnh `range` theo câu thực tế, crop/focal point và rút độ dài thẻ chương; giữ nguyên lời dẫn. Mốc phần trăm hiện tại chưa phải căn chính xác từng từ.
- Chỉ dùng `hold`, `slow-push`, `slow-pan`; chuyển cảnh `cut`, `dissolve-soft`, `dip-black`. Tránh dissolve giữa tranh AI và ảnh tư liệu theo cách khiến chúng trông như cùng một bằng chứng.
- Bản này không cần chia đôi màn hình, parallax, hoạt họa xúc tu hay video chạy trong player. Nếu muốn chiếu clip thật sau này, đó là bước mở rộng riêng; hiện tại dùng khung hình.

## 5. Âm thanh cần cung cấp

**VO:** một giọng US English nhất quán, trưởng thành, tò mò, điềm tĩnh; nhấn ở câu hỏi, tránh diễn kiểu trailer liên tục. Khoảng 130–145 từ/phút. Không yêu cầu đúng số giây từng cue. Phát âm UFO là “U-F-O”, AARO gần “AIR-oh”, Nazca “NAHZ-kuh”; Al Taqaddum có thể kiểm cách đọc trong công cụ TTS, giữ một cách đọc xuyên suốt.

Mỗi cue một WAV PCM, ưu tiên mono 48 kHz, 16/24-bit. Không nhạc, không reverb, không silence dài ở đầu/cuối. Có thể xuất MP3 nếu công cụ không có WAV, nhưng phải cập nhật đường dẫn `voice[].file`. WAV không phải điều kiện về chất lượng nội dung; đừng đổi đuôi MP3 thành WAV.

Đường dẫn: `audio/documentary/jellyfish-ufo/v01.wav`…`v18.wav`. Không có âm thanh gốc của video nhân chứng trong bản này; không thêm tiếng “UFO” như thể được thu tại hiện trường.

**Nhạc tùy chọn:** một track ambient điều tra, không lời/không melody nổi, ít cao trào. Đặt `audio/documentary/jellyfish-ufo/bed.wav`. Ưu tiên file dài phủ tập; nếu ngắn, agent nối/crossfade một lần thành bed đủ dài. Ghi thông tin nguồn và điều kiện dùng như người dùng cung cấp. Manifest hiện đặt `music.status: "none"` để phản ánh thực tế chưa chọn nhạc. Khi có file, agent đổi sang `ready`, thêm `file`, `rights`, `preset: "channel-default"`; giữ ducking theo profile.

**SFX:** dùng lại `paper`, `tick`, `soft-whoosh` có sẵn. Không cần mua/tạo SFX riêng; không thêm hit ở mọi lần đổi ảnh. Chưa yêu cầu thiết kế lại âm thanh nhận diện kênh.

## 6. Bàn giao file

```text
scripts/documentary/jellyfish-ufo/
  README.md                 ← brief này
  episode.json              ← nội dung + phân cảnh chuẩn, asset chưa có = planned
  asset-prompts.md           ← 8 prompt ảnh
  source-pack.md             ← nguồn, 8 file cần thu thập, claim register
  voice-list.md              ← bản xuất lời dẫn để tạo 18 VO
images/documentary/jellyfish-ufo/
  ai-alaska.png              ← A01
  ai-jellyfish.png           ← A02, ảnh tham chiếu hình dạng dùng lại
  ai-desk.png                ← A03
  ai-desert.png              ← A04
  ai-cave.png                ← A05
  ai-cave-hypothesis.png     ← A06
  ai-kite.png                ← A07
  ai-balloons.png            ← A08
  alaska-wide.png           ← D01
  alaska-detail.png         ← D02
  iraq-wide.png             ← D03
  iraq-detail.png           ← D04
  nazca-spider.jpg          ← D05
  unesco-page.png           ← D06
  midjourney-page.png       ← D07
  aaro-assessment.png       ← D08
  distance-ambiguity.svg    ← G01, đã có
  evidence-checklist.svg    ← G02, đã có
audio/documentary/jellyfish-ufo/
  v01.wav … v18.wav
  bed.wav                   ← tùy chọn
source/documentary/jellyfish-ufo/
  source-log.md             ← bạn/agent ghi URL gốc, timestamp, credit và cách lấy
  originals/                ← giữ bản video/ảnh gốc nếu có
```

Tên file trên là giao ước để giảm trao đổi lại. Ảnh AI ưu tiên PNG 2560×1440 trở lên, tỷ lệ 16:9. Tư liệu thật giữ tỷ lệ/độ phân giải gốc: **không kéo giãn tư liệu để đạt 16:9**. Agent có thể đổi shot `still` thành `document` để giữ toàn khung nếu ảnh hẹp.

## 7. Agent dựng cần làm gì

Đọc skill `make-documentary-video`, brief này và `episode.json`; chỉ mở prompt/nguồn dài khi có điểm cần đối chiếu. Không thay engine hoặc tạo skill mới cho tập này.

1. Đối chiếu file, cập nhật asset/voice sang `ready` khi có thật; kiểm crop tư liệu và credit ở `source-pack.md`/source log. Tư liệu chưa khớp thì báo đúng D-ID/cue bị ảnh hưởng, không tự bổ sung chi tiết vào lời dẫn.
2. Chạy `check`, `compile`; thời gian cuối theo VO thật. Hiệu chỉnh `range`, `region`, focal point theo file nhận được. `sourceIds` cấp nguồn cho nội dung; `showCredit` cấp credit ảnh, hai thứ không thay nhau.
3. Snap những cảnh đại diện: Alaska, Nazca, A06, D07, G01, G02; kiểm nhãn, chữ, crop và nguồn. Nghe mix khi có VO. Preview ngắn khi được yêu cầu; đầy đủ chỉ khi người dùng yêu cầu render.
4. Profile đang dùng là **`documentary-channel/starter-v1`, mặc định trung tính, chưa phải nhận diện kênh đã duyệt**. Dùng nó cho demo; không sửa profile chung tại chỗ. Nếu người dùng muốn chốt bộ nhận diện sau demo, tạo styleVersion mới để tái sử dụng.

Lệnh kiểm/compile từ gốc repo:

```powershell
node documentary/tools/doc.mjs check scripts/documentary/jellyfish-ufo/episode.json
node documentary/tools/doc.mjs compile scripts/documentary/jellyfish-ufo/episode.json
# Sau khi đủ file, cập nhật ready và nguồn:
node documentary/tools/doc.mjs check scripts/documentary/jellyfish-ufo/episode.json --final
node documentary/tools/doc.mjs compile scripts/documentary/jellyfish-ufo/episode.json --final
```

Compile in ra lệnh snap/audio/preview/render đúng với bản dữ liệu. Không sửa tay JS sinh trong `out/`.

**Kiểm tra khi tạo brief:** `check` và `compile` ở chế độ preview không có lỗi cấu trúc; các cảnh báo hiện tại phản ánh 16 ảnh và 18 VO chưa có. Đã chụp và kiểm hai sơ đồ trong player, chữ và phụ đề không đè nhau ở các khung kiểm. Đây chưa phải kiểm hình/giọng thật hay duyệt toàn bộ 79 cảnh. Chưa xuất MP4; thời lượng khoảng 14 phút 24 giây hiện là ước tính ở 135 từ/phút.

**Lời nhắn có thể copy cho agent:**

> Dùng skill make-documentary-video để dựng demo từ scripts/documentary/jellyfish-ufo/episode.json. Đọc README cùng thư mục. Đối chiếu tài nguyên, giữ lời dẫn và nhãn AI; dùng preset hiện có, không tạo ảnh/TTS mới. Đo VO rồi chỉnh range cho sát câu, báo thiếu file bằng asset ID. Khi đủ file, check/compile, kiểm ảnh chụp và nghe mix; gửi preview ngắn theo yêu cầu. Chưa render đầy đủ. Profile starter-v1 chỉ là mặc định thử nghiệm, chưa phải nhận diện kênh đã duyệt.
