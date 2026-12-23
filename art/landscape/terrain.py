"""The valley of road seven: flat where the game walks and drives, swells beyond, then eroded hills and far peaks.
Same extent as the old three rings. World metres, y up, x across, z along the road (the road runs towards -z)."""
import os, ctypes, subprocess, tempfile, math
import numpy as np, cv2
here=os.path.dirname(os.path.abspath(__file__))
CELL=2.; X0,X1,Z0,Z1=-440.,440.,-790.,270.
xs=np.arange(X0,X1+.1,CELL,np.float32); zs=np.arange(Z0,Z1+.1,CELL,np.float32); XX,ZZ=np.meshgrid(xs,zs); NZ,NX=XX.shape
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def vnoise(freq,seed):
    r=np.random.default_rng(seed);w=int((X1-X0)*freq)+5;h=int((Z1-Z0)*freq)+5;g=r.random((h,w),np.float32)
    return cv2.remap(g,((XX-X0)*freq+1.5).astype(np.float32),((ZZ-Z0)*freq+1.5).astype(np.float32),cv2.INTER_CUBIC).clip(0,1)
def ridged(freq,seed,o=6,g=.5):
    v=0;a=1;t=0;w=1.
    for i in range(o): n=(1-np.abs(2*vnoise(freq*2**i,seed+i)-1))**2;v=v+a*n*w;w=np.clip(n*1.6,.25,1);t+=a;a*=g
    return v/t
def fbm(freq,seed,o=5):
    v=sum(.5**i*vnoise(freq*2**i,seed+i) for i in range(o));return v/sum(.5**i for i in range(o))
# ---- where the ground must stay level: everything canStand() allows, the roads, the reservoir, the wind tower
blend=sm(-215,-262,ZZ); left=26*(1-blend)+94*blend; right=42*(1-blend)+116*blend
south=sm(20,70,ZZ); left=left*(1-south)+17*south; right=right*(1-south)+17*south
out=np.maximum(np.where(XX<0,-XX-left,XX-right),0); out=np.maximum(out,np.maximum(-530-ZZ,0)); out=np.maximum(out,np.maximum(ZZ-196,0))
D=cv2.GaussianBlur(out.astype(np.float32),(0,0),5)*(out>0)
swell=sm(0,42,D)*(.35+2.9*fbm(.017,3,3)**1.5)
side=vnoise(.0042,21)
foot=sm(26,150,D)*(5+34*ridged(.0085,31,5,.45)*(.45+.9*side))
# a high range ahead and to the right of the road, lower blue shoulders on the left
bias=.50+.78*sm(-60,330,XX)*sm(80,-380,ZZ)*(.55+.9*vnoise(.0038,45))+.34*sm(-330,-690,ZZ)*(.4+1.1*vnoise(.0045,46))+.20*sm(-60,-360,XX)*sm(-120,-480,ZZ)
warpx=XX+55*(vnoise(.006,41)-.5)
mount=sm(88,265,D)**1.15*bias*(12+84*ridged(.0046,51,6,.46)**1.25)
H=(swell+foot+mount).astype(np.float32); mask=sm(18,70,D).astype(np.float32)
so=os.path.join(tempfile.mkdtemp(),'erode.so');subprocess.check_call(['gcc','-O3','-march=native','-shared','-fPIC','-o',so,here+'/erode.c','-lm'])
lib=ctypes.CDLL(so);fp=np.ctypeslib.ndpointer(np.float32,flags='C');lib.erode.argtypes=[fp,fp,ctypes.c_int,ctypes.c_int,ctypes.c_int,ctypes.c_uint]
H=np.ascontiguousarray(H/CELL);mask=np.ascontiguousarray(mask);lib.erode(H,mask,NX,NZ,130000,77);H=cv2.GaussianBlur(H,(0,0),.55)*mask+H*(1-mask);H*=CELL
H=np.where(out<=0,0,np.maximum(H,0)*sm(0,8,D))
# strata: harder beds leave small steps on steep ground
gz,gx=np.gradient(H,CELL);slope=np.hypot(gx,gz);bed=H+1.6*(vnoise(.03,61)-.5);H=H+sm(.5,1.0,slope)*.55*np.sin(bed*1.15)
gz,gx=np.gradient(H,CELL);slope=np.hypot(gx,gz);Nn=np.dstack([-gx,np.ones_like(H),-gz]);Nn/=np.linalg.norm(Nn,axis=2)[...,None]
# ---- light of the fixed afternoon sun (base: -30,47,19), with the hills' own shadows, and open sky
L=np.array([-30,47,19.]);L/=np.linalg.norm(L)
def march(d,steps,st):
    """largest height excess along direction d"""
    hx,hz=d[0]/math.hypot(d[0],d[2]),d[2]/math.hypot(d[0],d[2]);best=np.full(H.shape,-9.,np.float32);gx_,gz_=np.meshgrid(np.arange(NX,dtype=np.float32),np.arange(NZ,dtype=np.float32));t=st
    for _ in range(steps): s=cv2.remap(H.astype(np.float32),(gx_+hx*t/CELL).astype(np.float32),(gz_+hz*t/CELL).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);best=np.maximum(best,(s-H)/t);t*=1.22
    return best
