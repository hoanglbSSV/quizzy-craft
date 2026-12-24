# Thư viện đồ hoạ động — Graphic B-roll Kit (`documentary/graphics/`)

Trung lập kênh, chạy offline 100% (bundle qua `esbuild`), tương thích cả `1920×1080` (16:9) lẫn `1080×1920` (9:16 + `safeZone: "shorts"`).
Mỗi module đăng ký `window.DOC_GFX['<tên>'] = { build, update }`. Shot gọi bằng `"graphic": "<tên>"` + `"params": {...}`.
`doc.mjs compile` tìm module theo thứ tự: `<thư mục tập>/graphics/` → `documentary/profiles/<channelId>/graphics/` → `documentary/graphics/` (dùng chung).

## Bảng chọn nhanh 6 module editorial chuẩn (dùng cho tập mới & kênh mới)

| Module | Dùng khi lời đọc cần… | Format & điểm mạnh | Params chính |
|---|---|---|---|
| `geo-map` (`.mjs`) | bản đồ quốc gia, biên giới chung, tuyến bay/hành trình, vị trí thành phố | 16:9 & 9:16 (`safeZone:"shorts"`), dữ liệu thật `world-atlas` + `d3-geo`, coastal echo contours, pin 45°, nhãn tuyến `<textPath>`, thước tỷ lệ ô đen/trắng, hoa gió | `theme`, `themeOverrides`, `bounds`, `highlights`, `borderLines`, `routes`, `pins`, `camera`, `stats`, `statsPosition`, `kicker/title/subtitle/note` |
| `terrain-tour` (`.mjs`) | bay 3D qua địa hình thật có độ cao (núi, đảo, vịnh, đèo) | 16:9 & 9:16, phủ ảnh vệ tinh thật (`fetch-satellite.py`) × hillshade DEM + biên giới GeoJSON + ACESFilmic/IBL + nhãn 45° chữ trần | Wrapper gọi `defineTerrain(name, { grid, focus, focusIso })` + `media:{satellite}` + `params:{from,to,name,elevLabel,landmarks,clouds}` |
| `parallax-25d` (`.mjs`) | minh họa vật thể/công trình/động vật thật có chiều sâu | 16:9 & 9:16, ảnh nền thật + chủ thể tách nền PNG (`fg`) di chuyển khác tốc độ 2.5D + bụi/hạt giấy + chú thích 45° bám chủ thể | `media:{bg,fg}`, `theme`, `themeOverrides`, `bgBlur/bgDesaturate/bgDim`, `fgScale/fgAnchor`, `camera`, `atmosphere`, `annotations`, `stats`, `note` |
| `compare-bars` (`.mjs`) | so sánh 2–6 đại lượng (chiều cao, tiền phạt, dân số, tốc độ…) | 16:9 & 9:16, trục tuyến tính chuẩn `d3-scale`, đường hairline 1px, số tabular monospace chốt trước mốc đọc | `theme`, `themeOverrides`, `orientation` (`horizontal`\|`vertical`), `max`, `unit`, `prefix`, `decimals`, `items[{label,sub,value,highlight,at}]`, `kicker/title/subtitle/note` |
| `timeline-band` (`.mjs`) | chuỗi sự kiện lịch sử theo năm/mốc thời gian | 16:9 ngang / 9:16 dọc kiểu tạp chí in, trục vẽ dần bằng GSAP `drawPath`, từng mốc bật đúng `@từ` | `theme`, `themeOverrides`, `orientation` (`auto`\|`horizontal`\|`vertical`), `items[{year,title,detail,highlight,at}]`, `kicker/title/subtitle/note` |
| `stat-callout` (`.mjs`) | nhấn 1–2 con số đắt giá nhất của đoạn | 16:9 & 9:16, chữ trần cỡ lớn + đường hairline 1px + chú thích ngắn (chạy nền giấy in hoặc phủ trên B-roll `shot.bg`) | `theme`, `themeOverrides`, `kicker`, `title`, `stats[{value,unit,countTo,label,detail,bar,barLabel,highlight,at}]`, `note` |

*(Module di sản giữ tương thích ngược cho tập cũ: `depth-dive`, `height-compare`, `unit-grid`.)*

## Khai báo Theme cho kênh chủ đề mới (trung lập kênh)

Kit khóa sẵn 3 theme in ấn trong `lib/design-tokens.mjs`:
- `atlas-editorial`: mặc định cho WeltKompass (giấy kem `#E2DACB`, đại dương `#C7D6DC`, cam `#F2541B`, mực `#161B1E`).
- `field-journal`: mặc định cho Wilde Typen (đất xanh dịu `#D5DEC9`, đại dương `#C8DCE3`, cam `#E8501A`, vàng `#FFD600`).
- `archival-dark`: chỉ dùng cho cảnh đêm/hầm/chiến thuật (than chì trung tính `#181A1B` / `#262A2C`, không xanh navy + amber glow).

