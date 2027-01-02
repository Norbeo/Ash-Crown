"""arms.py [motif] : détoure les bras (épaule → main) avec MobileSAM -> /tmp/work/rig/mask/<image>_b<n>.png ; à lancer après masks.py."""
import sys, os, re, warnings, numpy as np, cv2; warnings.filterwarnings('ignore')
sys.path.insert(0, '/tmp/sam/repo'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import torch; torch.set_num_threads(2)
from PIL import Image, ImageOps
from mobile_sam import sam_model_registry, SamPredictor
from points import expand, arms, ARMW
A = '/home/claude/ash-crown/source/assets/hero_'; O = '/tmp/work/rig/mask/'; pat = sys.argv[1] if len(sys.argv) > 1 else '.'
flip = set(l.strip() for l in open('/home/claude/ash-crown/source/art/flip.txt') if l.strip() and l[0] != '#')
P = SamPredictor(sam_model_registry['vit_t'](checkpoint='/tmp/sam/mobile_sam.pt').eval()); R = expand(); B = arms()
def seg(H, W, a, b):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); d = b-a; L = d@d+1e-6; t = ((xx-a[0])*d[0]+(yy-a[1])*d[1])/L; c = np.clip(t, 0, 1); return np.hypot(xx-a[0]-c*d[0], yy-a[1]-c*d[1]), t
for k in sorted(B):
    if not re.search(pat, k): continue
    im = Image.open(A+k+'.webp').convert('RGBA'); im = ImageOps.mirror(im) if 'hero_'+k in flip else im
    W, H = im.size; s = H/300; al = np.array(im)[..., 3]; bg = Image.new('RGB', im.size, (118, 118, 124)); bg.paste(im, (0, 0), im); P.set_image(np.array(bg)); wu, wf = next((u, f) for p, u, f in ARMW if k.startswith(p))
    feet = np.median(np.where(al[int(H*.5):int(H*.97)] > 80)[1])
    for i, (S, E) in enumerate(B[k]):
        S, E, G = [np.array(p, np.float32)*s for p in (S, E, R[k][i]['g'])]; M = G+(E-G)/max(1, np.linalg.norm(E-G))*9*s  # M : poignet
        pos = np.array([S*.35+E*.65, E, E*.5+M*.5, M], np.float32); pos[:, 0] = np.clip(pos[:, 0], 2, W-3)
        ys, xs = np.where(al > 120)
        for j, (x, y) in enumerate(pos):
            if al[int(y), int(x)] < 120: q = np.argmin((xs-x)**2+(ys-y)**2); pos[j] = (xs[q], ys[q])
        neg = np.array([(feet, H*f) for f in (.2, .3, .4, .5)]+[(feet, H*.7)], np.float32)
        m, sc, lo = P.predict(point_coords=np.concatenate([pos, neg]), point_labels=np.array([1]*4+[0]*len(neg)), multimask_output=True); best, bs = None, -9
        for q in range(3):
            mm = m[q] & (al > 40); area = mm.sum()/max(1, (al > 40).sum()); hit = np.mean([mm[int(y), int(x)] for x, y in pos]); v = sc[q]*.5+hit*1.2-max(0, area-.16)*6
            if v > bs: bs, best, inf = v, mm, (area, hit)
        du, tu = seg(H, W, S, E); df, tf = seg(H, W, E, G); caps = (du < wu*s) | (df < wf*s); core = (du < wu*.55*s) | (df < wf*.55*s)
        hr = 8 if k[:5] in ('ombre', 'sorci') else 12 if k.startswith('berserker') else 0; core |= (du*0+np.hypot(*(np.mgrid[0:H, 0:W][::-1].astype(np.float32)-G[:, None, None])) < hr*s) if hr else False  # poing et garde
        mm = ((best & caps) | core) & (al > 20)
        d = (E-S)/np.linalg.norm(E-S); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); u = ((xx-S[0])*d[0]+(yy-S[1])*d[1])/np.linalg.norm(E-S); mm &= ~((u < .1) & (df > wf*.9*s))
        mm = cv2.morphologyEx(mm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); mm = cv2.morphologyEx(mm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(mm, 8); 
        if n > 1: mm = lab == 1+np.argmax(st[1:, 4])
        f = cv2.GaussianBlur((mm*255).astype(np.uint8), (0, 0), .6*s).astype(np.float32); f *= np.where(df < wf*.9*s, 1, np.clip((u-.12)/.22, 0, 1)); f = np.minimum(f, np.where(al > 0, 255, 0))  # fondu sous l'épaulière
        cv2.imwrite(f'{O}{k}_b{i}.png', f.astype(np.uint8)); print(k, i, 'aire %.3f' % (mm.sum()/(al > 40).sum()), 'touche %.2f' % inf[1], flush=True)
    # épines, chaînes et bouts de garde restés seuls à l'extérieur du bras : ils partent avec la pièce qu'ils touchent
    fs = [f for f in [f'{O}{k}_{c}{i}.png' for i in range(len(B[k])) for c in ('b', '')] if os.path.exists(f)]; ms = [cv2.imread(f, 0) for f in fs]
    n, lab, st, ce = cv2.connectedComponentsWithStats(cv2.erode(((al > 30) & (np.max(ms, 0) < 110)).astype(np.uint8), np.ones((3, 3), np.uint8)), 8); tot = (al > 40).sum(); ch = set()
    for q in range(1, n):
        if st[q, 4] > tot*(.035 if k.startswith('berserker') else .025 if k.startswith('sorc') else .012) or st[q, 4] < 4: continue
        z = cv2.dilate((lab == q).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; ov = [int((z & (m > 110)).sum()) for m in ms]; b = int(np.argmax(ov)); 
        if not ov[b] or ce[q][1] > H*.8 or k.startswith('medecin'): continue
        xs = np.where((ms[b] > 110)[max(0, int(ce[q][1])-6):int(ce[q][1])+7])[1]
        if len(xs) and abs(ce[q][0]-feet) > abs(xs.mean()-feet): ms[b] = np.where(z & (al > 20), 255, ms[b]).astype(np.uint8); ch.add(b)
    for b in ch: cv2.imwrite(fs[b], ms[b]); print('   + bouts isolés', os.path.basename(fs[b]))
