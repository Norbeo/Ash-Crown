# ev.py : 1) ev.py E4 a b c d [--clair] : découpe une planche 2 × 2 (/tmp/work/canva/E4.png) en quatre vignettes d'événement, --clair = relève les sombres ; 2) --lum : éclaircit les 15 vignettes d'origine depuis leur page Canva
import sys, json, numpy as np, cv2, os
from PIL import Image
OUT='/tmp/work/ev/'; W,H=1680,831
def lift(im, tm=.112, gmax=1.75, ymin=.80):
    a=np.asarray(im).astype(np.float32)/255; L=a@np.array([.3,.59,.11],np.float32); p=np.percentile(L,99.3); g=min(gmax,max(1,.72/max(p,.05))); m=np.clip(L*g,0,1).mean()
    y=1.0
    for _ in range(12):
        if (np.clip(L*g,0,1)**y).mean()>=tm or y<=ymin: break
        y-=.02
    L2=np.clip(L*g,0,1)**y; k=np.minimum(L2/np.maximum(L,.004),3)[...,None]; w=a*k; ov=np.maximum(w.max(2,keepdims=True),1); w=w/ov+(1-1/ov)*.3
    return Image.fromarray((np.clip(w,0,1)*255).astype('uint8')), f'gain {g:.2f} courbe {y:.2f} moy {L.mean()*255:.0f}->{L2.mean()*255:.0f}'
if sys.argv[1]=='--lum':
    M=json.load(open('/home/claude/ash-crown/source/art/pipeline/hd/match.json'))
    for k in sorted(M):
        if not k.startswith('ev_'): continue
        T=np.array(M[k]['T'],np.float32); pg=cv2.cvtColor(cv2.imread(f'/tmp/hd/pages/{M[k]["page"]}.jpg'),cv2.COLOR_BGR2RGB)
        # T : image d'origine (840 px de large) -> page
        s=1680/ (pg.shape[1]/T[0,0]); A=T.copy(); A[:,:2]/=s; im=cv2.warpAffine(pg,A,(W,H),flags=cv2.INTER_AREA|cv2.WARP_INVERSE_MAP)
        q,t=lift(Image.fromarray(im)); q.save(OUT+k+'.webp','WEBP',quality=74,method=6); print(k,t,os.path.getsize(OUT+k+'.webp')//1024,'Ko')
else:
    B=Image.open(f'/tmp/work/canva/{sys.argv[1]}.png').convert('RGB'); K=[k for k in sys.argv[2:] if k[0]!='-']; h=round(1890*H/W)
    for i,k in enumerate(K):
        x0=8 if i%2==0 else 1936; y0=(4 if i<2 else 1096)+round((1066-h)*(.55)); q=B.crop((x0,y0,x0+1890,y0+h)).resize((W,H),Image.LANCZOS); q=lift(q,tm=.135,gmax=1.5)[0] if '--clair' in sys.argv else q; q.save(OUT+f'ev_{k}.webp','WEBP',quality=76,method=6); print(k,round(np.asarray(q.convert('L')).mean(),1),os.path.getsize(OUT+f'ev_{k}.webp')//1024,'Ko')
