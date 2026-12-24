# Chuẩn dựng Shorts · Wilde Typen, WeltKompass và Stille Muster

Áp dụng cho tập Shorts mới bằng tiếng Đức của ba kênh (**Wilde Typen**, **WeltKompass**, **Stille Muster**). Giọng chính mặc định cho các kênh thị trường Đức là **Joerg – Expressive German Narrator** (`voice_id: 4LGl9vcIlBA26XGSPOpo`, trừ khi người dùng chọn giọng khác). Riêng kênh **Wilde Typen** (thiên về động vật hài hước): lưu giọng dự phòng khi hết gói ElevenLabs trả phí là **George – Warm, Captivating Storyteller** (`JBFqnCBsd6RMkjVDRZzb`, premade, `fallback` trong `scripts/wilde-typen/voice.json`), áp dụng tốc độ `1.05x–1.08x` (`1.06`), `stability ~0.38`, `style ~0.22`, đập âm thanh thật của con vật ngay `0:00` trước lời đọc và cắt trắng nhạc nền `0,3–0,4 s` trước câu twist + câu đùa chốt cuối (chi tiết tại `make-wilde-typen/SKILL.md`). Khi sửa tập đã có, ưu tiên yêu cầu mới nhất và các quyết định đã chốt trong dự án. Các mốc giây trong ví dụ lấy từ Short Nhật–Đức. Khi dựng tập khác, đặt mốc theo lời đọc và hình thực tế.

## Nhạc nền và mốc SFX

- **Riêng Wilde Typen (động vật hài hước):** Đập thẳng âm thanh thật của con vật (tiếng mỏ gõ, tiếng nhai lá giòn, tiếng kêu đặc trưng…) ngay giây `0:00` (~0,35–0,55 s) trước khi giọng đọc cất lên để chặn phản xạ vuốt; chọn nhạc nền **plucky / tươi tỉnh / sneaky playful** (`~115–122 BPM`, ví dụ *Sneaky Mischief* `382647` đẩy `122 BPM` đã chứng minh hiệu quả ở `nilpferd_portrait`) đi cùng giọng tiếng Đức hoạt ngôn (`speed 1.06`, có thể kéo WSOLA `atempo 1.08–1.10x` giữ cao độ ở format 5 Fakten dồn nhịp); cắt trắng nhạc nền `0,3–0,4 s` ngay trước **câu twist** và ngay trước **câu đùa chốt cuối**.
- Với **WeltKompass / Stille Muster** (hoặc các tập dẫn điềm tĩnh): chọn nhạc nền tông **Curious Pulse**, khoảng **100–115 BPM**. Ưu tiên pluck, marimba hoặc nhịp pulse nhẹ, đều, tạo cảm giác đang khám phá mà vẫn hợp giọng kể tiếng Đức điềm tĩnh. Dùng nhịp này thay nền piano chậm cho các đoạn dẫn. Nếu brief đã chỉ định bản nhạc, giữ lựa chọn đó và chỉnh đoạn cắt, mức nhạc và ducking theo lời.
- Với tập chưa có nhạc, chủ động tìm trên **Pixabay Music** hoặc **YouTube Audio Library**. Nghe đoạn định dùng cùng VO, kiểm nhịp, mức độ lấn lời và nhãn Content ID trên trang bản nhạc. **Không dùng lại** `bearstockmusic-clear-thinking-587756.mp3` (*Clear Thinking*, đã bị YouTube Content ID claim). Ưu tiên ứng viên không hiện nhãn Content ID (ví dụ `audio/documentary/namibia/greenrocketaudio-real-life-612733.mp3` hoặc bài mới đã kiểm). Ghi tên, tác giả và link gốc trong tài liệu tập, lưu chứng nhận tải nhạc (License Certificate) nếu Pixabay cung cấp.
- Gắn thẻ `shortsBeats` cho điểm cắt, từ hành động và số liệu cần nhấn. Khoảng 3–4 accent nhẹ thường đủ cho một Short. Xếp các lần phát WAV cách nhau ít nhất **1,2 giây**, kể cả SFX đi kèm nhịp ngắt. Khi dùng thêm preset `doc.sfx` của tập cũ, kiểm tra tai nghe để tránh hai lớp nhấn cùng lúc.
- Lên **1–2 `[COMEDY_DROP]`** trước câu hài khô hoặc một phát hiện quan trọng (với **Wilde Typen**: đặt đúng 2 nhịp cắt trắng `0,3–0,4 s` ngay trước câu twist và câu đùa chốt cuối). Chọn từ mở câu chốt làm mốc. Giữ khoảng nghỉ lời tự nhiên, cho nhạc im **0,3–0,4 giây** trước mốc với fade hai đầu. Tại từ chốt, punch-in **115%** hoặc hiện callout phản ứng ngắn. Thêm `record_scratch` hay `bloop` chỉ khi khớp tông của tập.

