# Hướng dẫn giọng đọc, nhạc nền và hiệu ứng — Roswell / Airl, phần 1/3

Video dùng **tiếng Anh Mỹ**, giọng **nam trầm, ấm, bình tĩnh, nhịp chậm vừa**, dài 11–13 phút. Hướng dẫn sản xuất dùng tiếng Việt; chỉ lời đọc, kịch bản, nội dung đăng YouTube và chữ lên video dùng tiếng Anh. Từ khóa tìm kiếm và tên nút bên dưới giữ nguyên để bạn thao tác.

**Cập nhật:** đã nhận đủ 80 file VO cùng nhạc/SFX và đã phối cho bản dựng 11:14. Tên file thực dùng xem [media-credits.md](media-credits.md); chi tiết bản phối xem [assembly-report.md](assembly-report.md). Các bộ lọc và lựa chọn bên dưới được giữ để tham khảo cho tập sau; không cần tạo lại VO.

<a id="chon-giong-elevenlabs"></a>

## Chọn giọng ElevenLabs

Mở **Voices → Explore**, vào phần bộ lọc và chọn theo bảng. Chọn **Language** trước thì mới lọc được **Accent**. Tên nhóm đang được tài liệu chính thức ghi là **Narration**. [Nguồn: ElevenLabs Voice Library](https://elevenlabs.io/docs/eleven-creative/voices/voice-library/).

| Bộ lọc / lựa chọn | Gợi ý cho tập này |
|---|---|
| Language | **English** |
| Accent | **American**; ưu tiên giọng Mỹ phổ thông, dễ nghe |
| Gender | **Male** |
| Age | **Middle Aged**; có thể thử **Old** nếu muốn già dặn hơn |
| Category | **Narration** |
| Quality | Ưu tiên **Studio Quality** nếu có đủ lựa chọn |
| Sort | Thử **Most users**, sau đó quyết định bằng đoạn đọc thử |

Gõ lần lượt các từ khóa sau trong ô tìm kiếm; nếu một cụm cho ít kết quả, rút còn một từ:

| Mức ưu tiên | Từ khóa để sao chép | Chất giọng cần nghe thấy |
|---|---|---|
| 1 | `deep`, `warm`, `calm` | Trầm ấm, gần gũi, nói rõ từng ý; phù hợp nhất với tập này |
| 2 | `documentary`, `narrator`, `measured` | Giọng kể điều tra, nhịp đều, có khoảng nghỉ tự nhiên |
| 3 | `baritone`, `mature`, `resonant` | Có độ dày và sức nặng, vẫn nghe rõ trên loa điện thoại |

Chọn ba giọng để so sánh bằng **cùng một đoạn**, cùng mức âm lượng. Ưu tiên giọng giữ sự tò mò mà vẫn bình tĩnh, phát âm phụ âm rõ, không cần cố hạ tông. Giọng quá thều thào, khàn nặng, đọc như trailer hoặc kéo dài cuối mọi câu sẽ khó nghe liên tục 12 phút. Chốt một giọng dùng xuyên suốt cả ba phần; ghi **Voice ID** và thiết lập vào [media-credits.md](media-credits.md).

### Thiết lập đọc thử

Có thể bắt đầu với **Eleven Multilingual v2** nếu tài khoản còn cung cấp và giọng đã chọn dùng tốt với model này. Đây là lựa chọn để thử độ đều giữa 80 đoạn, không phải yêu cầu bắt buộc. Tài liệu ElevenLabs mô tả model này phù hợp nội dung dài; các thanh chỉnh phụ thuộc model. [Nguồn: hướng dẫn Text to Speech](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech).

**Thiết lập khởi điểm do mình đề xuất cho Multilingual v2:**

| Thông số | Bắt đầu ở | Cách chỉnh sau khi nghe |
|---|---|---|
| Stability | **65%** | Nếu đều quá, hạ dần về 55%; nếu lên xuống thất thường, thử 70% |
| Similarity | **75%** | Giữ trước, chỉ chỉnh khi giọng bị lệch hoặc xuất hiện tiếng lạ |
| Style Exaggeration | **0%** | Giữ cách kể tiết chế |
| Speed | **0.95** | Đo nhịp thực tế; có thể trở về 1.0 nếu giọng vốn đã chậm |
| Speaker Boost | Bật để nghe thử, nếu model có | So sánh bật/tắt, chọn bản rõ và tự nhiên hơn |
| Audio Effects | Tắt | Xuất giọng sạch để ghép âm thanh ở bước dựng |

Không áp các con số này máy móc cho v3/v4: giao diện và thanh chỉnh có thể khác hoặc không có Speed. Với model khác, giữ mục tiêu cách đọc rồi nghe thử. Các con số trên không bảo đảm mọi giọng sẽ cho cùng nhịp hoặc cùng sắc thái. [Nguồn về các thanh chỉnh theo model](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech#voice-settings).

### Đoạn thử giọng

Đọc thử nguyên văn **v01–v03**, tổng 59 từ. Ở 130–140 từ/phút, phần lời khoảng **25–27 giây**, chưa kể khoảng nghỉ dài. Không cần tải 80 đoạn trước khi chọn xong giọng:

```text
Imagine sitting opposite a being with no mouth. The room is silent, yet you believe it is answering you.

No spoken language. No gestures explaining its thoughts. Only ideas that a nurse claimed were appearing directly inside her mind.

The account places that encounter in Roswell, in nineteen forty-seven. Sixty years later, the story would resurface inside a parcel.
```

Sau đó thử **v15** để nghe “Spencer / MacElroy” và **v59** để nghe “Airl” trong [voice-list.md](voice-list.md). Quy ước đang dùng: Roswell = ROZ-well; Spencer = SPEN-ser; MacElroy = mak-EL-roy; Airl = AIR-ul. Cách đọc Airl là quy ước sản xuất tạm thời, chưa xác thực.

### Xuất giọng và đặt tên

Mỗi cue xuất một MP3: **v01.mp3 … v80.mp3**. Chỉ lấy nội dung ở cột “Lời thoại tiếng Anh” trong [voice-list.md](voice-list.md). Không đọc mã đoạn, tiêu đề, chỉ dẫn hoặc tên file. Xuất giọng sạch, không nhạc, không tiếng phòng/radio; bỏ khoảng lặng thừa đầu/cuối nhưng giữ hơi và nhịp câu tự nhiên. Giữ nguyên Voice ID, model và thiết lập cho cả tập.

Đặt trực tiếp vào:

```text
D:\OutSoure\youtube\audio\documentary\roswell-airl-part-1\v01.mp3
D:\OutSoure\youtube\audio\documentary\roswell-airl-part-1\v02.mp3
...
D:\OutSoure\youtube\audio\documentary\roswell-airl-part-1\v80.mp3
```

Bản lời sạch để nhập TTS: [narration-en.txt](narration-en.txt). File đó không chia sẵn thành 80 file âm thanh; lấy ranh giới từng đoạn theo bảng voice-list. Nếu muốn dùng WAV, cần sửa đường dẫn trong manifest theo file thực tế, không đổi đuôi giả thành MP3.

## Tìm nhạc nền trên Pixabay

Vào mục **Music**. Đề xuất chuẩn bị **hai bản chính**, thêm một bản không gian nếu muốn đổi màu phần nói về Airl. Chọn nhạc không lời, lớp âm kéo dài nhẹ, ít giai điệu nổi, ít hoặc không trống, không có cú tăng âm lượng đột ngột. Các từ khóa dưới đây là gợi ý tìm, không phải tên bắt buộc của bộ lọc.

| Mục đích | Từ khóa tìm kiếm | Tên file đề nghị |
|---|---|---|
| Nền kể chuyện chính, phòng im lặng, bưu kiện | `dark ambient documentary`, `mystery ambient`, `minimal investigative underscore` | `m01-main-ambient.mp3` |
| Tăng căng nhẹ ở bức thư và câu hỏi cuối chương | `minimal suspense`, `investigation tension`, `subtle suspense drone` | `m02-subtle-tension.mp3` |
| Màu không gian ở đoạn Airl / Trái Đất; tùy chọn | `space ambient`, `cosmic drone`, `deep space atmosphere` | `m03-space-ambient.mp3` |

Mở nhanh: [nhạc nền điều tra tối giản](https://pixabay.com/music/search/dark%20ambient%20documentary/), [căng thẳng nhẹ](https://pixabay.com/music/search/minimal%20suspense/), [không gian](https://pixabay.com/music/search/space%20ambient/).

Nếu có bộ lọc **Genre / Mood / Movement**, thử nhóm Ambient, Mysterious/Dark/Suspense, Slow; không cần ép đủ cả ba nếu kết quả quá ít. Kiểu nền tối giản dễ kể chuyện hơn nhạc trailer có trống dồn, dàn dây lớn hoặc hợp xướng. Độ dài khoảng 2–5 phút/bản là thuận tiện để chọn đoạn và nối mềm, không cần tìm đúng một bài dài 12 phút.

Hai ứng viên để bạn **nghe thử**:

- [Dark Ambient Cinematic Drone Investigative Pulse Minimalist Tension — Ovrsoull](https://pixabay.com/music/ambient-dark-ambient-cinematic-drone-investigative-pulse-minimalist-tension-454723/), 3:06. Trang mô tả có lớp âm trầm và nhịp điều tra tối giản, gắn nhãn không trống; có nhãn AI-generated. Có thể thử cho `m01`.
- [Dark Suspense Documentary — ArctSound](https://pixabay.com/music/suspense-dark-suspense-documentary-205465/), 1:35. Trang mô tả hướng bí ẩn/điều tra; có nhãn **Content ID Registered**. Có thể thử một đoạn nhẹ cho `m02`, đồng thời lưu chứng từ tải/giấy phép được trang cung cấp.

Đây mới là sàng lọc theo mô tả, chưa phải xác nhận bản nào nghe hợp giọng đã chọn. Khi nghe thử, bật nhạc nhỏ dưới đoạn VO mẫu; nhạc phải nhường rõ từng từ, kể cả trên loa điện thoại. Giữ file nhạc nguyên riêng, chưa ghép vào VO.

Đặt các bản tải về trong:

```text
D:\OutSoure\youtube\audio\documentary\roswell-airl-part-1\music\
  m01-main-ambient.mp3
  m02-subtle-tension.mp3
  m03-space-ambient.mp3       (tùy chọn)
```

Gợi ý bố trí khi dựng: v01–v24 dùng nền chính rất nhẹ; v25–v33 tăng căng ở bưu kiện/thư; v34–v60 trở lại không khí tĩnh của cuộc gặp; v61–v73 có thể chuyển sang nền không gian; v74–v80 hạ dần, để khoảng nghỉ cho câu kết. Đây là bố trí theo nội dung, mốc giây sẽ bám VO thực tế.

## Tìm hiệu ứng âm thanh trên Pixabay

Vào mục **Sound Effects**. Chuẩn bị trước bốn loại ưu tiên đầu tiên; các loại còn lại tùy chọn. Một hiệu ứng có thể tái sử dụng, chỉ cần khoảng 8–12 điểm nhấn cho cả tập. Không cần đặt hiệu ứng ở mọi lần chuyển cảnh.

| Ưu tiên | Âm cần tìm | Từ khóa để sao chép | Tên file đề nghị | Chỗ có thể dùng |
|---|---|---|---|---|
| 1 | Giấy/lá thư sột soạt nhẹ | `paper rustle`, `paper handling`, `envelope open` | `s01-paper-rustle.mp3` | v25–v28, hình bưu kiện và thư |
| 2 | Nhấc/đặt ống nghe điện thoại | `telephone receiver pickup`, `phone hang up`, `rotary phone receiver` | `s02-phone-receiver.mp3` | v21 hoặc v30, một lần ngắn |
| 3 | Tiếng lướt chuyển chương nhẹ | `whoosh soft short`, `subtle whoosh` | `s03-soft-whoosh.mp3` | Thẻ chương hoặc đổi lớp nguồn |
| 4 | Cú trầm ngắn, mềm | `impact deep muted`, `soft cinematic impact`, `sub bass hit` | `s04-muted-impact.mp3` | Một hai ý đảo chiều, không lấn lời |
| 5 | Âm phòng yên, nền mỏng | `quiet room tone`, `empty room ambience` | `s05-room-tone.mp3` | Cảnh phòng đối thoại; dùng rất nhỏ |
| 6 | Gió đêm sa mạc nhẹ | `desert wind night`, `soft wind ambience` | `s06-desert-wind.mp3` | v34, đường đêm; tránh gió rít lớn |
| 7 | Nét bút chì viết | `pencil writing paper`, `pencil scribble` | `s07-pencil-writing.mp3` | v79 nếu hình bàn tay phù hợp |
| 8 | Lớp âm tăng ngắn, nhẹ | `subtle riser`, `soft reverse swell` | `s08-soft-riser.mp3` | Trước câu gợi phần hai; tùy chọn |

Cách tìm theo “hành động + sắc thái” và chọn âm ngắn cho chuyển cảnh cũng được hướng dẫn trong [bài hướng dẫn Sound Effects của Pixabay](https://pixabay.com/blog/posts/free-and-high-quality-sound-effects-for-video-edit-453/). Ví dụ [Newspaper Foley 14 — floraphonic](https://pixabay.com/sound-effects/film-special-effects-newspaper-foley-14-196730/) là ứng viên tiếng giấy 2 giây để bạn nghe thử; chưa khẳng định là lựa chọn cuối.

Tìm nhanh: [tiếng giấy](https://pixabay.com/sound-effects/search/paper%20rustle/), [ống nghe điện thoại](https://pixabay.com/sound-effects/search/telephone%20receiver/), [tiếng lướt nhẹ](https://pixabay.com/sound-effects/search/soft%20whoosh/), [âm phòng](https://pixabay.com/sound-effects/search/room%20tone/).

Đề xuất độ dài cần dùng: giấy 1–3 giây, điện thoại dưới 2 giây, tiếng lướt 0,3–1 giây, cú trầm 1–2 giây; âm phòng/gió có thể lấy đoạn dài hơn và hạ nhỏ. Ưu tiên bản sạch, không lẫn nhạc hoặc giọng người. Không dùng tiếng la hét, còi báo động, tiếng quái vật hoặc điện đài khiến người xem tưởng đang nghe bản ghi Roswell thật.

Đặt trong:

```text
D:\OutSoure\youtube\audio\documentary\roswell-airl-part-1\sfx\
  s01-paper-rustle.mp3
  s02-phone-receiver.mp3
  s03-soft-whoosh.mp3
  s04-muted-impact.mp3
  s05-room-tone.mp3          (tùy chọn)
  s06-desert-wind.mp3        (tùy chọn)
  s07-pencil-writing.mp3    (tùy chọn)
  s08-soft-riser.mp3        (tùy chọn)
```

Nếu nguồn tải là WAV, giữ WAV và cùng tên gốc, ví dụ `s01-paper-rustle.wav`; không cần nén lại chỉ để khớp ví dụ. Đây là âm bổ sung ở bước dựng, khác với tên file VO đã được manifest trỏ sẵn.

## Sơ đồ thư mục chung

Tất cả đường dẫn dưới đây tính từ **D:\OutSoure\youtube\**. Các thư mục đích đã được tạo sẵn.

```text
images/documentary/roswell-airl-part-1/
  a01-silent-room.jpg ... a20-earth-night-concept.jpg
  c01-silent-room.mp4 ... c04-airl-close.mp4

audio/documentary/roswell-airl-part-1/
  v01.mp3 ... v80.mp3
  music/
    m01-main-ambient.mp3
    m02-subtle-tension.mp3
    m03-space-ambient.mp3
  sfx/
    s01-paper-rustle.mp3 ... s08-soft-riser.mp3

source/impossible-hour/roswell-airl-part-1/audio-credits/
  (chứng từ tải, giấy phép hoặc ảnh chụp thông tin nguồn)

scripts/impossible-hour/roswell-airl-part-1/
  assets.md                 yêu cầu ảnh/clip bằng tiếng Việt
  assets-prompts-en.md       prompt tiếng Anh để sao chép
  voice-list.md              80 đoạn tiếng Anh và tên file
  narration-en.txt           chỉ lời tiếng Anh
  audio-guide.md             hướng dẫn này
  media-credits.md           chỗ ghi nguồn và thông tin giọng
```

Ảnh/clip trong sơ đồ là cách viết gọn; danh sách chính xác đủ 24 tên ở [assets.md](assets.md). Với mỗi tài nguyên tải về, ghi link bài gốc, tên tác giả và thông tin sử dụng vào [media-credits.md](media-credits.md); lưu thêm chứng từ tải nếu trang có cung cấp. Không chỉ lưu link trang kết quả tìm kiếm.

## Tình trạng ghép âm thanh

Manifest hiện có `music.status: "none"`; các cảnh chưa gắn SFX. **Đặt nhạc/SFX vào các thư mục trên là chuẩn bị đầu vào, chưa tự động đưa chúng vào video.** Bước dựng sẽ chọn đoạn, đặt mốc, giảm nhạc khi có lời và nghe lại toàn bộ.

Engine hiện nhận một file nền nhạc cho toàn tập: có thể dùng một bài hoặc một file nền đã phối từ các bài chọn. Nếu dùng nhiều bài và hiệu ứng ngoài, cần chuẩn bị bản phối rồi nối vào cấu hình dựng; không điền đường dẫn MP3 tùy ý vào trường `shot.sfx` vốn dùng tên hiệu ứng của profile.

Profile của tập đã có các hiệu ứng tổng hợp như `paper`, `soft-whoosh`, `tick-soft`, `impact`, `riser`; nếu dùng chúng thì không cần tải thêm các hiệu ứng tương ứng. Âm điện thoại, âm phòng và gió từ Pixabay là lựa chọn bổ sung, sẽ được ghép ở bước phối âm. Chưa tạo file nhạc hoặc âm thanh thay cho những đầu vào còn thiếu.
