# headtop.py : mesure le haut de la tête de chaque héros (assets/hero_*.webp) → art/meta.json
# Utilisé par heroImgSprite (17_000_art_images.js) pour mettre toutes les têtes à la même hauteur en combat.
# Deux mesures (centre du corps art/cx.json et centre du visage art/hface.json), on garde la plus haute.
# Une tête = au moins 18 lignes pleines à 60 % dans une fenêtre de ±3 % de la hauteur (les hampes, lames de faux, etc. sont ignorées).
# Lancer depuis source/ :  python3 art/pipeline/headtop.py   puis  sh build.sh
import json, glob, numpy as np
from PIL import Image
CX = json.load(open('art/cx.json')); F = json.load(open('art/hface.json')); M = json.load(open('art/meta.json'))
def headtop(a, cx, need=18):
    al = a[..., 3] > 80; H, W = al.shape; c = int(cx * W); w = int(H * .03)
    win = al[:, max(0, c - w):c + w]; run = 0
    for y in range(H):
        if win[y].mean() > .6:
            run += 1
            if run >= need: return (y - need + 1) / H
        else: run = 0
    return 0
for f in sorted(glob.glob('assets/hero_*.webp')):
    n = f[7:-5]; a = np.asarray(Image.open(f).convert('RGBA'))
    t1 = headtop(a, CX.get(n, .5)); t2 = headtop(a, F[n][0] if n in F else CX.get(n, .5))
    M[n] = round(min(t1, t2), 3)
json.dump(M, open('art/meta.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('meta.json mis à jour')
