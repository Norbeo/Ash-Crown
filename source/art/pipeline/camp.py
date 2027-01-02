"""Halte par lieu : camp.py <planche> <nom>  →  /tmp/work/ev/bg_camp_<nom>.webp (1920 × 1080) et l'écart du feu avec bg_camp (à garder sous 2 %)"""
import sys, numpy as np
from PIL import Image
P, N = sys.argv[1:3]; im = Image.open(f"/tmp/work/canva/{P}.png").convert("RGB").resize((1920, 1080), Image.LANCZOS)
def feu(i):  # centre, pied et largeur des pixels très clairs et chauds, dans le tiers central
    a = np.asarray(i.convert("RGB").resize((960, 540))).astype(int); m = (a[..., 0] > 225) & (a[..., 1] > 120) & (a[..., 0] - a[..., 2] > 70); m[:, :300] = 0; m[:, 660:] = 0
    y, x = np.nonzero(m); return [round(v, 3) for v in (np.median(x) / 960, np.percentile(y, 2) / 540, np.percentile(y, 98) / 540, (np.percentile(x, 96) - np.percentile(x, 4)) / 960)]
ref = Image.open(__file__.rsplit("/", 3)[0] + "/assets/bg_camp.webp"); print("feu de référence (x, haut, pied, largeur)", feu(ref)); print("feu de", N, "                       ", feu(im))
im.save(f"/tmp/work/ev/bg_camp_{N}.webp", quality=86, method=6); print("écrit")
