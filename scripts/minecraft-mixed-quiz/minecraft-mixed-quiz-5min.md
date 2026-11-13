# Kịch bản: Minecraft Brain Challenge — 18 câu, 3 cách chơi

Thời lượng: **05:00 (300 giây)**. Bản chính: YouTube ngang 16:9, 1920×1080. Đối tượng: khán giả khoảng 7–12 tuổi. Chỉ dẫn sản xuất bằng tiếng Việt; toàn bộ chữ hiển thị và lời đọc trong video bằng **tiếng Anh**.

Tên video: **Minecraft Brain Challenge! Guess, Spot & Remember | 18 Levels**.

Danh sách lời đọc tách riêng: [8 file voice cần thu](minecraft-mixed-quiz-voice-list.md), kèm bảng tái sử dụng cho 18 câu. Giảm từ 46 xuống 8 file bằng cách dùng chung câu dẫn và câu công bố theo loại thử thách; tên đáp án hiện bằng chữ và hình.

Ý tưởng: một bài thử thách Minecraft đổi cách chơi sau mỗi câu: **đoán nhân vật qua ảnh bị che → tìm hình khác biệt → nhớ block biến mất**. Lặp chuỗi này 6 lần, chia thành 3 vòng tăng độ khó. Phần đoán nhân vật có Steve và các mob quen thuộc; phần tinh mắt và trí nhớ tiếp tục dùng hình block.

Đây là kịch bản để duyệt và sản xuất. Cần dựng thêm cơ chế che ảnh nhân vật, lưới tìm điểm khác biệt và cảnh trí nhớ khi triển khai.

## 1. Ba cách chơi

| Loại | Nhãn trong video | Người xem làm gì? | Công bố đáp án |
|---|---|---|---|
| Nhân vật | `GUESS THE CHARACTER` | Nhìn ảnh nhân vật bị che bằng các ô vuông, chọn A/B/C. | Bỏ toàn bộ ô che, tô lựa chọn đúng, hiện tên nhân vật. |
| Tinh mắt | `SPOT THE ODD ONE` | Tìm đúng một ô khác các ô còn lại, nhớ số ô. | Khoanh ô, phóng hình đúng và một hình thường để so sánh. |
| Trí nhớ | `WHAT'S MISSING?` | Nhớ bộ block, sau đó tìm block vừa biến mất bằng A/B/C. | Đưa block bị thiếu trở lại, tô lựa chọn đúng. |

Mỗi câu đúng được **1 điểm**, tối đa **18 điểm**. Video phát tuyến tính; người xem tự nhớ điểm. Không hiển thị điểm cá nhân tự tăng sau mỗi đáp án. Góc màn hình ghi `QUESTION 01/18`, không dùng số câu làm điểm số.

Lưới tinh mắt đánh số từ trái sang phải, từ trên xuống dưới; đánh số rõ ngay từ lúc hiện đề. Mỗi lưới chỉ có **một** ô khác biệt. Vị trí đáp án giữ cố định trong bản dựng để có thể kiểm tra chính xác.

## 2. Nhịp dựng

Mỗi câu dài **14 giây**, công bố đáp án ở giây thứ **10** tính từ đầu câu.

| Khoảng trong câu | Nhân vật | Tinh mắt | Trí nhớ |
|---|---|---|---|
| 0–2s | Hiện ảnh bị che, lựa chọn và đọc câu hỏi dùng chung. | Hiện toàn bộ lưới, đọc câu hỏi dùng chung. | Hiện nhãn `MEMORIZE!`, đọc lời dẫn dùng chung; chưa hiện bộ block. |
| 2–6s | Countdown từ 8; giữ các ô đang mở. | Countdown từ 8; lưới đứng yên. | Hiện bộ block đầy đủ trong đúng 4 giây. Chưa hiện A/B/C. |
| 6–10s | Bỏ thêm ô che ở giây 6, countdown tiếp tục. | Giữ nguyên lưới đến hết giờ. | Thay bằng bộ còn lại theo thứ tự ghi trong từng câu, hiện A/B/C và countdown 4 giây. |
| 10–14s | Mở ảnh và hiện tên, phát lời công bố dùng chung. | Khoanh ô, so sánh chi tiết, phát lời công bố dùng chung. | Hiện block thiếu và tên, phát lời công bố dùng chung. |

