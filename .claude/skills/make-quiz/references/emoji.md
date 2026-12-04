# Dạng emoji: 3 emoji gợi ý → lật thẻ đáp án (`quiz/index.html`)

Trang: `quiz/index.html` + `quiz/app.js` + `quiz/style.css` (trang dùng `<base href="../">`, nên mọi đường dẫn trong dữ liệu tính từ gốc repo). Mẫu chuẩn: `videos/quiz-data.js` (không sửa). Render mặc định ra cả `shorts` (1080×1920) và `landscape` (1920×1080), 60fps.

Cảnh: Hook → (Câu hỏi 3 emoji + đếm ngược → Đáp án lật thẻ) × N → Outro.

## Dữ liệu `videos/<slug>.js`
```js
window.QUIZ_DATA = {
  title: ["GUESS THE", "ROBLOX", "CHARACTER!"],     // tối đa 3 dòng, mỗi dòng ≤ ~10 ký tự IN HOA (dài hơn tự thu nhỏ)
  hookSub: "Can you guess them in 5 seconds?",      // số giây phải khớp thời gian suy nghĩ thực tế
  hookEmojis: ["🎮","🐶","🐱","🐉","🦄"],            // ≤ 5 emoji
  timing: { hook: 3, outro: 6 },
  questions: [{
    level: 1, difficulty: "Easy",                   // level 1-4: màu badge + tíc tắc dồn dập hơn theo level
    emojis: ["🐶","🦴","👑"],                       // ĐÚNG 3 emoji (4 sẽ tràn khung)
    prompt: "Which Adopt Me pet is this?",          // ≤ 2 dòng, LUÔN nêu tên game
    answer: "Dog", answerEmoji: "🐶",              // MỘT đáp án; emoji dự phòng khi chưa có ảnh
    image: "images/dog.png",                        // thiếu file thì tự dùng answerEmoji
    answerSfx: "applause",                          // tuỳ chọn; mặc định "tada"; "applause" cho câu cuối
    questionSeconds: 5, answerSeconds: 3            // quy ước: 5s/3s (câu cuối khó 6s/4s)
  }],
  outro: { title: "HOW MANY DID YOU GET RIGHT?", sub: "Comment your score! 👇", cta: "Subscribe for more Roblox Quizzes!" }
};
```
- Emoji phải gợi đúng đáp án (vd 🌑🐉 → Shadow Dragon); đáp án có phiên bản (Neon/Mega) thì thêm gợi ý phiên bản.
- Độ khó Easy → Medium → Hard → Expert. Tên ảnh `images/<ten-dap-an-kebab>.png`.
- Tổng = hook + Σ(questionSeconds + answerSeconds) + outro.
- Đã kiểm thử với **4 câu**. Nhiều hơn (> 4 dọc, > 8 ngang) có thể làm Outro tràn → bắt buộc chụp thử và chỉnh `.tiles`, `.tile` trong `quiz/style.css`.

## Âm thanh
Khối `audio` cuối file (mẫu trong `videos/quiz-data.js`): `music` (volume 0.4, fadeIn 0.6, fadeOut 2.5) và `voice: [{scene, file, delay}]`.
- `scene` = `hook`, `q1..qN`, `a1..aN`, `outro` (mốc tự tính, không gõ cứng giây). `delay`: hook 0.1, câu hỏi 0.1, đáp án 0.8 (sau khi thẻ lật + ding), outro 0.3.
- Ghép tên file với cảnh (Q1→q1, A2→a2, Last/Outro→outro); file nào không khớp → liệt kê để hỏi.
- Đo bằng `ffprobe`: thoại phải gọn trong cảnh (~5s hỏi, ~3s đáp, trừ `delay`).

## Chụp thử
`node tools/render.mjs --data=videos/<slug>.js --snap=<giây,...>` (trang mặc định là `quiz/index.html`). Mốc: 1.5 (hook), ~1s trước khi hết giờ mỗi câu, giữa mỗi đáp án, 1.5s sau khi Outro bắt đầu. Câu i bắt đầu tại `hook + Σ(các câu trước)`; đáp án bắt đầu sau `questionSeconds`. Xem cả `snap_shorts_*` và `snap_landscape_*`.

## Render (người dùng tự chạy, ~5 phút/định dạng)
`node tools/render.mjs --data=videos/<slug>.js` → `out/<slug>_shorts.mp4`, `out/<slug>_landscape.mp4` (+ `_sfx.wav` riêng để mix lại).

## Thêm kiểu câu mới (sửa code)
Thêm vào `quiz/app.js` (`questionScene`/`answerScene`, chọn theo trường `type`, mặc định giữ hành vi cũ) và CSS trong `quiz/style.css` cho cả dọc lẫn ngang (`.land`). Giữ render xác định: chờ qua `waitTo`/`later`, hiệu ứng bằng CSS animation hoặc canvas trong vòng `requestAnimationFrame` sẵn có, âm thanh mới thêm vào `sfx` (WebAudio, tự dựng offline). Sau đó chụp lại `videos/quiz-data.js` để chắc mẫu không hỏng. Lưu ý `quiz/style.css` cũng được `quiz/zoom.html` dùng → chụp lại cả dạng zoom.
