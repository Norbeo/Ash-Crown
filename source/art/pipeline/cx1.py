"""cx1.py mon_x mon_y … : centre du corps (cx.json) recalculé pour ces seules images (cx.py refait tout et déplace un peu les autres)."""
import sys, json, numpy as np
from PIL import Image
R = '/home/claude/ash-crown/source/'; d = json.load(open(R + 'art/cx.json'))
for n in sys.argv[1:]:
    im = Image.open(R + 'assets/' + n + '.webp').convert('RGBA'); k = 300 / max(im.size); im = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))))
    a = np.asarray(im)[:, :, 3] > 80; H, W = a.shape; ys, xs = np.nonzero(a); top, bot = ys.min(), ys.max(); h = bot - top
    sel = (ys > top + h * .45) & (ys < top + h * .97); v = round((float(np.median(xs[sel])) if sel.sum() > 20 else float(np.median(xs))) / W, 3)
    if abs(v - .5) > .03: d[n] = v
    else: d.pop(n, None)
    print(n, v)
json.dump(d, open(R + 'art/cx.json', 'w'), separators=(',', ':'))
