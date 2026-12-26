# Zero Margin (EN / US Clone) · EP04 — Hoodie & Wire Mesh 160 Feet Up (`ep04-wire-mesh-en`, `en-US`)

- **Format:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), English (`en-US` · Channel `ZERO MARGIN`)
- **Final Duration (FINAL):** `27.24 s`
  - **Golden Silence #1 (`0.00–1.20 s`):** Shot `s01` wire mesh helmet inside billowing smoke (EQ-cleaned smoke/wind/bees `~ -5.5 dB`, music & voice muted).
  - **Golden Silence #2 (`12.36–14.36 s`, exact `2.00 s`):** Shot `s06` thousands of giant bees swarming the comb (EQ-cleaned swarm buzz `~ -4.5 dB`, music & voice muted, badge hidden).
  - **Real Motion Tail & Smooth Fade-Out (`+0.70 s`):** Extends `+0.70 s` real motion after final word `"it?"` (`@26.54 s`, locked before `05:04.2`). Final subtitle holds `+0.30 s` until `26.84 s`, leaving `0.40 s` clean motion tail. Both music and ambient cosine fade-out over the last **`0.50 s` (`26.69–27.19 s`)** to `-\infty` before the last `0.05 s`.
- **Shared Muted EDL Clips:** Uses the 11 clean `-an` H.264 clips in `images/grenzgang-doku/ep04-drahtnetz/` (zero face exposure).
- **Voiceover (`en-US`, 0% German bleed):** **Adam – Dominant, Firm** (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.06`) — `v01.mp3` (`12.14s`), `v02.mp3` (`12.62s`).
- **3-Layer Clean Audio (`soundProfile: "clean-ambient"`, 0% Vietnamese speech, 0% fake SFX):**
  - `music_bed.wav`: Minimal Dark Drone (`-26 dB`), fully muted in both Golden Silences.
  - `raw_audio_bed.wav`: 100% real smoke/wind & giant bee swarm audio from verified non-speech segments, EQ-smoothed (`85Hz` HPF, `3.8kHz` LPF, gentle de-noise) at `-18..-19 dB` under voice.
  - Verified Mix (`out/grenzgang-doku/ep04-wire-mesh-en/ep04-wire-mesh-en_mix.wav`): `mean -16.5 dB`, `max -1.1 dB`.
- **Dynamic Section Badges:** `• BLINDED BY SMOKE` → `• JUST A WIRE MESH` → `• 160 FT DROP` → *(hidden in `s06`)* → `• ZERO MARGIN` → `• SMALLER THAN HOPED` (`s09`) → `• ~$32 PER LITER` (`s10`) → `• CLIMBING DOWN ON NAILS` (`s11`).
- **Mandatory `.en.srt`:** `out/grenzgang-doku/ep04-wire-mesh-en/ep04-wire-mesh-en.en.srt` (26 chunks; `#FFD600` highlights: `WIRE MESH`, `ZERO MARGIN`, `32 DOLLARS`).
- **Thumbnails 9:16 (real frames `03:12.0` & `03:43.2`):** `thumbnail/thumb-a.jpg` (`160 FEET UP.` / `ONLY WIRE MESH!`, recommended — 2 giant hives) and `thumbnail/thumb-b.jpg` (`ZERO MARGIN!`, lone hive #2 against blue sky).
- **Publishing Pack:** `youtube-metadata.md` (schedule at least 1 day after EP03).

## Rebuild & Full Render Command (`1080×1920`, `60 fps`)

```powershell
# Recompile payload/.en.srt & audio bed if episode.json changes
node scripts/grenzgang-doku/tools/build-short.mjs ep04-wire-mesh-en
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep04-wire-mesh-en
node scripts/grenzgang-doku/tools/build-short.mjs ep04-wire-mesh-en

# Full MP4 render (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep04-wire-mesh-en/ep04-wire-mesh-en.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep04-wire-mesh-en
```
