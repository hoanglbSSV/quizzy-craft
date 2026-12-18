# Chọn giọng nam tiếng Đức trên ElevenLabs

**Chất giọng cần tìm:** Nam bản ngữ Hochdeutsch, trung–trầm, rõ phụ âm và số, có độ tò mò trong câu hỏi. Cách kể như một người hiểu địa lý dẫn bạn đọc bản đồ. Hook cần lực, còn các đoạn số liệu nên điềm tĩnh. Mốc thử 130–140 từ/phút, ưu tiên khoảng 135.

## Chọn giọng trong khoảng 10 phút

1. Mở **Voices → Voice Library**. Lọc tiếng **German**, **Male**, accent **German / Germany** nếu giao diện có. Tìm trong nhóm **Narrative & Story**, hoặc thử các từ khóa `documentary`, `narrator`, `warm`, `Hochdeutsch`. Kiểm nhãn tiếng bản ngữ trên hồ sơ giọng. Lưu 2–3 giọng vào My Voices. [Voice Library](https://elevenlabs.io/docs/eleven-creative/voices/voice-library) · [Cách đọc nhãn ngôn ngữ](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/which-voices-in-the-voice-library-are-native-to-a-specific-language)
2. Tạo cùng một mẫu dưới đây cho từng giọng. Bắt đầu với **Eleven Multilingual v2** cho lời bình dài. Nếu có các nút tương ứng, thử Speed 1.00, Stability 50, Similarity 75, Style 0. Đây là điểm xuất phát. Điều chỉnh nhịp và mức diễn cảm sau khi nghe cùng một nội dung. [Mô hình ElevenLabs](https://elevenlabs.io/docs/overview/models) · [Voice settings](https://elevenlabs.io/docs/eleven-creative/playground/text-to-speech)
3. So theo thứ tự: phát âm Đức tự nhiên và tên Iceland rõ → câu hỏi có lực → giữ giọng ổn định từ hook đến câu số liệu → đo tốc độ bằng số từ chia số phút thực. Chọn một giọng và ghi lại **tên, Voice ID, model, speed, stability, similarity và style** để dùng cho mọi cue.
4. Trong **Studio**, dùng Pronunciations Editor nếu có. Nghe mẫu tham chiếu, thử alias trên đúng giọng đã chọn, rồi lưu alias đã đạt. Giữ nguyên chính tả Iceland trong chữ trên màn hình và trong manifest. Gửi kèm alias nếu nó làm kết quả Whisper khác chữ gốc. [Pronunciations Editor](https://elevenlabs.io/docs/help-center/product/studio/studio/how-do-i-use-the-pronunciations-editor-in-studio) · [Từ điển phát âm](https://elevenlabs.io/docs/eleven-api/guides/how-to/text-to-speech/pronunciation-dictionaries)

## Đoạn A/B để dán thử

> Vor Islands Küste wächst eine neue Insel aus dem Meer. Sie heißt Surtsey. In Þingvellir öffnet sich eine ganze Zone aus Spalten und Verwerfungen. Eine davon ist Silfra. Unter dem Vatnajökull kann vulkanische Wärme Eis schmelzen. Und mitten in Reykjavík führt uns eine ganz andere Spur zu Huldufólk und zum Alþingi. Was hat diese Landschaft mit dem Leben der Menschen zu tun? Im Herbst zweitausendfünfundzwanzig wurden in Island Mücken nachgewiesen.

Đoạn kiểm giọng được soạn để thử âm, không nằm trong file thoại thành phẩm. Cách xử lý tên khó:

| Tên | Ghi chú nghe kiểm |
|---|---|
| Þingvellir, Alþingi | Thử âm đầu `Þ` vô thanh như th trong tiếng Anh “thin”. Nghe nguyên cả tên trước khi chốt alias. |
| Reykjavík, Vatnajökull | So nhịp âm tiết và trọng âm theo mẫu bản ngữ. Dùng cùng một cách đọc ở mọi lần nhắc. |
| Surtsey, Silfra, Reynisfjara, Kjós | Thử cả trong câu dài và câu ngắn. So vị trí ngắt để tên vẫn rõ khi đọc nhanh. |
| Huldufólk, Jólasveinar, Jólabókaflóð | Giữ dấu đúng trên hình. Dùng alias cho TTS khi cần và nghe lại theo câu. |
| Culiseta annulata, Íslendingabók, Bjórdagurinn | Thử trước khi tạo cả chương, vì mô hình có thể đổi cách đọc giữa các lượt. |

[Mẫu tham khảo cách đọc địa danh Iceland](https://guidetoiceland.is/history-culture/how-to-pronounce-icelandic-place-names)

## Giao VO thế nào để mất ít thời gian nhất

- **Lượt đầu:** lấy lời thật từ [voice-list.md](voice-list.md), xuất `v001.wav` đến `v006.wav` để ráp khoảng 83 giây đầu. Nếu muốn nghe hết mục Silfra, xuất thêm `v007.wav`. Có thể giữ mẫu A/B riêng ngoài thư mục VO.
- **Ít thao tác nhất sau khi duyệt:** dán [7 khối lời theo chương](voice-chapters.md) vào Studio, xuất từng chương và đặt đúng tên ở `audio/documentary/iceland-45-fakten/chapters/`. Giữ file chương gốc để căn và cắt cue cục bộ sau khi giao. [Studio và tùy chọn xuất](https://elevenlabs.io/docs/eleven-creative/products/studio)
- **Nếu xuất theo cue:** đặt các file đúng tên từ `voice-list.md` vào `audio/documentary/iceland-45-fakten/`. Dùng WAV PCM mono nếu có. MP3 cũng dùng được khi cập nhật phần đuôi trong manifest. Giữ khoảng nghỉ tự nhiên giữa câu và cắt phần lặng thừa ở biên. File chỉ có lời dẫn.
