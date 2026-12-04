/* Isolated, still-frame art-direction overlay. Not a production animation patch. */
window.applyStyleProposal = function (time) {
  const light = time >= 3 && time < 26;
  document.body.dataset.light = String(light);
  // Freeze closes on legible type; the pop / glitch remains an entry effect in the brief.
  if(time>=2.8&&time<3) document.querySelectorAll('.hk').forEach(el=>el.style.textShadow='none');
  const backgrounds = [...document.querySelectorAll('.bgl')];
  backgrounds.forEach((el, i) => {
    el.style.background = i === 0
      ? 'radial-gradient(ellipse at 12% 30%,#202F3A,transparent 65%),linear-gradient(125deg,#101820,#18252F)'
      : i === 8
        ? 'radial-gradient(ellipse at 25% 50%,#087CC1,transparent 65%),linear-gradient(120deg,#0061AF,#004B8D)'
        : 'radial-gradient(ellipse at 50% 40%,#FFFFFF,transparent 70%),linear-gradient(155deg,#FAFCFE,#EAF3FA)';
    // Home and office retain their geometry, using one shared architectural palette.
    el.querySelectorAll('svg [fill],svg [stroke]').forEach(node => {
      for (const attr of ['fill','stroke']) {
        const value = node.getAttribute(attr);
        if (!value || value === 'none') continue;
        const alpha = value.startsWith('rgba') ? Number(value.split(',').at(-1).replace(')','')) : .25;
        node.setAttribute(attr, `rgba(0,97,175,${Math.min(alpha, .17)})`);
      }
    });
  });
  const palettes = {
    gRib:['#0061AF','#27B8EF','#0061AF'],gRibB:['#27B8EF','#0061AF','#27B8EF'],
    lgFront:['#087CC1','#004B8D'],lgScreen:['#27B8EF','#77D9FA'],lgBase:['#0061AF','#004B8D'],
    lgGiftF:['#F23840','#D41624'],lgGiftL:['#F64C50','#ED1C24'],
    rgDot:['#FFFFFF','#27B8EF','#0061AF'],rgDotM:['#FFFFFF','#27B8EF','#0061AF'],
    rgGold:['#FFFFFF','#27B8EF','#27B8EF'],gTable:['#BED8EB','#B1D0E5','#B1D0E5']
  };
  for (const [id, colors] of Object.entries(palettes)) {
    document.querySelectorAll(`#${id} stop`).forEach((node,i)=>node.setAttribute('stop-color',colors[Math.min(i,colors.length-1)]));
  }
  const colorMap = {
    '#1a0b5a':'#004B8D','#9befff':'#78C9EF','#0a0f53':'#003D70',
    '#ff6be6':'#ED1C24','#ffd3f6':'#FFFFFF','#4a0c52':'#A40F19',
    '#7ff3e6':'#0061AF','#34e3d0':'#0061AF',
    '#2a0a3a':'#A40F19','#ffe29a':'#E4F4FF','#7a1f8e':'#B81220',
    '#ffc857':'#FFFFFF','#9a2aa8':'#C31928','#ff9bf4':'#FF676D',
    '#ffd98a':'#E7F3FA','#e8a22b':'#C6DEED','#ffb02e':'#F5FAFD',
    '#ff4fd8':'#27B8EF','#38cfff':'#0082CA',
    '#ff8af0':'#ED1C24','#ff4d6d':'#ED1C24',
    '#b7b3f0':'#C3CCD3','#8582c4':'#8294A1'
  };
  document.querySelectorAll('#front [fill],#front [stroke],#back [fill],#back [stroke],.opt svg [fill],.opt svg [stroke]').forEach(node => {
    for (const attr of ['fill','stroke']) {
      const v=node.getAttribute(attr);
      if (v && colorMap[v.toLowerCase()]) node.setAttribute(attr,colorMap[v.toLowerCase()]);
    }
  });
  document.querySelector('#tableE').setAttribute('stroke','rgba(0,97,175,.28)');
  if (!document.querySelector('.logoBackplate')) {
    const plate=document.createElement('div');plate.className='logoBackplate';
    const corner=[...document.querySelectorAll('.logoImg')].find(el=>el.style.width==='220px');
    corner.before(plate);
  }
  // Purple cable bodies become neutral grey; geometry and timing stay unchanged.
  [...document.querySelectorAll('#cables > g')].forEach((g,i)=>g.firstElementChild?.setAttribute('stroke',['#A5B2BB','#7F919D','#CED7DD','#93A5B1'][i%4]));
  // These two canvases contain hardcoded pink particles / gold stars. Omit in style stills.
  document.querySelectorAll('#fx,#fxTop').forEach(el=>el.style.visibility='hidden');
  // End-frame underline is inline CSS in V2.
  document.querySelectorAll('#ui .abs > div').forEach(el=>{
    if(el.style.height==='4px') el.style.background='#FFFFFF';
    if(el.style.textShadow) el.style.textShadow='none';
  });
};
