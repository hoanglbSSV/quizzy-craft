# Danh sách thoại cần thu

Đặt tất cả file MP3 vào thư mục `audio/video 2/` (đúng tên file như bảng). Mỗi file là **một câu/đoạn riêng**, thu liền mạch, cắt khoảng lặng thừa ở đầu và cuối.

Giới hạn độ dài (đo bằng `ffprobe`; script render cũng cảnh báo `!` nếu thoại tràn sang cảnh sau):

- `qNN.mp3` (lời hỏi): **≤ 2,0 giây** (bắt đầu 0,1s sau khi cảnh hiện).
- `aNN.mp3` (đáp án): **≤ 4,0 giây** (bắt đầu 0,8s sau khi cảnh đáp án hiện; ở bản Shorts là 0,6s và cảnh chỉ dài 4s nên **≤ 3,3 giây**).
- `hook1–4`: hook1 ≤ 4,8s, hook2 ≤ 4,8s, hook3 ≤ 5,8s, hook4 ≤ 3,8s.
- `round2–5`: ≤ 4,5s. `outro1` ≤ 4,8s, `outro2` ≤ 6,8s, `outro3` ≤ 7,8s.
- `short-hook.mp3` ≤ 4,8s, `short-outro.mp3` ≤ 4,8s.
- Không tăng tốc giọng để chạy cho kịp; nếu quá dài hãy rút lời.

Giọng: vui, rõ, nhịp vừa phải, phù hợp trẻ 7–12 tuổi. Cả bộ dùng cùng một giọng và mức âm lượng (đỉnh khoảng -1 dB).

## Hook (4 file)

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `hook1.mp3` | Can you recognize a Minecraft block from this close? | hook1 |
| `hook2.mp3` | Thirty blocks. Five rounds. Choose A, B, or C. | hook2 |
| `hook3.mp3` | Watch the picture zoom out. Each correct answer earns one point. | hook3 |
| `hook4.mp3` | Keep your own score. Ready? Let's start easy! | hook4 |

## Chuyển vòng (4 file)

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `round2.mp3` | Six blocks down! Now the pictures get trickier. | round2 |
| `round3.mp3` | Twelve finished! Let's try some harder textures. | round3 |
| `round4.mp3` | Eighteen down! Look closely in the expert round. | round4 |
| `round5.mp3` | Final six! Take your time and watch each zoom. | round5 |

## Câu hỏi (30 file)

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `q01.mp3` | Name this Minecraft block! | q1 |
| `q02.mp3` | Which block is hiding here? | q2 |
| `q03.mp3` | Look closely. What is it? | q3 |
| `q04.mp3` | Can you name this block? | q4 |
| `q05.mp3` | Which answer matches this texture? | q5 |
| `q06.mp3` | Last easy block. Your choice? | q6 |
| `q07.mp3` | What's behind this zoom? | q7 |
| `q08.mp3` | Which block has this pattern? | q8 |
| `q09.mp3` | Can you solve this one? | q9 |
| `q10.mp3` | Look at the dark opening! | q10 |
| `q11.mp3` | Which block are we showing? | q11 |
| `q12.mp3` | One more before hard mode! | q12 |
| `q13.mp3` | Which golden block is this? | q13 |
| `q14.mp3` | Which blue block fits best? | q14 |
| `q15.mp3` | Study the green pattern! | q15 |
| `q16.mp3` | These dark pixels belong to what? | q16 |
| `q17.mp3` | Red texture. What's your pick? | q17 |
| `q18.mp3` | Can you recognize these pale pixels? | q18 |
| `q19.mp3` | Which block has these bright patches? | q19 |
| `q20.mp3` | Look carefully at the brown texture! | q20 |
| `q21.mp3` | Which block has orange cracks? | q21 |
| `q22.mp3` | What's this pale blue pattern? | q22 |
| `q23.mp3` | Which prismarine version are we showing? | q23 |
| `q24.mp3` | One purple puzzle before the final! | q24 |
| `q25.mp3` | Which purple detail gives it away? | q25 |
| `q26.mp3` | Can you recognize this tiny pattern? | q26 |
| `q27.mp3` | Which purple block matches this? | q27 |
| `q28.mp3` | Look for the tiny blue flecks! | q28 |
| `q29.mp3` | Which amber-colored block is this? | q29 |
| `q30.mp3` | Final block. Choose your answer! | q30 |

## Đáp án (30 file)

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `a01.mp3` | B! Grass Block. A green start! | a1 |
| `a02.mp3` | C! It's Dirt. One point if you got it! | a2 |
| `a03.mp3` | A! Stone. Nice spotting! | a3 |
| `a04.mp3` | C! Sand. Did you choose C? | a4 |
| `a05.mp3` | A! Cobblestone. Check those rough shapes! | a5 |
| `a06.mp3` | B! Oak Log. Easy round complete! | a6 |
| `a07.mp3` | A! Glass. Look at those bright edges! | a7 |
| `a08.mp3` | C! Bricks. Did the pattern help? | a8 |
| `a09.mp3` | B! Crafting Table. Great guess! | a9 |
| `a10.mp3` | B! Furnace. That's the front opening! | a10 |
| `a11.mp3` | A! Bookshelf. So many colorful books! | a11 |
| `a12.mp3` | C! Chest. Ready for a harder round? | a12 |
| `a13.mp3` | C! Block of Gold. A shiny answer! | a13 |
| `a14.mp3` | B! Block of Diamond. Nicely done! | a14 |
| `a15.mp3` | A! Block of Emerald. Check your score! | a15 |
| `a16.mp3` | A! Obsidian. Those purple patches were the clue! | a16 |
| `a17.mp3` | C! Netherrack. Did you spot it? | a17 |
| `a18.mp3` | B! End Stone. Hard round complete! | a18 |
| `a19.mp3` | B! Glowstone. Those patches gave it away! | a19 |
| `a20.mp3` | A! Soul Sand. A tricky brown texture! | a20 |
| `a21.mp3` | C! Magma Block. Follow those orange lines! | a21 |
| `a22.mp3` | C! Sea Lantern. Did you get that one? | a22 |
| `a23.mp3` | B! Prismarine. The plain version! | a23 |
| `a24.mp3` | A! Purpur Block. Expert round cleared! | a24 |
| `a25.mp3` | A! Crying Obsidian. Spot those bright purple streaks! | a25 |
| `a26.mp3` | B! Ancient Debris. A tough texture to recognize! | a26 |
| `a27.mp3` | C! Block of Amethyst. Three more to go! | a27 |
| `a28.mp3` | B! Sculk. Those blue flecks were the clue! | a28 |
| `a29.mp3` | C! Honey Block. One final puzzle! | a29 |
| `a30.mp3` | A! Target. That's all thirty! | a30 |

## Outro (3 file)

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `outro1.mp3` | How many did you get out of thirty? Count your points! | outro1 |
| `outro2.mp3` | Every point counts. Which block surprised you most? | outro2 |
| `outro3.mp3` | Thanks for playing! Try another Minecraft quiz, and see you next time! | outro3 |

## Riêng bản Shorts (2 file)

Bản Shorts dùng lại `q03, a03, q09, a09, q21, a21, q28, a28` ở trên, chỉ thêm 2 file:

| File | Nội dung cần đọc (tiếng Anh) | Cảnh |
|---|---|---|
| `short-hook.mp3` | Guess the Minecraft block from a tiny zoom! Choose A, B, or C! | hook1 |
| `short-outro.mp3` | How many did you get? Watch the full quiz, and subscribe! | outro1 |

