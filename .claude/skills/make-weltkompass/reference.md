# WeltKompass v2 – tra cứu

Schema chung của engine (loại shot, `range`, `"@từ"`, `texts`, `callouts`, `camera`, transition, SFX): `.claude/skills/make-impossible-hour/reference.md`. File này chỉ ghi phần riêng của WeltKompass v2.

## Đường dẫn của một tập
| Thứ | Ở đâu |
|---|---|
| Manifest, lời, nguồn, danh sách | `scripts/weltkompass/<tập>/` (`episode.json`, `script.md`, `sources.md`, `voice-list.md`, `assets.md`, `broll-shotlist.md`, `broll-report.md`, `commons.json`) |
| Module đồ hoạ riêng của tập (wrapper địa hình…) | `scripts/weltkompass/<tập>/graphics/` |
| VO | `audio/documentary/<tập>/v001.wav…` |
| B-roll (người dùng tải) | `images/documentary/<tập>/broll/<shot_id>.mp4` + `broll/sources.txt`; bản gốc sau ingest: `broll/_orig/` |
| Ảnh Commons | `images/documentary/<tập>/commons/<id>.jpg`; sổ nguồn `source/documentary/<tập>/commons-index.json` |
| DEM, dữ liệu 3D | `source/documentary/<tập>/<vùng>-etopo60.json` |
| Đầu ra | `out/documentary/<tập>/` (dữ liệu, ảnh chụp, `timestamps.txt`, `final/`) |
Vì sao B-roll đặt theo tập (không dùng `assets/broll/` chung): shot ID (`s012`) lặp lại giữa các tập → thư mục chung sẽ ghi đè clip; theo tập thì xoá/lưu trữ cả tập gọn, và `broll.mjs` chỉ được phép biến đổi file trong thư mục của chính tập đó.

## Profile `documentary/profiles/weltkompass/v2.json`
Kế thừa v1 (font Inter, nhãn nguồn, chuyển cảnh) + `accent: #FF6B00`, document `scan: 0.22`, và `budget`:
| Khoá | Ý nghĩa |
|---|---|
| `mix` | tỉ lệ thời lượng mỗi nhóm `{broll:[.55,.65], graphic:[.20,.25], photo:[.15,.20]}` |
| `categories` | nhóm theo `kind` của shot (`clip`→broll, `still`→photo, `graphic/document/map/timeline/chapter`→graphic) |
| `graphicCategories` | ghi đè theo module: `wk-photo-card`→photo, `wk-chapter`→broll |
| `maxUses` | `kinetic-atlas` ≤ 8 shot/tập |
| `noConsecutive` | không hai shot liền cùng module (`kinetic-atlas`, `wk-big-stat`) |
| `maxAssetReuse` / `reuseExempt` | mỗi asset (asset/bg/media) dùng 1 lần; trừ `logo`, `banner` |
| `fullFrameStill: false` | cấm shot `kind:"still"` |
| `requireVideoBg` | `wk-photo-card`, `wk-big-stat`, `wk-chapter` phải có `bg` là clip |
| `minVideo` / `minPhoto` | clip ≥ 1920×1080; ảnh ≥ 1600 px cạnh dài |
| `shotSeconds` / `maxShotSeconds` | nhịp 4–6 s; cảnh báo shot > 8 s |
Preview: vi phạm = cảnh báo. `--final`: vi phạm = lỗi (không xuất). Compile in khối "Ngân sách hình" với tỉ lệ thật.

## Asset
```jsonc
// B-roll – người dùng tải từ Pexels theo broll-shotlist.md
"v-s012": { "file": "images/documentary/<tập>/broll/s012.mp4", "status": "planned",
  "broll": { "query": ["fjord aerial drone", "norway fjord cliffs"],   // 2–3 cụm TIẾNG ANH, từ cụ thể → chung
             "mustShow": "Fjord von oben, steile Felswände", "avoid": "Menschen im Vordergrund, Text, Hochformat",
             "note": "ruhige Bewegung, keine Zeitraffer" } },
// Ảnh Commons – fetch-commons.py in sẵn khối này
"p-stave": { "file": "images/documentary/<tập>/commons/p-stave.jpg", "status": "ready", "kind": "photo",
  "credit": "Tác giả · CC BY-SA 4.0" }
```
`commons.json` (đầu vào fetch-commons): `[{ "id": "p-stave", "titles": ["Urnes stavkirke 2.jpg", "Urnes Stave Church.jpg"], "label": "…", "brief": "…" }]` – tên file Commons KHÔNG kèm tiền tố `File:`; thử lần lượt từng title tới khi có ảnh đạt giấy phép + kích thước. (Tên ví dụ – lấy tên thật từ `--discover`.)
Shot ID nên đặt trước khi viết shotlist; đổi ID shot clip = đổi tên file B-roll (báo người dùng).

## Công thức shot
Mốc `at` của module nhận `"@Wort"` hoặc `"s+1.2"`. `bgDim` 0.2–0.5 tuỳ độ sáng clip.

**wk-chapter** – mở chương (nhóm broll).
```json
{ "id": "s040", "cue": "v021", "range": [0, "@Kapitel>"], "kind": "graphic", "graphic": "wk-chapter", "bg": "v-s040", "bgDim": 0.2,
  "chapterMark": "Feuer und Eis",
  "params": { "kicker": "KAPITEL 1", "title": "Feuer und Eis", "subtitle": "…", "place": "WELTKOMPASS / ISLAND" } }
```

