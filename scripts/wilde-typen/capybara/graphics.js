(() => {
  const style = document.createElement('style');
  style.textContent = `
    .capy-wash {
      position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(180deg, #08100ce0, #08100c45 25%, transparent 43%),
                  linear-gradient(0deg, #08100cb8, transparent 28%);
    }
    .capy-title {
      position: absolute; top: 224px; left: 70px; right: 125px; margin: 0;
      color: #fff9ed; font: 400 103px/.99 Anton, Impact, sans-serif;
      letter-spacing: .015em; text-shadow: 0 5px 0 #101710, 0 12px 35px #000b;
    }
    .capy-title.is-hook { font-size: 151px; }
    .capy-title small {
      display: block; margin-top: 15px; color: #ffd600;
      font: 400 72px/1.04 Anton, Impact, sans-serif;
    }
    .capy-ranks {
      position: absolute; top: 570px; left: 58px; display: grid; gap: 12px;
      padding: 0; margin: 0; list-style: none;
    }
    .capy-rank {
      display: grid; place-items: center; width: 78px; height: 74px; box-sizing: border-box;
      border-radius: 16px; border: 2px solid #fff8e56b; background: #101712d9; color: #fff8ed;
      font: 400 41px/1 Anton, Impact, sans-serif; transform-origin: left center;
    }
    .capy-rank.is-current {
      background: #ffd600; color: #151b12; border-color: #ffd600;
      box-shadow: 0 4px 17px #070d09a8;
    }
    .capy-rank.is-past { background: #101712d9; color: #dedbcf; border-color: #fff8e538; }
    .capy-note {
      position: absolute; left: 72px; bottom: 300px;
      font: 700 22px/1.2 'Plus Jakarta Sans', sans-serif;
      text-shadow: 0 1px 6px #000; color: #fff8ed;
    }
    .portrait #caps { left: 90px; right: 142px; bottom: 340px; }
    .portrait #caps > span { font-size: 58px; }
    .portrait #caps .active-word { color: #ffd600; }
    .portrait .src { right: 145px; z-index: 2; }
  `;
  document.head.append(style);

  window.DOC_GFX['wt-capybara'] = {
    build(root, { number, title, heading, changedAt, note }, api) {
      api.el('capy-wash', root);
      const titleEl = api.el(heading ? 'capy-title is-hook' : 'capy-title', root, title);
      if (heading) {
        const line = document.createElement('small');
        line.textContent = heading;
        titleEl.append(line);
      }
      if (note) api.el('capy-note', root, note);
      const ranks = document.createElement('ol');
      ranks.className = 'capy-ranks';
      ranks.reversed = true;
      root.append(ranks);
      const rows = [5, 4, 3, 2, 1].map((value) => {
        const row = document.createElement('li');
        row.className = 'capy-rank';
        row.textContent = value + '.';
        ranks.append(row);
        return { row, value };
      });
      return { rows, number, changedAt };
    },
    update({ rows, number, changedAt }, t, api) {
      const active = number && t >= changedAt;
      for (const { row, value } of rows) {
        const current = active && value === number;
        row.classList.toggle('is-current', Boolean(current));
        row.classList.toggle('is-past', Boolean(number && value > number));
        const bump = current ? 0.14 * Math.sin(Math.PI * api.clamp((t - changedAt) / 0.28)) : 0;
        row.style.transform = `scale(${1 + bump})`;
        row.style.opacity = number ? 1 : api.clamp((t - 0.15 - (5 - value) * 0.065) / 0.15);
      }
    },
  };
})();
