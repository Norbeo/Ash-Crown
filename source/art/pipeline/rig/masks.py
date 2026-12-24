"""masks.py [motif] : détoure l'arme de chaque héros avec MobileSAM à partir des points -> /tmp/work/rig/mask/<image>_<n>.png (L, taille de l'illustration)."""
import sys, os, re, warnings, numpy as np, cv2; warnings.filterwarnings('ignore')
sys.path.insert(0, '/tmp/sam/repo'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import torch; torch.set_num_threads(2)
from PIL import Image, ImageOps
from mobile_sam import sam_model_registry, SamPredictor
from points import expand, rmax, LIM, CAP, STAFF, BOX, POLY, OUT, COL
A = '/home/claude/ash-crown/source/assets/hero_'; O = '/tmp/work/rig/mask/'; os.makedirs(O, exist_ok=True)
flip = set(l.strip() for l in open('/home/claude/ash-crown/source/art/flip.txt') if l.strip() and l[0] != '#')
P = SamPredictor(sam_model_registry['vit_t'](checkpoint='/tmp/sam/mobile_sam.pt').eval()); R = expand(); pat = sys.argv[1] if len(sys.argv) > 1 else '.'
def seg(p, a, b):  # distance de tous les pixels au segment a-b
    H, W = p; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); ax, ay, bx, by = *a, *b; dx, dy = bx-ax, by-ay; L = dx*dx+dy*dy+1e-6
    t = np.clip(((xx-ax)*dx+(yy-ay)*dy)/L, 0, 1); return np.hypot(xx-ax-t*dx, yy-ay-t*dy)
