# VIOLENT STORM
## Brief đạo diễn · 14 cụm trình diễn · 5 cảnh chèn · Quy trình Flow → Sync → dựng

**Định dạng:** MV trình diễn xen kể chuyện, 16:9.  
**Mục tiêu:** Cận mặt trông như một take quay thật: đúng gương mặt Lyra và Kael, ánh mắt có chủ đích, môi khớp với bản hát và trở về trạng thái nghỉ khi hết câu.  
**Trạng thái:** Bản dựng theo lyrics và ảnh đã gửi. Không có audio để xác nhận BPM, timecode hay giọng hát từng câu. S01–S14 là cụm nội dung, không phải 14 clip có thời lượng cố định.

## 1. Chọn công cụ

**Dùng Google Flow trên web, chọn Gemini Omni Flash 1.2 để tạo clip gốc; dùng Sync Studio, model `sync-3`, để đồng bộ với vocal đã thu.** Đây là lựa chọn chính cho dự án vì nó tách được hai việc: kiểm soát khuôn hình, ánh sáng và chuyển động trong Flow; khớp khẩu hình theo đúng bản nhạc trong Sync. Không lấy âm thanh Flow tự sinh làm audio cuối. Theo tài liệu Flow, Omni Flash 1.2 có Frames to Video và Ingredients/References to Video; dải thời lượng ghi là 3–15 giây với gói Google AI đủ điều kiện và 3–10 giây nếu không có gói. Kiểm tra model, chế độ, thời lượng và credit hiện trên giao diện trước khi render. **Trần làm việc của dự án là 15 giây/clip; không phải mục tiêu phải dùng hết 15 giây.**

**Dùng Frames to Video cho cảnh hát chính.** Tạo ảnh đầu 16:9 đúng bối cảnh, đúng ánh sáng và cỡ cảnh rồi mới animate. Ảnh chân dung dọc là tham chiếu nhận diện, không nên dùng nguyên ảnh studio dọc làm ảnh đầu cho cảnh trạm radar. Dùng Ingredients/References khi cần khám phá cảnh rộng hoặc cần tham chiếu cả hai nhân vật; chọn lại ảnh/clip nào giữ mặt tốt trước khi đưa vào dây chuyền.

**Phương án B cho cận mặt:** Nếu Flow giữ mặt đúng mà Lyra hát vẫn thiếu hơi thở và cơ mặt, quay một video diễn mẫu có người tự nguyện hát nhép theo chính đoạn vocal, rồi thử **Runway Act-Two** với ảnh hoặc clip nhân vật. Đặt máy ngang mắt, ánh sáng đều, một người, không cắt. Act-Two lấy chuyển động từ video diễn mẫu chứ không phải từ prompt văn bản; xem kết quả với master gốc trước, chỉ chạy thêm Sync nếu khẩu hình chưa đạt. Tài liệu Runway ghi đầu ra ngang 1280×720 ở 24 fps và 5 credits/giây; đó là lý do nên dùng có chọn lọc cho các cận quan trọng, không mặc định đưa mọi shot qua hai bước sửa mặt.

**MuseTalk 1.5 không phải công cụ tạo diễn xuất cho MV này.** Nếu sau này cần chạy local hàng loạt, có thể A/B trên vài cảnh trung đã có video gốc; không thay dây chuyền chính trước khi xem kết quả ở các cảnh cận.

## 2. Rút gì từ screenshot tham khảo?

Ở khung hình bạn gửi, gương mặt gần chính diện và chiếm phần lớn khung; mắt nhìn sát trục ống kính, miệng thấy rõ ở một nguyên âm tròn. Nền gần đen, hai điểm đèn amber ngoài nét ở sau hai bên. Key ấm từ phía trái khung tạo khối quanh mũi và má. Đây là **một khung tĩnh**: không suy ra được fps, tiêu cự chính xác, nhịp dựng, chất lượng đồng bộ theo thời gian hoặc model đã dùng.

**Áp dụng cho MV:** Mượn bố cục cận, ánh mắt gần trục máy và hai đốm đèn xa cho S05, S07, S14. Giữ danh tính, kiểu tóc, khuyên và trang phục của Lyra/Kael từ ảnh riêng; không lấy diện mạo, trang phục hay giao diện YouTube trong screenshot. Gương mặt có độ ấm da tự nhiên, hậu cảnh thép lạnh; dùng fill nhẹ để khóe môi bên tối và đường cằm đọc được. Cận có thể cắt một ít đỉnh đầu nhưng không cắt cằm. Đừng tạo bóng đen cứng đè ngang môi; đừng dùng skin smoothing hoặc sharpening mạnh để “làm đẹp”.

