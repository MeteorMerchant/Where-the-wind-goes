"""python3 atlas.py : relief.c -> the map she drew with pen and watercolour (atlas.webp) and road lines (atlas.json). All shapes generated here; no map data used."""
import numpy as np,cv2,subprocess,json,os,math
try:import cairo
except ImportError:import cairocffi as cairo
os.chdir(os.path.dirname(os.path.abspath(__file__)));T='/tmp/relief_out';os.makedirs(T,exist_ok=True)
subprocess.run('gcc -O3 -march=native -ffast-math relief.c -lm -o /tmp/relief && /tmp/relief '+T,shell=True,check=True)
w,h,S=1200,750,2;W,H=w*S,h*S
F=lambda n:np.fromfile(T+'/%s.f32'%n,np.float32).reshape(h,w)
z,wd,ar=F('h'),F('w'),F('a');r=np.random.default_rng(3)
def noise(s,o=4,seed=1):
    g=np.random.default_rng(seed);a=np.zeros((H,W),np.float32)
    for i in range(o):
        q=max(2,int(s/2**i));a+=cv2.resize(g.random((H//q+4,W//q+4),dtype=np.float32),(W,H),interpolation=cv2.INTER_CUBIC)/2**i
    return (a-a.min())/np.ptp(a)
up=lambda a:cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC);B=lambda a,s:cv2.GaussianBlur(a,(0,0),s);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));hx=lambda c:np.array([int(c[i:i+2],16)for i in(0,2,4)],np.float32)
# --- roads: the cheapest way over the ground
P=dict(xiyuan=(165,490),baicao=(410,382),fork=(612,350),tower=(585,160),hydro=(838,455),bridge=(503,564),town=(545,628),east=(1130,330))
from skimage.graph import route_through_array
gy,gx=np.gradient(B(z,1.5));sl=np.hypot(gx,gy);cost=1+4*(z/z.max())**1.5+(sl/sl.std()*1.1)**2+np.where(wd<3,60,0)+np.clip(6-wd,0,6)*1.0
def road(a,b,free=False):
    c=cost if not free else np.where(wd<3,3,cost);p,_=route_through_array(c,P[a][::-1],P[b][::-1],fully_connected=True,geometric=True);p=np.array(p,np.float32)[:,::-1]
    k=np.hanning(23)[1:-1];k/=k.sum();q=np.stack([np.convolve(np.pad(p[:,i],10,'edge'),k,'valid')for i in(0,1)],1);q[0],q[-1]=P[a],P[b];q=q[::5];m=(np.hypot(*(q-q[0]).T)>7)&(np.hypot(*(q-np.float32(P[b])).T)>7);return np.vstack([np.float32([P[a]]),q[m],np.float32([P[b]])])
R={'walked':[road('xiyuan','baicao')],'today':[road('baicao','bridge')],'north':[road('baicao','fork'),road('fork','tower')],'south':[road('fork','hydro')],'gone':[road('bridge','town',True)],'old':[road('hydro','east',True),road('tower','east',True)]}
R['walked'][0]

