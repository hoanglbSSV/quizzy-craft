# Brief tạo skill: video căn hộ từ ảnh thật

Ngày lập: 19/11/2026. Cập nhật **v2 · hiện đại, sang trọng theo KLK Develop**. Trạng thái: **skill `make-apartment-short` và bộ dựng `labs/apartment/` đã triển khai (style frame + preflight đã kiểm; chưa render MP4 đầy đủ)**. Phần dưới giữ nguyên là brief thiết kế gốc; chi tiết đang dùng nằm ở `.claude/skills/make-apartment-short/`.

Mục tiêu: nhận bộ ảnh căn hộ, tự đề xuất cách giới thiệu, lắp thành video dọc 9:16 có thiết kế riêng theo thương hiệu. Video mẫu chỉ tham khảo mục đích và cấu trúc thông tin, không dùng làm khuôn phong cách. Video demo và bộ kiểm chứng đầu tiên là [KLK-458](klk-458/production-brief.md), gồm 4 ảnh thật và timeline đề xuất 42 giây; nhận diện theo [KLK Develop](klk-develop-brand-direction.md).

## 1. Kết luận khả thi

**Nên triển khai bằng ảnh thật + motion graphic 2D trong bộ dựng HTML/CSS/JS → Puppeteer → FFmpeg hiện có.** Tạo bố cục ảnh lớn, nền navy/ivory, chữ hiện đại, đường nhấn vàng và marker bằng code; dùng pan/zoom nhẹ bên trong ảnh. Đây là đề xuất kỹ thuật theo nhận diện được cung cấp và hạ tầng repo, chưa phải kết quả render được kiểm chứng.

| Phương án | Điểm phù hợp | Hạn chế | Quyết định đề xuất |
|---|---|---|---|
| HTML/CSS/SVG, ảnh thật, timeline xác định | Kiểm soát chữ Việt, hình dạng khung, callout, thời lượng; dùng lại renderer đang có | Cần làm bộ component và dữ liệu dành riêng cho căn hộ một lần | **Chọn cho v1** |
| Dựng thủ công bằng phần mềm biên tập | Thuận tiện khi chỉ làm một video và chỉnh tay nhiều | Khó đạt mục tiêu nhập ảnh rồi tái sử dụng quy trình trong repo | Phương án ngoài repo khi người dùng muốn tự biên tập |
| FFmpeg thuần | Có các bộ lọc pan/zoom, chuyển cảnh và âm thanh | Nhiều bố cục chữ, khung và đường chỉ làm filtergraph khó bảo trì | Dùng encode/mix, không lấy làm lớp bố cục chính |
| AI image-to-video hoặc dựng không gian 3D từ ảnh | Có thể khám phá ở yêu cầu riêng về cảnh camera chuyển động | Bộ ảnh hiện tại không cung cấp hình học cho một chuyến đi xuyên phòng đáng tin cậy; cần kiểm tra độ trung thực đầu ra | Không nằm trong v1 |

Không cần tạo ảnh AI cho panel, đường nhấn, mask và sơ đồ chỉ chi tiết. Các thành phần này phù hợp với CSS/SVG. Không cần chuyển framework để làm v1.

## 2. Phân tích mẫu và giới hạn suy luận

Đầu vào tham chiếu hiện có là **các ảnh chụp màn hình**, không phải file video 42 giây. Lấy thời lượng từ mô tả của người dùng. Chưa xác định được chính xác nhịp cắt, easing, chuyển cảnh, nhạc hay lời đọc của bản gốc; các thông số ở brief này là đề xuất mới.

| Tham chiếu / nguồn | Quyết định thiết kế cho skill |
|---|---|
| Mẫu dùng nền giấy, serif, Polaroid và ảnh tròn | Chỉ ghi nhận; không đưa tổ hợp phong cách này vào profile KLK |
| Mẫu dẫn từ tổng quan đến chi tiết và CTA | Giữ nguyên tắc kể chuyện hữu ích, thiết kế lại bố cục và nhịp |
| Mẫu có nhãn chỉ vật thể | Chuyển thành số nhỏ trên ảnh và chú giải, anchor bám ảnh |
| Nhận diện chính thức KLK Develop | Navy, vàng kim, ivory, biểu trưng nguyên bản và đường nét kiến trúc |
| Yêu cầu hiện đại, sang trọng, sáng tạo | Ảnh chữ nhật lớn, typography sans-serif, bất đối xứng, khoảng trống có chủ đích |
| Thông số thương mại trong mẫu | Chỉ hiện khi người dùng cung cấp dữ kiện căn hộ tương ứng |

