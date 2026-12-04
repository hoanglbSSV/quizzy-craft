/* Video 3 — "What If Minecraft Came to Life? 5 Characters in the Real World" (dạng KỂ CHUYỆN, không phải quiz).
   Kịch bản: scripts/minecraft-real-world/minecraft-real-world-3min.md · brief: scripts/minecraft-real-world/minecraft-real-world-style.md · thoại: scripts/minecraft-real-world/minecraft-real-world-voice-list.md
   Trang dựng: labs/story-clip/index.html (+ app.js, style.css). Render:
     node tools/render.mjs --page=labs/story-clip/index.html --data=labs/story-clip/videos/minecraft-real-world.js --fps=24 --snap=1,20,40     (chụp kiểm tra)
     node tools/render.mjs --page=labs/story-clip/index.html --data=labs/story-clip/videos/minecraft-real-world.js --fps=24 --formats=landscape
   Mốc thời gian dưới đây là GIÂY tuyệt đối trên timeline của từng định dạng. Mốc thoại (`voice[].at`) và mốc sự kiện
   trong clip đã đo từ file thật (audio/video 3/*.mp3, source/video 3/video/*.mp4):
     Steve    : suối ~3–5s, bật qua đá 5.5–7.5s, giơ cuốc ~8.5s
     Creeper  : chó vào khung ~4.5s, chạm Creeper ~5.8s, nghiêng đầu ~7.4s, confetti bắt đầu ~7.8s
     Enderman : đi bộ 0–2.4s, hiệu ứng tím (dịch chuyển) 2.5–3.9s, cúi đặt khối ~4.4–6s, khối nằm cạnh ghế tới hết clip
     Dragon   : giữa các toà nhà 0–5s, qua sông 5–7s, người trên sân thượng 7–10s
     Herobrine: đứng yên cạnh nhóm trẻ cả clip (mắt trắng rõ từ đầu)
   Sau khi đổi thoại: node labs/story-clip/tools/vo-timing.mjs (cập nhật labs/story-clip/vo-timing.js). Sau khi đổi độ dài timeline: node labs/story-clip/tools/build-music.mjs. */
