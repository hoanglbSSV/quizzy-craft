# Zero Margin (EN / US Clone) · EP03 — Just One Branch 160 Feet Up (`ep03-one-branch-en`, `en-US`)

- **Format:** YouTube Shorts 9:16 (`1080×1920`, `60 fps`), English (`en-US` · Channel `ZERO MARGIN`)
- **Final Duration (FINAL):** `28.66 s`
  - **Golden Silence #1 (`0.00–1.20 s`):** Shot `s01` single wooden branch 160 ft above canopy (EQ-cleaned jungle wind `~ -5.5 dB`, music & voice muted).
  - **Golden Silence #2 (`15.42–17.42 s`, exact `2.00 s`):** Shot `s07` macro wild honeycomb over the drop (EQ-cleaned bees `~ -4.5 dB`, music & voice muted, badge hidden).
  - **Real Motion Tail & Smooth Fade-Out (`+0.70 s`):** Extends `+0.70 s` real motion after final word `"over?"` (`@27.96 s`, locked before `05:04.2`). Final subtitle holds `+0.30 s` until `28.26 s`, leaving `0.40 s` clean motion tail. Both music and ambient cosine fade-out over the last **`0.50 s` (`28.11–28.61 s`)** to `-\infty` before the last `0.05 s`.
- **Shared Muted EDL Clips:** Uses the 13 clean `-an` H.264 clips in `images/grenzgang-doku/ep03-ein-ast/` (`rate 1.0x`, zero face exposure).
- **Voiceover (`en-US`, 0% German bleed):** **Adam – Dominant, Firm** (`pNInz6obpgDQGcFmaJgB`, `eleven_multilingual_v2`, `stability 0.34`, `similarity_boost 0.78`, `style 0.16`, `speed 1.06`) — `v01.mp3` (`14.86s`), `v02.mp3` (`11.04s`).
- **3-Layer Clean Audio (`soundProfile: "clean-ambient"`, 0% Vietnamese speech, 0% fake SFX):**
  - `music_bed.wav`: Minimal Dark Drone (`-26 dB`), fully muted in both Golden Silences.
  - `raw_audio_bed.wav`: 100% real forest wind & giant bee swarm audio from verified non-speech segments, EQ-smoothed (`85Hz` HPF, `3.8kHz` LPF, gentle de-noise) at `-18..-19 dB` under voice.
  - Verified Mix (`out/grenzgang-doku/ep03-one-branch-en/ep03-one-branch-en_mix.wav`): `mean -16.4 dB`, `max -1.1 dB`.
- **Dynamic Section Badges:** `• 160 FEET HIGH` → `• JUST ONE BRANCH` → `• WAY BACK: DEADLY` → *(hidden in `s07`)* → `• RAW WILD HONEY` → `• ~$32 PER LITER` (`s11–s12`) → `• CLIMBING DOWN ON NAILS` (`s13`).
- **Mandatory `.en.srt`:** `out/grenzgang-doku/ep03-one-branch-en/ep03-one-branch-en.en.srt` (27 chunks; `#FFD600` highlights: `160 FEET`, `DEADLY`, `32 DOLLARS`).
- **Thumbnails 9:16 (real frames `03:36.2` & `03:33.2`):** `thumbnail/thumb-a.jpg` (`160 FEET UP.` / `$32 / LITER!`, recommended) and `thumbnail/thumb-b.jpg` (`160 FEET UP!`, ground-up 160-ft trunk).
- **Publishing Pack:** `youtube-metadata.md`.

## Rebuild & Full Render Command (`1080×1920`, `60 fps`)

```powershell
# Recompile payload/.en.srt & audio bed if episode.json changes
node scripts/grenzgang-doku/tools/build-short.mjs ep03-one-branch-en
node scripts/grenzgang-doku/tools/build-audio-bed.mjs ep03-one-branch-en
node scripts/grenzgang-doku/tools/build-short.mjs ep03-one-branch-en

# Full MP4 render (1080x1920, 60fps)
node tools/render.mjs --page=grenzgang/index.html --data=out/grenzgang-doku/ep03-one-branch-en/ep03-one-branch-en.js --formats=shorts --fps=60 --out=out/grenzgang-doku/ep03-one-branch-en
```