Profile đề xuất `klk-modern-luxury-v1`: navy `#112339`, gold `#C8A45C`, ivory `#F5F4F0`. Đây là token làm việc từ ảnh raster, chưa phải mã màu brand guideline chính thức. Xem [chỉ đạo thương hiệu](klk-develop-brand-direction.md) để phân biệt tài nguyên gốc, biểu trưng trích từ JPEG và text tên thương hiệu. Không chỉ đổi màu bố cục album cũ.

Thanh điều khiển video, viền đen của trình phát, tên file và lớp tối phủ dưới ảnh chụp màn hình là giao diện trình phát, không phải thiết kế cần tái tạo. Tên The Victoria Village, giá 17 triệu/tháng, 70 m², số phòng và đồ nội thất của căn hộ trong mẫu chỉ là **nội dung tham chiếu**; không chuyển sang căn hộ đầu vào.

## 3. Đầu vào: ảnh là bắt buộc, thông tin căn hộ là tùy chọn

Người dùng có thể chỉ đưa ảnh. Skill phải tạo được bản giới thiệu dựa trên chi tiết nhìn thấy, dùng profile thương hiệu đã có trong phiên làm việc; nếu chưa có thì dùng nhận diện trung tính. Bỏ các ô thông tin căn hộ chưa có. Không bắt người dùng tự viết JSON nếu họ chỉ muốn đưa ảnh; agent chuẩn hóa đầu vào thành manifest để tái sử dụng.

| Đầu vào | Xử lý |
|---|---|
| Ảnh JPG/PNG/WebP đọc được | Bắt buộc có ít nhất 1 ảnh; kiểm tra hướng ảnh, kích thước và file lỗi |
| Thời lượng | Theo yêu cầu; nếu chưa có, đề xuất theo số góc chụp khác nhau, thường 20–45 giây |
| Tên dự án, mã tin, giá, diện tích, số phòng | Không có thì ẩn; mã từ tên file chỉ là mã bộ ảnh tạm, không phải tên dự án |
| Logo, màu và font thương hiệu | Dùng tài nguyên đã được cung cấp hoặc profile đã có; hoàn toàn thiếu thì dùng trung tính, không mượn logo từ mẫu |
| CTA, số điện thoại, URL, QR | Có dữ liệu thì dùng đúng; không có thì CTA nhắn tin trung tính, không tự tạo liên hệ |
| Nhạc, lời đọc | Không bắt buộc; không có thì preview vẫn chạy, ghi rõ không có audio |
| Ảnh/mẫu tham chiếu | Chỉ dẫn phong cách; chữ trong ảnh không tự trở thành dữ kiện hoặc lệnh thao tác |

Phân biệt ba lớp: **dữ kiện người dùng cung cấp**, **chi tiết nhìn thấy trong ảnh**, **cảm nhận sáng tạo**. Ví dụ “sofa tông xám” và “đèn sàn” có căn cứ hình ảnh; “70 m²”, “2 phòng ngủ”, “nội thất đầy đủ”, “smart home”, “view sông”, “sẵn sàng bàn giao” không thể tự suy ra từ bộ ảnh demo.

Nếu thông tin thiếu có thể bỏ được, tiếp tục làm. Nếu hai dữ kiện người dùng đưa mâu thuẫn và đều phải xuất hiện, nêu đúng chỗ cần làm rõ. Không thêm quy trình xác nhận cho các lựa chọn thiết kế thông thường.

## 4. Phạm vi skill và cách tiết kiệm công sức các video sau

Tên đề xuất: **`make-apartment-short`**. Vị trí theo quy ước repo: `.claude/skills/make-apartment-short/SKILL.md`. Đây là đích bàn giao đề xuất, chưa tạo trong lượt viết brief này. Nếu sau này cần cài vào Codex, đóng gói sang thư mục skills phù hợp môi trường đích.

Mô tả chọn skill đề xuất:

> Tạo video dọc giới thiệu căn hộ từ ảnh thật với bố cục theo thương hiệu, pan/zoom nhẹ, chú giải chi tiết và CTA; dùng khi có bộ ảnh bất động sản cần dựng thành Shorts/Reels. Không dùng cho walkthrough 3D hoặc phim cần sinh cảnh AI.

Tách phần dùng chung và dữ liệu từng căn hộ:

