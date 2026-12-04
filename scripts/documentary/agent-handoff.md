# Brief bàn giao: tạo skill dựng video documentary cho một kênh YouTube

Trạng thái: **đã triển khai** (skill `.claude/skills/make-documentary-video/`, module `documentary/`, fixture `scripts/documentary/_fixture/`). Tài liệu này giữ nguyên làm brief gốc/lý do thiết kế; hành vi thực tế xem skill và `episode-brief-template.md`. Phần tên preset ở mục 5 đã chốt: `hold`, `slow-push`, `slow-pan`; chuyển cảnh `cut`, `dissolve-soft`, `dip-black`.

## 1. Nhiệm vụ và mục tiêu

Tạo skill `.claude/skills/make-documentary-video/SKILL.md` và phần dựng dùng chung tối thiểu cần thiết trong repo hiện tại. Kết quả phải phục vụ sản xuất nhiều tập cho **cùng một kênh YouTube**, với nhận diện hình ảnh, nhịp chuyển động và âm thanh có cảm giác tương đồng.

Chủ kênh trao đổi bằng tiếng Việt; nội dung kênh dự kiến tiếng Anh cho khán giả US. Người dùng cùng ChatGPT chuẩn bị nội dung bên ngoài repo. Repo nhận nội dung và tài nguyên để lắp dựng. Ưu tiên giảm token và công sức ở **những tập tiếp theo**, không xây lại video bằng code riêng ở mỗi tập.

Đọc [mẫu đầu vào từng tập](episode-brief-template.md) cùng brief này. Đây là hợp đồng bàn giao đề xuất; agent có thể điều chỉnh cách lưu dữ liệu cho phù hợp repo nhưng phải cập nhật mẫu tương ứng và giữ đầu vào đơn giản cho người dùng.

## 2. Phân chia công việc đã được người dùng chốt

| Công việc | Nơi thực hiện |
|---|---|
| Tìm câu chuyện/sự kiện đang được quan tâm, tìm tư liệu, chọn góc kể | Người dùng + ChatGPT, ngoài repo |
| Nghiên cứu, kiểm chứng, kịch bản, lời dẫn, nội dung chữ | Người dùng + ChatGPT, ngoài repo |
| Prompt tạo từng ảnh, nhân vật, bối cảnh; quy tắc nhất quán nhân vật | Người dùng + ChatGPT, ngoài repo |
| Tạo ảnh, tạo/thu giọng đọc, cung cấp nhạc và tư liệu | Người dùng cung cấp file từ công cụ họ chọn |
| Kiểm tra file, ghép cảnh, chọn preset, căn thoại/hình/nhạc, phụ đề, preview và render | Skill mới + code trong repo |
| SFX ngắn, hiệu ứng cơ bản, thành phần nhận diện kênh | Thư viện dùng chung; tạo/chuẩn hóa một lần, dùng lại |

Mặc định không gọi API/LLM để nghiên cứu, viết lại lời dẫn, tạo ảnh, tạo clip, TTS, tạo nhạc hoặc tạo SFX mới cho từng tập. Prompt ảnh là tài liệu bàn giao cho người tạo ảnh; một prompt chưa phải file ảnh. Nếu người dùng yêu cầu thêm việc tạo tài nguyên ở lượt khác, xử lý như phạm vi bổ sung rõ ràng.

Giữ nguyên lời dẫn và dữ kiện được cung cấp. Nếu chữ trên hình mâu thuẫn lời dẫn hoặc tài nguyên không khớp brief, chỉ rõ chỗ cần sửa; không tự bịa phần nối. Không tự thêm bước SEO, metadata đăng YouTube, thumbnail hoặc nghiên cứu thị trường vào mỗi lần dựng.

## 3. Những gì đọc trong repo

Đọc có chọn lọc, không nạp toàn bộ skill/code các dự án:

1. `CLAUDE.md`, hướng dẫn `AGENTS.md` nếu có và `.claude/skills/new-video-format/SKILL.md`.
2. `.claude/skills/make-promo-motion/SKILL.md`: cấu trúc nhiều cảnh, GSAP paused, timeline theo VO.
3. `.claude/skills/make-story-clip-video/SKILL.md`: bố trí ảnh/clip, seek, audio; không kế thừa bước tự viết kịch bản hoặc phong cách trẻ em.
4. `tools/render.mjs`, `tools/virtual-clock.js` và phần code cần tái sử dụng trong `promo/xlink/`, `promo/mobiwifi/`, `labs/story-clip/`.

