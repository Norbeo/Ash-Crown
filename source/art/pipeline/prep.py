"""prep.py dossier_découpes dossier_attente préfixe clé… [--drop clé,…] [--ombre clé,…] : découpes de greycut.py -> illustrations prêtes (même hauteur que l'actuelle),
liseré gris retiré, morceaux détachés retirés pour les clés de --drop, reflets gris du fond assombris pour celles de --ombre, plus une planche avant / après (<attente>/apercu_<dossier>.jpg). N'écrit RIEN dans assets/."""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
av = sys.argv[1:]; drop = []; ombre = []
if "--ombre" in av: i = av.index("--ombre"); ombre = av[i + 1].split(","); del av[i:i + 2]
if "--drop" in av: i = av.index("--drop"); drop = av[i + 1].split(","); del av[i:i + 2]
D, O, pre, K = av[0], av[1], av[2], av[3:]; A = "/home/claude/ash-crown/source/assets/"; os.makedirs(O, exist_ok=True)
C = 3; cw, ch = 640, 400; S = Image.new("RGB", (C * cw, -(-len(K) // C) * ch), (44, 30, 26)); dr = ImageDraw.Draw(S); F = next((ImageFont.truetype(p, 16) for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf") if os.path.exists(p)), ImageFont.load_default(size=17))
base = np.median(np.array(Image.open(D.rstrip("/").replace("cut_", "") + ".png").convert("RGB")).reshape(-1, 3), axis=0)  # gris de la planche
for i, k in enumerate(K):
    im = np.array(Image.open(f"{D}/{k}.png").convert("RGBA")); rgb, al = im[..., :3], im[..., 3]
    # poches de fond gris oubliées (entre deux tissus, entre des doigts) : gris uni, de la couleur du fond de la planche
    f = rgb.astype(np.float32); sm = cv2.GaussianBlur(f, (0, 0), 1.2); sd = np.sqrt(np.maximum(cv2.blur(f ** 2, (5, 5)) - cv2.blur(f, (5, 5)) ** 2, 0)).max(2)
    flat = (np.abs(sm - base).max(2) < 13) & (sd < 6) & (al > 0); l, n = nd.label(nd.binary_opening(flat, iterations=1)); sz = nd.sum(flat, l, range(1, n + 1))
    for z in range(n):
        if sz[z] > 140: al = np.where(nd.binary_dilation(l == z + 1, iterations=3) & (np.abs(sm - base).max(2) < 30), 0, al).astype(np.uint8)
    if k in ombre:
        sat = f.max(2) - f.min(2); v = nd.binary_opening((np.abs(sm - base).max(2) < 50) & (sd < 9) & (sat < 14) & (al > 0), iterations=2); l, n = nd.label(v); sz = nd.sum(v, l, range(1, n + 1)); w = np.isin(l, 1 + np.where(sz > 60)[0])
        w = cv2.GaussianBlur(nd.binary_dilation(w, iterations=3).astype(np.float32), (0, 0), 1.6)[..., None]; rgb = (rgb * (1 - .8 * w)).astype(np.uint8)
    if k in drop:
        m = nd.binary_erosion(al > 128, iterations=2); l, n = nd.label(m); s = nd.sum(m, l, range(1, n + 1)); b = 1 + int(np.argmax(s)); keep = nd.binary_dilation(l == b, iterations=7); al = np.where(keep, al, 0).astype(np.uint8)
    solid = al > 200; dist = nd.distance_transform_edt(solid); core = dist > 4
    if core.any():
        idx = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); near = rgb[idx[0], idx[1]]; edge = (dist <= 4) & (al > 0)
        lum = rgb.astype(int).max(2) - rgb.astype(int).min(2)  # seuls les bords GRIS (fond mêlé) sont repris : les liserés colorés restent
        q = edge & (lum < 26) & (rgb.astype(int).sum(2) > near.astype(int).sum(2) + 24); rgb = np.where(q[..., None], (near * .8 + rgb * .2).astype(np.uint8), rgb)
    ys, xs = np.where(al > 8); o = Image.fromarray(np.dstack([rgb, al])).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    old = Image.open(f"{A}{pre}_{k}.webp").convert("RGBA"); h = max(old.height, 800 if pre == "mon" else old.height)
    if o.height < h * .92:  # agrandissement net
        sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "hd")); import sr
        a = np.array(o); m = a[..., 3:] / 255.; g = lambda z: cv2.GaussianBlur(z.astype(np.float32), (0, 0), 4); f = g(a[..., :3] * m) / np.maximum(g(m), 1e-3)[..., None]; fill = (a[..., :3] * m + np.clip(f, 0, 255) * (1 - m)).astype(np.uint8)
        up = Image.fromarray(sr.up4(fill)).resize((round(o.width * h / o.height), h), Image.LANCZOS).convert("RGBA"); up.putalpha(Image.fromarray(a[..., 3]).resize(up.size, Image.BICUBIC)); o = up
    else: o = o.resize((round(o.width * h / o.height), h), Image.LANCZOS)
    o.save(f"{O}/{pre}_{k}.webp", quality=88, method=6); print(k, old.size, "->", o.size)
    x, y = (i % C) * cw, (i // C) * ch
    for j, t in enumerate((old, o)):
        t = t.copy(); t.thumbnail((cw // 2 - 14, ch - 44), Image.LANCZOS); S.paste(t, (x + j * cw // 2 + (cw // 2 - t.width) // 2, y + ch - 8 - t.height), t); dr.text((x + j * cw // 2 + 10, y + 8), ("AVANT  " if j == 0 else "APRÈS  ") + (k.replace("_", " ") if j == 0 else ""), fill=(200, 170, 120) if j == 0 else (150, 230, 140), font=F)
    dr.rectangle((x, y, x + cw - 1, y + ch - 1), outline=(90, 66, 46))
S.save(f"{O}/apercu_{os.path.basename(D.rstrip('/'))}.jpg", quality=88)