# --- hands: a pen line is a ribbon whose width and course wander
rn=np.random.default_rng(11);INK=(.17,.19,.25)
sf=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H);c=cairo.Context(sf);c.set_line_join(cairo.LINE_JOIN_ROUND);c.set_line_cap(cairo.LINE_CAP_ROUND)
def res(p,d):
    p=np.asarray(p,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(2,int(L[-1]/d)+1);t=np.linspace(0,L[-1],n);return np.stack([np.interp(t,L,p[:,k])for k in(0,1)],1)
def wav(n,s):
    m=max(2,int(n/s)+2);return np.interp(np.linspace(0,m-1,n),np.arange(m),rn.normal(size=m))
def pen(p,w=2.2,col=INK,a=.92,wob=1.1,taper=True,close=False):
    p=res(p,4.);n=len(p);p=p+np.stack([wav(n,7),wav(n,7)],1)*wob
    if close:k=min(8,n//3);f=np.linspace(0,1,k)[:,None];p[-k:]=p[-k:]*(1-f)+(p[:1])*f if k>1 else p[-k:]
    t=np.gradient(p,axis=0);t/=np.hypot(*t.T)[:,None]+1e-6;q=np.stack([-t[:,1],t[:,0]],1);ww=w*(.78+.24*wav(n,9))
    if taper:e=np.minimum(np.arange(n),np.arange(n)[::-1]);ww=ww*np.clip(.35+e/4.,0,1)
    ww=np.clip(ww,w*.3,w*1.5)/2;A=np.vstack([p+q*ww[:,None],(p-q*ww[:,None])[::-1]]);c.move_to(*A[0]);[c.line_to(*z)for z in A[1:]];c.close_path();c.set_source_rgba(*col,a);c.fill()
def area(p,col,a=1.):
    c.move_to(*p[0]);[c.line_to(*q)for q in p[1:]];c.close_path();c.set_source_rgba(*col,a);c.fill()
PAPER=(.945,.922,.853);rgb=lambda s:tuple(hx(s)/255)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
D=up(B(wd,2.2));dr=np.full((H,W),255,np.uint8)
for k in('walked','today'):
    for q in R[k]:cv2.polylines(dr,[(q*S).astype(np.int32)],False,0,1)
far=cv2.distanceTransform(dr,cv2.DIST_L2,5);dr[:]=255
for a in R.values():
    for q in a:cv2.polylines(dr,[(q*S).astype(np.int32)],False,0,1)
rdist=cv2.distanceTransform(dr,cv2.DIST_L2,5)
f=(xx-W*.80)/W+(yy-H*.4)/H*.14+(noise(300,4,21)-.5)*.22;known=1-ss(-.05,.06,f);near=1-ss(260,620,far+(noise(200,4,22)-.5)*260)
# --- washes, laid a little off the line, pooled at their edges
def wash(m,col,seed,k):
    m=cv2.remap(m.astype(np.float32),xx+(noise(70,4,seed)-.5)*26+5,yy+(noise(70,4,seed+1)-.5)*26-4,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);b=B(m,1.3);ed=np.clip(b-B(m,9),0,1)*b;bl=noise(170,5,seed+2)*.75+noise(26,3,seed+3)*.25
    v=np.clip(b*(.55+.75*bl)*k+ed*.85*k,0,1)[...,None];return lambda im:im*(1-v)+im*(hx(col)/255)*v
img=np.empty((H,W,3),np.float32);img[:]=np.array(PAPER)*255
gr=np.zeros((H,W),np.float32)
for x in range(0,W,50):gr[:,x:x+2]=1
for y in range(0,H,50):gr[y:y+2]=1
img=img*(1-.15*gr[...,None])+np.array([110,150,160])*.15*gr[...,None]
hgt=up(B(z,9));hn=hgt/hgt.max();land=(D>0).astype(np.float32);tone=known*(.42+.58*near)
img=wash((1-land)*known,'a3cfe2',100,.85)(img);img=wash(ss(-34,-14,-np.abs(D+30))*(1-land)*known*0+ss(0,24,-D)*(1-land)*known,'b5d8e8',110,.40)(img)
img=wash(land*tone*(1-ss(.25,.55,hn)),'dfe3b4',120,.85)(img);img=wash(land*tone*ss(.20,.55,hn),'e6d2a6',130,.80)(img);img=wash(land*tone*ss(.52,.60,noise(330,3,60))*(1-ss(.3,.6,hn)),'f0dea0',140,.55)(img);img=wash(land*tone*ss(.56,.64,noise(260,4,64)),'b9cfa0',150,.62)(img)
# --- coast, and the two broken lines sailors draw along it
def iso(v,mn):
    m=(up(B(wd,2.2))>v).astype(np.uint8);o=[]
    for q in cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]:
        q=q[:,0].astype(float)
        if len(q)<mn:continue
        k=np.hanning(27)[1:-1];k/=k.sum();q=np.stack([np.convolve(np.r_[q[-12:,i],q[:,i],q[:12,i]],k,'valid')for i in(0,1)],1);o.append(q)
    return o
def inside(p,m=10):return (p[:,0]>m)&(p[:,1]>m)&(p[:,0]<W-m)&(p[:,1]<H-m)
def runs(q,ok,mn=6):
    s0=None;o=[]
    for i,k in enumerate(np.r_[ok,False]):
        if k and s0 is None:s0=i
        if not k and s0 is not None:
            if i-s0>mn:o.append(q[s0:i])
            s0=None
    return o
at=lambda a,p:a[np.clip(p[:,1].astype(int),0,H-1),np.clip(p[:,0].astype(int),0,W-1)]
for q in iso(0,60):
    for r1 in runs(q,inside(q)):
        kn=at(known,r1)
        for r2 in runs(r1,kn>.5):pen(r2,3.0,wob=.8,taper=False)
        for r2 in runs(r1,kn<=.5):pen(r2,1.4,(.45,.45,.47),.55,1.2)
for v,gap,al in((-5.5,.42,.75),(-11,.62,.5)):
    for q in iso(v,120):
        for r1 in runs(q,inside(q)&(at(known,q)>.5)):
            n=len(r1);g=np.interp(np.arange(n),np.arange(0,n+60,60),rn.random(len(np.arange(0,n+60,60))))
            for r2 in runs(r1,g>gap,20):pen(r2,1.7,(.28,.52,.66),al,.9)
# --- rivers, followed upstream from their mouths
A2=ar.copy();A2[wd<=0]=0;mo=[]
cand=np.argwhere((wd>0)&(wd<4)&(ar>2600));cand=cand[np.argsort(-ar[cand[:,0],cand[:,1]])]
for y,x in cand:
    if all((x-a)**2+(y-b)**2>45**2 for a,b in mo):mo.append((x,y))
for x,y in mo[:14]:
    p=[(x,y)];seen={(x,y)}
    while True:
        b=max(((A2[j,i],i,j)for i in range(max(0,x-1),min(w,x+2))for j in range(max(0,y-1),min(h,y+2))if(i,j)not in seen and A2[j,i]<A2[y,x]),default=(0,0,0))
        if b[0]<420:break
        x,y=b[1:];p.append((x,y));seen.add((x,y))
    if len(p)<30:continue
    p=np.array(p,float)*S;k=np.hanning(41)[1:-1];k/=k.sum();q=np.stack([np.convolve(np.pad(p[:,i],19,'edge'),k,'valid')for i in(0,1)],1);n=len(q);q=q[::4];kn=at(known,q)>.5
    for r2 in runs(q,kn&inside(q)):pen(r2,3.4,(.30,.56,.71),.85,2.2)
# --- roads of the old edition: two thin lines
for a in R.values():
    for q in a:
        q=res(q*S,6);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None];nrm=np.stack([-t[:,1],t[:,0]],1)
        ok=(at(known,q)>.5)&(at(D,q)>-2)
        for o in(-4,4):
            for r2 in runs(q+nrm*o,ok):pen(r2,1.3,INK,.55,.5,False)