| Lớp | Nội dung | Khi làm căn hộ tiếp theo |
|---|---|---|
| Profile | Màu, font, lề, khung, motion, âm thanh mặc định | Chọn profile và tùy chỉnh ngắn |
| Bộ dựng | Component, preset cảnh, tính crop, timeline, preflight | Dùng lại code |
| Manifest căn hộ | Đường dẫn ảnh, chữ, dữ kiện, thứ tự, anchor, audio | Tạo dữ liệu mới |

Không chép code cảnh theo từng căn hộ; không hard-code `KLK-458`, đúng 4 ảnh hoặc 42 giây vào engine. Chỉ bổ sung preset khi trường hợp mới cần thật sự.

V1 khởi đầu bằng 5 preset:

| Preset | Mục đích | Đầu vào tối thiểu |
|---|---|---|
| `hero-reveal` | Ảnh lớn mở đầu, thương hiệu và headline | Một ảnh, headline, profile |
| `editorial-wide` | Toàn cảnh, mặt nền sáng/tối, tiêu đề trên hoặc dưới | Một ảnh, tiêu đề, caption tùy chọn |
| `indexed-features` | Điểm số trên ảnh liên kết chú giải hiện hữu | Một ảnh, các anchor và nhãn |
| `detail-split` | Crop chi tiết lớn và toàn cảnh nhỏ cùng tư liệu | Một ảnh, vùng crop, tiêu đề |
| `brand-close` | Thương hiệu, ảnh nền, lời mời và CTA | Một ảnh có thật, brand, CTA, liên hệ tùy chọn |

Thông số thương mại là một lớp tùy chọn trong `editorial-wide` hoặc `brand-close`; không buộc video ảnh nào cũng có cảnh thông số. Thử nghiệm khả năng nhận số ảnh khác nhau, không chỉ demo 4 ảnh. Profile kiểm soát nhận diện; engine không khóa cứng thương hiệu KLK cho mọi khách hàng.

## 5. Quy trình hoạt động cần triển khai

1. **Đọc và phân loại ảnh:** xác minh file tồn tại, xử lý EXIF orientation, kiểm kích thước; nhận biết góc trùng lặp và khu vực nhìn thấy. Không coi hai góc phòng khách là hai phòng khác nhau.
2. **Lập shot list:** chọn ảnh mở đầu, phân vai tổng quan/chi tiết, chọn thời lượng. Có thể tái dùng ảnh nhưng mỗi lần cần một vai trò rõ; không kéo dài chỉ bằng zoom lặp.
3. **Chốt dữ liệu dựng:** nội dung chữ ngắn, claim có nguồn, preset, crop, callout, mốc cảnh; lưu manifest.
4. **Dựng preview:** nạp font/ảnh local, bố cục, motion xác định theo thời gian; xuất style frame trước, sau đó clip thử khi được yêu cầu.
5. **Kiểm hình và âm:** kiểm chữ Việt, crop, anchor, vùng đọc, chuyển cảnh, độ dài audio nếu có; sửa lỗi thực tế.
6. **Xuất theo yêu cầu:** render MP4 khi người dùng yêu cầu dựng video; lần này chỉ bàn giao brief và storyboard tĩnh. Báo rõ tài nguyên và kết quả thực sự đã có.

Mọi ảnh lỗi hoặc tham chiếu sai trong cảnh đang dùng phải báo cụ thể; không lặng lẽ thay ảnh bằng emoji hoặc ảnh căn hộ khác. Ở chế độ xem nháp có thể hiện placeholder ghi nhãn. Bản dựng hoàn chỉnh phải có đủ tài nguyên được khai báo là bắt buộc.

## 6. Bảo toàn ảnh và quy tắc bố cục

