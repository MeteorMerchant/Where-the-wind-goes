"""python3 atlas.py : relief.c -> printed relief map (atlas.webp) and road lines (atlas.json). All shapes generated here; no map data used."""
import numpy as np,cv2,subprocess,json,os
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
P=dict(xiyuan=(165,490),baicao=(410,382),fork=(612,350),tower=(748,172),hydro=(838,455),bridge=(503,564),town=(545,628),east=(1130,330))
from skimage.graph import route_through_array
gy,gx=np.gradient(B(z,1.5));sl=np.hypot(gx,gy);cost=1+4*(z/z.max())**1.5+(sl/sl.std()*1.1)**2+np.where(wd<3,60,0)+np.clip(6-wd,0,6)*1.0
def road(a,b,free=False):
    c=cost if not free else np.where(wd<3,3,cost);p,_=route_through_array(c,P[a][::-1],P[b][::-1],fully_connected=True,geometric=True);p=np.array(p,np.float32)[:,::-1]
    k=np.hanning(23)[1:-1];k/=k.sum();q=np.stack([np.convolve(np.pad(p[:,i],10,'edge'),k,'valid')for i in(0,1)],1);q[0],q[-1]=P[a],P[b];q=q[::5];m=(np.hypot(*(q-q[0]).T)>7)&(np.hypot(*(q-np.float32(P[b])).T)>7);return np.vstack([np.float32([P[a]]),q[m],np.float32([P[b]])])
R={'walked':[road('xiyuan','baicao')],'today':[road('baicao','bridge')],'north':[road('baicao','fork'),road('fork','tower')],'south':[road('fork','hydro')],'gone':[road('bridge','town',True)],'old':[road('hydro','east',True),road('tower','east',True)]}
R['walked'][0]
# --- light: one north-west lamp plus soft ones, like a plaster relief photographed for print
Z=up(z)*S;Z=B(Z,.8);land=ss(-.6,.6,up(wd))
def shade(q,az,al,k):
    a,b=np.gradient(q*k);n=1/np.sqrt(1+a*a+b*b);A,E=np.radians(az),np.radians(al);return (np.cos(E)*(np.sin(A)*-b+np.cos(A)*a)+np.sin(E))*n
k=.55/np.gradient(B(Z,3))[0][land>.5].std()
s=.62*shade(Z,315,42,k)+.25*shade(B(Z,5),300,38,k*1.7)+.13*shade(Z,20,50,k);s+=.55*(s-B(s,2.2));s-=np.sin(np.radians(41));occ=np.clip((B(Z,16)-Z)/Z[land>.5].std(),-1,1)
e=np.clip(Z/np.quantile(Z[land>.5],.985),0,1.1)[...,None]
def ramp(t,st):
    o=np.zeros(t.shape[:2]+(3,),np.float32)
    for(a,ca),(b,cb)in zip(st,st[1:]):m=(t>=a)&(t<b);o+=m*(hx(ca)+(hx(cb)-hx(ca))*((t-a)/(b-a)))
    return o
col=ramp(e,[(0,'e9e0bd'),(.12,'e6d9ab'),(.35,'dcc88f'),(.62,'cdb57c'),(.85,'c5ad7c'),(1.2,'cdbb95')])
n1=noise(150,4,5)[...,None];col+= (n1-.5)*np.array([-20,4,-14]) # patches of greener ground
d=np.clip(-s,0,1)[...,None];l=np.clip(s,0,1)[...,None]
col=col*(1-d*.95)+hx('6b5a37')*d*.95;col=col+(hx('fffbe8')-col)*np.clip(l*1.15,0,.85);col*=(1-.10*np.clip(occ,0,1)[...,None]-.0)
sn=ss(.93,1.05,Z/np.quantile(Z[land>.5],.985)+(noise(22,4,8)-.5)*.30)*(.30+.70*ss(-.22,.12,s));col+=(np.array([247,249,250])-col)*sn[...,None]*.88
# --- water, with a paler shelf and the drowned old bed
D=up(wd);wa=np.empty((H,W,3),np.float32);wa[:]=hx('cfe3ee');wa+=(hx('e6f1f3')-wa)*np.exp(-np.clip(-D,0,99)/3.2)[...,None]*.9;wa+=(hx('bdd6e6')-wa)*ss(14,40,-D)[...,None]*.6
img=wa*(1-land[...,None])+col*land[...,None];ln=np.exp(-(D/.45)**2)[...,None];img=img*(1-ln*.45)+hx('8fb2c2')*ln*.45
flow=up(np.log(ar));st=ss(np.log(420),np.log(4200),flow)*land;st=np.clip(st*1.1,0,1)[...,None];img=img*(1-st*.8)+hx('c3dfe9')*st*.8
# --- what was printed: contours, old roads, the grid
ct=np.zeros((H,W),np.float32);u=B(Z,2.2)/np.quantile(Z[land>.5],.985)*16;g=np.hypot(*np.gradient(u))+1e-4;ct=np.clip(1-np.abs(u-np.round(u))/g/.75,0,1)*land;img=img*(1-.13*ct[...,None])+hx('8a6a3c')*.13*ct[...,None]
rd=np.zeros((H,W),np.uint8);ed=rd.copy()
for a in R.values():
    for q in a:p=(q*S*16).astype(np.int32);cv2.polylines(ed,[p],False,255,5,cv2.LINE_AA,4);cv2.polylines(rd,[p],False,255,2,cv2.LINE_AA,4)
