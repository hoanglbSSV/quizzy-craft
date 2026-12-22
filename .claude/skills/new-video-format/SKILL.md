---
name: new-video-format
description: Chọn quy trình dựng trong repo khi brief video chưa rõ dạng, hoặc thiết kế một dạng HTML → MP4 mới theo hợp đồng render chung. Chuyển sang skill của mảng phù hợp hoặc mẫu thử nghiệm trong labs/.
argument-hint: <mô tả ý tưởng hoặc dán brief>
---

# Video mới: chọn mảng có sẵn hoặc dựng dạng mới

Người dùng nói tiếng Việt. Ngôn ngữ trong video theo brief (kênh quiz = tiếng Anh; quảng cáo = thường tiếng Việt; Impossible Hour = theo manifest; WeltKompass = tiếng Đức).

## Bước 0 – Chọn mảng (làm trước, ngắn gọn)
| Ý tưởng | Skill | Thư mục |
|---|---|---|
| Quiz trẻ em: đoán qua emoji, ảnh zoom A/B/C, hoặc nhiều thể loại xen kẽ | `make-quiz` | `quiz/`, dữ liệu `videos/` |
| Quảng cáo / TVC / launch video motion graphic (GSAP, VO, nhạc khớp phách) | `make-promo-motion` | `promo/<ten>/` |
| Tập dài của kênh The Impossible Hour (bí ẩn, âm mưu, what-if; từ kịch bản → danh sách thoại/tư liệu → video có đồ hoạ động) | `make-impossible-hour` | `documentary/`, `scripts/impossible-hour/` |
| Tập dài hoặc Short WeltKompass về địa lý, thiên nhiên và xã hội bằng tiếng Đức | `make-weltkompass` | `documentary/profiles/weltkompass/`, `scripts/weltkompass/` |
| Short động vật tiếng Đức của kênh Wilde Typen | `make-wilde-typen` | `scripts/wilde-typen/` |
| Short 9:16 (60fps) nghề nguy hiểm / sinh tồn / độ cao tiếng Đức của kênh Grenzgang Doku (`@GrenzgangDoku`) | `make-grenzgang-doku` | `grenzgang/`, `scripts/grenzgang-doku/` |
| Khớp một dạng thử nghiệm trong `labs/` (kể chuyện từ clip AI, music visualizer, MV, căn hộ, thiệp cưới, kinetic typography, bản đồ 3D, sổ tay PDF) | đọc `labs/README.md` rồi skill lưu trữ tương ứng trong `labs/_skills/` | `labs/<ten>/` |
| Không khớp cái nào | Bước 1 bên dưới | — |

Trả lời người dùng: **mảng gần nhất + skill + lý do + phần phải làm mới**; khớp rõ thì gọi luôn skill đó. Dạng trong `labs/` là demo chưa hoàn thiện: nói rõ điều này, và nếu người dùng muốn làm nghiêm túc thì đề xuất "nâng cấp lên mảng chính" (đưa ra khỏi `labs/`, viết lại skill trong `.claude/skills/`).

## Bước 1 – Làm rõ brief (hỏi tối đa 1 lượt, chỉ điều chặn việc)
Định dạng (Shorts 1080×1920 / ngang 1920×1080 / cả hai), thời lượng, fps (quiz 60, kể chuyện 24, quảng cáo/documentary 30), ngôn ngữ, có thoại/nhạc chưa, nguồn ảnh/clip, nơi đăng. Phần thiếu: tự điền mặc định và nêu trong báo cáo cuối.

## Bước 2 – Chọn kiến trúc trang
| Kiến trúc | Khi nào | Mẫu |
|---|---|---|
| **Hàm thuần của thời gian** `renderAt(t)` | Mặc định cho dạng mới: timeline tuyệt đối, clip/canvas, chụp nhanh mọi mốc | `documentary/player.js`, `promo/mobiwifi/app.js` |
| **GSAP master timeline (paused)** + seek | Motion graphic nhiều cảnh, easing phức tạp | `promo/xlink/`, `promo/mobiwifi/` |
| **Sequencer theo cảnh** (async `waitTo`/`later`, CSS animation) | Chuỗi cảnh lặp theo câu hỏi | `quiz/app.js`, `quiz/zoom-app.js`, `quiz/mixed/app.js` |
| **Trang in** → PDF | Không phải video | `labs/hue2026/` |

## Bước 3 – Hợp đồng với `tools/render.mjs` (bắt buộc)
Trang HTML nhận `?format=shorts|landscape&data=<file dữ liệu, tính từ gốc repo>`; `render.mjs` tiêm `tools/virtual-clock.js` trước mọi script (thay `setTimeout`, `setInterval`, `rAF`, `performance.now`, `Date.now`, `Math.random` có seed, tua CSS animation theo đồng hồ ảo). Trang phải đặt:

| Biến | Ý nghĩa |
|---|---|
| `window.QUIZ_DATA` | do file dữ liệu `<slug>.js` đặt; `QUIZ_DATA.audio` = cấu hình âm thanh |
| `window.__quizReady` | Promise: font + ảnh/clip đã tải xong (dùng `document.fonts.load(...)` rõ từng font) |
| `window.__quizTotalSeconds` | tổng thời lượng (giây) |
| `window.__quizTimeline` | `[{id, start}]` – mốc cảnh; `audio.voice[].scene` tham chiếu `id` này |
| `window.__quizPlay()` | bắt đầu (đồng hồ ảo đang ở 0) |
| `window.__quizAudio()` | trả base64 WAV của SFX dựng offline (`OfflineAudioContext`), hoặc null |
| `window.__snapTo(ms)` (tuỳ chọn) | nhảy thẳng tới mốc để `--snap` nhanh; nếu thiếu, snap chạy tuần tự |
| `window.__RENDER` | true khi đang render → tắt thanh điều khiển/auto-play |

