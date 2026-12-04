---
name: make-story-clip-video
description: Làm video KỂ CHUYỆN/bình luận từ ảnh + clip AI có sẵn (mẫu "What If Minecraft Came to Life?": ảnh game → clip ngoài đời, thẻ tên nhân vật, so sánh 2 khung, nhãn chữ, lời dẫn, SFX tổng hợp, nhạc cắt khớp). Dùng khi người dùng có clip ngắn (5–10s mỗi cái) + ảnh nguồn và muốn dựng thành video 2–3 phút ngang và/hoặc Shorts 58s, không có đáp án/timer.
argument-hint: <chủ đề + danh sách clip/ảnh nguồn + ý lời dẫn>
---

# Video kể chuyện từ clip AI (labs/story-clip/)

Nội dung hiển thị: tiếng Anh (kênh trẻ em), 24fps (khớp footage). Quy ước chung: skill `new-video-format`.

## Có gì sẵn
- Trang: `labs/story-clip/index.html`, `labs/story-clip/app.js`, `labs/story-clip/style.css`, `labs/story-clip/fonts.css`. Kiến trúc: **hàm thuần của thời gian** `frame(t)`: clip MP4 seek tới đúng khung rồi vẽ lên canvas; có `__snapTo` nên chụp thử rất nhanh.
- Dữ liệu mẫu (copy, không sửa): `labs/story-clip/videos/minecraft-real-world.js`. Chú thích đầu file ghi mốc sự kiện đã đo trong từng clip.
- Nguồn: `source/video 3/image/*.png` (ảnh gốc) + `source/video 3/video/*.mp4` (clip 640×360, ~10s). Thoại `audio/video 3/`. Nhạc gốc `audio/u_z2x0wum3cm-minecraft-run-music-394978.mp3`.
- Kịch bản/style/danh sách thoại/thumbnail/bài đăng: `scripts/minecraft-real-world/` (`...-3min.md`, `-style.md`, `-voice-list.md`, `-thumbnail-prompts.md`, `-youtube-publish.md`).
- Công cụ: `labs/story-clip/tools/vo-timing.mjs` (đo thoại → `labs/story-clip/vo-timing.js`, `window.V3_VO`, dùng cho phụ đề burn-in), `labs/story-clip/tools/build-music.mjs` (cắt/nối nhạc khớp timeline).

## Schema dữ liệu (mỗi định dạng `landscape` / `shorts` một khối, timeline TUYỆT ĐỐI theo giây)
```js
window.QUIZ_DATA = { title, clips: {key:{video,image,name,color}}, landscape: L, shorts: Sh };
L = { total, voice:[{id, at, volume?}], shots:[…], labels:[…], wipes:[{t,d}], flashes:[{t,d,peak,color?}], sfx:[{t,n,d?,g?}], audio:{…} }
```
- `shots[]` `{t0,t1,kind,...}`, các kind: `frame` (clip phát từ `from` hoặc đứng ở `at`, `push:[k0,k1]` + `org:[x,y]` = zoom máy ảo nhẹ 3–6%), `card` (thẻ tên nhân vật: `char`, `bg:{clip,at}`, `name`, `tag`, `center`, `sil`), `compare` (ảnh game cạnh khung clip), `duo` (hai nhân vật), `grid5` (lưới 5 ảnh kết). Shorts thêm `panel: 'wide'|'t43'`, `cw`, `cx` (đường cong tâm crop theo thời gian), `bgx`, `char`, `noPop`, `tag`.
- `labels[]` chữ lớn: `{t0,t1,text,sub?,align?,x?,y,size,color}`; mỗi caption 3–6 từ.
- `sfx[]` tên có sẵn: `boom, pixel, pop, whoosh, shimmer, sparkle, chime, clink, thud, step, paw, splash, confetti, wing, swell, bed-wind, bed-water, bed-garden, bed-city, bed-forest, bed-leaves` (`bed-*` = nền môi trường, cần `d`). Thêm tiếng mới = viết thêm trong `__quizAudio` ở `labs/story-clip/app.js` (OfflineAudioContext, noise có seed).
- `audio`: `music {file, volume 0.3, fadeIn, fadeOut, filter}`, `duck`, `targetLufs -15`, `sfxVolume 0.55`. `filter` có thể là biểu thức `volume=…` để lùi nhạc ở câu quan trọng.
- Thoại: mỗi `voice[].id` ↔ file `audio/video 3/<id>.mp3`; `at` = giây bắt đầu trên timeline; phụ đề tự chia chunk theo `vo-timing.js`.