**Cách 1 — Ghi đè trực tiếp ngay trong JSON (`themeOverrides`, không cần viết JS):**
```json
{
  "kind": "graphic",
  "graphic": "stat-callout",
  "params": {
    "theme": "atlas-editorial",
    "themeOverrides": {
      "bg": "#F4EFE6",
      "surface": "#EAE2D3",
      "accent": "#C83E1D",
      "ink": "#181816",
      "displayFont": "'Barlow Condensed', sans-serif",
      "monoFont": "'JetBrains Mono', monospace"
    }
  }
}
```

**Cách 2 — Đăng ký theme dùng chung cho kênh mới bằng `registerTheme()`:**
```js
import { registerTheme } from '../../../documentary/graphics/lib/design-tokens.mjs';
registerTheme('zero-margin-print', {
  extends: 'archival-dark',
  bg: '#151718',
  surface: '#222527',
  accent: '#E5481F',
  ink: '#F2EDE4',
});
```

**Đường dẫn import 3D trung lập kênh:**
- Sân khấu WebGL 3D (ACESFilmic + RoomEnvironment IBL): `import { drawStage, getStage, lighting } from '../../../documentary/graphics/stage-3d.mjs';`
- Địa hình 3D phủ vệ tinh + GeoJSON: `import { defineTerrain } from '../../../documentary/graphics/terrain-tour.mjs';`

## Bộ helper dùng chung (`documentary/graphics/lib/`)

- **`lib/design-tokens.mjs`**: `THEMES`, `FONTS`, `registerTheme()`, `resolveTheme()`, `ensureEditorialFonts()`, `addPaperGrain()`, `createLeaderCallout()`, `SHORTS_SAFE_ZONE`, `renderShortsSafeOverlay()`.
- **`lib/timeline-kit.mjs`**: GSAP timeline xác định (`createTimeline`, `seekShot`, `onSync`, `localTime`, `EASES`, `cameraMove`, `revealStagger`, `drawPath`, `countNumber`). Luôn dùng `.fromTo()`, gọi `kit.seek(0)` cuối `build()`, và `S.kit.seekShot(t, shot)` trong `update()`.
- **`lib/icon-kit.mjs`**: Icon SVG sạch từ `lucide-static` (`iconEl`, `svgIconGroup`) — chỉ dùng cho icon chức năng (máy bay/tàu trên tuyến), không gắn trang trí lên thẻ hay tên thành phố.

## Cổng kiểm chất lượng đồ họa (`gfx-lint.mjs`) & Demo

`doc.mjs check` và `doc.mjs compile` **tự động chạy `gfx-lint`** trên manifest và các module đồ họa mà tập đang dùng:
- **FAIL (`ERROR`):** tạo `new THREE.WebGLRenderer()` bên ngoài `webgl-stage.mjs`.
- **Cảnh báo (`WARN`):** polygon địa lý tự gõ tay (> 8 cặp tọa độ), hộp `border-left` dày mùi dashboard SaaS, `backdrop-filter` glass card, lặp nguồn (`Natural Earth` ≥ 2 lần).

```powershell
# Quét thủ công với --strict trước khi chốt tập mới
node documentary/tools/gfx-lint.mjs documentary/graphics --strict
node documentary/tools/gfx-lint.mjs scripts/<kênh>/<tập>/graphics --strict

# Tải ảnh vệ tinh khớp DEM cho terrain-tour
python documentary/tools/fetch-satellite.py --dem source/documentary/<tập>/<vùng>-etopo60.json --out images/documentary/<tập>/satellite-<vùng>.jpg

# Demo đối chiếu
node documentary/tools/doc.mjs compile scripts/weltkompass/_geo-map-demo/finnland-16x9.json
node documentary/tools/doc.mjs compile scripts/weltkompass/_geo-map-demo/usa-kolumbien-9x16.json
node documentary/tools/doc.mjs compile scripts/weltkompass/_geo-map-demo/terrain-schweiz-sat-16x9.json
node documentary/tools/doc.mjs compile scripts/weltkompass/_geo-map-demo/parallax-sbb-16x9.json
node documentary/tools/doc.mjs compile scripts/weltkompass/_geo-map-demo/editorial-kit-demo.json
```

## Quy tắc cốt lõi khi viết module mới
- `update` chỉ đọc `t` + state dựng sẵn; không `Date`, không `Math.random`, không timer, không CSS animation/transition.
- Không vẽ tay polygon bản đồ/đường bờ biển (> 8 đỉnh); không dùng hộp KPI tối bán trong suốt có `border-left` dày hay `backdrop-filter`.
- `player.css` ép mọi `.gfx svg` thành `1920×1080` tuyệt đối → mọi `<svg>` con hoặc bản đồ `9:16` phải đặt `style="width:...px;height:...px"` rõ ràng.
