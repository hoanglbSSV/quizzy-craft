# Planning – từ kịch bản tới kế hoạch hình

Mẫu đầy đủ đã chạy thật: `scripts/impossible-hour/fosa-demo/episode.json` (đọc cùng `graphics/`). Làm theo đúng thứ tự mục dưới.

## 1. Biên tập kịch bản → `script.md`

Định dạng file (người dùng duyệt trên file này, lời trong khối là bản sẽ đọc):

```markdown
# <Tiêu đề tập> – bản biên tập v1 (chờ duyệt)
Ngôn ngữ: es-419 · ước ~14:30 · giọng: nam trầm, chậm

## Thay đổi so với bản gốc
| Chỗ | Thay đổi | Lý do |
|---|---|---|
| Mở đầu | đưa cảnh … lên trước | móc 15 giây đầu |
| … | | |

## Dữ kiện cần kiểm tra
- ⚠ v14: "…" – chưa có nguồn, giữ dạng "se dice que…" hoặc bỏ

## Lời đọc
### v01 · HOOK
Lời đọc…
> hình: <ý tưởng hình 1 dòng> 
### v02
…
```

Quy tắc biên tập:
- **Móc 0–30 giây**: mở bằng điều lạ nhất/câu hỏi lớn, không chào hỏi; hứa câu trả lời ở cuối ("vòng lặp mở"). Cứ **2–3 phút một điểm lật** (số liệu sốc, hệ quả bất ngờ, "pero…"). Cuối tập: trả lời câu hỏi mở đầu + một câu hỏi cho bình luận.
- **Cue** `v01, v02…` = 1–3 câu, 5–15 giây đọc, kết thúc ở chỗ ngắt tự nhiên. Câu chốt đứng riêng một cue ngắn ("Solo." / "Presión.") – để hình cũng có nhịp chốt.
- **Viết cho TTS**: câu ≤ 20 từ; số viết bằng chữ theo ngôn ngữ ("once mil metros"); tên riêng khó → ghi cách đọc trong `direction`; dùng "…" cho ngắt. Không ký hiệu (%, km) trong lời – để chữ hiện trên hình.
- Giữ giọng kể ngôi thứ hai, gần gũi ("imagina…", "ahora baja conmigo"). Thuyết âm mưu/tin đồn: "hay quien cree que…", không khẳng định; phần khoa học thật nói rõ là thật.
- **Không bịa dữ kiện**. Số/tên/ngày chưa có nguồn → ⚠ trong mục "Dữ kiện cần kiểm tra"; đề xuất cách nói an toàn.
- Mỗi cue kèm một dòng `> hình:` – đây là nguyên liệu cho mục 2.

## 2. Nhịp hình (quan trọng nhất)

Mục tiêu: **không có quá 6 giây mà khung hình không có sự kiện mới**. "Sự kiện" = cắt shot, camera đẩy vào chi tiết, chữ nhấn hiện/đổi, chú thích vẽ ra, một pha của đồ hoạ, rung/chớp ở từ chốt.

Chọn loại hình cho từng cue theo nội dung câu:

| Câu nói về… | Hình | Ghi chú |
|---|---|---|
| con số, kích thước, tỉ lệ, so sánh | **graphic** (module có sẵn hoặc mới) | đây là chỗ kênh ref "ăn điểm"; mỗi tập 8–15 shot loại này |
| cơ chế, quá trình, "vì sao" | **graphic** riêng của tập (sơ đồ dựng dần theo câu) | 2–5 module mới/tập; mỗi module 2–4 pha gắn vào từ |
| người, nơi, vật cụ thể | **still** ảnh + `camera` đẩy vào chi tiết + `callouts` + `lower` (tên người) | 1 ảnh có thể dùng 2–3 lần với khung/chú thích khác |
| không khí, căng thẳng, chuyển cảnh | **clip** AI 3–6 giây (image→video) hoặc still + `push`/`drift` + bụi trôi | đặt ở hook, điểm lật, cuối chương |
| câu chốt 1–3 từ | still tối + `stamp` + `shake` + `flashAt`/SFX `impact` | dùng tiết kiệm (≤ 1 lần/phút) |
| câu hỏi tu từ, tiêu đề chương | `title` (pos center) trên nền tối/ảnh mờ | `kicker` "Capítulo N" |
| trích dẫn, lời nhân chứng | `quote` trên ảnh mờ | ghi nguồn bằng `note` |

