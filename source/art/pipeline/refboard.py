"""refboard.py sortie.jpg nom1 … nom6 [--cols 3] : planche de référence 1920×1080 sur fond gris uni avec les illustrations ACTUELLES du jeu
(noms complets : mon_…, pet_…). À pousser sur GitHub puis à importer dans Canva (upload-asset-from-url) : Canva redessine alors le même personnage, entier."""
import sys
from PIL import Image
av = sys.argv[1:]; C = 3
if "--cols" in av: i = av.index("--cols"); C = int(av[i + 1]); del av[i:i + 2]
out, N = av[0], av[1:]; R = -(-len(N) // C); W, H = 1920, 1080; S = Image.new("RGB", (W, H), (128, 128, 128)); cw, ch = W // C, H // R
for i, n in enumerate(N):
    im = Image.open(f"/home/claude/ash-crown/source/assets/{n}.webp").convert("RGBA"); k = min((cw - 90) / im.width, (ch - 70) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    S.paste(im, ((i % C) * cw + (cw - im.width) // 2, (i // C) * ch + ch - 30 - im.height), im)
S.save(out, quality=90)
