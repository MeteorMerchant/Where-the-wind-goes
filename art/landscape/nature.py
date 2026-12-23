"""Trees, stones, bushes and roadside pieces. Metres, Y up, each module stands on its own origin.
Vertex colour: rgb = tint and occlusion, alpha = how far the wind may move it (0 trunk .. 1 leaf)."""
import sys, os, json, math
import numpy as np
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here+'/../whitegrass'); sys.dont_write_bytecode=True
import kit
from kit import Part,box,cyl,lathe,tube,curve,lin,rotm
_a=json.load(open(here+'/textures/atlas.json')); AW,AH=_a['size']; PX=512.
kit.ATLAS={'surface':_a['strips'],'detail':_a['rects']}
def suv(name,a,b,a0,b0,L,H,fit=False):
    y,h=_a['strips'][name]; hm=h/PX-.012; k=1. if (H<=hm and not fit) else hm/H
    return ((a0+a)*PX/AW,1-(y+3+(b0*max(0,hm-H*k)+b*k)*PX)/AH)
def ruv(name,u,v,pad=1.): x,y,w,h=_a['rects'][name]; return ((x+pad+u*(w-2*pad))/AW,1-(y+pad+v*(h-2*pad))/AH)
kit.suv=suv; kit.ruv=ruv
META={}
def module(name,kind,**k): META[name]=dict(kind=kind,**k); p=Part(name); p.sway=[]; return p
def sway(p,w): # called after geometry was added
    n=len(p.v)-len(p.sway); p.sway+=list(np.broadcast_to(np.asarray(w,float),(n,)))
unit=lambda v:np.asarray(v,float)/max(np.linalg.norm(v),1e-9)
V3=lambda *q:np.array(q,float)
# ------------------------------------------------ trees ------------------------------------------------
def limb(p,mat,Q,Rr,sides,tint,flare=0,seed=0,H=8.):
    """tapered tube through Q with radii Rr; the foot of a trunk spreads into roots"""
    V=[];N=[];U=[];C=[];S=[];x=None;l=0;rr=np.random.default_rng(seed);ph=rr.random()*6.3;a0=rr.random()*4;m=len(Q);c0=np.array(lin(tint)) if isinstance(tint,str) else np.array(tint)
    for i in range(m):
        d=unit(Q[min(i+1,m-1)]-Q[max(i-1,0)]); x=kit.basis(d)[0] if x is None else unit(x-d*(x@d)); y=np.cross(d,x); l+=np.linalg.norm(Q[i]-Q[i-1]) if i else 0
        f=flare*math.exp(-l*4.6)
        for k in range(sides+1):
            t=2*math.pi*k/sides; e=1+f*(.55+.75*max(0,math.cos(t*4+ph))**2); n=x*math.cos(t)+y*math.sin(t); V.append(Q[i]+n*Rr[i]*e); N.append(n-d*f*.5); U.append(suv(mat,l*.8,k/sides*.2,a0,0,1,.2,True)); C.append(c0*(.62+.38*min(1,l*1.1) if flare else 1.)*(1-.16*max(0,-n[1]))); S.append(.10*(Q[i][1]/H)**2)
    w=sides+1; p.add(V,N,U,np.array(C),[[i*w+k,i*w+k+1,i*w+w+k+1,i*w+w+k] for i in range(m-1) for k in range(sides)],'surface'); sway(p,S)
def quadleaf(p,rect,c,ux,uy,n,col,w,flip=False):
    """card with its own centre; normals bulge outwards so a cluster shades as one rounded mass"""
    P=[c-ux-uy,c+ux-uy,c+ux+uy,c-ux+uy];u=[(0,1),(1,1),(1,0),(0,0)];u=[(1-a,b) for a,b in u] if flip else u
    p.add(P,[unit(n+unit(q-c)*.55) for q in P],[ruv(rect,*q) for q in u],np.array(col),[[0,1,2,3]],'cutout'); sway(p,w)
