# Video 1 — Fosa de las Marianas: việc bạn cần làm

Video này sống nhờ kịch bản + giọng đọc. Hình chỉ cần tối, chuyển động chậm, vài đồ họa số liệu (tôi vẽ). Đừng cố làm đủ hết: làm các dòng **CẦN**, dòng *tùy chọn* thiếu thì tôi dùng ảnh nền tối thay.

## Đã chốt
- Tiếng Tây Ban Nha (latino neutro). Không chèn nhãn "giả tưởng" (dùng profile `the-impossible-hour/v2`). Giữ thumbnail hiện tại.
- Ảnh AI: tôi tự gắn nhãn "Ilustración/Recreación" trên video.
- Chỉ dùng ảnh/clip ngắn dùng để dựng. Tránh lấy cả đoạn phim có sẵn (phim Cameron/National Geographic, World Science Festival...) vì dễ dính Content ID.

## Quy tắc đặt tên
`vNN-mô-tả-ngắn.đuôi` — **NN là số đoạn thoại** trong `voz-es.md` (đoạn mà ảnh này hiện ra đầu tiên).
Viết thường, không dấu, nối bằng gạch ngang. Ảnh tìm hay ảnh AI đều đặt cùng kiểu. PNG hoặc JPG đều được, càng rộng càng tốt (≥ 1920 px).
Tạm thời để trong `Video 1/source/`, tôi tự chuyển khi dựng.

---

## 1. ẢNH cần có (theo thứ tự video)

Cột "Cách": **TÌM** = tìm ảnh thật, **AI** = tạo ảnh AI (prompt ở `prompts-anh-ai.md`, mục cùng tên).

| Tên file | Hiện ở đoạn | Cách | Nội dung | Mức |
|---|---|---|---|---|
| `v02-ventana-agrietada.png` | v02, v22 | AI | Hai người quay lưng nhìn cửa sổ nứt trong khoang cầu — **đã có** | ĐÃ CÓ |
| `v04-esfera-sola.png` | v04, chương 7 | AI | Khoang cầu thép nhỏ xíu giữa bóng tối | *tùy chọn* |
| `v07-deepsea-challenger.jpg` | v07–v08 | TÌM | Ảnh tàu Deepsea Challenger | CẦN |
| `v08-cameron-esfera.png` | v08 | AI | Bóng người co ro trong khoang cầu một người | CẦN |
| `v16-columna-1.png` | v16 | AI | Nước còn chút sáng xanh (200 m) | CẦN |
| `v16-columna-2.png` | v16 | AI | Gần như đen (1.000 m) | CẦN |
| `v16-columna-3.png` | v17 | AI | Đen tuyệt đối, hạt tuyết biển (hadal) | CẦN |
| `v18-hms-challenger.jpg` | v18–v19 | TÌM | Tranh/ảnh tàu HMS Challenger | *tùy chọn* |
| `v20-trieste.jpg` | v20–v21 | TÌM | Ảnh bên ngoài tàu Trieste (phao + khoang cầu) | CẦN |
| `v21-trieste-piccard-walsh.jpg` | v21–v23 | TÌM | Piccard và Walsh trong khoang — **đã có** (ảnh F2 cũ, đổi tên) | ĐÃ CÓ |
| `v25-robots.jpg` | v25 | TÌM | Một ảnh Nereus / Kaiko / tàu của Vescovo | *tùy chọn* |
| `v30-sombra-megalodon.png` | v29–v30 | AI | Chỉ cái **bóng** cá mập khổng lồ | CẦN |
| `v33-pez-caracol.jpg` | v33 | TÌM (không có thì AI) | Cá ốc Mariana, trong mờ như thạch | CẦN |
| `v35-anfipodo.jpg` | v35 | TÌM | Hirondellea gigas hoặc giáp xác hadal bất kỳ | *tùy chọn* |
| `v36-xenofioforo.jpg` | v36 | TÌM (không có thì AI) | Xenophyophore | *tùy chọn* |
| `v39-bolsa-plastico.jpg` | v38–v40 | TÌM | Túi nhựa/rác ở đáy biển sâu | CẦN |
| `v43-fondo-vacio.png` | v43–v44 | AI | Đáy biển trống, một đốm sáng xa | CẦN |
| `relleno-1.png`, `relleno-2.png` | chỗ trống | AI | 2 ảnh nước tối bất kỳ để đệm | *tùy chọn* |

Prompt ảnh AI: xem `prompts-anh-ai.md`, tiêu đề mỗi mục chính là tên file.

### Từ khóa tìm ảnh TÌM (gõ tiếng Anh, trên NOAA Ocean Exploration, hoặc Google Images/Wikimedia Commons)

| File | Từ khóa thử theo thứ tự | Ở NOAA |
|---|---|---|
| `v07-deepsea-challenger` | `Deepsea Challenger` · `Mariana Trench submersible` | Khó có → thử Wikimedia Commons: `Deepsea Challenger` |
| `v18-hms-challenger` | `HMS Challenger expedition` · `Challenger Deep history` | Trung bình → Wikimedia: `HMS Challenger 1872` |
| `v20-trieste` | `Trieste bathyscaphe` · `Piccard Walsh 1960` | Khó có → history.navy.mil, Wikimedia: `Bathyscaphe Trieste` |
| `v25-robots` | `Nereus hybrid vehicle` · `Kaiko ROV` · `Limiting Factor Vescovo` | Khó có → WHOI, JAMSTEC |
| `v33-pez-caracol` | `Mariana snailfish` · `Pseudoliparis swirei` · `hadal snailfish` | Trung bình |
| `v35-anfipodo` | `hadal amphipod` · `Hirondellea gigas` | Trung bình |
| `v36-xenofioforo` | `xenophyophore` · `giant single-celled organism deep sea` · `Sirena Deep` | Trung bình-cao |
| `v39-bolsa-plastico` | `deep-sea debris` · `plastic bag seafloor` · `NOAA Deep-Sea Debris Database` | Cao |

