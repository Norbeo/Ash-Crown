import numpy as np
from PIL import Image
from scipy import ndimage as nd
base=np.array([125.,124,124])
def L(k): return np.array(Image.open(f'cut_P3/{k}.png').convert('RGBA')).astype(np.float32)
def W(k,m): Image.fromarray(np.clip(m,0,255).astype(np.uint8)).save(f'cut_P3/{k}.png')
for k in ('golem_os','golem_os_evo'):   # os chauds, fond neutre : démélange noir + gris
    m=L(k); c=m[...,:3]; lum=c.mean(2); neu=(c.max(2)-c.min(2)); w=np.clip((13-nd.gaussian_filter(neu,1.2))/6,0,1)*np.clip((lum-26)/22,0,1)
    core=nd.binary_opening((w>.6)&(lum>70)&(m[...,3]>120),iterations=2); z=nd.gaussian_filter(nd.binary_dilation(core,iterations=9).astype(np.float32),1.5); w*=z
    t=np.clip(1-lum/124,0,1); m[...,3]*=(1-w)+w*t; m[...,:3]=c*(1-w[...,None])+w[...,None]*8; W(k,m); print(k,int(core.sum()))
for k,S in (('molosse',[(884,408)]),('ange_dechu_evo',[(630,180),(531,661)])):
    m=L(k); d=np.abs(m[...,:3]-base).max(2); l,n=nd.label((d<20)&(m[...,3]>0)); ids=set()
    for x,y in S:
        w=l[y-6:y+7,x-6:x+7]; v=np.bincount(w[w>0]); ids.add(int(v.argmax()))
    z=nd.binary_dilation(np.isin(l,list(ids)),iterations=3); t=np.clip((d-14)/36,0,1); m[...,3]=np.where(z,m[...,3]*t,m[...,3]); W(k,m); print(k,int(z.sum()))
