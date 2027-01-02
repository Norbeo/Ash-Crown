# portraits sur fond noir : le noir relié aux bords devient transparent (bord adouci), le reste ne bouge pas
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
im=Image.open('planche.png').convert('RGB'); W,H=im.size; w,h=W//3,H//2
N=[['maelle','corvin','odon'],['isaure','tam','vieille']]
for r in range(2):
    for c in range(3):
        a=np.asarray(im.crop((c*w+10,r*h+10,(c+1)*w-10,(r+1)*h-(8 if r==0 else 0)))).astype(np.float32)
        # silhouette : ce qui est éclairé, refermé largement (les ombres noires du visage et des vêtements font partie du personnage)
        l=a.max(2); s=nd.gaussian_filter(l,2.0); m=s>14; fl,fn=nd.label(m); sz=nd.sum(m,fl,range(1,fn+1)); m=np.isin(fl,1+np.where(sz>250)[0])
        q=m[::4,::4]; P=48; q=np.pad(q,P); q[-P-1:, :]=False
        xs=np.where(q[-P-14:-P].any(0))[0]; q[-P:, xs.min():xs.max()+1]=True   # le bas est plein d'une épaule à l'autre
        yy,xx=np.ogrid[-26:27,-26:27]; R=xx*xx+yy*yy<=26*26
        q=nd.binary_fill_holes(nd.binary_closing(q,R)); q=q[P:-P,P:-P]
        al=np.asarray(Image.fromarray((q*255).astype(np.uint8)).resize((a.shape[1],a.shape[0]),Image.BILINEAR)).astype(np.float32)/255
        al=np.maximum(al,m); al=nd.gaussian_filter(al,4.0)
        al=np.clip((al-.15)/.7,0,1)
        o=np.dstack([a,al*255]).astype(np.uint8); o=Image.fromarray(o,'RGBA'); o=o.resize((round(o.width*900/o.height),900),Image.LANCZOS); o.save(f'npc_{N[r][c]}.webp',quality=88,method=6); print(N[r][c],o.size)
T=Image.new('RGB',(3*540,2*456),(120,40,140))
for r in range(2):
    for c in range(3):
        i=Image.open(f'npc_{N[r][c]}.webp'); i=i.resize((round(i.width*450/900),450)); T.paste(i,(c*540,r*456+6),i)
T.save('/tmp/work/npccut.jpg',quality=88)
