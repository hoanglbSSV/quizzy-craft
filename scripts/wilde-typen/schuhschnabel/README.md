# Wilde Typen · Der Schuhschnabel

Short tiếng Đức dài **36,16 giây**, dọc **1080 × 1920**, **30 fps**, gồm 16 cảnh từ ảnh chụp và clip thật. Bản dựng theo Quokka, với chữ trắng/vàng, cắt theo lời, phụ đề mềm và khung cận mặt lặp lại ở cuối.

- [Bản xem thử toàn tập có tiếng](http://localhost:5173/scripts/wilde-typen/review.html?episode=schuhschnabel)
- [MP4 xem thử 10 giây đầu](../../../out/wilde-typen/schuhschnabel/draft/schuhschnabel_portrait.mp4) · [Bản mix WAV](../../../out/wilde-typen/schuhschnabel/schuhschnabel_mix.wav)
- [Phụ đề tiếng Đức](../../../out/wilde-typen/schuhschnabel/schuhschnabel.de.srt)
- [Thumbnail PNG dọc 1080 × 1920](thumbnail/thumb-a.png) · [JPG dưới 2 MB](thumbnail/thumb-a.jpg) · [Kiểm chữ ở cỡ thu nhỏ](thumbnail/thumb-a_preview.png)
- [Kịch bản đính kèm](script-original.md) · [Lời đọc đã dựng](voice-list.md) · [Nguồn và giấy phép](sources.md)

Tiếng gõ mỏ thật mở video ngay 0:00, giọng Joerg vào ở 0:00,44. Nhạc nền *Dark Ambient Cinematic Drone Investigative Pulse Minimalist Tension* vào nhẹ dưới lời, với hai nhịp ngắt 0,4 giây trước *Das Verrückteste?* và *Ein Gentleman aus der Urzeit*. Tiếng gõ mỏ trở lại khoảng 0:27,38. Bản mix đo được **−13,5 LUFS**, đỉnh thực **−1,0 dBTP**.

Đoạn săn mồi dùng ảnh thật chụp lúc chim giữ cá. Ảnh cá phổi và cá sấu con có nhãn *Illustration*. Cảnh cúi đầu và gõ mỏ quay tại vườn thú, với con chim trong khung. Lời bình giới hạn hành vi chào người ở những cá thể đã quen với người chăm sóc.

## Xuất MP4

Chạy từ gốc repo.

```powershell
node scripts/wilde-typen/schuhschnabel/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/schuhschnabel/schuhschnabel.js --formats=portrait --fps=30 --out=out/wilde-typen/schuhschnabel --crf=18
```

Đầu ra là `out/wilde-typen/schuhschnabel/schuhschnabel_portrait.mp4`. Nếu quá trình xuất bị ngắt, chạy lại đúng lệnh render để tiếp tục.

## Dựng lại bản duyệt

```powershell
node scripts/wilde-typen/schuhschnabel/tools/build.mjs
node tools/render.mjs --page=documentary/index.html --data=out/wilde-typen/schuhschnabel/schuhschnabel.js --formats=portrait --fps=1 --out=out/wilde-typen/schuhschnabel --audio-only
node tools/serve.mjs --port=5173
```

Khi đổi lời đọc, dùng `node --env-file=.env scripts/wilde-typen/tools/generate-voice.mjs schuhschnabel` rồi chạy builder tập với `--align` để căn lại từ. Tạo lại thumbnail bằng lệnh sau.

```powershell
node tools/thumbnail.mjs scripts/wilde-typen/schuhschnabel/thumbnail/thumb-a.html --size=1080x1920
```
