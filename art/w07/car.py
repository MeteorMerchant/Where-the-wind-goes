"""W-07: geometry of the wagon. Metres, Y up, -Z forward, x<0 is the driver's side. The origin is the car's own ground point,
exactly as in drive3/car.js, so every old anchor still fits.
Each window is described once, by the four corners of its glass. Frame opening, rubber and pane all derive from those corners."""
import sys, os, json, math
import numpy as np
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here+'/../whitegrass'); sys.dont_write_bytecode=True
import kit; from kit import Part,box,cyl,tube,curve,lin,rotm,card
_a=json.load(open(here+'/textures/atlas.json')); AW,AH=_a['size']; PX=512.
kit.ATLAS={'surface':_a['strips'],'detail':_a['rects']}
def suv(name,a,b,a0,b0,L,H,fit=False):
    y,h=_a['strips'][name]; hm=h/PX-.016; k=1. if (H<=hm and not fit) else hm/H
    return ((a0+a)*PX/AW,1-(y+4+(b0*max(0,hm-H*k)+b*k)*PX)/AH)
def ruv(name,u,v,pad=1.5): x,y,w,h=_a['rects'][name]; return ((x+pad+u*(w-2*pad))/AW,1-(y+pad+v*(h-2*pad))/AH)
kit.suv=suv; kit.ruv=ruv; R=kit.R
META={}
def lathe(p,mat,pos,prof,**k): # profiles must climb, otherwise their normals point inwards
    kit.lathe(p,mat,pos,prof if prof[0][1]<=prof[-1][1] else prof[::-1],**k)
def part(name,group,pivot=(0,0,0),explode=(0,0,0),axis=None,free=None,**k):
    """group = where drive3/w07.js mounts it; explode = metres in the exploded view; free = lit on its own (it moves or repeats)"""
    META[name]=dict(group=group,pivot=list(map(float,pivot)),explode=list(map(float,explode)),axis=axis,free=free,**k); return Part(name)
A_=lambda *q:np.array(q,float)
def unit(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def patch(p,G,UV,out,tint='#ffffff',N=None,mat='surface',skip=None):
    """smooth grid of points; out(P) or a vector tells which side is outside"""
    G=np.asarray(G,float);m,n=G.shape[:2]
    if N is None: N=unit(np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)))
    o=np.asarray(out(G) if callable(out) else out,float); s=np.sign((N*o).sum(-1,keepdims=True)); N=N*np.where(s==0,1,s)
    c=np.array(lin(tint)) if isinstance(tint,str) else np.asarray(tint,float).reshape(-1,3)
    p.add(G.reshape(-1,3),N.reshape(-1,3),[tuple(q) for q in np.asarray(UV,float).reshape(-1,2)],c,[[i*n+j,i*n+j+1,i*n+n+j+1,i*n+n+j] for i in range(m-1) for j in range(n-1) if not(skip and skip(i,j))],mat)
def quad(p,mat,P,n,tint='#ffffff',rect=None,g=(1,1),kind='surface'):
    """four corners: top left, top right, bottom right, bottom left"""
    P=[np.array(q,float) for q in P]; L=np.linalg.norm(P[1]-P[0]);H=np.linalg.norm(P[3]-P[0]); a0=R.random()*8;b0=R.random();G=[];U=[]
    for j in range(g[1]+1):
        v=j/g[1];G.append([(P[0]*(1-u)+P[1]*u)*(1-v)+(P[3]*(1-u)+P[2]*u)*v for u in np.linspace(0,1,g[0]+1)]);U.append([ruv(rect,u,v) if rect else suv(mat,u*L,v*H,a0,b0,L,H) for u in np.linspace(0,1,g[0]+1)])
    patch(p,G,U,n,tint,N=np.tile(unit(n),(g[1]+1,g[0]+1,1)),mat=kind)
# ------------------------------------------------ body side ------------------------------------------------
_c=np.array(curve([(.33,.862,0),(.385,.900,0),(.47,.917,0),(.60,.926,0),(.74,.930,0),(.835,.928,0),(.872,.923,0),(.900,.911,0),(.918,.898,0),(.926,.888,0)],160))
X=lambda y:np.interp(y,_c[:,0],_c[:,1]); dX=lambda y:(X(y+.004)-X(y-.004))/.008
C0=.030
def cor(z): t=np.maximum(np.abs(z)-1.97,0)/.09; return C0*t**2
def dcor(z): t=np.maximum(np.abs(z)-1.97,0)/.09; return np.sign(z)*2*C0*t/.09
def wide(x,y): a=abs(x);return x if a<=.78 else math.copysign(.78+(a-.78)*(X(min(y,.925))-C0-.78)/.093,x) # nose and tail reach exactly the edge of the sides
def run(q): q=np.array(q,float);d=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]);return d/d[-1]
WH=(-1.395,1.425); AY,AR=.349,.388
def sheet(s,z,y): y0=_a['strips']['sideL' if s<0 else 'sideR'][0]; q=2048/4.32; return ((z+2.16)*q/AW,1-(y0+np.clip((.95-y)*q,1.5,286))/AH)
def side(p,s,z0,z1,ylo,yhi=.925,arch=None,hem=True,step=.085,tint='#ffffff'):
    lo=lambda z:max(ylo,AY+math.sqrt(max(0,AR**2-(z-arch)**2))) if arch is not None and abs(z-arch)<AR else ylo
    zs=set(np.linspace(z0,z1,max(2,int((z1-z0)/step)+1)))
    if arch is not None:
        for k in range(17): a=math.pi*k/16; zs.add(arch+AR*math.cos(a)*.9999)
        q=math.sqrt(AR**2-(ylo-AY)**2); zs|={arch-q,arch+q}; zs=[z for z in zs if z0-1e-6<=z<=z1+1e-6 and (abs(z-arch)<=q+1e-6 or abs(z-arch)>AR+.02 or min(abs(z-z0),abs(z-z1))<1e-6)]
    zs=sorted(zs); zs=[z for i,z in enumerate(zs) if i==0 or z-zs[i-1]>.004 or z==zs[-1]]
    rows=[0,.022,.05,.09,.16,.30,.52,.76,1.] if yhi>.9 else [0,.5,1.]
    G=[];N=[];U=[]
    for r in rows:
        g=[];nn=[];uu=[]
        for z in zs: y=yhi-(yhi-lo(z))*r; g.append((s*(X(y)-cor(z)),y,z));nn.append((s,-dX(y),dcor(z)));uu.append(sheet(s,z,y))
        G.append(g);N.append(nn);U.append(uu)
    patch(p,G,U,(s,0,0),tint,N=unit(N)); G=np.array(G)
    if hem: # folded edge, so that shut lines show metal and not a hole
        for loop,d in ((G[-1],(0,-1,0)),(G[:,0],(0,0,-1)),(G[:,-1],(0,0,1)),(G[0],(0,1,0))):
            q=loop-A_(s*.022,0,0); patch(p,[loop,q],[[suv('gold',i*.05,j*.02,.3,.5,1,.02) for i in range(len(loop))] for j in (0,1)],d,'#a08a70',N=np.tile(unit(d),(2,len(loop),1)))
    return zs
# ------------------------------------------------ windows ------------------------------------------------
class Win:
    """o,u,v,n: plane of the glass; quad: its corners in that plane; ins: how far each edge disappears into the frame"""
    def __init__(w,o,u,v,n,quad,ins,rad=.045,seg=.22):
        w.o,w.u,w.v,w.n=[np.array(q,float) for q in (o,u,v,n)]; w.quad=[np.array(q,float) for q in quad]; Q=w.quad;k=len(Q); ar=sum(Q[i][0]*Q[(i+1)%k][1]-Q[(i+1)%k][0]*Q[i][1] for i in range(k)); sg=1 if ar>0 else -1; L=[]
        for i in range(k): d=unit(Q[(i+1)%k]-Q[i]); L.append((Q[i]+sg*A_(-d[1],d[0])*ins[i],d))
        C=[]
        for i in range(k): (a,d),(b,e)=L[i-1],L[i]; t=np.linalg.solve(np.array([d,-e]).T,b-a); C.append(a+d*t[0])
        w.loop=[];w.key=[]
        for i in range(k):
            a,b,c=C[i-1],C[i],C[(i+1)%k];d1,d2=unit(a-b),unit(c-b);th=math.acos(np.clip(d1@d2,-1,1));t=min(rad/math.tan(th/2),.4*np.linalg.norm(a-b),.4*np.linalg.norm(c-b))
            for q in (0,.2,.5,.8,1): w.loop.append((b+d1*t)*(1-q)**2+2*b*q*(1-q)+(b+d2*t)*q*q);w.key.append((i,0.))
            c1,c2=C[(i+1)%k],C[(i+2)%k];th2=math.acos(np.clip(unit(b-c1)@unit(c2-c1),-1,1));t2=min(rad/math.tan(th2/2),.4*np.linalg.norm(b-c1),.4*np.linalg.norm(c2-c1));e0=w.loop[-1];e1=c1+unit(b-c1)*t2;m=int(np.linalg.norm(e1-e0)/seg)
            for j in range(1,m+1): f=j/(m+1); w.loop.append(e0*(1-f)+e1*f);w.key.append((i,f))
        w.loop=np.array(w.loop)
    def P(w,q,c=0): q=np.asarray(q,float); return w.o+w.u*q[...,0:1]+w.v*q[...,1:2]+w.n*c
    def frame(w,p,outer,t=.014,mout='gold',min_='headliner',tout='#ffffff',tin='#8f8d80',edge=True):
        O=[np.array(q,float) for q in outer];k=len(O);ol=np.array([O[i]*(1-f)+O[(i+1)%k]*f for i,f in w.key]);ol=np.vstack([ol,ol[:1]]);il=np.vstack([w.loop,w.loop[:1]])
        ln=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff((ol+il)/2,axis=0),axis=1))])
        wd=np.linalg.norm(ol-il,axis=1)
        for m,c,sg,ti in ((mout,t,1,tout),(min_,-t,-1,tin)): patch(p,[w.P(ol,c),w.P(il,c)],[[suv(m,l,0 if j==0 else min(d,.2),.7,.3,9,.22) for l,d in zip(ln,wd)] for j in (0,1)],w.n*sg,ti,N=np.tile(w.n*sg,(2,len(ol),1)))
        for lp,sg in ((il,-1),)+(((ol,1),) if edge else ()):
            d=unit(np.roll(lp[:-1],-1,0)-np.roll(lp[:-1],1,0));cen=lp[:-1].mean(0);nn=np.stack([-d[:,1],d[:,0]],1);nn*=np.sign(((lp[:-1]-cen)*nn).sum(1,keepdims=True))*sg;nn=np.vstack([nn,nn[:1]]);N=nn[:,:1]*w.u+nn[:,1:]*w.v
            patch(p,[w.P(lp,t),w.P(lp,-t)],[[suv(mout,l,j*.02,.1,.6,9,.03) for l in ln] for j in (0,1)],lambda G,N=N:np.array([N,N]),'#c0ae90',N=np.array([N,N]))
    def seal(w,p,out=.012,inn=.011,t=.021,tint='#ffffff'):
        """rubber lip: overlaps the frame by out, the glass by inn, on both faces"""
        lp=w.loop;n=len(lp);d=unit(np.roll(lp,-1,0)-np.roll(lp,1,0));nn=np.stack([-d[:,1],d[:,0]],1);nn*=np.sign(((lp-lp.mean(0))*nn).sum(1,keepdims=True));prof=[(out,.0),(out,t*.86),(out*.35,t),(-inn*.6,t*.80),(-inn,.004),(-inn,-.004),(-inn*.6,-t*.80),(out*.35,-t),(out,-t*.86),(out,0.)]
        G=[];N=[];U=[];ln=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(np.vstack([lp,lp[:1]]),axis=0),axis=1))])
        for j,(a,c) in enumerate(prof):
            q=lp+nn*a;q=np.vstack([q,q[:1]]);k=unit(A_(a-.001,c*1.1)) if j not in(0,len(prof)-1) else A_(1,0);N.append(np.vstack([nn,nn[:1]])[:,:1]*w.u*k[0]+np.vstack([nn,nn[:1]])[:,1:]*w.v*k[0]+w.n*k[1]);G.append(w.P(q,c));U.append([suv('rubber',l,j*.007,.2,.2,9,.07) for l in ln])
        patch(p,G,U,lambda G:np.array(N),tint,N=np.array(N))
    def glass(w,p,rect,g=(1,1),tint='#ffffff',flip=False):
        a=np.array(w.quad);lo,hi=a.min(0),a.max(0);U=[ruv(rect,(1-q if flip else q),1-r) for q,r in ((a-lo)/(hi-lo))]
        p.add([w.P(q)[...,:] for q in w.quad],[w.n]*len(a),U,lin(tint),[list(range(len(a)))],'glass')
