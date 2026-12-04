/* =====================================================================
   VIDEO SHORTS (≤ 58s, dọc 1080x1920): "Guess the Minecraft Block!" — 4 câu trích từ bản 10 phút
   Trang dựng: quiz/zoom.html  —  node tools/render.mjs --page=quiz/zoom.html --data=videos/minecraft-zoom-short.js --formats=shorts
   Dùng lại ảnh + thoại q/a của bản dài (q03, a03, q09, a09, q21, a21, q28, a28) + 2 file riêng: short-hook.mp3, short-outro.mp3.
   Thời lượng: hook 5,8 + 4 × hỏi 8 + đáp (4 / 3,7 / 4,2 / 4) + outro 4,3 = 58s (chỉnh theo độ dài thoại thật). Đồng hồ đếm 6s từ giây 2; zoom ra ở giây 4,4 và 6,2.
   ===================================================================== */
(() => {
  const IMG = 'images/minecraft-blocks/';
  const V = 'audio/video 2/';
  const rounds = [
    { label: 'ROUND 1', name: 'EASY',   badge: 'ROUND 1 · EASY',   color: '#2ecc71', bg: ['#2fbf6a', '#0b7a43', '#8be26f'], areas: [0.45, 0.65, 0.85], theme: 'sky', world: 'THE OVERWORLD' },
    { label: 'ROUND 2', name: 'MEDIUM', badge: 'ROUND 2 · MEDIUM', color: '#3d8bff', bg: ['#2f7bff', '#1a3fb0', '#38c6ff'], areas: [0.35, 0.55, 0.75], theme: 'cave', world: 'THE CAVES' },
    { label: 'ROUND 3', name: 'HARD',   badge: 'ROUND 3 · HARD',   color: '#ffb000', bg: ['#ffb800', '#d46a00', '#ffe066'], areas: [0.25, 0.45, 0.65], theme: 'desert', world: 'THE DESERT' },
    { label: 'ROUND 4', name: 'EXPERT', badge: 'ROUND 4 · EXPERT', color: '#ff6a1f', bg: ['#ff7a1a', '#b8330a', '#ffb347'], areas: [0.20, 0.35, 0.55], theme: 'nether', world: 'THE NETHER' },
    { label: 'FINAL', name: 'CHALLENGE', badge: 'FINAL CHALLENGE',  color: '#b04dff', bg: ['#8a2be2', '#4a1fb8', '#d10fa0'], areas: [0.15, 0.30, 0.50], theme: 'end', world: 'THE END' }
  ];
  // Tâm crop phải GIỐNG bản dài (cùng ảnh). Chưa chỉnh = giữa ảnh.
  const questions = [
    { round: 1, image: IMG + 'stone.png', color: '#7d7d7d', x: 0.5, y: 0.5, prompt: 'Look closely. What is it?', choices: ['Stone', 'Cobblestone', 'Bricks'], correct: 0 },
    { round: 2, image: IMG + 'crafting-table.png', color: '#8a5a2b', x: 0.5, y: 0.5, prompt: 'Can you solve this one?', choices: ['Chest', 'Crafting Table', 'Furnace'], correct: 1, answerSeconds: 3.7 },
    { round: 4, image: IMG + 'magma-block.png', color: '#8a3a12', x: 0.5, y: 0.5, prompt: 'Which block has orange cracks?', choices: ['Netherrack', 'Glowstone', 'Magma Block'], correct: 2, answerSeconds: 4.2 },
    { round: 5, image: IMG + 'sculk.png', color: '#0d2a30', x: 0.5, y: 0.5, prompt: 'Look for the tiny blue flecks!', choices: ['Dark Prismarine', 'Sculk', 'Obsidian'], correct: 1, final: true }
  ];
  const src = ['03', '09', '21', '28'];       // số thứ tự câu trong bản 10 phút (để lấy file thoại)

  window.QUIZ_DATA = {
    kind: 'zoom',
    title: ['GUESS THE', 'MINECRAFT', 'BLOCK!'],
    timing: { question: 8, answer: 4, countdownStart: 2, round: 0 },
    rounds,
    hook: { segments: [
      { type: 'title', dur: 5.8, sub: 'CHOOSE A, B, OR C!', deco: [
        { image: IMG + 'tnt.png', name: 'TNT', color: '#c8402b' },
        { image: IMG + 'block-of-diamond.png', name: 'Block of Diamond', color: '#5decf5' }
      ], montage: [
        { image: IMG + 'block-of-diamond.png', name: 'Block of Diamond', color: '#5decf5', x: 0.5, y: 0.5, area: 0.3 },
        { image: IMG + 'crafting-table.png', name: 'Crafting Table', color: '#8a5a2b', x: 0.5, y: 0.5, area: 0.3 },
        { image: IMG + 'magma-block.png', name: 'Magma Block', color: '#8a3a12', x: 0.5, y: 0.5, area: 0.3 }
      ] }
    ] },
    questions,
    outro: { segments: [
      { type: 'end', dur: 4.3, title: 'YOUR SCORE: __ / {N}', sub: 'Watch the full 30-block quiz!' }
    ] },
    audio: {
      music: { file: 'audio/bluelike_u-9-popsicle-cute-bgm-274660.mp3', volume: 0.35, start: 0, fadeIn: 0.4, fadeOut: 2 },
      voice: [
        { scene: 'hook1', file: V + 'short-hook.mp3', delay: 0.1 },
        ...src.flatMap((n, i) => [
          { scene: 'q' + (i + 1), file: V + 'q' + n + '.mp3', delay: 0.1 },
          { scene: 'a' + (i + 1), file: V + 'a' + n + '.mp3', delay: (n === '21' || n === '28') ? 0.4 : 0.6 }
        ]),
        { scene: 'outro1', file: V + 'short-outro.mp3', delay: 0.1 }
      ],
      voiceVolume: 1.0,
      sfxVolume: 0.6
    },
    voiceText: {
      'short-hook': 'Guess the Minecraft block from a tiny zoom! Choose A, B, or C!',
      'short-outro': 'How many did you get? Watch the full quiz, and subscribe!'
    }
  };
})();
