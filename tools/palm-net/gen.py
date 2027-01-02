# invented palms: creases drawn on invented skin in the common frame of palm-lines.js (x -0.5..0.62, y -0.12..1.08). No photo of anybody is used.
import numpy as np, cv2
W,H=192,208; Z=2; K=W/1.12
R=np.random.default_rng
def px(P,z=Z): P=np.asarray(P,float); return np.stack([(P[:,0]+.5)*K*z,(P[:,1]+.12)*K*z],1)
def spl(P,n=90):
    P=np.asarray(P,float); E=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); o=[]; m=max(4,n//(len(P)-1))
    for i in range(1,len(P)):
        t=np.linspace(0,1,m,endpoint=i==len(P)-1)[:,None]; a,b,c,d=E[i-1],E[i],E[i+1],E[i+2]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.vstack(o)
def wob(r,C,a):
    n=len(C); t=np.linspace(0,1,n); d=sum(r.normal(0,a/(k+1))*np.sin(np.pi*(k+1)*t+r.uniform(0,6)) for k in range(4)); g=np.gradient(C,axis=0); g/=np.linalg.norm(g,axis=1)[:,None]+1e-9; return C+np.stack([-g[:,1],g[:,0]],1)*d[:,None]
def part(C,a,b): n=len(C); return C[int(a*(n-1)):max(int(a*(n-1))+4,int(b*(n-1))+1)]
def stroke(A,C,w,dark,r,rough=.35,chain=False):
    # a dark furrow of changing width and depth; drawn as the minimum over short pieces
    P=px(C); n=len(P); t=np.linspace(0,1,n); m=1+rough*sum(r.normal(0,.5)*np.sin(2*np.pi*f*t+r.uniform(0,6)) for f in (1,2.3,5,11)); m=np.clip(m,.15,1.9); tap=np.clip(np.minimum(t,1-t)*r.uniform(5,14)+r.uniform(.1,.5),0,1); m=m*tap
    for i in range(0,n-1):
        L=np.zeros(0); v=float(dark*min(1.15,.45+.55*m[i])); th=max(1,int(round(w*(.6+.4*m[i])))); q=(P[i:i+2]*8).astype(int); cv2.line(A,tuple(int(x) for x in q[0]),tuple(int(x) for x in q[1]),v,th,cv2.LINE_AA,3)
def layer(shape): return np.zeros(shape,np.float32)
def noise(r,h,w,s):
    a=r.normal(0,1,(max(2,int(h/s)+2),max(2,int(w/s)+2))).astype(np.float32); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC); return (a-a.mean())/(a.std()+1e-6)
def j(r,P,s): return [[p[0]+r.normal(0,s),p[1]+r.normal(0,s)] for p in P]
def bad(L):
    # the head line never lies above the heart line
    a,b=L['heart'][0],L['head'][0]; i=np.argsort(a[:,0]); q=b[b[:,0]>a[:,0].min()]; return len(q)>0 and (q[:,1]-np.interp(q[:,0],a[i,0],a[i,1])).min()<.045
def palm(seed):
    for k in range(40):
        o=_palm(seed+k*10**7)
        if o: return o
