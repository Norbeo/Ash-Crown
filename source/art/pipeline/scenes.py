# Planche de scènes sans fond gris (intérieurs, bandeaux) : python3 scenes.py planche.png dossier colonnes rangées préfixe clé1 clé2 …
# Les filets noirs qui séparent les cases sont cherchés autour de leur place théorique, puis écartés (marge). Sortie : 1680 px de large, webp 80.
import sys, os, numpy as np
from PIL import Image
f,out,nc,nr,pre=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5]; K=sys.argv[6:]
B=Image.open(f).convert('RGB'); a=np.asarray(B.convert('L')).astype(float); H,W=a.shape; os.makedirs(out,exist_ok=True)
def filet(prof,c,r=60):
    s=prof[max(0,c-r):c+r]; return max(0,c-r)+int(np.argmin(s))
px,py=a.mean(0),a.mean(1); X=[0]+[filet(px,W*i//nc) for i in range(1,nc)]+[W]; Y=[0]+[filet(py,H*i//nr) for i in range(1,nr)]+[H]; print(X,Y)
for i,k in enumerate(K):
    c,r=i%nc,i//nc; m=9; q=B.crop((X[c]+m,Y[r]+m,X[c+1]-m,Y[r+1]-m)); q=q.resize((1680,round(1680*q.height/q.width)),Image.LANCZOS); q.save(f'{out}/{pre}{k}.webp',quality=80,method=6); print(k,q.size,os.path.getsize(f'{out}/{pre}{k}.webp')//1024,'Ko',round(np.asarray(q.convert('L')).mean()))
