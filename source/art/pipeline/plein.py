"""plein.py planche.png dossier colonnes rangées clé1 clé2 … [--garde=clé,clé] : objets pleins d'une planche d'icônes sur gris uni (« - » = case ignorée).
Le fond n'est retiré que s'il touche le bord de la case : un masque pâle ou un plastron gris ne sont jamais troués (cells.py, lui, vide aussi les anneaux)."""
import sys, os, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
A = [a for a in sys.argv[1:] if not a.startswith("--")]; src, out, C, R, K = A[0], A[1], int(A[2]), int(A[3]), A[4:]
im = np.array(Image.open(src).convert("RGB")); H, W = im.shape[:2]; base = np.median(im.reshape(-1, 3), axis=0); os.makedirs(out, exist_ok=True)
D = np.abs(cv2.GaussianBlur(im, (0, 0), 1.2).astype(np.float32) - base).max(2); D[:6] = D[-6:] = 0; D[:, :6] = D[:, -6:] = 0
bg = D < 11; lab, n = nd.label(bg); keep = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); sz = np.bincount(lab.ravel()); keep = [k for k in keep if k and sz[k] > 5000]
obj = ~np.isin(lab, keep); obj = nd.binary_opening(obj, iterations=2); L, m = nd.label(nd.binary_dilation(obj, iterations=3)); idx = range(1, m + 1); ar = nd.sum(obj, L, idx); ce = nd.center_of_mass(obj, L, idx)
cy, cx = [(r + .5) * H / R for r in range(R)], [(c + .5) * W / C for c in range(C)]
own = {i + 1: min(((r, c) for r in range(R) for c in range(C)), key=lambda q: (cy[q[0]] - ce[i][0]) ** 2 + (cx[q[1]] - ce[i][1]) ** 2) for i in range(m) if ar[i] > 60}
for t, k in enumerate(K):
    if k == "-": continue
    q = np.isin(L, [i for i in own if own[i] == divmod(t, C)]) & obj; ys, xs = np.where(q); y0, y1, x0, x1 = max(0, ys.min() - 14), ys.max() + 15, max(0, xs.min() - 14), xs.max() + 15
    a = cv2.GaussianBlur(nd.binary_erosion(q[y0:y1, x0:x1], iterations=2).astype(np.float32), (0, 0), 1.3); o = np.dstack([im[y0:y1, x0:x1], (255 * a).clip(0, 255).astype(np.uint8)]); Image.fromarray(o).save(f"{out}/{k}.png"); print(k, o.shape[1], o.shape[0])
