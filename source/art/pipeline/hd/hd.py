# hd.py <motif> : refait en haute résolution les images du jeu à partir des pages Canva (couleurs) et de la découpe existante (alpha)
import cv2;cv2.setNumThreads(1)
import sys,os,json,glob,re,time;sys.path.insert(0,'/tmp/hd')
import cv2,numpy as np,sr
A='/home/claude/ash-crown/source/assets/';O='/tmp/hd/out/';os.makedirs(O,exist_ok=True)
M=json.load(open('/tmp/hd/match.json'))
RAW='/tmp/claude-0/canva/raw/'
sift=cv2.SIFT_create(4000,contrastThreshold=.015);cl=cv2.createCLAHE(3,(8,8))
def gray(im,a=None):
    g=cv2.cvtColor(im[...,:3],6)
    if a is not None: g=(g*(a/255.)).astype(np.uint8)
    return cl.apply(g)
def align(im,al,src,flips=(0,1)):
    best=None
    H=src.shape[0];s=min(1,1100/H);S=cv2.resize(src,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    ks,ds=sift.detectAndCompute(gray(S),None)
    if ds is None:return None
    for f in flips:
        i=cv2.flip(im,1) if f else im;a=(cv2.flip(al,1) if f else al) if al is not None else None
        k,d=sift.detectAndCompute(gray(i,a),(a>200).astype(np.uint8) if a is not None else None)
        if d is None or len(k)<8: continue
        q=[m for m,n in cv2.BFMatcher().knnMatch(d,ds,k=2) if m.distance<.8*n.distance]
        if len(q)<10: continue
        T,inl=cv2.estimateAffinePartial2D(np.float32([k[m.queryIdx].pt for m in q]),np.float32([ks[m.trainIdx].pt for m in q])/s,ransacReprojThreshold=4)
        if T is None or abs(np.degrees(np.arctan2(T[1,0],T[0,0])))>3: continue
        c=int(inl.sum())
        if best is None or c>best[0]: best=(c,T,f)
        if c>80: break
    return best
def target(n,h,w):
    k=n.split('_')[0]
    if k=='hero': return 800/430
    if k=='mon': return 2 if h>560 else 800/470 if h>=400 else 1.7
    if k=='pet': return 1.7
    if k=='bld': return 1.8
    if k=='bg': return 2 if w<1500 else 1.6
    if k=='ev': return 1.75
    if k in('sk','psk'): return 1.6
    if k=='por': return 1.8
    return None
Q={'hero':84,'mon':84,'pet':84,'bld':84,'bg':78,'ev':78,'sk':84,'psk':84,'por':84}
def clean(im,al):  # étend les couleurs sous les bords transparents
    m=(al<128).astype(np.uint8)
    if not m.any(): return im
    s=cv2.erode((al>=200).astype(np.uint8),np.ones((3,3)));
    if s.sum()<50: s=(al>=200).astype(np.uint8)
    _,lab=cv2.distanceTransformWithLabels(1-s,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    ys,xs=np.nonzero(s);mp=np.zeros((lab.max()+1,3),np.uint8);mp[lab[ys,xs]]=im[ys,xs]
    o=im.copy();z=s==0;o[z]=mp[lab[z]];return o
def srto(src,h,w):  # agrandit puis ramène à la taille voulue
    if src.shape[0]>=h*.92 and src.shape[0]<h: return cv2.resize(src,(w,h),interpolation=cv2.INTER_CUBIC)
    if src.shape[0]>=h: return cv2.resize(src,(w,h),interpolation=cv2.INTER_AREA)
    u=sr.up4(src[...,::-1].copy())[...,::-1]
    return cv2.addWeighted(cv2.resize(u,(w,h),interpolation=cv2.INTER_AREA),.6,cv2.resize(src,(w,h),interpolation=cv2.INTER_CUBIC),.4,0)
def one(n,src=None,nat=1.0):
    """src : page source BGR ; nat : facteur d'agrandissement de l'export par rapport à l'original"""
    im=cv2.imread(A+n+'.webp',-1);h,w=im.shape[:2];k=target(n,h,w)
    al=im[...,3] if im.ndim==3 and im.shape[2]==4 else None
    if al is not None and al.min()>250: al=None
    im=im[...,:3];H,W=round(h*k),round(w*k);info='agrandi'
    base=clean(im,al) if al is not None else im; col=None
    if src is not None:
        b=align(im,al,src)
        if b and b[0]>=15:
            T,f=b[1],b[2];s=np.hypot(T[0,0],T[0,1]); nw=s/nat   # px d'origine par px du jeu
            if nw>1.08:
                hh,ww=round(h*nw),round(w*nw); T2=T.copy(); T2[:,2]+=T2[:,:2]@np.array([.5/nw-.5]*2); T2[:,:2]/=nw
                sm=src
                if nat>1.05: sm=cv2.resize(src,None,fx=1/nat,fy=1/nat,interpolation=cv2.INTER_AREA);T2=T2/nat; T2[:,2]+=.5/nat-.5
                c=cv2.warpAffine(sm,T2,(ww,hh),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
                if f: c=cv2.flip(c,1)
                # retouches faites à la main dans le jeu : là où l'original diffère, on garde l'image du jeu
                lo=cv2.GaussianBlur(cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA),(0,0),3).astype(np.int16); lb=cv2.GaussianBlur(base,(0,0),3).astype(np.int16)
                df=np.abs(lo-lb).max(2).astype(np.float32)
                ins=al>200 if al is not None else np.ones((h,w),bool)
                med=float(np.median(df[ins])); keep=(df>max(26,med*3)).astype(np.float32); keep[~ins]=0; fr=float(keep[ins].mean())
                if fr<.35 and med<14:
                    if al is not None:
                        ca=cv2.resize(al,(ww,hh),interpolation=cv2.INTER_CUBIC); c=clean(c,ca)
                    if fr>0: 
                        kk=cv2.resize(cv2.GaussianBlur(cv2.dilate(keep,np.ones((5,5))),(0,0),2),(ww,hh))[...,None]
                        c=(c*(1-kk)+cv2.resize(base,(ww,hh),interpolation=cv2.INTER_CUBIC)*kk).astype(np.uint8)
                    col=c;info=f'canva x{nw:.2f} ecart {med:.0f} garde {fr*100:.0f}%'
                else: info=f'agrandi (original trop different {med:.0f}/{fr:.2f})'
    out=srto(col if col is not None else base,H,W)
    if al is not None:
        a=cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32); a=cv2.GaussianBlur(a,(0,0),.6)
        a=np.clip((a-128)*1.5+128,0,255); lo=cv2.resize(al,(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32)
        g=cv2.resize((cv2.blur(al.astype(np.float32),(9,9))),(W,H)); soft=((lo>8)&(lo<235)); 
        # halos et fumées (larges zones translucides) : fondu d'origine ; bords francs : contour resserré
        wide=cv2.resize(cv2.erode(((al>12)&(al<235)).astype(np.uint8),np.ones((3,3))).astype(np.float32),(W,H)); wide=np.clip(cv2.GaussianBlur(cv2.dilate(wide,np.ones((7,7))),(0,0),2),0,1)
        a=(a*(1-wide)+lo*wide).astype(np.uint8); out=np.dstack([out,a])
    q=Q.get(n.split('_')[0],84)
    from PIL import Image
    Image.fromarray(out[...,[2,1,0]+([3] if out.shape[2]==4 else [])]).save(O+n+'.webp','WEBP',quality=q,method=5,alpha_quality=90)
    return info,(W,H)

import functools
@functools.lru_cache(2)
def page(p): return cv2.imread('/tmp/hd/pages/'+p+'.jpg')
def natof(p,k):
    im=page(p);H,W=im.shape[:2]
    if W<3000: return 1.0
    if p[0]=='E': return 2160/1088 if im[:, :300].max()<12 else 2160/944
    # page 16:9 : pleine largeur (original 1680 px) ou carre/portrait centre (1264 / 1456 px)
    l=im[300:1800:9,:380:9].max()<14 or im[300:1800:9,:380:9].min()>250
    if k=='pet' or k in('sk','psk'): return 2160/1264
    if k=='mon': return 2160/1264
    return 3840/1680
def run(n):
    k=n.split('_')[0]
    if k=='hero':
        f=RAW+n+'.png'; return one(n,cv2.imread(f),3840/1680) if os.path.exists(f) else one(n)
    b=M.get(n)
    if b and b['inl']>=15:
        # petite zone autour de la correspondance : plus rapide et sans ambiguite
        im=page(b['page']);T=np.array(b['T']);w=cv2.imread(A+n+'.webp',-1);h,ww=w.shape[:2]
        p=[T@np.array([x,y,1]) for x in(0,ww) for y in(0,h)];x0=max(0,int(min(q[0] for q in p))-60);x1=int(max(q[0] for q in p))+60;y0=max(0,int(min(q[1] for q in p))-60);y1=int(max(q[1] for q in p))+60
        return one(n,im[y0:y1,x0:x1],natof(b['page'],k))
    return one(n)
if __name__=='__main__':
    names=[os.path.basename(f)[:-5] for f in sorted(glob.glob(A+'*.webp'))]
    pat=re.compile(sys.argv[1]);force=len(sys.argv)>2
    L=[n for n in names if pat.search(n) and target(n,1,1) and n.split('_')[0] in Q and not n.endswith('_atlas')]
    L.sort(key=lambda n:(M.get(n) or {'page':''})['page'])
    for n in L:
        if os.path.exists(O+n+'.webp') and not force: continue
        t=time.time()
        try: r=run(n)
        except Exception as e: r='ERREUR %r'%e
        print(n,r,'%.1fs'%(time.time()-t),flush=True)