for v,c,a in((ed,'9a8a6a',.6),(rd,'fbf6e2',.95)):v=v[...,None]/255*a;img=img*(1-v)+hx(c)*v
# --- the part she has not reached: washed out, only the contours survived; a tide mark where the water stopped
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);f=(xx-W*.795)/W+(yy-H*.4)/H*.16+(noise(300,5,21)-.5)*.30
lost=ss(-.02,.09,f);pp=np.empty((H,W,3),np.float32);pp[:]=hx('ece3c8');pp+=(noise(180,4,31)[...,None]-.5)*22;faint=img-B(img,30);pp+=faint*.16;pp=pp*(1-.20*ct[...,None])+hx('8a7a5c')*.20*ct[...,None];pp=pp*(1-ln*.35)+hx('7d9aa5')*ln*.35
img=img*(1-lost[...,None])+pp*lost[...,None]
for c,wdt,a in((.0,.006,.34),(.055,.004,.16)):t=(np.exp(-np.abs(f-c)/wdt)*(f<c+.002)+np.exp(-np.abs(f-c)/(wdt*.25))*(f>=c+.002))[...,None]*a*(.5+noise(60,3,41)[...,None]);img=img*(1-t)+hx('8a6236')*t
# --- paper: folds, rubbed corners, tooth of the print
fo=np.zeros((H,W),np.float32)
for x in(W//4,W//2,3*W//4):v=xx-x+np.sin(yy/140)*1.2;fo+=.13*np.exp(-np.abs(v)/1.3)*np.sign(v+.3)+.035*np.exp(-np.abs(v)/26)*np.sign(v)
v=yy-H/2+np.sin(xx/170)*1.2;fo+=.13*np.exp(-np.abs(v)/1.3)*np.sign(v+.3)+.035*np.exp(-np.abs(v)/26)*np.sign(v);img*=1-fo[...,None]
ru=np.zeros((H,W),np.float32)
for x in(W//4,W//2,3*W//4):ru+=np.exp(-((xx-x)**2+(yy-H/2)**2)/30**2)+.35*np.exp(-np.abs(xx-x)/3)*ss(.55,.75,noise(40,3,51))
ru+=.35*np.exp(-np.abs(yy-H/2)/3)*ss(.55,.75,noise(40,3,52));ru=np.clip(ru*ss(.35,.65,noise(14,3,53)),0,1)[...,None]*.75;img=img*(1-ru)+hx('f3ecd8')*ru
img*=1+((r.random((H,W),dtype=np.float32)-.5)*.045+(noise(5,2,61)-.5)*.05)[...,None];m=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy));img*=(1-.12*np.exp(-m/60))[...,None]
img=np.clip(img*np.array([1.0,.995,.98]),0,255).astype(np.uint8);cv2.imwrite('atlas.webp',img[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
def path(q):return 'M'+' '.join('%.0f %.0f'%tuple(p*S)for p in q)
json.dump({'w':W,'h':H,'me':[float(v)*S for v in R['today'][0][int(len(R['today'][0])*.62)]],'P':{k:[a*S,b*S]for k,(a,b)in P.items()},'R':{k:[path(q)for q in a]for k,a in R.items()}},open('atlas.json','w'));print(os.path.getsize('atlas.webp')>>10,'KB',{k:float(wd[v[1],v[0]])for k,v in P.items()})
