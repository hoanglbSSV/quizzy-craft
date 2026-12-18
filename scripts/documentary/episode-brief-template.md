# Mẫu đầu vào một tập documentary

Trạng thái: **đã triển khai** (schema `v1`). Đây là nguồn sự thật duy nhất cho manifest một tập; `documentary/tools/doc.mjs` kiểm tra đúng các trường dưới đây. Ví dụ chạy được: [`_fixture/episode.json`](_fixture/episode.json) (ảnh SVG tổng hợp + thoại là âm thử, không phải tập thật).

## Cách sử dụng

1. Dùng ChatGPT hoàn thiện câu chuyện, lời dẫn, phân cảnh và danh sách ảnh cần tạo.
2. Xuất manifest ngắn theo mẫu dưới đây. Lời dẫn trong `voice[].text` là bản chuẩn; không cần chép lại ở tài liệu khác.
3. Xuất prompt ảnh đầy đủ trong `asset-prompts.md`; tạo ảnh/thu hoặc tạo VO bằng công cụ bạn chọn rồi đặt file đúng đường dẫn.
4. Giao manifest và file cho agent dựng (skill `make-impossible-hour`). Tài liệu nghiên cứu/prompt dài chỉ mở khi cần; agent không làm lại quá trình sáng tạo nội dung.

Tập đầu và các tập sau đều giữ `channelId` + `styleVersion`, chỉ thay dữ liệu tập. Màu, font, SFX, nhạc mặc định, chuyển động nằm trong profile dùng chung `documentary/profiles/<channelId>/<styleVersion>.json`. Xem ID có sẵn: `node documentary/tools/doc.mjs catalog <episode.json>`.

## Manifest: `scripts/documentary/<episode>/episode.json`

Đường dẫn tính từ gốc repo. Thay toàn bộ giá trị ví dụ trước khi dựng tập thật; nội dung dưới đây chỉ minh họa dữ liệu, không mô tả một sự kiện có thật.

```json
{
  "schemaVersion": "v1",
  "episodeId": "sample-episode",
  "title": "Sample episode - replace before production",
  "channelId": "documentary-channel",
  "styleVersion": "starter-v1",
  "language": "en-US",
  "format": "landscape",
  "fps": 30,
  "targetMinutes": 15,
  "promptFile": "scripts/documentary/sample-episode/asset-prompts.md",
  "notes": "Timing follows measured VO. Target duration is an estimate.",
  "assets": {
    "location-wide": {
      "file": "images/documentary/sample-episode/location-wide.png",
      "kind": "illustration",
      "status": "planned",
      "promptRef": "location-wide",
      "focalPoint": [0.5, 0.45],
      "credit": null
    },
    "record-page": {
      "file": "images/documentary/sample-episode/record-page.png",
      "kind": "document",
      "status": "planned",
      "sourceId": "source-01",
      "credit": "User-provided credit; replace with actual credit"
    }
  },
  "voice": [
    {
      "id": "v01",
      "text": "Replace this with the approved opening narration.",
      "file": "audio/documentary/sample-episode/v01.wav",
      "status": "planned",
      "estimatedSeconds": 12,
      "gapAfter": 0.4
    },
    {
      "id": "v02",
      "text": "Replace this with the approved narration for the document.",
      "file": "audio/documentary/sample-episode/v02.wav",
      "status": "planned",
      "estimatedSeconds": 10,
      "gapAfter": 0.6
    }
  ],
  "shots": [
    {
      "id": "s01", "cue": "v01", "range": [0, 0.55],
      "kind": "still", "asset": "location-wide",
      "motion": "slow-push", "transition": "cut", "sfx": "none"
    },
    {
      "id": "s02", "cue": "v01", "range": [0.55, 1],
      "kind": "still", "asset": "location-wide",
      "motion": "hold", "transition": "dissolve-soft", "sfx": "none",
      "focalPoint": [0.65, 0.45]
    },
    {
      "id": "s03", "cue": "v02", "range": [0, 1],
      "kind": "document", "asset": "record-page",
      "motion": "hold", "transition": "cut", "sfx": "paper",
      "region": [0.52, 0.3, 0.36, 0.12],
      "sourceIds": ["source-01"], "showCredit": true
    }
  ],
  "music": { "status": "none" },
  "captions": { "mode": "cue", "file": null },
  "sources": {
    "source-01": {
      "title": "Replace with supplied source title",
      "locator": "Replace with page or timestamp",
      "url": null
    }
  }
}
```