Lời hỏi bắt đầu gần giây 0, cần đọc xong trong 2 giây. Thoại công bố bắt đầu khoảng giây 10,3, cần xong trước giây 13,7. Không đọc cả ba lựa chọn hoặc thu tên đáp án riêng. Với trí nhớ, lúc đổi hình ở giây 6 chỉ dùng tiếng pop và chữ `WHAT'S MISSING?`, để người xem có trọn thời gian tìm đáp án.

**Bộ thoại dùng lại:** `q-character.mp3` / `a-character.mp3` cho 6 câu nhân vật; `q-odd.mp3` / `a-odd.mp3` cho 6 câu tinh mắt; `q-memory.mp3` / `a-memory.mp3` cho 6 câu trí nhớ. Hai cảnh chuyển vòng chỉ có chữ, nhạc và SFX. Mở đầu dùng một file `hook.mp3`, kết dùng một file `outro.mp3`.

Mỗi đáp án kết thúc bằng một chuyển cảnh ngắn nằm **trong** 14 giây, không cộng thêm thời gian. Khi dựng VO, đo file thực tế; nếu lời vượt khung thì rút lời trước.

## 3. Timeline tổng

| Mốc | Cảnh | Thời lượng |
|---|---|---:|
| 00:00–00:18 | Hook và luật | 18s |
| 00:18–01:42 | Round 1 — Easy, câu 1–6 | 84s |
| 01:42–01:47 | Chuyển vòng | 5s |
| 01:47–03:11 | Round 2 — Medium, câu 7–12 | 84s |
| 03:11–03:16 | Chuyển vòng | 5s |
| 03:16–04:40 | Round 3 — Hard, câu 13–18 | 84s |
| 04:40–05:00 | Kết quả và outro | 20s |

**Tổng: 18 + 18 × 14 + 2 × 5 + 20 = 300 giây.**

## 4. Hook — 00:00–00:18

| Mốc | Hình và chữ | Thoại tiếng Anh |
|---|---|---|
| 00:00–00:15 | Montage ảnh nhân vật bị che, lưới ảnh và block biến mất. Hiện lần lượt `MINECRAFT BRAIN CHALLENGE`, ba thẻ `GUESS` / `SPOT` / `REMEMBER`, rồi `18 QUESTIONS • 1 POINT EACH`. | **Một file `hook.mp3`:** “How sharp are your Minecraft eyes? Guess the character, spot the odd one, and remember what's missing. Eighteen questions. One point each. Keep your own score!” |
| 00:15–00:18 | `ROUND 1 — EASY`, rồi vào câu 1. | Nhạc nâng nhẹ và whoosh; không thêm VO. |

Minh họa hook dùng Villager cho ảnh bị che và Sand, Dirt, Oak Log cho các hình block; không dùng ảnh đố hoặc lưới đáp án của các câu sau. Không yêu cầu người xem làm thử hay tính điểm ở hook.

## 5. Round 1 — Easy

Nền xanh lá dịu. Hai câu tìm khác biệt dùng lưới **3 hàng × 4 cột**; trí nhớ có **4 block**.

### Câu 1 — 00:18–00:32 · Nhân vật

- **Chữ:** `GUESS THE CHARACTER`.
- **Hình:** Steve bản game, áo xanh lam và quần tím, không giáp. Dùng lưới che 5×5; mở 15/25 ô lúc đầu, 20/25 ô ở giây 6. Phải thấy một phần khuôn mặt và áo, phân biệt rõ với hai lựa chọn.
- **Lựa chọn:** A Alex · B Steve · C Villager.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 00:28:** **B — Steve.** Hiện tên và ảnh đầy đủ.
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 2 — 00:32–00:46 · Tinh mắt

- **Chữ:** `SPOT THE ODD ONE` / `WHICH NUMBER?`.
- **Hình:** 12 ảnh Block of Diamond giống hệt nhau. Riêng **ô 7** dùng Block of Emerald. Cùng kích thước, hướng nhìn và ánh sáng.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 00:42:** **7** — block xanh lá giữa các block xanh lam.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”

### Câu 3 — 00:46–01:00 · Trí nhớ