## 3. Brief đạo diễn

**Concept: Trạm radar trước giờ bão đến.** Hai người ở hai phía một vách kính, nhận ra cơn bão trước khi gặp nhau. Ở đoạn *Break free* cuối, họ cùng khung nhưng đi về hai hướng. Câu *Have mercy* cuối giữ trên gương mặt người thực sự hát câu đó, không cắt né chữ ngân.

**Địa lý cố định:** Phòng quan sát phía tây có cửa kính nhìn ra đồng muối; hành lang kỹ thuật phía đông có dải đèn trần; hai khu gặp nhau ở tiền sảnh với vách kính và một cửa ra ngoài. Hai đốm amber ở cận cảnh là đèn thực trong trạm, không phải nền neon mới. Không đổi kiến trúc giữa các shot.

**Diễn tiến:** Intro chỉ có bụi muối và đường chân trời. Verse 1 yên, mắt chưa luôn nhìn máy. Pre-chorus 1 tập trung vào hơi thở và ánh nhìn. Chorus 1 mới lộ mưa xa, cận trực diện ở chữ nhấn. Verse 2 đưa bão vào không gian qua nước rung và cáp đung đưa. Pre-chorus 2 đưa hai người về hai phía tiền sảnh. Chorus 2 cắt đối đáp qua vách kính; shot duo đặt sau *Break free* khi nhạc cho phép. Outro để nền yên dần và giữ nhìn vào ống kính.

**Quay/dựng:** Một take, một chuyển động máy tối đa; verse ưu tiên máy tĩnh. Cảnh hát quay cận hoặc trung cận, tránh góc nghiêng 90°, rung mạnh, tóc quét qua miệng, mic và bàn tay che mặt. Tăng nhịp bằng cách đổi cỡ cảnh, không bằng cách liên tục làm máy và đèn chuyển động. Bão, gợn nước và phản chiếu là cảnh kể chuyện hoặc hiệu ứng hậu cảnh; không phủ VFX lên môi trước khi sync.

## 4. Khóa Lyra và Kael

| Nhân vật | Không đổi | Ảnh dùng |
|---|---|---|
| Lyra | Gương mặt và tỷ lệ như ảnh; tóc bạch kim thẳng, dài, rẽ giữa; khuyên bạc đúng bên, không lật gương; áo đen một vai có mảng bạc, quần bạc, boots đen | `LYRA_FACE_FRONT.jpg` cho cận chính diện; `LYRA_FACE_3_4.jpg` cho chếch nhẹ; `LYRA_MASTER.jpg` khóa đồ |
| Kael | Tóc tối vuốt ngược, hai bên ngắn; râu ngắn giữ nguyên độ dày; áo khoác da đen, áo thun đen, dây chuyền mảnh, quần tối và boots đen | `KAEL_FACE_FRONT.jpg` cho cảnh hát; `KAEL_FACE_3_4.jpg` cho góc nhẹ; `KAEL_MASTER.jpg` khóa đồ |
| Duo | Tương quan chiều cao, vóc dáng, tương phản đen–bạc | `DUO_LOOK.jpg`, chỉ khóa tạo hình, không khóa bố cục |

Ảnh `FACE_LEFT/RIGHT` dùng để kiểm tra đường nét hoặc làm cảnh không hát. Với ảnh đầu, tạo một frame sạch, không logo, không chữ, không giao diện video. So cạnh ảnh gốc trước khi animate: mắt, chân tóc, mũi, hàm, nốt ruồi/khuyên của Lyra và mép râu Kael. Không duyệt ảnh đã sai mặt rồi hy vọng Sync sửa lại.

## 5. Thực hiện từng bước

