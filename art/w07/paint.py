"""Paint helpers shared with art/whitegrass (noise, washes, brush strokes, flaking paint)."""
import os
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
here=os.path.dirname(os.path.abspath(__file__))
W=2048
rng=np.random.default_rng(707)
hexc=lambda h:np.array([int(h[i:i+2],16) for i in (1,3,5)],np.float32)
def noise(h,w,cells,seed,wrapy=False):
    """tileable along x value noise; cells = cells across the width"""
    r=np.random.default_rng(seed); cy=max(2,int(round(cells*h/w))+1)
    g=r.random((cy+3,cells),np.float32); g=np.concatenate([g[:,-2:],g,g[:,:3]],1)
    s=w/cells; X=(np.arange(w)+.5)/s+1.5; Y=(np.arange(h)+.5)/s+.5
    mx,my=np.meshgrid(X.astype(np.float32),Y.astype(np.float32))
    return cv2.remap(g,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
def fbm(h,w,cells,seed,oct=4,gain=.55):
    v=0;a=1;t=0
    for i in range(oct): v=v+a*noise(h,w,min(w//2,cells*2**i),seed+i*17); t+=a; a*=gain
    v=v/t; lo,hi=np.percentile(v,[1,99]); return np.clip((v-lo)/(hi-lo),0,1)
def sstep(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ramp(v,cols,soft=.16):
    """stepped palette with soft boundaries and the darker pooled edge of a watercolour wash"""
    n=len(cols); C=np.stack([hexc(c) for c in cols]); x=np.clip(v,0,.9999)*(n-1); i=np.floor(x).astype(int); f=x-i
    f=sstep(.5-soft,.5+soft,f)[...,None]; img=C[i]*(1-f)+C[np.minimum(i+1,n-1)]*f
    edge=np.exp(-((x-np.floor(x)-.5)/.10)**2)[...,None]; return img*(1-.05*edge)
def mixc(img,col,m): m=np.clip(m,0,1)[...,None]; return img*(1-m)+(hexc(col) if isinstance(col,str) else col)*m
def wrapdraw(img,fn,x,ext):
    w=img.shape[1]
    for o in (0,-w,w):
        if x+o+ext>0 and x+o-ext<w: fn(o)
def strokes(img,n,length,width,ang=0,spread=.5,val=9,seed=1,mask=None,alpha=.55):
    """short loaded-brush dabs that pick up the colour below them"""
    r=np.random.default_rng(seed); h,w=img.shape[:2]; lay=img.copy(); src=cv2.GaussianBlur(img,(0,0),2)
    for _ in range(n):
        x,y=r.random()*w,r.random()*h
        if mask is not None and r.random()>mask[int(y),int(x)]: continue
        a=ang+r.normal()*spread; L=length*(.4+r.random()); B=width*(.4+r.random()*.9); c=src[int(y),int(x)]+r.normal()*val+r.normal(size=3)*val*.25
        d=np.array([np.cos(a),np.sin(a)]);p=np.array([-d[1],d[0]]); t=np.linspace(-1,1,7); bend=r.normal()*.12
        up=[d*L*k*.5+p*(B*.5*(1-abs(k)**2.6)+bend*L*k*k) for k in t]; dn=[d*L*k*.5-p*(B*.5*(1-abs(k)**3)-bend*L*k*k) for k in t[::-1]]
        poly=np.array(up+dn)+[x,y]
        def f(o): cv2.fillPoly(lay,[np.round((poly+[o,0])*16).astype(np.int32)],[float(v) for v in np.clip(c,0,255)],cv2.LINE_AA,4)
        wrapdraw(img,f,x,L)
    return img*(1-alpha)+lay*alpha
def line(img,pts,col,wid,alpha=1):
    lay=img.copy(); pts=np.array(pts,np.float32)
    for o in (0,-img.shape[1],img.shape[1]): cv2.polylines(lay,[np.round((pts+[o,0])*16).astype(np.int32)],False,[float(v) for v in hexc(col)],max(1,int(wid)),cv2.LINE_AA,4)
    img[:]=img*(1-alpha)+lay*alpha
def crack(img,x,y,a,n,col='#4a4450',hi='#e8dcc6',seed=0,step=12,wid=2):
    r=np.random.default_rng(seed); P=[(x,y)]
    for _ in range(n):
        a+=r.normal()*.55; x+=np.cos(a)*step*(.5+r.random()); y+=np.sin(a)*step*(.5+r.random()); P.append((x,y))
        if r.random()<.10 and n>8: crack(img,x,y,a+r.choice([-1,1])*1.1,n//3,col,hi,seed+int(x),step,max(1,wid-1))
    line(img,[(p[0]+1.5,p[1]+1.5) for p in P],hi,wid,.35); line(img,P,col,wid,.75)
def chips(img,m,under,lip='#fff3dc',shade='#3b3440',depth=2.0):
    """flaked-off layer: lit lower lip, shadow under the upper lip, so it reads as thickness"""
    b=(m>.5).astype(np.float32); s=cv2.GaussianBlur(b,(0,0),1.0); dy=np.roll(s,int(depth),0)-np.roll(s,-int(depth),0)
    img=img*(1-s[...,None])+under*s[...,None]
    img=mixc(img,shade,np.clip(-dy,0,1)*s*.0+np.clip(dy*-1,0,1)*.0)
    inner=np.clip(np.roll(1-s,int(depth*2),0)*s,0,1); outer=np.clip(np.roll(s,int(depth),0)*(1-s),0,1)
    return mixc(mixc(img,shade,inner*.55),lip,outer*.55)
def drips(h,w,n,seed,lo=.2,hi=.9,wid=(3,14)):
    r=np.random.default_rng(seed); m=np.zeros((h,w),np.float32)
    for _ in range(n):
        x=r.integers(0,w); L=int(h*(lo+(hi-lo)*r.random()**1.6)); y0=int(r.random()**2*h*.3); b=r.integers(*wid); ys=np.arange(y0,min(h,y0+L))
        k=(1-(ys-y0)/L)**.8*(.35+.65*r.random()); xx=(np.arange(-b,b+1)); prof=np.exp(-(xx/(b*.45))**2)
        for j,dx in enumerate(xx): m[ys,(x+dx)%w]=np.maximum(m[ys,(x+dx)%w],k*prof[j])
    return m

