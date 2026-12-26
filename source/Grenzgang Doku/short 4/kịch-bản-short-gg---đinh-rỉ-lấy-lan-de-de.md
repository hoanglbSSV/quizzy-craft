# Kịch bản & EDL Short — GRENZGANG DOKU (`de-DE`)

* **Slug:** `gg-orchidee-rostige-naegel-short`
* **Nguồn:** `Phát Hiện Giò Lan Tuyệt Đẹp Trên Ngọn Cây Cao, Vàng Seo Chớ Quyết Tâm Chinh Phục! #hoalan #lanrung #rung @nêu bật.mp4` (`10:43.4`)
* **Định dạng:** `9:16` · `30 fps` · `~37.0s` (khóa theo `words-raw.json` sau khi thu VO)
* **Voice / Model:** `eleven_multilingual_v2` (giữ nguyên `*.mp3` & `words-raw.json` khi chỉ chỉnh hình — 0-credit fix)
* **Cấu trúc vòng lặp (Loop thật):** Cảnh cuối `10:07.3–10:09.9` nối thẳng sang frame kế tiếp `10:10.0` ở đầu video.

---

## 1. Ràng buộc sự thật (giữ đúng theo file gốc)

* **Không bịa độ cao:** Video không nêu số mét và ống kính 360° fisheye làm phóng đại độ dốc, nên tuyệt đối **không ghi số mét** (`30 m`, `50 m`…).
* **Không gọi nhầm tên loài lan:** Người quay không chắc có phải giả hạc hay không → chỉ dùng **`eine wilde Orchidee`**.
* **Không gọi nhầm dây an toàn:** Dây đeo quanh eo là **đai giữ gậy camera 360°** (không có dây bảo hộ móc vào thân cây). Đoạn `06:52` người quay nói *"dây nó đứt"* là **dây buộc lan mỏng**, không phải dây leo núi.
* **Thông số thật giữ lại:** Đinh do thợ đi rừng **bắt ong ngày xưa đóng lại**, nay đã rỉ; dưới gốc cây là **đá và hang đá lớn** (`Felsen und tiefe Höhlen`); giá lan kiểu này ngày trước tầm **3–4 triệu đồng**, nay rẻ hơn nhiều.

---

## 2. Kịch bản VO `de-DE` (\~80 từ · \~34.8s + \~2.2s nghỉ SFX)

```text
[00:00.7] Dieser Nagel gibt gerade nach.
[00:02.9] Kein Seil. Kein Helm.
[00:05.6] Der Hüftgurt hält nur die Kamera.
[00:09.0] Sein Halt: verrostete Nägel –
[00:11.6] vor Jahren von Honigjägern in den Stamm geschlagen.
[00:14.7] Darunter: kein weicher Boden, sondern Felsen und tiefe Höhlen.
[00:19.1] Das Ziel oben: eine wilde Orchidee.
[00:21.7] Früher: drei bis vier Millionen Dong. Heute? Nur ein Bruchteil.
[00:26.2] Auf einem morschen Ast hackt er sie frei.
[00:29.1] Doch der Rückweg ist das Risiko.
[00:31.7] Die Pflanze an einer Schnur, die Schuhe auf Rost.
[00:34.6] Und mitten im Abstieg …
```

> Sau chữ `Abstieg …` chừa `0.8s` chỉ còn tiếng thở + vỏ cây cạ giày rồi cắt thẳng về `00:00.0` (`10:10.0`) — vừa nối câu tiếng Đức, vừa nối frame thật.

---

## 3. Timeline cắt & EDL chi tiết

> **Quy ước chữ màn hình (chuẩn Editorial Kit):** Chữ trần (`Barlow Condensed` / `Anton`, số liệu/nhãn bằng `JetBrains Mono` tabular) kèm `leader line` 45° chấm tròn `#FF5C1A` (hoặc `#FFD600`). Không hộp kính, không `border-left` dày, không lặp 3 lớp chữ (Badge – Chữ nhấn – Phụ đề). Mọi text nổi giữ tối thiểu **`>= 1.0–1.8s`**.