SIDE=lambda s:((s*.891,0,0),(0,0,1),(0,1,0),(s,0,0))
W={}
for s in (-1,1):
    t='LR'[s>0]
    W['DoorF'+t]=Win(*SIDE(s),[(-1.0,.93),(.30,.93),(.30,1.49),(-.965,1.49)],(.012,.022,.027,.020))
    W['DoorR'+t]=Win(*SIDE(s),[(.43,.895),(1.67,.895),(1.67,1.475),(.43,1.475)],(.045,.020,.012,.020))
    W['Quarter'+t]=Win(*SIDE(s),[(-1.23,.93),(-1.0,.93),(-.965,1.49)],(.012,.020,.028),rad=.018)
fv=unit(A_(0,.56,.265));fn=A_(0,.265,-.56);fl=math.hypot(.56,.265);W['Windshield']=Win((0,.93,-1.23),(1,0,0),fv,unit(fn),[(-.85,0),(.85,0),(.85,fl),(-.85,fl)],(.020,.034,.030,.034),rad=.055)
rv=unit(A_(0,.56,-.14));rl=math.hypot(.56,.14);W['Rear']=Win((0,.93,2.04),(1,0,0),rv,unit(A_(0,.14,.56)),[(-.85,0),(.85,0),(.85,rl),(-.85,rl)],(.022,.040,.034,.040),rad=.055)
OUT={'DoorF':[(-1.0165+.018,.900),(.3625,.900),(.3625,1.524),(-.9615,1.524)],'DoorR':[(.3665,.900),(1.7035,.900),(1.7035,1.524),(.3665,1.524)],'Quarter':[(-1.262,.900),(-1.0015,.900),(-.9645,1.524)]}
def tidy(p,mat,q,tint='#ffffff'): return p
# ------------------------------------------------ body shell ------------------------------------------------
hood_y=lambda z,x:.879+.034*np.clip((z+2.075)/.80,0,1)**.8+.008*(1-(np.abs(x)/.8)**2)+.006*np.clip((.47-np.abs(x))/.05,0,1)
P=part('BodyShell','shell')
for s in (-1,1):
    side(P,s,-2.06,-1.003,.42,arch=WH[0]); side(P,s,1.7075,2.06,.42,arch=WH[1]); side(P,s,-1.005,1.05,.352,.466,hem=False)
    # top of the front wing, meeting the hood
    zs=np.linspace(-2.06,-1.26,10);G=[[(s*(X(.925)-cor(z))*(1-f)+s*.803*f,.925*(1-f)+(hood_y(z,.80)-.002)*f+.006*math.sin(f*math.pi),z) for z in zs] for f in (0,.12,.5,1)];patch(P,G,[[suv('gold',z,f*.1,2.2 if s<0 else 5,.3,1,.1) for z in zs] for f in (0,.12,.5,1)],(0,1,0),'#ffffff' if s<0 else '#ffffff')
    g=np.array(G[-1]);patch(P,[g,g-A_(0,.03,0)],[[suv('gold',i*.1,j*.03,.5,.5,1,.03) for i in range(len(g))] for j in (0,1)],(-s,0,0),'#8d7a64')
    # jambs behind the shut lines
    for z,y0,y1 in ((-1.003,.47,.93),(.3645,.44,1.52),(1.706,.62,1.52)): box(P,'gold',(s*.868,(y0+y1)/2,z),(.030,y1-y0,.05),.004,tint='#6d5d50',skip='-y+y')
    box(P,'rubber',(s*.878,.905,-1.125),(.020,.03,.24),.004,tint='#8a8a8a')
    # pillars at the corners of the two screens
    for a,b,r in (((s*.876,.905,-1.247),(s*.876,1.522,-.955),.033),((s*.876,.905,2.050),(s*.876,1.522,1.898),.035)): cyl(P,'gold',a,b,r,n=12,caps=False,seg=.2)
    box(P,'headliner',(s*.838,1.21,-1.075),(.030,.60,.050),.010,rot=(.443,0,0),tint='#8f8d80',vert=True); box(P,'headliner',(s*.836,1.21,1.945),(.034,.60,.055),.010,rot=(-.245,0,0),tint='#8f8d80',vert=True)
    # rear pillar with its four vents
    w=W['Quarter'+'LR'[s>0]]; w.frame(P,OUT['Quarter'],mout='gold'); w.seal(P,.008,.007,.018)
    for x,n_,m,ti in ((.905,1,'gold','#ffffff'),(.866,-1,'headliner','#8f8d80')): quad(P,m,[(s*x,1.524,1.7065),(s*x,.900,1.7065),(s*x,.900,2.046),(s*x,1.524,1.892)],(s*n_,0,0),ti,g=(5,2))
    for i in range(4): box(P,'rubber',(s*.908,1.16+i*.050,1.800+.002*i),(.010,.030,.118),.003,rot=(0,0,s*.35))
    box(P,'gold',(s*.900,1.527,.45),(.040,.016,2.90),.005,tint='#cdb592')                                       # rain gutter
    box(P,'headliner',(s*.862,1.500,.46),(.030,.050,2.86),.010,tint='#a39f90')
    # rear corner carrying the lamps
    xs=np.linspace(.522,.872,7);zc=lambda x:2.122-.062*np.maximum((x-.78)/.093,0)**2
    ys=[.905,.895,.85,.70,.56,.42];G=[[(s*wide(x,y),y,zc(x)-(.028 if y>.9 else .006 if y>.89 else 0)) for x in xs] for y in ys];patch(P,G,[[ruv('tail',.5+s*x/1.76,min(1,(.905-y)/.50)) for x in xs] for y in ys],(0,0,1))
    G=[[(s*wide(x,.905+.012*f),.905+.012*f,zc(x)-.028-f*(zc(x)-2.080)) for x in xs] for f in (0,1)];patch(P,G,[[suv('gold',x,f*.06,1,.4,1,.06) for x in xs] for f in (0,1)],(0,1,.2))
    quad(P,'gold',[(s*.52,.905,2.115),(s*.52,.905,2.095),(s*.52,.42,2.095),(s*.52,.42,2.119)],(-s,0,0),'#7d6a55')
    # belts on the middle posts
    box(P,'headliner',(s*.862,1.10,.3645),(.020,.86,.075),.006,tint='#8f8d80',vert=True);box(P,'rubber',(s*.846,1.375,.3645),(.018,.055,.030),.006)
    q=[(s*.842,1.36,.360),(s*.838,1.00,.352),(s*.842,.62,.345),(s*.845,.50,.340)];q=curve(q,8);patch(P,[[k+A_(0,0,d) for k in q] for d in (-.021,.021)],[[suv('web',i*.11,j*.05,2,0,2,.05) for i in range(9)] for j in (0,1)],(-s,0,0));box(P,'chrome',(s*.830,.700,.345),(.012,.050,.056),.004)