for k in sorted(R):
    if not re.search(pat, k): continue
    im = Image.open(A+k+'.webp').convert('RGBA')
    if 'hero_'+k in flip: im = ImageOps.mirror(im)
    W, H = im.size; s = H/300; al = np.array(im)[..., 3]; bg = Image.new('RGB', im.size, (118, 118, 124)); bg.paste(im, (0, 0), im); rgb = np.array(bg)
    P.set_image(rgb); feet = np.median(np.where(al[int(H*.5):int(H*.97)] > 80)[1])
    for i, w in enumerate(R[k]):
        pts = [w['g']]+w['p']+[w['t']]; pos = np.array([(x*s, y*s) for x, y in pts], np.float32); pos[:, 0] = np.clip(pos[:, 0], 2, W-3); pos[:, 1] = np.clip(pos[:, 1], 2, H-3)
        # chaque point est ramené sur l'illustration (un point tombé à côté prend le pixel opaque le plus proche)
        ys, xs = np.where(al > 120)
        for j, (x, y) in enumerate(pos):
            if al[int(y), int(x)] < 120: q = np.argmin((xs-x)**2+(ys-y)**2); 
            else: continue
            if (xs[q]-x)**2+(ys[q]-y)**2 < (22*s)**2: pos[j] = (xs[q], ys[q])
        poly = sorted(range(len(pos)), key=lambda j: np.dot(pos[j]-pos[0], pos[-1]-pos[0])); line = pos[poly]
        dl = np.min([seg((H, W), line[j], line[j+1]) for j in range(len(line)-1)], axis=0)
        cand = [(feet, H*.17), (feet, H*.33), (feet, H*.45), (feet, H*.62), (feet, H*.78), (feet-W*.12, H*.4), (feet+W*.12, H*.4), (feet+W*.15, H*.7), (feet-W*.15, H*.7), (feet, H*.95)]
        neg = np.array([c for c in cand if 0 < c[0] < W and dl[int(c[1]), int(c[0])] > 13*s], np.float32)
        pc = np.concatenate([pos, neg]) if len(neg) else pos; lb = np.array([1]*len(pos)+[0]*len(neg))
        m, sc, lo = P.predict(point_coords=pc, point_labels=lb, multimask_output=True)
        best, bs = None, -9
        for q in range(3):
            mm = m[q] & (al > 40); area = mm.sum()/max(1, (al > 40).sum()); hit = np.mean([mm[int(y), int(x)] for x, y in pos]); bad = np.mean([mm[int(y), int(x)] for x, y in neg]) if len(neg) else 0
            v = sc[q]*.5+hit*1.2-bad*2-max(0, area-.22)*6
            if v > bs: bs, best, inf = v, lo[q:q+1], (area, hit, bad, float(sc[q]))
        m2, sc2, _ = P.predict(point_coords=pc, point_labels=lb, mask_input=best, multimask_output=False); mm = m2[0] & (al > 30)
        if (mm.sum()/(al > 40).sum()) > .3: mm = cv2.resize((best[0] > 0).astype(np.uint8), (max(W, H),)*2)[:H, :W] > 0; mm &= al > 30
        # nettoyage : près de la ligne de l'arme seulement, morceaux reliés à elle, petits trous rebouchés
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); g, t = pos[0], pos[-1]; ax = t-g; u = ((xx-g[0])*ax[0]+(yy-g[1])*ax[1])/max(1, ax@ax); lim = np.full((H, W), rmax(k)*s, np.float32)
        for rx, L in LIM:
            if re.search(rx, k):
                for u0, u1, r in L: lim[(u >= u0) & (u < u1)] = r*s
                break
        if k in STAFF: lim[yy > (STAFF[k][1]+6)*s] = 0
        mm = mm & (dl < lim)
        if k in STAFF and i == 0: q = STAFF[k]; mm |= (seg((H, W), np.array(q[:2], np.float32)*s, np.array(q[2:4], np.float32)*s) < (q[4] if len(q) > 4 else 2.3)*s) & (al > 60)
        for rx, n, only, pg in POLY:
            if n == i and re.search(rx, k): pm = cv2.fillPoly(np.zeros((H, W), np.uint8), [np.array([(x*s, y*s) for x, y in pg], np.int32)], 1); mm = ((mm & (cv2.dilate(pm, np.ones((9, 9), np.uint8)) > 0) if only else mm) | (pm > 0)) & (al > 20)
        if i == 0:
            f = re.search(r'_t(\d+)$', k); f = int(f.group(1)) if f else 6; f = (f-1)/4 if f <= 5 else (f-6)/4
            for rx, a0, a1, r in CAP:
                if re.search(rx, k): a, b = [np.array(a0[q])*(1-f)*s+np.array(a1[q])*f*s for q in (0, 1)]; mm |= (seg((H, W), a, b) < r*s) & (al > 60)
            for rx, (x0, y0, x1, y1) in BOX:
                if re.search(rx, k): mm |= (xx >= x0*s) & (xx <= x1*s) & (yy >= y0*s) & (yy <= y1*s) & (al > 20)
        for rx, d0, fn, how in COL:
            if re.search(rx, k):
                c = rgb.astype(np.float32); ok = fn(c[..., 0], c[..., 1], c[..., 2]) & (al > 12)
                if how == 'clair': mm &= (u < .3) | (cv2.dilate(ok.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
                elif how == 'seul': mm = cv2.dilate((ok & (dl < d0*s)).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                else: mm |= ok & (np.hypot(xx-t[0], yy-t[1]) < d0*s) & (u > .3)
        for rx, (x0, y0, x1, y1) in OUT:
            if re.search(rx, k): mm &= ~((xx >= x0*s) & (xx <= x1*s) & (yy >= y0*s) & (yy <= y1*s))
        mm = cv2.morphologyEx(mm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); mm = cv2.morphologyEx(mm, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(mm, 8); keep = np.zeros_like(mm, bool)
        for q in range(1, n):
            z = lab == q
            if st[q, 4] > 60*s*s and dl[z].min() < 4*s: keep |= z
        mm = keep & (al > 30)
        cv2.imwrite(f'{O}{k}_{i}.png', (mm*255).astype(np.uint8)); print(k, i, 'aire %.3f' % (mm.sum()/(al > 40).sum()), 'pts %.2f' % np.mean([mm[int(y), int(x)] for x, y in pos]), flush=True)
