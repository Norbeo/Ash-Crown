# tri.py P1 pro1 pro2 pro3 : découpe une planche de trois panneaux verticaux (/tmp/work/canva/P1.png, 3840 × 2160) en ev_<nom>.webp 1080 × 1822 (les traits noirs entre les panneaux sont cherchés puis ôtés)
import sys, os, numpy as np
from PIL import Image
g={}; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ev.py')).read(); exec(src[:src.index("if sys.argv[1]=='--lum'")],g) # même éclaircissement doux que les scènes d'événements
B=Image.open(f'/tmp/work/canva/{sys.argv[1]}.png').convert('RGB'); K=sys.argv[2:]; W,H=B.size; L=np.asarray(B.convert('L')).astype(float); col=L[int(H*.05):int(H*.95)].mean(0); n=len(K); cuts=[0]
for i in range(1,n):
    c=W*i//n; a=c-140; z=col[a:c+140]; m=a+int(np.argmin(z)); cuts.append(m)
cuts.append(W); print('coupes',cuts)
for i,k in enumerate(K):
    x0,x1=cuts[i]+(12 if i else 6),cuts[i+1]-(12 if i<n-1 else 6); q=B.crop((x0,6,x1,H-6)); w,h=q.size; t=1080/1822
    if w/h>t: nw=int(h*t); x=(w-nw)//2; q=q.crop((x,0,x+nw,h))
    else: nh=int(w/t); q=q.crop((0,0,w,nh)) # le bas passe sous le texte : on garde le haut
    q=q.resize((1080,1822),Image.LANCZOS); q=g['lift'](q,tm=.125,gmax=1.5)[0]; o=f'/tmp/work/ev/ev_{k}.webp'; q.save(o,'WEBP',quality=80,method=6); print(k,q.size,round(np.asarray(q.convert('L')).mean(),1),os.path.getsize(o)//1024,'Ko')
