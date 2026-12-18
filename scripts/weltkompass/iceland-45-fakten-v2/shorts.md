# Island · 5 YouTube Shorts

Các đoạn dùng cue liền mạch trong timeline đã align. Mốc nguồn dưới đây tính từ đầu bản ngang. Thời lượng dọc được làm tròn lên khung hình để giữ đủ WAV của cue cuối.

| Short | Cue | Mốc nguồn | Thời lượng ở 30 fps |
|---|---|---|---:|
| [01](shorts-01.json) | v012–v015 | 02:21.535–03:11.003 | 49,500 s |
| [02](shorts-02.json) | v022–v024 | 04:35.602–05:23.256 | 47,667 s |
| [03](shorts-03.json) | v044–v047 | 09:29.776–10:22.979 | 53,233 s |
| [04](shorts-04.json) | v058–v061 | 12:36.447–13:31.360 | 54,933 s |
| [05](shorts-05.json) | v064–v067 | 13:59.662–14:56.050 | 56,400 s |

## Khung mở 2,4 giây

| Short | Chữ trên khung mở | Hình mở |
|---|---|---|
| 01 | Tomaten im Winter? | Cận cảnh hái cà chua, cắt sang hơi nước địa nhiệt. |
| 02 | Island ohne Mücken? | Ảnh cận loài *Culiseta annulata*, ghi rõ là ảnh minh họa loài. |
| 03 | Date geplant. Verwandt? | Ngón tay chạm màn hình điện thoại, có nhãn `Symbolbild`. |
| 04 | In der NATO. Ohne Armee? | Ảnh vệ tinh Iceland trên nền cảnh quay tàu rời cảng. |
| 05 | Ein Burger in der Vitrine? | Cận burger và khoai rơi vào khung, có nhãn `Symbolbild`. |

Chữ và hình xuất hiện từ khung đầu, đồng thời WAV của cue đầu bắt đầu theo timeline. Các cảnh mở lấy từ tư liệu đã có của Tập 1, gồm ảnh minh họa loài muỗi từ bản v1. Sau 2,4 giây, hình trở lại timeline của từng Short tại đúng thời điểm lời đọc.

## Tiêu đề và mô tả tiếng Đức

### 01 · Wie Island mit Erdwärme Tomaten zieht

In Island wärmt heißes Wasser aus der Tiefe Wohnungen und Gewächshäuser. Wie wachsen so selbst im Winter Tomaten?

#Shorts #Island #Geografie #Fakten #WeltKompass

Nguồn đối chiếu. [Orkustofnun](https://orkustofnun.is/en/natural_resources/district_heating), [Friðheimar](https://fridheimar.is/horticulture/).

### 02 · Drei Mücken in Island: Was 2025 in Kjós geschah

An einem Köder für Schmetterlinge tauchten drei Stechmücken auf. Was der Fund von 2025 verriet und warum der Polarfuchs unter Islands Landsäugetieren eine Ausnahme ist.

#Shorts #Island #Geografie #Fakten #WeltKompass

Nguồn đối chiếu. [Náttúrufræðistofnun · ghi nhận ở Kjós tháng 10/2025](https://www.natt.is/is/frettir/2025/10/moskitofluga-greind-islandi-i-fyrsta-sinn).

### 03 · Islands Verwandtschafts-App: Woher kam die Dating-Story?

Babynamen stehen in einem Register. Eine App auf Basis von Íslendingabók konnte 2013 sogar zeigen, wie eng zwei Menschen verwandt waren.

#Shorts #Island #Geografie #Fakten #WeltKompass

Nguồn đối chiếu. [Ísland.is · đặt tên](https://island.is/en/name-giving), [deCODE · cuộc thi Íslendinga-App](https://www.islendingaapp.is/category/app/).

### 04 · Island in der NATO – ganz ohne eigene Armee?

Island gründete die NATO mit und hat keine stehenden Streitkräfte. Was seine Lage im Nordatlantik bedeutet und wie Freiwillige im Hochland Menschen retten.

#Shorts #Island #Geografie #Fakten #WeltKompass

Nguồn đối chiếu. [NATO · vai trò của Iceland](https://www.nato.int/en/news-and-events/articles/news/2025/05/28/nato-secretary-general-welcomes-icelandic-prime-minister-to-nato-headquarters).

### 05 · Warum Island einen McDonald’s-Burger ausstellte

2009 schlossen Islands damalige McDonald’s-Filialen. Ein Mann kaufte vorher Burger und Pommes. Jahre später stand seine Bestellung in einer Ausstellung.

#Shorts #Island #Geografie #Fakten #WeltKompass

Nguồn đối chiếu. [The Guardian · đóng cửa năm 2009](https://www.theguardian.com/world/2009/oct/27/mcdonalds-to-quit-iceland), [Iceland Review · phần ăn được trưng bày](https://www.icelandreview.com/news/icelands-last-mcdonalds-order-just-turned-ten/).

## Render từ gốc repo

Các file `shorts-01.js` đến `shorts-05.js` đã sẵn sàng trong thư mục `shorts/hooks`. Lệnh PowerShell dưới đây ghi MP4 vào cùng thư mục để giữ các bản xuất trước.

```powershell
$shortsOut = 'out/documentary/iceland-45-fakten-v2/shorts/hooks'
foreach ($shortName in 'shorts-01','shorts-02','shorts-03','shorts-04','shorts-05') {
    node tools/render.mjs --page=documentary/index.html "--data=$shortsOut/$shortName.js" --formats=portrait --fps=30 "--out=$shortsOut" --crf=18
    if ($LASTEXITCODE -ne 0) { throw "Render $shortName thất bại (mã $LASTEXITCODE)." }
}
```

MP4 có tên từ `shorts-01_portrait.mp4` đến `shorts-05_portrait.mp4`. B-roll phủ kín khung 1080×1920, crop giữa và zoom chậm. Phụ đề Đức tô sáng từng từ theo `words.json`. Thẻ và phụ đề nằm trong x=80–1000 và y=180–1600. WAV gốc của v058 có câu “Sie erfüllen unterschiedliche Aufgaben” với chủ ngữ “Sie” thiếu từ quy chiếu rõ ràng. Short 04 giữ nguyên câu đó.

Để tái tạo các file JS sau khi dọn `out/` hoặc chỉnh năm manifest:

```powershell
node documentary/tools/doc.mjs compile scripts/weltkompass/iceland-45-fakten-v2/episode.json --final --out=out/documentary/iceland-45-fakten-v2/shorts/source
node scripts/weltkompass/iceland-45-fakten-v2/tools/build-shorts.mjs
```
