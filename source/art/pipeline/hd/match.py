import cv2,glob,os,numpy as np,json,collections,pickle
from concurrent.futures import ThreadPoolExecutor
cv2.setNumThreads(2)
A='/home/claude/ash-crown/source/assets/'
sift=cv2.SIFT_create(nfeatures=6000,contrastThreshold=.02)
P=[];D=[];O=[]
for f in sorted(glob.glob('pages/*.jpg')):
    im=cv2.imread(f,0); s=1920/max(im.shape); im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    k,d=sift.detectAndCompute(cv2.createCLAHE(3,(8,8)).apply(im),None)
    if d is None: continue
    P.append(os.path.basename(f)[:-4]); O.append((np.float32([q.pt for q in k])/s)); D.append(d.astype(np.uint8))
own=np.concatenate([np.full(len(d),i) for i,d in enumerate(D)]);pts=np.concatenate(O);D=np.concatenate(D)
print('desc',D.shape,flush=True)
fl=cv2.FlannBasedMatcher(dict(algorithm=1,trees=4),dict(checks=48)); fl.add([D.astype(np.float32)]); fl.train()
res={}
s2=cv2.SIFT_create(nfeatures=1500,contrastThreshold=.02)
for f in sorted(glob.glob(A+'*.webp')):
    n=os.path.basename(f)[:-5]
    if n.split('_')[0] in('hx','mx','px') or n in('ui_atlas','it_atlas'): continue
    im=cv2.imread(f,-1)
    if im is None: continue
    if im.ndim==3 and im.shape[2]==4:
        a=im[...,3:]/255.; g=cv2.cvtColor((im[...,:3]*a).astype(np.uint8),6); m=(im[...,3]>200).astype(np.uint8)
    else: g=cv2.cvtColor(im,6) if im.ndim==3 else im; m=None
    best=None
    for flip in(0,1):
        gg=cv2.flip(g,1) if flip else g; mm=cv2.flip(m,1) if flip and m is not None else m
        k,d=s2.detectAndCompute(cv2.createCLAHE(3,(8,8)).apply(gg),mm)
        if d is None or len(k)<8: continue
        M=fl.knnMatch(d.astype(np.float32),k=2)
        q=np.float32([x.pt for x in k]); by=collections.defaultdict(list)
        for a in M:
            for b in a: by[own[b.trainIdx]].append((b.queryIdx,b.trainIdx))
        for pg,l in sorted(by.items(),key=lambda t:-len(t[1]))[:5]:
            if len(l)<8: continue
            T,inl=cv2.estimateAffinePartial2D(q[[a for a,_ in l]],pts[[b for _,b in l]],ransacReprojThreshold=6,maxIters=4000)
            if T is None: continue
            c=int(inl.sum()); sc=float(np.hypot(T[0,0],T[0,1])); rot=float(np.degrees(np.arctan2(T[1,0],T[0,0])))
            if abs(rot)>4 or sc<.3: continue
            if best is None or c>best['inl']: best=dict(page=P[pg],inl=c,of=len(k),sc=sc,rot=rot,flip=flip,T=T.tolist())
    res[n]=best
json.dump(res,open('match.json','w'))
c=collections.defaultdict(lambda:[0,0])
for n,b in res.items(): c[n.split('_')[0]][0 if b and b['inl']>=15 else 1]+=1
print(dict(c))