W['Windshield'].frame(P,[(-.876,-.028),(.876,-.028),(.876,fl+.034),(-.876,fl+.034)]); W['Windshield'].seal(P,.014,.012,.021)
# cowl under the wipers
xs=np.linspace(-.80,.80,9);G=[[(x,hood_y(-1.275,x)-.004 if f==0 else .926 if f==1 else .922,-1.272+f*.030) for x in xs] for f in (0,1,2)];patch(P,G,[[suv('rubber',x,f*.03,1,.3,1,.07) for x in xs] for f in (0,1,2)],(0,1,0),'#b9b2a4')
for i in range(12): box(P,'rubber',(-.55+i*.1,.927,-1.250),(.07,.004,.012),.001,tint='#555555')
# nose: opening for the radiator grille is a real recess
xs=[-.873,-.845,-.81,-.78,-.66,-.505,-.25,0,.25,.505,.66,.78,.81,.845,.873];ys=[.900,.892,.875,.805,.70,.565,.50,.42];zn=lambda x:-2.122+.062*np.maximum((np.abs(x)-.78)/.093,0)**2
lift=lambda x,y:.0262*np.clip((abs(x)-.795)/.02,0,1)*np.clip((y-.80)/.09,0,1);G=[[(wide(x,y+lift(x,y)),y+lift(x,y),zn(x)+(.030 if y>.895 else .008 if y>.88 else 0)*(1-.85*(abs(x)>.86))) for x in xs] for y in ys];patch(P,G,[[ruv('nose',.5-x/1.76,min(1,(.900-y)/.48)) for x in xs] for y in ys],(0,0,-1),skip=lambda i,j:3<=i<=4 and 5<=j<=8)
for a,b,n in (((-.505,.805),(.505,.805),(0,-1,0)),((.505,.805),(.505,.565),(-1,0,0)),((.505,.565),(-.505,.565),(0,1,0)),((-.505,.565),(-.505,.805),(1,0,0))): quad(P,'gold',[(*a,-2.122),(*b,-2.122),(*b,-2.075),(*a,-2.075)],n,'#8f7756')
box(P,'rubber',(0,.685,-2.070),(1.02,.25,.012),.0,tint='#6a6d70')
# ------------------------------------------------ roof ------------------------------------------------
Q=part('Roof','shell',explode=(0,.95,0))
za,zb=-1.045,1.965;fx=[-.913,-.905,-.88,-.82,-.62,-.32,0,.32,.62,.82,.88,.905,.913];fz=[za,za+.012,za+.05]+list(np.linspace(za+.22,zb-.22,9))+[zb-.05,zb-.012,zb]
def ry(x,z):
    e=np.interp(abs(x),[0,.62,.82,.88,.905,.913],[1.606,1.600,1.588,1.572,1.550,1.533]);q=min(z-za,zb-z);e-=np.interp(q,[0,.012,.05,.22],[.066,.034,.010,0]);b=.0045*np.clip(1-abs(((x+.93)%.31)-.155)/.03,0,1)*(abs(x)<.7)*(q>.15);return max(e+b,1.522)
ux=run([(x,ry(x,.4)) for x in fx]);uz=run([(z,ry(0,z)) for z in fz]);patch(Q,[[(x,ry(x,z),z) for x in fx] for z in fz],[[ruv('roof',.012+.976*b,.02+.96*a) for a in ux] for b in uz],(0,1,0))
for z,n in ((za,-1),(zb,1)): quad(Q,'gold',[(-.905,1.540,z),(.905,1.540,z),(.905,1.512,z-n*.05),(-.905,1.512,z-n*.05)],(0,-.4,n),'#b69a74',g=(6,1))
for i in range(6):
    a=-.945+i*.475;b=a+.468;G=[[(x,1.507-.013*(abs(x)/.87)**4-.004*math.cos((f-.5)*math.pi),a+(b-a)*f) for x in np.linspace(-.862,.862,9)] for f in (0,.12,.5,.88,1)];patch(Q,G,[[suv('headliner',x+1,f*.24,i*.9,0,2,.24) for x in np.linspace(-.862,.862,9)] for f in (0,.12,.5,.88,1)],(0,-1,0),'#d8d2c4')
    if i: box(Q,'headliner',(0,1.504,a-.0035),(1.72,.018,.016),.003,tint='#8c8474')
box(Q,'white',(0,1.492,.30),(.17,.018,.085),.006,tint='#cdbf9e'); box(Q,'white',(0,1.482,.30),(.125,.010,.055),.004,tint='#fff2cc')
# ------------------------------------------------ hood ------------------------------------------------
H=part('Hood','shell',(0,.925,-1.285),(0,.75,-.25),axis=[1,0,0],open=-.95)
xs=[-.798,-.785,-.60,-.47,-.42,-.2,0,.2,.42,.47,.60,.785,.798];zs=[-2.098,-2.090,-2.07,-1.95,-1.75,-1.55,-1.38,-1.277]
hy=lambda x,z:hood_y(z,x)-(.030 if z<-2.095 else .010 if z<-2.08 else 0)-(.004 if abs(x)>.79 else 0)
patch(H,[[(x,hy(x,z),z) for x in xs] for z in zs],[[ruv('hood',.5-x/1.64,.985-.97*b) for x in xs] for b in run([(z,hy(0,z)) for z in zs])],(0,1,0))
patch(H,[[(x,hy(x,z)-.014,z) for x in xs[::3]] for z in zs[1::3]+[zs[-1]]],[[suv('white',x+1,(z+2.1)*.2,1,0,2,.17) for x in xs[::3]] for z in zs[1::3]+[zs[-1]]],(0,-1,0),'#5d5a52')
for s in (-1,1): patch(H,[[(s*.798,hy(s*.798,z)-d,z) for z in zs] for d in (0,.026)],[[suv('gold',z,d,3,.5,1,.03) for z in zs] for d in (0,.026)],(s,0,0),'#a08a70')
quad(H,'gold',[(-.798,.913,-1.277),(.798,.913,-1.277),(.798,.892,-1.277),(-.798,.892,-1.277)],(0,0,1),'#8d7a64',g=(6,1))
# ------------------------------------------------ doors ------------------------------------------------
def door(name,s,z0,z1,arch=None):
    f=name[4]=='F';w=W[name];D=part(name,'shell',(s*.90,.70,z0+.006),(s*.85,.02,-.18 if f else .12),axis=[0,1,0],open=(-1.05 if s<0 else 1.05)*(1 if f else 1))
    side(D,s,z0,z1,.4705,arch=arch); w.frame(D,OUT[name[:5]],min_='headliner')
    if name!='DoorRR': w.seal(D)
    # inner card: cracked vinyl, stitched pleats, carpet kick strip
    x=s*.836;yl=(lambda z:max(.487,AY+math.sqrt(max(0,(AR+.012)**2-(z-arch)**2))) if arch is not None and abs(z-arch)<AR+.012 else .487)
    zs=list(np.linspace(z0+.012,z1-.012,15));rows=[.905,.882,.74,.60,None]
    for (a,b,m,ti) in ((.905,.885,'leather','#ffffff'),(.885,.62,'vinyl','#ffffff'),(.62,None,'carpet','#ffffff')):
        A=[max(a,yl(z)) for z in zs];B=[max(b or 0,yl(z)) for z in zs];sub=3 if m=='vinyl' else 1
        G=[[(x-s*(.006*abs(math.sin((z-z0)*math.pi/.12))*(1-abs(2*q/sub-1)) if m=='vinyl' and f else 0),A[i]*(1-q/sub)+B[i]*q/sub,z) for i,z in enumerate(zs)] for q in range(sub+1)];patch(D,G,[[suv(m,z,.905-g[1],2+s,.1,2,.36) for z,g in zip(zs,r)] for r in G],(-s,0,0),ti,N=np.tile((-s,0,0),(sub+1,len(zs),1)))
    if f: box(D,'chrome',(s*.833,.620,(z0+z1)/2),(.006,.010,z1-z0-.05),.002)
    box(D,'leather',(s*.853,.914,(z0+z1)/2),(.044,.034,z1-z0-.012),.012,tint='#d8c8b8')                     # top roll
    box(D,'rubber',(s*.878,.905,(z0+z1)/2),(.020,.03,z1-z0-.004),.004,tint='#8a8a8a')
    zc=-.29 if f else .80;L=.50 if f else .34
    box(D,'leather',(s*.803,.747,zc),(.066,.052,L),.016); box(D,'leather',(s*.800,.774,zc),(.058,.012,L-.05),.005,tint='#c9ab94')
    box(D,'chrome',(s*.822,.838,zc-.10),(.020,.036,.105),.006); box(D,'chrome',(s*.806,.841,zc-.085),(.012,.014,.080),.004)
    q=A_(s*.822,.665,zc+(.17 if f else -.06));cyl(D,'chrome',q,q-A_(s*.018,0,0),.022,n=12);cyl(D,'steel',q-A_(s*.014,0,0),q-A_(s*.020,-.055,-.05),.0065,n=6);cyl(D,'rubber',q-A_(s*.018,-.055,-.05),q-A_(s*.046,-.055,-.05),.011,n=8)
    if f:
        card(D,'speaker',(s*.8315,.565,-.62),.17,.17,rot=(0,-s*math.pi/2,0)); box(D,'vinyl',(s*.818,.560,-.10),(.034,.125,.50),.010,tint='#c8d0c8'); box(D,'canvasB',(s*.806,.645,-.18),(.010,.10,.17),.002,rot=(0,0,s*.10)); 
        if s>0: quad(D,None,[(s*.8005,.70,-.02),(s*.8005,.70,.12),(s*.7990,.60,.12),(s*.7990,.60,-.02)],(-s,0,0),rect='map')
    # handle, lock, belt moulding, rubbing strip
    zh=.20 if f else .52;box(D,'rubber',(s*.9285,.802,zh),(.008,.044,.175),.003); box(D,'chrome',(s*.9400,.806,zh),(.016,.022,.150),.006); cyl(D,'chrome',(s*.925,.770,zh+.055),(s*.934,.770,zh+.055),.010,n=10)
    box(D,'chrome',(s*.9075,.921,(z0+z1)/2),(.012,.011,z1-z0-.012),.003); 
    zz=1.02 if arch is not None else z1-.006
    box(D,'rubber',(s*.930,.545,(z0+.006+zz)/2),(.018,.040,zz-z0-.006),.006); box(D,'chrome',(s*.9395,.545,(z0+.006+zz)/2),(.004,.008,zz-z0-.03),.001)
    if f: # exterior mirror; its reflection plane is drawn by the game
        tube(D,'steel',[(s*.915,.930,-.80),(s*.965,.945,-.835),(s*1.03,.985,-.885)],.011,n=6,seg=5)
        m=(s*1.055,1.020,-.893);D.push(m);box(D,'gold' if s<0 else 'steel',(0,0,-.012),(.214,.122,.060),.020);box(D,'rubber',(0,0,.030),(.226,.131,.052),.012);D.pop()
        if s<0:box(D,'tape',(s*1.10,1.020,-.915),(.030,.134,.070),.004,rot=(0,0,.08))
    return D