# --- what stands on the ground, far things first
items=[];occ=[]
places={k:np.array(v)*S for k,v in P.items()}
KEEP=[(places['xiyuan'],120,95),(places['baicao'],130,100),(places['bridge'],210,100),(places['town'],130,90),(places['fork'],110,70),(places['tower'],110,110),(places['hydro'],120,90)]
def free(x,y,rx,ry,wide=0):
    if rdist[min(H-1,max(0,int(y-ry*.35))),min(W-1,max(0,int(x)))]<rx*.62+8 or rdist[min(H-1,max(0,int(y))),min(W-1,max(0,int(x)))]<rx*.62+8:return False
    if any(abs(x-k[0][0])<k[1]*.8+rx*.5 and abs(y-ry*.4-k[0][1]+15)<k[2]*.8+ry*.4 for k in KEEP):return False
    return True
dry=lambda x,y,m:0<=x<W and 0<=y<H and D[int(y),int(x)]>m
# summits: highest first, then fill the ranges
pk=[];sm=B(z,5);o=np.argsort(-sm.ravel())[::7]
hq=np.quantile(sm[wd>0],.66)
for i in o:
    y,x=divmod(int(i),w)
    if sm[y,x]<hq:break
    t=np.clip((sm[y,x]-hq)/(sm.max()-hq),0,1);rx=36+64*t**.8;X,Y=x*S+rn.normal()*5,y*S+rx*.55
    if any(abs(X-a)<(rx+b)*.70 and abs(Y-e2)<(rx+b)*.50 for a,e2,b in pk):continue
    if not all(dry(X+u*rx*.8,min(H-1,Y),6)for u in(-1,0,1))or not free(X,Y,rx,rx*1.15) or X<20 or X>W-20 or Y-rx*1.2<14 or Y>H-8:continue
    pk.append((X,Y,rx))
