# WeltKompass v2 · Quy tắc viết kịch bản tiếng Đức

Áp dụng khi lên dàn ý, viết mới, biên tập hoặc rà `script.md` và `voice-list.md`. Lời bình dùng Hochdeutsch (`de-DE`), xưng `du`, hướng tới khán giả DACH.

## Một nghịch lý trung tâm, 4–6 chương

- Viết nghịch lý địa lý, lịch sử hoặc văn hóa thành một câu hỏi cụ thể mà cả tập sẽ giải đáp. Chẳng hạn, *Warum stehen am Rand der Namib Häuser mit deutschen Giebeln?*
- Dành 3–4 phút cho mỗi chương chính. Mỗi chương đưa ra một phần lời giải cho câu hỏi trung tâm. Loại những dữ kiện chỉ thú vị khi đứng riêng và cấu trúc kiểu bách khoa, chẳng hạn chia 20 phút thành 40 mẩu không liên quan.
- Mỗi chương đi qua bốn nhịp. Mở tại một địa điểm hoặc tình huống con người cụ thể. Nêu ma sát hoặc mâu thuẫn. Giải thích cơ chế địa lý, kỹ thuật hay xã hội chi phối nó. Chốt bằng hệ quả bất ngờ nảy sinh từ cơ chế đó, rồi nối sang vấn đề của chương tiếp theo. Chương cuối và phần kết trả lời câu hỏi đã đặt ở hook.
- Cộng thời lượng dự kiến của hook, các chương và phần kết ngay ở dàn ý để chọn số chương phù hợp với độ dài tập.

## Hook trong 30–45 giây đầu (`v001`–`v007`)

1. Đặt người xem giữa hai hình ảnh hoặc hai thực tế đối lập trong cùng một tình huống.
2. Chỉ ra vì sao chuyện đó khó xảy ra theo lẽ thường và ai bị ảnh hưởng.
3. Đặt câu hỏi trung tâm rồi bước thẳng vào chương 1. Bỏ lời chào, giới thiệu kiểu bưu thiếp và điểm danh các chương.

Đọc thử cả bảy cue như một đoạn liền. Ở 140–150 từ/phút, 30–45 giây tương ứng khoảng 70–110 từ, nên dùng hai câu ngắn mỗi cue. Đo lại thời lượng mở đầu theo VO khi có bản thu.

## Giọng kể và câu chuyển

- Kể như đang trò chuyện với một người bạn thông minh. Tham chiếu sự tò mò, hài hước khô và quan sát đời thường của `@GOLOVOLOMTV` và phim tài liệu ARTE/ZDF. Khi hữu ích, so sánh một con số hay cơ chế với thứ khán giả DACH dễ hình dung như bể bơi, thủ tục hành chính hoặc hóa đơn sinh hoạt. Gắn so sánh với tình huống của con người trong chương.
- Tạo kịch tính bằng ma sát, số liệu và hậu quả có thật. Bỏ các từ cảm thán giật tít như *unglaublich!* và *schockierend!*.
- Thay lời rào đón kiểu *eine einzelne Zahl erfasst das nicht* hay *das hängt von den jeweiligen Regelungen ab* bằng dữ kiện cụ thể. Nếu giới hạn làm thay đổi ý nghĩa, nói rõ nhóm người, địa bàn, niên độ hoặc điều kiện áp dụng ngay trong câu chứa dữ kiện. Dùng câu cuối để đưa câu chuyện tới hệ quả.
- Lời bình mô tả hiện tượng ngoài đời. Loại mọi lời chỉ vào ảnh, video, bản đồ đang chiếu hoặc màn hình như *auf diesem Foto siehst du*, *im Video erkennt man*, *eine gute Aufnahme zeigt* và *auf dem Bildschirm*. Thay câu hẹn *dieses Thema begegnet uns später noch* bằng mối liên hệ cụ thể giữa hệ quả vừa kể và vấn đề tiếp theo. Chỉ dẫn ảnh, đồ họa và cảnh quay nằm trong ghi chú hình ở `script.md`.

## Cue và văn bản cho ElevenLabs