for s in (-1,1): door('DoorF'+'LR'[s>0],s,-.9985,.3625); door('DoorR'+'LR'[s>0],s,.3665,1.7035,WH[1])
# the opening of the right rear window keeps its own rubber, because that one gets repaired
w=W['DoorRR'];S=part('RearWindowR_Seal','shell',explode=(1.30,.02,.12));w.seal(S)
S=part('RearWindowR_Intact','intact',explode=(1.70,.02,.12));w.glass(S,'dirtS')
S=part('RearWindowR_Broken','broken',explode=(1.70,.02,.12));O=A_(.891,1.185,1.05)
def jag(k,outer): a=(k%26)/26*2*math.pi;y,z=math.sin(a),math.cos(a);f=1/max(abs(y),abs(z)) if outer else min(.98/max(abs(y),abs(z)),.50+.36*abs(math.sin((k%26)*5.031))+.10*(k%3==0));return A_(0,y*.29*f,z*.62*f)
for j in range(26):
    A,B,C,D=jag(j,1),jag(j+1,1),jag(j+1,0),jag(j,0);uv=[ruv('cracks',.5+q[2]/1.24,.5-q[1]/.58) for q in (A,B,C,D)]
    S.add([O+q for q in (A,B,C,D)],[(1,0,0)]*4,uv,(1,1,1),[[0,1,2,3]],'glass')
    e=unit(np.cross(C-D,(1,0,0)));S.add([O+D+A_(.0025,0,0),O+C+A_(.0025,0,0),O+C-A_(.0025,0,0),O+D-A_(.0025,0,0)],[e]*4,[ruv('film',.3+.02*i,.3) for i in range(4)],(1,1,1),[[0,1,2,3]],'surface')
for c,h,w_,r in (((.012,.150,.330),.052,.58,.36),((.012,-.165,-.330),.050,.60,.40)): # earlier, failed attempts with tape
    q=O+A_(*c);d=A_(0,math.sin(r),-math.cos(r))*w_/2;u=A_(0,math.cos(r),math.sin(r))*h/2
    for x in (.0165,-.0165): quad(S,'tape',[q+d+u-A_(q[0]-O[0]-x,0,0),q-d+u-A_(q[0]-O[0]-x,0,0),q-d-u-A_(q[0]-O[0]-x,0,0),q+d-u-A_(q[0]-O[0]-x,0,0)],(1 if x>0 else -1,0,0),g=(3,1))
S=part('RearWindowR_Cloth','cloth',(.850,1.347,.63),explode=(1.70,.02,.12));G=[[(.850+.012*math.sin(v*5+u*2),1.347+.14-.28*v,.63+(u-.5)*(.075+.03*v)+.010*math.sin(v*7)) for u in (0,.5,1)] for v in np.linspace(0,1,8)]
patch(S,G,[[suv('canvasR',v*.28,u*.08,1,.3,1,.09) for u in (0,.5,1)] for v in np.linspace(0,1,8)],(-1,0,0))
F=part('RearWindowR_Film','film',(.891,1.185,1.05),explode=(1.70,.02,.12));ys=np.linspace(.288,-.288,8);zs=np.linspace(-.618,.618,15)
patch(F,[[O+A_(.0035*math.sin(z*17+y*9)+.003*math.sin(y*31-z*7),y,z)*(1 if abs(y)<.24 and abs(z)<.58 else A_(.2,1,1)) for z in zs] for y in ys],[[ruv('film',.5+z/1.24,.5-y/.58) for z in zs] for y in ys],(1,0,0),mat='glass')
# tape: top, right, bottom, left in the order of repair.js. Each strip lies on the frame and laps onto the film.
for j,(yy,zz,L,hz) in enumerate(((.278,0,1.27,True),(0,.602,.575,False),(-.245,0,1.27,True),(0,-.602,.575,False))):
    T=part('RearWindowR_Tape%d'%j,'tape%d'%j,(.891,1.185+(0 if j%2 else (.259 if j==0 else -.259)),1.05+(0 if j%2==0 else (.593 if j==1 else -.593))),explode=(1.9,.02,.12));n=9 if hz else 5
    for x in (.0158,-.0158):
        G=[]
        for q in (-1,1):
            r=[]
            for k in range(n+1): t=k/n-.5;wob=.0022*math.sin(k*2.1+j);o=(.024+.0015*math.sin(k*3.3+q))*q;r.append(O+(A_(x*(1+.05*abs(math.sin(k*1.7))),yy+o+wob,t*L) if hz else A_(x*(1.10+.05*abs(math.sin(k*1.7))),t*L+(.0165),zz+o+wob)))
            G.append(r)
        patch(T,G,[[suv('tape',k/n*L,.048*(q>0),j*1.1,.5,2,.05) for k in range(n+1)] for q in (-1,1)],(np.sign(x),0,0))
T=part('RearWindowR_Patches','patchA',(.891,1.185,1.05),explode=(2.0,.02,.12))
for y,z,r in ((.262,.585,.7),(.262,-.585,-.7),(-.232,.585,-.8),(-.232,-.585,.75),(-.05,.602,.05)):
    for x in (.0195,-.0195): c,s_=math.cos(r),math.sin(r);e=[(-.06,.02),(.06,.02),(.06,-.02),(-.06,-.02)];quad(T,'tape',[O+A_(x,y+a*s_+b*c,z+a*c-b*s_) for a,b in e],(np.sign(x),0,0),'#f0e2c0')
T=part('RearWindowR_Tabs','patchB',(.891,1.185,1.05),explode=(2.0,.02,.12))
for i in range(6): box(T,'timber',O+A_(.018,.285 if i%2 else -.252,-.45+i*.18),(.006,.012,.055),.002,tint='#d8b88c')
# ------------------------------------------------ tailgate ------------------------------------------------
G_=part('Tailgate','shell',(0,1.528,1.900),(0,.05,.95),axis=[1,0,0],open=-1.25)
W['Rear'].frame(G_,[(-.876,-.030),(.876,-.030),(.876,rl+.034),(-.876,rl+.034)]);W['Rear'].seal(G_,.014,.012,.021)
xs=np.linspace(-.517,.517,9);ys=[(.917,2.052),(.907,2.092),(.897,2.114),(.85,2.120),(.70,2.121),(.56,2.121),(.455,2.121)];patch(G_,[[(x,y,z) for x in xs] for y,z in ys],[[ruv('tail',.5+x/1.76,.02+.96*b) for x in xs] for b in run(ys)],(0,.2,1))
patch(G_,[[(x,y,2.060) for x in xs] for y in (.905,.70,.47)],[[suv('vinyl',x+1,(.9-y)*.8,1,.1,2,.36) for x in xs] for y in (.905,.70,.47)],(0,0,-1))
for s in (-1,1): quad(G_,'gold',[(s*.517,.91,2.09),(s*.517,.90,2.121),(s*.517,.455,2.121),(s*.517,.455,2.06)],(s,0,0),'#8d7a64')
box(G_,'chrome',(0,.815,2.128),(.50,.030,.022),.008);box(G_,'rubber',(0,.793,2.130),(.16,.030,.030),.008)
box(G_,'white',(0,.655,2.126),(.40,.128,.010),.004,tint='#c9c2b0',faces={'+z':'plate'});box(G_,'chrome',(0,.728,2.134),(.30,.014,.022),.004)
quad(G_,None,[(.300,.88,2.1225),(.420,.88,2.1225),(.420,.80,2.1235),(.300,.80,2.1235)],(0,0,1),rect='stickerA')
p0=W['Rear'];cyl(G_,'rubber',p0.P(A_(0,-.005),.02),p0.P(A_(0,-.005),.045),.016,n=10);box(G_,'rubber',p0.P(A_(.20,.052),.030),(.42,.010,.012),.003,rot=(-.245,0,.11));cyl(G_,'steel',p0.P(A_(0,-.005),.040),p0.P(A_(.20,.050),.040),.005,n=6)
# ------------------------------------------------ panes ------------------------------------------------
for n,k,r,ex in (('Glass_Front','Windshield','dirtF',(0,.30,-.75)),('Glass_Rear','Rear','dirtR',(0,.05,1.25)),('Glass_DoorFL','DoorFL','dirtS',(-1.20,.02,-.18)),('Glass_DoorFR','DoorFR','dirtS',(1.20,.02,-.18)),('Glass_DoorRL','DoorRL','dirtS',(-1.20,.02,.12)),('Quarter_L','QuarterL','dirtS',(-.45,.05,-.2)),('Quarter_R','QuarterR','dirtS',(.45,.05,-.2))): W[k].glass(part(n,'glass',explode=ex),r,flip=k=='Rear')
# ------------------------------------------------ exterior trim ------------------------------------------------
E=part('ExteriorTrim','outside')
for k in range(6): box(E,'chrome' if k%5 else 'steel',(0,.588+k*.0385,-2.112),(1.00,.011,.030),.004)
for x in (-.25,.25): box(E,'steel',(x,.685,-2.100),(.012,.235,.02),.003)
card(E,'horn',(0,.690,-2.1315),.092,.092,rot=(0,math.pi,0));cyl(E,'chrome',(0,.690,-2.118),(0,.690,-2.130),.050,n=16)
for s in (-1,1):
    c=A_(s*.655,.700,-2.122);lathe(E,'chrome',c,[(.075,.004),(.086,.022),(.104,.022),(.112,.006),(.114,-.01)],n=20,rot=(-math.pi/2,0,0));n=16;v=[c+A_(0,0,-.012)];uv=[ruv('lamp',.5,.5)]
    for i in range(n): a=2*math.pi*i/n;v.append(c+A_(math.cos(a)*.080,math.sin(a)*.080,-.004));uv.append(ruv('lamp',.5-.44*math.cos(a),.5-.44*math.sin(a)))
    E.add(v,[(0,0,-1)]*(n+1),uv,(1,1,1),[[0,1+i,1+(i+1)%n] for i in range(n)],'detail')
    if s>0: # taped lamp, still working
        for r_ in (.5,-.7): d=A_(math.cos(r_),math.sin(r_),0)*.092;u=A_(-math.sin(r_),math.cos(r_),0)*.011;quad(E,'tape',[c+A_(0,0,-.020)+d+u,c+A_(0,0,-.020)-d+u,c+A_(0,0,-.020)-d-u,c+A_(0,0,-.020)+d-u],(0,0,-1))
    box(E,'white',(s*.815,.700,-2.108),(.070,.145,.040),.010,rot=(0,s*-.30,0),tint='#c9c2b0',faces={'-z':'amber'})
    box(E,'white',(s*.706,.690,2.118),(.335,.158,.040),.012,tint='#8f8b80',faces={'+z':'taillamp'} if s>0 else None);
    if s<0: quad(E,None,[(s*.548,.763,2.1395),(s*.864,.763,2.1395),(s*.864,.617,2.1395),(s*.548,.617,2.1395)],(0,0,1),rect='taillamp')
    # wheel arch lips
    for z,(a0,a1) in ((WH[0],(.20,2.95)),(WH[1],(.20,2.95))):
        th=np.linspace(a0,a1,17);Gp=[]
        for (dr,dx) in ((.000,-.02),(-.004,.012),(.012,.026),(.034,.022),(.042,.000)): Gp.append([(s*(X(max(.40,AY+(AR+dr)*math.sin(a)))+dx-cor(z+(AR+dr)*math.cos(a))),AY+(AR+dr)*math.sin(a),z+(AR+dr)*math.cos(a)) for a in th])
        patch(E,Gp,[[suv('rubber',t*.4,j*.014,1,.2,2,.07) for t in th] for j in range(5)],lambda G,z=z,s=s:np.stack([np.full(G.shape[:2],float(s)),(G[...,1]-AY)*.6,(G[...,2]-z)*.6],-1))
    for z0,z1,x in ((-2.02,-1.80,.924),(1.83,2.02,.924)): box(E,'rubber',(s*(x-.004),.545,(z0+z1)/2),(.018,.040,z1-z0),.006,rot=(0,s*(.10 if z0<0 else -.10),0))
    box(E,'rubber',(s*.80,.275,1.862),(.24,.24,.010),.003,rot=(-.06,0,0)); box(E,'rubber',(s*.80,.285,-.985),(.22,.20,.010),.003,rot=(-.06,0,0))
    # bumpers end in rubber corners
    for z,q in ((-2.155,-1),(2.155,1)): box(E,'rubber',(s*.885,.416,z-q*.022),(.150,.128,.125),.030,rot=(0,s*q*-.16,0)); box(E,'rubber',(s*.40,.425,z+q*.036),(.050,.165,.055),.014)
