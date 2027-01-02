# buste trop large pour l'accueil d'un bâtiment (épaules plein cadre) -> 600 px au plus : cadre resserré autour de la tête, côtés coupés en fondu
# python3 hostfit.py buste.webp gauche droite [échelle] [fondu=110] ; le buste d'origine est relu depuis buste_large.webp s'il existe
import sys, os, shutil, numpy as np
from PIL import Image
f=sys.argv[1]; big=f.replace('.webp','_large.webp')
if not os.path.exists(big): shutil.copy(f,big)
x0,x1=int(sys.argv[2]),int(sys.argv[3]); z=float(sys.argv[4]) if len(sys.argv)>4 else 1; F=int(sys.argv[5]) if len(sys.argv)>5 else 110
im=Image.open(big).convert('RGBA').crop((x0,0,x1,700)); a=np.asarray(im).astype(float); w=a.shape[1]; X=np.arange(w); g=np.ones(w)
e=lambda t:(lambda u:u*u*(3-2*u))(np.clip(t,0,1))
if x1<Image.open(big).width: g*=e((w-1-X)/F)
if x0>0: g*=e(X/(F*.7))
a[...,3]*=g; o=Image.fromarray(a.astype('uint8'),'RGBA')
if z!=1:
    s=o.resize((round(w*z),round(700*z)),Image.LANCZOS); o=Image.new('RGBA',(s.width,700)); o.paste(s,(0,700-s.height))
o.save(f,quality=88,method=6); print(f,o.size)
