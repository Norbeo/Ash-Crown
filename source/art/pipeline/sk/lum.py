# lum.py : éclaircit les cases trop sombres (lisibles à 40 px sur téléphone), écrit assets/sk_<classe>.webp
import numpy as np, glob, os
from PIL import Image, ImageFilter
S=208; A='/home/claude/ash-crown/source/assets/'
for f in sorted(glob.glob('/tmp/work/sk/*.png')):
    a=np.asarray(Image.open(f).convert('RGB')).astype(np.float32)/255; out=a.copy(); rep=[]
    for i in range(20):
        r,q=divmod(i,5); z=a[r*S:r*S+S,q*S:q*S+S]; L=z@np.array([.3,.59,.11],np.float32)
        c=L[16:-16,16:-16]; p=np.percentile(c,98.5); g=min(1.9,max(1,.86/max(p,.05))); m=np.clip(c*g,0,1).mean(); T=.30
        y=1.0
        if m<T:                                    # courbe : remonte les tons moyens, noirs gardés
            y=max(.62,min(1,np.log(T)/np.log(max(m,.02))))
        L2=np.clip(L*g,0,1)**y; k=(L2/np.maximum(L,.004))[...,None]; k=np.minimum(k,3.2)
        w=z*k; ov=np.maximum(w.max(2,keepdims=True),1); w=w/ov+(1-1/ov)*.35   # hautes lumières douces
        out[r*S:r*S+S,q*S:q*S+S]=np.clip(w,0,1); rep.append(f'{g:.1f}/{y:.2f}')
    im=Image.fromarray((out*255).astype('uint8'))
    im=Image.merge('RGB',im.split()).filter(ImageFilter.UnsharpMask(1.2,40,2)); n=os.path.basename(f)[:-4]
    im.save(f'{A}sk_{n}.webp','WEBP',quality=86,method=6); print(n,os.path.getsize(f'{A}sk_{n}.webp')//1024,'Ko',' '.join(rep[:6]))
