const book = document.querySelector('#book');
const pages = [...book.querySelectorAll('.page')];
const prev = document.querySelector('#prev-page');
const next = document.querySelector('#next-page');
const tabs = [...document.querySelectorAll('[data-page]')];
const smallScreen = matchMedia('(max-width: 700px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
let turning = false;
let startTouch;

pages.forEach((page, index) => {
  const inner = document.createElement('div');
  inner.className = 'page-inner';
  const header = page.querySelector('.hd');
  const footer = page.querySelector('.ft');
  [...page.childNodes].filter(node => node !== header && node !== footer).forEach(node => inner.append(node));
  page.append(inner);
  inner.tabIndex = 0;
  inner.setAttribute('aria-label', `Đọc nội dung trang ${index + 1}`);
  page.setAttribute('aria-label', `Trang ${index + 1} / ${pages.length}`);
  const photo = page.querySelector('.photo');
  if (!photo) return;
  photo.replaceChildren();
  if (page.classList.contains('thu')) {
    const art = document.createElement('div');
    art.className = 'incense-art';
    art.setAttribute('role', 'img');
    art.setAttribute('aria-label', 'Minh họa những bó hương nhiều màu ở Thủy Xuân');
    ['#9b443b','#d0a044','#70435e'].forEach(color => {
      const fan = document.createElement('div');
      fan.className = 'incense-fan';
      fan.style.setProperty('--fan-color', color);
      for (let n = 0; n < 25; n++) {
        const stick = document.createElement('i');
        stick.style.transform = `rotate(${(n - 12) * 4.5}deg)`;
        fan.append(stick);
      }
      art.append(fan);
    });
    const label = document.createElement('span');
    label.className = 'art-label';
    label.textContent = 'THỦY XUÂN · MINH HỌA';
    art.append(label);
    photo.append(art);
  } else {
    const file = index === 2 ? 'citadel' : index === 3 ? 'pagoda' : index === 4 ? 'coast' : 'river';
    const labels = { citadel:'Ngọ Môn · Đại Nội', pagoda:'Chùa Thiên Mụ', coast:'Lăng Cô · Khoảng trời bên biển', river:'Sông Hương · Một khoảng dừng' };
    const img = document.createElement('img');
    img.src = `assets/${file}.jpg`;
    img.alt = labels[file];
    const label = document.createElement('span');
    label.className = 'photo-caption';
    label.textContent = labels[file];
    photo.append(img, label);
  }
});

const step = () => smallScreen.matches ? 1 : 2;
const normalize = n => Math.min(pages.length - step(), Math.max(0, Math.floor(n / step()) * step()));
function render() {
  const visible = pages.slice(current, current + step());
  const moveFocus = pages.some(p => !visible.includes(p) && p.contains(document.activeElement));
  pages.forEach((page, i) => {
    const show = visible.includes(page);
    page.classList.toggle('is-visible', show);
    page.classList.toggle('right-page', show && !smallScreen.matches && i === current + 1);
    page.inert = !show;
    page.setAttribute('aria-hidden', String(!show));
  });
  prev.disabled = current === 0;
  next.disabled = current + step() >= pages.length;
  const padded = n => String(n).padStart(2, '0');
  const status = smallScreen.matches ? padded(current + 1) : `${padded(current + 1)} — ${padded(current + 2)}`;
  const counter = document.querySelector('#page-status');
  counter.replaceChildren(document.createTextNode(status + ' '));
  const total = document.createElement('em');
  total.textContent = '/ ' + pages.length;
  counter.append(total);
  document.querySelector('#progress').style.width = `${(current + step()) / pages.length * 100}%`;
  tabs.forEach(tab => tab.setAttribute('aria-current', String(Math.floor(current / 2) === Math.floor(Number(tab.dataset.page) / 2))));
  if (moveFocus) visible[0].querySelector('.page-inner').focus({ preventScroll:true });
}
function cloneFace(page, className) {
  const face = document.createElement('div');
  face.className = `flip-face ${className}`;
  const clone = page.cloneNode(true);
  clone.inert = true;
  clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
  face.append(clone);
  return face;
}
async function goTo(target) {
  if (turning) return;
  const destination = normalize(target);
  if (destination === current) return;
  const forward = destination > current;
  if (reducedMotion.matches) { current = destination; render(); return; }
  turning = true;
  const sheet = document.createElement('div');
  sheet.className = `flip-sheet ${forward ? 'forward' : 'backward'}`;
  sheet.setAttribute('aria-hidden','true');
  sheet.inert = true;
  sheet.append(cloneFace(pages[current + (forward ? step() - 1 : 0)], 'flip-front'), cloneFace(pages[destination + (forward ? 0 : step() - 1)], 'flip-back'));
  current = destination;
  render();
  book.append(sheet);
  try {
    await sheet.animate([
      { transform:'rotateY(0deg)' },
      { transform:`rotateY(${forward ? -85 : 85}deg)`, offset:.5 },
      { transform:`rotateY(${forward ? -180 : 180}deg)` },
    ], {duration:smallScreen.matches ? 480 : 750, easing:'cubic-bezier(.35,.02,.24,1)', fill:'forwards'}).finished;
  } finally {
    sheet.remove(); turning = false; current = normalize(current); render();
  }
}
prev.addEventListener('click', () => goTo(current - step()));
next.addEventListener('click', () => goTo(current + step()));
tabs.forEach(tab => tab.addEventListener('click', () => goTo(Number(tab.dataset.page))));
document.querySelector('#jump-notes').addEventListener('click', async () => {
  await goTo(pages.length - 1);
  document.querySelector('#journal').focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.target.closest('textarea,input,select,[contenteditable=true]') || document.querySelector('dialog[open]') || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault(); goTo(current + (event.key === 'ArrowRight' ? step() : -step()));
  }
});
book.addEventListener('touchstart', event => {
  if (event.target.closest('textarea,a,button')) return;
  startTouch = {x:event.touches[0].clientX,y:event.touches[0].clientY};
}, {passive:true});
book.addEventListener('touchend', event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.x;
  const dy = event.changedTouches[0].clientY - startTouch.y;
  if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.5) goTo(current + (dx < 0 ? step() : -step()));
  startTouch = undefined;
}, {passive:true});
book.addEventListener('touchcancel', () => { startTouch = undefined; });
smallScreen.addEventListener('change', () => { current = normalize(current); render(); });
document.querySelector('#print-book').addEventListener('click', () => window.print());
const journal = document.querySelector('#journal');
const journalStatus = document.querySelector('#journal-status');
try { journal.value = localStorage.getItem('hue2026-journal') || ''; }
catch { journalStatus.textContent = 'Trình duyệt không cho phép lưu ghi chú. Bạn vẫn có thể viết và in.'; }
journal.addEventListener('input', () => {
  try { localStorage.setItem('hue2026-journal',journal.value); journalStatus.textContent = 'Đã lưu lời hẹn trên trình duyệt này.'; }
  catch { journalStatus.textContent = 'Chưa lưu được. Hãy sao chép ghi chú trước khi đóng trang.'; }
});
const dialog = document.querySelector('#credits-dialog');
document.querySelector('#open-credits').addEventListener('click', () => dialog.showModal());
document.querySelector('#close-credits').addEventListener('click', () => dialog.close());
const attribution = [
  ['Đại Nội · Ngọ Môn','Đại nội.jpg','https://commons.wikimedia.org/wiki/File:%C4%90%E1%BA%A1i_n%E1%BB%99i.jpg','NguyenThanhBac123 · CC0'],
  ['Sông Hương','PERFUME RIVER HUE VIETNAM OCT 2010 (5106817809).jpg','https://commons.wikimedia.org/wiki/File:PERFUME_RIVER_HUE_VIETNAM_OCT_2010_(5106817809).jpg','calflier001 · CC BY-SA 2.0','https://creativecommons.org/licenses/by-sa/2.0/'],
  ['Lăng Cô','Langco in Vietnam.jpg','https://commons.wikimedia.org/wiki/File:Langco_in_Vietnam.jpg','Genghiskhanviet · Public domain'],
  ['Chùa Thiên Mụ','ThienMuPagoda.jpg','https://commons.wikimedia.org/wiki/File:ThienMuPagoda.jpg','Lưu Ly · Public domain'],
];
attribution.forEach(([title,name,url,author,licenseUrl]) => {
  const item = document.createElement('div');
  item.className = 'credit-item';
  const label = document.createElement('b'); label.textContent = title;
  const link = document.createElement('a'); link.href = url;
  link.textContent = name + ' · Tác giả và giấy phép gốc ↗';
  link.target = '_blank'; link.rel = 'noopener noreferrer';
  const description = document.createElement('p');
  description.textContent = author + '. Ảnh được cắt khung; ảnh bìa và lời mở được điều chỉnh màu bằng CSS.';
  item.append(label,link,description);
  if (licenseUrl) {
    const license = document.createElement('a');
    license.href = licenseUrl;
    license.textContent = 'Giấy phép CC BY-SA 2.0 (áp dụng cho ảnh và phần chỉnh sửa ảnh)';
    item.append(license);
  }
  document.querySelector('#photo-credits').append(item);
});
render();