| Shot | Timeline Short | Độ dài | Nguồn (`in → out`) | Hình ảnh & Chuyển động | Audio gốc / SFX | Lớp chữ (không lặp phụ đề) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **s01** *(Hook)* | `00:00.0 – 00:02.8` | `2.8s` | `10:10.0 → 10:12.8` | Cú khựng người lúc tụt xuống, giày đỏ dò đinh rỉ, máy lắc nhẹ. `zoom-in` nhẹ `1.00→1.07` khớp cú giật. | **Giữ `10:10.0–10:11.9` tiếng hét *"Ui! Ui!"*** (`-10 dBFS`). Mute từ `10:12.0` (tránh lọt thoại VN ở `10:13`). Thêm sub-bass `60 Hz` khô lúc `00:00.0`. | *(Trống — để mặt/hành động khóa mắt.)* |
| **s02** | `00:02.8 – 00:05.6` | `2.8s` | `01:05.5 → 01:08.3` | Góc ngang thân cây nhẵn, leo tay trần + giày vải đỏ giữa nền dương xỉ dày đặc phía dưới. | **Mute** (dính thoại VN). BGM bass pluck khô vào nhẹ từ `00:02.8`. | Badge góc trên trái (`00:03.0–00:05.4`): `VIETNAM` (`7` ký tự) |
| **s03** | `00:05.6 – 00:08.8` | `3.2s` | `02:06.2 → 02:09.4` | Camera 360° xoay ra sau lưng, lộ rõ đai hông đen giữ gậy camera và vực cây bên phải. | **Mute** (dính thoại VN). | Leader 45° chấm vào đai eo (`00:06.1–00:07.9`, `1.8s`): `OHNE SEIL` (`9` ký tự) |
| **s04** | `00:08.8 – 00:11.8` | `3.0s` | `02:13.0 → 02:16.0` | Cú orbit hero vòng quanh thân cây cong dưới ổ dương xỉ lớn, góc trời xanh phía trên phải. | **Giữ `02:13.0–02:15.4` gió & hơi thở** (`-14 dBFS`); cắt trước `02:16.0` (*"Ôi giời ơi"*). | *(Trống — thở hình.)* |
| **s05** | `00:11.8 – 00:14.6` | `2.8s` | `09:35.0 → 09:37.8` | Cận dọc thân cây loang lổ sẹo vỏ cây và hàng đinh rỉ cũ khi người leo bám xuống. | **Mute** (thoại VN từ `09:36`). | Leader 45° vào thân cây (`00:12.2–00:14.0`, `1.8s`): `ALTE STEG-SPUR` (`JetBrains Mono`) |
| **s06a** | `00:14.6 – 00:16.6` | `2.0s` | `07:20.0 → 07:22.0` | Ngồi/đứng hẳn trên ổ dương xỉ khổng lồ nhìn ra dải núi rừng xanh thẳm phía sau. | **Mute** (dính thoại VN). | *(Trống.)* |
| **s06b** | `00:16.6 – 00:19.0` | `2.4s` | `10:33.0 → 10:35.4` | Góc chúc thẳng xuống đáy cây khuất trong hố cây/bóng tối xanh đen phía dưới. | **Giữ `10:33.0–10:35.4` tiếng gió & lá rì rào** (`-16 dBFS`). | Mũi tên mảnh chỉ xuống vùng tối (`00:17.0–00:18.8`, `1.8s`): `FELSGRUND` |
| **s07** | `00:19.0 – 00:21.6` | `2.6s` | `04:04.5 → 04:07.1` | Ngồi chênh vênh ở chạc cây, chỉ tay vào bụi lan rừng mọc trên cành khô mục. | **Mute** (dính thoại VN). | Leader 45° vào bụi lan (`00:19.5–00:21.3`, `1.8s`): `ART UNBEKANNT` (`13` ký tự) |
| **s08a** | `00:21.6 – 00:23.8` | `2.2s` | `08:27.2 → 08:29.4` *(soi frame nét quanh `08:28.0`)* | Cụm lan lướt sát ống kính tạo hiệu ứng foreground reveal cực mạnh trên nền vực cây. | **Mute** hoặc giữ gió nền lọc low-pass `-22 dBFS`. | Số liệu tabular trần (`00:21.9–00:23.7`, `1.8s`): `FRÜHER: 3–4 MIO. VND` / `HEUTE: BRUCHTEIL` |
| **s08b** | `00:23.8 – 00:26.2` | `2.4s` | `04:26.0 → 04:28.4` *(dự phòng: `04:35.0 → 04:37.4`)* | Vung dao rựa bổ thẳng vào cành cây mục giữa không trung. | **Giữ `04:26.0–04:28.4` tiếng chém dao *THWACK!*** (`-10 dBFS`). Chừa khoảng ngắt VO \~`0.4s` đúng nhịp nhát chém. | *(Trống — để âm thanh đánh đòn.)* |
| **s09** | `00:26.2 – 00:29.0` | `2.8s` | `04:43.5 → 04:46.3` | Cận cảnh lưỡi dao và tay trần bẩy rễ lan khỏi lớp vỏ mục ngay sát khoảng không xanh thẳm. | **Giữ `04:43.5–04:46.3` tiếng cạo vỏ & rễ nứt** (`-11 dBFS`). Không dính thoại VN. | *(Trống.)* |
| **s10** | `00:29.0 – 00:31.6` | `2.6s` | `06:58.0 → 07:00.6` | Máy 360° vắt qua vai bắt sát gương mặt căng thẳng đang bám cành cây đứng. | **Giữ `06:58.0–06:59.8` tiếng thở gấp/nắm vỏ cây** (`-13 dBFS`). Mute `06:59.8–07:00.6` (trước câu *"ái chà"* ở `07:01`). | *(Trống.)* |
| **s11** | `00:31.6 – 00:34.4` | `2.8s` | `10:25.2 → 10:28.0` | Tay thả bụi lan buộc dây trắng đung đưa xuống dọc thân cây, chân tì sát gờ đinh. | **Giữ `10:25.5–10:28.0` tiếng dây/lá sột soạt & cạ thân cây** (`-13 dBFS`). | *(Trống.)* |
| **s12** *(Loop)* | `00:34.4 – 00:37.0` | `2.6s` | `10:07.3 → 10:09.9` | **Khung liền trước `s01`:** tụt người xuống, tay với thấp tìm điểm bám đúng trước tích tắc đinh rung. | **Giữ `10:07.3–10:09.9` hơi thở dồn + tiếng giày cạ vỏ cây** (`-12 dBFS`). **Cắt trắng BGM ở `00:36.2`** (`0.8s` im lặng trước khi loop về `s01`). | *(Trống — nối cứng về `00:00.0`.)* |

