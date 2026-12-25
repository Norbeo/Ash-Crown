"""poches.py dossier_découpes clé[:taille[:y mini[:y maxi]]] … : retire les petites poches du gris de la planche restées entre deux mèches, deux tentacules… (avant prep.py)"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
D=sys.argv[1]; base=np.median(np.array(Image.open(D.replace('cut_','')+'.png').convert('RGB')).reshape(-1,3),axis=0)
for a in sys.argv[2:]:
    k,mn,y0,y1=(a+':::').split(':')[:4]; mn=int(mn or 14); p=f'{D}/{k}.png'; im=np.array(Image.open(p).convert('RGBA')).astype(np.float32); rgb,al=im[...,:3],im[...,3]
    d=np.abs(rgb-base).max(2); core=(d<20)&(al>0); core[:int(float(y0 or 0)*len(core))]=0; core[int(float(y1 or 1)*len(core)):]=0; l,n=nd.label(core); sz=nd.sum(core,l,range(1,n+1)); ok=np.isin(l,1+np.where(sz>=mn)[0])
    zone=nd.binary_dilation(ok,iterations=4); t=np.clip((d-16)/34,0,1); t=t*t*(3-2*t)
    c=(rgb-(1-t[...,None])*base)/np.maximum(t[...,None],.15); rgb=np.where((zone&(t>0))[...,None],np.clip(c,0,255),rgb); al=np.where(zone,al*t,al)
    Image.fromarray(np.dstack([rgb,al]).astype(np.uint8)).save(p); print(k,int(ok.sum()),'px de fond retirés')
