# Wilde Typen · Short 04 · Der Delfin

Short tiếng Đức **84,98 giây**, 1080×1920, 30 fps. Giọng Alexander, 31 cảnh, 58 cụm phụ đề và 19 hiệu ứng âm thanh. [Kịch bản người dùng](script-original.md), [lời thu theo cue](voice-list.md), [nguồn dữ kiện](sources.md) và [gói đăng](youtube-metadata.md).

Mở bằng màn “PR-Agentur”, rồi tới nụ cười thường trực, tiếng huýt nhận dạng, cảnh cá nóc và nguy cơ từ cá mập. Thẻ nhạc, emoji và cú ngắt nhạc được đặt theo lời. Tiếng huýt là hiệu ứng minh họa. Cảnh cá heo và cá nóc được dựng từ các tư liệu riêng, mang nhãn “Illustration”.

## Thumbnail và credit

- [A · GAR NICHT SO LIEB!](thumbnail/thumb-a.png) dùng ảnh của Warren Garst. [B · EIN PFIFF, EIN NAME](thumbnail/thumb-b.png) dùng ảnh từ NOAA Photo Library. Huy hiệu dùng ảnh cá nóc phồng của Dotun55.
- Ảnh Commons được cắt khung và chỉnh sáng khi dựng. Tác giả, giấy phép và trang gốc nằm trong [sổ ảnh](../../../source/documentary/delfin/commons-index.json). [Video Pixabay](../../../images/documentary/delfin/broll/sources.txt)
- Nhạc nền “Sneaky Mischief” của backgroundmusicmaster (Pixabay Music). Giọng tổng hợp Alexander – Deep TV Narrator (ElevenLabs).

## Dựng và xuất

Đã rà khung hình cả 31 cảnh và cả hai thumbnail ở cỡ 135×240 và 68×120. Bản mix đạt −14,1 LUFS, đỉnh −1,1 dBTP. Đoạn mở đầu 10 giây ở `out/wilde-typen/delfin/draft/delfin_portrait.mp4`.

```powershell
node scripts/wilde-typen/delfin/tools/build.mjs
node tools/thumbnail.mjs scripts/wilde-typen/delfin/thumbnail/thumb-a.html scripts/wilde-typen/delfin/thumbnail/thumb-b.html --size=1080x1920
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/delfin/delfin.js --formats=portrait --fps=30 --out=out/wilde-typen/delfin --crf=18
```

Nếu thiếu MP4 tư liệu, chạy `node --env-file=.env documentary/tools/pixabay.mjs fetch scripts/wilde-typen/delfin/episode.json --portrait`. Nếu đổi VO, chạy `node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs delfin`, rồi chạy lại `build.mjs --align`.