- **Bộ ghi nhớ, trái sang phải:** Grass Block · TNT · Glass · Chest.
- **Sau khi biến mất:** Chest · Grass Block · TNT. Chia đều khoảng cách, không chừa ô trống gợi vị trí cũ.
- **Lựa chọn:** A Glass · B TNT · C Grass Block.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 00:56:** **A — Glass.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”

### Câu 4 — 01:00–01:14 · Nhân vật

- **Hình:** Creeper bản game, thấy một phần mặt và chân. Lưới che 5×5; mở 15/25 → 20/25 ô. Dùng Creeper thường, không có hiệu ứng charged.
- **Lựa chọn:** A Creeper · B Zombie · C Skeleton.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 01:10:** **A — Creeper.**
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 5 — 01:14–01:28 · Tinh mắt

- **Hình:** 12 ảnh TNT giống nhau. Riêng **ô 3** chỉnh chữ giữa dải trắng từ `TNT` thành `TMT`; hai chữ ngoài cùng giữ nguyên. Mặt có chữ phải quay về camera và đủ lớn để đọc.
- **Chữ bổ sung:** `ONE PICTURE WAS EDITED`.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 01:24:** **3** — chữ giữa bị thay đổi.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”
- **Reveal:** Phóng to hai nhãn cạnh nhau, gạch dưới chữ `M`. Đây là ảnh chỉnh cho câu đố, không phải block mới trong game.

### Câu 6 — 01:28–01:42 · Trí nhớ

- **Bộ ghi nhớ:** Sand · Chest · Oak Log · Furnace.
- **Sau khi biến mất:** Furnace · Sand · Oak Log.
- **Lựa chọn:** A Oak Log · B Sand · C Chest.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 01:38:** **C — Chest.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”

**Chuyển vòng — 01:42–01:47**

Chữ `ROUND 2 — MEDIUM` / `MORE PICTURES. SMALLER CLUES.`

Âm thanh: nhạc nâng nhẹ và whoosh. Không thu VO chuyển vòng.

## 6. Round 2 — Medium

Nền xanh hang động. Lưới **4 hàng × 4 cột**; trí nhớ có **5 block**, trình bày một hàng. Không thu nhỏ ảnh đến mức khó nhận ra.

### Câu 7 — 01:47–02:01 · Nhân vật

- **Hình:** Zombie thường, không giáp, da xanh và áo xanh lam. Mở 10/25 → 15/25 ô, gồm một phần đầu và cánh tay; không dùng Zombie Villager hoặc ảnh biến thể.
- **Lựa chọn:** A Steve · B Creeper · C Zombie.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 01:57:** **C — Zombie.**
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 8 — 02:01–02:15 · Tinh mắt

- **Hình:** 16 ảnh Chest cùng góc chính diện. Riêng **ô 14** xóa khóa kim loại ở giữa, thay bằng màu và texture gỗ xung quanh. Không thay viền nắp rương.
- **Chữ bổ sung:** `ONE PICTURE WAS EDITED`.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 02:11:** **14** — rương thiếu khóa.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”
- **Reveal:** Khoanh vị trí khóa bị thiếu, đặt cạnh một rương thường cùng kích thước.

### Câu 9 — 02:15–02:29 · Trí nhớ

- **Bộ ghi nhớ:** TNT · Glowstone · Bookshelf · Glass · Block of Diamond.
- **Sau khi biến mất:** Glass · TNT · Block of Diamond · Bookshelf.
- **Lựa chọn:** A Glass · B Glowstone · C Bookshelf.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 02:25:** **B — Glowstone.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”

### Câu 10 — 02:29–02:43 · Nhân vật

- **Hình:** Skeleton thường cầm cung, không giáp. Mở 10/25 → 15/25 ô; thấy một phần sọ trắng, lồng ngực và cung. Giữ đủ chi tiết để nhận diện từ ảnh đang mở.
- **Lựa chọn:** A Enderman · B Skeleton · C Zombie.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 02:39:** **B — Skeleton.**
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 11 — 02:43–02:57 · Tinh mắt

