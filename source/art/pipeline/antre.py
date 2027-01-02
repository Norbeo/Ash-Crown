#!/usr/bin/env python3
"""Décor de combat d'un gardien : export Canva 3840 × 2160 → webp 2912 × 1632, même luminosité moyenne que le décor du chapitre (le jeu relève ensuite la lumière).
python3 antre.py export.jpg assets/bg_<région>.webp sortie/bg_<région>_boss.webp"""
import sys, os, numpy as np
from PIL import Image, ImageEnhance
O = dict(x[2:].split("=") for x in sys.argv if x.startswith("--")); src, ref, out = [x for x in sys.argv[1:] if not x.startswith("--")][:3]; L = lambda i: np.asarray(i.convert("L").resize((400, 224))).astype(float)
im = Image.open(src).convert("RGB").resize((2912, 1632), Image.LANCZOS); a, b = L(im), L(Image.open(ref)); m0, m1 = a[40:].mean(), b[40:].mean() * .8; # un peu plus sombre que le chapitre : les combattants ressortent
g = float(np.clip(np.log(max(m1, 6) / 255) / np.log(max(m0, 3) / 255), 1.0, 1.12)) # jamais éclairci : un chapitre clair (sel, jardin) ne doit pas laver la pénombre de l’antre
g *= float(O.get("ombre", 1)) # --ombre=1.2 : plus sombre ; --sat=.6 : couleurs éteintes (gardien de la même couleur que son décor)
x = (np.asarray(im).astype(np.float32) / 255) ** g; h = float(O.get("blancs", 1)) # --blancs=.75 : seuls les blancs sont adoucis (au-dessus de .45, ramenés sous ce plafond)
if h < 1: v = x.max(axis=2, keepdims=True); t = np.clip(v - .45, 0, None) / .55; x = x * np.where(v > .45, (.45 + (h - .45) * (1 - (1 - t) ** 1.3)) / np.maximum(v, .01), 1)
o = Image.fromarray((255 * x).clip(0, 255).astype(np.uint8)); o = ImageEnhance.Color(o).enhance(float(O.get("sat", 1))); o.save(out, quality=80, method=6)
print(out, "clarté %.1f → %.1f (décor du chapitre %.1f)" % (m0, L(o)[40:].mean(), m1), os.path.getsize(out) // 1024, "Ko")