Quy tắc ghép:
- Shot 3–10 giây; dài hơn thì phải có ≥ 2 sự kiện bên trong (texts/callouts/camera/pha đồ hoạ).
- `range` cắt đúng từ: `["@Everest", "@Tendrías"]`. Mọi `at` dùng `"@từ"` (có thể `"@từ-0.2"`, `"@cụm từ>"` = cuối từ, `"@từ#2"` = lần 2). Tránh anchor vào **con số** nếu lời có thể đọc khác chữ; chọn từ thường kế bên.
- Chuyển cảnh: `cut` / `dissolve-fast` là mặc định; `slide-left` khi chuyển ý; `slide-up` khi "đi xuống"; `zoom-in` vào một nhân vật/vật; `flash` cho từ chốt; `dissolve-slow`/`dip-black` chỉ cho đổi chương. Không lặp một kiểu quá 3 lần liền.
- `title` trên cùng khung với đồ hoạ → module phải chừa ~250px phía trên. Một khung tối đa: 1 title + 1 pill/lower + chú thích.
- SFX: `whoosh` khi slide, `impact` ở từ chốt, `pop` khi chữ/đồ hoạ bật, `riser` trước điểm lật. `sfxMinGap` 2.5s tự lọc bớt.
- **Tự soát "đều đều" trước khi giao** (lỗi thật của bản roswell-airl-part-1 v1): trung bình ≥ 1,5 shot/cue (tách cue theo `"@từ"`); chữ trên hình là từ/số **trong câu đang đọc**, không phải tiêu đề tóm tắt; dùng nhiều kiểu chữ (`stamp`/`number`/`quote`/`title`/`pill-warn`), không chỉ `pill-ink`; mỗi module đồ hoạ dùng lại phải đổi trạng thái/chế độ theo lời (không chiếu lại cùng một khung); một ảnh ≤ 4 lần/tập và không 2 cue liền; `motion`/`transition` chọn theo nghĩa, không xoay vòng; camera đẩy ≥ 1,25 vào chi tiết có chủ đích (zoom 1,05–1,12 = vô hình); ảnh bìa/tài liệu có chữ dùng `slow-push`, không zoom cắt chữ. Mẫu đối chiếu: `fosa-marianas-v2`, `roswell-airl-part-1` (v2).

## 3. Ngân sách tư liệu (vừa phải) và đặt tên

Cho ~15 phút: **20–30 ảnh** (tìm hoặc AI) · **5–8 clip AI** 3–6 giây · **10–20 shot đồ hoạ code** · chữ nhấn/chú thích không giới hạn (miễn phí). Ít hơn nếu tập nhiều số liệu.
- Dùng lại: mỗi ảnh nền "không khí" (nước sâu, bầu trời đêm, rừng…) dùng 3–5 lần làm `bg` cho đồ hoạ hoặc still có chữ.
- Tên file: ảnh `images/documentary/<tập>/aNN-<mô-tả-ngắn>.jpg`, clip `images/documentary/<tập>/cNN-<mô-tả>.mp4`, ID asset ngắn (`a03`, `c02`). Thoại `audio/documentary/<tập>/vNN.mp3`.
- Mỗi asset trong manifest có: `brief` (cần gì, vì sao, bố cục – chủ thể nằm đâu), và:
  - ảnh thật → `search`: 2–3 cụm từ khoá (tiếng Anh + ngôn ngữ tập), nguồn gợi ý (Wikimedia Commons, NASA, NOAA, kho ảnh tư liệu); `credit` để trống tới khi người dùng điền;
  - ảnh AI → `prompt` (tiếng Anh): chủ thể + bối cảnh + ánh sáng + ống kính + "16:9, no text, no watermark" + hậu tố phong cách của tập (mục 4); `focalPoint` nơi chủ thể;
  - clip AI → `prompt` (ảnh khung đầu) + `motionPrompt`: một chuyển động máy quay chậm duy nhất ("slow push-in", "slow descent", "particles drifting"), không cắt cảnh, 5 giây.
- Người thật/sự kiện thật: ưu tiên ảnh tư liệu có giấy phép; ảnh AI về người thật phải là tái dựng mờ/bóng lưng và `kind: "reconstruction"` (tự gắn nhãn "Recreación").

## 4. Biến tấu theo tập (tránh "đều đều")