def mount(x,y,r1,k):
    hh=r1*(1.05+.25*rn.random());sx=(rn.random()-.5)*.35*r1;kn=known[int(y),int(x)];col=INK if kn>.5 else(.5,.5,.52);al=.92 if kn>.5 else .5
    L=np.array([(-r1,0),(-r1*.62,-hh*.34),(-r1*.36,-hh*.60),(sx-r1*.10,-hh*.93),(sx,-hh)]);Rr=np.array([(sx,-hh),(sx+r1*.16,-hh*.80),(r1*.34,-hh*.55),(r1*.66,-hh*.27),(r1,0)])
    for a in(L,Rr):a[1:-1]+=rn.normal(size=(3,2))*r1*.045 if len(a)==5 else 0
    L[-1]=Rr[0]=(sx,-hh);o=np.array([x,y]);ri=[(sx,-hh)]
    for u in(.22,.42,.62,.80):ri.append((sx*(1-u)+r1*(.05+.12*(rn.random()-.3)+(.10 if int(u*10)%4 else -.06)),-hh*(1-u)))
    ri=np.array(ri);body=np.vstack([L,Rr[1:]])+o
    low=np.array([(-r1*.55,r1*.10),(r1*.1,r1*.14),(r1*.6,r1*.09)])[::-1]+o;body=np.vstack([body,low]);fade(body,PAPER,1,y-hh,y+r1*.16);st=k;t0=.30+.70*near[int(y),int(x)]
    if kn>.5:
        off=np.array([4,3]);fade(body+off*.6,rgb('dfc793'),.60*t0,y-hh,y+r1*.10);fade(np.vstack([ri,Rr[::-1]])+o+off,rgb('7f8a96'),.52*(.55+.45*t0),y-hh,y+r1*.06)
        if r1>76:cap=np.array([(sx-r1*.24,-hh*.74),(sx-r1*.12,-hh*.66),(sx-r1*.02,-hh*.76),(sx+r1*.08,-hh*.66),(sx+r1*.20,-hh*.74),(sx,-hh)]);area(cap+o,(.985,.98,.965),.95);pen(cap[:5]+o,1.4,col,al*.8,.7)
    pen(L+o,2.7,col,al,1.3);pen(Rr+o,3.3,col,al,1.3);pen(ri+o,1.8,col,al*.85,1.)
    # hatching down the shaded side
    n=int(4+r1/11)
    for j in range(n):
        u=(j+.7+rn.random()*.4)/n*.92;px=np.interp(u,np.linspace(0,1,5),Rr[:,0]);py=np.interp(u,np.linspace(0,1,5),Rr[:,1]);ln2=hh*(.13+.20*u)*(.7+.5*rn.random());a0=np.array([px-r1*.03,py+hh*.05]);
        if a0[1]+ln2>-2:ln2=max(4,-2-a0[1])
        pen(np.array([a0,a0+(-ln2*.42,ln2)])+o,1.35,col,al*.75,.5)
for p in pk:items.append((p[1],mount,(p[0],p[1],p[2],0)))
# firs in the woods, tufts on the plain
def fir(x,y,s,_):
    kn=known[int(y),int(x)];t0=.35+.65*near[int(y),int(x)]
    b=np.array([(-s*.42,0),(0,-s*1.5),(s*.42,0)])+(x,y);area(b,PAPER);area(b+(1.5,1),rgb('6f9a74'),.75*t0);pen([(x,y+s*.22),(x,y)],1.8);pen(np.array([(-s*.44,0),(-s*.16,-s*.55),(-s*.27,-s*.55),(0,-s*1.5)])+(x,y),1.9,wob=.4);pen(np.array([(0,-s*1.5),(s*.27,-s*.55),(s*.16,-s*.55),(s*.44,0),(-s*.44,0)])+(x,y),1.9,wob=.4)