for z,q in ((-2.155,-1),(2.155,1)): box(E,'chrome',(0,.416,z),(1.70,.105,.074),.022,fit=True); box(E,'rubber',(0,.416,z+q*.040),(1.66,.032,.016),.006)
box(E,'gold',(0,.36,-2.08),(1.60,.10,.02),.005,tint='#8f7756');box(E,'gold',(0,.36,2.08),(1.60,.10,.02),.005,tint='#8f7756')
box(E,'white',(-.30,.505,-2.128),(.36,.10,.008),.003,tint='#c9c2b0',faces={'-z':'plate'})
tube(E,'chrome',[(.34,.36,-2.17),(.34,.32,-2.23),(.40,.315,-2.235),(.40,.36,-2.17)],.011,n=6,seg=8)
cyl(E,'gold',(.9285,.735,1.900),(.936,.735,1.900),.062,n=16,tint='#d8c8a8');cyl(E,'steel',(.930,.735,1.900),(.946,.735,1.900),.020,n=10)
quad(E,None,[(-.9335,.850,1.895),(-.9300,.850,2.005),(-.9300,.770,2.005),(-.9335,.770,1.895)][::1],(-1,0,0),rect='stickerB')
tube(E,'rubber',[(.735,1.575,1.40),(.733,1.80,1.47),(.727,2.05,1.56),(.715,2.29,1.67)],.0055,n=5,seg=6);cyl(E,'rubber',(.735,1.565,1.398),(.735,1.61,1.41),.016,n=8)
# ------------------------------------------------ roof rack and luggage ------------------------------------------------
K=part('RoofRack','outside',explode=(0,1.55,0))
for s in (-1,1):
    for y in (1.672,1.765): cyl(K,'steel',(s*.755,y,-.50),(s*.755,y,1.50),.013,n=8,seg=.6)
    for z in (-.50,.17,.83,1.50): cyl(K,'steel',(s*.755,1.665,z),(s*.755,1.768,z),.010,n=6);box(K,'rubber',(s*.800,1.610,z),(.07,.075,.045),.010,rot=(0,0,s*.35))
for z in (-.50,1.50): cyl(K,'steel',(-.755,1.765,z),(.755,1.765,z),.013,n=8,seg=.6)
for i in range(8): box(K,'timber' if i in(2,5) else 'steel',(0,1.672,-.46+i*.275),(1.50,.014,.050),.004)
L=part('RoofLuggage','outside',explode=(0,1.95,0))
def case(p,c,sz,rect,mat,yaw):
    p.push(c,(0,yaw,0));box(p,mat,(0,0,0),sz,.022,faces={'+z':rect,'-z':rect},wear=1.3);
    for s in (-1,1): box(p,'leather',(s*sz[0]*.30,.0,0),(.036,sz[1]+.008,sz[2]+.008),.004)
    tube(p,'leather',[(-.07,sz[1]*.12,sz[2]/2+.006),(-.05,sz[1]*.12+.012,sz[2]/2+.032),(.05,sz[1]*.12+.012,sz[2]/2+.032),(.07,sz[1]*.12,sz[2]/2+.006)],.008,n=5,seg=6);p.pop()
case(L,(-.02,1.815,-.13),(1.02,.265,.54),'caseR','canvasR',.03);case(L,(.20,1.800,.72),(.92,.235,.62),'caseG','canvasG',-.05)
quad(L,None,[(.05,1.9185,.55),(.21,1.9185,.56),(.205,1.9185,.68),(.045,1.9185,.67)],(0,1,0),rect='stickerA');quad(L,None,[(.32,1.9185,.80),(.47,1.9185,.76),(.50,1.9185,.87),(.35,1.9185,.91)],(0,1,0),rect='stickerB')
case(L,(.10,1.985,.66),(.62,.13,.44),'caseR','canvasB',.10)
cyl(L,'canvasB',(-.545,1.830,.42),(-.545,1.830,1.24),.148,n=16,capr='roll',seg=.2)
for z in (.60,1.05): lathe(L,'leather',(-.545,1.830,z),[(.150,-.018),(.155,-.016),(.155,.016),(.150,.018)],n=16,rot=(math.pi/2,0,0))
box(L,'canvasG',(.44,1.800,1.27),(.30,.235,.20),.030,faces={'+z':'jerry'});cyl(L,'steel',(.52,1.915,1.27),(.52,1.945,1.27),.026,n=10);tube(L,'steel',[(.33,1.915,1.27),(.36,1.95,1.27),(.43,1.95,1.27),(.46,1.915,1.27)],.010,n=5,seg=6)
cyl(L,'timber',(-.02,1.705,1.36),(-.02,1.72,.20),.016,n=8);box(L,'steel',(-.02,1.712,1.44),(.19,.012,.22),.005,rot=(.12,0,0))
for (a,b) in (((-.755,1.768,-.30),(.755,1.768,-.02)),((-.755,1.768,.60),(.755,1.768,.88)),((-.755,1.768,1.02),(.755,1.768,1.16))): # webbing over the load
    h=1.965 if a[2]<0 else 2.065 if a[2]<1 else 1.985;q=[a,(-.60,min(h,1.985)+.01,a[2]*.9+b[2]*.1),(-.18,h,a[2]*.6+b[2]*.4),(.28,h,a[2]*.3+b[2]*.7),(.60,1.93,a[2]*.1+b[2]*.9),b];q=curve(q,14)
    patch(L,[[k+A_(0,0,d) for k in q] for d in (-.018,.018)],[[suv('web',i*.12,j*.05,1,0,2,.05) for i in range(15)] for j in (0,1)],(0,1,.01))
# ------------------------------------------------ engine and underbody ------------------------------------------------
N_=part('Engine','outside',explode=(0,.45,-.75))
box(N_,'steel',(0,.36,-1.62),(1.05,.03,.86),.005,tint='#7a7a78');box(N_,'steel',(0,.58,-1.60),(.34,.34,.56),.02,tint='#9a988f');box(N_,'white',(0,.765,-1.60),(.24,.055,.50),.02,tint='#a4553d');cyl(N_,'rubber',(-.02,.80,-1.48),(-.02,.84,-1.48),.125,n=18,tint='#c9c6bc');box(N_,'rubber',(0,.64,-2.03),(.86,.34,.045),.008)
box(N_,'white',(.42,.62,-1.38),(.24,.18,.17),.010,tint='#5a605e');[cyl(N_,'chrome',(.36+k*.12,.71,-1.38),(.36+k*.12,.735,-1.38),.011,n=8) for k in (0,1)];tube(N_,'rubber',[(.36,.735,-1.38),(.28,.80,-1.42),(.15,.74,-1.45)],.009,n=5,seg=7);tube(N_,'rubber',[(.10,.72,-1.85),(.18,.80,-1.95),(.22,.78,-2.0)],.022,n=8,seg=6);cyl(N_,'white',(-.42,.55,-1.40),(-.42,.72,-1.40),.065,n=12,tint='#d8d4c4');box(N_,'steel',(0,.68,-1.12),(1.50,.44,.02),.004,tint='#6f6a60')
for s in (-1,1): box(N_,'steel',(s*.60,.52,-1.60),(.03,.34,.92),.005,tint='#7a705f')
U_=part('Underbody','outside',explode=(0,-.02,0))
box(U_,'steel',(0,.345,.02),(1.72,.030,2.04),.005,tint='#5a5a5a');box(U_,'steel',(0,.365,1.56),(1.36,.030,1.04),.005,tint='#5a5a5a')
for s in (-1,1):
    for z in WH: # liners: closed towards engine bay and cabin
        th=np.linspace(-.02,math.pi+.02,13);patch(U_,[[(s*x,AY+AR*math.sin(a),z+AR*math.cos(a)) for a in th] for x in (.905,.70)],[[suv('rubber',a*.4,j*.1,1,0,2,.11) for a in th] for j in (0,1)],lambda G,z=z:np.stack([G[...,0]*0,AY-G[...,1],z-G[...,2]],-1),'#8c8a88')
        for sg,x in ((1,.70),(-1,.696)): U_.add([(s*x,AY,z)]+[(s*x,AY+AR*math.sin(a),z+AR*math.cos(a)) for a in th],[(s*sg,0,0)]*(len(th)+1),[suv('rubber',.1,.05,1,0,2,.11)]*(len(th)+1),lin('#8c8a88') if sg>0 else lin('#7c7a70'),[[0,i+1,i+2] for i in range(len(th)-1)],'surface')