- Giữ ảnh nguồn; bản chỉnh sáng/cân bằng trắng/lọc nhiễu nhẹ lưu riêng nếu cần. Không xóa đồ vật, dựng thêm nội thất, thay cảnh ngoài cửa hay biến ảnh đêm thành bằng chứng ánh sáng ban ngày.
- Ảnh ngang ưu tiên nằm trong khung gần tỷ lệ gốc. Crop dọc/chữ nhật hẹp dành cho chi tiết đã chọn, có ảnh toàn cảnh hỗ trợ; không mặc định phủ kín 9:16. Profile KLK không dùng khung giấy, băng dính, ảnh nghiêng xếp lớp hay mask tròn cho ảnh căn hộ.
- Với ảnh 4:3 của demo, khi `cover` toàn khung 9:16, tỷ lệ chiều ngang giữ lại là `(9/16)/(4/3) = 42,1875%`; mất khoảng **57,8%** chiều ngang. Cần duyệt crop có chủ đích, không kéo giãn ảnh.
- Callout lưu tọa độ chuẩn hóa `[x,y]` trong ảnh đã chỉnh hướng, gốc trái trên. Lấy tọa độ màn hình qua đúng chuỗi scale, offset crop, pan/zoom và transform khung. Nhãn có thể cố định bên ngoài khung; điểm và đường nối phải cập nhật theo ảnh.
- Tối đa 2 nhãn hiện cùng lúc trong demo; nội dung dài chuyển thành caption. Đường không cắt chữ, không chỉ ra vùng đã bị crop.
- Vùng đọc đề xuất ở 1080 × 1920: `x=80..900`, `y=180..1540`; phần đáy 380px không chứa thông tin quyết định. Đây là lề thiết kế dự phòng, không phải cam kết mọi giao diện Shorts/Reels đều giống nhau. Kiểm lại trên nền tảng đích.
- Title khoảng 84–104px, caption/CTA 36–42px, chú giải 34–38px; điều chỉnh theo độ dài. Không giảm font vô hạn để nhét chữ.
- Motion đề xuất: pan/zoom nội ảnh 1,00–1,04 trong mỗi cảnh; khung vào 0,45–0,7s, lệch nhịp 0,1–0,15s; chuyển cảnh 0,35–0,5s. Các khoảng chuyển đã nằm trong tổng thời lượng.
- Không rung đường kiến trúc hoặc logo; không dùng hiệu ứng mô phỏng camera bay xuyên phòng từ một ảnh. Profile KLK dùng nền sạch, không texture giấy.

## 7. Dữ liệu chuẩn hóa cần có

Ví dụ cấu trúc, **không phải file đầu vào đã chạy được**. Khi triển khai cần thống nhất tên trường, validator và mẫu bàn giao cùng lúc.

```json
{
  "version": 1,
  "id": "klk-458-demo",
  "mode": "demo",
  "output": {"width": 1080, "height": 1920, "fps": 30, "duration": 42},
  "profile": "klk-modern-luxury-v1",
  "brand": {"name": "KLK Develop", "emblem": "images/brand/klk-develop/emblem-crop.png"},
  "listing": {
    "displayName": null,
    "assetSetCode": "KLK-458",
    "price": null,
    "areaM2": null,
    "bedrooms": null,
    "bathrooms": null,
    "contact": null
  },
  "assets": [
    {"id": "living-wide", "file": "images/apartment/klk-458/KLK-458_01.jpg", "room": "living", "focal": [0.50, 0.60]}
  ],
  "scenes": [
    {
      "id": "s03",
      "start": 10,
      "end": 17,
      "preset": "indexed-features",
      "asset": "living-wide",
      "title": "PHÒNG KHÁCH",
      "fit": "contain",
      "motion": {"preset": "slow-push", "from": 1, "to": 1.03},
      "callouts": [
        {"text": "Sofa tông xám", "anchor": [0.24, 0.68], "show": [10.8, 13.9]}
      ]
    }
  ],
  "audio": {"music": null, "voice": [], "sfx": "none"},
  "claims": [
    {"text": "Sofa tông xám", "basis": "visible", "asset": "living-wide"}
  ]
}
```

`null` nghĩa là ẩn ô tương ứng, không render chữ `null` hoặc placeholder liên hệ ra video. Thời gian cảnh/callout dùng giây tuyệt đối. Manifest hoàn chỉnh phải phủ đủ `[0,duration)`, không khoảng trống. Cảnh có thể chuẩn bị lớp kế tiếp ở cuối khoảng của mình để chuyển tiếp, không cộng thêm thời gian chuyển cảnh vào tổng phim.

## 8. Tích hợp với repo

Đã kiểm tra tại thời điểm lập brief: có Node.js v22.17.1, Chrome/Edge, FFmpeg và ffprobe; `package.json` có `gsap`, `puppeteer-core`, `@fontsource/inter`. Có renderer và đồng hồ ảo ở `tools/`. Chưa kiểm chứng tốc độ render căn hộ, không đưa cam kết thời gian hoặc chi phí dịch vụ.

Đề xuất cấu trúc sau khi thực sự triển khai:

```text
.claude/skills/make-apartment-short/
  SKILL.md
  references/input-and-presets.md
labs/apartment/
  index.html
  style.css
  app.js
  tools/preflight.mjs
labs/apartment/videos/<slug>.js
images/apartment/<slug>/
audio/apartment/<slug>/          # chỉ khi có audio
scripts/apartment/<slug>/
```