def _palm(seed):
    r=R(seed); h,w=H*Z,W*Z; u=r.uniform
    # ---- the five lines
    L={}
    # start of life and head, together or apart
    s=np.array([-.36+r.normal(0,.03),.15+r.normal(0,.035)]); gap=0 if r.random()<.62 else u(.01,.07)
    bow=r.normal(0,.045); base=u(-.2,.06); yb=u(.84,.97)
    life=spl([s,[-.17+bow*.5+r.normal(0,.015),.215+r.normal(0,.02)],[-.07+bow,.42],[-.02+bow*1.1,.64+r.normal(0,.02)],[base*.5+bow*.6-.03,(.64+yb)/2+.06],[base,yb]]); life=wob(r,life,.006); a,b=0,(1 if r.random()<.55 else u(.5,1)); L['life']=[part(life,a,b)]
    if b<.9 and r.random()<.6:   # the line stops and another takes over beside it
        k=int(max(.35,b-u(.05,.22))*(len(life)-1)); off=u(.02,.075); tail=life[k:].copy(); f=np.clip(np.linspace(0,1,len(tail))*2.5,0,1); tail[:,0]+=off*(1-.35*np.linspace(0,1,len(tail)))*(.5+.5*f); L['life'].append(tail)
    d=r.choice(3,p=[.45,.35,.2]); e=[[.24+r.normal(0,.05),.6+r.normal(0,.06)],[.38+r.normal(0,.05),.44+r.normal(0,.05)],[.3+r.normal(0,.06),.52+r.normal(0,.05)]][d]
    hs=s+[r.normal(0,.008),-gap+r.normal(0,.006)]; m1=[-.1+r.normal(0,.02),.215-gap*.6+r.normal(0,.022)]; m2=[.07+r.normal(0,.02),(.31 if d!=1 else .285)-gap*.3+r.normal(0,.025)]; m3=[(m2[0]+e[0])/2+(.02 if d==0 else 0)+r.normal(0,.012),(m2[1]+e[1])/2-(.03 if d==0 else .005)+r.normal(0,.012)]
    head=wob(r,spl([hs,[(hs[0]+m1[0])/2+.0,(hs[1]+m1[1])/2-.012],m1,m2,m3,e]),.006); L['head']=[part(head,0,u(.55,1))]
    if r.random()<.25: q=part(head,0,1); k=int(u(.5,.75)*len(q)); p0=q[k]; L['head_f']=[wob(r,spl([p0,p0+[u(.05,.1),u(.02,.07)],p0+[u(.13,.24),u(.04,.2)]]),.004)]
    q=r.choice(4,p=[.3,.28,.24,.18]); y0=.37+r.normal(0,.05); E=[[-.03,.03],[-.2,.06],[-.06,.1],[.04,.13]][q]; E=[E[0]+r.normal(0,.03),E[1]+r.normal(0,.025)]; xs=u(.45,.52)
    heart=wob(r,spl([[xs,y0+.01],[.33,y0-.055+r.normal(0,.015)],[.19,y0-.125+r.normal(0,.018)],[(E[0]+.19)/2+.01,(E[1]+y0-.125)/2+.035+r.normal(0,.012)],E]),.006); L['heart']=[part(heart,0,u(.82,1))]
    if r.random()<.35: p0=heart[int(u(.55,.85)*(len(heart)-1))]; L['heart_f']=[wob(r,spl([p0,p0+[-u(.04,.08),-u(0,.05)],p0+[-u(.1,.2),-u(-.01,.1)]]),.004)]
    if r.random()<.62:
        st=[[.05,.95],[.24,.88],[-.02,.8],[.03,.6]][r.choice(4,p=[.4,.25,.2,.15])]; st=[st[0]+r.normal(0,.035),st[1]+r.normal(0,.05)]; tp=[u(-.05,.06),u(.05,.16)]; f=wob(r,spl([st,[(st[0]*.6+tp[0]*.4)+r.normal(0,.02),st[1]*.6+tp[1]*.4],[(st[0]*.25+tp[0]*.75)+r.normal(0,.018),st[1]*.3+tp[1]*.7],tp]),.007); a=0 if r.random()<.6 else u(0,.4); L['fate']=[part(f,a,1 if r.random()<.5 else u(max(.45,a+.25),1))]
        if r.random()<.25: k=u(.4,.7); q=L['fate'][0]; c=part(q,k-.08,1)+[u(.012,.035)*r.choice([-1,1]),0]; L['fate']=[part(q,0,k),c]
    if r.random()<.45: x=.19+r.normal(0,.025); f=wob(r,spl([[x+r.normal(0,.05),u(.45,.8)],[x+r.normal(0,.02),.4],[x-.01+r.normal(0,.015),u(.09,.17)]]),.006); L['sun']=[part(f,0 if r.random()<.6 else u(0,.5),1)]
    if bad(L): return None
    # ---- skin
    A=layer((h,w)); strong=u(.5,1.25); wd=u(1.6,4.6)
    for _ in range(int(u(20,230))):   # fine lines everywhere
        c=[u(-.45,.55),u(-.05,1.02)]; an=u(0,np.pi); ln=u(.02,.16); dx=np.array([np.cos(an),np.sin(an)])*ln; P=spl([c-dx/2,c+r.normal(0,.008,2),c+dx/2],14); stroke(A,P,u(.8,1.8),u(.04,.3)*strong,r,.5)
    for g in range(int(u(0,4))):      # bundles of nearly parallel lines (thumb ball, outer side, under the fingers)
        c=np.array([[-.25,.45],[.33,.75],[.1,.05],[-.05,.95]][r.integers(4)])+r.normal(0,.05,2); an=u(0,np.pi)
        for _ in range(int(u(4,16))): dx=np.array([np.cos(an+r.normal(0,.1)),np.sin(an+r.normal(0,.1))])*u(.06,.25); o=c+np.array([-np.sin(an),np.cos(an)])*r.normal(0,.09); stroke(A,wob(r,spl([o-dx/2,o+r.normal(0,.01,2),o+dx/2],24),.004),u(.9,2.2),u(.06,.38)*strong,r,.5)
    for _ in range(int(u(0,7))):      # single stronger lines that are none of the five
        c=np.array([u(-.3,.45),u(.05,.9)]); an=u(0,np.pi); dx=np.array([np.cos(an),np.sin(an)])*u(.1,.34); stroke(A,wob(r,spl([c-dx/2,c+r.normal(0,.02,2),c+dx/2],40),.006),u(1.2,3)*.9,u(.2,.62)*strong,r,.5)
    if r.random()<.4: stroke(A,wob(r,spl([[.02+r.normal(0,.04),.85],[.2,.6],[.36+r.normal(0,.04),.3]]),.008),u(1,2.6),u(.2,.6)*strong,r,.5)      # health line
    if r.random()<.35: stroke(A,wob(r,spl([[-.1,.03],[.05,.1+r.normal(0,.02)],[.2,.1],[.3,.06]]),.006),u(1,2.2),u(.2,.55)*strong,r,.6)              # girdle
    for _ in range(int(u(0,4))): o=u(.04,.13); stroke(A,wob(r,part(life,u(0,.4),u(.5,1))-[o,0],.005),u(1,2.4),u(.12,.5)*strong,r,.5)                  # beside the life line
    for _ in range(int(u(0,4))): y=u(.14,.33); stroke(A,spl([[.56,y],[.5,y+.005],[u(.4,.47),y+r.normal(0,.01)]],20),u(1.2,2.8),u(.3,.8)*strong,r,.3)   # marriage lines
    for x,y in ((-.25,.0),(0,-.03),(.21,.03),(.42,.15)):                                                                                             # creases at the finger roots
        for _ in range(int(u(1,4))): dy=r.normal(0,.014); stroke(A,wob(r,spl([[x-.1,y-.01+dy],[x,y+.008+dy],[x+.1,y+.0+dy]],30),.004),u(1.4,3.4),u(.3,.9)*strong,r,.4)
    for _ in range(int(u(0,8))): a=u(-.3,.5); c=np.array([-.5,.34+r.normal(0,.05)]); stroke(A,wob(r,spl([c,c+[.1,a*.1],c+[u(.16,.3),a*.25]],30),.004),u(1,2.6),u(.15,.6)*strong,r,.5)  # thumb fan
    for _ in range(int(u(0,4))): y=u(.95,1.05); stroke(A,wob(r,spl([[-.2,y-.02],[0,y+.01],[.25,y-.01]]),.006),u(1.4,3.4),u(.3,.8)*strong,r,.4)          # wrist
    Y=np.zeros((6,H,W),np.float32)
    for k,i in (('heart',0),('head',1),('life',2),('fate',3),('sun',4)):
        dk=(u(.55,1) if i<3 else u(.28,.85))*strong*(1 if r.random()<.85 else .6); ww=wd*(u(.8,1.2) if i<3 else u(.5,.95)); M=np.zeros((h,w),np.float32)
        for n,C in enumerate(L.get(k,[])+L.get(k+'_f',[])):
            f=.75 if n else 1
            if r.random()<.12: stroke(A,C+[u(.006,.012),u(.003,.008)],ww*.7,dk*.7*f,r,.6)
            stroke(A,C,ww,dk*f,r,u(.15,.5)); cv2.polylines(M,[(px(C)*8).astype(np.int32)],False,1.0,4,cv2.LINE_AA,3)
        Y[i]=np.maximum(Y[i],cv2.resize(M,(W,H),interpolation=cv2.INTER_AREA))
    Y=np.clip(Y*1.6,0,1); Y[5]=Y[:5].max(0)
    blur=u(.5,2.3); F=cv2.GaussianBlur(A,(0,0),blur); wideF=cv2.GaussianBlur(A,(0,0),u(4,9)); S=u(95,205)+noise(r,h,w,u(60,160))*u(3,26)+noise(r,h,w,u(12,40))*u(.5,6); an=u(0,6.28); yy,xx=np.mgrid[0:h,0:w].astype(np.float32); S+=((xx/w-.5)*np.cos(an)+(yy/h-.5)*np.sin(an))*u(0,90)
    ed=cv2.Sobel(F,cv2.CV_32F,1,0,ksize=3)*np.cos(an)+cv2.Sobel(F,cv2.CV_32F,0,1,ksize=3)*np.sin(an)
    I=S*(1-u(.18,.55)*F-u(0,.16)*wideF)+ed*u(-9,9); 
    # the outline of the hand: fingers above, the free space beside
    B=np.ones((h,w),np.float32); pl=[[-.62,.3+u(-.1,.1)],[-.43+u(-.05,.05),.13],[-.36+u(-.04,.04),-.02],[-.35,-.2],[.58,-.2],[.56+u(-.05,.05),.1],[.53+u(-.05,.08),.35],[.47+u(-.05,.08),.75],[.36+u(-.05,.1),1.2],[-.32+u(-.1,.05),1.2],[-.42+u(-.1,.05),.95],[-.62,.75]]; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[px(spl(pl+pl[:1],120)).astype(np.int32)],1)
    for x,y in ((-.12,-.01),(.1,-.01),(.32,.07)):
        if r.random()<.7: cv2.fillPoly(m,[px([[x-u(.01,.04),-.2],[x+u(.01,.06),-.2],[x+.005,y+u(-.05,.02)]]).astype(np.int32)],0)
    m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5); bg=u(0,255)+noise(r,h,w,u(4,80))*u(0,45); I=I*(1-.35*(1-cv2.GaussianBlur(m,(0,0),9))*(u(0,1)))*m+bg*(1-m)
    I=cv2.resize(I,(W,H),interpolation=cv2.INTER_AREA)+r.normal(0,u(.5,7),(H,W))+noise(r,H,W,u(1,2.2))*u(0,5)
    if r.random()<.3: I=cv2.GaussianBlur(I,(0,0),u(.4,1.1))
    I=np.clip(I*u(.8,1.2),0,255)
    Y*=(cv2.resize(m,(W,H))>.3)
    # a little of turning, moving and stretching: the joints are never exact
    a,sc=r.normal(0,4),u(.92,1.09); M=cv2.getRotationMatrix2D((W/2,H/2),a,sc); M[:,2]+=r.normal(0,3.5,2); M[0,1]+=r.normal(0,.03); I=cv2.warpAffine(I.astype(np.float32),M,(W,H),borderMode=cv2.BORDER_REPLICATE); Y=np.stack([cv2.warpAffine(y,M,(W,H)) for y in Y])
    return norm(I),Y.astype(np.float32)
def norm(I):
    I=I.astype(np.float32); b=lambda a,s:cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE); d=I-b(I,6); e=b(d*d,15); return np.clip(d/(np.sqrt(e)+2.5),-4,4)/2
