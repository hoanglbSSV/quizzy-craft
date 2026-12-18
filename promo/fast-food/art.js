// Bộ minh hoạ phẳng 2 tông (khối nền + mảng tối + điểm sáng, không viền), vẽ bằng code.
// Mọi món ăn: gốc toạ độ ở GIỮA ĐÁY (0,0) để bật/nảy từ mặt bàn; pizza nhìn từ trên: gốc ở tâm.
// Mỗi lớp cần chuyển động riêng có data-part="…".

export const C = {
  // nền hồi 1 (hấp dẫn): navy sâu
  night: '#0A1430', navy: '#13234D', navyLt: '#1F3468', navyEdge: '#2B4683',
  // hồi 2 (cảnh báo): xanh xám
  slateNight: '#0E1420', slate: '#1C2638', slateLt: '#2E3B55', warn: '#FF4A3D',
  coral: '#FF5A4F', coralDk: '#D9443A', orange: '#FF8A3D', orangeDk: '#DD6B22',
  yellow: '#FFC845', yellowDk: '#E9A21F', cream: '#FFF4E4', creamDk: '#F1DCBC', creamDeep: '#DCC09A',
  bun: '#F4A23C', bunDk: '#CF7D22', bunLt: '#FFCB72', patty: '#6B2D1B', pattyLt: '#8E4027',
  green: '#5CC77B', greenDk: '#35A058', pink: '#FF8DB3', pinkDk: '#E86A95',
  dough: '#ECA85E', doughDk: '#BE7A37', chicken: '#DC8532', chickenDk: '#A65A1C', chickenLt: '#F2A957',
  skin: '#F2B48A', skinDk: '#DB9468', hair: '#2B1B16', shirt: '#FFF4E4', shirtDk: '#E7D4B8',
  pants: '#3F5F9E', pantsDk: '#304C82', shoe: '#0F1830', ink: '#0A1430',
};

/* ---------- hình phụ trợ ---------- */
function scallopBand(x0, x1, yTop, yBot, n, depth = 10) {
  const w = (x1 - x0) / n;
  let d = `M${x0},${yTop} H${x1} L${x1},${yBot}`;
  for (let i = n; i > 0; i--) {
    const xa = x0 + i * w, xb = xa - w;
    d += ` Q${xa - w / 2},${yBot + depth} ${xb},${yBot}`;
  }
  return d + 'Z';
}
function wobblyCircle(r, amp, k1, k2, steps = 96) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rr = r + amp * Math.sin(a * k1) + amp * 0.6 * Math.sin(a * k2 + 1.3);
    d += (i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(1) + ',' + (rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}
export function spiral(r, turns = 3, steps = 120) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const p = i / steps, a = p * turns * Math.PI * 2, rr = r * p;
    d += (i ? 'L' : 'M') + (rr * Math.cos(a)).toFixed(1) + ',' + (rr * Math.sin(a)).toFixed(1);
  }
  return d;
}

