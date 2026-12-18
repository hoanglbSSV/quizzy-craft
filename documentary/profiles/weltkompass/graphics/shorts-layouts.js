// Portrait graphics for WeltKompass Shorts.
(() => {
  const gfx = window.DOC_GFX;
  const add = (parent, name, text) => {
    const node = document.createElement('div');
    node.className = 'shorts-' + name;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  const credit = (parent, text) => { if (text) add(parent, 'credit', text); };
  const panel = (root, atlas = false) => {
    if (atlas) root.classList.add('shorts-atlas');
    else add(root, 'scrim');
    return add(root, 'graphic');
  };
  const accent = (parent, kicker) => {
    if (kicker) add(parent, 'kicker', kicker);
    add(parent, 'rule');
  };
  const enter = (node, progress, A, distance = 20) => {
    const q = A.ease('out', progress);
    node.style.opacity = q;
    node.style.transform = `translateY(${(1 - q) * distance}px)`;
  };

  gfx['shorts-opening'] = {
    build(root, p, A, shot) {
      const photo = A.media(shot, 'photo');
      if (shot.media?.photo && !photo) throw new Error(`Thiếu ảnh ${shot.media.photo.file}`);
      add(root, photo ? 'opening-wash shorts-opening-wash-photo' : 'opening-wash');
      const body = add(root, 'opening');
      add(body, 'opening-kicker', p.kicker);
      const title = add(body, 'opening-title');
      for (const line of p.headline) add(title, 'opening-line', line);
      if (photo) {
        const frame = add(body, 'opening-photo');
        if (photo.naturalWidth < photo.naturalHeight) frame.classList.add('shorts-opening-photo-portrait');
        frame.append(photo);
      }
      if (p.label) {
        const credit = shot.media?.photo?.credit;
        add(body, photo ? 'opening-credit' : 'opening-label', credit ? `${p.label} · Foto: ${credit}` : p.label);
      }
      return body;
    },
    update(body, t, A) {
      const q = A.ease('out', t / 0.46);
      body.style.transform = `translateY(${(1 - q) * 18}px)`;
    },
  };

  gfx['shorts-chapter'] = {
    build(root, p) {
      const body = panel(root);
      accent(body, p.place);
      add(body, 'title', p.title);
      if (p.subtitle) add(body, 'description', p.subtitle);
      return body;
    },
    update(body, t, A, shot) {
      enter(body, 0.48 + (t - shot.start) / 0.56, A, 28);
    },
  };

  gfx['shorts-big-stat'] = {
    build(root, p, A, shot) {
      const body = panel(root);
      accent(body, p.kicker);
      const stat = add(body, 'stat');
      const match = String(p.value).match(/^([≈−+<>≤≥]*\s*)(\d[\d.,]*)(?:\s+(.+))?$/);
      const number = document.createTextNode(p.value);
      stat.append(number);
      if (match?.[3]) {
        const unit = document.createElement('span');
        unit.className = 'shorts-unit';
        unit.textContent = ' ' + match[3];
        stat.append(unit);
      }
      const label = add(body, 'description', p.label);
      const fill = p.bar == null ? null : add(add(body, 'bar'), 'bar-fill');
      if (fill) credit(body, p.barLabel);
      const source = p.source ?? shot.source;
      if (source) {
        root.parentElement.querySelector('.src')?.style.setProperty('display', 'none');
        credit(body, `${A.P.look.sourceLabel || 'Quelle'}: ${source}`);
      }
      return { stat, number, match, label, fill };
    },
    update({ stat, number, match, label, fill }, t, A, shot) {
      const p = shot.params;
      const u = t - (p.at ?? shot.start + 0.16);
      enter(stat, u / 0.48, A);
      enter(label, (u - 0.22) / 0.54, A);
      const q = A.ease('out', u / 0.95);
      // Years are labels. The animated counter is reserved for measured quantities.
      if (match) {
        const [, prefix, digits] = match;
        const [integer, fraction = ''] = digits.split(',');
        const value = Number(integer.replaceAll('.', '') + '.' + fraction);
        number.data = !prefix && /^\d{4}$/.test(digits)
          ? digits
          : prefix + A.fmtNum(value * q, fraction.length);
      }
      if (fill) fill.style.transform = `scaleX(${A.clamp(p.bar) * q})`;
    },
  };

  gfx['shorts-photo-card'] = {
    build(root, p, A, shot) {
      const body = panel(root);
      accent(body, p.kicker);
      add(body, 'title shorts-photo-title', p.title);
      const card = add(body, 'photo');
      const image = A.media(shot, 'photo');
      if (!image) throw new Error(`Thiếu ảnh ${shot.media.photo.file}`);
      card.append(image);
      const [x, y] = p.focal || [0.5, 0.5];
      image.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      const author = p.credit ?? shot.media.photo.credit;
      if (author) credit(body, `Foto: ${author}`);
      return { body, image };
    },
    update({ body, image }, t, A, shot) {
      const p = shot.params;
      const progress = A.ease('inOutSine', (t - shot.start) / (shot.end - shot.start));
      image.style.transform = `scale(${1 + 0.04 * progress})`;
      enter(body, (t - (p.at ?? shot.start)) / 0.58, A);
    },
  };

  function buildList(root, kicker, heading, items) {
    const body = panel(root, true);
    accent(body, kicker);
    add(body, 'title', heading);
    const list = add(body, 'list');
    return items.map(({ title, detail, time }) => {
      const row = add(list, 'entry');
      add(row, 'entry-title', title);
      if (detail) add(row, 'entry-detail', detail);
      return { row, time };
    });
  }

  function updateList(rows, t, A) {
    for (const { row, time } of rows) enter(row, (t - time) / 0.52, A, 14);
  }

  gfx['shorts-atlas'] = {
    build(root, p, A, shot) {
      return buildList(root, p.index, p.heading, p.items.map(([title, detail], i) => ({
        title, detail, time: shot.start + 0.25 + 0.58 * i,
      })));
    },
    update: updateList,
  };

  gfx['shorts-timeline'] = {
    build(root, p) {
      return buildList(root, p.kicker, p.heading, p.items.map(({ date, label, text, t }) => ({
        title: date && !p.stacked ? `${date} · ${label}` : date || label,
        detail: date && p.stacked ? [label, text].filter(Boolean).join(' · ') : text,
        time: t,
      })));
    },
    update: updateList,
  };
})();
