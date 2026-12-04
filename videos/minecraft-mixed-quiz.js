/* =====================================================================
   "Minecraft Brain Challenge! Guess, Spot & Remember | 18 Levels" — 5:00, chỉ bản ngang 1920x1080
   Kịch bản: scripts/minecraft-mixed-quiz/minecraft-mixed-quiz-5min.md   Danh sách thoại: ...-voice-list.md
   Trang dựng: quiz/mixed/index.html
     node tools/render.mjs --page=quiz/mixed/index.html --data=videos/minecraft-mixed-quiz.js --formats=landscape --snap=3,13,...
   Thời lượng: hook 15 + thẻ Round 1 (3) + 18 × 14 + 2 × 5 (chuyển vòng) + outro 20 = 300s (khớp bảng timeline của kịch bản).
   Ảnh: block có sẵn ở images/minecraft-blocks/; nhân vật + ảnh chỉnh do `node quiz/mixed/tools/make-assets.mjs` tạo
   (images/minecraft-characters/, images/minecraft-mixed/) — chép ảnh đẹp hơn đè lên cùng tên là xong.
   ===================================================================== */
(() => {
  const B = (n) => 'images/minecraft-blocks/' + n + '.png';
  const C = (n) => 'images/minecraft-characters/' + n + '.png';
  const E = (n) => 'images/minecraft-mixed/' + n + '.png';
  const A = 'audio/minecraft-mixed-quiz/';

  // Ô lưới 5x5 đánh số 0..24 (trái→phải, trên→xuống). mask.open = [ô mở lúc đầu, ô mở thêm ở giây 6].
  // Cột 0 và 4 của lưới gần như chỉ là nền, nên được mở sớm để lưới không lộ hình dáng nhân vật.
  const COL04 = [0, 5, 10, 15, 20, 4, 9, 14, 19, 24];

  const rounds = [
    { name: 'EASY',   world: 'Overworld', color: '#3fcf4b', sub: 'WARM UP YOUR EYES!' },
    { name: 'MEDIUM', world: 'Caves',     color: '#2ea8ff', sub: 'MORE PICTURES. SMALLER CLUES.' },
    { name: 'HARD',   world: 'The End',   color: '#b45cff', sub: '6 QUESTIONS LEFT' }
  ];

  const questions = [
    /* ---------- ROUND 1 — EASY (lưới 3x4, 4 block) ---------- */
    { round: 1, type: 'character', image: C('steve'), name: 'Steve', choices: ['Alex', 'Steve', 'Villager'], correct: 1,
      mask: { open: [[...COL04, 6, 7, 11, 13, 17], [2, 8, 12, 16, 21]] } },
    { round: 1, type: 'odd', grid: [3, 4], image: B('block-of-diamond'), oddImage: B('block-of-emerald'), odd: 7,
      names: ['EMERALD', 'DIAMOND'], zoom: { x: 0.5, y: 0.5, k: 1.05 }, edited: false },
    { round: 1, type: 'memory', set: ['grass-block', 'tnt', 'glass', 'chest'], after: ['chest', 'grass-block', 'tnt'],
      choices: ['Glass', 'TNT', 'Grass Block'], correct: 0 },
    { round: 1, type: 'character', image: C('creeper'), name: 'Creeper', choices: ['Creeper', 'Zombie', 'Skeleton'], correct: 0,
      mask: { open: [[...COL04, 7, 17, 22, 21, 23], [2, 12, 16, 11, 13]] } },
    { round: 1, type: 'odd', grid: [3, 4], image: B('tnt'), oddImage: E('tnt-tmt'), odd: 3, names: ['EDITED', 'NORMAL'],
      zoom: { x: 0.725, y: 0.52, k: 3 }, edited: true },
    { round: 1, type: 'memory', set: ['sand', 'chest', 'oak-log', 'furnace'], after: ['furnace', 'sand', 'oak-log'],
      choices: ['Oak Log', 'Sand', 'Chest'], correct: 2 },

    /* ---------- ROUND 2 — MEDIUM (lưới 4x4, 5 block) ---------- */
    { round: 2, type: 'character', image: C('zombie'), name: 'Zombie', choices: ['Steve', 'Creeper', 'Zombie'], correct: 2,
      mask: { open: [[0, 5, 10, 15, 20, 4, 24, 6, 11, 8], [7, 13, 9, 14, 19]] } },
    { round: 2, type: 'odd', grid: [4, 4], image: B('chest'), oddImage: E('chest-nolock'), odd: 14, names: ['EDITED', 'NORMAL'],
      zoom: { x: 0.335, y: 0.46, k: 2.6 }, edited: true },
    { round: 2, type: 'memory', set: ['tnt', 'glowstone', 'bookshelf', 'glass', 'block-of-diamond'],
      after: ['glass', 'tnt', 'block-of-diamond', 'bookshelf'], choices: ['Glass', 'Glowstone', 'Bookshelf'], correct: 1 },
    { round: 2, type: 'character', image: C('skeleton'), name: 'Skeleton', choices: ['Enderman', 'Skeleton', 'Zombie'], correct: 1,
      mask: { open: [[0, 5, 10, 15, 20, 4, 24, 12, 11, 13], [7, 8, 6, 17, 3]] } },
    { round: 2, type: 'odd', grid: [4, 4], image: B('bookshelf'), oddImage: E('bookshelf-yellow'), odd: 5, names: ['EDITED', 'NORMAL'],
      zoom: { x: 0.34, y: 0.46, k: 2.6 }, edited: true },
    { round: 2, type: 'memory', set: ['bookshelf', 'obsidian', 'crafting-table', 'sand', 'chest'],
      after: ['sand', 'crafting-table', 'chest', 'obsidian'], choices: ['Bookshelf', 'Crafting Table', 'Obsidian'], correct: 0 },

    /* ---------- ROUND 3 — HARD (lưới 4x5, 6 block) ---------- */
    { round: 3, type: 'character', image: C('enderman'), name: 'Enderman', choices: ['Enderman', 'Skeleton', 'Zombie'], correct: 0, panel: '#c9ced8',
      mask: { open: [[0, 4, 20, 24, 2, 17], [7, 12, 6, 8, 22]] } },
    { round: 3, type: 'odd', grid: [4, 5], image: B('target'), oddImage: E('target-shifted'), odd: 17, names: ['SHIFTED', 'NORMAL'],
      zoom: { x: 0.3, y: 0.6, k: 3.2 }, edited: true, guide: true },
    { round: 3, type: 'memory', set: ['sea-lantern', 'prismarine', 'block-of-amethyst', 'magma-block', 'end-stone', 'tnt'],
      after: ['tnt', 'end-stone', 'prismarine', 'block-of-amethyst', 'magma-block'], choices: ['Prismarine', 'End Stone', 'Sea Lantern'], correct: 2 },
    { round: 3, type: 'character', image: C('ender-dragon'), name: 'Ender Dragon', choices: ['Creeper', 'Enderman', 'Ender Dragon'], correct: 2, panel: '#c9ced8',
      mask: { open: [[0, 4, 5, 9, 10, 14], [2, 7, 12, 17, 22]] } },
    { round: 3, type: 'odd', grid: [4, 5], image: B('crying-obsidian'), oddImage: E('crying-obsidian-cyan'), odd: 10, names: ['CYAN', 'PURPLE'],
      zoom: { x: 0.31, y: 0.48, k: 2.8 }, edited: true },
    { round: 3, type: 'memory', final: true, set: ['obsidian', 'sculk', 'end-stone', 'crying-obsidian', 'prismarine', 'block-of-amethyst'],
      after: ['block-of-amethyst', 'crying-obsidian', 'obsidian', 'end-stone', 'prismarine'], choices: ['Obsidian', 'Sculk', 'Crying Obsidian'], correct: 1 }
  ];

  // Câu hỏi/công bố dùng chung theo loại (cùng nội dung trên màn hình với lời đọc)
  const PROMPT = { character: "WHO'S THIS MINECRAFT CHARACTER?", odd: 'SPOT THE ODD ONE!', memory: 'REMEMBER THESE PICTURES!' };

  const voice = [{ scene: 'hook', file: A + 'hook.mp3', delay: 0.1 }];
  questions.forEach((q, i) => {
    const t = q.type === 'odd' ? 'odd' : q.type;
    voice.push({ scene: 'q' + (i + 1), file: A + 'q-' + t + '.mp3', delay: 0.1 });
    voice.push({ scene: 'a' + (i + 1), file: A + 'a-' + t + '.mp3', delay: 0.3 });
  });
  voice.push({ scene: 'outro', file: A + 'outro.mp3', delay: 0.1 });

  window.QUIZ_DATA = {
    kind: 'mixed',
    title: ['MINECRAFT', 'BRAIN', 'CHALLENGE!'],
    // hook 15s + thẻ vòng 1 = 3s; mỗi câu 14s (đáp án ở giây 10); chuyển vòng 5s; outro 20s
    timing: { hook: 15, round1Card: 3, question: 10, answer: 4, round: 5, outro: 20, countdownStart: 2 },
    rounds,
    prompts: PROMPT,
    hook: {
      line: '18 QUESTIONS • 1 POINT EACH',
      blocks: ['sand', 'dirt', 'oak-log'],
      villager: C('villager'),
      villagerMask: { open: [[0, 5, 10, 15, 20, 4, 9, 14, 19, 24, 7, 11, 13, 17, 23], [2, 12, 16, 22, 6]] }
    },
    questions,
    outro: {
      ranks: [
        { range: '0 - 5',   name: 'CURIOUS EXPLORER',        color: '#7dd3fc', block: 'dirt' },
        { range: '6 - 10',  name: 'BLOCK DETECTIVE',         color: '#86efac', block: 'oak-log' },
        { range: '11 - 15', name: 'SHARP SPOTTER',           color: '#fde047', block: 'block-of-gold' },
        { range: '16 - 18', name: 'MINECRAFT MEMORY MASTER', color: '#f0abfc', block: 'block-of-diamond' }
      ]
    },
    audio: {
      music: { file: 'audio/bluelike_u-3-cream-soda-cute-bgm-271159.mp3', volume: 0.34, start: 0, fadeIn: 0.6, fadeOut: 3 },
      voice,
      voiceVolume: 1.0,
      sfxVolume: 0.6
    },
    // Danh sách thoại cho người thu — node tools/voice-list.mjs đọc phần này
    voiceText: {
      hook: "How sharp are your Minecraft eyes? Guess the character, spot the odd one, and remember what's missing. Eighteen questions. One point each. Keep your own score!",
      'q-character': "Who's this Minecraft character?", 'q-odd': 'Spot the odd one!', 'q-memory': 'Remember these pictures!',
      'a-character': "Here's the character!", 'a-odd': 'There it is! Did you find it?', 'a-memory': "Here's what disappeared!",
      outro: 'How many did you get out of eighteen? Check your rank! Try again and beat your score. Subscribe for more Minecraft challenges!'
    }
  };
})();
