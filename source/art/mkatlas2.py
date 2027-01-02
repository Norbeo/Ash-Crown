# mkatlas2.py : regroupe en planches les petites illustrations pour rester sous la limite de fichiers de l'artefact
#  - it_atlas.webp, it_rare.webp : icônes d'objets wpn_*, tr_* et uq_*
#  - mx_<n>.webp : créatures du bestiaire étoffé
#  - hx_<classe>.webp : armures de voie (paliers VI à X) hero_<classe>_<voie>[_t7…_t10]
# art/it_atlas.json = {n: {nom: [x, y, w, h]}, f: {nom: planche}}
import os, json, re
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = D + '/assets'
CLS = json.load(open(D + '/art/classes.json')) if os.path.exists(D + '/art/classes.json') else None
files = sorted(f[:-5] for f in os.listdir(A) if f.endswith('.webp'))
# it_atlas : ce qu'on voit dès les premières heures ; it_rare : armes des paliers VI à X et objets uniques, chargée après le reste
RARE = re.compile(r'^(uq_|tr_u_|tr_f_|wpn_.*_[cd]$)')
OBJ = [n for n in files if n.startswith(('wpn_', 'tr_', 'uq_'))]
groups = {'it_atlas': [n for n in OBJ if not RARE.match(n)], 'it_rare': [n for n in OBJ if RARE.match(n)]}
HMAX = {'it_rare': 240} # affichées en 208 px au plus
# 23 déc. 2026 : armures de voie, bestiaire et compagnons ne sont plus regroupés en planches (la limite de fichiers ne concernait que
# l'artefact) : en haute résolution, une planche entière décodée d'un coup saturait la mémoire des téléphones.
pos, fil = {}, {}
OLD = json.load(open(D + '/art/it_atlas.json')) if os.path.exists(D + '/art/it_atlas.json') else {'n': {}, 'f': {}}
for g, names in groups.items():
    if not names: continue
    # planche déjà à jour (mêmes images, aucune plus récente) : réutilisée telle quelle (le build est bien plus rapide)
    gp = f'{A}/{g}.webp'
    if os.path.exists(gp) and sorted(k for k, v in OLD['f'].items() if v == g) == sorted(names) and all(os.path.getmtime(f'{A}/{n}.webp') <= os.path.getmtime(gp) for n in names):
        for n in names: pos[n] = OLD['n'][n]; fil[n] = g
        continue
    W = 2048; x = y = rowh = 0; ims = {}
    for n in names:
        a = Image.open(f'{A}/{n}.webp').convert('RGBA')
        if g in HMAX: a.thumbnail((HMAX[g] * 5 // 4, HMAX[g]), Image.LANCZOS)
        ims[n] = a; w, h = a.size
        if x + w > W: x = 0; y += rowh + 2; rowh = 0
        pos[n] = [x, y, w, h]; fil[n] = g; x += w + 2; rowh = max(rowh, h)
    im = Image.new('RGBA', (W, y + rowh), (0, 0, 0, 0))
    for n in names: im.paste(ims[n], tuple(pos[n][:2]))
    im.save(f'{A}/{g}.webp', 'WEBP', quality=90, method=6)
json.dump({'n': pos, 'f': fil}, open(D + '/art/it_atlas.json', 'w'), separators=(',', ':'))
print(len(pos), 'images dans', len([g for g in groups if groups[g]]), 'planches')
