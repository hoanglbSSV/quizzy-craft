# WILDE TYPEN — KỊCH BẢN SHORT FORMAT 35–45 GIÂY

- **Chủ đề:** Der Koala
- **Vai trò:** Thay thế slot ngày 16/12/2026 (chuyển bản *Der Wombat* 1:24 sang `Private`).
- **Mục tiêu test:** Đo trực tiếp chỉ số *Viewed vs. Swiped away* và *Average % viewed* (mục tiêu > 100% nhờ vòng lặp kín) so với tập *Capybara* (0:52).

---

## 1. Packaging (Tiêu đề & Mô tả)

- **Tiêu đề (43 ký tự, không hashtag, không emoji):**
  `Der Koala – Der größte Fehler der Evolution`

- **Mô tả:**
  ```text
  Giftiges Essen, glattes Gehirn und 20 Stunden Schlaf: Wie hat der Koala überhaupt Millionen Jahre überlebt?

  #Shorts #Tiere #Natur #Fakten #WildeTypen
  ```

---

## 2. Cấu trúc kịch bản & Nhịp dựng (101 từ `de-DE` ≈ 39–41 giây)

| Thời lượng | Vai trò giữ chân | Lời thoại (`de-DE`) | Gợi ý cảnh Lớp 1 & Nhịp cắt (1,5–2,5s/cảnh) |
| :--- | :--- | :--- | :--- |
| **0:00 – 0:03** | **Hook lật nhận thức** (chặn ngón tay lướt) | Dieses Tier hätte eigentlich längst aussterben müssen. | Cận mặt Koala nhìn ngơ ngác siêu dễ thương (`koala cute close up`). Text to trên màn hình: **„LÄNGST AUSGESTORBEN?“** |
| **0:03 – 0:12** | **Nút thắt 1: Món ăn tự hủy** (dẫn vào câu chuyện) | Der Koala frisst fast nur Eukalyptus. Das Problem: Die Blätter sind giftig und liefern kaum Energie. Seine Lösung? Er schläft einfach 20 Stunden am Tag. | Cắt 3 cảnh nhanh: Koala gặm lá -> cận lá bạch đàn (`eucalyptus leaves`) -> Koala ngủ vắt vẻo trên cành (`koala sleeping tree`). |
| **0:12 – 0:23** | **Nút thắt 2: Leo thang độ vô lý** (giữ nhịp giữa video) | Noch absurder wird es im Kopf. Sein Gehirn ist fast komplett glatt. Legst du ihm Eukalyptusblätter auf einen Teller, verhungert er davor – er erkennt sie nur am Ast. | Cắt nhanh: Koala nhìn chằm chằm vô hồn (`koala staring`) -> hình lá đặt rời / zoom cận cành cây -> Koala loay hoay trên cành. |
| **0:23 – 0:33** | **Cao trào / Cú sốc nhẹ** (kéo comment & tăng AVD) | Und wie überleben Babys das Gift? Sie fressen wochenlang den speziellen Kot ihrer Mutter. Klingt eklig, ist aber ihr einziges Starterpaket für den Darm. | Cảnh Koala mẹ cõng con (`koala baby mother`). Chèn hiệu ứng *record scratch* nhẹ hoặc ngắt nhạc 0,3 giây ngay chữ **„Kot“** để tạo điểm nhấn hài khô. |
| **0:33 – 0:40** | **Punchline + Loop kín** (đẩy % xem vượt 100%) | Kein Plan, kein Tempo, null Überlebensinstinkt – und trotzdem existiert er seit Millionen Jahren. Ein echtes Wunder, denn... | Cảnh Koala leo cực chậm rồi quay mặt lại nhìn camera. Cắt dứt khoát ngay sau chữ **„denn“** để nối mượt về câu đầu tiên. |

> **Kiểm tra ngữ pháp Loop tiếng Đức:** `Ein echtes Wunder, denn` + `dieses Tier hätte eigentlich längst aussterben müssen.` — Chuẩn 100% ngữ pháp (`denn` ở vị trí 0, không đảo động từ).

---

## 3. Bản text sạch cho ElevenLabs (Copy dán thẳng vào repo)

```text
Dieses Tier hätte eigentlich längst aussterben müssen. Der Koala frisst fast nur Eukalyptus. Das Problem: Die Blätter sind giftig und liefern kaum Energie. Seine Lösung? Er schläft einfach 20 Stunden am Tag. Noch absurder wird es im Kopf. Sein Gehirn ist fast komplett glatt. Legst du ihm Eukalyptusblätter auf einen Teller, verhungert er davor – er erkennt sie nur am Ast. Und wie überleben Babys das Gift? Sie fressen wochenlang den speziellen Kot ihrer Mutter. Klingt eklig, ist aber ihr einziges Starterpaket für den Darm. Kein Plan, kein Tempo, null Überlebensinstinkt – und trotzdem existiert er seit Millionen Jahren. Ein echtes Wunder, denn
```

---

## 4. Lưu ý kỹ thuật khi render trên repo

- **Cắt khoảng lặng đầu/cuối file audio:** Dùng FFmpeg cắt sát silence (`silenceremove`) ở `0:00` và ngay sau từ `denn` ở cuối để vòng lặp tự động của YouTube Shorts nghe liền mạch, không bị khựng 0,5 giây.
- **Subtitles (phụ đề cứng):** Hiển thị 2–3 từ/nhịp ở vùng giữa an toàn (tránh vùng tiêu đề dưới cùng và cột nút bên phải).
- **Highlight màu vàng tươi (`#FFD600`):** Nhấn vào các từ khóa đắt: *aussterben*, *giftig*, *20 Stunden*, *glatt*, *verhungert*, *Kot*, *Starterpaket*.
