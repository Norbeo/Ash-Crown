import torch,torch.nn as nn,torch.nn.functional as F,numpy as np
torch.set_num_threads(1)
class V(nn.Module):
    def __init__(s,nf=64,nc=32,up=4):
        super().__init__(); s.up=up
        b=[nn.Conv2d(3,nf,3,1,1),nn.PReLU(nf)]
        for _ in range(nc): b+=[nn.Conv2d(nf,nf,3,1,1),nn.PReLU(nf)]
        b+=[nn.Conv2d(nf,3*up*up,3,1,1)]; s.body=nn.ModuleList(b); s.ps=nn.PixelShuffle(up)
    def forward(s,x):
        o=x
        for l in s.body:o=l(o)
        return s.ps(o)+F.interpolate(x,scale_factor=s.up,mode='nearest')
def load(p='/tmp/hd/gen.pth'):
    d=torch.load(p,map_location='cpu');d=d.get('params',d.get('params_ema',d));n=V();n.load_state_dict(d);return n.eval().to(memory_format=torch.channels_last)
NET=None
@torch.inference_mode()
def up4(rgb):  # uint8 HxWx3 -> x4 uint8
    global NET
    NET=NET or load(); H,W=rgb.shape[:2]; out=np.zeros((H*4,W*4,3),np.uint8); T=256;P=12
    for y in range(0,H,T):
        for x in range(0,W,T):
            y0,x0=max(0,y-P),max(0,x-P);y1,x1=min(H,y+T+P),min(W,x+T+P)
            t=torch.from_numpy(rgb[y0:y1,x0:x1].astype(np.float32)/255).permute(2,0,1)[None].to(memory_format=torch.channels_last)
            o=(NET(t)[0].permute(1,2,0).clamp(0,1).numpy()*255+.5).astype(np.uint8)
            h=min(T,H-y);w=min(T,W-x); out[y*4:(y+h)*4,x*4:(x+w)*4]=o[(y-y0)*4:(y-y0+h)*4,(x-x0)*4:(x-x0+w)*4]
    return out