- **Hình:** 16 ảnh mặt trước Bookshelf giống nhau. Riêng **ô 5** đổi toàn bộ gáy của một quyển sách đỏ ở kệ trên thành vàng sáng; giữ nguyên vị trí, độ rộng và bóng đổ. Chọn quyển đỏ cụ thể sau khi xem asset và dùng đúng một bản chỉnh.
- **Chữ bổ sung:** `ONE PICTURE WAS EDITED`.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 02:53:** **5** — một quyển sách đổi màu.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”
- **Reveal:** Phóng mặt kệ đúng và thường cạnh nhau, đánh dấu chính quyển sách đã đổi.

### Câu 12 — 02:57–03:11 · Trí nhớ

- **Bộ ghi nhớ:** Bookshelf · Obsidian · Crafting Table · Sand · Chest.
- **Sau khi biến mất:** Sand · Crafting Table · Chest · Obsidian.
- **Lựa chọn:** A Bookshelf · B Crafting Table · C Obsidian.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 03:07:** **A — Bookshelf.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”

**Chuyển vòng — 03:11–03:16**

Chữ `ROUND 3 — HARD` / `6 QUESTIONS LEFT`.

Âm thanh: nhạc chuyển sang vòng cuối và whoosh. Không thu VO chuyển vòng.

## 7. Round 3 — Hard

Nền tím End. Lưới **4 hàng × 5 cột**; trí nhớ có **6 block**, bố trí 2 hàng × 3 cột. Thứ tự danh sách là thứ tự đọc từ trái qua phải, trên xuống dưới.

### Câu 13 — 03:16–03:30 · Nhân vật

- **Hình:** Enderman bản game, thân đen cao và tay dài trên nền xám sáng. Mở 6/25 → 11/25 ô; lúc đầu lộ một mắt tím và một đoạn tay, giây 6 thêm đầu và thân. Không dùng bóng đen toàn phần trên nền đen.
- **Lựa chọn:** A Enderman · B Skeleton · C Zombie.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 03:26:** **A — Enderman.**
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 14 — 03:30–03:44 · Tinh mắt

- **Hình:** 20 ảnh mặt trước Target giống nhau. Riêng **ô 17** dịch đúng ô vuông đỏ nhỏ ở tâm sang phải hai pixel texture gốc; tô lại vị trí cũ bằng màu trắng tương ứng. Các vòng ngoài giữ nguyên. Không dịch cả hình block.
- **Chữ bổ sung:** `ONE PICTURE WAS EDITED`.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 03:40:** **17** — tâm đỏ lệch sang phải.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”
- **Reveal:** Phóng hai mặt Target ngang nhau, thêm đường tâm dọc để thấy độ lệch. Nếu chi tiết quá nhỏ ở preview 1080p, tăng độ dịch lên ba pixel trước khi chốt hình.

### Câu 15 — 03:44–03:58 · Trí nhớ

- **Bộ ghi nhớ:** Sea Lantern · Prismarine · Block of Amethyst · Magma Block · End Stone · TNT.
- **Sau khi biến mất:** TNT · End Stone · Prismarine · Block of Amethyst · Magma Block. Dùng 5 vị trí mới cân đối, không giữ một lỗ trống trong lưới cũ.
- **Lựa chọn:** A Prismarine · B End Stone · C Sea Lantern.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 03:54:** **C — Sea Lantern.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”

### Câu 16 — 03:58–04:12 · Nhân vật

- **Hình:** Ender Dragon bản game, tư thế giang cánh, toàn thân nằm trong khung. Mở 6/25 → 11/25 ô; lộ một phần đầu, mắt tím và đường cánh để phân biệt với Enderman. Không chỉ mở một mảng đen không có dấu hiệu.
- **Lựa chọn:** A Creeper · B Enderman · C Ender Dragon.
- **VO hỏi:** `q-character.mp3` — “Who's this Minecraft character?”
- **Đáp án — 04:08:** **C — Ender Dragon.**
- **VO công bố:** `a-character.mp3` — “Here's the character!”

### Câu 17 — 04:12–04:26 · Tinh mắt

