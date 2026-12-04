/* =====================================================================
   VIDEO: "Guess the Minecraft Block! 30 Zoom Challenges" (10:00, ngang 1920x1080 là bản chính)
   Trang dựng: quiz/zoom.html  —  node tools/render.mjs --page=quiz/zoom.html --data=videos/minecraft-zoom-30.js --formats=landscape
   Kịch bản gốc: scripts/minecraft-zoom/minecraft-zoom-quiz-10-min.md

   Mỗi câu: [vòng, đáp án đúng, "A|B|C" (đúng thứ tự hiển thị), lời hỏi (= thoại q), lời đáp (= thoại a), màu giả, tâm crop]
   - Ảnh: images/minecraft-blocks/<ten-dap-an-kebab>.png (thiếu file -> ô pixel màu giả để xem bố cục)
   - Tâm crop [x,y] (0..1 trên ảnh) mặc định giữa ảnh; CHỈNH sau khi có ảnh thật bằng bảng CROP bên dưới.
     Diện tích hiển thị 3 bước lấy theo từng vòng (rounds[].areas); bước cuối luôn là toàn ảnh.
   ===================================================================== */
(() => {
  const IMG = 'images/minecraft-blocks/';
  const kebab = (s) => s.toLowerCase().replace(/\s+/g, '-');

  const rounds = [
    { label: 'ROUND 1', name: 'EASY',   badge: 'ROUND 1 · EASY',   color: '#2ecc71', bg: ['#2fbf6a', '#0b7a43', '#8be26f'], areas: [0.45, 0.65, 0.85], theme: 'sky', world: 'THE OVERWORLD' },
    { label: 'ROUND 2', name: 'MEDIUM', badge: 'ROUND 2 · MEDIUM', color: '#3d8bff', bg: ['#2f7bff', '#1a3fb0', '#38c6ff'], areas: [0.35, 0.55, 0.75], theme: 'cave', world: 'THE CAVES' },
    { label: 'ROUND 3', name: 'HARD',   badge: 'ROUND 3 · HARD',   color: '#ffb000', bg: ['#ffb800', '#d46a00', '#ffe066'], areas: [0.25, 0.45, 0.65], theme: 'desert', world: 'THE DESERT' },
    { label: 'ROUND 4', name: 'EXPERT', badge: 'ROUND 4 · EXPERT', color: '#ff6a1f', bg: ['#ff7a1a', '#b8330a', '#ffb347'], areas: [0.20, 0.35, 0.55], theme: 'nether', world: 'THE NETHER' },
    { label: 'FINAL', name: 'CHALLENGE', badge: 'FINAL CHALLENGE',  color: '#b04dff', bg: ['#8a2be2', '#4a1fb8', '#d10fa0'], areas: [0.15, 0.30, 0.50], theme: 'end', world: 'THE END' }
  ];

  // Tâm crop riêng từng block (đáp án -> [x, y]); chưa khai báo = giữa ảnh. Gợi ý lấy từ cột "Ảnh và crop" của kịch bản.
  const CROP = {
    // 'Grass Block': [0.5, 0.3],   // mép xanh tiếp giáp lớp đất ở mặt bên
  };

  // [vòng, đáp án, lựa chọn, lời hỏi, lời đáp, màu giả khi chưa có ảnh]
  const L = [
    [1, 'Grass Block', 'Dirt|Grass Block|Oak Log', 'Name this Minecraft block!', "B! Grass Block. A green start!", '#5d9b3a'],
    [1, 'Dirt', 'Sand|Stone|Dirt', 'Which block is hiding here?', "C! It's Dirt. One point if you got it!", '#866043'],
    [1, 'Stone', 'Stone|Cobblestone|Bricks', 'Look closely. What is it?', 'A! Stone. Nice spotting!', '#7d7d7d'],
    [1, 'Sand', 'Dirt|Oak Planks|Sand', 'Can you name this block?', 'C! Sand. Did you choose C?', '#dbd3a0'],
    [1, 'Cobblestone', 'Cobblestone|Stone|Glass', 'Which answer matches this texture?', 'A! Cobblestone. Check those rough shapes!', '#7a7a7a'],
    [1, 'Oak Log', 'Oak Planks|Oak Log|Bookshelf', 'Last easy block. Your choice?', 'B! Oak Log. Easy round complete!', '#6b5230'],

    [2, 'Glass', 'Glass|Ice|Sea Lantern', "What's behind this zoom?", 'A! Glass. Look at those bright edges!', '#cfe8f0'],
    [2, 'Bricks', 'Stone Bricks|Netherrack|Bricks', 'Which block has this pattern?', 'C! Bricks. Did the pattern help?', '#96594a'],
    [2, 'Crafting Table', 'Chest|Crafting Table|Furnace', 'Can you solve this one?', 'B! Crafting Table. Great guess!', '#8a5a2b'],
    [2, 'Furnace', 'Stone|Furnace|Cobblestone', 'Look at the dark opening!', "B! Furnace. That's the front opening!", '#7c7c7c'],
    [2, 'Bookshelf', 'Bookshelf|Oak Planks|Chest', 'Which block are we showing?', 'A! Bookshelf. So many colorful books!', '#7b5a35'],
    [2, 'Chest', 'Crafting Table|Barrel|Chest', 'One more before hard mode!', 'C! Chest. Ready for a harder round?', '#a06a1c'],

    [3, 'Block of Gold', 'Yellow Wool|Glowstone|Block of Gold', 'Which golden block is this?', 'C! Block of Gold. A shiny answer!', '#f6d03c'],
    [3, 'Block of Diamond', 'Ice|Block of Diamond|Prismarine', 'Which blue block fits best?', 'B! Block of Diamond. Nicely done!', '#5decf5'],
    [3, 'Block of Emerald', 'Block of Emerald|Slime Block|Grass Block', 'Study the green pattern!', 'A! Block of Emerald. Check your score!', '#17dd62'],
    [3, 'Obsidian', 'Obsidian|Coal Block|Crying Obsidian', 'These dark pixels belong to what?', 'A! Obsidian. Those purple patches were the clue!', '#14091f'],
    [3, 'Netherrack', 'Bricks|Magma Block|Netherrack', "Red texture. What's your pick?", 'C! Netherrack. Did you spot it?', '#6e3535'],
    [3, 'End Stone', 'Sand|End Stone|Sandstone', 'Can you recognize these pale pixels?', 'B! End Stone. Hard round complete!', '#dfe0a6'],

    [4, 'Glowstone', 'Block of Gold|Glowstone|Sea Lantern', 'Which block has these bright patches?', 'B! Glowstone. Those patches gave it away!', '#e6b45a'],
    [4, 'Soul Sand', 'Soul Sand|Dirt|Soul Soil', 'Look carefully at the brown texture!', 'A! Soul Sand. A tricky brown texture!', '#51392e'],
    [4, 'Magma Block', 'Netherrack|Glowstone|Magma Block', 'Which block has orange cracks?', 'C! Magma Block. Follow those orange lines!', '#8a3a12'],
    [4, 'Sea Lantern', 'Glass|Glowstone|Sea Lantern', "What's this pale blue pattern?", 'C! Sea Lantern. Did you get that one?', '#bfe4d8'],
    [4, 'Prismarine', 'Dark Prismarine|Prismarine|Prismarine Bricks', 'Which prismarine version are we showing?', 'B! Prismarine. The plain version!', '#5ba08d'],
    [4, 'Purpur Block', 'Purpur Block|Block of Amethyst|Purple Wool', 'One purple puzzle before the final!', 'A! Purpur Block. Expert round cleared!', '#a77ba7'],

    [5, 'Crying Obsidian', 'Crying Obsidian|Obsidian|Block of Amethyst', 'Which purple detail gives it away?', 'A! Crying Obsidian. Spot those bright purple streaks!', '#2b0d54'],
    [5, 'Ancient Debris', 'Soul Sand|Ancient Debris|Oak Log', 'Can you recognize this tiny pattern?', 'B! Ancient Debris. A tough texture to recognize!', '#5a4038'],
    [5, 'Block of Amethyst', 'Purpur Block|Budding Amethyst|Block of Amethyst', 'Which purple block matches this?', 'C! Block of Amethyst. Three more to go!', '#8c64c8'],
    [5, 'Sculk', 'Dark Prismarine|Sculk|Obsidian', 'Look for the tiny blue flecks!', 'B! Sculk. Those blue flecks were the clue!', '#0d2a30'],
    [5, 'Honey Block', 'Slime Block|Orange Stained Glass|Honey Block', 'Which amber-colored block is this?', 'C! Honey Block. One final puzzle!', '#e9a21a'],
    [5, 'Target', 'Target|Red Wool|Redstone Block', 'Final block. Choose your answer!', "A! Target. That's all thirty!", '#e4d7c7']
  ];

  const questions = L.map(([round, ans, ch, prompt, sayA, color], i) => {
    const choices = ch.split('|');
    const [x, y] = CROP[ans] || [0.5, 0.5];
    return { round, choices, correct: choices.indexOf(ans), prompt, sayA, color, x, y,
      image: IMG + kebab(ans) + '.png', final: i === L.length - 1 };
  });

  const NN = (i) => String(i + 1).padStart(2, '0');
  const V = 'audio/video 2/';
  const voice = [
    { scene: 'hook1', file: V + 'hook1.mp3', delay: 0.1 },
    { scene: 'hook2', file: V + 'hook2.mp3', delay: 0.1 },
    { scene: 'hook3', file: V + 'hook3.mp3', delay: 0.1 },
    { scene: 'hook4', file: V + 'hook4.mp3', delay: 0.1 },
    ...questions.flatMap((_, i) => [
      { scene: 'q' + (i + 1), file: V + 'q' + NN(i) + '.mp3', delay: 0.1 },
      { scene: 'a' + (i + 1), file: V + 'a' + NN(i) + '.mp3', delay: 0.8 }
    ]),
    ...[2, 3, 4, 5].map((r) => ({ scene: 'round' + r, file: V + 'round' + r + '.mp3', delay: 0.3 })),
    { scene: 'outro1', file: V + 'outro1.mp3', delay: 0.1 },
    { scene: 'outro2', file: V + 'outro2.mp3', delay: 0.1 },
    { scene: 'outro3', file: V + 'outro3.mp3', delay: 0.1 }
  ];

  window.QUIZ_DATA = {
    kind: 'zoom',
    title: ['GUESS THE', 'MINECRAFT', 'BLOCK!'],
    // question 12s + answer 6s = 18s; đồng hồ đếm 10s chạy từ giây 2 -> 12; zoom ra ở giây 6 và 9
    timing: { question: 12, answer: 6, countdownStart: 2, round: 5 },
    rounds,

    hook: { segments: [
      { type: 'title', dur: 5, deco: [
        { image: IMG + 'tnt.png', name: 'TNT', color: '#c8402b' },
        { image: IMG + 'block-of-diamond.png', name: 'Block of Diamond', color: '#5decf5' },
        { image: IMG + 'grass-block.png', name: 'Grass Block', color: '#5d9b3a' },
        { image: IMG + 'block-of-gold.png', name: 'Block of Gold', color: '#f6d03c' }
      ], montage: [
        { image: IMG + 'block-of-diamond.png', name: 'Block of Diamond', color: '#5decf5', x: 0.5, y: 0.5, area: 0.3 },
        { image: IMG + 'crafting-table.png', name: 'Crafting Table', color: '#8a5a2b', x: 0.5, y: 0.5, area: 0.3 },
        { image: IMG + 'magma-block.png', name: 'Magma Block', color: '#8a3a12', x: 0.5, y: 0.5, area: 0.3 }
      ] },
      { type: 'rules', dur: 5, text: '30 BLOCKS • 5 ROUNDS', sub: 'CHOOSE A, B, OR C!' },
      { type: 'demo', dur: 6, q: { round: 1, image: IMG + 'tnt.png', color: '#c8402b', x: 0.5, y: 0.5,
        prompt: 'Which block is this?', choices: ['TNT', 'Glass', 'Sand'], correct: 0, areas: [0.3, 0.5, 0.75] } },
      { type: 'round', dur: 4, round: 1 }
    ] },

    questions,

    outro: { segments: [
      { type: 'score', dur: 5, previews: [24, 25, 26, 27, 28, 29] },
      { type: 'tiers', dur: 7, title: 'WHAT IS YOUR TITLE?', tiers: [
        { range: '0–9', icon: { image: IMG + 'grass-block.png', name: 'Grass Block', color: '#5d9b3a' }, name: 'BLOCK EXPLORER', color: '#2ecc71' },
        { range: '10–19', icon: { image: IMG + 'crafting-table.png', name: 'Crafting Table', color: '#8a5a2b' }, name: 'TEXTURE DETECTIVE', color: '#3d8bff' },
        { range: '20–26', icon: { image: IMG + 'block-of-gold.png', name: 'Block of Gold', color: '#f6d03c' }, name: 'BLOCK EXPERT', color: '#ff8a1f' },
        { range: '27–30', icon: { image: IMG + 'block-of-diamond.png', name: 'Block of Diamond', color: '#5decf5' }, name: 'ZOOM CHAMPION', color: '#b04dff' }
      ] },
      { type: 'end', dur: 8, title: 'READY FOR ANOTHER CHALLENGE?' }
    ] },

    audio: {
      music: { file: 'audio/bluelike_u-9-popsicle-cute-bgm-274660.mp3', volume: 0.35, start: 0, fadeIn: 0.6, fadeOut: 3 },
      voice,
      voiceVolume: 1.0,
      sfxVolume: 0.6
    },

    // Danh sách thoại cho người thu — tools/voice-list.mjs đọc phần này để sinh scripts/minecraft-zoom/minecraft-zoom-voice-list.md
    voiceText: {
      hook1: 'Can you recognize a Minecraft block from this close?',
      hook2: 'Thirty blocks. Five rounds. Choose A, B, or C.',
      hook3: 'Watch the picture zoom out. Each correct answer earns one point.',
      hook4: "Keep your own score. Ready? Let's start easy!",
      round2: 'Six blocks down! Now the pictures get trickier.',
      round3: "Twelve finished! Let's try some harder textures.",
      round4: 'Eighteen down! Look closely in the expert round.',
      round5: 'Final six! Take your time and watch each zoom.',
      outro1: 'How many did you get out of thirty? Count your points!',
      outro2: 'Every point counts. Which block surprised you most?',
      outro3: 'Thanks for playing! Try another Minecraft quiz, and see you next time!'
    }
  };
})();