for z in WH: cyl(U_,'steel',(-.70,AY,z),(.70,AY,z),.032,n=8);cyl(U_,'steel',(-.10,AY,z),(.10,AY,z),.085,n=10)
tube(U_,'steel',[(.22,.30,-1.2),(.24,.29,0),(.24,.29,1.0),(-.45,.27,1.35),(-.58,.27,1.75),(-.58,.272,2.23)],.028,n=8,seg=16);cyl(U_,'steel',(.24,.285,.35),(.24,.285,.90),.075,n=10,tint='#c08a68');cyl(U_,'chrome',(-.58,.272,2.12),(-.58,.272,2.245),.033,n=10,tint='#8f8a80')
# ------------------------------------------------ wheels (one geometry, four times) ------------------------------------------------
Wl=part('Wheel','wheel',free='outside');hw=.108
prof=[(.236,.098),(.262,hw),(.300,hw+.006),(.326,hw-.006),(.342,.082),(.350,.060)];n=28
def disc(pr,rect,scale,tint='#ffffff',back=1):
    G=[];U=[]
    for r,x in pr: G.append([(back*x,r*math.sin(a),r*math.cos(a)) for a in np.linspace(0,2*math.pi,n+1)]);U.append([ruv(rect,.5+.5*r/scale*math.cos(a),.5-.5*r/scale*math.sin(a)) for a in np.linspace(0,2*math.pi,n+1)])
    patch(Wl,G,U,lambda G:np.stack([np.full(G.shape[:2],back*1.),G[...,1]*2.2,G[...,2]*2.2],-1),tint)
disc(prof,'sidewall',.352);disc(prof[1:],'sidewall',.352,'#8a8a8a',-1)
tr=[(.350,.060),(.352,.025),(.352,-.025),(.350,-.060)];patch(Wl,[[(x,r*math.sin(a),r*math.cos(a)) for a in np.linspace(0,2*math.pi,n+1)] for r,x in tr],[[suv('tread',k*4/n*.5,(.06-x)*1.4,0,0,3,.168) for k in range(n+1)] for r,x in tr],lambda G:G*A_(0,1,1))
disc([(.012,.052),(.075,.052),(.105,.046),(.165,.066),(.200,.078),(.216,.096),(.228,.104),(.238,.099)],'rim',.238);disc([(.05,.03),(.24,.03),(.262,.108)],'sidewall',.352,'#5a5a5a',-1)
lathe(Wl,'chrome',(.050,0,0),[(.0,.030),(.030,.026),(.042,.012),(.046,0)],n=14,rot=(0,0,-math.pi/2))
# ------------------------------------------------ interior ------------------------------------------------
I=part('Interior','inside')
zs=np.linspace(-1.0,2.05,15);xs=[-.835,-.62,-.36,-.13,.13,.36,.62,.835];patch(I,[[(x,.474,z) for x in xs] for z in zs],[[suv('carpet',z,(x+.84)*.14,1,0,3,.235) for x in xs] for z in zs],(0,1,0))
for s in (-1,1):
    box(I,'rubber',(s*.42,.480,-.46),(.44,.012,.52),.004);[box(I,'rubber',(s*.42,.488,-.66+k*.065),(.38,.006,.018),.002,tint='#cfcfcf') for k in range(7)]
    quad(I,'carpet',[(0 if s>0 else -.86,.93,-1.0),(.86 if s>0 else 0,.93,-1.0),(.86 if s>0 else 0,.474,-1.0),(0 if s>0 else -.86,.474,-1.0)],(0,0,1),'#c8c8c8',g=(4,3))
    quad(I,'carpet',[(s*.836,.93,-1.0),(s*.836,.93,-.975),(s*.836,.474,-.975),(s*.836,.474,-1.0)],(-s,0,0),g=(1,3)); box(I,'chrome',(s*.846,.482,.36),(.028,.016,2.66),.004,tint='#b8b0a0')
    # wheel-house humps and rear side trims
    th=np.linspace(.0,math.pi,11);r=AR+.012;patch(I,[[(s*x,max(.474,AY+r*math.sin(a)),WH[1]+r*math.cos(a)) for a in th] for x in (.900,.688)],[[suv('carpet',a*.4,j*.13,1,0,2,.15) for a in th] for j in (0,1)],lambda G:np.stack([G[...,0]*0,G[...,1]-AY,G[...,2]-WH[1]],-1))
    I.add([(s*.688,.474,WH[1])]+[(s*.688,max(.474,AY+r*math.sin(a)),WH[1]+r*math.cos(a)) for a in th],[(-s,0,0)]*12,[suv('carpet',.4*math.cos(a)+.5,.2-.2*math.sin(a),1,0,2,.22) for a in [0,*th]],(1,1,1),[[0,i+1,i+2] for i in range(10)],'surface')
    quad(I,'vinyl',[(s*.838,.905,1.7065),(s*.838,.905,2.058),(s*.838,.474,2.058),(s*.838,.474,1.7065)],(-s,0,0),g=(2,3))
    quad(I,'vinyl',[(s*.838,.905,2.062),(s*.515,.905,2.062),(s*.515,.474,2.062),(s*.838,.474,2.062)],(0,0,-1),g=(2,3))
    quad(I,'vinyl',[(s*.838,.905,1.7065),(s*.905,.905,1.7065),(s*.905,.905,2.09),(s*.838,.905,2.06)],(0,1,0))
box(I,'carpet',(0,.535,-.43),(.215,.135,1.10),.030,tint='#e0ddd6');box(I,'carpet',(0,.500,.65),(.200,.060,1.10),.022,tint='#e0ddd6')
box(I,'rubber',(.015,.606,-.24),(.115,.014,.150),.005);lathe(I,'leather',(.015,.610,-.24),[(.050,0),(.040,.012),(.043,.018),(.032,.030),(.034,.036),(.022,.050),(.012,.060)],n=12)
cyl(I,'steel',(.060,.615,.000),(.052,.700,-.115),.010,n=7);cyl(I,'rubber',(.054,.685,-.095),(.047,.735,-.160),.014,n=8)
for x,z in ((-.62,-.815),(-.43,-.830),(-.25,-.810)): box(I,'steel',(x,.66,z-.03),(.014,.20,.014),.003,rot=(.25,0,0));box(I,'rubber',(x,.572,z+.012),(.062,.085,.014),.004,rot=(-.35,0,0),faces={'+z':'pedal'})
D=part('Dashboard','inside',explode=(0,.55,-.35))
def loft(p,prof,x0,x1,nx=8,smooth=.72):
    """prof: [(z,y,material,tint)] ; each entry starts a face that runs to the next one"""
    q=[A_(0,a[1],a[0]) for a in prof];ns=[]
    for a,b in zip(q,q[1:]): d=unit(b-a);ns.append(A_(0,-d[2],d[1])*-1)
    L=0;xs=np.linspace(x0,x1,nx+1)
    for i,(a,b) in enumerate(zip(q,q[1:])):
        na=ns[i]+ns[i-1] if i and ns[i]@ns[i-1]>smooth else ns[i];nb=ns[i]+ns[i+1] if i<len(ns)-1 and ns[i]@ns[i+1]>smooth else ns[i];h=np.linalg.norm(b-a);m,t=prof[i][2:]
        patch(p,[[c+A_(x,0,0) for x in xs] for c in (a,b)],[[suv(m,x+1,(L+k*h)%.12 if k==0 else (L%.12)+h,1.3,.05,3,.30 if m=='vinyl' else max(h,.12)) for x in xs] for k in (0,1)],ns[i],t,N=np.array([[unit(na)]*len(xs),[unit(nb)]*len(xs)]));L+=h