1. **Đặt master stereo vào timeline và giữ nguyên từ đầu đến cuối.** Nếu có vocal stem gốc, dùng stem đó. Nếu chỉ có bản mix, tách vocal, sau đó đặt stem dưới master và kiểm tra căn thời gian bằng waveform, nghe ở vài điểm từ đầu đến cuối. Nếu có hai giọng, ưu tiên stem riêng theo ca sĩ; nghe để xác định ai hát từng câu, không suy từ giới tính hay phân vai trên giấy.
2. **Đánh dấu từng câu và chỗ lấy hơi.** Ghi `shot_id`, `vocal_in`, `vocal_out`, `performer`, `reference`, `frame_in`, `frame_out`, `status`. Giữ một khoảng thở đầu/cuối khi có chỗ; clip hình và file vocal của shot phải cùng cửa sổ thời gian, kể cả phần im lặng. Thường thử 6–8 giây trước, dùng dài hơn cho câu hát liền. Nếu cụm >15 giây, tách thành `S07A/S07B` ở điểm nghỉ tự nhiên; không tăng tốc nhạc, không cắt giữa nguyên âm ngân.
3. **Tạo ảnh Start Frame.** Dán prompt ảnh chung bên dưới, thêm câu `FRAME` của shot, nạp ảnh tạo hình tương ứng. Kiểm tra 16:9 trước khi tải sang video. Đối với hai nhân vật, duyệt trang phục và vị trí từng người riêng.
4. **Tạo video gốc trong Flow.** Nạp Start Frame → Frames to Video → ghép prompt chuyển động chung với phần `MOTION` của shot. Chọn thời lượng đủ cho vocal. Mỗi take bắt đầu ổn định, có động tác hát nhẹ, không bắt giọng bằng prompt. Render lại nếu mặt tự đổi, răng chớp, môi bị tóc che hoặc máy tự đổi góc. Không gửi clip lỗi sang Sync.
5. **Đồng bộ trong Sync Studio.** Vào Home → **Lipsync Video** → tải `S##_base.mp4` và `S##_vocal.wav` → chọn `sync-3` → kiểm tra gương mặt được xử lý (nếu giao diện yêu cầu) → **Sync**. Không dán các prompt Flow vào bước này. **Một shot hát, một mặt chính, một stem.** Đừng dùng bản phối đầy đủ hoặc stem còn hai giọng đè nhau nếu có lựa chọn sạch hơn. Cảnh duo không hát thì bỏ qua Sync.
6. **Dựng lại từ các clip đã qua QC.** Dùng hình từ `S##_sync.mp4`; tắt audio của mọi clip AI. Master stereo vẫn ở đúng vị trí gốc. Cắt trên nhịp, hơi thở hoặc điểm ngắt có chủ đích. Thêm bụi/mưa nền và chỉnh màu sau Sync. Dùng cùng FPS trong pipeline và kiểm tra không bị lệch đầu/cuối sau import. Xuất bản xem thử 16:9, H.264, 1080p nếu nguồn/dự án phù hợp; xuất 1080p không có nghĩa là tự phục hồi chi tiết từ clip thấp hơn.

**Với repo Python:** giữ Python làm timeline, dựng motion graphics và ghép các shot đã duyệt. Gợi ý đường dẫn `assets/references/`, `audio/master.wav`, `audio/stems/`, `shots/S05/S05_start.png`, `shots/S05/S05_base.mp4`, `shots/S05/S05_vocal.wav`, `shots/S05/S05_sync.mp4`, `edit/shots.csv`. Chưa cần tích hợp API cho đến khi khóa được chất lượng ba shot thử. Không áp speed ramp hoặc nội suy khung hình lên vùng hát khi chưa kiểm tra lại sync.

## 6. Prompt chung có thể sao chép

### 6.1. Ảnh Start Frame (ghép với dòng FRAME riêng của shot)

```text
Create one photorealistic widescreen 16:9 music-video frame. Use the supplied character references only to preserve the correct identity, face shape, hair, skin details, accessories, and wardrobe. Keep natural skin texture and asymmetry, believable eyes, and realistic hair. Use a concrete radar station on a salt flat, with consistent steel-gray surroundings and natural skin color. The face must be in focus and the entire mouth and chin visible for singing shots. No text, no logos, no interface, no split screen. Do not blend identities or redesign the outfit.
```

### 6.2. Clip gốc trong Flow (ghép với đoạn MOTION riêng của shot)

```text
Animate the supplied start frame as one continuous photorealistic music-video take. Keep the same person, facial proportions, eyes, skin texture, hairstyle, facial hair, accessories, outfit and set throughout. For a performance shot, the singer makes small, believable singing movements in the lips and jaw, with natural breath, minor eye movement and a relaxed face between phrases. Keep the lips and chin visible and in focus; keep framing and exposure stable. Use only the camera movement specified for this shot. No face morphing, mouth flicker, waxy skin, wandering gaze, large head turns, hair across the lips, extra people, cuts, captions or graphics. Generated sound is not the final soundtrack.
```

