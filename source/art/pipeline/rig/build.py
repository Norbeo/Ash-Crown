"""build.py : masques d'armes (masks.py) + points (points.py) -> assets/rig_atlas.webp et art/rig.json (lus par src/35_020_pose_ui.js).
Repère du JSON : 1 = hauteur de l'illustration, origine en haut à gauche de l'image affichée (regard à droite)."""
import os, sys, json, re, cv2, numpy as np
from PIL import Image, ImageOps, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from points import expand, arms, CAPE, HIDE, HANDS, SHIELD, FRONT, pick
S = '/home/claude/ash-crown/source/'; M = '/tmp/work/rig/mask/'; HM = 420; AW = 2048
flip = set(l.strip() for l in open(S + 'art/flip.txt') if l.strip() and l[0] != '#')
def tidy(k, ms):  # ce qui n'est plus relié au corps une fois l'arme retirée, ou n'est qu'un filet collé à elle, fait partie de l'arme
    im = Image.open(S + 'assets/hero_' + k + '.webp').convert('RGBA'); im = ImageOps.mirror(im) if 'hero_' + k in flip else im; al = np.array(im)[..., 3]; H, W = al.shape; q = H / 300
    ms = [cv2.resize(m, (W, H)) for m in ms]; al0 = al > 2
    if re.match(r'necromancien_(t|maitre)', k):  # le bas du manche, passé derrière la robe, reste avec la robe
        n, lab, st, _ = cv2.connectedComponentsWithStats((ms[0] > 60).astype(np.uint8), 8); ms[0][(lab > 0) & (lab != 1 + np.argmax(st[1:, 4]))] = 0
    un = np.max(ms, 0) > 110; body = al0 & ~un; near = cv2.dilate(un.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=max(2, int(5 * q))) > 0
    r = max(2, int(1.6 * q)); el = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2); core = cv2.morphologyEx(body.astype(np.uint8), cv2.MORPH_OPEN, el); keep = cv2.dilate(core, el) > 0
    rest = body & ~keep & near; n, lab, st, _ = cv2.connectedComponentsWithStats((body & ~rest).astype(np.uint8), 8)
    if n > 1:
        big = 1 + np.argmax(st[1:, 4])
        for i in range(1, n):
            if i != big and st[i, 4] < .03 * al0.sum() and (near & (lab == i)).any(): rest |= lab == i
    if k.startswith('hallebardier_garde'): rest[int(H * .4):, :int(20 * q)] = False  # la cape qui dépasse derrière la lance reste sur le dos
    if rest.any():
        d = [cv2.distanceTransform((m < 110).astype(np.uint8), cv2.DIST_L2, 3) for m in ms]; own = np.argmin(d, 0)
        for i, m in enumerate(ms): m[rest & (own == i)] = 255
    return ms
R = expand(); B = arms(); HA = 300; al = sorted(f[5:-5] for f in os.listdir(S + 'assets') if f.startswith('hero_')); n3 = lambda p: [round(v / 300, 4) for v in p]
J, items = {}, []
for k in al:
    e = {}
    wl = R.get(k, []); bl = B.get(k, []) if os.path.exists(f'{M}{k}_b0.png') else []; rd = lambda n: np.array(Image.open(f'{M}{k}_{n}.png').convert('L'))
    ms = tidy(k, [rd(i) for i in range(len(wl))] + [rd(f'b{i}') for i in range(len(bl))]) if wl else []
    def part(m, h):
        m = Image.fromarray(m); m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.5)); a = np.array(m); ys, xs = np.where(a > 24)
        if len(ys) < 40: return None
        x0, x1, y0, y1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
        c = m.crop((x0, y0, min(m.width, x1), min(h, y1))); return c, dict(o=[round(x0 / h, 4), round(y0 / h, 4)], s=[round(c.width / h, 4), round(c.height / h, 4)])
    for i, w in enumerate(wl):
        q = part(ms[i], HM)
        if not q: continue
        d = dict(g=n3(w['g']), t=n3(w['t']), **q[1]); e.setdefault('w', []).append(d); items.append((q[0], d))
        if i < len(bl):  # bras articulé : épaule (h), coude (e)
            q = part(ms[len(wl) + i], HA)
            if q: d['b'] = dict(h=n3(bl[i][0]), e=n3(bl[i][1]), **q[1]); items.append((q[0], d['b']))
    for key, tab in (('h', HANDS), ('sh', SHIELD), ('f', FRONT)):
        v = pick(tab, k)
        if v: e[key] = [n3(p) for p in v] if key == 'h' else n3(v)
    if k in CAPE: e['c'] = n3(CAPE[k])
    if k in HIDE: e['x'] = [n3(l) for l in HIDE[k]]
    J[k] = e
items.sort(key=lambda t: -t[0].height); x = y = rh = 0; pos = []
for c, d in items:
    if x + c.width + 2 > AW: x = 0; y += rh + 2; rh = 0
    pos.append((x, y)); d['a'] = [x, y, c.width, c.height]; x += c.width + 2; rh = max(rh, c.height)
A = Image.new('L', (AW, y + rh), 0)
for (c, d), p in zip(items, pos): A.paste(c, p)
o = Image.new('RGBA', A.size, (255, 255, 255, 0)); o.putalpha(A); o.save(S + 'assets/rig_atlas.webp', quality=70, alpha_quality=80, method=6)
json.dump(J, open(S + 'art/rig.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(J), 'images', len(items), 'armes', A.size, os.path.getsize(S + 'assets/rig_atlas.webp') // 1024, 'Ko', os.path.getsize(S + 'art/rig.json') // 1024, 'Ko')