def grow(seed,H,trunk,style):
    """returns limbs [(level, points, radii)] and leaf sites [(point, direction, level)]"""
    r=np.random.default_rng(seed);L=[];tips=[];S=style
    def go(p,d,l,r0,lev,far):
        n=max(3,int(6-lev*1.0)) if lev else 9;Q=[p.copy()];Rr=[r0];kids=[];q=p.copy();dd=d.copy();side=0
        end=r0*(S['taper'] if lev else S['trunk_taper'])
        for i in range(n):
            t=(i+1)/n;dd=unit(dd+r.normal(size=3)*S['wander']*(1+lev*.35)+V3(S['wind']*(.05+.05*lev),S['up'][min(lev,3)]*(.10+.10*t),0));q=q+dd*l/n;Q.append(q.copy());Rr.append(r0+(end-r0)*t**.85)
        L.append((lev,np.array(Q),np.array(Rr)))
        if lev>=S['depth']: tips.append((q,dd,lev));tips.append((Q[-2],dd,lev)) if lev<4 and r.random()<.6 else None;return
        k=S['kids'][lev];ga=r.random()*6.3
        for j in range(k):
            t=S['from'][lev]+(1-S['from'][lev])*((j+.35+.5*r.random())/k);f=t*n;i=min(int(f),n-1);pt=Q[i]+(Q[i+1]-Q[i])*(f-i);rr=Rr[i]+(Rr[i+1]-Rr[i])*(f-i);tan=unit(Q[i+1]-Q[i]);ga+=2.399+r.normal()*.3;x,y=kit.basis(tan)[:2];out=x*math.cos(ga)+y*math.sin(ga);an=S['angle'][lev]*(1+r.normal()*.14)*(1.12-.35*t)
            nd=unit(tan*math.cos(an)+out*math.sin(an));ll=l*S['len'][lev]*(1.18-.62*t if lev==0 else 1.12-.45*t)*(.85+.3*r.random());go(pt,nd,ll,rr*(.60+.14*r.random()),lev+1,far+t*l)
        # the leader itself goes on as a fork rather than stopping
        x,y=kit.basis(dd)[:2];ga=r.random()*6.3
        for j in range(2): o=(x*math.cos(ga)+y*math.sin(ga))*(1 if j else -1);go(q,unit(dd*math.cos(.42)+o*math.sin(.42)),l*S['len'][lev]*(.72+.2*r.random()),end*.80,lev+1,far+l)
    go(V3(0,-.12,0),unit(V3(S['lean'],1,S['lean']*.4)),H*S['bole'],trunk,0,0)
    return L,tips