## Quy ước

**Chung**

- `episodeId`: chữ thường/số/gạch ngang (thành tên thư mục và tên file xuất). `format` nhận `landscape` 1920×1080 hoặc `portrait` 1080×1920. Nếu bỏ `format`, mặc định dùng `landscape`. Manifest có ít nhất một thẻ `shortsBeats` mặc định dùng `portrait`. `fps` mặc định 30.
- `status` của asset/voice: `planned` | `missing` | `ready`. Không đánh `ready` khi mới có prompt hoặc chưa có file. Công cụ so khai báo với file thật và báo lệch.
- `kind` của asset mô tả tư liệu (`illustration`, `reconstruction`, `document`, `photo`, `map`...). Profile tự gắn nhãn "Illustration"/"Reconstruction" lên ảnh minh họa/tái dựng để không giống bằng chứng thật; shot có thể đặt `label` (chữ) hoặc `"label": false` (không nhãn).
- `focalPoint` `[x, y]` tương đối trong ảnh (0–1); shot override asset. Dùng để pan/zoom không cắt chi tiết chính.
- Chưa chọn được nhạc/SFX thì để `none`; không tạo mới chỉ để điền đủ trường. Có thể thêm `characterId` hoặc ghi chú style reference trong `asset-prompts.md` khi nhân vật xuất hiện nhiều cảnh; dùng lại asset bằng ID/đường dẫn.
- Mẫu chỉ có hai cue. Không nhân số cue/ảnh cho đủ thời lượng mục tiêu khi chưa có nội dung.

**Thoại và timing**

- Mỗi `voice[]` là một file theo đoạn/beat có nghĩa (không cần một file mỗi câu). Thời lượng lấy từ **file đo bằng ffprobe**; `estimatedSeconds` chỉ dùng cho preview khi thiếu file (không có thì ước theo số từ).
- `gapAfter` (giây, mặc định theo profile) là khoảng nghỉ sau cue; hình cuối của cue được giữ qua khoảng nghỉ. Muốn hình khác trong khoảng nghỉ: thêm shot `range: [1, 1]` làm shot cuối của cue.
- `range` `[a, b]` ∈ [0, 1] là phần của **file VO của cue** (không gồm `gapAfter`). Các shot của một cue phải liền nhau từ 0 đến 1; thứ tự `shots` theo thứ tự `voice`. Đổi VO → chạy lại compile là hình và các cue sau tự dịch.
- Đầu video có `leadIn` (hiện hình đầu, fade từ đen) và cuối có `outro` (fade ra đen) theo profile; shot đầu tiên luôn vào từ đen.
- `transition` là cách **vào** shot (ID trong profile; thời lượng/easing do profile). `sfx` phát tại điểm vào shot (`sfxOffset` giây để lệch); accent cách nhau dưới `sfxMinGap` của profile sẽ bị bỏ kèm cảnh báo.

**Loại cảnh (`kind`)** — chỉ dùng loại cần cho shot đó

| kind | trường | ghi chú |
|---|---|---|
| `still` | `asset`, `motion`, `focalPoint`; tùy chọn `markers`, `route` | ảnh phủ khung, hold/push/pan quanh focal point |
| `document` | `asset`, `region` `[x,y,w,h]` tương đối; `highlight` (mặc định `true` khi có `region`) | hiện nguyên tài liệu, phóng vào vùng được chỉ định, không vẽ lại nội dung |
| `timeline` | `items[]` `{date, label, text?, at?}`; tùy chọn `asset` làm nền mờ | tối đa 6 mốc/shot; `at` ∈ [0,1] là phần của **file VO của cue** (không có `at` thì chia đều trong shot) |
| `chapter` | `title`; tùy chọn `kicker`, `subtitle`, `asset` | thẻ chương |
| `map` | `asset` (ảnh/SVG bản đồ có sẵn), `markers[]` `{x,y,label?,at?}`, `route` `{points:[[x,y]...], at:[a,b]}` | toạ độ tương đối trong ảnh; không cần GIS |
| `clip` | `asset` video, `clipFrom`, `rate`, `loop` | clip AI/tư liệu ngắn, seek theo khung |
| `graphic` | `graphic` (module), `params`, `bg`, `bgDim` | đồ hoạ động vẽ bằng code (`documentary/graphics/README.md`) |