Từ khóa chung cho cảnh nước tối/đáy biển: `Okeanos Explorer Marianas` · `Deep Discoverer` · `marine snow` · `bioluminescence` · `Mariana Trench Marine National Monument`.

---

## 2. ÂM THANH

| Tên file | Dùng ở | Cách |
|---|---|---|
| `v01.wav` … `v44.wav` | giọng đọc, đúng đoạn trong `voz-es.md` | Tạo bằng giọng AI (xem mục 3) |
| `sfx-crujido.wav` | v01 (hook) và v22 | Tiếng nứt khô, **một nhịp**. Tìm freesound.org: `glass crack single` |
| `ambient.mp3` | cả video, rất nhỏ | Drone/nước dưới biển chạy liền |
| `musica-tension.mp3` | v03–v04 | Nhạc căng tăng rồi hạ |
| `musica-cierre.mp3` | v43–v44 | Nhạc kết nhẹ |
| `intro-logo.mp4` hoặc `.png` | sau v04, 5 giây | Logo kênh + nốt trầm (làm sau) |
| `teaser-siguiente.mp4` | sau v44, 5–10 giây | Teaser video sau (làm sau cùng) |

Nhạc ambient + căng + kết nếu chỉ có một track dài thì cũng được, tôi cắt/nổi tùy track. Nhạc đã lọc bản quyền (YouTube Audio Library, Pixabay Music...).

## 3. GIỌNG AI
- File thoại: `voz-es.md`, 44 đoạn, mỗi đoạn một file. Không dán các dòng `#vNN`/`==` vào TTS.
- Chọn giọng **latino neutro**, trầm, chậm, ấm. Thử v01–v04 trước.
- Từ hay đọc sai (nếu sai, viết phiên âm trong prompt hoặc dùng từ điển phát âm của công cụ):
  Challenger = "chálenyer" · Burj Khalifa = "burch jalífa" · Piccard = "pikár" · Walsh = "uálsh" · Kaiko = "kái-ko" · Nereus = "néreus" · Vescovo = "véskovo" · TMAO = "te-eme-a-o" · Hirondellea gigas = "iron-dé-lea jí-gas" · Seabed = "síbed" · xenofióforo = "ze-no-fió-fo-ro".

## 4. TÔI VẼ bằng code (bạn không làm gì)
Cột nước so Everest/Burj/Eiffel (v06) · thanh áp suất (v10) · cốc xốp co lại (v11) · hai mảng kiến tạo chìm (v14) · Grand Canyon cạnh rãnh (v15) · thang độ sâu (v16) · timeline các lần lặn 1875→2019 (v18–v25) · bản đồ đáy biển xám (v28) · biểu đồ giới hạn cá (v33) · thẻ chương 1–7 · kính nứt (v02/v22, tĩnh; hoạt hình lan nứt nếu bạn muốn, cần thêm loại cảnh mới).

## 5. Dữ kiện cần kiểm trước khi tạo giọng
Từ brief gốc: độ sâu lúc kính Trieste nứt; sinh vật Piccard/Walsh thấy (cá dẹt vs hải sâm); Seabed 2030 ~27%; chương trình megalodon 2013; độ sâu Kaiko/Nereus/Cameron; Hirondellea gigas; xenophyophore ở Sirena Deep; vi nhựa trong giáp xác; chiều dài/rộng rãnh.

Tôi thêm các chỗ nghi (từ trí nhớ, chưa kiểm):

| Đoạn | Nghi vấn | Gợi ý sửa nếu đúng |
|---|---|---|
| v19 | "Ochenta años después" từ 1875 đến Challenger II (~1951) chỉ ~76 năm | "Setenta y seis años después" |
| v33 | Kỷ lục cá sống ~8.300 m có thể ở rãnh Izu-Ogasawara, không phải Mariana; "22 cm tối đa" cũng cần đối chiếu | Tách cá ốc Mariana và kỷ lục cá nói chung |
| v28 / v43 | "27% đã lập bản đồ" vs "70% chưa lập" lệch nhau; số Seabed 2030 đổi mỗi năm | Lấy số mới nhất trên seabed2030.org |
| v36 | "fosa Sirena" | "Sirena Deep, một phần hệ rãnh Mariana" |
| v14 | "placa de las Marianas" thường là mảng Philippine Sea/tiểu mảng Mariana | Giữ nếu nói đơn giản, nhưng nên kiểm |

## 6. Thumbnail
Giữ `thumbnail.png`. Khi tải lên xuất 1280×720 (< 2 MB), xem thanh "11,000m" không bị nhãn thời lượng góc dưới phải che.

## 7. Bộ tối thiểu nếu chỉ có một buổi
1. Giọng 44 đoạn.
2. Ảnh CẦN: `v07`, `v08`, `v16-columna-1/2/3`, `v20`, `v30`, `v33`, `v39`, `v43` + 2 ảnh đã có.
3. Âm thanh: `sfx-crujido`, `ambient`, `musica-tension`, `musica-cierre`.
4. Còn lại tôi lo.

## 8. Bước tiếp
Bạn kiểm dữ kiện mục 5 → tôi sửa `voz-es.md` → bạn tạo giọng. Bạn gom ảnh/âm thanh vào `source/` theo đúng tên → tôi dựng `episode.json`, vẽ đồ họa, chạy `check` → `compile` → chụp thử. Render đầy đủ chỉ khi bạn yêu cầu.
