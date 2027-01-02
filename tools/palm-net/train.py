import torch,torch.nn as nn,torch.nn.functional as F,numpy as np,glob,time,sys,cv2
torch.set_num_threads(2); torch.manual_seed(1)
def cb(a,b,k=3,s=1): return nn.Sequential(nn.Conv2d(a,b,k,s,k//2,bias=False),nn.BatchNorm2d(b),nn.ReLU(inplace=True))
class Net(nn.Module):
    def __init__(s,c=(16,32,48,64)):
        super().__init__(); s.a=nn.Sequential(cb(3,c[0],5,2),cb(c[0],c[0])); s.b=nn.Sequential(cb(c[0],c[1],3,2),cb(c[1],c[1])); s.c=nn.Sequential(cb(c[1],c[2],3,2),cb(c[2],c[2])); s.d=nn.Sequential(cb(c[2],c[3],3,2),cb(c[3],c[3]),cb(c[3],c[3]))
        s.e=cb(c[3]+c[2],c[2]); s.f=cb(c[2]+c[1],c[1]); s.g=cb(c[1]+c[0],24); s.h=nn.Conv2d(24,6,1)
    def forward(s,x):
        a=s.a(x);b=s.b(a);c=s.c(b);d=s.d(c); u=lambda x,y:torch.cat([F.interpolate(x,size=y.shape[2:],mode='nearest'),y],1); return s.h(s.g(u(s.f(u(s.e(u(d,c)),b)),a)))
yy,xx=torch.meshgrid(torch.linspace(-1,1,208),torch.linspace(-1,1,192),indexing='ij'); XY=torch.stack([xx,yy])[None]
def inp(I): return torch.cat([I,XY.expand(len(I),-1,-1,-1)],1)
if __name__=='__main__':
    fs=sorted(glob.glob('/tmp/net/d_*.npz')); X=[];Y=[]
    for f in fs: z=np.load(f); X.append(z['X']); y=torch.from_numpy(z['Y']).float(); Y.append(F.max_pool2d(y,2).byte()); del z
    X=torch.from_numpy(np.concatenate(X)); Y=torch.cat(Y); n=len(X); print(n,flush=True); EP=int(sys.argv[1]); B=24; net=Net(); print(sum(p.numel() for p in net.parameters())); st=n//B*EP; op=torch.optim.AdamW(net.parameters(),3e-3,weight_decay=1e-4); sc=torch.optim.lr_scheduler.OneCycleLR(op,4e-3,total_steps=st+1,pct_start=.15); t=time.time(); k=0
    for e in range(EP):
        for i in torch.randperm(n).split(B):
            if len(i)<B: continue
            x=X[i][:,None].float()/60; x=x*(.6+.8*torch.rand(B,1,1,1))+torch.randn_like(x)*.12*torch.rand(B,1,1,1); y=Y[i].float()/255; p=net(inp(x)); w=1+5*y; b=(F.binary_cross_entropy_with_logits(p,y,reduction='none')*w).mean(); q=p.sigmoid(); dc=1-(2*(q*y).sum((2,3))+4)/(q.sum((2,3))+y.sum((2,3))+4); l=b+.35*dc.mean(); op.zero_grad(); l.backward(); op.step(); sc.step(); k+=1
            if k%100==0: print(e,k,st,'%.4f'%l.item(),'%.3f'%dc.mean(0)[:5].tolist()[0],[round(v,2) for v in dc.mean(0).tolist()],int(time.time()-t),flush=True)
        torch.save(net.state_dict(),'/tmp/net/net.pt')
