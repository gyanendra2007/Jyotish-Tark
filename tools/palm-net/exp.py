import sys; sys.path.insert(0,'/tmp/net'); from train import *; import struct,base64
net=Net(); net.load_state_dict(torch.load('/tmp/net/net.pt')); net.eval(); L=[]
for m in net.modules():
    if isinstance(m,nn.Sequential) and isinstance(m[0],nn.Conv2d): c,b=m[0],m[1]; g=b.weight/torch.sqrt(b.running_var+b.eps); L.append((c.weight*g[:,None,None,None],b.bias-b.running_mean*g,c.stride[0]))
L.append((net.h.weight,net.h.bias,1)); o=bytes([len(L)])
for w,b,s in L:
    o+=bytes([w.shape[1]&255,w.shape[0],w.shape[2],s])
    for i in range(w.shape[0]): z=float(w[i].abs().max())/127 or 1e-9; o+=struct.pack('<ff',z,float(b[i]))+(w[i]/z).round().clamp(-127,127).to(torch.int8).numpy().tobytes()
h=open('tools/palm-net/palm-net.head.js',encoding='utf-8').read().replace('@@',base64.b64encode(o).decode()); open('palm-net.js','w',encoding='utf-8').write(h); print(len(L),len(h),[tuple(w.shape) for w,_,_ in L])
