# Thư viện đồ hoạ động (shot `kind: "graphic"`)

Mỗi module là một file JS đăng ký `DOC_GFX['<tên>'] = { build, update }`. Shot gọi bằng `"graphic": "<tên>"` + `"params": {...}`.
Compile tìm module theo thứ tự: `<thư mục tập>/graphics/<tên>.js|.mjs` (riêng của tập) → `documentary/profiles/<channelId>/graphics/` (thư viện riêng của kênh, ví dụ WeltKompass v2 – xem `.claude/skills/make-weltkompass/reference.md`) → `documentary/graphics/` (dùng chung).
Module `.mjs` cũng có thể khai báo `window.DOC_GFX[<tên>]` và import thư viện hay dữ liệu local. `doc.mjs compile` gom các module dạng này thành một bundle dùng offline, có hash nội dung trong tên để thay đổi shader hoặc dữ liệu cũng đổi dấu vân tay render.
Xem tất cả chạy thật: `node documentary/tools/doc.mjs compile scripts/impossible-hour/_gfx-gallery/episode.json` rồi chụp theo lệnh in ra (catalog + kiểm tra hồi quy, không cần VO).

## Module dùng chung

| Tên | Dùng khi lời đọc nói về… | params chính |
|---|---|---|
| `depth-dive` | đi xuống/đi lên một độ sâu/độ cao (biển sâu, hố, tầng khí quyển, giếng mỏ) | `from`, `to`, `t0`, `t1`, `unit`, `marks[{depth,label}]`, `counterLabel`, `finalLabel`, `finalAt`, `colors{top,bottom}` |
| `height-compare` | "cao bằng N lần…", so một con số lớn với vật quen thuộc | `total`, `items[{type:mountain\|stack\|arrow, label, value, count, at, note, flipAt}]`, `surface`, `bottom`, `darkAt` |
| `unit-grid` | "chỉ X % …" | `value`, `at`, `title`, `legend`, `label`, `rest`, `restAt`, `color` |

Ngoài module, mọi shot (kể cả ảnh) đều có sẵn: `texts` (tiêu đề, pill, stamp, số đếm, lower third, quote, note), `callouts` (vòng tròn, mũi tên, khung, chấm nháy, nhãn – vẽ dần, bám camera), `camera` (đẩy vào chi tiết đúng lúc), `shake`, `flashAt`, `sfxCues`. Chi tiết: `.claude/skills/make-impossible-hour/reference.md`.

## Viết module mới (AI làm khi tập cần một khái niệm riêng)

```js
/* <tên> – mô tả 1 dòng: minh hoạ câu nào trong lời đọc. params: … (mốc "@từ" đã được compile đổi thành giây) */
(function () {
  DOC_GFX['<tên>'] = {
    build(root, p, A, shot) {          // dựng DOM/SVG một lần (sau khi font đã tải). Trả về state.
      const S = { p };
      A.grid(root, { step: 96, op: 0.05 });                 // lưới kỹ thuật mờ (tuỳ chọn)
      const svg = A.svgEl('svg', { viewBox: '0 0 1920 1080' }, root);
      S.line = A.svgEl('path', { d: 'M 200 540 L 1700 540', stroke: A.pal.accent, 'stroke-width': 6, fill: 'none' }, svg);
      S.label = A.el('', root, 'TEXTO'); S.label.style.cssText = `position:absolute;left:200px;top:600px;font:700 60px ${A.titleFont};color:${A.pal.ink}`;
      return S;
    },
    update(S, t, A, shot) {            // HÀM THUẦN của t (giây tuyệt đối trên timeline video) – mọi trạng thái tính lại từ t
      A.drawOn(S.line, (t - S.p.at) / 0.8);                 // vẽ dần nét
      A.pop(S.label, (t - S.p.at - 0.5) / 0.4);             // bật hiện
    },
  };
})();
```

API `A`: `W, H, P` (profile), `pal` (màu: bg, ink, muted, accent, warn…), `titleFont`, `bodyFont`, `monoFont`, `lang`,
`clamp, lerp, ease(name,t)` (`linear|inOutSine|out|inOut`), `back(t)` (nảy), `seg(t,t0,d,ease)`, `fmtNum(n,dec)` (định dạng số theo ngôn ngữ tập),
`rng(seed)` (ngẫu nhiên có seed), `svgEl(tag,attrs,parent)`, `el(cls,parent,text)`, `drawOn(path,q)`, `pop(el,q,{from,dy})`, `fade(el,q)`, `grid(root,{step,op})`.
`shots` (danh sách mọi shot của tập `{id,kind,start,end,graphic,params}` – để module nối tiếp trạng thái giữa các shot, ví dụ camera 3D), `media(shot,key)` (ảnh gốc đã tải của `shot.media[key]`, hoặc `null`).

Shot đồ hoạ có thể khai báo thêm: `"bg": "<asset>"` – nền ảnh **hoặc clip video** (clip được seek theo khung như shot `clip`; `bgDim` làm tối), và `"media": { "<khoá>": "<asset ảnh>" }` – ảnh phụ cho module (compile kiểm file, preview thiếu thì cảnh báo).

Quy tắc (vi phạm = video giật hoặc chụp thử sai):
- `update` chỉ đọc `t` + state dựng sẵn; không `Date`, không `Math.random` (dùng `A.rng(seed)` trong build), không timer, không CSS animation/transition.
- Mốc thời gian lấy từ `params` (compile đổi `"@từ"` → giây), không gõ cứng giây.
- Chữ trên đồ hoạ theo ngôn ngữ tập; số đúng với lời đọc; số ước lượng có `texts` kiểu `note` ("Ilustración · cifra aproximada").
- Khung 1920×1080: chừa trên ~250px nếu shot có `texts` kiểu `title`, chừa đáy ~80px cho `note`.
- `player.css` ép **mọi** `.gfx svg` thành 1920×1080 tuyệt đối. `<svg>` con nhỏ hơn (khung thu nhỏ, bảng phụ) phải tự đặt `style` width/height/left/top bằng px, nếu không sẽ bị phóng to và cắt (lỗi gặp ở `ridge-flight` mode "nine" của tập Release 07).
- Shot có `title` + nhiều `sourceIds` → dòng nguồn góc phải trên dài 2 dòng, dễ đè tiêu đề: giữ tiêu đề ngắn hoặc chỉ ghi một nguồn.
- Module chỉ một tập dùng → để trong `scripts/<kênh>/<tập>/graphics/`. Dùng được cho tập khác → chuyển vào đây, thêm dòng vào bảng trên và một shot vào `_gfx-gallery`.