wood=noise(150,3,70);tr=[]
def clear(x,y,r1):return all(abs(x-a)>b*1.0+r1 or y>e2+r1*2.2 or y<e2-b*1.3 for a,e2,b in pk)and all((x-a)**2+((y-b)*1.5)**2>(r1*2.0)**2 for a,b in tr)
for _ in range(26000):
    x,y=rn.random()*W,rn.random()*H
    if x<24 or x>W-24 or y<40 or y>H-14 or known[int(y),int(x)]<.7 or wood[int(y),int(x)]<.60 or not dry(x,y,14)or not free(x,y,17,26)or not clear(x,y,11):continue
    tr.append((x,y));items.append((y,fir,(x,y,15+7*rn.random(),0)))
def tuft(x,y,s,_):
    for a in(-.5,0,.45):pen([(x+a*5,y),(x+a*s,y-s*(1-abs(a)*.4))],1.4,(.42,.45,.28),.75,.3)
tf=[]
for _ in range(5000):
    x,y=rn.random()*W,rn.random()*H
    if x<24 or x>W-24 or y<30 or y>H-14 or known[int(y),int(x)]<.7 or not dry(x,y,12)or not free(x,y,10,10)or not clear(x,y,9)or any((x-a)**2+(y-b)**2<62**2 for a,b in tf):continue
    tf.append((x,y));items.append((y,tuft,(x,y,11,0)))
# --- landmarks
def fade(p,col,a,y0,y1):
    g=cairo.LinearGradient(0,y0,0,y1);g.add_color_stop_rgba(0,*col,a);g.add_color_stop_rgba(.55,*col,a);g.add_color_stop_rgba(1,*col,0);c.move_to(*p[0]);[c.line_to(*q)for q in p[1:]];c.close_path();c.set_source(g);c.fill()
def poly(p,o,fill=None,al=.8,wd2=2.4,cl=True):
    p=np.array(p,float)+o
    if fill:area(p,PAPER);area(p+(2,1.5),rgb(fill),al)
    pen(np.vstack([p,p[:1]])if cl else p,wd2,wob=.6)
def shed(x,y,*_):
    o=(x-4,y-14);poly([(-58,0),(-48,-54),(52,-44),(58,0)],o,'b9b2a4',.9);poly([(-44,0),(-40,-34),(-12,-32),(-12,0)],o,'5d6470',.85,1.8);poly([(-4,0),(-4,-31),(22,-29),(22,0)],o,'5d6470',.85,1.8);poly([(30,0),(30,-28),(48,-26),(50,0)],o,'5d6470',.85,1.8)
    for a,b,q in((-30,-62,9),(-10,-60,6),(18,-54,10)):t=np.linspace(0,6.3,8);poly(np.stack([a+q*np.cos(t),b+q*.7*np.sin(t)],1),o,'c9bda3',.9,1.8)
def shop(x,y,*_):
    o=(x+4,y-14);poly([(-50,0),(-50,-34),(30,-34),(30,0)],o,'e6d6ae',.95);poly([(-58,-32),(-40,-60),(42,-60),(36,-32)],o,'c0523f',.8);poly([(-38,0),(-38,-24),(-8,-24),(-8,0)],o,'66717a',.85,1.8);poly([(4,-9),(4,-24),(20,-24),(20,-9)],o,'f1cf5b',.95,1.6);pen(np.array([(48,0),(48,-66)])+o,2.4);poly([(36,-66),(36,-84),(66,-84),(66,-66)],o,'5b9a88',.85,1.8)
