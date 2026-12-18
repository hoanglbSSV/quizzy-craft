# Video Studio – HTML → MP4

Dựng video bằng HTML/CSS/JS rồi render tự động ra MP4 (Puppeteer + ffmpeg, đồng hồ ảo nên luôn mượt, không giật).

## Cài đặt (1 lần)

Cần: **Node.js ≥ 18**, **Chrome hoặc Edge**, **ffmpeg** (trong PATH).

```bash
npm install
```

## Repo gồm gì

| Thư mục | Nội dung |
|---|---|
| `quiz/` | Quiz trẻ em: `index.html` (3 emoji → lật thẻ), `zoom.html` (ảnh zoom A/B/C), `mixed/` (nhiều thể loại) |
| `videos/` | Dữ liệu từng video quiz (`quiz-data.js` là mẫu chuẩn) |
| `promo/` | Quảng cáo / TVC motion graphic: `xlink/`, `mobiwifi/` |
| `documentary/` | Engine dựng tập dài cho kênh The Impossible Hour (tập ở `scripts/impossible-hour/`) và kênh WeltKompass (tập ở `scripts/weltkompass/`, hướng dẫn trong skill `make-weltkompass`) |
| `labs/` | Dạng thử nghiệm, chưa hoàn thiện (xem `labs/README.md`) |
| `scripts/` | Kịch bản, danh sách thoại, brief từng video |
| `source/`, `images/`, `audio/`, `fonts/`, `brand/` | Nguồn thô, ảnh, thoại + nhạc, font, logo |
| `tools/` | `render.mjs` (render), `virtual-clock.js` (đồng hồ ảo), `voice-list.mjs`, `remove-bg.mjs`, `serve.mjs` |
| `out/` | Video và ảnh chụp thử (không đưa vào git) |

Video mp4/wav/mov và file nén không được đưa vào git (`.gitignore`): giữ trên máy hoặc lưu trữ riêng.

## Quy trình một video quiz

1. **Tạo dữ liệu**: copy `videos/quiz-data.js` thành `videos/video02.js`, sửa câu hỏi/emoji/đáp án.
2. **Bỏ ảnh** vào `images/` (PNG nền trong suốt, vuông, ≥ 800px) – tên file khớp trường `image`. Thiếu ảnh thì tự dùng emoji.
3. **Xem thử** trong trình duyệt: mở `quiz/index.html?data=videos/video02.js` (thêm `&format=landscape` để xem bản ngang).
4. **Kiểm tra bố cục nhanh** (vài giây, không render video):
   ```bash
   node tools/render.mjs --data=videos/video02.js --snap=1.5,6,10,40
   ```
   → ảnh PNG ở `out/snap_*.png`.
5. **Render**:
   ```bash
   node tools/render.mjs --data=videos/video02.js
   ```
   Ra `out/video02_shorts.mp4` (1080×1920, 60fps), `out/video02_landscape.mp4` (1920×1080, 60fps) và track SFX riêng `_sfx.wav`. Video 43s mất khoảng 4–5 phút mỗi định dạng.

Dạng khác dùng `--page`: zoom `--page=quiz/zoom.html`, mixed `--page=quiz/mixed/index.html`, quảng cáo `--page=promo/<ten>/index.html`, documentary `--page=documentary/index.html` (lệnh đầy đủ do `node documentary/tools/doc.mjs compile <episode.json>` in ra).

## Tuỳ chọn render

| Tuỳ chọn | Ý nghĩa |
|---|---|
| `--formats=shorts` | chỉ render 1 định dạng |
| `--limit=10` | chỉ render 10 giây đầu (test) |
| `--fast` | chụp JPEG, nhanh gấp ~2 lần, chất lượng hơi giảm (duyệt bản nháp) |
| `--no-sfx` / `--no-voice` / `--no-music` | bỏ từng lớp âm thanh khi ghép |
| `--audio-only` | chỉ dựng âm thanh để nghe thử (~10 giây) |
| `--crf=16` | chất lượng x264 (14 = rất nét, 20 = nhẹ hơn) |
| `--out=thu-muc` | thư mục xuất |

Render bị ngắt: chạy lại đúng lệnh, script tiếp tục từ đoạn dở. Biến môi trường: `CHROME_PATH`, `FFMPEG_PATH` nếu script không tự tìm thấy.

## Thoại + nhạc nền (tự động)

Khối `audio` cuối file dữ liệu (xem `videos/quiz-data.js`) khai báo nhạc nền và file thoại theo **cảnh** (`hook`, `q1..qN`, `a1..aN`, `outro`).
Khi render, script đặt thoại đúng giây bắt đầu của cảnh (+`delay`), trộn với SFX, nhạc nền tự **hạ nhỏ khi có thoại** (ducking), fade vào/ra, tự lặp/cắt cho vừa video. Thoại dài hơn cảnh thì script cảnh báo.
Chỉnh âm lượng: `music.volume`, `voiceVolume`, `sfxVolume` trong khối `audio`.

## Vì sao video luôn mượt?

Script không "quay màn hình". Nó **điều khiển đồng hồ của trang web** (`tools/virtual-clock.js`), tiến từng khung, chụp, rồi ghép bằng ffmpeg. Máy chậm chỉ làm render lâu hơn, không làm video giật. SFX dựng offline theo cùng đồng hồ nên khớp từng khung; hiệu ứng ngẫu nhiên dùng seed cố định.
