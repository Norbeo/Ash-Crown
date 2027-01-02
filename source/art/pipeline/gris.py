# gris.py découpe.png mode(trou|noir) x0,y0,x1,y1 … : gris du fond resté dans une zone (repère de la découpe) -> transparent, ou noir pour l'intérieur d'une cage
import sys, numpy as np, cv2
from PIL import Image
k,mode,*Z=sys.argv[1:]; p=k if k.endswith('.png') else f'cut_B1/{k}.png'; a=np.array(Image.open(p).convert('RGBA')).astype(np.float32)
f=a[...,:3]; v=f.mean(2); s=f.max(2)-f.min(2); w=np.zeros(v.shape,np.float32)
for z in Z:
    x0,y0,x1,y1=map(int,z.split(',')); r=np.s_[y0:y1,x0:x1]
    w[r]=np.clip((v[r]-(62 if mode=='noir' else 70))/30,0,1)*(s[r]<26)
if mode=='trou':
    c=(w>.5).astype(np.uint8); n,l,st,_=cv2.connectedComponentsWithStats(c); keep=np.isin(l,[i for i in range(1,n) if st[i,4]>40]); w=cv2.GaussianBlur(cv2.dilate(keep.astype(np.float32),np.ones((5,5))),(0,0),.9); a[...,3]*=1-np.clip(w*1.15,0,1)
else:
    w=cv2.GaussianBlur(cv2.dilate(w,np.ones((3,3))),(0,0),.7)[...,None]; a[...,:3]=f*(1-w*.86)
Image.fromarray(a.clip(0,255).astype(np.uint8)).save(p)
