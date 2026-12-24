"""python3 real.py : finer source pictures for the realistic look. cards2.png (needle by needle conifers, dead spars, a birch, blade by blade grass) and three tiling surfaces
(R height, G tone, B mask): soil with stones, asphalt, rock. All drawn from random numbers here."""
import numpy as np,cv2,math,os
from scipy.spatial import cKDTree
R=np.random.default_rng(11);W,H=1024,2048;S=8
def new():return np.zeros((H,W,4),np.float32)
def ln(im,a,b,c,w):cv2.line(im,(int(a[0]*S),int(a[1]*S)),(int(b[0]*S),int(b[1]*S)),c,max(1,int(w)),cv2.LINE_AA,3)
def pine(seed,width,thin=0.,bare=.0):
    r=np.random.default_rng(seed);im=new();cx=W/2;top=60+r.random()*40;bot=H-10;lean=r.normal()*22;tx=lambda t:cx+lean*(1-t)+10*math.sin(t*5+seed)
    B=[]
    n=int(235*(1-thin*.5))
    for k in range(n):
        t=((k+r.random())/n)**.92;y=top+30+t*(bot-300-top);L=(26+width*t**.80)*(.55+.55*r.random())*(1 if r.random()>.12 else .45);ph=r.random()*6.2832;B.append((math.sin(ph),t,y,L,math.cos(ph)))
    B.sort(key=lambda b:b[0])
    for i in range(40):t0,t1=i/40,(i+1)/40;ln(im,(tx(t0),top+t0*(bot-top)),(tx(t1),top+t1*(bot-top)),(.40,.42,.02,1),4+26*t1)
    for z,t,y,L,cs in B:
        x0=tx((y-top)/(bot-top));ex=L*cs;fore=abs(z)*L*.30*z;droop=.16+.30*t;depth=(z+1)/2;dead=r.random()<bare
        P=[(x0+ex*u,y+L*(droop*u*u-.10*u)+fore*u) for u in np.linspace(0,1,9)]
        for a,b,i in zip(P,P[1:],range(8)):ln(im,a,b,(.4,.22+.2*depth,.02,1),5-4*i/8)
        if dead:continue
        m=int(9+L/9)
        for j in range(m):
            u=(j+r.random())/m
            if u<.10:continue
            q=u*8;i=min(7,int(q));f=q-i;px,py=P[i][0]*(1-f)+P[i+1][0]*f,P[i][1]*(1-f)+P[i+1][1]*f;tw=(24+34*(1-u)+14*t)*(.6+.7*r.random());sg=1 if cs>0 else -1;side=1 if r.random()<.5 else -1
            dx,dy=sg*tw*.62*(.5+.7*abs(cs))+side*tw*.34*(1-abs(cs)),tw*(.42+.32*r.random())
            lit=np.clip(.50-.42*(px-cx)/(width+60)-.10*z+.10*r.normal(),0,1);ao=np.clip(.10+.50*depth+.42*u-.10*t+.08*r.normal(),.04,1)
            for h in range(9):
                v=h/9;nx,ny=px+dx*v,py+dy*v*v+tw*.04*v;le=(15+9*r.random())*(1-.45*v)
                for s2 in (-1,1):
                    an=math.atan2(dy,dx)+s2*(.65+.3*r.random());g=np.clip(ao+.16*(1 if ny<py+dy*.4 else 0)*r.random(),.04,1);ln(im,(nx,ny),(nx+le*math.cos(an),ny+le*math.sin(an)+3),(lit,g,np.clip(u*u*.8*(.5+.5*v),0,1),1),2 if r.random()<.75 else 3)
    return im
def dead(seed):return pine(seed,185,.45,.985)
def birch(seed):
    r=np.random.default_rng(seed);im=new();tips=[]
    def br(x,y,a,l,w,d):
        n=5;ps=[(x,y)]
        for i in range(n):a+=r.normal()*.10;x+=l/n*math.sin(a);y-=l/n*math.cos(a);ps.append((x,y));ln(im,ps[-2],ps[-1],(.62,.62,.05,1),w*(1-.4*i/n))
        if d==0:tips.append((x,y,a));return
        for i in range(3):
            q=ps[2+min(3,i+1)];br(q[0],q[1],a*.75+(r.random()-.5)*1.45,l*(.56+.18*r.random()),w*.50,d-1)
        tips.append((x,y,a))
    br(W/2,H-6,r.normal()*.05,820,30,4);T=np.array([(t[0],t[1]) for t in tips]);c=T.mean(0);e=np.abs(T-c).max(0)+40;leaf=[]
    for x,y,a in tips:
        for _ in range(30):leaf.append((x+r.normal()*34,y+r.normal()*30,r.random()))
    leaf.sort(key=lambda q:q[2])
    for x,y,z in leaf:
        if not(8<x<W-8 and y>8):continue
        lit=np.clip(.5-.45*(x-c[0])/e[0]+.12*r.normal(),0,1);ao=np.clip(.22+.55*z-.22*(y-c[1])/e[1]+.08*r.normal(),.05,1);cv2.ellipse(im,(int(x*S),int(y*S)),(int((6+4*r.random())*S),int((3+2*r.random())*S)),r.random()*180,0,360,(lit,ao,z*z,1),-1,cv2.LINE_AA,3)
    return im