Mọi shot còn có `texts` (chữ nhấn), `callouts` (chú thích vẽ dần), `camera` (đẩy vào chi tiết), `shake`, `flashAt`, `sfxCues`; mốc có thể viết `"@từ"` (căn theo giọng đọc bằng `doc.mjs align`). Manifest có thể thêm `style` (ghi đè profile cho riêng tập), `visualStyle`, `voiceDirection`; asset thêm `brief`, `search`, `prompt`, `motionPrompt` để `doc.mjs lists` sinh danh sách cho người chuẩn bị. Chi tiết đầy đủ: `.claude/skills/make-impossible-hour/reference.md`.

Với Short, đặt `format: "portrait"` và thêm `shortsBeats` ở cấp manifest để dùng SFX WAV theo từ và `[COMEDY_DROP]`. Nếu bỏ `format`, `doc.mjs` chọn bố cục dọc khi danh sách có thẻ. Mốc `at` dạng số ở trường này là **giây tuyệt đối**. Mốc `@từ` đi kèm `cue` và dùng kết quả `doc.mjs align`. [Schema timeline, ví dụ và tên WAV](../../.claude/skills/shorts-production.md#schema-timeline-shortsbeats)

**Chữ, nguồn, phụ đề, nhạc**

- `sourceIds` trên shot → hiện dòng "Source: <title>, <locator>". Credit của asset chỉ hiện khi shot đặt `"showCredit": true`. Không có gì thì không hiển thị gì; không bịa nguồn.
- `captions.mode`: `none` | `cue` (theo câu, chia thời gian theo tỉ lệ số ký tự trong cue — **ước lượng**, không phải đồng bộ từng từ) | `file` (SRT/VTT; mốc thời gian tính trên timeline video cuối).
- `music`: `{ "status": "none" }` hoặc `{ "status": "ready", "file" | "track", "preset", "rights", "volume"?, "start"? }`. `track` = ID trong `profile.audio.tracks`; `file` = đường dẫn riêng cho tập. Ghi `rights` đúng như người dùng cung cấp; công cụ báo nếu để trống. `status: "missing"` ở bản final bị coi là lỗi.

## Prompt ảnh riêng: `asset-prompts.md`

Mỗi asset một mục theo ID. Không sao chép bảng màu, prompt nhân vật dài vào tất cả scene của manifest.

```markdown
# Asset prompts - <episodeId>

Channel visual reference: <file hoặc ảnh tham chiếu dùng chung>
Character references: <ID và file khi có>

## location-wide

- File đích: images/documentary/<episode>/location-wide.png
- Loại: illustration / reconstruction / photo / document / map
- Vai trò trong câu chuyện: <cảnh giúp người xem hiểu điều gì>
- Prompt: <prompt đã chuẩn bị với ChatGPT>
- Nhân vật/bối cảnh dùng lại: <ID hoặc none>
- Bố cục và vùng cần giữ khi pan/zoom: <mô tả ngắn>
- Nhãn/credit cần hiện: <nếu có>

## record-page

- File đích: images/documentary/<episode>/record-page.png
- Nguồn: <file/tài liệu đã có, trang cụ thể>
- Vùng cần phóng to/highlight: <tọa độ hoặc mô tả cụ thể>
- Credit: <nguyên văn người dùng cung cấp>
- Dùng tư liệu gốc; không yêu cầu AI vẽ lại nội dung hồ sơ.
```

## Khi giao agent dựng

Giao đường dẫn manifest, thư mục ảnh/VO và các thay đổi so với profile kênh nếu có. Nêu rõ yêu cầu là preview, chỉnh một đoạn hay render đầy đủ. Mặc định agent kiểm đầu vào và chuẩn bị preview; không tự tạo lại ảnh, VO hoặc viết lại kịch bản.

Có thể dùng lời nhắn:

> Dùng skill make-impossible-hour để dựng tập từ `scripts/documentary/<episode>/episode.json`. Giữ profile kênh và lời dẫn. Kiểm file, đo VO, lắp cảnh bằng preset có sẵn, báo tài nguyên thiếu và tạo preview phần cần duyệt. Prompt ảnh chỉ là tham chiếu cho tài nguyên; không gọi dịch vụ tạo ảnh/thoại. Chỉ thêm hiệu ứng mới nếu preset hiện có không đáp ứng brief.