- **Hình:** 20 ảnh Crying Obsidian giống nhau. Riêng **ô 10** đổi một vệt tím sáng rõ ở mặt trước sang cyan; giữ nguyên hình dạng, kích thước và độ sáng của vệt. Những vệt tím khác giữ nguyên.
- **Chữ bổ sung:** `ONE PICTURE WAS EDITED`.
- **VO hỏi:** `q-odd.mp3` — “Spot the odd one!”
- **Đáp án — 04:22:** **10** — có một vệt cyan giữa các vệt tím.
- **VO công bố:** `a-odd.mp3` — “There it is! Did you find it?”
- **Reveal:** So sánh hai ảnh và khoanh vệt đổi màu. Dùng cả vị trí và hình phóng lớn để người xem nhận ra chi tiết.

### Câu 18 — 04:26–04:40 · Trí nhớ cuối

- **Chữ mở câu:** `FINAL QUESTION` rồi `MEMORIZE!`.
- **Bộ ghi nhớ:** Obsidian · Sculk · End Stone · Crying Obsidian · Prismarine · Block of Amethyst.
- **Sau khi biến mất:** Block of Amethyst · Crying Obsidian · Obsidian · End Stone · Prismarine. Dùng 5 vị trí mới cân đối.
- **Lựa chọn:** A Obsidian · B Sculk · C Crying Obsidian.
- **VO hỏi:** `q-memory.mp3` — “Remember these pictures!”
- **Đáp án — 04:36:** **B — Sculk.**
- **VO công bố:** `a-memory.mp3` — “Here's what disappeared!”
- **Hình kết câu:** Sculk trở lại giữa màn hình, hiện `18/18 QUESTIONS COMPLETE`. Confetti ngắn ở rìa, không che tên đáp án.

## 8. Kết quả — 04:40–05:00

| Mốc | Hình và chữ | Thoại tiếng Anh |
|---|---|---|
| 04:40–04:45 | `YOUR SCORE: __ / 18`, để trống điểm cá nhân. | Bắt đầu **một file `outro.mp3`**, phát liền qua các cảnh dưới. |
| 04:45–04:52 | Hiện đồng thời bốn hạng điểm trong bảng dưới; không tô sẵn hạng nào. | File tiếp tục; không tạo file riêng. |
| 04:52–04:57 | Ba thẻ `GUESS` / `SPOT` / `REMEMBER`, kèm `SUBSCRIBE` khi lời đọc nhắc đến. | File kết thúc trước 04:57. |
| 04:57–05:00 | `MORE MINECRAFT CHALLENGES?` / `SUBSCRIBE`, nhạc fade out. | Chỉ nhạc, không thêm VO. |

**VO `outro.mp3`:** “How many did you get out of eighteen? Check your rank! Try again and beat your score. Subscribe for more Minecraft challenges!”

| Điểm tự đếm | Hạng hiển thị |
|---|---|
| 0–5 | `CURIOUS EXPLORER` |
| 6–10 | `BLOCK DETECTIVE` |
| 11–15 | `SHARP SPOTTER` |
| 16–18 | `MINECRAFT MEMORY MASTER` |

## 9. Chỉ dẫn hình và âm thanh

- Duy trì ba dấu hiệu nhận diện xuyên suốt: Nhân vật có khuôn mặt và viền xanh lam; Tinh mắt có mắt và viền vàng; Trí nhớ có thẻ nhớ và viền tím. Luôn có nhãn chữ, không chỉ dùng màu để phân biệt.
- Đặt nhãn loại câu ở cùng vị trí; khi đổi loại chỉ cần chuyển thẻ trong khoảng 0,3 giây. Không chèn màn hướng dẫn dài giữa các câu.
- Với nhân vật, giữ ảnh đứng yên và dùng mask 5×5, chỉ bỏ thêm ô ở giây 6. Đếm các ô mở trên vùng có nhân vật, tránh tăng độ lộ chỉ bằng các ô nền rỗng. Số ô là điểm khởi đầu để biên tập; phải duyệt mức nhận diện trên ảnh thật. Không dùng zoom texture. Tên nhân vật chỉ xuất hiện trong lựa chọn và reveal, không nằm trên ảnh đố.
- Với lưới, sao chép **cùng một ảnh nguồn**, cùng tỉ lệ, cùng nền. Chỉ ô đáp án dùng ảnh khác hoặc bản chỉnh có chủ đích. Không để bóng, độ xoay hay nén ảnh vô tình tạo thêm ô khác biệt.
- Ở canvas 1920×1080, dành vùng khoảng 1400×650 cho lưới. Ô hình mục tiêu khoảng 180–210px ở vòng cuối; số ô nằm ngoài hình. Duyệt thêm ở kích thước xem 960×540 để chắc chi tiết còn nhìn được.
- Với trí nhớ, các block xuất hiện đồng thời, giữ nguyên hình trong 4 giây. Không pan, nhấp nháy, đổi màu hoặc thêm hiệu ứng khi người xem ghi nhớ. Bộ còn lại thay ngay ở giây 6; không dùng hoạt ảnh cho thấy block nào bay đi.
- Giữ lựa chọn A/B/C đồng nhất về màu, cỡ chữ và kích thước trước reveal. 12 câu có A/B/C phân bổ đúng **A: 4, B: 4, C: 4**.
- Nhạc instrumental vui, tiết tấu vừa; giảm âm dưới lời đọc. Countdown dùng tick nhẹ; riêng 4 giây trí nhớ dùng 4 nhịp rõ. Reveal dùng ding ngắn; câu cuối thêm âm hoàn thành. Không có tiếng hù hoặc âm lượng nhảy đột ngột.