def grass(seed,heads):
    r=np.random.default_rng(seed);im=new()
    for i in range(420):
        x=90+r.random()*(W-180);k=1-abs(x-W/2)/(W/2);h=(560+1080*r.random()**1.3)*(.45+.55*k);bend=(x-W/2)*.42+r.normal()*150;n=12;P=[(x+bend*t**2.1,H-3-h*t*(1-.13*(bend/300)**2*t)) for t in np.linspace(0,1,n+1)];sh=.22+.78*i/420;w0=3+5*r.random();tone=.35+.5*r.random()
        for j in range(n):ln(im,P[j],P[j+1],(np.clip(tone-.25*(x-W/2)/(W/2),0,1),sh*(.18+.82*j/n),(j/n)**1.4*(.55+.45*r.random()),1),w0*(1-j/(n+1.5)))
        if heads and r.random()<.34 and h>800:
            ex,ey=P[-1];dx,dy=P[-1][0]-P[-3][0],P[-1][1]-P[-3][1];l=math.hypot(dx,dy)+1e-6
            for q in range(26):u=q/26;hx,hy=ex-dx/l*110*u,ey-dy/l*110*u;s2=1 if q%2 else -1;ln(im,(hx,hy),(hx+s2*(7+5*r.random()),hy-13),(.62,sh,1,1),2)
    return im
C=[pine(3,300),pine(8,360),pine(21,245,.2,.12),pine(34,290,.35,.30),birch(5),grass(2,True),grass(7,False),dead(13)]
out=np.zeros((2048,2048,4),np.float32)
for i,s in enumerate(C):
    a=s[...,3:4];rgb=np.where(a>.02,s[...,:3]/np.maximum(a,.02),0);k=(a[...,0]>.4).astype(np.float32);f=rgb.copy();done=k.copy()
    for q in (5,15,45,135,401):
        b=cv2.blur(rgb*k[...,None],(q,q));w=cv2.blur(k,(q,q));m=(done<.5)&(w>1e-4);f[m]=(b/np.maximum(w,1e-4)[...,None])[m];done[m]=1
    t=np.concatenate([f,a],-1);out[(i//4)*1024:(i//4)*1024+1024,(i%4)*512:(i%4)*512+512]=cv2.resize(t,(512,1024),interpolation=cv2.INTER_AREA)
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__))+'/textures/';Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8),'RGBA').save(here+'cards2.webp',quality=86,method=4,exact=True)
v=out[...,:3];p=(np.array([.05,.07,.04])+v[...,2:3]*np.array([.18,.16,.06])+v[...,:1]*v[...,1:2]*np.array([.42,.42,.24]))*out[...,3:]+(1-out[...,3:])*.72;cv2.imwrite('/tmp/m1.jpg',(np.clip(p,0,1)[...,::-1]*255).astype(np.uint8))
# ---- tiling surfaces ----
N=1024
def fb(beta,seed,lo=1,hi=512):
    r=np.random.default_rng(seed);f=np.hypot(*np.meshgrid(np.fft.fftfreq(N)*N,np.fft.rfftfreq(N)*N,indexing='ij'));a=np.where((f>=lo)&(f<=hi),1/np.maximum(f,1)**beta,0);x=np.fft.irfft2(a*np.exp(2j*np.pi*r.random(f.shape)),(N,N));x-=x.mean();return x/x.std()
yy,xx=np.mgrid[:N,:N];ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def stones(n,seed,r0,r1):
    r=np.random.default_rng(seed);p=r.random((n,2))*N;rad=r0+(r1-r0)*r.random(n)**3;ton=r.random(n);w=6*fb(1.6,seed+1,4,60);P=np.concatenate([p+np.array([i,j])*N for i in(-1,0,1) for j in(-1,0,1)]);T=cKDTree(P);d,ix=T.query(np.stack([yy+w,xx+np.roll(w,99,0)],-1).reshape(-1,2),workers=-1);d=d.reshape(N,N);ix=ix.reshape(N,N)%n;q=d/rad[ix];return np.sqrt(np.clip(1-q*q,0,1))*rad[ix]/r1,ton[ix],q<1
def save(n,h,t,m):
    h=(h-np.percentile(h,.2))/(np.percentile(h,99.8)-np.percentile(h,.2));Image.fromarray((np.clip(np.dstack([h,t,m]),0,1)*255).astype(np.uint8)).save(here+n,quality=88,method=4)
h=.55*fb(1.5,1)+.22*fb(.7,2,20);t=.5+.13*fb(1.2,3)+.05*fb(.3,4,60);m=np.zeros((N,N))
for n,s,a,b,k in((5200,5,2,5,.35),(1500,6,3,11,.8),(210,7,7,27,1.6)):
    sh,to,mk=stones(n,s,a,b);h=np.where(mk,h*.4+sh*k*2.4,h);t=np.where(mk,.42+.42*to+.05*fb(.8,s+30,10),t);m=np.maximum(m,mk*1.)
save('soil.webp',h,t,m)
h=.35*fb(1.8,21);t=.5+.05*fb(1.4,22);
for n,s,a,b,k in((26000,25,1.6,3.6,.9),(5200,26,2.2,5,1.2)):sh,to,mk=stones(n,s,a,b);h=np.where(mk,h*.7+sh*k,h);t=np.where(mk,.34+.44*to,t*.92)
w=fb(1.7,28,2,40);c=np.abs(fb(1.9,29,2,90)+.25*w);cr=1-ss(.0,.045,c);cr*=ss(-.2,.7,fb(2,31,1,5));h-=cr*3;t*=1-.75*cr;save('asphalt.webp',h,t,cr)
b1=np.sin((yy/N*2*np.pi*9)+2.4*fb(2.0,41,1,14));h=.9*fb(1.45,42)+.7*b1+.5*np.abs(fb(1.6,43));t=.5+.12*b1+.12*fb(1.1,44)+.05*fb(.3,45,50);c=np.abs(fb(1.7,46,3,80));cr=1-ss(0,.05,c);h-=cr*1.6;t*=1-.45*cr;save('rock.webp',h,t,cr)
print({f:os.path.getsize(here+f)>>10 for f in('cards2.webp','soil.webp','asphalt.webp','rock.webp')})