Các mốc lyrics ở đầu shot dùng để tìm trên timeline; **không yêu cầu Flow tự hát các chữ đó**. Nếu bản thu chỉ có một lead, dùng đúng nhân vật đó cho mọi cảnh hát, đổi người trong prompt/ảnh đầu tương ứng, và chuyển nhân vật còn lại sang cảnh không hát. Hạn chế lật hình trong dựng vì làm đổi bên phụ kiện.

## 7. Shot list và prompt chi tiết

### S01 — Verse 1 · “I hear silence around me” → “Clouds are moving in”
**Đề xuất:** Lyra · `LYRA_FACE_3_4.jpg` · góc nhẹ, vẫn thấy hai khóe môi.  
**FRAME:** `Chest-up near-frontal shot of the platinum-haired singer at the west observation window, soft overcast side key, salt flat and dark distant clouds visible behind her.`  
**MOTION:** `Start with her gaze just beyond the lens toward the flats. As she sings quietly, allow a single small eye movement toward camera without a head turn. Keep the camera locked. Let the distant clouds move almost imperceptibly.`

### S02 — Verse 1 · “Dark heavens above me” → “So hard to take in”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg`.  
**FRAME:** `Chest-up shot of the dark-haired singer in the east service corridor, face almost frontal, narrow ceiling strip receding into the background, soft light on the mouth and beard.`  
**MOTION:** `He lifts his gaze from a point just beyond the camera, sings with restrained tension and keeps his head steady. One slow lateral slide. The corridor light stays constant; preserve stubble detail.`

### S03 — Pre-chorus 1 · “I feel so alive” → “Adrenaline is pumping”
**Đề xuất:** Lyra · `LYRA_FACE_FRONT.jpg`.  
**FRAME:** `Tight medium close-up inside the west observation room, window out of focus, direct gaze, hair falling cleanly below the jaw.`  
**MOTION:** `She takes a small visible breath and holds a direct gaze as she sings. Build urgency through her eyes rather than a head movement or a theatrical expression. A single shallow push-in.`

### S04 — Pre-chorus 1 · “I’m in overdrive” → “Needing to be found”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg`.  
**FRAME:** `Medium close-up at the east corridor threshold, frontal face, leather lapels and thin chain visible, neutral soft key against dark concrete.`  
**MOTION:** `As he sings, he shifts his weight forward once without throwing his chin toward camera. Hold the frame and face exposure steady. Keep the mouth naturally relaxed on the breath.`

### S05 — Chorus 1 · “Violent storm” → “I can see it coming in the distance”
**Đề xuất:** Lyra · `LYRA_FACE_FRONT.jpg` · test ưu tiên số 1.  
**FRAME:** `Intimate eye-level frontal close-up, full chin in frame, natural warm soft key from camera left, gentle fill on the other mouth corner, two defocused amber fixtures near the edges in the dark radar-room background.`  
**MOTION:** `She sings directly into the lens with contained energy. Let the jaw open naturally for a sustained vowel; no exaggerated O shape, no head toss. A very slow push-in, with both lips and the chin in focus throughout.`

### S06 — Chorus 1 · “Once more…” → “Break free from our mutual existence”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg`.  
**FRAME:** `Frontal chest-up performance shot just outside the central vestibule, glass partition behind one shoulder, no face reflected in the glass.`  
**MOTION:** `He brings his eyes to the lens and holds the phrase with a contained expression. Slide sideways once, slowly enough that the vertical edge of the glass remains behind his shoulder.`

### S07 — Chorus 1 · Hai câu “Have mercy”
**Đề xuất:** Lyra · `LYRA_FACE_FRONT.jpg` · tách A/B nếu hai câu không vừa thời lượng.  
**FRAME:** `Eye-level close-up against dark slate concrete and faint distant amber bokeh; soft even mouth light; visible skin texture.`  
**MOTION:** `With the camera locked, keep her head almost still. Her guarded gaze softens slightly on the repeat. Let her face rest through any genuine pause; no tears, no tremble, no artificial smile.`

