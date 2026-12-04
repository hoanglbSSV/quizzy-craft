/* unit-grid – lưới 10×10 (mỗi ô = 1%), các ô sáng lần lượt tới giá trị, số % đếm lên bên cạnh.
   Hợp cho "chỉ X% … được biết / được bản đồ hoá / còn sống sót…".
   params:
     value       phần trăm (vd 27)
     at          mốc bắt đầu tô (vd "@veintisiete")      dur  thời gian tô (mặc định 1.6s)
     title       dòng tiêu đề lớn trên lưới (tuỳ chọn)  legend  chú thích nhỏ dưới tiêu đề (vd "Cada cuadro = 1 %")
     label       dòng dưới số lớn (vd "del fondo marino está cartografiado")
     rest        dòng nhỏ hiện sau (vd "El resto sigue sin mapa."), restAt
     color       "accent" | "warn" | "ink" (màu số lớn) */
(function () {
  DOC_GFX['unit-grid'] = {
    build(root, p, A) {
      const S = { p };
      A.grid(root, { step: 96, op: 0.05 });
      const X0 = 150, Y0 = p.title ? 290 : 200, C = 58, G = 9;
      S.cells = [];
      for (let i = 0; i < 100; i++) {
        const r = Math.floor(i / 10), c = i % 10, e = A.el('', root);
        e.style.cssText = `position:absolute;left:${X0 + c * (C + G)}px;top:${Y0 + r * (C + G)}px;width:${C}px;height:${C}px;border-radius:4px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)`;
        S.cells.push(e);
      }
      if (p.title) { const t = A.el('', root, p.title); t.style.cssText = `position:absolute;left:${X0}px;top:110px;font:700 104px/1 ${A.titleFont};color:${A.pal.ink}`; S.title = t; }
      if (p.legend) { const t = A.el('', root, p.legend); t.style.cssText = `position:absolute;left:${X0}px;top:${Y0 - 58}px;font:400 30px/1 ${A.bodyFont};color:${A.pal.muted}`; }
      const col = A.pal[p.color || 'accent'] || A.pal.accent;
      S.box = A.el('', root); S.box.style.cssText = 'position:absolute;left:1040px;top:50%;transform:translateY(-50%);width:780px';
      S.num = A.el('', S.box); S.num.style.cssText = `font:700 250px/0.9 ${A.titleFont};color:${col};white-space:nowrap;font-variant-numeric:tabular-nums`;
      S.lab = A.el('', S.box, p.label || ''); S.lab.style.cssText = `margin-top:20px;font:700 46px/1.2 ${A.bodyFont};color:${A.pal.ink}`;
      S.rest = A.el('', S.box, p.rest || ''); S.rest.style.cssText = `margin-top:36px;font:400 40px/1.25 ${A.bodyFont};color:${A.pal.muted}`;
      return S;
    },
    update(S, t, A, shot) {
      const p = S.p, at = p.at ?? shot.start + 0.4, dur = p.dur || 1.6, v = p.value || 0;
      const q = A.ease('out', (t - at) / dur), lit = v * q;
      S.cells.forEach((e, i) => {
        const on = A.clamp(lit - i);
        e.style.background = on > 0 ? `rgba(242,245,247,${0.06 + 0.86 * on})` : 'rgba(255,255,255,.06)';
        e.style.transform = `scale(${on > 0 && on < 1 ? 1 + 0.12 * (1 - on) : 1})`;
      });
      S.num.textContent = `≈ ${Math.round(lit)} %`;
      S.num.style.opacity = A.clamp((t - at) / 0.3);
      S.lab.style.opacity = A.clamp((t - at - dur * 0.6) / 0.4);
      S.rest.style.opacity = A.clamp((t - (p.restAt ?? at + dur + 0.8)) / 0.5);
    },
  };
})();