### Ghi chú âm thanh & phụ đề

* **Phụ đề `.de.srt`:** Không tách lẻ từ nối (`und`, `doch`, `im`, `der`, `nur`) thành 1 dòng riêng; mỗi dòng giữ gọn 2–5 từ dễ đọc cho cả khán giả lớn tuổi.
* **Âm lượng tổng:** VO chuẩn `-14` đến `-16 LUFS`, nhạc nền *dry tension bass/pluck* để `-26` đến `-28 dBFS` dưới VO (cắt trắng hoàn toàn tại `00:36.2–00:37.0`), các cú **raw SFX không lời** (`s01`, `s08b`, `s09`, `s12`) đẩy rõ lên `-10` đến `-13 dBFS`.
* **Trigger gợi ý:** `s01` zoom khớp `trigger: "Nagel"`, `s03` leader khớp `trigger: "Hüftgurt"`, `s05` leader khớp `trigger: "Honigjägern"`, `s07` leader khớp `trigger: "Orchidee"`, `s08a` khối giá tabular khớp `trigger: "Millionen"`, `s08b` nhát dao rơi sát sau chữ `"Bruchteil."`.

---

## 4. Config JSON cho Agent Repo

```json
{
  "slug": "gg-orchidee-rostige-naegel-short",
  "channel": "grenzgang-doku",
  "lang": "de-DE",
  "aspect": "9:16",
  "fps": 30,
  "targetDuration": 37.0,
  "sourceFile": "Phát Hiện Giò Lan Tuyệt Đẹp Trên Ngọn Cây Cao, Vàng Seo Chớ Quyết Tâm Chinh Phục! #hoalan #lanrung #rung @nêu bật.mp4",
  "ttsModel": "eleven_multilingual_v2",
  "loopToStart": true,
  "bgm": {
    "mood": "dry-tension-bass-pluck",
    "silenceDropAtEndSec": 0.8
  },
  "shots": [
    { "id": "s01", "in": "10:10.0", "out": "10:12.8", "rawAudio": ["10:10.0", "10:11.9"], "zoom": [1.0, 1.07], "trigger": "Nagel" },
    { "id": "s02", "in": "01:05.5", "out": "01:08.3", "rawAudio": null, "badge": "VIETNAM" },
    { "id": "s03", "in": "02:06.2", "out": "02:09.4", "rawAudio": null, "callout": "OHNE SEIL", "trigger": "Hüftgurt" },
    { "id": "s04", "in": "02:13.0", "out": "02:16.0", "rawAudio": ["02:13.0", "02:15.4"] },
    { "id": "s05", "in": "09:35.0", "out": "09:37.8", "rawAudio": null, "callout": "ALTE STEG-SPUR", "trigger": "Honigjägern" },
    { "id": "s06a", "in": "07:20.0", "out": "07:22.0", "rawAudio": null },
    { "id": "s06b", "in": "10:33.0", "out": "10:35.4", "rawAudio": ["10:33.0", "10:35.4"], "callout": "FELSGRUND" },
    { "id": "s07", "in": "04:04.5", "out": "04:07.1", "rawAudio": null, "callout": "ART UNBEKANNT", "trigger": "Orchidee" },
    { "id": "s08a", "in": "08:27.2", "out": "08:29.4", "rawAudio": null, "statLines": ["FRÜHER: 3–4 MIO. VND", "HEUTE: BRUCHTEIL"], "trigger": "Millionen" },
    { "id": "s08b", "in": "04:26.0", "out": "04:28.4", "rawAudio": ["04:26.0", "04:28.4"], "altInOut": ["04:35.0", "04:37.4"] },
    { "id": "s09", "in": "04:43.5", "out": "04:46.3", "rawAudio": ["04:43.5", "04:46.3"] },
    { "id": "s10", "in": "06:58.0", "out": "07:00.6", "rawAudio": ["06:58.0", "06:59.8"] },
    { "id": "s11", "in": "10:25.2", "out": "10:28.0", "rawAudio": ["10:25.5", "10:28.0"] },
    { "id": "s12", "in": "10:07.3", "out": "10:09.9", "rawAudio": ["10:07.3", "10:09.9"] }
  ]
}
```