## 10. Tài nguyên và bàn giao sản xuất

Các block cho phần tinh mắt và trí nhớ đã có ảnh trong `images/minecraft-blocks/`. Cần chuẩn bị riêng hình nhân vật bản game; không lấy bộ hình tái hiện ngoài đời ở `source/video 3/image/` làm hình nhận diện. Câu yêu cầu mặt block chính diện có thể cần lấy texture từ nguồn game thay vì ép ảnh góc ba phần tư.

| Nhóm | Ảnh / phần việc |
|---|---|
| Nhân vật | Chuẩn bị ảnh Steve, Creeper, Zombie, Skeleton, Enderman, Ender Dragon và Villager cho hook. Thư mục dự kiến `images/minecraft-characters/`; hiện chưa tạo ảnh. Các lựa chọn chỉ cần chữ, không bắt buộc ảnh Alex. |
| Lưới câu 2 | Lặp `block-of-diamond.png`; ô 7 dùng `block-of-emerald.png`. |
| Lưới có chỉnh ảnh | Tạo 5 bản riêng từ TNT, Chest, Bookshelf, Target, Crying Obsidian theo câu 5/8/11/14/17. Giữ nguyên ảnh gốc. |
| Trí nhớ | Dùng bộ ảnh block sẵn có; danh sách và thứ tự trước/sau đã ghi ở từng câu. |
| VO | Chỉ 8 file: `hook.mp3`, `q-character.mp3`, `q-odd.mp3`, `q-memory.mp3`, `a-character.mp3`, `a-odd.mp3`, `a-memory.mp3`, `outro.mp3`. Sáu file hỏi/công bố dùng lại, mỗi file xuất hiện 6 lần. |

Trước khi dựng hoàn chỉnh, kiểm tra ba điểm: mỗi lưới chỉ có một ô sai; mỗi bộ trí nhớ thiếu đúng một block và có đúng một đáp án; VO nằm trong khung thời gian. Độ khó là dự kiến biên tập, cần duyệt lại với ảnh thật.

Thumbnail đề xuất: nửa trái là ảnh nhân vật bị che một phần, nửa phải là lưới tìm khác biệt. Chữ lớn **`TEST YOUR EYES!`**, nhãn nhỏ `18 CHALLENGES`. Dùng hình minh họa riêng, không khoanh sẵn đáp án của câu trong video.

Mô tả ngắn:

> Test your Minecraft eyes and memory with 18 challenges! Guess the hidden character, spot the odd picture, and remember which block disappeared. Keep your own score out of 18. Can you beat your first attempt?
>
> Fan-made quiz. Not affiliated with Mojang or Microsoft. Some pictures are edited for the spot-the-difference puzzles.
>
> #Minecraft #MinecraftQuiz #SpotTheDifference #MemoryChallenge

Nguồn đối chiếu nhân vật và hình game: [default skins Steve/Alex](https://www.minecraft.net/en-us/article/introducing-new-default-skins), [Minecraft mobs](https://www.minecraft.net/en-us/article/minecraft-mobs), [Enderman](https://www.minecraft.net/de-de/article/enderman), [Ender Dragon](https://www.minecraft.net/en-us/article/ender-dragon).