Ưu tiên renderer và dependencies hiện có. Không mặc định cài Remotion/Givemotion/Manim hoặc thay engine. Có thể tham khảo kỹ thuật của repo ngoài khi có nhu cầu cụ thể; không nhập cả framework chỉ để lấy một chuyển cảnh.

Working tree có thể đang chứa thay đổi của người dùng/agent khác. Giữ nguyên các thay đổi đó. Tạo module riêng, không chỉnh nội dung video mẫu và không áp phong cách documentary vào dự án khác.

## 4. Tổ chức để tiết kiệm token

Tách ba lớp có nguồn dữ liệu rõ ràng:

| Lớp | Nội dung | Khi nào thay đổi |
|---|---|---|
| Hồ sơ kênh | Font, màu, bố cục, nhịp, preset, mức âm thanh, thư viện nhạc/SFX, version | Khi chỉnh nhận diện kênh |
| Bộ dựng dùng chung | Component cảnh, motion, chuyển cảnh, trộn âm/timing, kiểm tra | Khi có nhu cầu mới thực sự |
| Dữ liệu tập | VO, file, thứ tự cảnh, chữ, nhãn nguồn, lựa chọn preset | Mỗi tập |

- Tập mới chủ yếu thêm manifest/dữ liệu; không copy player, CSS, hàm SFX hoặc toàn bộ code cảnh sang từng thư mục tập.
- Có một bộ preset hữu hạn. Chọn preset bằng ID và tham số ngắn; không yêu cầu AI nghĩ lại art direction hoặc viết animation riêng cho từng ảnh.
- `SKILL.md` chỉ chứa định tuyến, đầu vào, workflow và các bất biến quan trọng. Đưa schema/cách thêm preset vào reference cần đọc khi thực sự dùng.
- Mỗi lượt dựng thường chỉ cần skill ngắn, hồ sơ kênh, manifest tập và báo cáo preflight. Chỉ mở prompt ảnh/tư liệu dài khi cần giải quyết một vấn đề cụ thể.
- Phép đo audio, kiểm đường dẫn, tính timeline, xuất danh sách lỗi và chọn mốc chụp nên dùng script xác định, thay vì để AI tính lại thủ công.
- Không xây parser Markdown tổng quát. ChatGPT có thể xuất JSON theo mẫu; agent chỉ chuẩn hóa dữ liệu một lần khi đầu vào khác mẫu.
- Chỉ mở rộng thư viện khi thành phần hiện có không đáp ứng mục đích cảnh. Thành phần mới có khả năng dùng lại phải được đưa về thư viện, không giấu trong code của một tập.

## 5. Nhận diện kênh và thư viện cảnh

Tên, logo, bảng màu cụ thể của kênh chưa được chốt. Cho phép một profile khởi đầu trung tính, ghi rõ là mặc định có thể đổi. Không coi màu MobiWifi, phong cách Minecraft hoặc tông kinh dị là nhận diện đã được duyệt.

Hồ sơ kênh cần kiểm soát:

- Font local, thang chữ, palette theo vai trò, lề an toàn, cách hiện tiêu đề chương và nhãn nguồn.
- Biên độ/tốc độ pan-zoom, easing, thời lượng chuyển cảnh; giới hạn grain/vignette nếu dùng.
- Cách thể hiện ảnh tư liệu, ảnh minh họa, tái dựng; không làm hình minh họa trông như bằng chứng thật.
- Preset nhạc/SFX, gain, fade, ducking và giới hạn mật độ SFX.
- `channelId`, `styleVersion` để tập cũ không tự đổi phong cách khi sửa profile mới.

Thư viện khởi đầu nên gọn và dùng được thật:

| Loại cảnh | Yêu cầu |
|---|---|
| `still` | Ảnh có sẵn, hold/pan/push nhẹ, focal point để không cắt nhân vật hoặc chi tiết chính |
| `document` | Hiện tài liệu có sẵn, crop/zoom/highlight vùng người dùng chỉ định; giữ nguyên nội dung |
| `timeline` | Mốc và nhãn từ dữ liệu người dùng cung cấp, reveal theo cue |
| `chapter` | Thẻ chương nhất quán; có thể không cần ở một tập |
| Bản đồ | Nhận bản đồ SVG/ảnh có sẵn; overlay marker/route đơn giản khi có dữ liệu. Có thể mở rộng từ `still`, không cần GIS engine riêng |

