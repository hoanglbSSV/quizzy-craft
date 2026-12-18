# Danh sách thoại · Honigdachs

Tạo bằng ElevenLabs, model **Eleven Multilingual v2**. Văn bản giống hệt [script.md](script.md): 224 từ, khoảng 88–92 giây.

## Chọn giọng

- Nam, tiếng Đức chuẩn (Hochdeutsch), giọng trung–trầm.
- Kể kiểu **tỉnh bơ, như đang kể chuyện phiếm**, không phải giọng phim tài liệu trang nghiêm. Câu đùa phải "rơi" nhẹ, không cường điệu.
- Tốc độ khoảng 150 từ/phút. Điểm xuất phát: Speed 1.0, Stability 40–50 (thấp hơn kênh WeltKompass để giọng có màu hơn), Similarity 75, Style 10–20.
- Ghi lại tên giọng, Voice ID và các thông số đã dùng để làm cả kênh Wilde Typen cùng một giọng.

## Cách xuất

**Khuyên dùng:** xuất **một file cho mỗi cue** (7 file), đặt ở `audio/wilde-typen/honigdachs/`:
`c01.mp3` … `c07.mp3` (MP3 hoặc WAV đều được). Cách này cho phép tạo lại riêng một câu chưa ưng mà không phải làm lại cả bài.

Nếu xuất một file liền cho cả bài, đặt tên `full.mp3`. AI sẽ cắt thành cue bằng whisper.

Cắt bớt khoảng lặng thừa ở đầu và cuối mỗi file. Trong file không có nhạc.

## Lời theo cue

Dấu `…` là chỗ dừng ngắn để câu đùa có nhịp. Khi dán vào ElevenLabs, có thể giữ nguyên dấu gạch ngang `–` vì nó cũng tạo nhịp nghỉ. Nếu dấu `…` làm giọng ngập ngừng quá, hãy xoá đi.

### c01 · Hook
**Nhấn:** *tödliche*, *Nickerchen* (đọc thản nhiên, như chuyện thường).
```
Was machst du, wenn dich eine tödliche Giftschlange beißt? … Der Honigdachs macht einfach ein kurzes Nickerchen.
```

### c02
**Nhấn:** *zwei Hobbys*; hai vế "Kämpfen – und auf dem Weg zum nächsten Kampf sein" có nhịp nghỉ ở giữa. Danh sách "Löwen, Hyänen oder Leoparden?" đọc nhanh và gọn.
```
Dieses kleine Tier aus Afrika und Asien hat nämlich genau zwei Hobbys: Kämpfen – und auf dem Weg zum nächsten Kampf sein. Löwen, Hyänen oder Leoparden? Dem Honigdachs ist das ziemlich egal.
```

### c03
**Nhấn:** dừng trước *Nicht aber dieser Typ.*
```
Erwischt ihn doch mal eine Giftschlange, fällt er erst mal in Ohnmacht. Jeder andere wäre jetzt Geschichte. … Nicht aber dieser Typ. Viele Schlangengifte wirken bei ihm schwächer – er schläft das einfach aus. Ein paar Stunden später wacht er auf, schüttelt sich kurz – und isst die Schlange einfach fertig.
```

### c04
**Nhấn:** *fette Bienenlarven* (hơi thích thú).
```
Aber es wird noch besser. Sein Name verrät sein Lieblingsessen: Honig – und vor allem fette Bienenlarven, direkt aus dem Nest wilder Bienen. Tausende wütende Bienen auf engstem Raum? Für die meisten Tiere eine ganz schlechte Idee.
```

### c05
**Nhấn:** *in seiner eigenen, lockeren Haut*.
**Phát âm:** "sechs Millimeter" phải đọc thành chữ, không đọc "6 mm".
```
Der Honigdachs spaziert einfach rein. Seine Haut ist am Nacken rund sechs Millimeter dick – viele Stiche kommen da nicht durch. Packt ihn ein Raubtier, dreht er sich in seiner eigenen, lockeren Haut einfach um – und beißt zurück.
```

### c06
**Nhấn:** *fassungslos* (đọc chậm lại một chút).
```
Sogar Leoparden haben vor ihm keine Ruhe. Es gibt Aufnahmen, auf denen ein Honigdachs einem Leoparden auf den Baum folgt – und sich an dessen Beute bedient. Der Leopard schaut nur … fassungslos zu.
```

### c07 · Kết
**Nhấn:** dừng ngắn trước *im Format eines Dackels*; câu hỏi cuối đọc thân thiện.
```
Kurz gesagt: Der Honigdachs hat vor niemandem Respekt. Ein echter Endgegner … im Format eines Dackels. Welches Tier ist noch verrückter? Schreib's in die Kommentare.
```

## Kiểm tra sau khi tạo

- Từ *Honigdachs* phải được đọc rõ với trọng âm ở âm tiết đầu: HO-nig-dachs.
- Cụm *Schreib's* phải đọc liền thành "schreibs".
- Tổng thời lượng 7 file nên trong khoảng 85–95 giây. Nếu dài quá 95 giây, tăng Speed lên 1.05.