| SFX | Mốc đặt |
| --- | --- |
| `whoosh` mềm | Đồng bộ với lần đổi thẻ bản đồ hoặc chuyển hình quan trọng. |
| `pop`, `tick`, `ding` | Số liệu bật lên, chốt pin bản đồ hoặc lộ một chi tiết nhận diện. |
| `thud`, `bloop` | Động tác chạm/đập hoặc một nhịp hài nhỏ bám hình. |
| `riser` | Bắt đầu sớm để đuôi rơi vào khoảnh khắc lộ thông tin. |

## Lấy SFX từ Pixabay

1. Khi dựng tập mới, agent chọn các điểm nhấn và rà WAV trong `assets/sfx/`. Dùng lại âm đã kiểm nếu khớp với hành động. Tìm trên Pixabay Sound Effects cho thẻ còn thiếu hoặc cần âm đặc thù, theo cụm hành động và sắc thái, ví dụ `soft short whoosh`, `light wood thud` hay `tiny bubble pop`. Hạn chế tiếng bật dài hoặc sắc lấn phụ âm. [Pixabay Sound Effects](https://pixabay.com/sound-effects/) · [Nguồn và đoạn trích của bộ WAV chung](../../assets/sfx/sources.md)
2. Agent tải bản đã chọn, cắt khoảng lặng thừa, giữ đuôi tự nhiên rồi dùng FFmpeg chuyển sang PCM 48 kHz. Lưu đúng tên của thẻ trong `assets/sfx/`, kiểm file bằng `ffprobe` và ghi tác giả, trang tác phẩm, nguồn tải và đoạn đã cắt. Chỉ cần chuẩn bị WAV cho thẻ thực sự dùng. `PIXABAY_API_KEY` trong `.env` dùng cho API ảnh và video. SFX và nhạc được lấy từ trang tác phẩm hoặc URL media công khai của nền tảng. [Tài liệu Pixabay API](https://pixabay.com/api/docs/)
3. Nếu trang tải trả lỗi, thử âm tương đương trên Pixabay hoặc bản công khai của chính tác giả khi xác minh đó là cùng bản ghi. Ưu tiên WAV đã có nguồn trong repo. Nếu mọi nguồn phù hợp đều không truy cập được, dùng preset sẵn có cho điểm nhấn hoặc giữ nhịp ngắt bằng hình và nhạc khi hợp lý. Ghi rõ thay thế trong bàn giao và kiểm `--audio-only` trước khi giao tập.

## Schema timeline `shortsBeats`

Trong bảng kịch bản, có thể ghi `[SFX: thud @knackt]` hoặc `[COMEDY_DROP @Plötzlich]` ở cột dựng. Giữ nội dung trong phần đọc TTS chỉ gồm lời thoại. Chuyển thẻ sang `shortsBeats` ở `episode.json` của Wilde Typen, từng mục trong `shorts.json` của builder chung WeltKompass, hoặc manifest `doc.mjs` cho Short dựng trực tiếp.

```json
{
  "shortsBeats": [
    { "tag": "whoosh", "at": 1.9 },
    { "tag": "tick", "cue": "c02", "at": "@zwanzig", "db": -18 },
    { "tag": "thud", "cue": "c03", "at": "@knackt#2" },
    { "tag": "COMEDY_DROP", "cue": "c04", "at": "@Plötzlich", "sfx": "bloop", "reaction": "Moment mal." }
  ]
}
```

- `cue` là ID lời của tập, ví dụ `c02` hoặc `v029`. Dùng `@từ`, `@cụm từ`, `#2` cho lần xuất hiện thứ hai, `>` cho cuối từ/cụm và `+0.15`/`-0.15` để dời SFX. `at` là số giây tuyệt đối chỉ dùng cho mốc hình đã biết, chẳng hạn điểm cắt sau khi builder căn phách. Dùng mốc đầu từ đã khớp thật cho `COMEDY_DROP`. Timeline báo lỗi nếu từ còn là mốc ước lượng hoặc SFX có thẻ quá sát nhau.
- `db` mặc định là `-17`, nhận `-18` đến `-16`. Renderer cân RMS của từng WAV so với mức RMS trung vị của các file VO sau gain cấu hình. Lớp này dùng chung mix với preset cũ, BGM ducking và limiter. `--no-sfx` tắt WAV và preset, `--no-music` tắt BGM. Nếu WAV đã chọn chưa có, bản render âm thanh báo đường dẫn cần bổ sung. Chụp hình `--snap` vẫn dùng được.
- Dùng tối đa hai `COMEDY_DROP` mỗi Short. Để trống `reaction` cho punch-in 115%. Nếu có `reaction`, ghi đúng câu ngắn muốn hiện trên hình. Có thể bỏ `sfx` khỏi nhịp ngắt. Từ chốt đứng ngay sau vùng BGM im, với fade 70 ms mỗi phía và VO tiếp tục theo mốc đã căn.
- Builder độc lập gọi `applyShortsBeats(data, beats, wordsByCue)` từ `documentary/tools/shorts-beats.mjs` trước khi xuất `window.QUIZ_DATA`. `wordsByCue` là object theo ID cue, mỗi mục là `[{text, start, end, estimated?}]` tính theo giây của timeline Short **sau** mọi lần cắt/giãn VO. Builder xuất `audio.shortsSfx[]` (`tag`, `file`, `t`, `db`) và `doc.comedyDrops[]` (`t`, `reaction?`).
- Chụp tại khung ngay sau từ chốt để thấy punch-in/callout. Dựng `--audio-only` để soát khoảng im, mức SFX và độ rõ của lời với chính nhạc sẽ dùng khi xuất.

### Tệp WAV trong `assets/sfx/`

`whoosh.wav`, `pop.wav`, `ding.wav`, `thud.wav`, `tick.wav`, `bloop.wav`, `riser.wav`, `record_scratch.wav`. Đặt đúng tên ở gốc repo trong `assets/sfx/`. Chuẩn bị các tệp được gọi trong timeline của tập, ưu tiên WAV PCM 48 kHz với điểm đầu sạch và đuôi ngắn.

## Nhịp hình và ảnh chủ đạo

- **Chọn footage chủ động theo [quy tắc tìm & xử lý nguồn tư liệu](footage-selection.md):**
  - **AI chủ động săn cảnh đắt cho Lớp 1 (Hook 0:00–0:05, cao trào, câu chốt, hành vi/địa điểm đặc thù), không ỷ lại vào Human:** (1) Kiểm tra `assets/human_cleared/` trước nếu đã có sẵn file — cắt 2–4 giây, tắt 100% tiếng gốc, crop 9:16, zoom nhẹ và xử lý trực tiếp không từ chối; (2) Tự tìm trên Pixabay, Wikimedia Commons Video và nguồn Internet mở không cần API key (Internet Archive PD/NPS/USFWS, nghiên cứu CC BY, Mixkit/Coverr) bằng **từ khóa hành động/cận mặt/biểu cảm (cả EN và DE)**, tải/duyệt ít nhất **5–10 ứng viên** cho Hook, chỉ giữ cảnh chuyển động mạnh, cận mặt cực rõ, tương phản đẹp hoặc hành vi bất ngờ; (3) Nếu không có video đẹp (chỉ ở vùng được phép, ngoài `0:00–0:06` và `5s` cuối), dùng **ảnh chụp thật siêu nét** (Commons / Pixabay / Unsplash) bắt đúng khoảnh khắc đắt giá kèm chuyển động nhanh (**zoom-in gắt, pan dứt khoát, cắt nhịp 1,5–2 giây**) thay vì video stock nhạt nhẽo.
  - **Lớp 2 (B-roll bổ trợ & chuyển cảnh):** Dùng Pixabay, Wikimedia Commons Video và nguồn Internet mở, ưu tiên **khung dọc (`height > width`)**, góc cận mặt hoặc chuyển động mượt, ánh sáng sạch, **không lặp lại cùng 1 clip quá 2 lần trong 1 video**.
  - **Luật độ phân giải, khung hình & bằng chứng thực chiến `9:16` (bắt buộc):** Tập `nilpferd_portrait` chứng minh toàn bộ clip giữ **khung ngang `16:9` trên nền mờ động (`1044×588` trên `1080×1920`)** mà không ép Full `9:16` vẫn đạt **26.2K views và 71.8% stayed to watch** — độ dị, hài và **"nhìn nửa giây hiểu ngay"** của footage ăn đứt chuyện ép crop dọc. Do đó, ưu tiên giữ **Cinema Frame `16:9` trên nền mờ động** cho mọi footage ngang đắt giá; **không đánh đổi sang stock dọc nhạt** để lấy Full `9:16`. Chỉ được crop Full `9:16` với nguồn quay dọc gốc `≥ 1080p` hoặc `4K` mà toàn bộ chủ thể gọn trong `≤ 30 %` tâm ngang và không cắt mất đối tượng; clip gốc dưới `1080p` hoặc tư liệu hiếm Wikimedia Commons/nghiên cứu **cấm zoom Full `9:16`**.
  - **Cấm dùng clip phụ yếu hơn ngay sau Hook & Khóa nhịp cắt `0:00–0:10` (bài học `nilpferd` & `kaenguru`):** Cắt gọn Hook / ý `#1` xuống đúng **`2,5–3,2 giây`** bằng duy nhất 1 clip mạnh nhất rồi **bật thẳng sang cảnh mạnh tiếp theo / `#2` ngay quanh mốc `0:03`**. Trong **`0:00–0:10`** của các Short `≥ 18 s` (đặc biệt Format B `5 Gründe / 5 Beweise`), bắt buộc có **tối thiểu `4` shot** (cắt mạnh `~1,8–2,6 s/shot`, **không để 1 shot đơn kéo dài `> 4,0 s`**), có đánh số mốc rõ trong lời thoại (`Zweitens..Fünftens`) và có ít nhất `1–2` điểm nhấn `pop`/SFX trong `0:03–0:15` để khóa APV `≥ 85–100%` (tránh cú rụng `91%→35%` ở giữa clip như `kaenguru`).
  - **Chỉ báo thiếu khi đã vét cạn nguồn:** Chỉ xuất `[CẦN_CLIP_LỚP_1: <mô tả chính xác hành động> | Thời lượng: <2–4s> | Đã thử tìm: "<các từ khóa AI đã thử>"]` sau khi đã thử ít nhất **3 bộ từ khóa hành động** trên cả Pixabay, Wikimedia Commons Video và nguồn Internet mở (Archive.org PD/NPS, nghiên cứu CC BY, Mixkit/Coverr) mà vẫn chưa có cảnh đủ lực.
- Dựng footage stock theo nhịp **khoảng 3 giây/cảnh**. Đặt cạnh nhau các hình khác nhau rõ về địa hình, quy mô hoặc hành vi để hình tự giải thích lời. Ví dụ đoạn `00:14–00:24` của Short Nhật–Đức có thể chia thành **núi hiểm trở → đồng bằng ven biển nhìn từ trên cao → phố đông người ở Tokyo**. Lấy mốc từ VO để điều chỉnh các điểm cắt khi cần cho người xem đủ thời gian nhận ra hành vi, đọc dữ kiện hoặc hiểu đồ họa.
- Dành khung hình lớn nhất cho ảnh có sức nặng nhất của đoạn chốt. Ưu tiên **full-bleed** trong khung dọc, hoặc để ảnh chiếm **ít nhất 65% chiều cao** nếu cần giữ bố cục gốc. Chỉnh sáng/tương phản nhẹ và zoom chậm `scale(1.0 → 1.12)` trong khoảng **5 giây**. Soát vùng crop ở đầu và cuối để giữ chi tiết chính, ví dụ hàng cột trong công trình ngầm Kasukabe. Đặt credit `Foto: …` nhỏ, dịu ở góc dưới trong vùng an toàn của Shorts, đủ rõ trên nền ảnh. Lưu tác giả, giấy phép và link gốc trong tài liệu tập.

## Khoảng nghỉ VO

- Siết khoảng nghỉ **giữa câu ở đoạn dẫn xuống 0,15–0,25 giây**. Dành **một khoảng nghỉ khoảng 0,4 giây** trước câu hỏi hoặc cú chuyển quan trọng, chẳng hạn `Wohin mit all dem Wasser?`. Áp dụng theo nhịp của bản thu thật, kể cả khi tập dùng giọng khác.
- Với thoại liền, có thể dùng FFmpeg `silencedetect` để tìm ứng viên rồi rút phần lặng đã xác nhận bằng `atrim` và ghép lại. Với thoại theo cue, tính cả khoảng lặng ở đuôi cue trước, đầu cue sau và khoảng đệm trong builder. Giữ bản thu gốc và bảo toàn âm cuối câu, âm đầu câu và nhịp thở tự nhiên.
- Căn lại mốc từng từ sau khi cắt lặng, sau đó dựng lại phụ đề, điểm cắt hình, SFX và nhạc theo timeline mới. Chụp thử cả ảnh chủ đạo và điểm chuyển hình. Nghe bản `--audio-only` để kiểm tra khoảng nghỉ và mức hiệu ứng trong bản mix.
- **Đuôi hình động & fade-out nhạc cuối (chống "cụt cụt"):** Luôn chừa tối thiểu **`+0,50 s` đến `+0,65 s`** footage chuyển động thật mượt mà sau âm cuối cùng của VO (**cấm cắt sát `0,1–0,2 s`**, **cấm freeze-frame**), đồng thời **fade-out nhạc nền mượt trong `0,40–0,50 s` cuối** về hẳn im lặng mềm mại trước frame cuối `0,05 s` (hoặc rơi đúng điểm kết nhịp trống). Khi nhấn nhịp trước câu chốt cuối trên cùng 1 track nhạc nền, ưu tiên **dìm sâu `~ -12 dB` trong `0,35 s`** rồi đẩy mượt lại (chỉ cắt trắng hoàn toàn `0,40 s` khi bẻ lái đổi track nhạc).
- **Xuất `.srt` bắt buộc:** Khi xuất/bàn giao kết quả Short, luôn xuất kèm tệp phụ đề `.srt` khớp timeline cuối (ví dụ `<out>/<slug>.de.srt`), kể cả khi bản dựng tắt phụ đề cứng trên hình.

## Soát chính tả Duden, UI, chống lặp chữ & nguồn `Quelle:` / CC BY trước khi xuất

- **Cấm lặp chữ giữa 3 lớp (Badge · Chữ nhấn lớn · Phụ đề):** Chữ nhấn lớn (`pop`) ở vùng trên không được chép lại nguyên văn từ/số đã hiện ở Badge hoặc Phụ đề; phải là câu phản ứng/cà khịa ngắn bổ trợ (vd. `HAUPTSACHE / WARM!`, `WARUM / EIGENTLICH?!`).
- **Chống đứng im pixel & giật zoom đầu:** Mọi shot camera đứng yên phải có chuyển động Ken Burns zoom-in/pan nhẹ mượt (`1.00 → 1.05–1.10`, linear); Hook `0:00–0:03` loại bỏ đoạn giật zoom tay và thay bằng 1 nhịp zoom-in đều mượt `1.00 → 1.08`.
- **Chính tả & dấu câu tiếng Đức chuẩn Duden (`de-DE`):** Soát kỹ `voice-list.md`, phụ đề cứng và `.de.srt` trước khi chạy TTS/render:
  - Danh từ ghép/từ ngoại lai viết đúng Duden (vd. `Nilpferd-Babys`, `Kot-Propeller`; không tách sai hoặc chia số nhiều kiểu Anh `Babies`).
  - **Cấm đặt dấu phẩy thừa trước `und` / `oder`** khi hai động từ dùng chung một chủ ngữ (đúng: `Sie sinken wie ein Stein und joggen...`; sai: `..., und joggen`). Không chèn dấu phẩy sai ngữ pháp vào kịch bản để ép TTS nghỉ hơi — hãy chỉnh nhịp bằng khoảng nghỉ audio hoặc tách câu đúng ngữ pháp.
- **Badge & vùng an toàn mép phải:** Mọi badge cố định 1 tọa độ xuyên suốt video; nếu đặt góc trên phải (format đếm `#1–#5`), kiểm tra bằng `--snap` để nhãn dài nhất (vd. `#5 PANZER`) vẫn nằm gọn trong vùng an toàn mép phải (`right ≥ 44px`, `white-space: nowrap`), không bị tràn hay bị nút UI Shorts che.
- **Tính nhất quán của dòng `Quelle:` & rà soát CC BY:** Không để `Quelle:` chỉ bật lẻ loi đúng 1–2 giây ở một ảnh miễn ghi công (Pixabay / Pexels / CC0) trong khi các clip còn lại không hiện `Quelle:`. Hoặc **chỉ hiện `Quelle:` cho nguồn bắt buộc ghi công** (`CC-BY`, `CC-BY-SA`, tư liệu nghiên cứu — kèm nền tối bán trong suốt), hoặc **hiện đồng bộ xuyên suốt tập**; mọi nguồn miễn ghi công vẫn phải lưu đầy đủ tác giả, giấy phép và link trong `sources.md`. Trước khi chốt `youtube-metadata.md`, rà `sources.md` / `credits.md` để ghi đủ attribution nếu có nguồn CC BY.