Không ép mỗi tập phải có đủ loại cảnh. So sánh hai khung, parallax nhiều lớp và những loại cảnh khác chỉ thêm khi brief thực tế cần. Parallax chỉ dùng khi có lớp ảnh phù hợp; không tự tạo thêm ảnh để bắt mọi cảnh đạt hiệu ứng này.

Preset gợi ý để thống nhất mẫu đầu vào: `hold`, `slow-push`, `slow-pan`; chuyển cảnh `cut`, `dissolve-soft`. Agent được đổi ID khi triển khai nhưng phải cập nhật template và catalog đồng thời.

Đồng nhất là cùng ngôn ngữ hình ảnh/âm thanh; nhịp và thứ tự cảnh vẫn phục vụ câu chuyện từng tập. Cho phép cảnh đứng yên và khoảng lặng. Không ép mọi ảnh phải chuyển động, mọi điểm cắt có whoosh, hay mọi chương có cú giật kịch tính.

## 6. Tái sử dụng hiệu ứng và âm thanh

- Các chuyển cảnh đơn giản, highlight, marker, đường vẽ, title reveal là code dùng chung.
- SFX ngắn như soft whoosh, tick, paper accent dùng một catalog nhỏ theo ID. `none` là lựa chọn bình thường và là mặc định nếu không cần âm thanh.
- Tận dụng âm thanh hiện có nếu phù hợp và có quyền dùng. Không bê âm arcade/quiz sang documentary chỉ vì đã có sẵn.
- SFX tổng hợp đơn giản có thể chuẩn hóa một lần bằng code có seed rồi lưu/cache để dùng lại. Không gọi dịch vụ tạo âm thanh và không phát triển một bộ SFX mới cho mỗi tập.
- Tái sử dụng file nguồn/preset SFX; việc lắp các cue thành track SFX riêng cho mỗi tập vẫn có thể cần thực hiện.
- Sự kiện âm thanh bám timeline ảo và cue hình/thoại; kiểm soát gain, khoảng cách giữa các accent. VO luôn rõ; nhạc có ducking, fade/crossfade theo profile. Không bắt buộc dựng lại nhạc theo BPM như quảng cáo.
- Nhạc dùng file/thư viện do người dùng cung cấp, tham chiếu bằng ID. Chưa có nhạc thì báo thiếu; preview có thể không nhạc. Ghi trạng thái quyền dùng khi đã được cung cấp, không tự tuyên bố mọi file trong repo đều được phép dùng.

## 7. Hợp đồng đầu vào và xử lý thiếu file

Dùng [episode-brief-template.md](episode-brief-template.md) làm điểm xuất phát. Một tập gồm manifest nhỏ, asset thực tế và tùy chọn file prompt dài lưu riêng.

Các nhóm dữ liệu cần có: định dạng/fps, profile kênh, VO theo cue ID, asset theo ID, shot tham chiếu cue, chữ/nguồn và lựa chọn music/SFX. File thoại chuẩn là đầu vào; độ dài mục tiêu chỉ là ước lượng.

- Ảnh/nhân vật/bối cảnh được tạo ở ngoài; giữ ID và đường dẫn để dùng lại cùng asset trong nhiều shot hoặc nhiều tập.
- Nhân vật dùng lại phải tham chiếu cùng character ID/style reference. Agent dựng không viết lại mô tả nhân vật hoặc tự đổi diện mạo.
- Prompt đầy đủ, nguồn nghiên cứu và character bible nằm riêng; manifest chỉ trỏ đường dẫn/ID cần thiết. Không chép prompt dài vào mọi scene.
- Asset phải phân biệt `planned`, `missing`, `ready`; báo rõ file thực sự tồn tại và trạng thái người dùng khai báo khác nhau nếu có.
- Preview thiếu file có placeholder ghi nhãn rõ, dùng thời lượng ước tính được đánh dấu. Không coi placeholder hoặc prompt là tài nguyên đã hoàn thành.
- Preflight chế độ final phải báo lỗi thiếu tài nguyên bắt buộc, ID sai hoặc timing không hợp lệ; không lặng lẽ xuất bản hoàn chỉnh với ảnh/thoại bị thiếu.
- Nguồn, credit và nhãn tái dựng được bảo toàn từ đầu vào. Chỉ hiển thị phần được yêu cầu; không bịa nguồn/địa lý để lấp cảnh.

## 8. Đồng bộ thoại, hình, phụ đề