Giữ nền v2 (bg #0A0D12, Barlow Condensed, đỏ #E01818) và chọn **một motif + style riêng** cho mỗi tập, ghi vào `visualStyle` (để prompt dùng chung) và `style` (ghi đè profile):

| Chủ đề | Motif hình | `style` gợi ý | Hậu tố prompt |
|---|---|---|---|
| biển sâu, hang, lòng đất | đồng hồ độ sâu, cột nước tối dần | `look.dust` trôi xuống, màu xanh lạnh | "cold teal darkness, marine snow" |
| UFO, bầu trời, không gian | HUD radar, toạ độ, vệt sáng | `palette.warn: "#7CFFB2"`, dust mờ | "night sky, long exposure, film grain" |
| thuyết âm mưu, hồ sơ mật | bảng ghim + chỉ đỏ, tài liệu, dấu mộc | `palette.paper` ấm, `callouts` đỏ, dust tắt | "archival photo, 1970s, grainy" |
| what-if thảm hoạ (giả tưởng) | đồng hồ T+, biểu đồ cảnh báo | `styleVersion: "v1"` hoặc `texts` note "Simulación" | "cinematic disaster, overcast" |
| lịch sử bí ẩn, cổ vật | bản đồ cổ, timeline | `palette.warn: "#D9A441"` | "museum lighting, dust in light beams" |

`style` chỉ được ghi đè: `palette, look, motions, transitions, texts, callouts, kinds, labels, captions, fonts, timing, sfx`. Ví dụ: `"style": { "palette": { "warn": "#7CFFB2" }, "look": { "dust": { "count": 60, "opacity": 0.25, "dir": "up" } } }`.
Đổi thêm giữa các tập: thứ tự/kiểu chuyển cảnh chủ đạo, vị trí title (top/center), module đồ hoạ chính, màu nhấn phụ – không đổi logo/font chính.

## 4b. Lưu ý rút ra từ tập Fosa đầy đủ
- **File thoại có thể đọc cả tên chương ở cuối** (v26, v31, v37, v41 của Fosa). Sau `align`, tìm `"capítulo"` trong `words.json`; thẻ chương phải gắn vào `"@Capítulo N"` ở cue đó, không đặt ở đầu cue sau.
- whisper `small` đôi khi nghe sai cả cue (chữ vô nghĩa, "Amara.org"): căn lại riêng cue đó `align --only=v08,v17 --noprompt --vad`. Số trong lời đọc whisper có thể viết bằng chữ số ("15" thay "quince") hoặc đổi từ ("allí"→"allá"): đổi anchor sang từ đứng cạnh; compile in danh sách mốc còn ước lượng, phải rỗng.
- Chữ trên ảnh sáng/ảnh tư liệu trắng-đen: dùng `pill`, `lower`, `note` (có nền tối), không dùng `title`/`quote`/`stamp` (chữ trần). `stamp` chỉ cho ≤ 12 ký tự (210px).
- `number` + `pill` cùng khung: đặt `pos` của number ở giữa ([0.5,0.58]) để không chạm nhãn dưới.
- Module đồ hoạ chừa ~250px phía trên nếu shot có `title`; đồ hoạ có thước bên phải (`depth-dive`) thì `title` đặt `pos: [0.36, 0.1]`.

## 5. Mẫu shot (copy rồi sửa)

```json
{ "id": "s04", "cue": "v07", "range": [0, 1], "kind": "still", "asset": "a05", "motion": "push", "transition": "zoom-in",
  "camera": [{ "at": "@Solo", "zoom": 1.18, "focal": [0.4, 0.55], "dur": 1.2 }],
  "texts": [{ "text": "26 de marzo de 2012", "style": "title", "at": "@veintiséis", "until": "@James-0.2" },
            { "text": "SOLO", "style": "pill-warn", "at": "@Solo", "until": "@James-0.2" },
            { "text": "James Cameron", "sub": "Director de Titanic y Avatar", "style": "lower", "at": "@James" }] }

{ "id": "s06", "cue": "v09", "range": ["@Presión-0.2", 1], "kind": "still", "asset": "a02", "motion": "push", "transition": "flash", "label": false,
  "texts": [{ "text": "Presión", "style": "stamp", "at": "@Presión" }],
  "shake": [{ "at": "@Presión", "amp": 16, "dur": 0.6 }], "sfxCues": [{ "id": "impact", "at": "@Presión" }] }

{ "id": "s07", "cue": "v10", "range": [0, 1], "kind": "graphic", "graphic": "presion", "bg": "a02", "bgDim": 0.6, "transition": "slide-left", "sfx": "whoosh",
  "params": { "start": "@Cada", "fondo": "@En el fondo", "ton": "@tonelada", "cm": "@centímetro", "una": "@uña" },
  "texts": [{ "text": "Cada 10 metros: +1 atmósfera", "style": "title", "at": "s+0.2", "until": "@En el fondo-0.2" }] }

{ "id": "s12", "cue": "v15", "range": [0, "@pero"], "kind": "clip", "asset": "c02", "clipFrom": 0, "rate": 0.8, "motion": "hold", "transition": "dissolve-fast",
  "callouts": [{ "type": "circle", "x": 0.62, "y": 0.4, "r": 0.05, "text": "aquí", "at": "@aquí" }] }
```