def viaduct(x,y,*_):
    o=np.array([x+62,y+2.]);T=-46
    for a,b,n in((-98,-6,4),(48,98,2)):
        area(np.array([(a,T),(b,T),(b,T+13),(a,T+13)])+o,PAPER);area(np.array([(a,T),(b,T),(b,T+13),(a,T+13)])+o+(1,1),rgb('c4b093'),.95);q=(b-a)/n
        for j in range(n+1):
            X=a+j*q;
            if j==n and b<0:continue
            area(np.array([(X-4,T+10),(X+4,T+10),(X+5,20),(X-5,20)])+o,rgb('c4b093'),1);pen(np.array([(X-4,T+13),(X-5,20)])+o,1.9,wob=.4);pen(np.array([(X+4,T+13),(X+5,20)])+o,1.9,wob=.4)
        for j in range(n if b>0 else n-1):t=np.linspace(math.pi,0,9);pen(np.stack([a+(j+.5)*q+(q/2-4)*np.cos(t),T+25-12*np.sin(t)],1)+o,1.9,wob=.3)
        pen(np.array([(a,T),(b,T)])+o,2.8);pen(np.array([(a,T+13),(b-(4 if b<0 else 0),T+13)])+o,1.8)
    pen(np.array([(-6,T),(-10,T+5),(-5,T+9),(-13,T+17)])+o,2.4);pen(np.array([(48,T),(53,T+5),(48,T+9),(56,T+15)])+o,2.4)
    for j in range(3):poly([(-84+j*25,T-3),(-84+j*25,T-18),(-62+j*25,T-18),(-62+j*25,T-3)],o,'c0523f',.88,1.9);pen(np.array([(-80+j*25,T-11),(-66+j*25,T-11)])+o,2.,rgb('f6ead0'))
    for a in(14,30):poly([(a,14),(a+6,6),(a+13,16)],o,'c4b093',.95,1.7)
def town(x,y,*_):
    for a,b,s,co in((-34,-2,1.,'d9a58c'),(2,-12,1.15,'d8c79c'),(36,2,.95,'a9b7ad')):
        o=(x+a+24,y+b+22);poly([(-15*s,0),(-15*s,-20*s),(15*s,-20*s),(15*s,0)],o,'efe3c6',.9,2.);poly([(-19*s,-19*s),(0,-37*s),(19*s,-19*s)],o,co,.95,2.);pen(np.array([(-5*s,-12*s),(5*s,-12*s)])+o,2.)
    for j in range(3):t=np.linspace(0,1,14);pen(np.stack([x-36+j*9+t*(112-j*16),y+24+j*8+3*np.sin(t*19)],1),2.,(.28,.52,.66),.85,.4)
def tower(x,y,*_):
    o=(x,y-8);poly([(-13,0),(-6,-66),(6,-66),(13,0)],o,'c9c3b4',.9);pen(np.array([(-10,-22),(8,-40)])+o,1.6);pen(np.array([(10,-22),(-8,-40)])+o,1.6)
    for an in(-1.9,.25,2.3):v=np.array([math.cos(an),math.sin(an)]);n2=np.array([-v[1],v[0]]);h0=np.array([0,-70.]);poly([h0,h0+v*22+n2*6,h0+v*50,h0+v*20-n2*2],o,'e8dfc8',.95,2.)
    t=np.linspace(0,6.3,9);poly(np.stack([4*np.cos(t),-70+4*np.sin(t)],1),o,'c0523f',.95,1.8)
def gauge(x,y,*_):
    o=(x-2,y-14);poly([(-26,0),(-26,-30),(20,-30),(20,0)],o,'cfd8d3',.95);poly([(-32,-29),(-3,-48),(26,-29)],o,'5f8fa8',.85);poly([(-10,0),(-10,-18),(4,-18),(4,0)],o,'66717a',.8,1.6);poly([(36,16),(36,-46),(47,-46),(47,16)],o,'f6f0df',.95,2.)
    for j in range(6):pen(np.array([(36,-38+j*10),(42 if j%2 else 45,-38+j*10)])+o,1.8,(.75,.25,.2)if j<2 else INK)
def post(x,y,*_):
    o=(x+6,y-10);pen(np.array([(0,0),(0,-58)])+o,3.4);poly([(0,-56),(38,-56),(48,-48),(38,-40),(0,-40)],o,'e9dcb6',.95,2.);poly([(0,-36),(-32,-36),(-42,-29),(-32,-22),(0,-22)],o,'d8c79c',.95,2.)