- Hỗ trợ trước tiên mỗi đoạn VO là một file theo đoạn/beat có nghĩa; không bắt người dùng chia mỗi câu hay mỗi ảnh thành một file.
- Đo file thật bằng `ffprobe`, tính cue start/end và khoảng nghỉ. Dữ liệu đo là nguồn thời gian, không dùng tốc độ đọc ước lượng cho bản final.
- Một cue có nhiều shot. Mẫu dùng `range: [0, 1]` là phần thời lượng **bên trong file VO của cue đó**; ví dụ `[0, 0.5]` và `[0.5, 1]` chia đôi. Thêm khoảng nghỉ sau cue không làm thay đổi nghĩa của range.
- Khoảng nghỉ mặc định giữ hình cuối; cho phép override có chủ đích. Cắt giữa các shot, chuyển cảnh và các cue kế tiếp phải được tính nhất quán, không sinh khoảng đen/thoại chồng vì tính thời lượng khác nhau.
- Đổi VO -> đo lại file thay đổi -> tính lại cue/timeline và các shot phụ thuộc; không sửa hàng chục con số tuyệt đối bằng tay. Không tự cắt chữ hoặc tăng tốc VO để ép vào thời lượng mục tiêu.
- Mốc chính xác theo từ chỉ dùng khi đã có timestamps/alignment phù hợp. Không chạy ASR/forced alignment cho mọi tập theo mặc định. Timing ước lượng không được báo là word sync chính xác.
- Phụ đề nhận SRT/VTT/timestamps nếu có. Khi chưa có timing từ, ưu tiên phụ đề theo cue/câu và nêu rõ giới hạn. Không bắt buộc karaoke/word-by-word.

## 9. Tích hợp kỹ thuật và phạm vi v1

Đặt player/module documentary trong thư mục riêng, có adapter cho `tools/render.mjs`. Giữ tên hook cũ để tương thích dù chúng có chữ `quiz`:

| Hook | Yêu cầu |
|---|---|
| `window.QUIZ_DATA.audio` | Cấu hình audio đúng schema renderer hiện có |
| `window.__quizReady` | Đợi font và tài nguyên thực sự sẵn sàng |
| `window.__quizTotalSeconds` | Tổng từ timeline đã compile |
| `window.__quizTimeline` | Cue VO có ID và start; `audio.voice[].scene` tham chiếu đúng ID |
| `window.__quizPlay()` | Bắt đầu theo đồng hồ ảo |
| `window.__quizAudio()` | Track SFX/silence đúng hợp đồng; kiểm cả nhánh `--audio-only` |
| `window.__snapTo(ms)` | Seek trực tiếp; millisecond ở hook, giây bên trong `renderAt(t)` |

`renderAt(t)` phải tính lại đủ trạng thái khi seek tiến/lùi, không phụ thuộc đã xem các cảnh trước. GSAP paused + seek; random có seed; không phụ thuộc thời gian thật, gọi mạng hoặc tải font/tile lúc render. Asset mạng phải được cung cấp/lưu local hợp lệ trước khi render. Nếu có clip, seek đúng frame và đợi `seeked`.

Hai lưu ý từ code hiện tại cần kiểm tra khi nối adapter:

1. `buildMix` tính thời điểm VO từ `__quizTimeline` và cảnh báo dựa trên cue tiếp theo. Không dùng timeline chương thay cho cue VO. Không vô tình cộng khoảng đệm mặc định hai lần.
2. `audioOnly` hiện chuyển kết quả `__quizAudio()` sang Buffer trực tiếp. Không giả định trả `null` sẽ hoạt động ở mọi nhánh; dùng WAV hợp lệ hoặc một chỉnh sửa tương thích nhỏ, có kiểm tra nếu cần.

V1 ưu tiên landscape 1920×1080, 30fps; cho phép override fps phù hợp tư liệu. Đây là mặc định kỹ thuật, không phải công thức tối ưu YouTube. Không tự làm thêm Shorts.

V1 cần preview/seek, chụp khung và kiểm tra riêng phần đang chỉnh bằng cách đơn giản phù hợp code hiện có. Không mở rộng thành video editor UI, hệ thống nhiều engine hoặc framework render phân tán. Renderer hiện có resume khi bị ngắt; chưa được coi là cache render lại theo scene. Cache/incremental rendering chi tiết là cải tiến sau, không phải điều kiện phải xây ngay.

## 10. Những gì agent triển khai cần bàn giao

