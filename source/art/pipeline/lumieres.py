# lumieres.py [--tout] : trouve les lanternes, cierges, feux et fenêtres des décors (bg_, ev_, in_) → art/lights.json, lu par src/17_020_lights.js.
# Lancé par build.sh : seules les images nouvelles ou changées sont relues (empreintes dans art/lights_h.json). Contrôle : node test/tour/lumieres.js planche.jpg
import sys, os, json, math, hashlib, re
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SKIP = re.compile(r'^bg_(table|wheel|wmap)')
# lumières chaudes qui ne sont pas des flammes (couchants, brumes dorées) : elles respirent lentement au lieu de trembler ; celles du Cœur battent ensemble (genre 3). [x0, y0, x1, y1] en millièmes
LENT = {'ev_pro2': [0, 0, 1000, 300], 'ev_pro3': [560, 250, 1000, 480], 'ev_cart': [0, 0, 1000, 330], 'ev_crown': [0, 0, 1000, 300], 'ev_banner': [0, 0, 1000, 600], 'ev_star': [0, 0, 1000, 1000], 'bg_jardin_os_b': [0, 0, 1000, 420], 'bg_pendus_b': [0, 0, 1000, 470], 'bg_bourg': [230, 0, 640, 560], 'bg_titre': [0, 0, 1000, 1000], 'bg_cathedrale': [0, 0, 1000, 1000], 'bg_marais': [0, 0, 1000, 420], 'bg_marais_b': [300, 0, 700, 620], 'bg_bastion': [550, 0, 1000, 330],
        'bg_bastion_port': [0, 0, 1000, 260], 'bg_bastion2': [0, 0, 1000, 200], 'bg_racines': [0, 0, 1000, 1000], 'bg_coeur': [0, 0, 1000, 1000], 'bg_coeur_boss': [0, 0, 1000, 1000], 'ev_stranger': [0, 0, 1000, 1000], 'ev_moon': [0, 0, 1000, 1000], 'ev_seed': [0, 0, 1000, 1000], 'ev_mushrooms': [0, 0, 1000, 1000], 'ev_merchant': [600, 250, 1000, 480], 'bg_faille': [0, 0, 1000, 620], 'bg_terres_boss': [0, 0, 1000, 1000]}
# cartes du monde : lumières posées à la main [x, y, rayon (millièmes), couleur, genre (0 feu, 1 froid, 2 lent, 3 cœur, 4 éclair), force, décalage]
MAIN = {
 'bg_wmap_royaume': [[190,107,34,'ff5a1a',0,90,10],[245,71,40,'ff6a1e',0,100,250],[290,133,26,'ff5416',0,80,420],[158,128,26,'ff5416',0,80,90],[232,194,11,'ff7a2a',0,90,330],
  [168,425,44,'a050ff',2,100,0],[118,338,40,'8a3cff',2,80,150],[215,345,40,'9a48ff',2,80,300],[65,534,16,'ff4a14',2,100,40],[250,536,18,'ff4a14',2,100,210],[190,628,26,'ff4a14',2,100,330],[276,656,26,'ff5a1a',2,100,120],[130,522,10,'ff4a14',2,90,500],[62,612,12,'ff4a14',2,90,410],
  [716,650,8,'ffa040',0,100,70],[718,762,8,'ffa040',0,100,220],[860,713,8,'ffa040',0,100,350],[842,866,8,'ffa040',0,100,480],[782,681,8,'40d8ff',1,100,20],[811,682,9,'40d8ff',1,100,200],[823,716,9,'40d8ff',1,100,390],
  [545,180,60,'48c098',2,60,260],[500,800,70,'2a90a0',2,45,90],[970,856,12,'ff5a14',0,90,130],[985,785,9,'ff5a14',0,90,310],[45,934,13,'ff5a14',0,90,440],[880,976,9,'ff5a14',0,90,40],[700,983,8,'ff5a14',0,90,270],[620,980,8,'ff5a14',0,90,520],[958,902,9,'ff5a14',0,90,200],[930,165,46,'c8dcff',4,100,0]],
 'bg_wmap_envers': [[125,210,40,'ff2a1a',3,100,0],[120,330,26,'d01a10',3,60,0],[300,196,42,'8a4cff',2,100,60],[322,292,26,'7a3cff',2,90,240],[795,262,46,'ffd890',2,100,0],[752,228,24,'ffd890',2,90,180],[868,228,24,'ffd890',2,90,330],[800,62,14,'ffc060',0,70,100],[850,62,10,'ffc060',0,70,300],
  [812,454,20,'ff5a1a',0,100,50],[880,428,14,'ff5a1a',0,100,230],[886,534,20,'ff5a1a',0,100,410],[720,448,18,'ff3a18',2,90,140],[488,756,14,'b060ff',2,100,0],[455,836,12,'9a40ff',2,100,110],[490,838,14,'9a40ff',2,100,110],[525,836,12,'9a40ff',2,100,110],[797,712,20,'a8ecff',2,100,70],[760,886,34,'78c8e8',2,70,290],
  [960,88,20,'9a3cff',1,100,20],[986,356,11,'9a3cff',1,100,140],[989,746,11,'9a3cff',1,100,260],[938,888,17,'9a3cff',1,100,380],[760,970,13,'9a3cff',1,100,500],[560,976,13,'9a3cff',1,100,90],[300,962,13,'9a3cff',1,100,210],[62,890,17,'9a3cff',1,100,330],[14,356,11,'9a3cff',1,100,450],[12,676,11,'9a3cff',1,100,570],[32,72,15,'9a3cff',1,100,40]] }