(() => {
  const S = 'source/video 3/';
  const clip = (file, name, color) => ({ video: `${S}video/${file}.mp4`, image: `${S}image/${file}.png`, name, color });
  const AC = { steve: '#32C6CA', creeper: '#73BF45', enderman: '#B980FF', dragon: '#F2A65A', hero: '#DAF1FF' };

  const clips = {
    steve: clip('Steve', 'STEVE', AC.steve),
    creeper: clip('Creeper', 'CREEPER', AC.creeper),
    enderman: clip('Enderman', 'ENDERMAN', AC.enderman),
    dragon: clip('Ender Dragon', 'ENDER DRAGON', AC.dragon),
    herobrine: clip('Herobrine', 'HEROBRINE', AC.hero),
  };
  const ALL = ['steve', 'creeper', 'enderman', 'dragon', 'herobrine'];

  /* ======================= BẢN NGANG 1920×1080 (~2:42) ======================= */
  const L = {
    total: 162.2,
    voice: [
      { id: 'l01-hook', at: 0.35 }, { id: 'l02-steve-a', at: 11.3 }, { id: 'l03-steve-b', at: 21.85 },
      { id: 'l04-creeper-a', at: 36.0 }, { id: 'l05-creeper-b', at: 46.7 },
      { id: 'l06-enderman-a', at: 60.7 }, { id: 'l07-enderman-b', at: 72.0 },
      { id: 'l08-dragon-a', at: 86.6 }, { id: 'l09-dragon-b', at: 97.2 },
      { id: 'l10-herobrine-a', at: 116.8 }, { id: 'l11-herobrine-b', at: 130.9 },
      { id: 'l12-outro', at: 148.6 },
    ],
    shots: [
      /* --- Hook 0–11: rồng → Creeper → Enderman → Steve → thoáng Herobrine --- */
      { t0: 0, t1: 3.2, kind: 'frame', clip: 'dragon', from: 0.3, push: [1, 1.05] },
      { t0: 3.2, t1: 4.7, kind: 'frame', clip: 'creeper', from: 2.0 },
      { t0: 4.7, t1: 6.2, kind: 'frame', clip: 'enderman', from: 0.2 },
      { t0: 6.2, t1: 8.4, kind: 'frame', clip: 'steve', from: 3.6 },
      { t0: 8.4, t1: 11.0, kind: 'frame', clip: 'herobrine', from: 3.0 },
      /* --- Steve 11–34.5 --- */
      { t0: 11.0, t1: 16.2, kind: 'card', char: 'steve', bg: { clip: 'steve', at: 0.3 }, name: 'STEVE', tag: 'A NEW ADVENTURE' },
      { t0: 16.2, t1: 26.2, kind: 'frame', clip: 'steve', from: 0 },
      { t0: 26.2, t1: 27.9, kind: 'frame', clip: 'steve', at: 9.95, push: [1, 1.04], org: [.5, .4] },
      { t0: 27.9, t1: 31.1, kind: 'compare', char: 'steve', clip: 'steve', at: 9.95 },
      { t0: 31.1, t1: 34.5, kind: 'frame', clip: 'steve', at: 1.2, push: [1, 1.05], org: [.3, .6] },
      /* --- Creeper 34.5–60.6 --- */
      { t0: 34.5, t1: 37.0, kind: 'card', char: 'creeper', bg: { clip: 'creeper', at: 0.5 }, name: 'CREEPER', tag: 'A GARDEN SURPRISE?' },
      { t0: 37.0, t1: 47.0, kind: 'frame', clip: 'creeper', from: 0 },
      { t0: 47.0, t1: 48.7, kind: 'compare', char: 'creeper', clip: 'creeper', at: 7.4 },
      { t0: 48.7, t1: 54.1, kind: 'frame', clip: 'creeper', at: 8.6, push: [1, 1.05], org: [.55, .6] },
      { t0: 54.1, t1: 60.6, kind: 'frame', clip: 'creeper', at: 9.95, push: [1, 1.05], org: [.5, .6] },
      /* --- Enderman 60.6–86.5 --- */
      { t0: 60.6, t1: 63.6, kind: 'card', char: 'enderman', bg: { clip: 'enderman', at: 0.3 }, name: 'ENDERMAN', tag: 'AN EVENING WALK' },
      { t0: 63.6, t1: 73.6, kind: 'frame', clip: 'enderman', from: 0 },
      { t0: 73.6, t1: 77.2, kind: 'compare', char: 'enderman', clip: 'enderman', at: 9.9 },
      { t0: 77.2, t1: 82.0, kind: 'frame', clip: 'enderman', at: 5.4, push: [1, 1.05], org: [.35, .6] },
      { t0: 82.0, t1: 86.5, kind: 'frame', clip: 'enderman', at: 9.95, push: [1, 1.45], org: [.55, .85] },
      /* --- Ender Dragon 86.5–116.3 --- */
      { t0: 86.5, t1: 89.9, kind: 'card', char: 'dragon', bg: { clip: 'dragon', at: 0.3 }, name: 'ENDER\nDRAGON', tag: 'THE CITY GETS A VISITOR', sil: 2.1 },
      { t0: 89.9, t1: 99.9, kind: 'frame', clip: 'dragon', from: 0 },
      { t0: 99.9, t1: 104.9, kind: 'compare', char: 'dragon', clip: 'dragon', at: 8.6 },
      { t0: 104.9, t1: 107.7, kind: 'frame', clip: 'dragon', at: 3.3, push: [1, 1.05], org: [.5, .5] },
      { t0: 107.7, t1: 111.9, kind: 'frame', clip: 'dragon', at: 7.6, push: [1, 1.06], org: [.4, .5] },
      { t0: 111.9, t1: 116.3, kind: 'frame', clip: 'dragon', at: 9.9, push: [1, 1.06], org: [.9, .7] },
      /* --- Herobrine 116.3–148.5 --- */
      { t0: 116.3, t1: 120.5, kind: 'card', char: 'herobrine', bg: { clip: 'herobrine', at: 1.0 }, center: true },
      { t0: 120.5, t1: 123.1, kind: 'duo', a: 'steve', b: 'herobrine', bgclip: 'herobrine', bgat: 1.0 },
      { t0: 123.1, t1: 133.1, kind: 'frame', clip: 'herobrine', from: 0 },
      { t0: 133.1, t1: 139.9, kind: 'frame', clip: 'herobrine', at: 9.95, push: [1, 1.05], org: [.6, .5] },
      { t0: 139.9, t1: 144.0, kind: 'frame', clip: 'herobrine', at: 6.2, push: [1.25, 1.4], org: [.52, .35] },
      { t0: 144.0, t1: 148.5, kind: 'frame', clip: 'herobrine', at: 0.3, push: [1, 1.04], org: [.4, .4] },
      /* --- Kết 148.5–162.2: montage 5 khung → 5 ảnh gốc → rồng hoàng hôn --- */
      { t0: 148.5, t1: 149.5, kind: 'frame', clip: 'steve', at: 9.95 },
      { t0: 149.5, t1: 150.5, kind: 'frame', clip: 'creeper', at: 8.6 },
      { t0: 150.5, t1: 151.5, kind: 'frame', clip: 'enderman', at: 9.9 },
      { t0: 151.5, t1: 152.5, kind: 'frame', clip: 'dragon', at: 7.6 },
      { t0: 152.5, t1: 153.3, kind: 'frame', clip: 'herobrine', at: 9.95 },
      { t0: 153.3, t1: 159.3, kind: 'grid5', chars: ALL, bgclip: 'dragon', bgat: 7.6 },
      { t0: 159.3, t1: 162.2, kind: 'frame', clip: 'dragon', at: 7.6, push: [1, 1.05], org: [.4, .5] },
    ],
    labels: [
      { t0: 0.0, t1: 11.0, text: 'AI REIMAGINING', align: 'l', x: 56, y: 44, size: 24, color: '#F4F1E8' },
      { t0: 0.5, t1: 3.1, text: 'MINECRAFT. OUR WORLD.', y: 120, size: 60, color: AC.dragon },
      { t0: 6.3, t1: 8.3, text: '5 CHARACTERS. ONE REAL WORLD.', y: 120, size: 50, color: AC.steve },
      { t0: 28.0, t1: 31.0, text: 'SAME STEVE. BIGGER WORLD.', y: 96, size: 56, color: AC.steve },
      { t0: 47.1, t1: 48.65, text: 'UNEXPECTED FRIENDSHIP', y: 96, size: 54, color: AC.creeper },
      { t0: 56.6, t1: 60.3, text: 'NEW FRIEND UNLOCKED', y: 96, size: 62, color: AC.creeper },
      { t0: 73.8, t1: 77.0, text: 'HE BROUGHT HIS OWN BLOCK', y: 96, size: 54, color: AC.enderman },
      { t0: 83.0, t1: 86.3, text: 'LATE-NIGHT LANDSCAPING?', y: 96, size: 54, color: AC.enderman },
      { t0: 100.2, t1: 104.7, text: 'A SKYLINE-SIZED ENTRANCE', y: 96, size: 54, color: AC.dragon },
      { t0: 117.0, t1: 120.4, text: 'FAMILIAR FACE. DIFFERENT FEELING.', y: 110, size: 56, color: AC.hero },
      { t0: 127.8, t1: 131.2, text: 'HEROBRINE', sub: 'A MINECRAFT COMMUNITY LEGEND', y: 78, size: 60, color: AC.hero },
      { t0: 144.2, t1: 147.9, text: 'WOULD YOU SAY HELLO?', y: 96, size: 58, color: AC.hero },
      { t0: 148.55, t1: 149.5, text: 'STEVE', align: 'l', x: 90, y: 90, size: 54, color: AC.steve },
      { t0: 149.5, t1: 150.5, text: 'CREEPER', align: 'l', x: 90, y: 90, size: 54, color: AC.creeper },
      { t0: 150.5, t1: 151.5, text: 'ENDERMAN', align: 'l', x: 90, y: 90, size: 54, color: AC.enderman },
      { t0: 151.5, t1: 152.5, text: 'ENDER DRAGON', align: 'l', x: 90, y: 90, size: 54, color: AC.dragon },
      { t0: 152.5, t1: 153.3, text: 'HEROBRINE', align: 'l', x: 90, y: 90, size: 54, color: AC.hero },
      { t0: 154.9, t1: 159.2, text: 'WHO WOULD YOU WANT TO MEET?', y: 96, size: 62, color: '#F4F1E8' },
      { t0: 159.5, t1: 162.0, text: 'ONE WORLD. ENDLESS POSSIBILITIES.', sub: 'FAN-MADE AI REIMAGINING', y: 80, size: 54, color: '#F4F1E8' },
    ],
    wipes: [3.2, 4.7, 6.2, 8.4].map((t) => ({ t, d: .22 })).concat([
      { t: 11.0, d: .4 }, { t: 16.2, d: .4 }, { t: 34.5, d: .4 }, { t: 37.0, d: .4 }, { t: 60.6, d: .4 }, { t: 63.6, d: .4 },
      { t: 86.5, d: .4 }, { t: 89.9, d: .4 }, { t: 116.3, d: .5 }, { t: 120.5, d: .3 }, { t: 123.1, d: .4 },
      { t: 149.5, d: .18 }, { t: 150.5, d: .18 }, { t: 151.5, d: .18 }, { t: 152.5, d: .18 }, { t: 153.3, d: .3 },
    ]),
    flashes: [
      { t: 48.7, d: .5, peak: .55 },                       // "and confetti!"
      { t: 148.5, d: .6, peak: .5, color: '#FFF4D6' },     // ánh sáng ấm vào phần kết
      { t: 162.2, d: 1.4, peak: 1, color: '#000' },        // tắt dần cuối video
    ],
    sfx: [
      /* hook */
      { t: .15, n: 'boom' }, { t: 0, n: 'bed-wind', d: 11, g: 1.2 }, { t: 3.2, n: 'pixel' }, { t: 4.7, n: 'pixel' }, { t: 6.2, n: 'pixel' }, { t: 8.4, n: 'shimmer' },
      /* Steve */
      { t: 10.8, n: 'whoosh' }, { t: 11.2, n: 'pop' }, { t: 16.0, n: 'pixel' }, { t: 11, n: 'bed-water', d: 24 }, { t: 12, n: 'bed-wind', d: 20, g: .6 },
      ...[16.9, 17.5, 18.1, 18.7, 19.3, 19.9].map((t) => ({ t, n: 'step' })),
      { t: 21.0, n: 'splash' }, { t: 22.0, n: 'splash' }, { t: 23.2, n: 'step' }, { t: 23.7, n: 'step' }, { t: 24.9, n: 'clink' }, { t: 28.0, n: 'chime' },
      /* Creeper */
      { t: 34.3, n: 'whoosh' }, { t: 34.6, n: 'pop' }, { t: 36.8, n: 'pixel' }, { t: 34.5, n: 'bed-garden', d: 26 },
      ...[41.4, 41.9, 42.4, 42.9, 43.4].map((t) => ({ t, n: 'paw' })), { t: 44.7, n: 'confetti' },
      { t: 48.7, n: 'confetti' }, { t: 56.7, n: 'chime' },
      /* Enderman */
      { t: 60.4, n: 'whoosh' }, { t: 60.7, n: 'pop' }, { t: 63.4, n: 'pixel' }, { t: 60.6, n: 'bed-city', d: 26 },
      ...[63.8, 64.4, 65.0, 65.6].map((t) => ({ t, n: 'step' })), { t: 66.2, n: 'shimmer' }, { t: 68.1, n: 'thud' }, { t: 73.8, n: 'chime' },
      { t: 83.0, n: 'sparkle' },
      /* Dragon */
      { t: 85.8, n: 'swell', d: 4.0 }, { t: 86.5, n: 'bed-wind', d: 28, g: 1.1 }, { t: 89.8, n: 'whoosh', d: .7 },
      { t: 91.4, n: 'wing' }, { t: 93.6, n: 'wing' }, { t: 95.6, n: 'wing' }, { t: 98.0, n: 'wing' }, { t: 100.2, n: 'chime' },
      /* Herobrine */
      { t: 116.1, n: 'boom' }, { t: 116.3, n: 'bed-forest', d: 32 }, { t: 116.3, n: 'bed-leaves', d: 32 }, { t: 120.5, n: 'pop' }, { t: 123.0, n: 'pixel' },
      { t: 125.4, n: 'shimmer' }, { t: 127.8, n: 'chime' }, { t: 144.2, n: 'pop' },
      /* kết */
      { t: 148.4, n: 'whoosh' }, { t: 149.5, n: 'pixel' }, { t: 150.5, n: 'pixel' }, { t: 151.5, n: 'pixel' }, { t: 152.5, n: 'pixel' },
      { t: 153.4, n: 'pop' }, { t: 153.5, n: 'sparkle' }, { t: 159.4, n: 'chime' }, { t: 159.5, n: 'sparkle' },
    ],
    audio: {
      sfxVolume: 0.55, voiceVolume: 1,
      // Nhạc đã dựng khớp timeline bằng `node labs/story-clip/tools/build-music.mjs` (bài gốc: audio/u_z2x0wum3cm-minecraft-run-music-394978.mp3)
      music: {
        file: 'audio/video 3/music-landscape.mp3', volume: 0.3, fadeIn: 0.8, fadeOut: 2.5,
        // lùi nhạc ngắn trước câu cuối của Herobrine ("I think I'd need a moment first") rồi trở lại khi sang phần kết
        filter: "volume='1-0.6*clip(min((t-145.2)/0.6,(148.9-t)/0.7),0,1)':eval=frame",
      },
      duck: { threshold: 0.04, ratio: 2.5, attack: 40, release: 600 },
      targetLufs: -15,
    },
  };

  /* ======================= BẢN SHORTS 1080×1920 (58s) ======================= */
  const STEVE_CX = [[0, 270], [1.5, 320], [7, 320]], ENDER_CX = [[0, 300], [3, 330], [10, 340]];
  const Sh = {
    total: 58,
    voice: [
      { id: 's01-hook', at: 0.1 }, { id: 's02-steve', at: 3.6 }, { id: 's03-creeper', at: 13.7 }, { id: 's04-enderman', at: 23.1 },
      { id: 's05-dragon', at: 34.8 }, { id: 's06-herobrine', at: 43.3 }, { id: 's07-outro', at: 53.9 },
    ],
    shots: [
      { t0: 0, t1: 3.5, kind: 'frame', clip: 'dragon', from: 1.0, panel: 'wide', bgx: 320, push: [1, 1.05] },
      { t0: 3.5, t1: 10.5, kind: 'frame', clip: 'steve', from: 3.0, panel: 't43', cw: 480, cx: STEVE_CX, char: 'steve' },
      { t0: 10.5, t1: 11.5, kind: 'frame', clip: 'creeper', at: 0.5, panel: 'wide', char: 'creeper' },
      { t0: 11.5, t1: 21.5, kind: 'frame', clip: 'creeper', from: 0, panel: 'wide', char: 'creeper', noPop: true },
      { t0: 21.5, t1: 23.0, kind: 'frame', clip: 'creeper', at: 9.95, panel: 'wide', char: 'creeper', noPop: true, push: [1, 1.04] },
      { t0: 23.0, t1: 33.0, kind: 'frame', clip: 'enderman', from: 0, panel: 't43', cw: 480, cx: ENDER_CX, char: 'enderman' },
      { t0: 33.0, t1: 43.0, kind: 'frame', clip: 'dragon', from: 0, panel: 'wide', char: 'dragon' },
      { t0: 43.0, t1: 53.0, kind: 'frame', clip: 'herobrine', from: 0, panel: 'wide', char: 'herobrine', tag: 'COMMUNITY LEGEND' },
      { t0: 53.0, t1: 56.0, kind: 'grid5', chars: ALL, bgclip: 'dragon', bgat: 7.6 },
      { t0: 56.0, t1: 58.0, kind: 'frame', clip: 'dragon', from: 1.0, panel: 'wide', bgx: 320, push: [1, 1.05] },
    ],
    labels: [
      { t0: 0.0, t1: 9.0, text: 'AI REIMAGINING', align: 'l', x: 60, y: 56, size: 26 },
      { t0: 0.2, t1: 3.4, text: 'MINECRAFT IN REAL LIFE', y: 250, size: 54, color: AC.dragon },
      { t0: 21.0, t1: 23.0, text: 'NEW FRIEND UNLOCKED', y: 1190, size: 52, color: AC.creeper },
      { t0: 27.6, t1: 32.0, text: 'HE BROUGHT HIS OWN BLOCK', y: 1290, size: 42, color: AC.enderman },
      { t0: 37.0, t1: 42.0, text: 'A SKYLINE-SIZED ENTRANCE', y: 1190, size: 42, color: AC.dragon },
      { t0: 53.1, t1: 55.9, text: 'WHO WOULD YOU MEET?', y: 260, size: 56 },
      { t0: 56.1, t1: 58.0, text: 'FAN-MADE AI REIMAGINING', y: 1190, size: 36 },
    ],
    wipes: [3.5, 10.5, 23.0, 33.0, 43.0, 53.0, 56.0].map((t) => ({ t, d: .3 })),
    flashes: [{ t: 19.3, d: .4, peak: .4 }, { t: 58, d: 1.2, peak: 1, color: '#000' }],
    sfx: [
      { t: .1, n: 'boom' }, { t: 0, n: 'bed-wind', d: 4 },
      { t: 3.3, n: 'whoosh' }, { t: 3.5, n: 'pixel' }, { t: 3.5, n: 'bed-water', d: 7 }, { t: 7.0, n: 'splash' }, { t: 7.6, n: 'splash' }, { t: 9.0, n: 'clink' },
      { t: 10.3, n: 'whoosh' }, { t: 10.5, n: 'pixel' }, { t: 10.5, n: 'bed-garden', d: 12.5 }, ...[15.8, 16.3, 16.8, 17.3].map((t) => ({ t, n: 'paw' })), { t: 19.2, n: 'confetti' },
      { t: 22.8, n: 'whoosh' }, { t: 23.0, n: 'pixel' }, { t: 23.0, n: 'bed-city', d: 10 }, { t: 25.7, n: 'shimmer' }, { t: 27.5, n: 'thud' },
      { t: 32.2, n: 'swell', d: 2.0 }, { t: 33.0, n: 'pixel' }, { t: 33.0, n: 'bed-wind', d: 10 }, { t: 34.0, n: 'wing' }, { t: 36.5, n: 'wing' }, { t: 39.0, n: 'wing' },
      { t: 42.8, n: 'whoosh' }, { t: 43.0, n: 'pixel' }, { t: 43.0, n: 'bed-forest', d: 10 }, { t: 44.0, n: 'shimmer' },
      { t: 52.8, n: 'whoosh' }, { t: 53.1, n: 'pop' }, { t: 53.2, n: 'sparkle' }, { t: 56.0, n: 'pixel' },
    ],
    audio: {
      sfxVolume: 0.55, voiceVolume: 1,
      music: { file: 'audio/video 3/music-shorts.mp3', volume: 0.3, fadeIn: 0.3, fadeOut: 1.8 },
      duck: { threshold: 0.04, ratio: 2.5, attack: 40, release: 600 },
      targetLufs: -15,
    },
  };

  window.QUIZ_DATA = { title: 'What If Minecraft Came to Life? 5 Characters in the Real World', clips, landscape: L, shorts: Sh };
})();
