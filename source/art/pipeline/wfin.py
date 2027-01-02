# wfin.py NOM clé… : bouche les petits trous (métal gris pris pour le fond), met à 300 px et éclaircit
import sys, numpy as np, cv2; sys.path.insert(0,'/home/claude/ash-crown/source/art/pipeline'); import icones
from PIL import Image
from scipy import ndimage as nd
n=sys.argv[1]; K=sys.argv[2:]; B=np.array(Image.open(f'/tmp/work/canva/{n}.png').convert('RGB')); base=np.median(B.reshape(-1,3),axis=0); S=Image.new('RGB',(len(K)*125,3*140))
PLEIN=set((sys.argv[2].split('=')[1]).split(',')) if sys.argv[2].startswith('--plein=') else set(); SAT=.8 if '--mat' in sys.argv else 1; K=[k for k in K if not k.startswith('--')]
for i,k in enumerate(K):
    plein=k in PLEIN or k.split('_')[1] in PLEIN
    a=np.array(Image.open(f'/tmp/work/canva/cut_{n}/{k}.png').convert('RGBA')); al=a[...,3]; solid=nd.binary_closing(np.pad(al>90,20),iterations=7)[20:-20,20:-20]|(al>90); fil=nd.binary_fill_holes(solid); h=fil&(al<235)
    lab,c=nd.label(h); sz=nd.sum(h,lab,range(1,c+1)); keep=np.zeros_like(h)
    for z in range(c):
        if sz[z]<4000: keep|=lab==z+1
    r=cv2.matchTemplate(B,a[...,:3],cv2.TM_CCORR_NORMED,mask=np.repeat((al>250).astype(np.uint8)[...,None],3,2)); _,v,_,(x,y)=cv2.minMaxLoc(np.nan_to_num(r)); src=B[y:y+a.shape[0],x:x+a.shape[1]]
    # seulement là où la planche n'est pas le gris uni du fond (vrai vide) : texture ou écart de couleur dans un petit voisinage
    g=src.astype(np.float32).mean(2); sd=np.sqrt(np.maximum(cv2.blur(g*g,(9,9))-cv2.blur(g,(9,9))**2,0)); lab,c=nd.label(keep); m=np.zeros_like(keep)
    for z in range(1,c+1):
        q=lab==z
        if plein: m|=q
    a[m,:3]=src[m]; a[m,3]=255; im=Image.fromarray(a); im=im.crop(im.getchannel('A').getbbox()); f=292/max(im.height,im.width*.8); im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS); p=Image.new('RGBA',(im.width+8,im.height+8)); p.paste(im,(4,4)); nt=icones.note(p); o=icones.reprise(p,.72) if nt<icones.SEUIL else p; q=np.asarray(o).astype(np.float32); gr=q[...,:3]@np.array([.299,.587,.114],np.float32); q=np.dstack([np.clip(gr[...,None]+(q[...,:3]-gr[...,None])*SAT,0,255),q[...,3]]).astype(np.uint8); o=Image.fromarray(q,'RGBA'); o.save(f'/home/claude/attente/icones/{k}.webp',quality=92,method=6); print(k,int(m.sum()),round(nt),'→',round(icones.note(o)),end=' ; ')
    b=Image.open('/home/claude/ash-crown/source/assets/'+k[:-2]+'.webp').convert('RGBA') if k.startswith('wpn_') else o.copy()
    for j,(p,c) in enumerate([(b,(34,26,24)),(o.copy(),(34,26,24)),(o.copy(),(220,0,200))]):
        p.thumbnail((118,132)); t=Image.new('RGB',(125,140),c); t.paste(p,((125-p.width)//2,(140-p.height)//2),p); S.paste(t,(i*125,j*140))
S.save('/tmp/work/z.jpg',quality=92)