# lumières ajoutées à celles qu'on trouve : les yeux de la meute (genre 5, ils clignent par paires)
PLUS = {'ev_wolves': [[x, y, 5, 'ffcf48', 5, a, p] for x, y, a, p in ((29,497,80,40),(73,503,100,130),(88,506,100,130),(99,505,60,130),(230,503,90,220),(285,525,90,310),(305,523,100,310),(385,525,70,70),(669,517,90,180),(682,516,90,180),(692,513,60,180),(752,521,70,400),(785,520,80,400),(910,523,90,260),(923,522,100,260),(983,503,100,520),(989,497,100,520))]}
def find(path):
    im = Image.open(path).convert('RGB'); W = 192; H = max(40, round(W * im.size[1] / im.size[0])); d = im.resize((W, H), Image.LANCZOS).tobytes(); N = W * H
    px = lambda i: (d[i*3], d[i*3+1], d[i*3+2]); v = [max(px(i)) for i in range(N)]
    I = [[0]*(W+1)]
    for y in range(H):
        s = 0; r = [0]
        for x in range(W): s += v[y*W+x]; r.append(I[y][x+1] + s)
        I.append(r)
    def mean(x, y, r): a, b, e, f = max(0, x-r), min(W, x+r+1), max(0, y-r), min(H, y+r+1); return (I[f][b] - I[e][b] - I[f][a] + I[e][a]) / ((b-a)*(f-e))
    C = []
    for y in range(3, H-2):
        for x in range(2, W-2):
            i = y*W+x; m = v[i]
            if m < 105 or m < v[i-1] or m < v[i+1] or m < v[i-W] or m < v[i+W]: continue
            q = m - mean(x, y, 9)
            if q < 46: continue
            r, g, b = px(i); sat = (m - min(r, g, b)) / m
            if sat < .3 and m < 190: continue
            if y > H*.74 and not (sat > .55 and r > b + 60 and q > 70): continue
            C.append((q*(.5+sat), i))
    C.sort(reverse=True); top = max([v[i] for _, i in C] or [255]); used = set(); L = []
    for s, i0 in C:
        if len(L) >= 14: break
        if i0 in used: continue
        lim = v[i0]*.66; st = [i0]; seen = {i0}; a = 0; sw = sx = sy = R = G = B = 0
        while st and a < 900:
            i = st.pop(); x, y = i % W, i // W; a += 1; w = v[i]; r, g, b = px(i); sw += w; sx += x*w; sy += y*w; R += r*w; G += g*w; B += b*w
            for k, ok in ((i-1, x > 0), (i+1, x < W-1), (i-W, y > 0), (i+W, y < H-1)):
                if ok and k not in seen and v[k] > lim: seen.add(k); st.append(k)
        x0, y0 = i0 % W, i0 // W; used |= seen; used |= {y*W+x for y in range(max(0, y0-6), min(H, y0+7)) for x in range(max(0, x0-6), min(W, x0+7))}
        R /= sw; G /= sw; B /= sw; m = max(R, G, B); mi = min(R, G, B); sat = (m-mi)/m; big = a > 130
        if a >= 900 or big and sat < .2: continue
        k = 2 if big else 0 if R > B*1.35 and R > G*.98 else 1; t = lambda q: max(0, min(255, round((q - mi*.45) * 255 / m * 1.15))) # un peu plus saturé que la peinture : c'est la lueur, pas la flamme
        L.append([round(sx/sw/W*1000), round(sy/sw/H*1000), round((math.sqrt(a/math.pi)+2.2)/W*1000), '%02x%02x%02x' % ((t(R), round(t(G)*.84), round(t(B)*.7)) if k == 0 else (t(R), t(G), t(B))), k, round(min(1, .45+s/260) * max(.12, min(1, (v[i0]/top-.58)/.32)) * 100), round((x0*7.3+y0*3.1) % 6.283*100)])
    z = LENT.get(os.path.basename(path)[:-5])
    for l in L:
        if z and l[4] == 0 and z[0] <= l[0] <= z[2] and z[1] <= l[1] <= z[3]: l[4] = 3 if 'coeur' in path or 'ev_seed' in path else 2
    L = [l for l in L if l[5] >= 24] # les simples surfaces éclairées ne valent pas un dessin
    for l in L: # un reflet au sol bat avec la lampe qui est au-dessus
        if l[1] > 740:
            up = [q for q in L if q[1] < 740 and abs(q[0]-l[0]) < 35]
            if up: u = max(up, key=lambda q: q[5]); l[6] = u[6]; l[4] = u[4] if u[4] != 1 else l[4]
    return L
def load(p):
    try: return json.load(open(p))
    except Exception: return {}
D, Hs = load('art/lights.json'), load('art/lights_h.json'); names = [f[:-5] for f in sorted(os.listdir('assets')) if f.endswith('.webp') and re.match(r'(bg|ev|in)_', f) and not SKIP.match(f)]; n = 0; E, F = {}, {}
for k in names:
    h = hashlib.md5(open(f'assets/{k}.webp', 'rb').read()).hexdigest()[:8]
    if k in D and Hs.get(k) == h and '--tout' not in sys.argv: E[k] = D[k]
    else: E[k] = find(f'assets/{k}.webp'); n += 1
    F[k] = h
E.update(MAIN)
for k, l in PLUS.items(): E[k] = [q for q in E.get(k, []) if q[4] != 5] + l
json.dump(E, open('art/lights.json', 'w'), separators=(',', ':')); json.dump(F, open('art/lights_h.json', 'w'), separators=(',', ':')); print(f'{len(E)} décors, {n} relus, {sum(len(l) for l in E.values())} lumières')
