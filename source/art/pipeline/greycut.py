"""greycut.py planche.png sortie/ clé1 clé2 … (ordre de lecture, « - » pour ignorer) [--cols 3] [--rows 3]
Découpe une planche de monstres peinte sur fond gris uni : chaque figure est isolée (composantes), le gris est retiré
depuis l'extérieur (les gris INTÉRIEURS au personnage sont gardés), les vides refermés (entre un bras et le corps) sont ouverts
s'ils sont bien de la couleur du fond, et les bords semi-transparents (fumée, flammes) retrouvent leur vraie couleur."""
import sys, os, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
av = sys.argv[1:]; opt = {}
for k in ("--cols", "--rows", "--marge"):   # --marge : dilatation qui relie les morceaux d'une figure (la baisser si deux voisines se touchent)
    if k in av: i = av.index(k); opt[k] = int(av[i + 1]); del av[i:i + 2]
src, out, keys = av[0], av[1], av[2:]; C, R = opt.get("--cols", 3), opt.get("--rows", 3); os.makedirs(out, exist_ok=True)
im = np.array(Image.open(src).convert("RGB")).astype(np.float32); H, W = im.shape[:2]
base = np.median(im.reshape(-1, 3), axis=0)
sm = cv2.GaussianBlur(im, (0, 0), 1.0)
d0 = np.abs(im - base).max(2); d = np.abs(sm - base).max(2)
m = d > 24; big = nd.binary_dilation(m, iterations=opt.get("--marge", 10)); lab, n = nd.label(big)
s = nd.sum(m, lab, range(1, n + 1)); cm = nd.center_of_mass(m, lab, range(1, n + 1)); top = list(np.argsort(-s)[:C * R])
order = sorted(top, key=lambda b: (int(cm[b][0] // (H / R)), cm[b][1]))
own = {b: [b + 1] for b in top}
for i in range(n):
    if i in top or s[i] < 120: continue
    y, x = cm[i]; own[min(top, key=lambda b: (cm[b][0] - y) ** 2 + (cm[b][1] - x) ** 2)].append(i + 1)
for key, b in zip(keys, order):
    if key == "-": continue
    z = np.isin(lab, own[b]); ys, xs = np.where(z); p = 14
    y0, y1, x0, x1 = max(0, ys.min() - p), min(H, ys.max() + p), max(0, xs.min() - p), min(W, xs.max() + p)
    c = im[y0:y1, x0:x1]; dd = d[y0:y1, x0:x1]; zz = z[y0:y1, x0:x1]
    low = (dd < 15) | ~zz                                         # couleur du fond
    l, k = nd.label(low); edge = set(np.unique(np.concatenate([l[0], l[-1], l[:, 0], l[:, -1]]))) - {0}
    bg = np.isin(l, list(edge))
    sz = nd.sum(low, l, range(1, k + 1)); mean = nd.mean(dd, l, range(1, k + 1)) if k else []
    for i in range(k):                                            # vides refermés : grands, et vraiment gris uni
        if (i + 1) in edge or sz[i] < 110: continue
        q = l == i + 1; core = nd.binary_erosion(q, iterations=2)
        if core.sum() > 25 and dd[core].mean() < 8 and dd[core].std() < 4 and np.abs(np.median(c[core], axis=0) - base).max() < 8: bg |= q; print("   vide ouvert", key, int(sz[i]))
    dist = nd.distance_transform_edt(~bg)                         # distance au fond : seule la lisière est semi-transparente
    soft = np.clip((dd - 7) / 34, 0, 1); a = np.where(dist > 5, 1.0, np.where(bg, 0, np.maximum(soft, np.clip((dist - 1) / 4, 0, 1))))
    a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .7); a[~zz & (a < .5)] = 0
    f = np.where(a[..., None] > .04, (c - (1 - a[..., None]) * base) / np.maximum(a[..., None], .04), c); f = np.clip(f, 0, 255)
    o = np.dstack([f, a * 255]).astype(np.uint8)
    l2, k2 = nd.label(o[..., 3] > 30, np.ones((3, 3))); s2 = nd.sum(o[..., 3] > 30, l2, range(1, k2 + 1)); mx = s2.max()
    for i in range(k2):
        if s2[i] < max(60, mx * .0009): o[l2 == i + 1, 3] = 0
    ys, xs = np.where(o[..., 3] > 12); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(o).save(f"{out}/{key}.png"); print(key, o.shape[1], o.shape[0])