/* ---------- HAMBURGER (rộng ~360, cao ~306) ---------- */
export function burger() {
  const seeds = [[-96, -250, -20], [-40, -272, 10], [24, -276, -8], [86, -258, 18], [-128, -212, 30], [-58, -228, -12], [10, -238, 22], [76, -222, -24], [130, -206, 8]]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5.5" transform="rotate(${r} ${x} ${y})" fill="${C.cream}"/>`).join('');
  return `
  <g data-part="bunBottom">
    <path fill="${C.bunDk}" d="M-165,-62 H165 Q172,-62 169,-48 Q160,0 112,0 H-112 Q-160,0 -169,-48 Q-172,-62 -165,-62Z"/>
    <path fill="${C.bun}" d="M-165,-62 H165 Q172,-62 170,-52 L169,-44 H-169 L-170,-52 Q-172,-62 -165,-62Z"/>
  </g>
  <g data-part="patty">
    <path fill="${C.patty}" d="M-176,-100 Q-180,-116 -162,-116 H162 Q180,-116 176,-100 L172,-76 Q168,-60 150,-60 H-150 Q-168,-60 -172,-76Z"/>
    <path fill="${C.pattyLt}" d="M-172,-106 Q-172,-116 -160,-116 H160 Q172,-116 172,-106 L171,-100 H-171Z"/>
    <path fill="none" stroke="${C.pattyLt}" stroke-width="6" stroke-linecap="round" d="M-120,-80 h34 M40,-84 h52 M-30,-76 h18"/>
  </g>
  <g data-part="cheese"><path fill="${C.yellow}" d="M-184,-124 H184 L177,-110 H104 L82,-82 Q76,-75 70,-82 L48,-110 H-22 L-42,-90 Q-48,-84 -54,-90 L-74,-110 H-177Z"/></g>
  <g data-part="lettuce"><path fill="${C.green}" d="${scallopBand(-188, 188, -140, -124, 9, 12)}"/></g>
  <g data-part="tomato">
    <rect x="-172" y="-158" width="164" height="24" rx="12" fill="${C.coral}"/>
    <rect x="8" y="-158" width="164" height="24" rx="12" fill="${C.coral}"/>
  </g>
  <g data-part="bunTop">
    <path fill="${C.bun}" d="M-178,-162 C-180,-252 -102,-306 0,-306 C102,-306 180,-252 178,-162 Q178,-150 165,-150 H-165 Q-178,-150 -178,-162Z"/>
    <path fill="${C.bunDk}" d="M-179,-182 Q0,-164 179,-182 L178,-162 Q178,-150 165,-150 H-165 Q-178,-150 -178,-162Z"/>
    <path fill="none" stroke="${C.bunLt}" stroke-width="16" stroke-linecap="round" d="M-124,-238 C-98,-274 -48,-288 -6,-288"/>
    ${seeds}
  </g>`;
}

/* ---------- PIZZA nhìn từ trên (tâm 0,0) ---------- */
export const PEPPERONI = [[-92, -118], [84, -150], [158, -24], [-164, 26], [-30, -10], [62, 104], [-94, 152], [170, 118], [16, -186], [-178, -96], [-6, 196], [96, 18]];
export function pizza(R = 260) {
  const pep = PEPPERONI.map(([x, y], i) => `<g data-pep="${i}" transform="translate(${x} ${y})">
      <circle r="31" fill="${C.coral}"/><circle r="31" fill="none" stroke="${C.coralDk}" stroke-width="5"/>
      <circle cx="-9" cy="-7" r="5" fill="${C.coralDk}"/><circle cx="10" cy="4" r="4" fill="${C.coralDk}"/><circle cx="-2" cy="12" r="3.5" fill="${C.coralDk}"/></g>`).join('');
  const greens = [[-130, -40, 20], [40, -90, -40], [120, 60, 70], [-50, 90, 10], [-140, 110, -60], [130, -110, 30], [-60, -170, 80], [190, -70, -20]]
    .map(([x, y, r]) => `<path data-green transform="translate(${x} ${y}) rotate(${r})" d="M-14,0 Q0,-14 14,0" fill="none" stroke="${C.green}" stroke-width="8" stroke-linecap="round"/>`).join('');
  const slices = [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return `<line data-slice x1="0" y1="0" x2="${((R - 30) * Math.cos(a)).toFixed(1)}" y2="${((R - 30) * Math.sin(a)).toFixed(1)}" stroke="${C.bunDk}" stroke-width="7" stroke-linecap="round"/>`;
  }).join('');
  return `
  <circle r="${R}" fill="${C.bunDk}"/>
  <circle r="${R - 9}" fill="${C.bun}"/>
  <path d="${wobblyCircle(R - 22, 3, 9, 14)}" fill="${C.bunLt}" opacity="0.55"/>
  <circle r="${R - 32}" fill="${C.coralDk}"/>
  <path d="${wobblyCircle(R - 46, 7, 7, 13)}" fill="${C.yellow}"/>
  <path d="${wobblyCircle(R - 120, 9, 5, 11)}" fill="${C.bunLt}" opacity="0.35"/>
  <g data-part="slices">${slices}</g>
  <g data-part="toppings">${pep}${greens}</g>`;
}