tan=L[1]/math.hypot(L[0],L[2]);lit=sm(.10,-.06,march(L,22,3.)-tan).astype(np.float32);sun=np.clip(Nn@L,0,1)*lit
ao=np.mean([1-np.sin(np.arctan(np.maximum(march((math.cos(a),0,math.sin(a)),13,4.),0))) for a in np.arange(8)*math.pi/4],0)
curv=cv2.GaussianBlur(H,(0,0),3)-H # hollows positive
# ---- what grows or lies there
n1=fbm(.012,71,4);n2=fbm(.05,81,4)
rock=np.clip(sm(.52,.92,slope+.35*(n2-.5))+.6*sm(46,74,H+16*(n1-.5))*sm(.30,.6,slope),0,1)
snow=sm(66,86,H+22*(n1-.5)+7*(n2-.5))*sm(1.35,.75,slope)
wood=sm(.52,.62,fbm(.021,91,4)+.10*sm(0,3,curv))*sm(6,20,H)*sm(66,44,H)*(1-sm(.6,.9,slope)) # wooded hollows
hexc=lambda h:np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]);mx=lambda a,b,t:a*(1-t[...,None])+b*t[...,None]
C=mx(np.zeros(H.shape+(3,))+hexc('#8c9a55'),hexc('#b4ae62'),sm(.35,.70,n1));C=mx(C,hexc('#6f8a58'),sm(.0,1.6,curv)*.6);C=mx(C,hexc('#a59a78'),sm(40,72,H)*.7);C=mx(C,hexc('#3f5c48'),wood);C=mx(C,mx(np.zeros(H.shape+(3,))+hexc('#8d8583'),hexc('#b39a80'),sm(.4,.65,n2)),rock);C=mx(C,hexc('#f2efe9'),snow)
BAKE=np.dstack([sun,ao**1.2,snow,np.clip(rock,0,1)])
SITES=[] # far trees standing in the wooded parts (drawn as sprites)
r=np.random.default_rng(5);j=r.permutation(NX*NZ)[:60000];jz,jx=np.divmod(j,NX)
for a,b in zip(jz,jx):
    if wood[a,b]>.45 and D[a,b]>46 and D[a,b]<205 and len(SITES)<900: SITES.append((float(xs[b]),float(zs[a]),float(H[a,b])))
if __name__=='__main__':
    print(H.shape,'max',H.max(),'sites',len(SITES))
    v=C*(.25+.95*sun[...,None]+.35*ao[...,None]);cv2.imwrite('/tmp/ter.png',(np.clip(v,0,1)[...,::-1]*255).astype(np.uint8))