---

## 5. Metadata `de-DE` & Lưu ý kỹ thuật / bản quyền

* **Title A (tò mò + nguy hiểm):** `Kein Seil. Nur verrostete Nägel – für eine einzige Orchidee`
* **Title B (bám khoảnh khắc đinh bung):** `Wenn mitten im Baum ein alter Nagel nachgibt`
* **Mô tả ngắn:**

  > Ohne Sicherungsseil steigt ein Sammler in Vietnam über alte, verrostete Nägel – einst von Honigjägern in den Stamm geschlagen – hinauf zu einer wilden Orchidee. Unter dem Grün warten Felsen und tiefe Höhlen. Der riskanteste Teil beginnt erst auf dem Rückweg. *(Thêm credit đúng thỏa thuận với chủ nguồn trước khi đăng.)*
* **Bình luận ghim gợi ý:** `Hättest du dich den Rückweg über die alten Nägel noch getraut?`

### Checklist kỹ thuật & bản quyền

* **Watermark `"vàng seo chớ"`:** Chữ nằm chéo cố định khoảng `68%–86%` chiều dọc ngay dưới chân nhân vật. Nếu crop mạnh để giấu chữ sẽ mất luôn khoảng sâu dưới thân cây (`s02`, `s03`, `s04`, `s12`). Hướng an toàn nhất là **xin phép và xin bản gốc sạch từ chủ kênh Vàng Seo Chớ**.
* **FPS & Kiểm tra frame:** Giữ `30 fps` (chỉ đổi `60 fps` nếu `ffprobe` báo file gốc 60 fps thật). Ở shot **`s08a` (`08:27.2–08:29.4`)**, xuất 3–4 frame quanh `08:28.0` để chọn đúng khoảng lá/thân lan nét nhất.