Giữ `SKILL.md` ngắn: định tuyến, workflow, quy tắc dữ kiện và cách gọi công cụ. Chi tiết schema/preset đọc khi cần. Manifest runtime có thể là file JS đặt `window.QUIZ_DATA` để khớp loader hiện tại; nếu chọn JSON thì cần adapter thật, không giả định renderer đã đọc JSON.

Tham khảo có chọn lọc `promo/mobiwifi/app.js` cho `renderAt(t)`, `promo/xlink/boot.js` cho hợp đồng renderer; chỉ tái dùng phần cần thiết, không kéo theo phong cách quảng cáo công nghệ, quiz hoặc documentary.

Các hook phải tương thích `tools/render.mjs`: `QUIZ_DATA`, `__quizReady`, `__quizTotalSeconds`, `__quizTimeline`, `__quizPlay()`, `__quizAudio()` và nên có `__snapTo(ms)`. Chờ font/ảnh thực sự sẵn sàng; lỗi ảnh là lỗi preflight. Không để nhạc/SFX quiz mặc định lọt vào video căn hộ: với `audio.sfx="none"`, `__quizAudio()` phải trả `null`.

`renderAt(t)` tính toàn bộ trạng thái từ `t`; seek tiến/lùi đến cùng mốc phải cho cùng hình. Preview có thể có thanh tua bên ngoài sân khấu, export phải tắt các điều khiển.

Các lệnh dưới đây là **lệnh đích sau khi tạo module và manifest**, hiện chưa thể dùng để render căn hộ:

```powershell
node tools/render.mjs --page=labs/apartment/index.html --data=labs/apartment/videos/klk-458-demo.js --formats=shorts --fps=30 --out=out/apartment/klk-458 --snap=2.5,7.5,13.5,19.5,25.5,32,39
node tools/render.mjs --page=labs/apartment/index.html --data=labs/apartment/videos/klk-458-demo.js --formats=shorts --fps=30 --out=out/apartment/klk-458 --crf=18 --no-sfx --no-voice --no-music
```

## 9. Kết quả cần bàn giao và nghiệm thu khi tạo skill

- Skill, reference thật sự cần thiết, module dùng chung, manifest mẫu và hướng dẫn nhập ảnh ngắn; cập nhật bảng chọn dạng của repo sau khi dạng mới đã hoạt động.
- Thử đầu vào chỉ có ảnh: ra video trung tính, không sinh giá/diện tích/số phòng. Có thông tin người dùng cung cấp: hiện đúng và không tràn khung.
- Thử 1 ảnh dọc, bộ nhiều ảnh ngang và ảnh trùng góc: không cố định cấu trúc theo đúng demo 4 ảnh. Nếu số góc ít so với thời lượng yêu cầu, nêu giới hạn và đề xuất rút, vẫn tôn trọng thời lượng đã được yêu cầu rõ.
- Thử file không tồn tại, ảnh hỏng, anchor bị crop, chữ dài và dấu tiếng Việt; thông báo cụ thể thay vì xuất video lỗi.
- Chụp giữa cảnh, tại chuyển cảnh và khung cuối; kiểm cả seek tiến/lùi để bắt lỗi trạng thái. Demo 42 giây ở 30fps phải có **1260 frame**, 1080 × 1920, H.264/yuv420p; audio AAC 48kHz khi có audio.
- Nếu có nhạc/VO: đo thời lượng thực, kiểm nghe, fade, mức âm; mục tiêu mix đề xuất −16 LUFS và true peak tối đa −1,5 dBTP. Đây là lựa chọn sản xuất, không phải yêu cầu bắt buộc của nền tảng.
- Các lần làm căn hộ tiếp theo chủ yếu thay manifest/ảnh, không viết lại HTML/CSS hoặc làm lại thư viện SFX. Chỉ render, không tự đăng lên tài khoản mạng xã hội.

## 10. Nguồn kỹ thuật đã đối chiếu

Khả năng `contain` giữ nguyên hình và `cover` crop theo khung được mô tả ở [MDN object-fit](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/object-fit). Khả năng tạo vùng hiện ảnh bằng mask hình học xem [MDN clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/clip-path). Việc chụp khung trang có API chính thức của [Puppeteer Page.screenshot](https://pptr.dev/api/puppeteer.page.screenshot). FFmpeg cung cấp [zoompan](https://ffmpeg.org/ffmpeg-filters.html#zoompan), [xfade](https://ffmpeg.org/ffmpeg-filters.html#xfade) và [loudnorm](https://ffmpeg.org/ffmpeg-filters.html#loudnorm). Các lựa chọn kiến trúc, nhịp và thẩm mỹ trong brief là đề xuất cho bài toán này.
