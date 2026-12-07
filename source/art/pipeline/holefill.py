# holefill.py noms... : comble les trous fermés (et le semi-transparent intérieur) — couleur cachée si plausible, sinon inpaint
import sys, numpy as np, cv2, shutil, os
from PIL import Image
from scipy import ndimage as ndi
A='/home/claude/ash-crown/source/assets/'
for n in sys.argv[1:]:
    p=A+n+'.webp'
    if not os.path.exists('/tmp/work/holefix_bak/'+n+'.webp'): shutil.copy(p,'/tmp/work/holefix_bak/')
    a=np.asarray(Image.open('/tmp/work/holefix_bak/'+n+'.webp').convert('RGBA')).copy(); al=a[...,3]
    bg=al<60; lab,k=ndi.label(bg); border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
    hole=np.isin(lab,[i for i in range(1,k+1) if i not in border])
    semi=(al>=60)&(al<230)&ndi.binary_erosion(al>20,iterations=5)
    fill=hole|semi
    rgb=a[...,:3].copy()
    # inpaint sur les trous (la couleur cachée du webp est souvent en blocs)
    inp=cv2.inpaint(cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR),(hole*255).astype(np.uint8),6,cv2.INPAINT_TELEA)
    inp=cv2.cvtColor(inp,cv2.COLOR_BGR2RGB)
    rgb[hole]=inp[hole]
    # léger grain pour éviter l'aplat
    noise=np.random.default_rng(1).normal(0,3,rgb.shape)
    rgb=np.where(hole[...,None],np.clip(rgb+noise,0,255),rgb).astype(np.uint8)
    al2=al.copy(); al2[fill]=255
    out=np.dstack([rgb,al2]); Image.fromarray(out).save(p,'WEBP',quality=90,method=6)
    print(n,int(hole.sum()),int(semi.sum()))
