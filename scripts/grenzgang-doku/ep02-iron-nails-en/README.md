# Zero Margin (EN / US Clone) · EP02 — Iron Nails (`ep02-iron-nails-en`)

- **Format:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), English (`en-US` · Channel `ZERO MARGIN`)
- **Final Duration:** `26.33 s`
  - **Golden Silence #1 (`0.00–1.20 s`):** 2 sharp steel-on-nail hammer hits + high-altitude wind (voice & music muted).
  - **Golden Silence #2 (`14.36–16.86 s`, exact `2.50 s`):** Shots `s07` + `s08` (balancing on edge → hugging trunk gasping), voice & music fully muted, heavy breathing + wind + dry wood crack foregrounded.
  - **Zero Outro:** Hard cut `+0.15 s` after final word `"this?"` (`@26.18s`) for seamless loop into `0:00`.
- **Shared EDL Clips:** Uses the 12 clean muted H.264 clips from `images/grenzgang-doku/ep02-eisennagel/s01.mp4 .. s12.mp4` (`rate 1.0x`).
- **Voiceover:** **Adam – Dominant, Firm (US Documentary)** (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, `stability 0.36`, `similarity_boost 0.78`, `style 0.22`, `speed 1.07`) — 2 blocks `v01.mp3` (`14.06s`) & `v02.mp3` (`9.79s`).
- **Audio Mix (100% Content ID Clean):**
  - `audio/grenzgang-doku/ep02-iron-nails-en/music_bed.wav`: Dark Tension Drone (`-24..-28 dB`), fully muted during both Golden Silences.
  - `audio/grenzgang-doku/ep02-iron-nails-en/foley_sfx.wav`: Hammer-on-iron-nail hits (`0.14s`, `0.66s`), dry wood crack synced to `"loose"` (`@12.68s`), heavy breathing + wind + wood crack in `14.36–16.86s`, knife scraping bark in `s09–s10`.
  - Verified Mix (`out/grenzgang-doku/ep02-iron-nails-en/ep02-iron-nails-en_mix.wav`): `mean -18.2 dB`, `max -1.0 dB` (Golden Silence #2: `mean -16.4 dB`, `max -1.1 dB`).
- **Watermark Cover & Brand Safety:**
  - Top-left BKT label: `Documentary · Do not attempt` (70% opacity).
  - Bottom vignette + lower-third documentary card covering 100% of tilted watermark (`y = 1336..1564`, `width = 820px`):
    - `● ZERO MARGIN · DOCUMENTARY`
    - `SOUTHEAST ASIA HIGHLANDS · ~100 FT · NO ROPE`
- **Subtitles:** `Montserrat ExtraBold` positioned above channel card (`bottom: 33.5%`), `#FFD600` highlights: `NO ROPE`, `IRON NAILS`, `HUNDRED FEET`, `DEAD TREE`, `LOOSE NAIL`, `WILD ORCHID`, `MONTH'S PAY`.
- **Mandatory `.en.srt`:** `out/grenzgang-doku/ep02-iron-nails-en/ep02-iron-nails-en.en.srt` (29 chunks)
- **Thumbnails 1080×1920:** `thumbnail/thumb-a.jpg` (recommended — `100 FEET UP · NO ROPE` + `ONLY NAILS!`) and `thumbnail/thumb-b.jpg` (minimalist no kicker)
- **Publishing Pack:** `youtube-metadata.md`

## Rebuild & Full Render Command (1080×1920, 60fps)

```powershell
# Recompile JS/.en.srt and audio beds if episode.json changes
node scripts/grenzgang-doku/tools/build-short.mjs ep02-iron-nails-en
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep02-iron-nails-en

# Preview audio mix (--audio-only)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep02-iron-nails-en/ep02-iron-nails-en.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep02-iron-nails-en --audio-only

# Full MP4 render (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep02-iron-nails-en/ep02-iron-nails-en.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep02-iron-nails-en
```
