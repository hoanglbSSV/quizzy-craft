# Reference: engine `documentary/` (schema + mở rộng)

Schema gốc (asset, voice, music, captions, sources): `scripts/documentary/episode-brief-template.md`. File này ghi **mọi trường của shot** và phần mở rộng. Liệt kê preset có sẵn: `node documentary/tools/doc.mjs catalog <episode.json>`.

## Luồng dữ liệu
`episode.json` (+ `words.json` từ `align`, + `graphics/*.js`) → `doc.mjs compile` (đọc profile + `style` của tập, ffprobe đo VO/clip, đổi mốc `"@từ"` thành giây, kiểm ID) → `out/documentary/<id>/<id>.js` (sinh tự động) → `documentary/index.html?data=…` (nạp dữ liệu + module đồ hoạ + `player.js`) → `tools/render.mjs`.
Xem trực tiếp: `node tools/serve.mjs` rồi mở `http://localhost:5173/documentary/index.html?data=out/documentary/<id>/<id>.js` (thanh tua, `&t=giây`).

## Lệnh `doc.mjs`
| Lệnh | Làm gì |
|---|---|
| `check <ep>` [`--final`] | kiểm file/ID/range; preview cho phép thiếu file |
| `align <ep>` [`--force`] [`--model=small`] | faster-whisper (Python, `py -3.11` hoặc `DOC_PYTHON`) → `words.json` cạnh manifest; chỉ căn cue có file đổi; lời đọc chuẩn đưa vào prompt nên số viết bằng chữ vẫn khớp |
| `compile <ep>` [`--final`] [`--shots=…`] | xuất dữ liệu + in lịch + lệnh chụp/âm thanh/render; in danh sách mốc còn ước lượng |
| `lists <ep>` | sinh `voice-list.md` + `assets.md` cạnh manifest (từ `voice[]`, `assets{}` – trường `brief/search/prompt/motionPrompt/direction`, `visualStyle`, `voiceDirection`) |
| `catalog <ep>` | liệt kê kind/motion/transition/sfx của profile |

## Mốc thời gian (dùng được ở `range`, `texts[].at/until`, `callouts[].at/until`, `camera[].at`, `shake[].at`, `flashAt`, `sfxCues[].at`, mọi giá trị trong `params`)
- `"@từ"` / `"@cụm từ"` – lúc giọng đọc bắt đầu từ đó trong cue của shot (so khớp bỏ dấu, không phân biệt hoa thường). `"@từ#2"` lần xuất hiện thứ 2, `"@từ>"` cuối từ, `"@từ+0.3"` / `"@từ-0.2"` lệch giây.
- Chưa có `words.json` (hoặc whisper nghe khác chữ): ước lượng theo vị trí ký tự, compile in danh sách để sửa.
- `"%0.4"` hoặc số 0..1 – phần trăm file VO của cue (số trần chỉ dùng ở các trường cũ: `range`, `items[].at`, `markers[].at`, `route.at`).
- `"s+1.5"` – giây tính từ đầu shot (không dùng cho `range`).

## Shot – trường chung
`id, cue, range, kind, motion, transition, sfx, sfxOffset, sfxGain, label (chuỗi | false), focalPoint, sourceIds, showCredit` (như cũ) và:

| Trường | Kiểu | Ghi chú |
|---|---|---|
| `texts` | `[{text, sub?, style, at?, until?, pos?, color?}]` | `style`: `title` (trên, lớn, IN HOA) · `subtitle` · `kicker` (nhỏ, giãn chữ, màu nhấn) · `pill` / `pill-warn` / `pill-ink` (nhãn bo góc, dưới) · `stamp` (chữ cực lớn giữa khung, cho từ chốt) · `number` (số lớn tự đếm lên từ 0 tới số trong `text`, vd "≈ 10.935 m") · `lower` (tên người + chức danh trái dưới) · `quote` · `note` (chú thích nhỏ trái dưới: "Ilustración · cifra aproximada"). `pos`: `top|top2|center|bottom|lower|bottomleft` hoặc `[x,y]` (0..1 khung, tâm). `color`: `accent|warn|ink|muted`. Không có `until` → giữ tới hết shot. |
| `callouts` | `[{type, x, y, r?, w?, h?, to?, text?, at?, until?, color?, space?}]` | `type`: `circle` (r = phần của chiều rộng ảnh) · `box`/`bracket` (w,h) · `arrow`/`line` (từ x,y tới `to`) · `dot` (chấm nháy) · `label`. Vẽ dần 0.6s; nhãn bật sau. Toạ độ trong **ảnh** với still/map/clip (bám camera), trong **khung** với loại khác (`space` để ép). |
| `camera` | `[{at, zoom, focal:[x,y], dur?, ease?}]` | still/map/clip: đẩy/kéo tới chi tiết đúng lúc nói, nhân trên `motion`. |
| `shake` | `[{at, amp?, dur?}]` | rung khung tắt dần (từ chốt, va chạm). |
| `flashAt` | `"@từ"` hoặc mảng | chớp sáng 0.35s. Độ sáng: `look.flash` (mặc định 0.85). |
| `sfxCues` | `[{id, at, gain?}]` | SFX phụ trong shot, cùng bộ lọc `sfxMinGap`. |

