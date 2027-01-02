#!/usr/bin/env python3
"""Planche d'effets sur fond noir → assets/fx_atlas.webp (transparente). python3 fxcut.py planche.png sortie.webp [F1|F2] [cellule=384]
Le noir devient transparent : alpha = composante la plus claire, couleur ramenée à sa pleine intensité. Chaque effet est recentré et agrandi pour remplir sa case ; ce qui touche le bord de case s'éteint en douceur."""
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1:3]; SET = sys.argv[3] if len(sys.argv) > 3 else 'F1'; C = int(sys.argv[4]) if len(sys.argv) > 4 else 384; N = 4
im = Image.open(src).convert("RGB"); W, H = im.size
if W != H: d = min(W, H); im = im.crop(((W - d) // 2, (H - d) // 2, (W + d) // 2, (H + d) // 2)); W = H = d
# réglages de la planche F1, par case : c = centre voulu (le point d'impact), h = demi-côté (en parts de case), r = fondu rond (les effets carrés ne montrent pas leurs coins), l = fondu à gauche
SAT = [.8, .86, .8, .8, .84, .8, .8, .62, .8, .82, .84, .74, .66, .8, .82, .78]  # la planche est plus vive que le jeu : couleurs ramenées à la palette sourde
OPT = {1: dict(r=1), 2: dict(c=(.714, .516), h=.44, l=.22), 3: dict(r=1), 4: dict(r=1, c=(.51, .5), h=.46), 6: dict(r=1), 7: dict(r=1), 15: dict(r=1), 10: dict(rune=1)}
if SET == 'F2':
    SAT = [.8, .74, .9, .8, .82, .86, .74, .85, .95, .8, .8, .95, .78, .76, .84, .82]
    OPT = {k: dict(r=1) for k in (0, 2, 4, 5, 6, 8, 11, 12, 14)}; OPT[0]['t'] = (.62, .86, .7)  # ronces : du jaune vers le vert mousse
def rune(a):  # l'étoile du cercle runique est remplacée par un octogramme, dans le même trait de lumière
    from PIL import ImageDraw, ImageFilter; import math
    n = a.shape[0]; m = a.max(2); ys, xs = np.where(m > .3); cx, cy, R = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, (xs.max() - xs.min()) / 2
    k = 4; L = Image.new("L", (n * k, n * k)); d = ImageDraw.Draw(L); r = R * .545
    P = lambda q, t: ((cx + q * math.cos(t)) * k, (cy + q * math.sin(t)) * k)
    for o in (0, math.pi / 4): d.line([P(r, o + i * math.pi / 2 + math.pi / 8) for i in range(5)], fill=255, width=int(2.2 * k), joint="curve")
    for i in range(8): d.line([P(r * .34, i * math.pi / 4 + math.pi / 8), P(r * .62, i * math.pi / 4 + math.pi / 8)], fill=170, width=int(1.4 * k)); x, y = P(r, i * math.pi / 4 + math.pi / 8); d.ellipse((x - 4 * k, y - 4 * k, x + 4 * k, y + 4 * k), outline=255, width=int(1.6 * k))
    for q, w in ((.34, 1.6), (.62, 1.2)): d.ellipse((*[v - r * q * k for v in (cx * k, cy * k)], *[v + r * q * k for v in (cx * k, cy * k)]), outline=210, width=int(w * k))
    L = L.resize((n, n), Image.LANCZOS); g = np.asarray(L.filter(ImageFilter.GaussianBlur(4))).astype(np.float32) / 255 * 1.1; l = np.asarray(L).astype(np.float32) / 255
    yy, xx = np.mgrid[0:n, 0:n]; q = np.hypot(xx - cx, yy - cy); hole = np.clip((q - R * .565) / (R * .02), 0, 1)[..., None]
    return np.clip(a * hole + l[..., None] * np.array([.8, .93, 1.]) + g[..., None] * np.array([.12, .42, 1.]), 0, 1)
A = np.asarray(im).astype(np.float32) / 255; atlas = np.zeros((C * N, C * N, 4), np.uint8); q = W / N
for r in range(N):
    for c in range(N):
        a = A[int(r * q):int((r + 1) * q), int(c * q):int((c + 1) * q)]; m = a.max(2); black = float(np.percentile(m, 12)); a = np.clip((a - black) / (1 - black), 0, 1); o_ = OPT.get(r * N + c, {}) if N == 4 else {}; g_ = (a @ np.array([.3, .59, .11], np.float32))[..., None]; a = np.clip(g_ + (a - g_) * (SAT[r * N + c] if N == 4 else 1), 0, 1); a = rune(a).astype(np.float32) if o_.get('rune') else a; a = a * np.array(o_.get('t', (1, 1, 1)), np.float32); m = a.max(2)
        n = m.shape[0]; ys, xs = np.where(m[2:-2, 2:-2] > .16); x0, x1, y0, y1 = [float(v) for v in (np.percentile(xs, .3), np.percentile(xs, 99.7), np.percentile(ys, .3), np.percentile(ys, 99.7))]
        cx, cy, half = (x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0) / 2 * 1.1; half = min(half, n * .56)
        if 'c' in o_: cx, cy, half = o_['c'][0] * n, o_['c'][1] * n, o_['h'] * n
        box = (cx - half, cy - half, cx + half, cy + half)
        yy, xx = np.mgrid[0:n, 0:n]; e = np.minimum.reduce([xx, yy, n - 1 - xx, n - 1 - yy]) / (n * .045); m2 = m * np.clip(e, 0, 1)  # le bord de la case s'éteint
        al = np.clip(m2 * 1.12, 0, 1) ** .92; col = a / np.maximum(m[..., None], .02)
        rgba = Image.fromarray((np.dstack([np.clip(col, 0, 1), al]) * 255).astype(np.uint8), "RGBA")
        # réduction en couleurs prémultipliées : pas de liseré
        p = np.asarray(rgba).astype(np.float32); p[..., :3] *= p[..., 3:] / 255; L = [Image.fromarray(p[..., i]).transform((C, C), Image.EXTENT, box, Image.BICUBIC) if half * 2 <= C else Image.fromarray(p[..., i]).crop([int(round(v)) for v in box]).resize((C, C), Image.LANCZOS) for i in range(4)]
        o = np.dstack([np.asarray(z) for z in L]); al = np.clip(o[..., 3:], 0, 255); rgb = np.where(al > 1, o[..., :3] * 255 / np.maximum(al, 1), 0)
        yy, xx = np.mgrid[0:C, 0:C]; e = np.clip(np.minimum.reduce([xx, yy, C - 1 - xx, C - 1 - yy]) / 10, 0, 1)
        if o_.get('r'): d_ = np.hypot(xx - C / 2, yy - C / 2) / (C / 2); t = np.clip((1.06 - d_) / .3, 0, 1); e = e * t * t * (3 - 2 * t)
        if o_.get('l'): e = e * np.clip(xx / (C * o_['l']), 0, 1)
        atlas[r * C:(r + 1) * C, c * C:(c + 1) * C] = np.clip(np.dstack([rgb, al[..., 0] * e]), 0, 255).astype(np.uint8)
        print(r * N + c, "noir %.3f" % black, "taille %.2f" % (half * 2 / n), "centre %.2f %.2f" % (cx / n, cy / n))
# encodage léger : couleur diffusée là où l'on ne voit rien (le bruit invisible coûtait 900 Ko), fond sous le seuil mis à zéro
from PIL import ImageFilter; import os
a = atlas.astype(np.float32); al = a[..., 3:] / 255; blur = lambda z: np.asarray(Image.fromarray(z.astype(np.uint8)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)
soft = np.clip(blur(a[..., :3] * al) / np.maximum(blur(a[..., 3])[..., None] / 255, .02), 0, 255); t = np.clip(al * 3.2, 0, 1)
o = np.dstack([a[..., :3] * t + soft * (1 - t), np.clip((a[..., 3] - 10) * 255 / 245, 0, 255)]).astype(np.uint8)
Image.fromarray(o, "RGBA").save(out, quality=78, method=6, alpha_quality=70); print(out, os.path.getsize(out) // 1024, "Ko")