## Nhịp chương (mẫu: 5 nhân vật × ~30s, hook 11s, kết 14s)
1. 4–5s thẻ giới thiệu (ảnh gốc + tên) → 2. ~10s xem clip nguyên tốc độ → 3. 5–6s so sánh game vs ngoài đời → 4. 8–13s bình luận bằng 2–3 khung dừng/chi tiết. Hook = montage khoảnh khắc ngắn; kết = montage → lưới ảnh → khung đẹp + tắt dần. Footage chỉ ~50s nên **đừng lặp nguyên clip 10s**: cắt, đứng hình, zoom nhẹ. Nguồn 360p: ưu tiên khung rộng, tránh crop sát rồi phóng to.
Shorts: nguồn 16:9, crop phủ 9:16 chỉ giữ ~31,6% bề rộng → dùng hai bố cục `wide` (khung rộng ở giữa) và `t43` (crop 4:3 theo `cx`), chừa đáy 380px.

## Quy trình
1. **Đọc brief + liệt kê nguồn**: clip nào, dài bao nhiêu (`ffprobe`), sự kiện chính ở giây nào (xem từng clip bằng snap hoặc khung ffmpeg). Ghi mốc vào chú thích đầu file dữ liệu.
2. **Viết kịch bản + danh sách thoại** vào `scripts/<ten>/` (mỗi file thoại một dòng, id kiểu `l01-hook`, `s02-steve`); kèm style (bảng màu nhận diện từng nhân vật, font, mật độ chữ).
3. **Dựng `videos/<slug>.js`**: viết `shots` theo nhịp chương, `labels`, `wipes` tại mọi điểm cắt, `sfx` theo mốc sự kiện clip, `voice[].at`. Nếu cần thêm kiểu shot mới → sửa `KINDS` trong `labs/story-clip/app.js` và CSS cho cả `.land` lẫn `.port`; sau đó chụp lại video mẫu cũ để chắc không hỏng.
4. **Thoại có rồi**: bỏ file vào `audio/video 3/` (hoặc thư mục mới, nhớ sửa đường dẫn trong `vo-timing.mjs`) → `node labs/story-clip/tools/vo-timing.mjs`. Tên file lệch kịch bản thì thêm vào `ALIAS`; heuristic nhầm ranh giới câu thì ghi tay `BREAKS`. Đặt lại `voice[].at` cho khớp, thoại không tràn sang chương sau.
5. **Nhạc**: đổi tổng thời lượng → sửa `JOBS` (đoạn cắt `[bắt đầu, kết thúc]`, crossfade 1.5s) trong `build-music.mjs` rồi `node labs/story-clip/tools/build-music.mjs` → `music-landscape.mp3` / `music-shorts.mp3`. Đoạn lắng cho cảnh cảm xúc, đoạn full cho kết.
6. **Chụp thử (nhanh, luôn)**:
   `node tools/render.mjs --page=labs/story-clip/index.html --data=videos/<slug>.js --fps=24 --formats=landscape --snap=20,48.8`
   Mốc: mỗi `card`, mỗi `compare`, mỗi điểm label, cuối hook, grid kết, khung cuối. Chữ tràn/chồng, vùng an toàn Shorts. Xoá `out/snap_*.png` sau đó.
7. **Nghe thử**: `--audio-only` → `out/<slug>_mix.wav`.
8. **Render (người dùng tự chạy)**: `node tools/render.mjs --page=labs/story-clip/index.html --data=videos/<slug>.js --fps=24 --formats=landscape` (và `shorts`).

## Lỗi hay gặp
- `<video>` phải seek rồi chờ `seeked`; không gọi `.play()`. Clip phải cùng fps 24 với `FPS` trong `app.js`.
- `labels` chồng nhau cùng thời điểm → đổi `y`.
- Thoại `at` + độ dài vượt `at` của thoại kế → render in `!` tràn cảnh.
- Tổng `total` ≠ thời lượng nhạc/shot cuối → đuôi đen hoặc nhạc cụt; `flashes` cuối (`t = total`, màu `#000`) tạo tắt dần.
- Không hứa bản quyền: ghi "FAN-MADE AI REIMAGINING" trên màn hình cuối và trong mô tả.

## Báo cáo cuối
File tạo, thời lượng từng định dạng, mốc cần xác nhận, danh sách thoại cần thu, lệnh snap/render, metadata YouTube + prompt thumbnail (mẫu trong `scripts/minecraft-real-world/`).