## Các `kind`
| kind | Trường riêng |
|---|---|
| `still` | `asset`, `motion`, `focalPoint`, `markers`, `route` (+ texts/callouts/camera) |
| `clip` | `asset` video (`.mp4/.webm/.mov/.m4v`), `clipFrom` (giây trong clip), `rate` (0.5–1.5; < 1 = chậm lại cho đủ shot), `loop`; seek từng khung (không play), giữ khung cuối nếu clip ngắn hơn shot (compile cảnh báo). Có `motion`/`camera`/`callouts` như still. |
| `graphic` | `graphic` (tên module), `params` (mốc `"@từ"` tự đổi thành giây), `bg` (asset ảnh nền tuỳ chọn) + `bgDim` (0..1, mặc định 0.55). Module: `documentary/graphics/README.md`. |
| `document` | `asset`, `region [x,y,w,h]`, `highlight` |
| `timeline` | `items[{date,label,text,at}]` (≤ 6), `asset` nền |
| `chapter` | `title`, `kicker`, `subtitle`, `asset` |
| `map` | `asset`, `markers[{x,y,label,at}]`, `route{points,at}` |

## Profile v2 (`documentary/profiles/the-impossible-hour/v2.json`) – preset hiện có
- motion: `hold, slow-push, slow-pull, slow-pan` (nhịp chậm cũ) · `push, pull, drift-left, drift-right, rise, sink` (nhanh hơn, zoom 12%)
- transition: `cut, dissolve-slow (1.8), dissolve-soft (1.2), dip-black (2.0)` · `dissolve-fast (0.5), slide-left, slide-up (đẩy khung), flash (chớp trắng cắt), zoom-in`
- sfx (tổng hợp, không cần file): `tick, low-drone, soft-whoosh, paper` · `whoosh, impact, pop, riser, tick-soft`
- look: `vignette`, `grain` (chỉ khi có overlays), `dust {count, opacity, color "r,g,b", dir "up|down"}` (bụi trôi toàn khung, tắt nếu không đặt), `flash`
Thêm preset không cần code: sửa JSON profile (motion `{zoom:[z0,z1], from:[dx,dy], to:[dx,dy], ease}`; transition `{type: cut|dissolve|dip|slide|flash|zoom, duration, ease, dir}`; sfx `{gain, steps:[{noise|tone}]}`). Chỉ **thêm** preset vào profile đang dùng; đổi giá trị preset cũ = đổi tập cũ → tạo styleVersion mới.

## Ghi đè theo tập: `style`
`"style": { "palette": {...}, "look": {...}, "motions": {...}, "transitions": {...}, ... }` deep-merge lên profile chỉ cho tập đó (khoá cho phép: `palette, look, motions, transitions, texts, callouts, kinds, labels, captions, fonts, timing, sfx`). Dùng để mỗi tập có biến tấu riêng mà không tạo profile mới.

## Thêm loại cảnh mới (hiếm khi cần – ưu tiên module `graphic`)
`doc.mjs`: thêm vào `KINDS`, validate, đưa dữ liệu vào shot. `player.js`: dựng DOM trong `layers = D.shots.map(...)`, cập nhật trong `updateLayer` (hàm thuần theo t). CSS trong `player.css` dùng biến màu profile. Cập nhật bảng trên + `_gfx-gallery`.

## Giới hạn đã biết
- Chỉ ngang 1920×1080. Phụ đề `cue` chia theo ký tự (muốn sát từ: sinh SRT từ `words.json` – chưa làm).
- Clip: nhiều clip nặng làm render chậm (mỗi khung chờ seek); nên ≤ 10 clip/tập, 720p–1080p, H.264.
- `render.mjs` không băm file audio: đổi nhạc cùng tên → xoá `out/documentary/<id>/*.parts-*`.
- Đổi preset nhạc giữa tập chưa có (dùng file nhạc dựng sẵn như `fosa-marianas/build-bed.mjs`; tập ngắn cắt từ bed dài dùng `music.start`).
- `rights` của nhạc chỉ ghi lại điều người dùng khai.
