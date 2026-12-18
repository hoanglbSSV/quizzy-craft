import { addText, contours, easeOut, revealWords } from './editorial.mjs';

const palette = ['#b4cde0', '#ed7938'];
const durations = [247, 1268];
const fullDay = 1440;
const clockRadius = 194;

window.DOC_GFX['solar-orbits'] = {
  build(root, p, A) {
    root.style.background = 'radial-gradient(ellipse at 62% 74%, #21394d, #0a1828 67%)';
    const draw = contours(root, 3, .72);
    const heading = revealWords(root, 'Zwei Lichter, eine Stadt.', 139, 156,
      'font:660 101px/1 var(--family);letter-spacing:-.06em;color:#f8edde');
    addText(root, 'REYKJAVÍK / SONNENWENDEN', 146, 95, 'font:660 23px var(--family);color:#f1a279;letter-spacing:.22em');
    addText(root, 'Dauer zwischen Sonnenaufgang und Sonnenuntergang', 149, 283, 'font:430 33px var(--family);color:#b9cbd9');
    const svg = A.svgEl('svg', { viewBox:'0 0 1920 1080' }, root);
    const dials = [584, 1343].map((x, i) => {
      const y = 617;
      const rad = clockRadius;
      A.svgEl('circle', { cx:x,cy:y,r:rad,fill:'#0b1827',stroke:'#69889d','stroke-width':2 }, svg);
      A.svgEl('circle', { cx:x,cy:y,r:rad-23,fill:'none',stroke:'#50697c','stroke-width':1,'stroke-dasharray':'2 9' }, svg);
      for (let j = 0; j < 24; j++) {
        const a = (j / 24) * Math.PI * 2;
        const r0 = rad + (j % 6 ? 10 : 7), r1 = rad + (j % 6 ? 19 : 25);
        A.svgEl('line', { x1:x+Math.sin(a)*r0,y1:y-Math.cos(a)*r0,x2:x+Math.sin(a)*r1,y2:y-Math.cos(a)*r1,
          stroke:j%6 ? '#627e90' : '#e4bb9c','stroke-width':j%6 ? 1 : 2 }, svg);
      }
      const arc = A.svgEl('circle', { cx:x,cy:y,r:rad,fill:'none',stroke:palette[i],'stroke-width':10,
        'stroke-linecap':'round',transform:`rotate(-90 ${x} ${y})`,pathLength:1 }, svg);
      const sun = A.svgEl('circle', { cx:x,cy:y-rad,r:11,fill:palette[i],stroke:'#ffebd7','stroke-width':2 }, svg);
      sun.style.filter = `drop-shadow(0 0 10px ${palette[i]})`;
      const minutes = durations[i];
      const text = `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
      const label = addText(root, text, x-178, y-61, 'width:356px;text-align:center;line-height:1;font:670 78px var(--family);letter-spacing:-.055em;color:#fff0df');
      addText(root, i === 0 ? '21. Dezember 2026' : '21. Juni 2026', x-199, 861,
        'width:398px;text-align:center;font:500 31px var(--family);color:#c4d1dc');
      return { x,y,arc,sun,label,delay: i === p.first ? .12 : .87 };
    });
    addText(root,'24-Stunden-Skala · Dämmerung separat',150,978,'font:450 20px var(--family);color:#adc1d4');
    return { draw, heading, dials };
  },
  update(state, time, A, shot) {
    const elapsed = time - shot.start;
    state.draw(elapsed + 8);
    state.heading(elapsed);
    state.dials.forEach((dial, i) => {
      const q = easeOut((elapsed - dial.delay) / 2.1);
      const fraction = q * durations[i] / fullDay;
      dial.arc.setAttribute('stroke-dasharray', `${fraction} ${1-fraction}`);
      dial.sun.setAttribute('cx', dial.x + Math.sin(fraction * Math.PI * 2) * clockRadius);
      dial.sun.setAttribute('cy', dial.y - Math.cos(fraction * Math.PI * 2) * clockRadius);
      dial.label.style.opacity = easeOut((elapsed - dial.delay - .56) / .8);
    });
  },
};