- Dùng giọng người dùng đã chốt hoặc giọng mặc định của kênh trong [`voice.json`](../../../scripts/weltkompass/voice.json). Khi thử giọng khác, ưu tiên giọng bản ngữ `de-DE` với Hochdeutsch, lối kể tự nhiên và phát âm rõ số liệu, địa danh. So các ứng viên trên cùng một đoạn lời thực tế. Ghi tên giọng, Voice ID, model và thiết lập đã dùng. Với tập dài, nhắm 140–150 từ tiếng Đức/phút, khoảng 3.000–3.200 từ lời bình cho tập 21–22 phút. Khi dự trù, tính cả khoảng nghỉ và đối chiếu với bản thu thực tế.
- Mỗi cue `v001`, `v002`… gồm đúng hai câu liên quan tự nhiên và ăn khớp với nhịp hình. Dùng cùng mã cue và lời đọc trong `script.md`, `voice[].text` của manifest và `voice-list.md`, kể cả khi xuất theo chương. Viết số và chữ viết tắt theo cách đọc thành tiếng khi dễ gây vấp.
- Trong lời đưa vào TTS, đổi macron `ō` và `ū` thành `o` và `u` ở địa danh cần chuẩn hóa, như `Hokkaido`, `Tokaido`, `Chuo`. Áp dụng từ phần lời trong `script.md` hoặc nguồn sinh manifest để văn bản nhất quán. Giữ chính tả nguồn ở nhãn bản đồ, chỉ dẫn hình và trích dẫn khi cần.
- Ở đầu mỗi khối chương có địa danh nước ngoài, kể cả hook, đặt dòng **Phát âm** với gợi ý ngắn bằng âm quen thuộc với người nói tiếng Đức. Nếu chia một chương thành nhiều lượt tạo VO, ghi lại gợi ý cho các tên có trong từng lượt. Chỉ dán phần lời đọc vào ElevenLabs. Tên chương, mã cue, chú thích hình và hướng dẫn phát âm nằm ngoài phần sao chép.
- Rà số liệu, thứ hạng, chức danh, trạng thái công trình và mốc sự kiện theo ngày dự kiến phát hành. Với sự kiện theo chu kỳ, kiểm tra kỳ sắp tới. Chỉ nêu năm hoặc ngày cụ thể khi nguồn xác nhận. Giữ niên độ của số liệu và dùng mốc quá khứ khi cần để giải thích diễn biến.

## Ví dụ biên tập

**Chưa đạt**

> Auf einem Foto erkennt man die Wüste Namib. Die Niederschlagsmenge liegt bei unter zwanzig Millimetern. Ob dort Leben möglich ist, hängt vom jeweiligen Standort ab.

**Đạt**

> An der Küste der Namib fällt kaum Regen, obwohl der Atlantik direkt vor den Dünen liegt. Immer wieder zieht Nebel vom kalten Meer über den Sand und bringt Wasser für Pflanzen und Tiere.

Tần suất sương mù thay đổi theo khoảng cách tới bờ biển. [Kế hoạch quản lý Namib Sand Sea, tr. 11](https://www.meft.gov.na/files/files/Management%20Plan%20-%20Namib%20Sand%20Sea.pdf#page=11) · [Hồ sơ đề cử UNESCO, tr. 17](https://whc.unesco.org/uploads/nominations/1430.pdf#page=45)

## Kiểm tra trước khi duyệt và giao VO

- **Trước khi duyệt `script.md`** — Tóm tắt được nghịch lý trong một câu. Hook đủ ba nhịp trong 30–45 giây. Mỗi chương có cơ chế, hệ quả, cầu nối và đóng góp vào lời giải. Đọc liền lời bình để phát hiện câu chỉ màn hình, lời rào đón và câu chuyển chung chung. Kiểm số từ, hai câu mỗi cue, nguồn và niên độ.
- **Trước khi giao `voice-list.md`** — So khớp từng cue với kịch bản và manifest sau lần sinh danh sách cuối. Kiểm macron, dòng **Phát âm** ở đầu từng khối có địa danh nước ngoài và phần văn bản thực tế sẽ dán vào ElevenLabs.
