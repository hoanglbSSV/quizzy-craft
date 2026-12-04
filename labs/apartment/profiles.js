/* Profile nhận diện cho video căn hộ. Engine không biết thương hiệu nào; mọi màu/font/brand nằm ở đây hoặc trong manifest (manifest.brand ghi đè).
   - klk-modern-luxury-v1: token làm việc rút từ ảnh nhận diện KLK Develop (raster) — CHƯA phải mã màu brand guideline chính thức.
   - neutral-modern-v1: dùng khi chưa có nhận diện; không logo, không tên thương hiệu. */
window.APT_PROFILES = {
  'klk-modern-luxury-v1': {
    id: 'klk-modern-luxury-v1',
    fonts: { sans: "'Inter','Segoe UI',Arial,sans-serif", brand: "Georgia,'Times New Roman',serif" },
    brand: { name: 'KLK Develop', sub: 'REAL ESTATE', emblem: 'images/brand/klk-develop/emblem-crop.png' },
    themes: {
      dark:  { bg: '#112339', text: '#FAF9F5', sub: '#BDC7D2', kicker: '#E3C889', em: '#E3C889', num: '#E3C889', brandSub: '#E3C889', rail: ['#E3C889', '#C8A45C'], veil: '17,35,57' },
      light: { bg: '#F5F4F0', text: '#112339', sub: '#52606D', kicker: '#715828', em: '#8E703B', num: '#80652F', brandSub: '#715828', rail: ['#E3C889', '#C8A45C'], veil: '245,244,240' },
    },
    marker: { bg: 'rgba(17,35,57,.92)', border: '#E3C889', text: '#FAF9F5' },
    cta: { bg: ['#E3C889', '#C8A45C'], text: '#112339' },
    line: '#C8A45C',
  },
  'neutral-modern-v1': {
    id: 'neutral-modern-v1',
    fonts: { sans: "'Inter','Segoe UI',Arial,sans-serif", brand: "'Inter','Segoe UI',Arial,sans-serif" },
    brand: null,
    themes: {
      dark:  { bg: '#1B2026', text: '#F6F6F4', sub: '#B9C0C7', kicker: '#C9D1D8', em: '#C9D1D8', num: '#C9D1D8', brandSub: '#C9D1D8', rail: ['#D5DBE0', '#9AA7B2'], veil: '27,32,38' },
      light: { bg: '#F4F4F2', text: '#1B2026', sub: '#555E66', kicker: '#4A5560', em: '#4A5560', num: '#4A5560', brandSub: '#4A5560', rail: ['#B9C0C7', '#7A8691'], veil: '244,244,242' },
    },
    marker: { bg: 'rgba(27,32,38,.92)', border: '#D5DBE0', text: '#F6F6F4' },
    cta: { bg: ['#D5DBE0', '#9AA7B2'], text: '#1B2026' },
    line: '#9AA7B2',
  },
};
