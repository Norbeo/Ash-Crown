# cadres.py : fabrique les plaques et les cadres de l'interface à partir des pièces peintes (uk_btn_red, uk_slot, uk_name)
#   uk_btn_gold  = la plaque rouge passée au bronze (action importante)      uk_tab / uk_tab_on = onglets et filtres (fer / bronze)
#   uk_panel / uk_panel_on = cadre des panneaux et des cartes (filet de bronze à coins creusés / doré quand il est choisi)
# python3 art/pipeline/cadres.py   (depuis source/)
from PIL import Image, ImageFilter, ImageDraw, ImageChops
import numpy as np
A = 'assets/'
def arr(n): return np.asarray(Image.open(A + n + '.webp').convert('RGBA')).astype(float)
def save(a, n): im = Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA') if not isinstance(a, Image.Image) else a; im.save(A + n + '.webp', quality=92, method=6); print(n, im.size)
def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
# 1. plaque de bronze : seul le champ rouge change, le fer reste
r = arr('uk_btn_red'); L = lum(r); red = np.clip((r[..., 0] - np.maximum(r[..., 1], r[..., 2])) / np.maximum(r[..., 0], 1) * 1.7 - .35, 0, 1)[..., None]
v = np.clip(r[..., 0] / 110, 0, 1.5)[..., None]; bronze = v * np.array([150, 98, 34.]) * 1.12 + np.array([14, 8, 2.])
g = r.copy(); g[..., :3] = r[..., :3] * (1 - red) + bronze * red; save(g, 'uk_btn_gold')
# 2. plaques des onglets : coins creusés de uk_name, sans clou
def nine(a, cw, ch, sx, sy, S=(132, 96), fill=None):
    h, w = a.shape[:2]; W, H = S; o = np.zeros((H, W, 4))
    top = a[:ch, sx:sx + 1]; bot = a[h - ch:, sx:sx + 1]; lef = a[sy:sy + 1, :cw]; rig = a[sy:sy + 1, w - cw:]
    o[:ch, :] = top; o[H - ch:, :] = bot; o[ch:H - ch, :cw] = lef; o[ch:H - ch, W - cw:] = rig
    o[:ch, :cw] = a[:ch, :cw]; o[:ch, W - cw:] = a[:ch, w - cw:]; o[H - ch:, :cw] = a[h - ch:, :cw]; o[H - ch:, W - cw:] = a[h - ch:, w - cw:]
    if fill is not None: o[ch:H - ch, cw:W - cw] = fill
    return o
n = arr('uk_name'); base = nine(n, 30, 26, 120, 26)
LB = lum(base); line = np.clip((base[..., 0] - base[..., 2]) / 60, 0, 1)[..., None]   # le filet (doré) contre le champ (gris)
def plate(field, tint, k, a=1.):
    o = base.copy(); yy = np.linspace(1.12, .82, o.shape[0])[:, None, None]
    o[..., :3] = (np.array(field) * yy) * (1 - line) + (LB[..., None] * k * np.array(tint)) * line; o[..., 3] = base[..., 3] * (line[..., 0] + (1 - line[..., 0]) * a); 
    c = np.zeros_like(LB); c[26:-26, 30:-30] = 1; o[..., :3] = np.where(c[..., None] > 0, np.array(field) * yy, o[..., :3]); o[..., 3] = np.where(c > 0, 255 * a, o[..., 3]); return o
save(plate([17, 13, 11.], [.80, .76, .72], .78, .86), 'uk_tab'); save(plate([74, 47, 19.], [1.32, 1.0, .55], 1.15, .97), 'uk_tab_on')
# 3. cadre des panneaux et des cartes : le même filet à coins creusés, sans fond (le fond vient du CSS, arrondi de 14 px : il ne dépasse jamais du coin)
def rim(tint, k, name):
    o = base.copy(); o[..., :3] = LB[..., None] * k * np.array(tint); dark = np.clip((60 - LB) / 60, 0, 1) * (1 - line[..., 0]); near = np.asarray(Image.fromarray((line[..., 0] * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))).astype(float) / 255
    o[..., 3] = base[..., 3] * np.clip(line[..., 0] * 1.25 + near * .55 * dark, 0, 1); c = np.zeros_like(LB); c[26:-26, 30:-30] = 1; o[..., 3] = np.where(c > 0, 0, o[..., 3]); save(o, name)
rim([1.2, .92, .6], .92, 'uk_panel'); rim([1.75, 1.3, .68], 1.5, 'uk_panel_on')
