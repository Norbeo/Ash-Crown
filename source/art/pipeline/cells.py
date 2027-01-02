"""cells.py planche.png dossier colonnes rangées clé1 clé2 … : planche d'icônes serrées sur fond gris uni.
Chaque morceau est rattaché à la case dont le centre est le plus proche, les voisins sont effacés, puis greycut.py détoure l'objet seul."""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
src, out, C, R, K = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]; os.makedirs(out, exist_ok=True); H0 = os.path.dirname(os.path.abspath(__file__))
im = np.array(Image.open(src).convert("RGB")); H, W = im.shape[:2]; base = np.median(im.reshape(-1, 3), axis=0)
m = np.abs(cv2.GaussianBlur(im, (0, 0), 1.0).astype(np.float32) - base).max(2) > 22; m[:4] = m[-4:] = 0; m[:, :4] = m[:, -4:] = 0
lab, n = nd.label(nd.binary_dilation(m, iterations=2)); idx = range(1, n + 1); area = nd.sum(m, lab, idx); cen = nd.center_of_mass(m, lab, idx)
big = [i for i in range(n) if area[i] > 4000]; cy, cx = [(r + .5) * H / R for r in range(R)], [(c + .5) * W / C for c in range(C)]
own = {i: min(((r, c) for r in range(R) for c in range(C)), key=lambda q: (cy[q[0]] - cen[i][0]) ** 2 + (cx[q[1]] - cen[i][1]) ** 2) for i in range(n) if area[i] > 30}
for t, k in enumerate(K):
    if k == "-": continue
    L = [i + 1 for i in own if own[i] == divmod(t, C)]; mk = nd.binary_dilation(np.isin(lab, L), iterations=5); ys, xs = np.where(mk)
    h, w = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1; P = int(max(w, h) * .4); o = np.empty((h + 2 * P, w + 2 * P, 3), np.uint8); o[:] = base
    s = np.s_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; o[P:P + h, P:P + w] = np.where(mk[s][..., None], im[s], base).astype(np.uint8)
    f = f"{out}/_{k}.png"; Image.fromarray(o).save(f); r = subprocess.run([sys.executable, H0 + "/greycut.py", f, out, k, "--cols", "1", "--rows", "1", "--marge", "14"], capture_output=True, text=True); os.remove(f); print(k, w, h, r.stderr[-200:])
