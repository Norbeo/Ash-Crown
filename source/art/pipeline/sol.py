# sol.py <brut.jpg> <ligne du sol, 0-1> <ligne voulue, 0-1> [bas gardé, 0-1] : rogne les bords (2,2 %) et donne plus de place au sol d'un décor de combat (le haut se tasse, le sol s'étire)
import sys
from PIL import Image
p, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]); c = float(sys.argv[4]) if len(sys.argv) > 4 else .978; im = Image.open(p).convert('RGB'); w, h = im.size; m = .022
im = im.crop((int(w*m), 0, int(w*(1-m)), h)); W, H = 3840, 2160; out = Image.new('RGB', (W, H)); y = round(H*b)
out.paste(im.crop((0, int(h*m), im.size[0], round(h*a))).resize((W, y), Image.LANCZOS), (0, 0)); out.paste(im.crop((0, round(h*a), im.size[0], int(h*c))).resize((W, H-y), Image.LANCZOS), (0, y)); out.save(p, quality=95)
