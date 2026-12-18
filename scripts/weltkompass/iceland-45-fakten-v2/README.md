# WeltKompass · Island: 45 Fakten — dựng lại theo v2

Bản dựng lại tập 1 theo ngân sách hình v2: B-roll trước, đồ hoạ/3D, ảnh Commons đặt trong khung. Bản v1 đã phát hành vẫn nằm nguyên ở [scripts/documentary/iceland-45-fakten/](../../documentary/iceland-45-fakten/). Bản này dùng `episodeId` riêng (`iceland-45-fakten-v2`) nên **không ghi đè** dữ liệu hay MP4 final của v1.

## Dùng lại từ v1 (không cần làm lại)
- **Lời bình:** 95 cue WAV trong `audio/documentary/iceland-45-fakten/` và mốc từng từ [words.json](../../documentary/iceland-45-fakten/words.json). Lời đọc không đổi, nên không cần thu lại.
- **Nguồn dữ kiện:** `sources` sao từ manifest v1. Tham khảo [sources.md](../../documentary/iceland-45-fakten/sources.md) và [fact-check.md](../../documentary/iceland-45-fakten/fact-check.md).
- **Nhạc nền, DEM Iceland, dữ liệu động đất Reykjanes.** Hai module riêng của v1 (`strata-3d`, `solar-orbits`) được nạp qua wrapper trong [graphics/](graphics/).

## Cách sinh manifest
Kế hoạch hình nằm trong [tools/build-manifest.py](tools/build-manifest.py), mỗi cue là một danh sách shot kèm từ cắt. Không sửa `episode.json` bằng tay.

```powershell
python scripts/weltkompass/iceland-45-fakten-v2/tools/build-manifest.py
node documentary/tools/doc.mjs lists scripts/weltkompass/iceland-45-fakten-v2/episode.json
```

## B-roll
- **Kho:** AI tìm qua Pixabay API (key trong `.env`), xem ảnh thu nhỏ và ghi chú trong [broll-pool-notes.json](broll-pool-notes.json). Clip bị loại được đánh dấu `x`: có logo, cờ, tiền nước khác, sai nước, hoặc quay trong sở thú.
- **Chia đoạn:** một clip dài được chia cho tối đa 4 shot (`budget.clipSegments` trong profile v2), nên số clip phải tải ít hơn số shot.
- **Tải và chuẩn hoá:**

```powershell
$ep = 'scripts/weltkompass/iceland-45-fakten-v2/episode.json'
node documentary/tools/pixabay.mjs fetch $ep
node documentary/tools/broll.mjs ingest $ep
```

- **Sổ nguồn:** [broll-shotlist.md](broll-shotlist.md) ghi id Pixabay của từng clip, [broll-report.md](broll-report.md) ghi kích thước và link nguồn.

## Kiểm và render
```powershell
$ep = 'scripts/weltkompass/iceland-45-fakten-v2/episode.json'
node documentary/tools/doc.mjs check $ep --final
node documentary/tools/doc.mjs compile $ep --final
python documentary/tools/prepare-render.py iceland-45-fakten-v2
node tools/render.mjs --page=documentary/index.html --data=out/documentary/iceland-45-fakten-v2/final/iceland-45-fakten-v2.js --formats=landscape --fps=30 --out=out/documentary/iceland-45-fakten-v2/final --crf=18
```
