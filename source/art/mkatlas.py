# mkatlas.py : regroupe les icônes d'interface peintes ui_<nom>.webp en deux planches
#   assets/ui_atlas.webp : celles des premiers écrans (titre, Bastion, héros, Porte, carte, combat) — attendue au démarrage, donc légère
#   assets/ui_more.webp  : tout le reste (succès, reliques, veillée, gemmes…) — chargée ensuite
# art/ui_atlas.json : { s: taille d'une case, f: { planche: [colonnes, rangées] }, n: { nom: [n° de case, planche 0|1] } }
import os, json
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); A = D + '/assets'
KEEP = {'ui_pawn', 'ui_atlas', 'ui_more'}  # servies à part
CORE = set('''anvil auto back bag banner blood book bolt castle charge chest cloak close coin crown dagger dice ember essence eye feat fire flee furnace gear guard
heal heart helm hourglass info iron link lock map moon paw plus potion quest run scroll seal shard shield skip skull speed star stun sun sword swords tavern torch trap trophy up weapon'''.split())
names = sorted(f[:-5] for f in os.listdir(A) if f.startswith('ui_') and f.endswith('.webp') and f[:-5] not in KEEP)
core = [n for n in names if n[3:] in CORE or n.startswith('ui_cb_') or n.startswith('ui_rn_')]; more = [n for n in names if n not in set(core)]
S = 96; out = {'s': S, 'f': {}, 'n': {}}
for k, (file, L) in enumerate((('ui_atlas', core), ('ui_more', more))):
    C = 12; R = (len(L) + C - 1) // C; im = Image.new('RGBA', (C * S, R * S), (0, 0, 0, 0))
    for i, n in enumerate(L):
        a = Image.open(f'{A}/{n}.webp').convert('RGBA').resize((S, S), Image.LANCZOS); im.paste(a, ((i % C) * S, (i // C) * S)); out['n'][n[3:]] = [i, k]
    im.save(f'{A}/{file}.webp', 'WEBP', quality=84, alpha_quality=88, method=6); out['f'][file] = [C, R]
    print(file, len(L), 'icônes', os.path.getsize(f'{A}/{file}.webp') // 1024, 'Ko')
json.dump(out, open(D + '/art/ui_atlas.json', 'w'), separators=(',', ':'))