K1='#a4b2ae';V1='#d4e0da'
loft(D,[(-1.200,.930,'vinyl',K1),(-1.02,.934,'vinyl',K1),(-.82,.940,'vinyl',K1),(-.690,.938,'vinyl',K1),(-.645,.928,'vinyl',K1),(-.622,.908,'vinyl',K1),(-.620,.886,'vinyl',K1),(-.636,.870,'rubber','#ffffff'),(-.636,.862,'veneer','#ffffff'),(-.622,.858,'veneer','#ffffff'),(-.617,.762,'veneer','#ffffff'),(-.622,.756,'rubber','#ffffff'),(-.640,.750,'vinyl',V1),(-.632,.735,'vinyl',V1),(-.640,.640,'vinyl',V1),(-.668,.600,'vinyl',V1),(-.80,.570,'vinyl',V1),(-1.0,.565,'vinyl',V1)],-.834,.834,10)
for x in (-.58,.52): [box(D,'rubber',(x-.13+k*.044,.9375,-1.02),(.028,.004,.075),.001,tint='#3a3d40') for k in range(7)]
# hooded pod: small emergency speedometer and the projector's own switches
box(D,'vinyl',(-.42,.885,-.650),(.500,.165,.090),.022,tint=K1);box(D,'vinyl',(-.42,.962,-.622),(.510,.020,.120),.009,tint='#b9c6c0')
for s in (-1,1): box(D,'vinyl',(-.42+s*.248,.895,-.612),(.016,.135,.080),.006,tint='#b9c6c0')
card(D,'speedo',(-.478,.892,-.5975),.140,.140);lathe(D,'chrome',(-.478,.892,-.600),[(.058,.004),(.062,.018),(.070,.016),(.073,.0)],n=24,rot=(math.pi/2,0,0))
card(D,'optics',(-.312,.899,-.6035),.158,.072)
for k in range(3): q=A_(-.312-.050+k*.050,.900,-.603);cyl(D,'rubber',q,q+A_(0,0,.010),.010,n=10);cyl(D,'chrome' if k!=1 else 'rubber',q+A_(0,0,.008),q+A_(0,.010 if k==0 else -.004,.030),.0045 if k!=1 else .009,n=8)
box(D,'white',(-.245,.916,-.602),(.013,.013,.006),.002,tint='#f2b45a')
card(D,'maker',(.700,.898,-.6195),.120,.037)
box(D,'rubber',(.023,.785,-.606),(.340,.150,.050),.010);card(D,'radio',(.023,.785,-.5795),.318,.124)
for s in (-1,1): lathe(D,'chrome',(.023+s*.1300,.8155,-.579),[(.0,.022),(.012,.022),(.015,.018),(.016,.0)],n=12,rot=(math.pi/2,0,0))
box(D,'steel',(.023,.690,-.630),(.300,.062,.030),.006,tint='#8c918c')
for k in range(3): q=A_(-.065+k*.088,.690,-.614);cyl(D,'rubber',q,q+A_(0,0,.018),.017,n=12);box(D,'white',q+A_(0,.008,.019),(.003,.014,.003),.0,tint='#f0e2c0')
for x in (-.745,.285): card(D,'vent',(x,.812,-.6140),.120,.072);box(D,'rubber',(x,.812,-.618),(.134,.086,.012),.004)
for x in (-.745,.285): D.push((x,.812,-.606)); D.pop()
box(D,'veneer',(.575,.808,-.614),(.400,.086,.012),.004,tint='#e8d8c8');box(D,'chrome',(.575,.838,-.605),(.085,.016,.012),.004);cyl(D,'chrome',(.735,.808,-.608),(.735,.808,-.600),.009,n=10)
quad(D,None,[(.415,.846,-.6065),(.505,.843,-.6065),(.503,.778,-.6065),(.413,.781,-.6065)],(0,0,1),rect='stickerB')
box(D,'vinyl',(.52,.628,-.70),(.56,.012,.20),.004,tint=V1);box(D,'vinyl',(.52,.652,-.603),(.56,.050,.010),.004,tint=V1);box(D,'canvasB',(.42,.652,-.70),(.20,.032,.13),.006,rot=(0,.2,0));box(D,'vinyl',(.62,.648,-.70),(.12,.024,.10),.003,rot=(0,-.3,0),faces={'+y':'notebook'})
# things that live on the dashboard
def lay(p,rect,c,w,h,yaw,y): cc,ss=math.cos(yaw),math.sin(yaw);q=lambda a,b:(c[0]+a*cc+b*ss,y,c[1]-a*ss+b*cc);quad(p,None,[q(-w/2,-h/2),q(w/2,-h/2),q(w/2,h/2),q(-w/2,h/2)],(0,1,0),rect=rect)
D.push((.23,.9465,-.77),(0,.35,0));box(D,'rubber',(0,0,0),(.102,.014,.064),.002,tint='#8f95a0',faces={'+y':'cassette'});D.pop()
quad(D,None,[(.300,.976,-.668),(.372,.984,-.668),(.380,.901,-.609),(.308,.893,-.609)],(0,.2,1),rect='photo');lay(D,'note',(-.10,-.735),.075,.075,-.25,.9425)
quad(D,None,[(.66,.9460,-.98),(.92*.9,.9460,-1.04),(.80,.9460,-.80),(.60,.9460,-.76)],(0,1,0),rect='map')
# head-up display: projector on the shelf, coated combiner glass standing in front of the windscreen
box(D,'steel',(-.55,.950,-1.035),(.200,.030,.085),.008,tint='#7d837f');box(D,'rubber',(-.55,.967,-1.040),(.150,.006,.040),.002);box(D,'white',(-.55,.9695,-1.040),(.120,.002,.018),.0,tint='#9fd0a4')
tube(D,'rubber',[(-.45,.948,-1.03),(-.38,.944,-.95),(-.36,.945,-.80),(-.345,.95,-.69)],.0045,n=5,seg=8)
hu=unit(A_(0,math.cos(.44),math.sin(.44)));hn=unit(A_(0,-math.sin(.44),math.cos(.44)));hc=A_(-.55,1.067,-1.12)-hn*.0035
for s in (-1,1): a=hc+A_(s*.19,0,0)-hu*.095;cyl(D,'steel',a+A_(0,-.040,.020),a,.006,n=7);box(D,'steel',a+hu*.008,(.030,.028,.012),.003,rot=(.44,0,0))
Cb=part('HUD_Combiner','combiner',explode=(0,.55,-.35));q=[(-.225,-.070),(-.205,-.090),(.205,-.090),(.225,-.070),(.225,.070),(.205,.090),(-.205,.090),(-.225,.070)];Cb.add([hc+A_(1,0,0)*a+hu*b for a,b in q],[hn]*8,[ruv('film',.5+a,.5+b) for a,b in q],(1,1,1),[list(range(8))],'glass')
Fr=[hc+A_(1,0,0)*a+hu*b for a,b in q+[q[0]]]
for a,b in zip(Fr,Fr[1:]): cyl(D,'steel',a,b,.0022,n=5,caps=False)
# steering column (the wheel turns, this stays)
ca=A_(0,math.sin(.29),math.cos(.29));wc=A_(-.41,.89,-.465);cyl(D,'rubber',wc-ca*.036,wc-ca*.25,.034,.042,n=12);cyl(D,'rubber',wc-ca*.070+A_(-.03,0,0),wc-ca*.052+A_(-.150,.030,0),.006,n=6);cyl(D,'rubber',wc-ca*.070+A_(.03,0,0),wc-ca*.052+A_(.140,.012,0),.006,n=6)
Sw=part('SteeringWheel','wheel_steer',(-.41,.89,-.465),free='cabin',axis=[0,0,1],tilt=-.29);nu,nv=40,9;G=[];N=[];U=[]
for i in range(nu+1):
    a=2*math.pi*i/nu;c=A_(.179*math.sin(a),.179*math.cos(a),0);d=unit(c);r=.0150+.0007*(i%2);G.append([wc+c+(d*math.cos(b)+A_(0,0,1)*math.sin(b))*r for b in np.linspace(0,2*math.pi,nv+1)]);N.append([d*math.cos(b)+A_(0,0,1)*math.sin(b) for b in np.linspace(0,2*math.pi,nv+1)]);U.append([suv('leather',i/nu*1.12,j*.0105,0,.4,2,.1) for j in range(nv+1)])
patch(Sw,G,U,lambda G:np.array(N),N=np.array(N))
for a in (1.48,-1.48,math.pi): d=A_(math.sin(a),math.cos(a),0);Sw.push(wc,(0,0,-a));box(Sw,'steel',(0,.105,.002),(.034,.135,.010),.004,tint='#9da39e');box(Sw,'rubber',(0,.105,.0085),(.012,.090,.004),.001);Sw.pop()
Sw.push(wc);box(Sw,'rubber',(0,0,.012),(.138,.092,.030),.014);card(Sw,'horn',(0,0,.0285),.052,.052);Sw.pop()
for a in (.95,2.6,5.0): d=A_(math.sin(a),math.cos(a),0);Sw.push(wc+d*.179,(0,0,-a));box(Sw,'tape',(0,0,0),(.034,.034,.034),.012);Sw.pop()
Gp=part('GearLever','gear',(.015,.48,-.24),free='cabin',axis=[1,0,0]);gc=A_(.015,.48,-.24);cyl(Gp,'chrome',gc+A_(0,.10,0),gc+A_(0,.222,0),.0085,.007,n=8);lathe(Gp,'veneer',gc+A_(0,.212,0),[(.010,0),(.020,.006),(.028,.022),(.029,.036),(.023,.050),(.012,.059),(0,.062)],n=14)
Nd=part('SpeedNeedle','needle',(-.478,.892,-.576),free='cabin',axis=[0,0,1]);nc=A_(-.478,.892,-.587);Nd.add([nc+A_(-.0035,-.012,0),nc+A_(.0035,-.012,0),nc+A_(.0010,.050,0),nc+A_(-.0010,.050,0)],[(0,0,1)]*4,[suv('white',.01*i,.02,.3,.5,1,.1) for i in range(4)],lin('#e88a4a'),[[0,1,2,3]],'surface');cyl(Nd,'rubber',nc+A_(0,0,-.002),nc+A_(0,0,.005),.0075,n=10)
Wp=part('Wiper','wiper',free='outside');cyl(Wp,'steel',(0,0,-.010),(0,0,.012),.012,n=8);cyl(Wp,'steel',(0,.002,.002),(.270,.034,.006),.0050,n=6);box(Wp,'rubber',(.24,.039,.015),(.53,.013,.012),.003,rot=(0,0,.044));box(Wp,'steel',(.24,.041,.007),(.36,.006,.006),.002,rot=(0,0,.044))
# ------------------------------------------------ seats ------------------------------------------------
def cushion(p,c,size,rot=None,mat='cloth',tint='#ffffff',sq=.30,n=(8,20),pipe=True,off=0.):
    """size = width, thickness, length; stripes run along the length"""
    M=rotm(rot);g=lambda v,e:math.copysign(abs(v)**e,v);V=[];Nn=[];U=[];w,t,l=size
    for j in range(n[0]+1):
        ph=-math.pi/2+math.pi*j/n[0]
        for i in range(n[1]+1):
            th=2*math.pi*i/n[1]+.0001;q=A_(g(math.cos(ph),sq)*g(math.cos(th),sq),g(math.sin(ph),sq*1.4),g(math.cos(ph),sq)*g(math.sin(th),sq));m=A_(g(math.cos(ph),2-sq)*g(math.cos(th),2-sq),g(math.sin(ph),2-sq*1.4),g(math.cos(ph),2-sq)*g(math.sin(th),2-sq));V.append(q*A_(w,t,l)/2);Nn.append(m/A_(w,t,l));U.append(suv(mat,(q[2]+1)*l/2+(q[1])*t*.5,(q[0]+1)*w/2,off,.0,l,w,fit=w>.45))
    b=n[1]+1;p.add(np.array(V)@M.T+A_(*c),np.array(Nn)@M.T,U,lin(tint),[[j*b+i,j*b+i+1,j*b+b+i+1,j*b+b+i] for j in range(n[0]) for i in range(n[1])],'surface')
    if pipe:
        q=[]
        for i in range(25): th=2*math.pi*i/24;q.append(M@(A_(g(math.cos(th),sq)*w*.497,t*.27,g(math.sin(th),sq)*l*.497))+A_(*c))
        tube(p,'leather',q,.0055,n=5,seg=24,tint='#e8cfae')
