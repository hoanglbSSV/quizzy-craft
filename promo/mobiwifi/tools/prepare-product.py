"""Cắt packshot thiết bị: source/mobifone/branding/wifi5g.png (nền trong suốt) -> promo/mobiwifi/assets/wifi5g.png (cắt sát vùng alpha).
Chạy: python promo/mobiwifi/tools/prepare-product.py   (in ra kích thước để khớp PW/PH trong app.js, toạ độ LED trong style.css)"""
from PIL import Image
im = Image.open('source/mobifone/branding/wifi5g.png').convert('RGBA')
bb = im.split()[3].point(lambda v: 255 if v > 8 else 0).getbbox()
im = im.crop(bb); im.save('promo/mobiwifi/assets/wifi5g.png', optimize=True)
print('crop bbox', bb, 'size', im.size, '-> LED goc (659,641)(736,641)(812,641) => ', [(x - bb[0], 641 - bb[1]) for x in (659, 736, 812)])