BASE=dict(taper=.42,trunk_taper=.62,wander=.085,wind=.0,up=(.6,.7,.5,.3),depth=3,kids=(5,3,2),lean=.05,angle=(1.0,.85,.8),len=(.62,.58,.55),bole=.46)
BASE['from']=(.52,.35,.35)
def tree(name,seed,H,trunk,style,bark,leaves,size,crown,card=1.,tint='#ffffff',cool=1.,sparse=0.,dead=False):
    S={**BASE,**style};L,tips=grow(seed,H,trunk,S);top=max(q[1].max() if False else q[1][:,1].max() for q in L);k=H/ (top+size*.35);r=np.random.default_rng(seed+9)
    P=np.array([t[0] for t in tips])*k;cen=np.array([P[:,0].mean(),P[:,1].mean()-(.10 if not dead else 0)*H,P[:,2].mean()]);ext=np.maximum(np.percentile(np.abs(P-cen),92,axis=0),.3)
    for lod in (0,1):
        p=module(name+'_%d'%lod,'tree',height=H)
        sides=((10,7,5,3,3) if not dead else (10,6,4,3,3)) if lod==0 else ((5,4,3,0,0) if not dead else (6,4,3,3,0))
        for j,(lev,Q,Rr) in enumerate(L):
            if not sides[lev] or (lod and lev==2 and not dead and j%2) or (lod and dead and lev==3 and j%2): continue
            Q=Q*k;Rr=np.maximum(Rr*k,.006)
            if lod: ix=[0,1,len(Q)//2,len(Q)-1] if lev==0 else [0,len(Q)-1];Q=Q[ix];Rr=Rr[ix]
            limb(p,bark,Q,Rr,sides[lev],tint,flare=.95 if lev==0 else 0,seed=seed*31+j,H=H)
        # leaf masses: shade gathers in the heart and the underside of the crown
        sites=[(P[i],tips[i][1]) for i in range(len(P)) if r.random()>sparse]
        if lod: sites=sites[::3] if not dead else sites
        rr=np.random.default_rng(seed+77)
        for c,d in sites:
            o=(c-cen)/ext;depth=min(1,np.linalg.norm(o)*.80);n=unit(o+V3(0,.35,0));sh=(.40+.60*depth**1.3)*(.80+.20*np.clip(.5+o[1]*.7,0,1));s=size*(.78+.5*rr.random())*(1.75 if lod else 1)*.5
            hue=np.array([1+.05*rr.normal(),1+.03*rr.normal(),1+.04*rr.normal()]);col=np.clip(np.array([1,1,1])*sh*hue*np.array([.92+.08*depth,.96+.04*depth,1.02-.02*depth]),0,1);a=rr.random()*3.14
            for q in range(1 if lod else 2):
                rect=leaves[rr.integers(len(leaves))];a+=1.57;h=V3(math.cos(a),0,math.sin(a));up=unit(V3(0,1,0)*.86+n*.5+rr.normal(size=3)*.25);h=unit(h-up*(h@up))
                quadleaf(p,rect,c+up*s*(.25 if not dead else .75),h*s*card,up*s,n if not dead else V3(0,1,0),col if not dead else np.clip(np.array(lin(tint))*(.75+.25*depth),0,1),.35+.35*min(1,c[1]/H),rr.random()<.5)
tree('elm_a',3,8,.24,dict(bole=.42,kids=(6,3,2)),'bark',['elm0','elm1'],1.50,None)
tree('elm_b',14,8,.27,dict(bole=.36,kids=(5,4,2),angle=(1.12,.9,.8),len=(.80,.56,.5),wind=.35,lean=.10),'bark',['elm1','elm0'],1.55,None)
tree('poplar',25,10,.17,dict(bole=.86,trunk_taper=.22,kids=(17,2,1),angle=(.48,.5,.6),len=(.34,.5,.5),up=(1.6,1.7,1.0,.4),depth=2,wander=.04,lean=.02)|{'from':(.20,.35,.4)},'pale',['pop0','pop1'],1.28,None)
tree('amber',37,7,.21,dict(bole=.40,kids=(5,3,2),wind=.25),'bark',['och0','och0','elm1'],1.32,None,sparse=.20)
tree('willow',48,7,.23,dict(bole=.38,kids=(6,4,1),angle=(.95,.9,.9),up=(.6,.4,-.5,-1.2),len=(.70,.6,.6)),'bark',['wil0'],1.45,None)
DEAD=dict(bole=.44,kids=(5,3,2,1),depth=4,wander=.15,angle=(.9,.8,.75,.7),len=(.66,.60,.58,.55),up=(.7,1.1,.6,.4))|{'from':(.50,.30,.25,.3)}
tree('dead_a',61,7,.21,DEAD,'dead',['twig0','twig1'],1.0,None,sparse=.90,dead=True)
tree('dead_b',73,7,.25,{**DEAD,'bole':.52,'kids':(4,3,2,1),'wind':.7,'lean':.16},'dead',['twig1'],1.10,None,sparse=.90,dead=True)
tree('dead_c',85,6,.27,{**DEAD,'bole':.66,'kids':(3,2,1,1),'trunk_taper':.52,'depth':3},'dead',['twig0'],.95,None,sparse=.80,dead=True)
TREES=['elm_a','elm_b','poplar','amber','willow','dead_a','dead_b','dead_c']
# ------------------------------------------------ stones ------------------------------------------------
def ico(n):
    t=(1+5**.5)/2;v=[unit(q) for q in [(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)]];f=[(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]
    for _ in range(n):
        c={};g=[]
        def m(a,b):
            k=(min(a,b),max(a,b))
            if k not in c: v.append(unit(v[a]+v[b]));c[k]=len(v)-1
            return c[k]
        for a,b,d in f: x,y,z=m(a,b),m(b,d),m(d,a);g+=[(a,x,z),(b,y,x),(d,z,y),(x,y,z)]
        f=g
    return np.array(v),f
def stone(name,seed,size,cuts=15,sub=2,bed=.0):
    """a boulder split along random planes; bedding shows as ledges"""
    r=np.random.default_rng(seed);D,F=ico(sub);Nc=r.normal(size=(cuts,3));Nc[:,1]*=.8;Nc/=np.linalg.norm(Nc,axis=1)[:,None];h=.62+.38*r.random(cuts);t=D@Nc.T;R_=np.where(t>.05,h/np.maximum(t,.05),9).min(1);w=np.argmin(np.where(t>.05,h/np.maximum(t,.05),9),1);X=D*np.minimum(R_,1.25)[:,None]
    if bed: X[:,[0,2]]*=(1+bed*np.sign(np.sin(X[:,1]*13+X[:,0]*2)))[:,None]
    X+=.018*np.sin(X[:,[1,2,0]]*17+seed)+.012*np.sin(X[:,[2,0,1]]*31);X*=np.array(size);X[:,1]+=size[1]*.52
    p=module(name,'stone');V=[];N=[];U=[];C=[];FF=[];sm=np.stack([Nc[i] for i in w])/np.array(size);sm/=np.linalg.norm(sm,axis=1)[:,None]
    for f in F:
        a,b,c=(X[i] for i in f)
        if max(a[1],b[1],c[1])<-.02: continue
        n=unit(np.cross(b-a,c-a));n=n if n@(a+b+c-3*V3(0,size[1]*.5,0))>0 else -n;ax=int(np.argmax(np.abs(n)));base=len(V)
        for i in f:
            q=X[i];u,v=((q[2],q[1]) if ax==0 else (q[0],q[2]) if ax==1 else (q[0],q[1]));V.append(q);N.append(unit(n*.75+sm[i]*.6));U.append(suv('rock',u*.42,np.clip((v/max(size[1] if ax!=1 else size[2],.2)+ (.0 if ax!=1 else .5)),0,1)*.42,seed*.37%4,0,1,.43,True));up=max(0,n[1]);gr=np.clip(q[1]/(size[1]*.35),0,1);moss=up**3*.55;C.append(np.array([1,1,1])*(.50+.50*gr)*(1-moss)+np.array([.60,.68,.34])*moss*(.5+.5*gr))
        FF.append([base,base+1,base+2])
    p.add(V,N,U,np.array(C),FF,'surface');sway(p,0);return p
stone('stone_a',101,(1.25,.85,1.0),bed=.02);stone('stone_b',102,(1.6,1.45,1.15),14,bed=.03);stone('stone_c',103,(.95,.50,1.15),12);stone('stone_d',104,(2.1,.80,1.4),13,bed=.045);stone('slab',105,(1.0,.24,.75),11,2)
p=module('pebbles','stone');r=np.random.default_rng(9)
for i in range(9):
    x,z=r.normal()*.34,r.normal()*.34;s=.035+.075*r.random();D,F=ico(0);X=D*np.array([s,s*.6,s*.8])*(1+.18*r.normal(size=(len(D),1)))+V3(x,s*.2,z);p.add(X,D,[suv('rock',q[0],(q[1]+.06),i*.4,.4,1,.2) for q in X],np.clip(.62+.3*D[:,1:2]+.2,0,1)*np.ones((len(D),3)),[list(f) for f in F],'surface');sway(p,0)
# ------------------------------------------------ bushes, weeds ------------------------------------------------
def bush(name,seed,rects,n,rad,hgt,size,tint,stems=5,twig='bark',sw=.5):
    r=np.random.default_rng(seed);p=module(name,'bush')
    for i in range(stems): a=i*2.4;q=V3(math.cos(a)*rad*.5,hgt*.62,math.sin(a)*rad*.5);limb(p,twig,np.array([V3(0,-.05,0),q*.5+V3(0,.05,0),q]),np.array([.028,.018,.008]),3,'#ffffff',seed=seed+i,H=3)
    for i in range(n):
        ph=math.acos(1-(i+.5)/n*.98);a=i*2.399;d=V3(math.sin(ph)*math.cos(a),math.cos(ph),math.sin(ph)*math.sin(a));c=d*V3(rad,hgt*.72,rad)*.62+V3(0,hgt*.24,0);s=size*(.8+.4*r.random())*.5;n_=unit(d+V3(0,.3,0));h=unit(np.cross(V3(0,1,0),d)+r.normal(size=3)*.2);up=unit(np.cross(d,h)+d*.2);up=up if up[1]>0 else -up;col=np.array(lin(tint))*(.52+.48*max(0,d[1])+.10*r.normal())
        quadleaf(p,rects[r.integers(len(rects))],c,h*s,up*s,n_,np.clip(col,0,1),sw,r.random()<.5)
    return p
bush('sage',201,['sage0'],15,.62,.72,.78,'#ffffff');bush('bramble',202,['bram0','bram0','elm1'],20,.95,1.15,.95,'#f4efe6',7);bush('thicket',203,['wil0','elm0'],24,1.35,1.9,1.35,'#eef0e4',8)
p=bush('tumble',204,['twig0','twig1'],13,.50,.72,.80,'#e8cfa4',0,sw=.3)
def cards(name,rects,w,h,n=3,sw=.9,kind='bush',tint='#ffffff'):
    p=module(name,kind);r=np.random.default_rng(len(name))
    for i in range(n): a=i*math.pi/n+.2;d=V3(math.cos(a),0,math.sin(a));P=[-d*w/2,d*w/2,d*w/2+V3(0,h,0),-d*w/2+V3(0,h,0)];p.add(P,[(0,1,0)]*4,[ruv(rects[i%len(rects)],*q) for q in ((0,1),(1,1),(1,0),(0,0))],np.array(lin(tint)),[[0,1,2,3]],'cutout');sway(p,[0,0,sw,sw])
cards('dock',['w_dock'],.62,.50);cards('thistle',['w_thistle'],.60,.52);cards('reed',['g_reed'],.80,1.35,3)
p=module('litter','flat');q=[(-.5,.012,.25),(.5,.012,.25),(.5,.016,-.25),(-.5,.016,-.25)];p.add(q,[(0,1,0)]*4,[ruv('litter',*u) for u in ((0,1),(1,1),(1,0),(0,0))],(1,1,1),[[0,1,2,3]],'cutout');sway(p,0)
# ------------------------------------------------ roadside pieces ------------------------------------------------
def solid(name,**k): return module(name,'prop',**k)
def fin(p): sway(p,0)
def rough(p,mat,Q,Rr,sides=6,tint='#ffffff',seed=1): limb(p,mat,np.array(Q,float),np.array(Rr,float),sides,tint,seed=seed,H=1e6)
def capoff(p,mat,c,d,r,tint='#d8c3a0',seed=1): # splintered end
    d=unit(d);x,y=kit.basis(d)[:2];g=np.random.default_rng(seed);V=[c+d*r*.25]+[c+(x*math.cos(a)+y*math.sin(a))*r*(1.0)+d*r*g.random()*1.6 for a in np.linspace(0,5.24,6)];p.add(V,[d]*7,[suv(mat,.02*i,.05,g.random(),.3,1,.1) for i in range(7)],lin(tint),[[0,i,i%6+1] for i in range(1,7)],'surface');sway(p,0)
p=solid('marker');box(p,'white',(0,.32,0),(.125,.70,.125),.014,vert=True,wear=1.1);box(p,'red',(0,.52,0),(.131,.14,.131),.006);box(p,'white',(0,.675,0),(.105,.02,.105),.008,tint='#d8d0bc');box(p,'iron',(0,.42,.066),(.055,.03,.006),.002,tint='#e8b25a');fin(p)
p=solid('marker_b');box(p,'concrete',(0,.17,0),(.125,.40,.125),.016,vert=True);box(p,'white',(.05,.055,.36),(.125,.125,.42),.016,rot=(0,.25,.1));box(p,'red',(.02,.055,.24),(.131,.131,.12),.006,rot=(0,.25,.1));cyl(p,'rust',(0,.35,0),(.02,.44,.03),.008,n=4);fin(p)
for k,(h,l) in enumerate(((1.13,.03),(1.02,-.09))):
    p=solid('fence_post%d'%k);rough(p,'timber',[(0,-.15,0),(l*.4,h*.5,.01),(l,h,0)],[.078,.070,.060],7,'#fff2e0',k+5);capoff(p,'timber',V3(l,h,0),(l*.3,1,0),.058,seed=k);[tube(p,'iron',[(l*y+.075*math.cos(a),y+.004*j,.075*math.sin(a)) for j,a in enumerate(np.linspace(0,6.6,9))],.004,n=3,seg=9) for y in (.40,.89)];fin(p)
p=solid('fence_rail',along='z');rough(p,'timber',[(0,0,-.06),(.012,.012,.7),(0,0,1.44)],[.040,.046,.038],6,'#e2d3bf',9);capoff(p,'timber',V3(0,0,1.44),(0,0,1),.037,seed=4);capoff(p,'timber',V3(0,0,-.06),(0,0,-1),.037,seed=5);fin(p)
p=solid('fence_broken',along='z');rough(p,'timber',[(0,0,-.05),(.0,-.03,.45),(.02,-.10,.82)],[.040,.044,.036],6,'#d8c8b4',10);capoff(p,'timber',V3(.02,-.10,.82),(0,-.3,1),.036,seed=7);fin(p)
p=solid('snag');rough(p,'dead',[(0,-.15,0),(.04,.3,.02),(.14,.72,0),(.24,1,.0)],[.19,.135,.115,.075],9,'#fff6ea',21);capoff(p,'timber',V3(.24,1,0),(.3,1,0),.074,seed=2);rough(p,'dead',[(.12,.62,0),(.30,.80,.07),(.40,.98,.11)],[.045,.030,.012],5,'#d8ccc0',22);fin(p)
p=solid('log');rough(p,'dead',[(0,.10,0),(.7,.12,.20),(1.4,.10,.42),(2.06,.13,.66)],[.135,.125,.115,.095],9,'#d0c4b6',23);capoff(p,'timber',V3(2.06,.13,.66),(1,0,.3),.095,seed=3);capoff(p,'timber',V3(0,.10,0),(-1,0,-.3),.13,seed=6);rough(p,'dead',[(.9,.17,.25),(1.0,.42,.10),(1.18,.60,.05)],[.04,.026,.01],5,'#d0c4b6',24);fin(p)
def pole(name,xf):
    p=solid(name);rough(p,'timber',[(0,-.4,0),(.0,1.6,0),(.02,4.6,.0),(.03,7.86,.0)],[.150,.138,.120,.096],10,'#f2dfca',31);capoff(p,'timber',V3(.03,7.86,0),(0,1,0),.094,'#b09a84',seed=8)
    box(p,'timber',(.02,7.35,.0),(2.62,.125,.105),.010,tint='#e0ccb4');
    for s in (-1,1): cyl(p,'rust',(.02,6.52,.06),(.02+.86*s,7.30,.06),.016,n=5);
    for j in (-1,0,1): lathe(p,'white',(j+.0,7.41,0),[(.020,0),(.055,.02),(.058,.05),(.030,.065),(.050,.085),(.050,.115),(.026,.13),(.040,.15),(.030,.18),(0,.19)],n=8,tint='#7fa39a')
    for y in (1.0,1.23,5.62,6.24): lathe(p,'rust',(.01,y,0),[(.143-.006*y,-.022),(.147-.006*y,.022)],n=10)
    box(p,'white',(0,1.66,.143),(.17,.23,.008),.002,vert=True);box(p,'iron',(0,1.69,.150),(.07,.035,.004),.001);
    for i in range(6): s=1 if i%2 else -1;cyl(p,'rust',(s*.10,2.3+i*.42,0),(s*.27,2.32+i*.42,0),.010,n=4,caps=False)
    if xf:
        lathe(p,'concrete',(-.36,5.86,0),[(0,-.03),(.20,0),(.215,.05),(.215,.62),(.19,.68),(0,.70)],n=12,tint='#8fa39a');[box(p,'rust',(-.36+.225*math.cos(a),6.19,.225*math.sin(a)),(.05,.50,.012),.002,rot=(0,-a,0)) for a in np.linspace(.6,5.7,7)];[lathe(p,'white',(-.36+s*.09,6.55,0),[(.03,0),(.04,.05),(.02,.10),(0,.12)],n=6,tint='#8a4a35') for s in (-1,1)];box(p,'rust',(-.18,6.05,0),(.20,.05,.10),.005);tube(p,'iron',[(-.27,6.68,0),(-.5,7.0,.03),(-.9,7.40,.0)],.008,n=3,seg=6)
    tube(p,'iron',[(.10,.2,.10),(.11,2.5,.09),(.10,5.6,.08),(.05,7.2,.05)],.010,n=3,seg=4);fin(p)
pole('pole',0);pole('pole_tx',1)
p=solid('pole_fallen');rough(p,'timber',[(0,.12,0),(2.4,.16,.05),(4.6,.13,.0),(6.6,.15,-.06)],[.14,.13,.115,.10],8,'#e0ccb8',33);capoff(p,'timber',V3(0,.12,0),(-1,0,0),.14,seed=9);box(p,'timber',(6.1,.30,-.05),(.12,.12,2.4),.01,rot=(.16,0,.1),tint='#a08c78');[lathe(p,'white',(6.1,.36+.16*j,j-.05),[(.02,0),(.055,.03),(.03,.065),(.05,.10),(0,.17)],n=7,tint='#7fa39a') for j in (-1,0,1)];tube(p,'iron',[(6.1,.5,.95),(4.5,.05,1.9),(3.0,.04,1.2),(1.6,.05,2.1),(.4,.03,1.5)],.009,n=3,seg=16);fin(p)
p=solid('sign_wind');rough(p,'rust',[(-.02,-.2,0),(.0,1.0,0),(.06,2.15,.03)],[.032,.030,.030],6,'#c8b8b0',41);box(p,'iron',(.05,1.92,.045),(.90,.56,.018),.004,rot=(.05,.06,.07),tint='#8a8f8d',faces={'+z':'sign_wind'});fin(p)
p=solid('milestone');box(p,'concrete',(0,.22,0),(.34,.56,.13),.03,vert=True);box(p,'concrete',(0,.26,.068),(.24,.31,.006),.002,faces={'+z':'sign_km'});fin(p)
p=solid('bale');q=[]
cyl(p,'straw',(-.62,.60,0),(.62,.60,0),.64,n=20,capr='bale',seg=.62,tint='#d8cdb0');fin(p)
p=solid('culvert');box(p,'concrete',(0,-.02,0),(1.7,.34,.20),.02);box(p,'concrete',(-.95,-.04,.22),(.18,.30,.62),.02,rot=(0,.4,0));box(p,'concrete',(.95,-.04,.22),(.18,.30,.62),.02,rot=(0,-.4,0));box(p,'iron',(0,-.02,.104),(.52,.22,.006),.001,tint='#50565a');fin(p)
p=solid('rail_bent');[box(p,'rust',(x,.18,0),(.09,.62,.07),.006,rot=(0,0,a),tint='#b8a8a0') for x,a in ((-1.4,.05),(.1,-.20),(1.3,.55))]
q=curve([(-1.9,.42,.05),(-.8,.44,.05),(.1,.40,.09),(.9,.20,.18),(1.8,.05,.36)],12);N=[];V=[];U=[]
for i,c in enumerate(q):
    for y,z in ((-.13,0),(-.07,.05),(0,.0),(.07,.05),(.13,0)): V.append(c+V3(0,y*(1-.35*i/12),z));N.append((0,.3 if y>0 else -.2,1));U.append(suv('rust',i*.33,(y+.13)*.3,1,.2,4,.08))
p.add(V,N,U,lin('#c8b8a8'),[[i*5+k,i*5+k+1,i*5+k+6,i*5+k+5] for i in range(12) for k in range(4)],'surface');fin(p)
p=solid('tyre');lathe(p,'iron',(0,.10,0),[(.21,-.09),(.30,-.105),(.345,-.06),(.35,.05),(.30,.10),(.21,.085),(.20,0),(.21,-.09)],n=16);fin(p)
p=solid('barrel');p.push((0,.29,0),(math.pi/2,0,.3));lathe(p,'rust',(0,-.44,0),[(0,.01),(.28,0),(.29,.02),(.285,.28),(.30,.29),(.285,.31),(.285,.58),(.30,.59),(.285,.61),(.29,.86),(.28,.88),(0,.86)],n=14,tint='#c9b0a4');p.pop();fin(p)
if __name__=='__main__':
    for p in Part.all: assert len(p.sway)==len(p.v),p.name; print('%-13s %5d tris'%(p.name,sum(len(f)-2 for f in p.f)))