/* ---------- Hộp pizza mở (đặt trên bàn) ---------- */
export function pizzaBox() {
  return `
  <path fill="${C.creamDeep}" d="M-134,-118 L-150,-300 H150 L134,-118Z"/>
  <path fill="${C.creamDk}" d="M-116,-132 L-128,-280 H128 L116,-132Z"/>
  <path fill="${C.cream}" d="M-160,-36 L-128,-122 H128 L160,-36Z"/>
  <rect x="-160" y="-36" width="320" height="36" rx="4" fill="${C.creamDeep}"/>
  <g transform="translate(0 -80) scale(0.5 0.17)">${pizza(260).replace(/data-part="[^"]*"/g, '')}</g>`;
}

/* ---------- Khoai tây chiên ---------- */
export function fries() {
  const sticks = [-62, -44, -26, -8, 10, 28, 46, 62].map((x, i) => {
    const top = -252 + [14, -6, 20, -14, 4, -10, 16, 2][i];
    const r = (i - 3.5) * 2.6;
    return `<g transform="rotate(${r} ${x} -120)"><rect x="${x - 11}" y="${top}" width="22" height="${-120 - top + 20}" rx="4" fill="${C.yellow}"/><rect x="${x + 4}" y="${top}" width="7" height="${-120 - top + 20}" rx="3" fill="${C.yellowDk}"/></g>`;
  }).join('');
  return `${sticks}
  <path fill="${C.coral}" d="M-80,-166 Q0,-122 80,-166 L63,-6 Q62,0 55,0 H-55 Q-62,0 -63,-6Z"/>
  <path fill="${C.coralDk}" d="M38,-148 Q60,-154 80,-166 L63,-6 Q62,0 55,0 H44Z"/>
  <circle cx="-8" cy="-70" r="24" fill="${C.cream}"/>
  <path d="M-20,-70 l8,8 l16,-18" fill="none" stroke="${C.coral}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* ---------- Ly nước ngọt ---------- */
export function soda() {
  return `
  <path fill="none" stroke="${C.yellow}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" d="M10,-300 L24,-384 H62"/>
  <path fill="${C.coral}" d="M-66,-262 H66 L52,-10 Q51,0 41,0 H-41 Q-51,0 -52,-10Z"/>
  <path fill="${C.cream}" d="M-61,-178 Q-30,-194 0,-178 T61,-178 L58,-116 Q29,-100 0,-116 T-58,-116Z"/>
  <path fill="#000" opacity="0.13" d="M30,-262 H66 L52,-10 Q51,0 41,0 H20Z"/>
  <path fill="${C.creamDk}" d="M-58,-282 Q0,-322 58,-282Z"/>
  <rect x="-76" y="-286" width="152" height="26" rx="11" fill="${C.cream}"/>`;
}

/* ---------- Xô gà rán ---------- */
function drum(x, y, r) {
  return `<g transform="translate(${x} ${y}) rotate(${r})">
    <rect x="-9" y="-112" width="18" height="60" rx="8" fill="${C.cream}"/>
    <circle cx="-11" cy="-114" r="13" fill="${C.cream}"/><circle cx="11" cy="-114" r="13" fill="${C.cream}"/>
    <path fill="${C.chicken}" d="M0,-66 C40,-66 56,-24 52,10 C48,46 22,62 0,62 C-22,62 -48,46 -52,10 C-56,-24 -40,-66 0,-66Z"/>
    <path fill="${C.chickenDk}" d="M52,10 C48,46 22,62 0,62 C-22,62 -48,46 -52,10 C-30,30 30,30 52,10Z"/>
    <circle cx="-18" cy="-24" r="9" fill="${C.chickenLt}"/><circle cx="14" cy="-38" r="6" fill="${C.chickenLt}"/><circle cx="20" cy="-6" r="7" fill="${C.chickenLt}"/>
  </g>`;
}
export function bucket() {
  return `${drum(-52, -196, -24)}${drum(56, -190, 26)}${drum(4, -222, 4)}
  <path fill="${C.cream}" d="M-96,-176 H96 L78,-8 Q77,0 68,0 H-68 Q-77,0 -78,-8Z"/>
  <path fill="${C.coral}" d="M-90,-128 H90 L84,-66 H-84Z"/>
  <path fill="#000" opacity="0.1" d="M50,-176 H96 L78,-8 Q77,0 68,0 H38Z"/>
  <rect x="-106" y="-192" width="212" height="24" rx="10" fill="${C.creamDk}"/>`;
}

/* ---------- Donut (2 chiếc) + kẹo ---------- */
function donut(y, tilt) {
  const sprinkles = [[-50, -8, 20, C.yellow], [-20, -22, -40, C.cream], [18, -24, 60, C.green], [52, -10, -10, C.cream], [40, 6, 40, C.yellow], [-38, 8, -70, C.green], [6, 10, 10, C.coral], [-62, -2, 80, C.coral]]
    .map(([x, yy, r, c]) => `<rect x="${x - 7}" y="${yy - 2.5}" width="14" height="5" rx="2.5" fill="${c}" transform="rotate(${r} ${x} ${yy})"/>`).join('');
  return `<g transform="translate(0 ${y}) rotate(${tilt})">
    <ellipse cy="-30" rx="94" ry="40" fill="${C.doughDk}"/>
    <ellipse cy="-40" rx="94" ry="36" fill="${C.dough}"/>
    <path transform="translate(0 -44) scale(1 0.4)" d="${wobblyCircle(80, 4, 8, 13)}" fill="${C.pink}"/>
    <ellipse cy="-44" rx="26" ry="10" fill="${C.doughDk}"/>
    <g transform="translate(0 -44)">${sprinkles}</g>
  </g>`;
}
export function donuts() {
  return `
  <rect x="96" y="-250" width="12" height="200" rx="6" fill="${C.cream}"/>
  <circle cx="102" cy="-262" r="52" fill="${C.coral}"/>
  <path transform="translate(102 -262)" d="${spiral(46, 2.6)}" fill="none" stroke="${C.cream}" stroke-width="10" stroke-linecap="round"/>
  ${donut(0, 0)}${donut(-44, -4)}`;
}
export function candy(color = C.yellow, stripe = C.coral) {
  return `<g transform="translate(0 -24)">
    <path fill="${color}" d="M-30,0 L-62,-20 Q-68,0 -62,20Z M30,0 L62,-20 Q68,0 62,20Z"/>
    <ellipse rx="34" ry="24" fill="${color}"/>
    <path d="M-14,-22 Q-24,0 -14,22 M4,-24 Q-6,0 4,24 M20,-20 Q12,0 20,20" fill="none" stroke="${stripe}" stroke-width="6"/>
  </g>`;
}

/* ---------- Biểu tượng nhỏ cho dòng chảy (cảnh 02) ---------- */
export function sugarCube() {
  return `<path fill="#FFFFFF" d="M0,-34 L30,-18 L0,-2 L-30,-18Z"/><path fill="${C.creamDk}" d="M-30,-18 L0,-2 V32 L-30,16Z"/><path fill="${C.creamDeep}" d="M30,-18 L0,-2 V32 L30,16Z"/>`;
}
export function saltGrains() {
  return [[-14, -6, 0], [12, -14, 30], [6, 12, 15], [-12, 16, 45]].map(([x, y, r]) =>
    `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="2" transform="rotate(${r} ${x} ${y})" fill="#E9F1FF"/>`).join('');
}
export function fatDrop() {
  return `<path fill="${C.yellow}" d="M0,-36 C14,-14 28,0 28,14 A28,28 0 0 1 -28,14 C-28,0 -14,-14 0,-36Z"/><ellipse cx="-9" cy="10" rx="6" ry="9" fill="#FFE7A3"/>`;
}