for k,g in dict(xiyuan=shed,baicao=shop,bridge=viaduct,town=town,tower=tower,hydro=gauge,fork=post).items():items.append((places[k][1]+(-60 if k=='bridge'else 0),g,tuple(places[k])))
for _,g,a in sorted(items,key=lambda t:t[0]):g(*a)
# cloud wall coming from the north-west
def cloud(x,y,s):
    p=[]
    for a,b,q in((-70,0,26),(-44,-26,30),(-4,-42,36),(42,-28,30),(72,0,26)):t=np.linspace(math.pi*.95+(a/160),math.pi*2.02+(a/160),12);p+=[(x+(a+q*math.cos(k))*s,y+(b+q*math.sin(k))*s)for k in t]
    p=np.array(p);area(p,PAPER);area(p+(4,4),rgb('7f93ad'),.75);pen(np.vstack([p,p[:1]]),3.2,wob=.8)
    for j in range(7):a=x+(-62+j*20)*s;pen([(a,y+(12+6*(j%2))*s),(a-11*s,y+(38+8*(j%2))*s)],1.9,(.25,.38,.52),.85,.4)
cloud(760,105,.9);cloud(900,130,.66)
# compass, and a question where nothing is known
def comp(x,y,r1):
    for k in range(4):
        a=k*math.pi/2;v=np.array([math.sin(a),-math.cos(a)]);q=np.array([-v[1],v[0]]);L=r1*(1.25 if k==0 else .85);o=np.array([x,y],float);t=[o+v*L,o+(v+q)*r1*.17,o,o+(v-q)*r1*.17];area(np.array([t[0],t[1],t[2]]),INK if k else(.75,.25,.2),.85);pen(np.vstack([t,t[:1]]),1.8,wob=.4)
comp(2215,880,58)
buf=np.ndarray((H,W,4),np.uint8,sf.get_data()).astype(np.float32);al=buf[...,3:]/255;tooth=(.90+.18*(noise(4,2,80)[...,None]-.3));al2=np.clip(al*tooth,0,1);prem=buf[...,2::-1]*tooth;img=img*(1-al2)+np.minimum(prem,255*al2)
# --- the sheet itself: folds, a coffee ring, tooth
fo=np.zeros((H,W),np.float32)
for x in(W//3,2*W//3):v=xx-x+np.sin(yy/140)*1.4;fo+=.09*np.exp(-np.abs(v)/1.4)*np.sign(v+.3)+.030*np.exp(-np.abs(v)/30)*np.sign(v)
v=yy-H/2+np.sin(xx/170)*1.4;fo+=.09*np.exp(-np.abs(v)/1.4)*np.sign(v+.3)+.030*np.exp(-np.abs(v)/30)*np.sign(v);img*=1-fo[...,None]
q=np.hypot(xx-2080,yy-215)-92+(noise(60,3,90)-.5)*8;ring=(np.exp(-np.abs(q)/3.5)*.30+np.exp(-np.abs(q+9)/8)*.10)*(.35+.9*noise(120,2,91));img=img*(1-ring[...,None])+hx('8a5a32')*ring[...,None]
img*=1+((r.random((H,W),dtype=np.float32)-.5)*.03+(noise(5,2,61)-.5)*.055+(noise(400,3,62)-.5)*.05)[...,None];m=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy));img*=(1-.10*np.exp(-m/50))[...,None]
cv2.imwrite('atlas.webp',np.clip(img,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,86])
def path(q):
    q=res(q*S,24);n=len(q);q[1:-1]+=np.stack([wav(n,2.5),wav(n,2.5)],1)[1:-1]*1.8;d='M%.0f %.0f'%tuple(q[0])
    for a,b in zip(q[1:],q[2:]):d+='Q%.0f %.0f %.0f %.0f'%(*a,*((a+b)/2))
    return d+'L%.0f %.0f'%tuple(q[-1])
json.dump({'w':W,'h':H,'me':[float(v)*S for v in R['today'][0][int(len(R['today'][0])*.62)]],'P':{k:[a*S,b*S]for k,(a,b)in P.items()},'R':{k:[path(q)for q in a]for k,a in R.items()}},open('atlas.json','w'));print(os.path.getsize('atlas.webp')>>10,'KB',{k:float(wd[v[1],v[0]])for k,v in P.items()})
