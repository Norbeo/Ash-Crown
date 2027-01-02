# portraits sur fond noir (por_*.webp, planches de bustes) -> buste détouré host_*.webp
# sous le menton (ligne y0), chaque rangée est pleine de l'épaule gauche à l'épaule droite : le cou et les ombres noires font partie du personnage
# python3 hostcut.py entrée.webp sortie.webp y0 [hauteur] [--miroir] [--seuil=20] [--ferme=18] (cheveux noirs ou dessous de chapeau mangés : seuil 7, ferme 34)
import sys, numpy as np
from PIL import Image, ImageOps
from scipy import ndimage as nd
A=[x for x in sys.argv[1:] if not x.startswith('--')]; im=Image.open(A[0]).convert('RGB'); y0=float(A[2]); H=int(A[3]) if len(A)>3 else 700
O={x[2:].split('=')[0]:float(x.split('=')[1]) for x in sys.argv if x.startswith('--') and '=' in x}
a=np.asarray(im).astype(np.float32); h,w=a.shape[:2]; l=a.max(2); s=nd.gaussian_filter(l,1.4*h/745); m=s>O.get('seuil',20); fl,fn=nd.label(m); sz=nd.sum(m,fl,range(1,fn+1)); m=np.isin(fl,1+np.where(sz>.0012*h*w)[0])
k=max(1,round(h/370)); r=int(O.get('ferme',18)); P=max(30,r+4); q=np.pad(m[::k,::k],P); q[-P-1:,:]=False; yy,xx=np.ogrid[-r:r+1,-r:r+1]; q=nd.binary_fill_holes(nd.binary_closing(q,xx*xx+yy*yy<=r*r))[P:-P,P:-P]
Y=int(y0*q.shape[0]); L=[];R=[]
for y in range(Y,q.shape[0]):
    x=np.where(q[y])[0]; L.append(x.min() if len(x) else np.nan); R.append(x.max() if len(x) else np.nan)
L=np.minimum.accumulate(np.nan_to_num(np.array(L),nan=q.shape[1])); R=np.maximum.accumulate(np.nan_to_num(np.array(R),nan=0))
L=nd.uniform_filter1d(L.astype(float),9,mode='nearest'); R=nd.uniform_filter1d(R.astype(float),9,mode='nearest')
for i,y in enumerate(range(Y,q.shape[0])): q[y,int(L[i]):int(R[i])+1]=True
q=nd.binary_closing(np.pad(q,8,mode='edge'),iterations=6)[8:-8,8:-8]
al=np.asarray(Image.fromarray((q*255).astype(np.uint8)).resize((w,h),Image.BILINEAR)).astype(np.float32)/255
al=nd.gaussian_filter(al,2.6*h/745); al=np.clip((al-.2)/.65,0,1)
o=Image.fromarray(np.dstack([a,al*255]).astype(np.uint8),'RGBA'); o=o.resize((round(w*H/h),H),Image.LANCZOS)
if '--miroir' in sys.argv: o=ImageOps.mirror(o)
o.save(A[1],quality=88,method=6); print(A[1],o.size)
