
import sys; sys.path.insert(0,'/tmp/net'); import gen,numpy as np,cv2; cv2.setNumThreads(1)
a,b=int(sys.argv[1]),int(sys.argv[2]); X=np.zeros((b-a,208,192),np.int8); Y=np.zeros((b-a,6,104,96),np.uint8); Yf=np.zeros((b-a,6,208,192),np.uint8)
for i in range(a,b):
    I,y=gen.palm(i); X[i-a]=np.clip(I*60,-127,127); Yf[i-a]=np.clip(y*255,0,255)
np.savez_compressed('/tmp/net/d_%d.npz'%a,X=X,Y=Yf)
