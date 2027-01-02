"""mkmon.py dossier hauteur clé… : découpes de greycut.py -> assets/mon_<clé>.webp à la bonne hauteur (agrandissement Real-ESRGAN, couleurs étalées sous la transparence)."""
import sys, os, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "hd"))
from PIL import Image
from scipy.ndimage import gaussian_filter as g
import sr
D, Hh, keys = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; O = "/home/claude/ash-crown/source/assets/mon_"
for k in keys:
    im = Image.open(f"{D}/{k}.png").convert("RGBA"); a = np.array(im); w, h = im.size
    rgb, al = a[..., :3].astype(float), a[..., 3:] / 255.
    acc = np.stack([g(rgb[..., i] * al[..., 0], 4) for i in range(3)], -1) / np.maximum(g(al[..., 0], 4)[..., None], 1e-3)
    fill = (rgb * al + np.clip(acc, 0, 255) * (1 - al)).astype(np.uint8); W = round(w * Hh / h)
    up = Image.fromarray(sr.up4(fill)).resize((W, Hh), Image.LANCZOS); A = Image.fromarray(a[..., 3]).resize((W, Hh), Image.BICUBIC)
    o = up.convert("RGBA"); o.putalpha(A); o.save(O + k + ".webp", quality=88, method=6); print(k, im.size, "->", o.size, os.path.getsize(O + k + ".webp") // 1024, "Ko")