1. Skill `make-documentary-video` ngắn, mô tả đúng việc **dựng từ bộ đầu vào đã chuẩn bị**. Reference/schema chỉ thêm khi có lợi thực tế; không chép lại cả brief này vào skill.
2. Player/component/preset dùng chung và profile kênh khởi đầu có version; catalog effect/SFX chỉ gồm những mục dùng được thật.
3. Công cụ tối thiểu để kiểm tra input/asset, đo VO và compile timing. Có thể gộp trong một CLI nhiều lệnh, tránh sinh nhiều helper không cần thiết.
4. Một fixture ngắn minh họa cấu trúc và tái sử dụng, cùng mẫu đầu vào đã đồng bộ với implementation. Không cần nghiên cứu hay dựng một tập thật để nghiệm thu skill.
5. Cập nhật một dòng định tuyến trong `CLAUDE.md` và `.claude/skills/new-video-format/SKILL.md` **sau khi skill hoạt động**, không mô tả tính năng chưa có.
6. Báo cáo ngắn: file thay đổi, điều đã kiểm tra, giới hạn, file người dùng còn phải cung cấp và lệnh dùng lại cho tập mới.

Gợi ý bố trí, được điều chỉnh để phù hợp code hiện tại:

```text
.claude/skills/make-documentary-video/SKILL.md
documentary/                         # player, preset, profile và helper dùng chung
scripts/documentary/                 # brief hiện tại; hướng dẫn đầu vào chung
scripts/documentary/<episode>/       # manifest, prompt riêng và ghi chú tập
images/documentary/<episode>/        # ảnh đã tạo/cung cấp
audio/documentary/<episode>/         # VO và bản mix theo tập
audio/documentary/shared/            # file âm thanh dùng lại
out/documentary/<episode>/           # output, tách khỏi dữ liệu nguồn
```

Không cần tạo toàn bộ cây thư mục nếu chưa có tài nguyên hoặc chức năng tương ứng. Giữ một nguồn sự thật cho schema/profile, tránh nhiều tài liệu lặp nhau phải sửa đồng thời.

## 11. Tiêu chí nghiệm thu

- Tạo tập thứ hai từ cùng profile bằng manifest/tài nguyên khác; không sửa player/CSS/hàm SFX và không copy lại code nền.
- Dùng lại một ảnh ở hai shot có crop/motion khác; dùng lại preset/SFX theo ID, không sinh file âm thanh nguồn mới cho mỗi scene.
- Thử thay độ dài một cue VO; đo lại làm hình và các cue sau dịch đúng. Không có thoại tràn do duration hard-code hoặc cộng delay hai lần.
- Có kiểm tra input sai/thiếu file: preview được đánh dấu, final báo lỗi rõ.
- Seek tới cùng mốc từ đầu, từ mốc sau và qua `__snapTo` cho trạng thái hình tương đương; chụp được mốc giữa cảnh và chuyển cảnh.
- Nghe/kiểm mix ngắn khi có file thật: VO rõ, nhạc giảm dưới thoại, SFX không dồn dập. Nếu dùng WAV tổng hợp/silence để kiểm timing thì báo đúng giới hạn, không ghi đã nghe duyệt VO thực.
- Thử fixture khoảng 15–30 giây với ít nhất ba loại cảnh cần thiết. Có thể dùng asset SVG cục bộ và audio fixture được ghi nhãn; không gọi dịch vụ tạo ảnh/TTS chỉ để có demo.
- Có kiểm tra tính toán timeline và tham chiếu ID bằng script; không viết test chỉ để khớp câu chữ tài liệu. Chỉ smoke test dự án cũ nếu đã thay code dùng chung.
- Không render cả video dài trừ khi người dùng yêu cầu. Preview ngắn, snap và audio-only phải được tách khỏi lệnh render đầy đủ.

## 12. Lời nhắn có thể giao thẳng cho agent

> Đọc `scripts/documentary/agent-handoff.md` và mẫu đầu vào được liên kết, sau đó triển khai skill `make-documentary-video` theo cấu trúc repo hiện tại. Nội dung, thoại, prompt ảnh và tài nguyên được chuẩn bị bên ngoài; skill tập trung lắp dựng từ dữ liệu, đồng bộ âm thanh/hình và dùng lại thư viện của một kênh YouTube. Ưu tiên giảm token mỗi tập và giữ phong cách kênh. Giữ nguyên thay đổi đang có của người dùng/agent khác, kiểm tra bằng fixture ngắn và bàn giao cách dùng. Không tự mở rộng sang nghiên cứu, tạo ảnh/TTS hoặc đổi engine.