Tên hook có chữ `quiz` vì lịch sử; giữ nguyên cho mọi dạng.

Quy tắc xác định (vi phạm = video giật hoặc 2 định dạng lệch nhau): không `fetch`, không `Date`/`Math.random` ngoài đồng hồ ảo, không `<video>.play()`/`<audio>` (seek video bằng `currentTime` rồi chờ `seeked`), không CSS animation theo thời gian thật. Mọi chờ đợi đi qua timer ảo; canvas vẽ trong `rAF`/`renderAt(t)`.

Âm thanh: SFX tổng hợp trong `__quizAudio` (oscillator + noise có seed). Thoại + nhạc khai báo trong `QUIZ_DATA.audio`; `render.mjs` tự trộn SFX + thoại + nhạc có ducking, chuẩn hoá `targetLufs`, limiter.

```js
audio: {
  sfxVolume: 0.55, voiceVolume: 1, targetLufs: -15,
  music: { file: 'audio/<x>.mp3', volume: 0.3, fadeIn: 0.8, fadeOut: 2.5, start: 0, filter: '<ffmpeg af tuỳ chọn>' },
  duck:  { threshold: 0.04, ratio: 2.5, attack: 40, release: 600 },
  voice: [{ scene: '<id trong __quizTimeline>', file: 'audio/<x>.mp3', delay: 0.1, volume: 1 }]
}
```

## Bước 4 – Quy trình tạo
1. **Thư mục**: dạng mới thuộc mảng chính → đặt cạnh mảng đó (`quiz/<dạng>/`, `promo/<ten>/`); dạng thử nghiệm → `labs/<ten>/`. Trang ở thư mục con 2 cấp dùng `'../../' + path` (hoặc `<base href>`) để tới `images/`, `audio/`, `fonts/`, dữ liệu. `render.mjs` băm cả thư mục trang để quyết định render tiếp hay làm lại.
2. **Tài liệu** ở `scripts/<ten>/` (kịch bản, danh sách thoại, brief style); ảnh `images/<ten>/`, thoại/nhạc `audio/<ten>/`, nguồn thô `source/<ten>/`.
3. **Thoại**: danh sách file (id, câu chữ, cảnh) cho người thu; có file thì đo `ffprobe`, đặt mốc, kiểm không tràn cảnh. Công cụ: `tools/voice-list.mjs` (quiz), `promo/xlink/tools/vo-durations.mjs`, `promo/mobiwifi/tools/fit-voice.mjs`, `documentary/tools/doc.mjs compile`.
4. **Nhạc**: timeline đổi độ dài/nhịp → dựng lại nhạc khớp (mẫu `promo/mobiwifi/tools/build-music.mjs`, `scripts/impossible-hour/fosa-marianas/build-bed.mjs`).
5. **Chụp thử TRƯỚC render** (luôn): `node tools/render.mjs --page=<trang> --data=<dữ liệu> --fps=<fps> --formats=<f> --snap=<s1,s2,...>`. Mốc: ~0.8s sau đầu cảnh, giữa cảnh, chuyển cảnh, cảnh cuối. Soát chữ tràn, chồng lấp, đáy 380px của Shorts, lệch giữa 2 định dạng. Xoá `out/snap_*.png` khi xong.
6. **Nghe thử**: `--audio-only` → `out/<slug>_mix.wav`; `ffmpeg -af volumedetect`.
7. **Render đầy đủ: người dùng tự chạy** – AI chỉ đưa lệnh, không tự render toàn bộ. AI chỉ nháp đoạn ngắn `--limit=8 --fast` khi cần; bị ngắt thì chạy lại đúng lệnh.
8. Sửa code dùng chung (`tools/*`, `quiz/style.css`, engine `documentary/`) → chụp lại video mẫu của các mảng bị ảnh hưởng.

## Bước 5 – Báo cáo (ngắn, tiếng Việt)
File đã tạo + thời lượng; điều tự suy ra / cần xác nhận; việc người dùng cần chuẩn bị (ảnh, thoại, nhạc); lệnh snap & render; metadata YouTube nếu đăng.

## Bước 6 – Lưu lại để tái dùng
Dạng mới làm nghiêm túc và hoàn thiện → tạo/cập nhật skill trong `.claude/skills/` (quy trình + schema + lệnh + lỗi hay gặp), thêm dòng vào bảng Bước 0 và bảng trong `CLAUDE.md`. Còn là thử nghiệm → để trong `labs/` (skill, nếu có, đặt ở `labs/_skills/`) và thêm một dòng vào `labs/README.md`. Đừng chép nội dung dạng vào `CLAUDE.md`.

## Lưu ý chung
- Không hứa chuyện bản quyền; ảnh nhân vật game → ảnh tự chụp / ghi nguồn / "fan-made, not affiliated".
- Không bịa thông tin game/sản phẩm; không chắc thì hỏi hoặc ghi "cần kiểm tra".
- Windows 10: tránh emoji Unicode ≥ 13. Font dùng file cục bộ (không tải mạng khi render).