### S08 — Verse 2 · “Rumble’s getting louder” → “Realise the power of madness closing in”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg` · test chuyển động/râu.  
**FRAME:** `Medium close-up deeper in the east technical passage, a suspended cable far in the background, frontal face and steady neutral key.`  
**MOTION:** `He takes one measured step while singing. Make one small smooth camera retreat to maintain the size of his face. A distant cable sways subtly; the singer and face exposure stay stable. No shake.`  
Nếu verse vượt 15 giây, cắt trước “Realise…” nếu bản thu có điểm nghỉ; shot nối có thể dùng cùng vị trí nhưng máy đứng.

### S09 — Pre-chorus 2 · “I feel so alive” → “Adrenaline is pumping”
**Đề xuất:** Lyra · `LYRA_FACE_FRONT.jpg`.  
**FRAME:** `Medium close-up at the west entrance to the central vestibule; glass behind the platinum-haired singer; a silver reflection far behind her.`  
**MOTION:** `She sings with a calm, deliberate gaze and still shoulders. Make one gentle sideways camera slide. Keep the silver reflection behind her, never crossing her face.`

### S10 — Pre-chorus 2 · “I’m in overdrive” → “Needing to be found”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg`.  
**FRAME:** `Chest-up near-frontal frame at the east entrance to the same vestibule; a muted amber practical far behind the singer, face naturally lit.`  
**MOTION:** `He settles into his mark and raises his chin a fraction while singing. Make one shallow push-in. No tilt, rotation or change in exposure.`

### S11 — Chorus 2 · “Violent storm” → “I can see it coming in the distance”
**Đề xuất:** Lyra · `LYRA_FACE_FRONT.jpg`.  
**FRAME:** `Locked-level frontal close-up on the west side of the partition, distant rain beyond the glass, warm skin against the darker steel-gray station.`  
**MOTION:** `She holds a more defiant gaze than in the first chorus and sings the sustained phrase without lunging or tilting back. Keep the camera locked and the rain strictly behind the glass.`

### S12 — Chorus 2 · “Once more…” → “Break free from our mutual existence”
**Đề xuất:** Kael · `KAEL_FACE_FRONT.jpg`.  
**FRAME:** `Frontal medium close-up on the east side of the same partition. Match the previous frame’s eye height and facial light.`  
**MOTION:** `He sings toward camera and eases the tension in his shoulders near the end. One short sideways slide reveals the edge of the partition behind his shoulder. Do not let it intersect the face.`

### S13 — Outro · Hai câu “Have mercy” đầu trong nhóm ba câu cuối
**Đề xuất:** Người thực sự hát; dùng `FACE_FRONT` tương ứng.  
**FRAME:** `Static intimate close-up inside the vestibule, near-frontal face, soft amber practical far behind, natural skin texture and balanced mouth light.`  
**MOTION:** `The singer delivers the repeated plea without moving closer. Use only a subtle change in the gaze on the repeat. Let the jaw settle during any real pause and maintain a stable frame.`

### S14 — Outro · “Have mercy” cuối và đuôi nhạc
**Đề xuất:** Người thực sự hát; dùng `FACE_FRONT` tương ứng · test môi khi hết chữ.  
**FRAME:** `Intimate eye-level frontal close-up at the open vestibule doorway, near-black background with two dim amber bokeh points, clean soft key and full chin visible.`  
**MOTION:** `The singer holds eye contact through the final sustained phrase. After the vocal ends, the lips return to a relaxed resting position and the gaze stays near the lens. One locked take with no baked-in fade.`  
Nếu đuôi nhạc dài, chỉ sync phần câu hát và khoảng nghỉ sát sau; phần giữ hình thêm dựng từ một take không hát cùng bố cục hoặc chuyển sang cảnh chèn. Tránh lặp clip đang hát để kéo dài.

## 8. Cảnh chèn không dùng Sync

Dùng prompt ảnh chung với bố cục dưới đây, bỏ các yêu cầu không liên quan đến người nếu shot không có nhân vật. Đối với chuyển động, chỉ dán prompt riêng sau, không ghép dòng yêu cầu hát.

### B01 — Intro: bụi muối
`A low locked widescreen shot across a dark concrete observation-room floor. A thin line of fine salt dust drifts slowly toward the glass. Soft gray daylight; no people, no camera movement, no lightning, no text.`

### B02 — Verse 2: mặt nước
`A locked detail shot of a shallow steel tray on a concrete shelf in a dim technical corridor. One low vibration sends concentric ripples across the water. No people, no second action, no camera movement.`

