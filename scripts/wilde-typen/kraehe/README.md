# Wilde Typen · Short 03 · Die Krähe

Short tiếng Đức **86,05 giây**, 1080×1920, 30 fps. Giọng Alexander, 36 cảnh, 62 cụm phụ đề và 21 hiệu ứng âm thanh. [Kịch bản người dùng](script-original.md), [lời thu theo cue](voice-list.md), [nguồn dữ kiện](sources.md) và [gói đăng](youtube-metadata.md).

Mở bằng cảnh quạ nhìn sát máy, chuyển qua thí nghiệm mặt nạ ở Seattle, cách quạ dùng ô tô ở Sendai và những vật nhỏ tại chỗ cho ăn. Emoji mắt, mặt nạ, còi báo động và đèn giao thông xuất hiện cùng từ khóa. Các cảnh minh họa được gắn nhãn tiếng Đức. Tiếng quạ ở “Großalarm” là bản thu thật.

## Thumbnail và credit

- [A · DIE MAFIA DER NATUR!](thumbnail/thumb-a.png) dùng ảnh của Marie-Lan Taÿ Pamart. [B · GESICHT GEMERKT!](thumbnail/thumb-b.png) dùng ảnh của Alexis Lours. Huy hiệu dùng ảnh quạ cất cánh của D. Gordon E. Robertson.
- Ảnh Commons được cắt khung và chỉnh sáng khi dựng. Tác giả, giấy phép và trang gốc nằm trong [sổ ảnh](../../../source/documentary/kraehe/commons-index.json). [Video Pixabay](../../../images/documentary/kraehe/broll/sources.txt)
- Tiếng quạ Mỹ của U.S. Geological Survey, rút ngắn và lọc dải tần. [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Corvus_brachyrhynchos_call.ogg)
- Nhạc nền “Sneaky Mischief” của backgroundmusicmaster (Pixabay Music). Giọng tổng hợp Alexander – Deep TV Narrator (ElevenLabs).

## Dựng và xuất

Đã rà khung hình cả 36 cảnh và cả hai thumbnail ở cỡ 135×240 và 68×120. Bản mix đạt −13,8 LUFS, đỉnh −1,1 dBTP. Đoạn mở đầu 10 giây ở `out/wilde-typen/kraehe/draft/kraehe_portrait.mp4`.

```powershell
node scripts/wilde-typen/kraehe/tools/build.mjs
node tools/thumbnail.mjs scripts/wilde-typen/kraehe/thumbnail/thumb-a.html scripts/wilde-typen/kraehe/thumbnail/thumb-b.html --size=1080x1920
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/kraehe/kraehe.js --formats=portrait --fps=30 --out=out/wilde-typen/kraehe --crf=18
```

Nếu thiếu MP4 tư liệu, chạy `node --env-file=.env documentary/tools/pixabay.mjs fetch scripts/wilde-typen/kraehe/episode.json --portrait`. Nếu đổi VO, chạy `node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs kraehe`, rồi chạy lại `build.mjs --align`.
