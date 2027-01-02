# vignettes_lieux.py : bande 720 × 259 de chaque second lieu (assets/bg_<région>_b.webp → assets/th_<région>_b.webp), pour l'Atlas
import os
from PIL import Image, ImageEnhance
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
for f in sorted(os.listdir('assets')):
    if f.startswith('bg_') and f.endswith('_b.webp') and not f.startswith('bg_bastion'):
        im = Image.open('assets/' + f).convert('RGB'); w, h = im.size; H = int(w * 259 / 720); y = int(h * .24); im = im.crop((0, y, w, min(h, y + H))).resize((720, 259), Image.LANCZOS)
        ImageEnhance.Brightness(im).enhance(1.25).save('assets/th_' + f[3:], quality=78, method=6)
