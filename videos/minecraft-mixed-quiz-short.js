/* =====================================================================
   Shorts "Minecraft Brain Challenge" — 4 câu, dọc 1080x1920, ≤ 58s (cả ba thể loại trong một video ngắn)
   Dùng lại engine quiz/mixed/, ảnh, thoại q-/a- của bản 5 phút. Hai file thoại riêng được cắt từ hook.mp3 / outro.mp3:
     short-hook.mp3  = "How sharp are your Minecraft eyes?" (2,1s)     short-outro.mp3 = "Subscribe for more Minecraft challenges!" (2,8s)
   Chụp thử:  node tools/render.mjs --page=quiz/mixed/index.html --data=videos/minecraft-mixed-quiz-short.js --formats=shorts --fps=10 --snap=6,14
   Render:    node tools/render.mjs --page=quiz/mixed/index.html --data=videos/minecraft-mixed-quiz-short.js --formats=shorts --fps=30
   Thời lượng: hook 4 + Creeper (8+3,6) + TNT (8+4) + block (7,5+3,6) + Skeleton (8+3,6) + outro 5 = 55,3s.
   ===================================================================== */
(() => {
  const B = (n) => 'images/minecraft-blocks/' + n + '.png';
  const C = (n) => 'images/minecraft-characters/' + n + '.png';
  const E = (n) => 'images/minecraft-mixed/' + n + '.png';
  const A = 'audio/minecraft-mixed-quiz/';

  const rounds = [
    { name: 'EASY',   world: 'Overworld', color: '#3fcf4b', sub: '' },
    { name: 'MEDIUM', world: 'Caves',     color: '#2ea8ff', sub: '' },
    { name: 'HARD',   world: 'The End',   color: '#b45cff', sub: '' }
  ];
  const COL04 = [0, 5, 10, 15, 20, 4, 9, 14, 19, 24];

  // Ô lưới 5x5 đánh số 0..24; mask.open = [ô mở lúc đầu, ô mở thêm ở nửa thời gian đếm]
  const questions = [
    { round: 1, type: 'character', image: C('creeper'), name: 'Creeper', choices: ['Creeper', 'Zombie', 'Skeleton'], correct: 0,
      mask: { open: [[...COL04, 7, 17, 22, 21, 23], [2, 12, 16, 11, 13]] } },
    { round: 1, type: 'odd', grid: [3, 3], image: B('tnt'), oddImage: E('tnt-tmt'), odd: 7, names: ['EDITED', 'NORMAL'],
      zoom: { x: 0.725, y: 0.52, k: 3 }, edited: true },
    { round: 2, type: 'memory', set: ['sand', 'chest', 'oak-log', 'furnace'], after: ['furnace', 'sand', 'oak-log'],
      choices: ['Oak Log', 'Sand', 'Chest'], correct: 2 },
    { round: 3, type: 'character', final: true, image: C('skeleton'), name: 'Skeleton', choices: ['Enderman', 'Skeleton', 'Zombie'], correct: 1,
      mask: { open: [[0, 5, 10, 15, 20, 4, 24, 12, 11, 13], [7, 8, 6, 17, 3]] } }
  ];

  const PROMPT = { character: "WHO'S THIS MINECRAFT CHARACTER?", odd: 'SPOT THE ODD ONE!', memory: 'REMEMBER THESE PICTURES!' };

  const voice = [{ scene: 'hook', file: A + 'short-hook.mp3', delay: 0.1 }];
  questions.forEach((q, i) => {
    voice.push({ scene: 'q' + (i + 1), file: A + 'q-' + q.type + '.mp3', delay: 0.1 });
    voice.push({ scene: 'a' + (i + 1), file: A + 'a-' + q.type + '.mp3', delay: 0.3 });
  });
  voice.push({ scene: 'outro', file: A + 'short-outro.mp3', delay: 0.1 });

  window.QUIZ_DATA = {
    kind: 'mixed',
    title: ['MINECRAFT', 'BRAIN', 'CHALLENGE!'],
    // Không có thẻ vòng. Đếm ngược 6s từ giây 2 (nhân vật/tinh mắt); trí nhớ: nhãn 1,5s + nhớ 3s + tìm 3s.
    timing: {
      hook: 4, round1Card: 0, round: 0, outro: 5, countdownStart: 2, count: 6,
      question: { character: 8, odd: 8, memory: 7.5 },
      answer: { character: 3.6, odd: 4, memory: 3.6 },
      memory: { label: 1.5, memorize: 3, guess: 3 }
    },
    rounds,
    prompts: PROMPT,
    hook: {
      line: '4 QUESTIONS • 1 POINT EACH',
      blocks: ['sand', 'dirt', 'oak-log'],
      villager: C('villager'),
      villagerMask: { open: [[0, 5, 10, 15, 20, 4, 9, 14, 19, 24, 7, 11, 13, 17, 23], [2, 12, 16, 22, 6]] },
      cues: { h1: 0.6, h2: 1.0, h3: 1.4, line1: 2.2, line2: 2.9 }
    },
    questions,
    outro: { cues: { sub: 0.6, hand: 2.2, tap: 2.9, done: 3.15, gone: 3.6 } },
    audio: {
      music: { file: 'audio/bluelike_u-3-cream-soda-cute-bgm-271159.mp3', volume: 0.34, start: 0, fadeIn: 0.4, fadeOut: 2 },
      voice,
      voiceVolume: 1.0,
      sfxVolume: 0.6
    },
    voiceText: {
      'short-hook': 'How sharp are your Minecraft eyes?',
      'q-character': "Who's this Minecraft character?", 'q-odd': 'Spot the odd one!', 'q-memory': 'Remember these pictures!',
      'a-character': "Here's the character!", 'a-odd': 'There it is! Did you find it?', 'a-memory': "Here's what disappeared!",
      'short-outro': 'Subscribe for more Minecraft challenges!'
    }
  };
})();
