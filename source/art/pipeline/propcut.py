# Planche d'objets 3 × 3 sur fond gris (planche.png dans le dossier courant) → net/<clé>.png ; planches de contrôle mag.jpg (fond vif) et dark.jpg. Un objet de pierre grise peut être troué par la 2e étape : prendre alors cut/<clé>.png.
import numpy as np, cv2, subprocess
from PIL import Image
im=Image.open("planche.png"); a=np.array(im).astype(np.float32); W,H=im.size; base=np.median(a.reshape(-1,3),axis=0); m=np.abs(cv2.GaussianBlur(a,(0,0),2)-base).max(2)>24
K="puits mannequin autel chariot brasero tente trophees arbre fontaine".split()
def cut(p,n,t):  # milieu du plus grand vide près de t
    r=range(int(t-n*.09),int(t+n*.09)); v=[p[i] for i in r]; lo=min(v); q=[i for i in r if p[i]<=lo+2]; return q[len(q)//2]
rows=m.sum(1); y=[0,cut(rows,H,H/3),cut(rows,H,2*H/3),H]
for r in range(3):
    c=m[y[r]:y[r+1]].sum(0); x=[0,cut(c,W,W/3),cut(c,W,2*W/3),W]; print(r,y[r],x,[int(c[i]) for i in x[1:3]])
    for j in range(3):
        k=K[r*3+j]; im.crop((x[j],y[r],x[j+1],y[r+1])).save(f"cell_{k}.png")
        print(subprocess.run(["python3","/home/claude/ash-crown/source/art/pipeline/greycut.py",f"cell_{k}.png","cut",k,"--cols","1","--rows","1","--marge","60"],capture_output=True,text=True).stdout.strip().split("\n")[-1])

# 2) poches de gris restées à l'intérieur
import numpy as np, cv2, os
from PIL import Image
from scipy import ndimage as nd
K="puits mannequin autel chariot brasero tente trophees arbre fontaine".split(); base=np.median(np.array(Image.open("planche.png")).reshape(-1,3),axis=0).astype(np.float32); os.makedirs("net",exist_ok=True); print(base)
for k in K:
    a=np.array(Image.open(f"cut/{k}.png")).astype(np.float32); f,al=a[...,:3],a[...,3]/255; sm=cv2.GaussianBlur(f,(0,0),.8); d=np.abs(sm-base).max(2)
    m=(d<13)&(al>.3); l,n=nd.label(m); 
    if n: s=nd.sum(m,l,range(1,n+1)); keep=np.isin(l,1+np.where(s>=14)[0])
    else: keep=m
    dist=nd.distance_transform_edt(~keep); dd=np.abs(f-base).max(2); soft=np.clip((dd-8)/36,0,1); na=np.where(keep,0,np.where(dist<3.2,np.minimum(al,soft),al))
    g=np.where((dist<3.2)[...,None],(f-(1-np.maximum(na,.06))[...,None]*base)/np.maximum(na,.06)[...,None],f); g=np.clip(g,0,255)
    # miettes
    l,n=nd.label(na>.15); s=nd.sum(na>.15,l,range(1,n+1)); bad=np.isin(l,1+np.where(s<60)[0]); na[bad]=0
    Image.fromarray(np.dstack([g,na*255]).astype(np.uint8)).save(f"net/{k}.png"); print(k,int(keep.sum()))
S=Image.new("RGB",(3*560,3*470),(255,0,200)); T=Image.new("RGB",S.size,(34,26,30))
for i,k in enumerate(K):
    im=Image.open(f"net/{k}.png"); im.thumbnail((530,440)); p=(i%3*560+(560-im.width)//2,i//3*470+(470-im.height)//2); S.paste(im,p,im); T.paste(im,p,im)
S.save("mag.jpg",quality=85); T.save("dark.jpg",quality=88)
