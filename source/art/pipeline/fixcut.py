# fixcut.py noms... : complète le détourage ISNet par l'écart au fond gris uni (flammes, pointes fines), garde les morceaux > seuil
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
R='/tmp/claude-0/canva/raw/'; C='/tmp/claude-0/canva/cut/'; A='/home/claude/ash-crown/source/assets/'
for n in sys.argv[1:]:
    raw=np.asarray(Image.open(R+n+'.png').convert('RGB')).astype(float); cut=np.asarray(Image.open(C+n+'.png').convert('RGBA')).astype(float)
    if cut.shape[:2]!=raw.shape[:2]:
        h,w=cut.shape[:2]; m=cut[...,3]>200; cy,cx=np.argwhere(m)[len(np.argwhere(m))//2]; best=None
        # offset: le pixel opaque central du détourage doit avoir la même couleur dans l'image brute
        g=raw.mean(2); cg=cut[...,:3].mean(2); pts=np.argwhere(m)[::997][:200]
        for oy in range(0,raw.shape[0]-h+1):
            ys=pts[:,0]+oy
            for ox in range(0,raw.shape[1]-w+1,1):
                e=np.abs(g[ys,pts[:,1]+ox]-cg[pts[:,0],pts[:,1]]).mean()
                if best is None or e<best[0]: best=(e,oy,ox)
        e,oy,ox=best; full=np.zeros(raw.shape[:2]); full[oy:oy+h,ox:ox+w]=cut[...,3]; cut=np.dstack([raw,full]); print(n,'offset',oy,ox,round(e,2))
    bg=np.median(np.concatenate([raw[:20].reshape(-1,3),raw[-20:].reshape(-1,3)]),0)
    d=np.abs(raw-bg).sum(2); al=np.clip((d-28)/30,0,1)*255
    al=np.maximum(cut[...,3],al)
    m=al>40; lab,k=ndi.label(m); sz=ndi.sum(m,lab,range(1,k+1)); big=sz.max()
    keep=np.isin(lab,[i+1 for i,s in enumerate(sz) if s>max(800,big*.002)]); keep=ndi.binary_dilation(keep,iterations=2)
    out=np.dstack([raw,np.where(keep,al,0)]).astype(np.uint8); im=Image.fromarray(out); im=im.crop(im.getbbox())
    im=im.resize((int(im.width*430/im.height),430),Image.LANCZOS); im.save(A+n+'.webp','WEBP',quality=90,method=6); print(n,im.size)