### B03 — Sau “Break free” cuối: hai người đi về hai hướng
`Use the supplied duo and wardrobe references. In one locked full-body 16:9 take, the two performers stand in the central radar-station vestibule on opposite sides of the glass partition. After a beat, they each take one step away from the other. Keep identities, relative height, outfits and spatial positions consistent. Mouths at rest, no singing, no third person.`

### B04 — Chuyển chorus: mưa xa
`A locked wide landscape shot from the observation window across a flat salt plain. A distant dark curtain of rain moves slowly across the horizon. No dramatic lightning, no moving camera, no people, no graphics.`

### B05 — Phản ứng không hát
`Use the supplied character reference. A tight side-profile close-up of the performer by the glass, lips relaxed and still. The eyes track a small change in exterior light, but the head stays still. Hold the portrait in one static shot. No singing, no microphone, no second figure or reflected face.`

## 9. Chạy thử và quyết định có làm batch không

**Thứ tự: S05 → S08 → S14.** Chọn ba đoạn audio thực có độ dài phù hợp và tạo bản thử ngắn trước. S05 thử nguyên âm ngân với cận ấm như screenshot; S08 thử giữ râu và viền hàm lúc bước; S14 thử khẩu hình trở về trạng thái nghỉ. Sync công bố hạn mức miễn phí dùng chung là tối đa ba video/tháng, mỗi video 15 giây; kiểm tra hạn mức còn lại và giá hiện trong tài khoản trước khi bấm. Hạn mức này không đủ để hoàn thành cả 14 cụm, chưa tính các lần thử lại.

| Nếu thấy lỗi | Sửa ở đâu trước |
|---|---|
| Môi trễ/sớm cả shot, độ lệch gần như đều | Kiểm tra điểm IN, im lặng đầu file, stem có cùng mốc master, và vị trí import. Đừng render lại mặt trước khi loại trừ lệch timeline. |
| Đầu khớp, cuối trôi | Kiểm tra retime, timebase, FPS và độ dài clip sau import; xuất lại clip và WAV cùng cửa sổ. |
| Chỉ vài âm không khớp, răng hoặc hàm nhảy | Xem clip gốc; chọn take gần chính diện, ánh sáng đều hơn và stem sạch hơn. Chia shot ở điểm nghỉ tự nhiên nếu cần. |
| Khẩu hình đúng nhưng gương mặt như tượng | Tạo lại clip với diễn xuất ở mắt và hơi thở, hoặc thử Act-Two với video diễn mẫu. Không tăng chuyển động môi để bù. |
| Gương mặt thay đổi theo frame | Loại clip trước Sync. Duyệt lại Start Frame, giảm góc xoay/chuyển động, dùng ảnh FRONT. |
| Miệng vẫn động sau câu cuối | Kiểm tra đoạn im lặng trong WAV và clip gốc. Nếu cần, cắt sang take không hát cùng ánh sáng khi đuôi nhạc bắt đầu. |

**Tiêu chuẩn duyệt:** xem một lượt ở tốc độ thật cùng master, rồi soi riêng đoạn có M/B/P, nguyên âm ngân và khoảng nghỉ. Môi phải khép đúng ở phụ âm phù hợp, không nhai theo nhịp trống; răng, viền hàm và màu da phải ổn định; mặt còn giống ảnh tham chiếu. Chỉ nhân rộng sau khi ít nhất cận Lyra và một take mặt Kael có chuyển động đã qua kiểm tra. Ưu tiên cận đẹp thật hơn số lượng shot hát.

## 10. Tài liệu thao tác

- Google Flow — [Model, chế độ và thời lượng](https://support.google.com/flow/answer/16352836)
- Sync Studio — [Home](https://sync.so/home) · [Quy trình Studio](https://sync.so/docs/web-app-guides/studio-workflows) · [Model sync-3 và hạn mức](https://sync.so/docs/models/sync-3) · [Tối ưu chất lượng và vocal stem](https://sync.so/docs/compatibility-and-tips/improving-lip-sync-quality)
- Runway — [Performance Capture with Act-Two](https://help.runwayml.com/hc/en-us/articles/42311337895827-Performance-Capture-with-Act-Two)
- Tham khảo hình ảnh — [MV người dùng gửi](https://www.youtube.com/watch?v=v-HlExpRbQg); phần phân tích trong brief chỉ dựa trên screenshot đã cung cấp, không khẳng định đã xem toàn bộ MV.