**wk-big-stat** – một con số + nguồn (nhóm graphic). Số phải đúng với lời đọc và `sources`.
```json
{ "id": "s013", "kind": "graphic", "graphic": "wk-big-stat", "bg": "v-s013", "bgDim": 0.25, "sourceIds": ["f05"],
  "params": { "kicker": "FAKT 05 · ENERGIE", "value": "90 %", "label": "…", "side": "left", "bar": 0.9, "barLabel": "von 100 %", "at": "@neunzig" } }
```
`value` dạng `"1.200 km"`, `"90 %"`, `"−38 °C"` (định dạng de-DE, đếm lên từ 0). `source` mặc định lấy nguồn của `sourceIds`.

**wk-photo-card** – cách DUY NHẤT để ảnh tĩnh lên hình (nhóm photo).
```json
{ "id": "s021", "kind": "graphic", "graphic": "wk-photo-card", "bg": "v-s021", "bgDim": 0.35, "media": { "photo": "p-stave" },
  "params": { "kicker": "URNES · 1130", "title": "Die älteste Stabkirche", "side": "left", "focal": [0.5, 0.4], "at": "@Stabkirche" } }
```
`side` = phía đặt ảnh; `credit` mặc định lấy từ asset ảnh. Nền B-roll nên cùng chủ đề (cảnh hiện tại của địa điểm trong ảnh cũ).

**document** + scan – bản thảo, văn bản, bản đồ cổ (nhóm graphic).
```json
{ "id": "s030", "kind": "document", "asset": "d-codex", "region": [0.10, 0.30, 0.80, 0.16], "highlight": "scan" }
```
`region` = [x, y, w, h] theo tỉ lệ ảnh: camera đẩy vào vùng rồi vệt cam quét ngang.

**kinetic-atlas** – so sánh 2–3 mốc/số ngắn khi không có B-roll hợp (≤ 8/tập, không liền nhau; nền atlas, không cần bg).
```json
{ "id": "s050", "kind": "graphic", "graphic": "kinetic-atlas", "sourceIds": ["f34"],
  "params": { "heading": "Das Alþingi", "index": "FAKT 34", "items": [["930", "Versammlung in Þingvellir"], ["Heute", "Reykjavík"]], "variant": 0 } }
```

**wk-terrain-<vùng>** – bản đồ địa hình 3D, CameraSplineTour (nhóm graphic).
```json
{ "id": "s006", "kind": "graphic", "graphic": "wk-terrain-norwegen", "transition": "atlas-dissolve",
  "params": { "to": [6.85, 61.20], "name": "Sognefjord", "from": [10.75, 59.91] } }
```
Params: `to` (bắt buộc, [lon, lat]), `name`, `from` (chỉ shot 3D đầu, mặc định = điểm cuối shot 3D trước), `wide:true` (khung toàn vùng – dùng cho shot giới thiệu), `seismic:true` (hiện `events`), `title`/`subtitle`/`kicker` (chữ lớn), `dist`, `pitch` (35–45°), `bearing`.
Camera nối tiếp qua mọi shot 3D của tập (dù có shot khác chen giữa) – 3–6 shot 3D/tập, mỗi shot một chặng ngắn, thứ tự địa lý hợp lý. Shot 3D 5–8 s (chặng xa cần lâu hơn).

## Địa hình 3D cho vùng mới
1. DEM: `python documentary/tools/fetch-dem.py --bbox WEST SOUTH EAST NORTH --out source/documentary/<tập>/<vùng>-etopo60.json` (NOAA ETOPO 2022, rộng hơn đất liền 1–2°; vùng lớn tự giảm mẫu). Ghi nguồn + link truy vấn in ra vào `sources.md`.
2. Wrapper `scripts/weltkompass/<tập>/graphics/wk-terrain-<vùng>.mjs`:
```js
import grid from '../../../../source/documentary/<tập>/<vùng>-etopo60.json';
import { defineTerrain } from '../../../../documentary/profiles/weltkompass/graphics/terrain-tour.mjs';
defineTerrain('wk-terrain-<vùng>', { grid, focus: [lon, lat] /* , events: [{lon,lat,mag}], exaggeration, depthScale */ });
```
`exaggeration` (mặc định 0.00036) – vùng núi cao (Alpen, Norwegen) có thể cần giảm còn ~0.00025 để không nhọn; vùng phẳng tăng. Chụp thử 2–3 khung để chỉnh. Mẫu: `scripts/weltkompass/_v2-gallery/graphics/wk-terrain-iceland.mjs`.

## Lệnh
```powershell
$ep = 'scripts/weltkompass/<tập>/episode.json'
node documentary/tools/doc.mjs lists $ep            # voice-list.md, assets.md, broll-shotlist.md
node documentary/tools/broll.mjs ingest $ep [--dry]  # kiểm + chuẩn hoá B-roll, broll-report.md
python documentary/tools/fetch-commons.py $ep --discover "Urnes stave church"
python documentary/tools/fetch-commons.py $ep [--only p-stave]
node documentary/tools/doc.mjs check $ep [--final]
node documentary/tools/doc.mjs align $ep
node documentary/tools/doc.mjs compile $ep [--final]  # --final: lỗi ngân sách chặn xuất, ghi timestamps.txt
python documentary/tools/prepare-render.py <tập>     # sau compile --final: một track VO liền → out/documentary/<tập>/final/
```
Catalog v2 (không cần VO, kiểm hồi quy khi sửa thư viện): `node documentary/tools/doc.mjs compile scripts/weltkompass/_v2-gallery/episode.json` rồi chụp theo lệnh in ra. Ảnh chụp gallery có nhãn PREVIEW là đúng (dữ liệu preview).