def seat(name,x):
    S=part(name,'inside',(x,.474,.012),(0,.9,.1) if x<0 else (0,1.05,.1));tl=.12
    for s in (-1,1): box(S,'steel',(x+s*.24,.490,.03),(.030,.022,.60),.004);box(S,'steel',(x+s*.24,.530,.03),(.020,.070,.46),.004)
    box(S,'leather',(x,.590,.020),(.630,.085,.540),.022);cushion(S,(x,.652,.006),(.600,.112,.540));
    for s in (-1,1): cushion(S,(x+s*.283,.655,.012),(.075,.125,.545),mat='leather',pipe=False,n=(6,14))
    B=(x,.905,.330);S.push(B,(tl,0,0));box(S,'leather',(0,0,.030),(.625,.610,.075),.026);box(S,'canvasB',(0,-.08,.071),(.42,.24,.012),.005);box(S,'leather',(0,.036,.076),(.43,.018,.014),.004,tint='#e8cfae');[box(S,'leather',(0,y,.069),(.56,.007,.004),.001,tint='#e8cfae') for y in (.20,.235)]
    S.pop();S.push(B,(math.pi/2+tl,0,0));cushion(S,(0,-.030,0),(.500,.105,.585),off=1.7);[cushion(S,(s*.283,-.028,0),(.080,.120,.590),mat='leather',pipe=False,n=(6,14)) for s in (-1,1)];S.pop()
    S.push(B,(tl,0,0));[cyl(S,'chrome',(s*.09,.30,.02),(s*.09,.385,.02),.0075,n=7) for s in (-1,1)];S.push((0,.410,.010));S.pop();S.pop()
    S.push((x,1.262,.385),(math.pi/2+tl,0,0));cushion(S,(0,0,0),(.300,.100,.150),mat='leather',tint='#f0d8c4',n=(6,16));S.pop()
    cyl(S,'rubber',(x+(.345 if x<0 else -.345),.560,.215),(x+(.362 if x<0 else -.362),.560,.215),.034,n=12)
    return S
S=seat('SeatFL',-.416);quad(S,'tape',[(-.50,.7125,-.02),(-.36,.7125,-.05),(-.35,.7125,.00),(-.49,.7125,.03)],(0,1,0),g=(2,1))
S=seat('SeatFR',.416);quad(S,'tape',[(.50,.7125,-.13),(.56,.7125,-.12),(.54,.7125,.07),(.48,.7125,.06)],(0,1,0),g=(1,2));lay(S,'map',(.37,.06),.23,.165,.5,.7140)
Bn=part('RearBench','rearBench',(0,.48,1.50),(0,1.15,.25),axis=[1,0,0])
box(Bn,'leather',(0,.585,1.190),(1.56,.190,.620),.030);[cushion(Bn,(s*.395,.700,1.180),(.775,.130,.640),n=(8,24),off=s) for s in (-1,1)]
box(Bn,'leather',(0,.925,1.520),(1.55,.560,.075),.030)
for s in (-1,1): Bn.push((s*.395,.940,1.462),(math.pi/2+.10,0,0));cushion(Bn,(0,-.02,0),(.770,.115,.540),n=(8,24),off=2+s);Bn.pop();cushion(Bn,(s*.52,1.275,1.498),(.33,.13,.10),mat='leather',tint='#f0d8c4',n=(6,16))
quad(Bn,'tape',[(.18,.7700,1.02),(.36,.7700,1.05),(.35,.7700,1.10),(.17,.7700,1.07)],(0,1,0),g=(2,1));quad(Bn,'tape',[(.24,.7705,.99),(.29,.7705,.99),(.28,.7705,1.14),(.23,.7705,1.14)],(0,1,0))
for x in (-.33,.05,.36): box(Bn,'rubber',(x,.795,1.345),(.040,.075,.026),.005,rot=(-.3,0,0));box(Bn,'white',(x,.838,1.334),(.032,.012,.022),.002,tint='#c2402f')
for s in (-1,1): q=curve([(s*.77,1.42,1.60),(s*.70,1.16,1.44),(s*.52,.92,1.372),(s*.38,.80,1.345)],7);patch(Bn,[[k+A_(d,d*.4*s,0) for k in q] for d in (-.021,.021)],[[suv('web',i*.11,j*.05,2,0,2,.05) for i in range(8)] for j in (0,1)],(0,.3,-1))
Pr=part('CabinThings','rearBench',explode=(0,1.45,.25)) # her bag, notebook and blanket ride on the bench
box(Pr,'canvasG',(-.545,.895,1.185),(.34,.225,.215),.040);box(Pr,'canvasG',(-.545,.985,1.120),(.345,.085,.115),.020,tint='#d8d8c8');[box(Pr,'leather',(-.545+s*.095,.930,1.066),(.030,.150,.010),.003) for s in (-1,1)];[box(Pr,'chrome',(-.545+s*.095,.895,1.060),(.036,.022,.006),.002) for s in (-1,1)];tube(Pr,'leather',[(-.66,1.00,1.20),(-.62,1.09,1.22),(-.47,1.09,1.22),(-.43,1.00,1.20)],.009,n=5,seg=8)
Pr.push((.255,.7815,1.135),(0,math.pi+.28,0));box(Pr,'white',(0,0,0),(.200,.018,.265),.002,tint='#e6d9b8',faces={'+y':'notebook'});cyl(Pr,'timber',(-.02,.014,-.09),(.05,.014,.09),.0045,n=6,tint='#d88a4a');Pr.pop()
cushion(Pr,(.60,.815,1.20),(.30,.085,.36),mat='canvasR',pipe=False);cushion(Pr,(.60,.872,1.20),(.28,.060,.33),mat='canvasB',pipe=False)
# ------------------------------------------------ cargo ------------------------------------------------
C=part('CargoDeck','inside',explode=(0,.6,.7))
for i in range(4): box(C,'timber',(0,.555,1.655+i*.105),(1.66,.026,.100),.004,tint='#e6d6c0' if i%2 else '#cdbba4')
for s in (-1,1): box(C,'steel',(s*.60,.528,1.81),(.040,.028,.42),.004);box(C,'steel',(s*.70,.578,1.70),(.026,.018,.05),.003)
C=part('StorageModule','rearBench',explode=(0,1.0,.95)) # loose cargo; the sleeping platform replaces it together with the bench
box(C,'timber',(.42,.665,1.815),(.46,.195,.30),.006,faces={'+z':'crate','-z':'crate'});[box(C,'timber',(.42,.765,1.700+k*.115),(.45,.012,.100),.003,tint='#d8c4a8') for k in range(3)]
box(C,'white',(-.10,.640,1.80),(.36,.140,.20),.012,tint='#a4553d');box(C,'white',(-.10,.722,1.80),(.365,.030,.205),.010,tint='#b9654a');tube(C,'steel',[(-.18,.735,1.80),(-.16,.775,1.80),(-.04,.775,1.80),(-.02,.735,1.80)],.007,n=5,seg=7)
box(C,'canvasG',(-.52,.690,1.80),(.20,.245,.26),.024,faces={'-z':'jerry','+z':'jerry'});cyl(C,'steel',(-.47,.810,1.80),(-.47,.840,1.80),.024,n=10)
for r_ in range(3): tube(C,'tape',[(.42+(.083+.004*r_)*math.sin(k*math.pi/6),.783+r_*.019,1.80+(.083+.004*r_)*math.cos(k*math.pi/6)) for k in range(13)],.0115,n=6,seg=24,tint='#d8c4a0')
# ------------------------------------------------ things hanging from the roof ------------------------------------------------
Rf=part('RoofFittings','roofFittings',explode=(0,.80,-.15))
cyl(Rf,'rubber',(0,1.500,-.905),(0,1.412,-.842),.009,n=8);box(Rf,'rubber',(0,1.392,-.834),(.286,.092,.034),.012)
for x,r_ in ((-.447,.0),(.447,-.05)): box(Rf,'headliner',(x,1.478,-.900),(.60,.020,.155),.008,rot=(.16+r_,0,0),tint='#cfc6b2');cyl(Rf,'chrome',(x-.31,1.482,-.955),(x+.31,1.482,-.955),.005,n=6)
box(Rf,'white',(-.62,1.466,-.900),(.115,.004,.075),.001,rot=(.16,0,0),faces={'-y':'note'})
tube(Rf,'canvasR',[(.030,1.350,-.832),(.032,1.31,-.830),(.030,1.262,-.832)],.0018,n=4,seg=3);lathe(Rf,'chrome',(.030,1.205,-.832),[(.018,0),(.017,.018),(.011,.040),(.004,.055)],n=12,tint='#ffe2a0');quad(Rf,'canvasR',[(.020,1.204,-.832),(.040,1.204,-.832),(.044,1.150,-.830),(.016,1.150,-.834)],(0,0,1),'#ffffff') # wind bell
for s in (-1,1): tube(Rf,'rubber',[(s*.842,1.470,.62),(s*.822,1.448,.64),(s*.822,1.448,.78),(s*.842,1.470,.80)],.008,n=5,seg=8)
# ------------------------------------------------ anchors for the game ------------------------------------------------
ANCHORS={'Camera_Driver':[-.41,1.212,.135],'Camera_Rear':[-.055,1.295,.538],'Camera_RepairInside':[.138,1.235,1.036],'Camera_RepairOutside':[2.131,1.235,1.036],'Camera_ThirdPerson_Target':[0,1.1,0],'Camera_Inspect_Engine':[0,1.75,-2.6],'Camera_Inspect_Cabin':[.04,1.35,.20],'Seat_Driver':[-.416,.705,.012],'Seat_Passenger':[.416,.705,.012],'Seat_RearL':[-.395,.765,1.18],'Seat_RearR':[.395,.765,1.18],'Hand_WheelL':[-.56,.94,-.45],'Hand_WheelR':[-.26,.94,-.45],'Hand_Gear':[.015,.742,-.24],'Foot_Clutch':[-.62,.572,-.803],'Foot_Brake':[-.43,.572,-.818],'Foot_Throttle':[-.25,.572,-.798],'HUD_Center':[-.55,1.067,-1.12],'Mount_Bed':[.31,.76,1.18],'Mount_Locker':[-.55,.83,1.54],'Mount_Lamp':[-.63,1.43,.93],'Lamp_HeadL':[-.655,.70,-2.14],'Lamp_HeadR':[.655,.70,-2.14],'Lamp_TailL':[-.706,.69,2.14],'Lamp_TailR':[.706,.69,2.14],'Exhaust':[-.58,.272,2.25],'WiperPivotL':[-.544,.952,-1.247],'WiperPivotR':[.284,.952,-1.247],'Mirror_L':[-1.055,1.02,-.831],'Mirror_R':[1.055,1.02,-.831],'Mirror_In':[0,1.393,-.812]}
WHEELS={'WheelFL':[-.856,.349,-1.395],'WheelFR':[.856,.349,-1.395],'WheelRL':[-.856,.349,1.425],'WheelRR':[.856,.349,1.425]}
if __name__=='__main__':
    t=0
    for p in Part.all: k=sum(len(f)-2 for f in p.f);t+=k*(4 if p.name=='Wheel' else 2 if p.name=='Wiper' else 1);print('%-22s %6d tris %6d verts'%(p.name,k,len(p.v)),'glass' if 'glass' in p.m else '')
    print('total',t)
