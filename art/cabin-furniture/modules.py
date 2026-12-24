"""Cabin furniture, stage one: bed, heater, water. Metres, Y up, -Z forward, coordinates of the game's own mount nodes:
    bed    homeParts.bedInstalled    = the wagon origin        (right-hand layout; the left one is this node moved by -0.62)
    heater homeParts.heaterInstalled = wagon (-.55,.47, .49)
    water  homeParts.waterInstalled  = wagon (-.55,.47,1.22)
Cabin floor .474 with a ridge up to .530 for |x|<.10 between z .65 and 1.20, load floor .568 from z=1.63, wheel arch up to .747 for |x|>.688 between z 1.05 and 1.72, side trim |x|=.836, door armrest |x|=.770 at y .70-.78.

Every part is one named node at its own joint. A part owns:
    parent, pivot, kind (material slot), label (shown while assembling), step (0..3), at (start, end in seconds)
    tracks : how it travels to its final place, all relative to the final pose and ending in it exactly
    tools  : where a hand or a wrench touches it, and when
    side   : left-hand layout: 'mirror' (x -> -x, built as its own mesh), 'turn' (lettering: moved over and turned round),
             'keep' (symmetric, or tied to the car or the battery). All coordinates below are the right-hand layout."""
import sys,os,json,math
import numpy as np
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here+'/../whitegrass'); sys.dont_write_bytecode=True
import kit
from kit import Part,cyl,curve,lin,rotm,extrude
_a=json.load(open(here+'/textures/atlas.json')); AW,AH=_a['size']; PX=512.
kit.ATLAS={'surface':_a['strips'],'detail':_a['rects']}
def suv(n,a,b,a0,b0,L,H,fit=False):
    y,h=_a['strips'][n]; hm=h/PX-.016; k=1. if (H<=hm and not fit) else hm/H
    return ((a0+a)*PX/AW,1-(y+4+(b0*max(0,hm-H*k)+b*k)*PX)/AH)
def ruv(n,u,v,pad=1.): x,y,w,h=_a['rects'][n]; return ((x+pad+u*(w-2*pad))/AW,1-(y+pad+v*(h-2*pad))/AH)
kit.suv=suv; kit.ruv=ruv; R=kit.R; box=kit.box; tube=kit.tube
A_=lambda *q:np.array(q,float); pi=math.pi
def unit(v): v=np.asarray(v,float); return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def lathe(p,m,pos,prof,**k): kit.lathe(p,m,pos,prof if prof[0][1]<=prof[-1][1] else prof[::-1],**k)
META={};ORDER=[]
MOUNT={'bed':(0,0,0),'heater':(-.55,.47,.49),'water':(-.55,.47,1.22)}
def part(mod,name,pivot=(0,0,0),parent=None,kind='body',label=None,step=0,at=None,tracks=(),tools=(),live=False,side=None,**k):
    """geometry is written in mount coordinates; pivot too. live = moves after installation, so it is never merged"""
    META[name]=dict(module=mod,parent=parent,pivot=list(map(float,pivot)),kind=kind,label=label,step=step,at=list(at) if at else None,tracks=list(tracks),tools=list(tools),live=live,side=side or (META[parent]['side'] if parent else 'keep'),**k); ORDER.append(name); return Part(name)
move=lambda t0,t1,d:{'type':'move','t':[t0,t1],'from':list(d)}
turn=lambda t0,t1,axis,a:{'type':'turn','t':[t0,t1],'axis':list(axis),'from':a}
screw=lambda t0,t1,axis,turns,lift:{'type':'screw','t':[t0,t1],'axis':list(axis),'turns':turns,'lift':lift}
unroll=lambda t0,t1,r:{'type':'unroll','t':[t0,t1],'radius':r}
def rb(p,mat,pos,size,r,rot=None,rect=None,n=(1,1,1),k=3,tint='#ffffff',puff=(0,0,0),along=None,half=False,pinch=0.,fun=None,rects=None):
    """rounded box built from six grids; puff bulges each pair of faces; half mirrors a strip about the middle of the b direction"""
    s=np.array(size,float)/2; r=min(r,min(s)*.999); M=rotm(rot); c=np.clip(np.array(lin(tint))*(1+R.uniform(-.04,.04)),0,1); a0=R.random()*8; b0=R.random()
    def ticks(i):
        e=s[i]-r; arc=[-math.tan(pi/4*(1-q/k)) for q in range(k)]; mid=np.linspace(-1,1,n[i]+1)
        return [(-e,t) for t in arc]+[(m*e,0) for m in mid]+[(e,-t) for t in arc[::-1]]
    T=[ticks(i) for i in range(3)]
    for ax in range(3):
        u,v=[(2,1),(0,2),(0,1)][ax]
        if along is not None and v==along: u,v=v,u
        for sg in (-1,1):
            V=[];N=[];U=[];nu,nv=len(T[u]),len(T[v]); rc=(rects or {}).get('-+'[sg>0]+'xyz'[ax],rect)
            for (bv,tv) in T[v]:
                for (bu,tu) in T[u]:
                    core=np.zeros(3);d=np.zeros(3);core[ax]=sg*(s[ax]-r);core[u]=bu;core[v]=bv;d[ax]=sg;d[u]=tu;d[v]=tv;d=unit(d);q=core+d*r;f=q/s
                    q=q+d*0; w=(1-f[u]**2)*(1-f[v]**2); q[ax]+=sg*puff[ax]*max(w,0)**.6
                    if pinch: q=q*(1-pinch*np.array([f[2]**2*(1-.0)*(1-abs(f[1]))*.5,0,f[0]**2*(1-abs(f[1]))*.5]))
                    if fun: q=fun(q,f)
                    V.append(q);N.append(d); a=q[u]+s[u];b=q[v]+s[v];H=2*s[v]
                    if half: b=s[v]-abs(q[v]);H=s[v]
                    hd=1 if (ax==2 and sg>0) or (ax==0 and sg<0) or ax==1 else -1
                    U.append(ruv(rc,.5+hd*q[u]/(2*s[u])*.998,.5-(-1 if ax==1 else 1)*q[v]/(2*s[v])*.998) if rc else suv(mat,a,b,a0+ax*1.3,b0 if not half else 0,2*s[u],H))
            F=[[j*nu+i,j*nu+i+1,j*nu+nu+i+1,j*nu+nu+i] for j in range(nv-1) for i in range(nu-1)]
            P=np.array(V).reshape(nv,nu,3)
            if any(puff) or fun: # normals follow the bulge away from the rounded edge
                g=np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1)); g=unit(g); g*=np.sign((g*np.array(N).reshape(nv,nu,3)).sum(-1,keepdims=True)+1e-9); N=unit(np.array(N).reshape(nv,nu,3)*.5+g*.5).reshape(-1,3)
            p.add(np.array(V)@M.T+np.array(pos),np.asarray(N)@M.T,U,c,F,'surface')
def bolt(p,pos,axis=(0,1,0),r=.0085,mat='chrome'):
    a=A_(*axis);q=A_(*pos); cyl(p,'steel',q,q+a*.0022,r*1.55,n=12); cyl(p,mat,q+a*.0022,q+a*.0085,r,r*.92,n=6,wear=1.25)
def torus(p,mat,c,axis,R0,r,n=28,m=6,arc=(0,1),tint='#ffffff'):
    x,y,d=kit.basis(A_(*axis)); c=A_(*c); full=arc==(0,1); Q=[c+(x*math.cos(2*pi*t)+y*math.sin(2*pi*t))*R0 for t in np.linspace(arc[0],arc[1],n+1)]; path(p,mat,Q,r,m,tint)
def path(p,mat,Q,r,m=6,tint='#ffffff',bend=0,seg=5,caps=False):
    """tube through exact points; bend rounds the corners of a polyline"""
    Q=[A_(*q) for q in Q]
    if bend:
        O=[Q[0]]
        for a,b,c in zip(Q,Q[1:],Q[2:]):
            u,v=a-b,c-b; t=min(bend,np.linalg.norm(u)*.48,np.linalg.norm(v)*.48); a1,c1=b+unit(u)*t,b+unit(v)*t
            O+=[a1*(1-s)**2+2*b*s*(1-s)+c1*s*s for s in np.linspace(0,1,seg+1)]
        Q=O+[Q[-1]]
    Q=[q for i,q in enumerate(Q) if i==0 or np.linalg.norm(q-Q[i-1])>1e-5]; closed=np.linalg.norm(Q[0]-Q[-1])<1e-5; V=[];N=[];U=[];x=None;l=0;a0=R.random()*8;w=m+1;c=np.clip(np.array(lin(tint))*(1+R.uniform(-.04,.04)),0,1)
    for i,q in enumerate(Q):
        d=unit((Q[(i+1)%(len(Q)-1)] if closed else Q[min(i+1,len(Q)-1)])-(Q[i-1 if i else (-2 if closed else 0)]))
        if x is None: x=kit.basis(d)[0]
        x=unit(x-d*(x@d));y=np.cross(d,x);l+=np.linalg.norm(q-Q[i-1]) if i else 0
        for k in range(w): th=2*pi*k/m;nn=x*math.cos(th)+y*math.sin(th);V.append(q+nn*r);N.append(nn);U.append(suv(mat,l,r*th,a0,.3,1,2*pi*r))
    p.add(V,N,U,c,[[i*w+k,i*w+k+1,i*w+w+k+1,i*w+w+k] for i in range(len(Q)-1) for k in range(m)],'surface')
    if caps:
        for q,s in ((Q[0],Q[0]-Q[1]),(Q[-1],Q[-1]-Q[-2])): s=unit(s);cyl(p,mat,q-s*.001,q+s*r*.25,r,r*.8,n=m)
def decal(p,rect,c,ux,vy,n): # flat picture, a hair in front of its surface
    c,ux,vy,n=A_(*c),A_(*ux),A_(*vy),unit(n); p.add([c-ux+vy,c+ux+vy,c+ux-vy,c-ux-vy],[n]*4,[ruv(rect,0,0),ruv(rect,1,0),ruv(rect,1,1),ruv(rect,0,1)],(1,1,1),[[0,1,2,3]],'detail')
def strap(p,mat,Q,w,side,out,t=.003,tint='#ffffff'):
    """flat band through points; side = across, out = function or list of outward normals"""
    Q=[A_(*q) for q in Q];side=unit(side);l=0;V=[];N=[];U=[];a0=R.random()*8
    for i,q in enumerate(Q):
        l+=np.linalg.norm(q-Q[i-1]) if i else 0; d=unit(Q[min(i+1,len(Q)-1)]-Q[max(i-1,0)]); n=np.cross(side,d); n=n*np.sign(n@A_(*out[i]) or 1)
        for s,e in ((-1,0),(-1,1),(1,1),(1,0)): V.append(q+side*s*w/2+n*t*e);N.append(n if e else side*s);U.append(suv(mat,l,(.0 if s<0 else w),a0,.5,1,w))
    p.add(V,N,U,lin(tint),[[i*4+k,i*4+k+1,i*4+4+k+1,i*4+4+k] for i in range(len(Q)-1) for k in range(3)],'surface')

# =====================================================================================================================
#  WATER  8 l jerrycan of frosted polythene. It stands back over the wheel arch, so that the tap, the valve and the cup
#         shelf face the aisle (+x) inside the old footprint. The spout swings: shut it lies along the tank and leaves the
#         space above the cup free, open it is over the cup. Base |x|<.138: clear of the arch in both layouts.
# =====================================================================================================================
W='water'; F0=.004                       # cabin floor in mount coordinates
TX=-.125; XF=TX+.145                     # middle of the tank, its aisle-side face
TK=dict(c=(TX,.415,0),s=(.290,.200,.178)) # tank body
VX=XF+.050; SPOUT=A_(VX+.066,.296,0); CUP=A_(VX+.066,.1735,0); CUPTOP=A_(TX+.084,.5205,.030); CAPX=TX-.072
Y0,Y1=.322,.508                          # water surface at 0 l and at 8 l
LG=(-.108,.062); FT=lambda x:x+(.004 if x>0 else 0)
q=part(W,'water_Stand',label='锁紧水罐支架',step=0,at=(0,1.9),side='mirror',tracks=[move(0,.55,(0,.10,0))],tools=[{'type':'wrench','at':[[FT(LG[s]),F0+.012,z]],'axis':[0,1,0],'t':[t,t+.32]} for t,s,z in ((.60,1,.120),(.92,0,.120),(1.24,0,-.120),(1.56,1,-.120))])
for x in LG:
    for z in (-1,1):
        box(q,'steel',(FT(x),F0+.004,z*.106),(.044,.008,.062),.002); path(q,'green',[(x,F0+.006,z*.090),(x,.200,z*.090),(x+(.0 if x>0 else -.0),.294,z*.082)],.0095,8,bend=.05)
    path(q,'green',[(x,.105,-.09),(x,.105,.09)],.0065,7)
path(q,'green',[(LG[0],.105,-.09),(LG[1],.105,-.09)],.0065,7); path(q,'green',[(LG[0],.052,-.09),(LG[1],.230,-.09)],.0055,6); path(q,'green',[(LG[1],.052,-.0905),(LG[0],.230,-.0905)],.0055,6)
TW=.330; TC=TX+.004
rb(q,'green',(TC,.301,0),(TW,.016,.206),.006); box(q,'green',(TC-TW/2+.005,.318,0),(.010,.030,.200),.003); [box(q,'steel',(TC+TW/2-.006,.311,z),(.012,.008,.030),.002) for z in (-.066,.066)]; [box(q,'green',(TC,.318,z*.098),(TW-.012,.030,.010),.003) for z in (-1,1)]
rb(q,'rubber',(TX,.311,0),(.270,.006,.160),.002); box(q,'rubber',(-.225,.279,.082),(.070,.028,.034),.004) # the overhang rests on the crown of the wheel arch
for z in (-1,1): path(q,'green',[(LG[0],.215,z*.088),(-.235,.294,z*.084)],.0060,6)
for i,(x,z) in enumerate(((1,1),(0,1),(0,-1),(1,-1))):
    p_=(FT(LG[x]),F0+.008,z*.120); b=part(W,'water_StandBolt%d'%(i+1),p_,'water_Stand',at=(.60+i*.32,.92+i*.32),tracks=[screw(.60+i*.32,.92+i*.32,(0,1,0),2.0,.010)]); bolt(b,p_)
# cup shelf: folded tin with a drain grid, hooked to the two aisle-side legs
CZ=CUP[0]; q=part(W,'water_CupShelf',(LG[1],.165,0),label='挂上接杯台',step=0,at=(1.9,2.5),side='mirror',tracks=[move(1.9,2.4,(.06,.05,0))],tools=[{'type':'hand','at':[[CZ+.055,.172,-.05],[CZ+.055,.172,.05]],'axis':[1,0,0],'t':[1.9,2.4]}])
rb(q,'green',(CZ-.003,.1655,0),(.110,.008,.150),.003)
for a,b in (((CZ+.0505,.173,0),(.005,.016,.150)),((CZ-.003,.173,.0735),(.110,.016,.005)),((CZ-.003,.173,-.0735),(.110,.016,.005))): box(q,'green',a,b,.0015)
for i in range(7): box(q,'chrome',(CZ-.003,.1712,-.057+i*.019),(.096,.0032,.006),.001)
for z in (-1,1): box(q,'green',(LG[1]+.012,.150,z*.078),(.022,.052,.012),.003); path(q,'steel',[(LG[1]+.010,.112,z*.070),(CZ+.030,.162,z*.066)],.004,6); torus(q,'steel',(LG[1],.150,z*.088),(0,1,0),.0118,.0025,12,4)
# tank
q=part(W,'water_Tank',kind='clear',label='放入储水罐',step=1,at=(2.5,3.6),side='mirror',tracks=[move(2.5,3.4,(.13,.006,0))],tools=[{'type':'hand','at':[[TX+.05,.45,-.092],[TX+.05,.45,.092]],'axis':[1,0,0],'t':[2.5,3.4]}])
rb(q,'clear',TK['c'],TK['s'],.034,n=(6,4,4),k=4)
q=part(W,'water_Scale',(XF+.0008,.420,.054),'water_Tank',kind='clear',side='turn'); decal(q,'scale',(XF+.0008,.420,.054),(0,0,-.030),(0,.080,0),(1,0,0))
n_=part(W,'water_TankFittings',parent='water_Tank')
lathe(n_,'enamel',(CAPX,.510,0),[(.052,.0),(.052,.006),(.0445,.006),(.0445,.026),(.0395,.026),(.0395,-.006)],n=22,tint='#c9d6cb')
for i in range(2): torus(n_,'enamel',(CAPX,.5205+i*.007,0),(0,1,0),.0445,.0014,22,4,tint='#c9d6cb')
IX,IZ=TX+.010,-.066; cyl(n_,'chrome',(IX,.508,IZ),(IX,.520,IZ),.017,n=10); cyl(n_,'chrome',(IX,.520,IZ),(IX,.548,IZ),.0085,n=9); [torus(n_,'chrome',(IX,y,IZ),(0,1,0),.0095,.0016,10,4) for y in (.532,.540)]
cyl(n_,'enamel',(XF-.004,.352,0),(XF+.005,.352,0),.024,n=14,tint='#c9d6cb')
q=part(W,'water_Water',(TX,Y0,0),'water_Tank',kind='water',live=True,surface=[Y0,Y1]) # unit height: scale.y is the depth
G=[(-.1375,-.0815),(.1375,-.0815),(.1375,.0815),(-.1375,.0815)]; r_=.026; L=[]
for (x,z),(a0_) in zip(G,(pi,1.5*pi,0,.5*pi)): L+=[(x-math.copysign(r_,x)+r_*math.cos(a0_+t),z-math.copysign(r_,z)+r_*math.sin(a0_+t)) for t in np.linspace(0,pi/2,5)]
m=len(L);q.add([(TX+x,Y0+y,z) for y in (0,1) for x,z in L],[(x*.3,0,z) for _ in (0,1) for x,z in L],[ruv('water',.5+x*3,.98-.70*y) for y in (0,1) for x,z in L],(1,1,1),[[i,(i+1)%m,m+(i+1)%m,m+i] for i in range(m)],'detail')
q.add([(TX+x,Y0+1,z) for x,z in L],[(0,1,0)]*m,[ruv('water',.5+x*3.2,.14+z*.9) for x,z in L],(1,1,1),[list(range(m))],'detail')
# two steel bands with toggle latches; they drop over the shoulder of the tank
q=part(W,'water_Straps',label='扣紧罐身钢带',step=1,at=(3.6,4.5),side='mirror',tracks=[move(3.6,4.05,(0,.06,0))],tools=[{'type':'hand','at':[[TX-.020,.345,.104],[TX+.108,.345,.104]],'axis':[0,0,1],'t':[3.6,4.45]}])
SB=(TX-.020,TX+.108)
for x in SB:
    Q=[(x,.330,-.0915),(x,.480,-.0915),(x,.507,-.082),(x,.5175,-.060),(x,.5175,.060),(x,.507,.082),(x,.480,.0915),(x,.372,.0915)]
    strap(q,'steel',Q,.020,(1,0,0),[(0,0,-1),(0,0,-1),(0,1,-1),(0,1,0),(0,1,0),(0,1,1),(0,0,1),(0,0,1)],.0022); box(q,'chrome',(x,.330,.1045),(.024,.016,.008),.002)
q=part(W,'water_Latches',(TX,.372,.0945),'water_Straps',at=(4.05,4.45),tracks=[turn(4.05,4.4,(1,0,0),-1.9)],tools=[{'type':'hand','at':[[x,.345,.104]],'axis':[1,0,0],'t':[4.05,4.4]} for x in SB])
for x in SB: rb(q,'chrome',(x,.351,.0975),(.022,.046,.006),.002); cyl(q,'steel',(x-.013,.372,.0965),(x+.013,.372,.0965),.004,n=8)
# filter: basket, then a cap that really threads down
q=part(W,'water_FilterCore',(CAPX,.505,0),label='放入滤芯',step=2,at=(4.6,5.3),side='mirror',tracks=[move(4.6,5.2,(0,.10,0))],tools=[{'type':'hand','at':[[CAPX,.545,0]],'axis':[0,1,0],'t':[4.6,5.2]}])
lathe(q,'cotton',(CAPX,.405,0),[(.004,0),(.031,.0),(.033,.006),(.033,.098),(.0385,.100),(.0385,.107),(.004,.107)],n=18); [torus(q,'red',(CAPX,y,0),(0,1,0),.0335,.0016,18,4) for y in (.425,.450,.475)]
q=part(W,'water_FilterCap',(CAPX,.537,0),label='旋紧滤盖',step=2,at=(5.3,6.4),side='mirror',tracks=[move(5.3,5.6,(0,.045,0)),screw(5.6,6.35,(0,1,0),1.75,.018)],tools=[{'type':'hand','at':[[CAPX,.552,0]],'axis':[0,1,0],'t':[5.3,6.35]}])
lathe(q,'red',(CAPX,.517,0),[(.0475,0),(.0500,.003),(.0500,.024),(.0465,.029),(.030,.030),(.030,.0265),(.0,.0265)],n=24)
for i in range(16): a=2*pi*i/16; box(q,'red',(CAPX+.0500*math.cos(a),.530,.0500*math.sin(a)),(.0045,.019,.007),.0012,rot=(0,-a,0),jit=0)
box(q,'red',(CAPX,.5475,0),(.056,.010,.012),.004,tint='#ffe8d8')
# tap: a fixed stub with the valve body, and a swinging spout that is one piece with its handle
q=part(W,'water_Tap',(XF+.005,.352,0),label='旋入水龙头',step=3,at=(6.4,7.5),side='mirror',tracks=[screw(6.4,7.45,(1,0,0),2.,.045)],tools=[{'type':'spanner','at':[[XF+.0125,.352,0]],'axis':[1,0,0],'t':[6.75,7.45]}])
cyl(q,'chrome',(XF+.001,.352,0),(XF+.007,.352,0),.0205,n=6,wear=1.25); cyl(q,'chrome',(XF+.007,.352,0),(XF+.018,.352,0),.0175,n=6,wear=1.2); cyl(q,'chrome',(XF+.016,.352,0),(VX,.352,0),.0100,n=10); cyl(q,'chrome',(VX,.334,0),(VX,.372,0),.0150,n=14); torus(q,'steel',(VX,.372,0),(0,1,0),.0138,.0020,14,4)
q=part(W,'water_Lever',(VX,.375,0),'water_Tap',live=True,open=[[0,1,0],-pi/2]) # shut: along the tank (-z); open: over the cup (+x)
cyl(q,'chrome',(VX,.372,0),(VX,.386,0),.0125,n=12); path(q,'chrome',[(VX,.380,0),(VX,.381,-.066),(VX,SPOUT[1]+.004,-.066)],.0088,10,bend=.022,seg=6); cyl(q,'chrome',(VX,SPOUT[1]+.012,-.066),(VX,SPOUT[1],-.066),.0116,.0106,n=12); cyl(q,'soot',(VX,SPOUT[1]+.0006,-.066),(VX,SPOUT[1]-.0004,-.066),.0078,n=10)
lathe(q,'red',(VX,.386,0),[(.0175,0),(.0195,.003),(.0195,.011),(.0165,.016),(.0,.017)],n=18); rb(q,'red',(VX,.3985,-.028),(.013,.009,.050),.004); box(q,'enamel',(VX,.4035,-.036),(.004,.0014,.026),.0005)
# hose: down behind the tank, under the stand and along the foot of the cabinet, away from hands and feet
q=part(W,'water_Hose',(IX,.548,IZ),label='接好进水管',step=3,at=(7.5,8.4),side='mirror',tracks=[move(7.5,8.2,(0,.02,0))],tools=[{'type':'hand','at':[[IX,.548,IZ]],'axis':[0,1,0],'t':[7.7,8.3]}])
HX=.55-.264; path(q,'hose',[(IX,.532,IZ),(IX,.588,IZ),(IX+.012,.585,-.142),(-.020,.350,-.148),(-.020,.0215,-.135),(-.020,.0215,.180),(HX,.0215,.300),(HX,.120,.372),(HX,.1165,.560),(HX,.1165,.780),(HX,.152,.852),(HX,.152,.918)],.0095,8,bend=.055,seg=5)
torus(q,'chrome',(IX,.543,IZ),(0,1,0),.0112,.0022,12,4); lathe(q,'rubber',(HX,.152,.837),[(.010,-.004),(.022,-.004),(.022,.004),(.010,.004)],n=14,rot=(pi/2,0,0)); lathe(q,'rubber',(HX,.152,.905),[(.010,-.006),(.022,-.006),(.022,.006),(.010,.006)],n=14,rot=(pi/2,0,0))
# outside: from the grommet up to the outlet of the rain tray
path(q,'hose',[(HX,.152,.900),(HX,.152,.945),(HX-.002,.250,.952),(HX-.004,.470,.945),(HX-.004,.566,.980)],.0095,8,bend=.045,seg=5)
box(q,'steel',(HX-.036,.420,.946),(.080,.010,.022),.003)
# rain tray on the bumper. x is measured from the middle of the car; the runtime shifts it by -mount.x
CX=.55; q=part(W,'water_Rack',label='夹紧保险杠立架',step=3,at=(8.4,9.6),side='keep',tracks=[move(8.4,8.9,(0,.08,0))],tools=[{'type':'wrench','at':[[CX+x,.002,.992]],'axis':[0,0,1],'t':[t,t+.33]} for t,x in ((8.92,-.33),(9.25,.33))],car=True)
HY,HZ=.590,.965                          # hinge of the tray: wagon y 1.06, z 2.185
for x in (-.33,.33):
    box(q,'steel',(CX+x,.0115,.938),(.050,.012,.072),.003); box(q,'steel',(CX+x,-.026,.984),(.050,.078,.010),.003); box(q,'rubber',(CX+x,.0045,.940),(.044,.004,.060),.001)
    path(q,'steel',[(CX+x,.010,.945),(CX+x,HY+.012,.945)],.0095,8,caps=True); box(q,'steel',(CX+x,HY,.955),(.016,.030,.026),.004)
path(q,'steel',[(CX-.33,HY-.012,.945),(CX+.33,HY-.012,.945)],.0075,7)
for i,x in enumerate((-.33,.33)): b=part(W,'water_RackBolt%d'%(i+1),(CX+x,.002,.985),'water_Rack',at=(8.92+i*.33,9.25+i*.33),tracks=[screw(8.92+i*.33,9.25+i*.33,(0,0,1),2.,.010)]); bolt(b,(CX+x,.002,.985),(0,0,1))
# deployed pose is modelled; stowed = hanging down over the tailgate
q=part(W,'water_Tray',(CX,HY,HZ),'water_Rack',label='挂好接水槽',step=3,at=(9.6,10.6),tracks=[move(9.6,10.2,(0,.05,.03))],live=True,open=[[1,0,0],0.],stow=[[1,0,0],1.53])
q.push((CX,HY,HZ),rot=(-.12,0,0)); D=.285;WD=.80 # floor falls towards the hinge, so the outlet hardly moves
rb(q,'green',(0,-.006,.012+D/2),(WD,.007,D),.002,n=(8,1,3)); [box(q,'green',(x*(WD/2),.014,.012+D/2),(.007,.046,D),.002) for x in (-1,1)]; box(q,'green',(0,.014,.012),(WD,.046,.007),.002); box(q,'green',(0,.018,.012+D),(WD,.054,.007),.002)
path(q,'chrome',[(-WD/2,.0385,.012),(-WD/2,.0385,.012+D),(WD/2,.0385,.012+D),(WD/2,.0385,.012)],.0050,6,bend=.02)
for x in (-.27,-.09,.09,.27): box(q,'green',(x,-.0005,.012+D/2),(.010,.006,D-.02),.002)
for x in (-.33,.33): cyl(q,'steel',(x-.017,0,0),(x+.017,0,0),.0075,n=9)
q.pop()
for s in (-1,1): cyl(q,'chrome',(CX+s*.268,HY-.006,HZ+.022),(CX+s*.268,HY-.030,HZ+.016),.0105,n=9) # an outlet for either layout
f=part(W,'water_TrayFilm',(CX,HY,HZ),'water_Tray',kind='water',live=True); f.push((CX,HY,HZ),rot=(-.12,0,0)); f.add([(-.392,.0065,.020),(.392,.0065,.020),(.392,.0065,.012+D-.008),(-.392,.0065,.012+D-.008)],[(0,1,0)]*4,[ruv('water',0,.05),ruv('water',1,.05),ruv('water',1,.4),ruv('water',0,.4)],(1,1,1),[[0,1,2,3]],'detail'); f.pop()
BR=.300              # brace: pinned to the tray, its foot rides a collar on the post
ca,sa=math.cos(-.12),math.sin(-.12); py,pz=HY-.012*ca-.130*sa,HZ+.130*ca; FY=py-math.sqrt(BR**2-(pz-.945)**2)
q=part(W,'water_Brace',(CX,py,pz),'water_Rack',at=(9.6,10.6),live=True,brace=dict(pin=[py-HY,pz-HZ],post=.945-HZ,length=BR,foot=FY-HY))
for x in (-.352,.352): path(q,'steel',[(CX+x,py,pz),(CX+x,FY,.945)],.0055,7,caps=True); cyl(q,'chrome',(CX+x-.012,py,pz),(CX+x+.012,py,pz),.0065,n=8)
q=part(W,'water_Collar',(CX,FY,.945),'water_Rack',at=(9.6,10.6),live=True)
for x in (-.33,.33): cyl(q,'chrome',(CX+x,FY-.015,.945),(CX+x,FY+.015,.945),.0145,n=10); cyl(q,'steel',(CX+x,FY,.945),(CX+x+math.copysign(.030,x),FY,.945),.006,n=8)
# enamel mug, used twice: resting empty on its shelf and as the full cup that the game already moves
q=part(W,'water_Cup',tuple(CUP),live=True,cup=True,side='mirror'); q.push(tuple(CUP))
lathe(q,'enamel',(0,0,0),[(.004,.0015),(.036,.0015),(.0385,.004),(.0425,.050),(.0445,.084),(.0462,.0872),(.0440,.0885),(.0425,.085),(.0405,.050),(.0365,.0065),(.002,.0065)],n=24)
torus(q,'rubber',(0,.0868,0),(0,1,0),.0452,.0017,24,4,tint='#6a86a0'); path(q,'enamel',[(.0425,.070,0),(.066,.074,0),(.074,.050,0),(.064,.026,0),(.0405,.024,0)],.0048,7,bend=.016,seg=4)
q.pop()
q=part(W,'water_CupWater',tuple(CUP),'water_Cup',kind='water',live=True,cup=True); q.push(tuple(CUP)); n=20; q.add([(0,0,0)]+[(math.cos(2*pi*i/n),0,math.sin(2*pi*i/n)) for i in range(n)],[(0,1,0)]*(n+1),[ruv('water',.5,.1)]+[ruv('water',.5+.42*math.cos(2*pi*i/n),.12+.07*math.sin(2*pi*i/n)) for i in range(n)],(1,1,1),[[0,1+i,1+(i+1)%n] for i in range(n)],'detail'); q.pop()
q=part(W,'water_Stream',tuple(SPOUT),kind='water',live=True,side='mirror') # unit length downwards
n=8; prof=[(0,.0078),(.12,.0062),(.45,.0050),(1.,.0058)]; q.add([(SPOUT[0]+r*math.cos(2*pi*i/n),SPOUT[1]-y,SPOUT[2]+r*math.sin(2*pi*i/n)) for y,r in prof for i in range(n+1)],[(math.cos(2*pi*i/n),0,math.sin(2*pi*i/n)) for _ in prof for i in range(n+1)],[ruv('water',.2+.6*i/n,.1+.3*y) for y,_ in prof for i in range(n+1)],(1,1,1),[[j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i] for j in range(3) for i in range(n)],'detail')
q=part(W,'water_Label',(LG[1]+.0105,.246,0),'water_Stand',side='turn'); box(q,'green',(LG[1]+.0085,.246,0),(.004,.050,.140),.0015); decal(q,'rainlabel',(LG[1]+.0112,.246,0),(0,0,-.062),(0,.0225,0),(1,0,0))

# =====================================================================================================================
#  HEATER  12 V fan heater with a sloping face, so that it blows up and over the battery box behind it
# =====================================================================================================================
Hh='heater'; SN=unit(A_(0,.115,.145)); SU=unit(A_(0,.145,-.115)); SX=A_(1,0,0); SC=A_(0,.1625,.0575) # face: normal, up the slope, across, centre
GX=-.018; on=lambda x,u,n=0:SC+SX*(x+GX)+SU*u+SN*n     # x is measured from the middle of the duct
q=part(Hh,'heater_Base',label='锁紧暖风机底座',step=0,at=(0,1.9),tracks=[move(0,.5,(0,.09,0))],tools=[{'type':'wrench','at':[[x,.016,z]],'axis':[0,1,0],'t':[t,t+.33]} for t,x,z in ((.52,-.190,.090),(.85,.190,.090),(1.18,.190,-.044),(1.51,-.190,-.044))])
rb(q,'steel',(0,.0085,.023),(.420,.007,.186),.002)
for x in (-1,1): box(q,'steel',(x*.158,.020,.023),(.008,.022,.150),.002); [cyl(q,'rubber',(x*.190,F0-.0005,z),(x*.190,.006,z),.013,n=10) for z in (-.044,.090)]
for i,(x,z) in enumerate(((-.190,.090),(.190,.090),(.190,-.044),(-.190,-.044))): b=part(Hh,'heater_BaseBolt%d'%(i+1),(x,.012,z),'heater_Base',at=(.52+i*.33,.85+i*.33),tracks=[screw(.52+i*.33,.85+i*.33,(0,1,0),2.,.010)]); bolt(b,(x,.012,z))
q=part(Hh,'heater_Core',side='mirror',label='放入暖风机芯',step=1,at=(1.9,3.6),tracks=[move(1.9,3.2,(0,.10,0))],tools=[{'type':'hand','at':[[0,.262,-.030]],'axis':[0,1,0],'t':[1.9,3.2]}])
prof=[(-.066,.022),(-.066,.222),(-.054,.234),(.000,.234),(.118,.086),(.118,.030),(.110,.022)]  # z,y
def profile(p,mat,x0,x1,P,tint='#ffffff',skip=()):
    a0=R.random()*8; c=A_(np.mean([z for z,_ in P]),np.mean([y for _,y in P]))
    for i,(a,b) in enumerate(zip(P,P[1:]+P[:1])):
        if i in skip: continue
        d=A_(b[0]-a[0],b[1]-a[1]);L=np.linalg.norm(d);n=A_(d[1],-d[0])/L; m_=A_((a[0]+b[0])/2,(a[1]+b[1])/2)
        if n@(m_-c)<0:n=-n
        xs=np.linspace(x0,x1,5);V=[(x,z_[1],z_[0]) for z_ in (a,b) for x in xs];p.add(V,[(0,n[1],n[0])]*10,[suv(mat,x-x0,q_*L,a0,.4,x1-x0,L) for q_ in (0,1) for x in xs],lin(tint),[[k,k+1,k+6,k+5] for k in range(4)],'surface')
profile(q,'ochre',-.160,.160,prof,skip=(3,))
for s in (-1,1): # cast end cheeks stand proud of the sheet metal
    P=[(z+(.004 if z>.02 else -.004),y+(.004 if y>.1 else -.002)) for z,y in prof]; a,b=s*.156,s*.168
    c_=A_(np.mean([z for z,_ in P]),np.mean([y for _,y in P]))
    q.add([(b,y,z) for z,y in P],[(s,0,0)]*len(P),[suv('ochre',z+.1,y,1.+s,.1,.2,.24) for z,y in P],lin('#d8c8b0'),[list(range(len(P)))],'surface'); profile(q,'ochre',min(a,b),max(a,b),P,'#ffe9c8')
    for z,y in ((-.045,.045),(-.045,.205),(.095,.045)): cyl(q,'chrome',(b,y,z),(b+s*.003,y,z),.006,n=6)
    for k in range(4): box(q,'soot',(s*.1685,.085+k*.022,-.012),(.002,.008,.060),.0008)
# recessed face: four rails round a round duct
for u,hh in ((.0775,.024),(-.0775,.024)): p0=on(-GX,u); rb(q,'ochre',p0,(.314,.010,hh),.003,rot=(math.atan2(SN[2],SN[1]),0,0))
for x0_,x1_ in ((-.157,GX-.108),(GX+.108,.157)): rb(q,'ochre',on((x0_+x1_)/2-GX,0),(x1_-x0_,.010,.140),.003,rot=(math.atan2(SN[2],SN[1]),0,0))
q.add([on(x,u,-.042) for x,u in ((-.115,.072),(.115,.072),(.115,-.072),(-.115,-.072))],[SN]*4,[suv('soot',x+.2,.05,1,.1,.3,.1) for x in (0,.2,.2,0)],lin('#7d7770'),[[0,1,2,3]],'surface')
for a,b,nn in (((-.115,.072),(.115,.072),-SU),((.115,-.072),(-.115,-.072),SU),((-.115,-.072),(-.115,.072),SX),((.115,.072),(.115,-.072),-SX)): q.add([on(*a,0),on(*b,0),on(*b,-.042),on(*a,-.042)],[nn]*4,[suv('soot',i*.1,j*.04,1,.1,.3,.05) for i,j in ((0,0),(1,0),(1,1),(0,1))],lin('#a59c90'),[[0,1,2,3]],'surface')
duct=[on(.064*math.cos(t),.064*math.sin(t),-.004) for t in np.linspace(0,2*pi,29)]; path(q,'chrome',duct,.0045,6)
q.add([on(0,0,-.030)]+[on(.0635*math.cos(t),.0635*math.sin(t),-.030) for t in np.linspace(0,2*pi,25)[:-1]],[SN]*25,[suv('soot',.1,.05,1,.1,.3,.1)]*25,lin('#55524f'),[[0,1+i,1+(i+1)%24] for i in range(24)],'surface')
path(q,'rubber',[(-.055,.232,-.030),(-.051,.262,-.030),(.051,.262,-.030),(.055,.232,-.030)],.0065,7,bend=.022) # carrying handle
q=part(Hh,'heater_Fan',tuple(on(0,0,-.020)),'heater_Core',live=True,spin=SN.tolist())
cyl(q,'red',on(0,0,-.026),on(0,0,-.008),.0145,.011,n=12)
for i in range(5):
    V=[];N=[]
    for r_,w_,tw in ((.012,.010,.8),(.034,.021,.62),(.056,.024,.45)):
        a=2*pi*i/5+(r_-.012)*4; rd=SX*math.cos(a)+SU*math.sin(a);tg=-SX*math.sin(a)+SU*math.cos(a)
        for s in (-1,1): V.append(on(0,0,-.019)+rd*r_+(tg*math.cos(tw)+SN*math.sin(tw))*s*w_/2*1.0);N.append(unit(SN*math.cos(tw)-tg*math.sin(tw)))
    q.add(V,N,[suv('chrome',.02*k,.01,i,.3,.1,.05) for k in range(6)],lin('#d8d2c4'),[[0,1,3,2],[2,3,5,4]],'surface')
q=part(Hh,'heater_Coil',tuple(on(0,0,-.004)),'heater_Core',kind='glow',live=True)
for rr,ph in ((.026,0),(.047,.4)): # two wound rings of resistance wire in front of the fan
    path(q,'red',[on((rr+.0055*math.cos(k*1.571))*math.cos(2*pi*k/72+ph),(rr+.0055*math.cos(k*1.571))*math.sin(2*pi*k/72+ph),-.003+.0055*math.sin(k*1.571)) for k in range(73)],.0024,4)
q=part(Hh,'heater_Grille',tuple(on(0,0,.006)),side='mirror',label='卡入出风栅',step=2,at=(3.6,5.0),tracks=[move(3.6,4.7,SN*.09)],tools=[{'type':'hand','at':[on(-.108,0,.01).tolist(),on(.108,0,.01).tolist()],'axis':SN.tolist(),'t':[3.6,4.7]}])
fr=[on(x,u,.0075) for x,u in ((-.118,.0),(-.118,.075),(.118,.075),(.118,-.075),(-.118,-.075),(-.118,.0))]; path(q,'chrome',fr,.0048,7,bend=.016,seg=4)
for r_ in (.018,.036,.054,.071): path(q,'chrome',[on(r_*math.cos(t),r_*math.sin(t),.0115-.05*r_) for t in np.linspace(0,2*pi,(16 if r_<.03 else 26)+1)],.0021,5)
for k in range(6): a=k*pi/6; e=min(.117/max(abs(math.cos(a)),1e-6),.074/max(abs(math.sin(a)),1e-6)); path(q,'chrome',[on(-e*math.cos(a),-e*math.sin(a),.0065),on(0,0,.0125),on(e*math.cos(a),e*math.sin(a),.0065)],.0023,5)
for x in (-.118,.118):
    for u in (-.045,.045): box(q,'steel',on(x,u,.0065),(.016,.008,.014),.002,rot=(math.atan2(SN[2],SN[1]),0,0))
KP=on(.1325-GX+.0015,.034,.0052); TILT=(math.atan2(SN[2],SN[1]),0,0) # switch on the aisle-side rail, axis along the face normal
q=part(Hh,'heater_Switch',tuple(KP),side='mirror',label='装上开关旋钮',step=3,at=(5.0,6.0),tracks=[move(5.0,5.4,SN*.05)],tools=[{'type':'hand','at':[(KP+SN*.022).tolist()],'axis':SN.tolist(),'t':[5.0,6.0]}])
rb(q,'steel',KP+SN*.0012,(.052,.004,.056),.0012,rot=TILT); decal(q,'dial',KP+SN*.0036,SX*.0245,SU*.0245,SN)
q=part(Hh,'heater_Knob',tuple(KP+SN*.0036),'heater_Switch',live=True,at=(5.4,6.0),tracks=[turn(5.4,5.9,SN,.9)],open=[SN.tolist(),-pi/2]) # off: pointer at the ring; on: at the sun
q.push(tuple(KP+SN*.0036),rot=TILT); lathe(q,'soot',(0,0,0),[(.0140,0),(.0148,.003),(.0132,.015),(.0115,.017),(.0,.017)],n=18); rb(q,'soot',(0,.0245,0),(.027,.013,.0075),.0035); box(q,'red',(-.0078,.0315,0),(.0125,.0020,.0034),.0006); q.pop()
LP=on(.1325-GX+.0015,-.036,.0052); q=part(Hh,'heater_Lamp',tuple(LP),'heater_Core',kind='lamp',live=True); q.push(tuple(LP),rot=TILT); lathe(q,'red',(0,0,0),[(.0088,0),(.0088,.004),(.0068,.0092),(.0,.0110)],n=14); q.pop()
k=Part.all[[p.name for p in Part.all].index('heater_Core')]; k.push(tuple(LP),rot=TILT); lathe(k,'chrome',(0,0,0),[(.0088,.0),(.0124,.0),(.0124,.0045),(.0088,.0045)],n=14); k.pop()
q=part(Hh,'heater_Plate',(0,.057,.1186),'heater_Core',side='keep'); decal(q,'heatplate',(.0,.057,.1186),(.105,0,0),(0,.0195,0),(0,0,1))
q=part(Hh,'heater_Terminals',(.0,.045,.119),label='接线',step=3,at=(6.0,8.0),tracks=[move(6.0,6.9,(0,.05,0))],tools=[{'type':'hand','at':[[x,.306,.270]],'axis':[0,1,0],'t':[t,t+.5]} for t,x in ((6.9,-.135),(7.4,.135))])
# ends on the two studs of the battery that is already installed: battery mount (0,0,.33) further back
for s,m_ in ((-1,'red'),(1,'rubber')):
    box(q,'soot',(s*.132,.050,.1215),(.034,.026,.012),.003); cyl(q,'chrome',(s*.132,.050,.127),(s*.132,.050,.131),.006,n=6)
    path(q,m_,[(s*.132,.050,.129),(s*.132,.046,.150),(s*.134,.120,.164),(s*.135,.285,.170),(s*.135,.309,.215),(s*.135,.3035,.262)],.0052,7,bend=.03)
    lathe(q,'chrome',(s*.135,.2985,.270),[(.0065,0),(.013,0),(.013,.003),(.0065,.003)],n=12)
for i,s in enumerate((-1,1)): b=part(Hh,'heater_TerminalNut%d'%(i+1),(s*.135,.301,.270),'heater_Terminals',at=(6.9+i*.5,7.4+i*.5),tracks=[screw(6.9+i*.5,7.4+i*.5,(0,1,0),1.5,.012)]); bolt(b,(s*.135,.301,.270),r=.0080)

# =====================================================================================================================
#  BED  steel folding frame in two halves on real hinges, nine loose slats, a rolled mattress, blanket, pillow.
#       The deck clears the wheel arch, the rails the door armrest and the feet the ridge in the floor. Symmetric about x=.31, therefore the
#       same model serves both layouts.
# =====================================================================================================================
B='bed'; X0,X1,XC=-.135,.755,.31; RY=.767; ZF,ZH,ZR=.452,.962,1.968; LX=(-.1165,.7365); LR=(-.035,.655); FL,FC=.474,.568
FOOT={'Front':(.505,FL),'Mid':(1.010,FL),'Rear':(1.900,FC)}
q=part(B,'bed_Cleats',label='床脚座锁到地板',step=0,at=(0,2.1),tracks=[move(0,.4,(0,.06,0))],tools=[{'type':'wrench','at':[[x,FL+.008,z+.036*(1 if z<.8 else -1)]],'axis':[0,1,0],'t':[.45+i*.4,.85+i*.4]} for i,(x,z) in enumerate((x,FOOT[k][0]) for k in ('Front','Mid') for x in LX)])
i=0
for n_ in ('Front','Mid'):
    for x in LX:
        z=FOOT[n_][0]; e_=1 if n_=='Front' else -1; box(q,'steel',(x,FL+.003,z+.012*e_),(.029,.006,.082),.002); [box(q,'steel',(x+s*.0128,FL+.013,z),(.0034,.020,.036),.0015) for s in (-1,1)]
for k_,(x,n_) in enumerate((x,n_) for n_ in ('Front','Mid') for x in LX): z=FOOT[n_][0]+.036*(1 if n_=='Front' else -1); b=part(B,'bed_CleatBolt%d'%(k_+1),(x,FL+.006,z),'bed_Cleats',at=(.45+k_*.4,.85+k_*.4),tracks=[screw(.45+k_*.4,.85+k_*.4,(0,1,0),2.,.010)]); bolt(b,(x,FL+.006,z))
def legs(name,parent,z,floor,fold,at,tr): # U-shaped leg hung on a cross tube
    q=part(B,name,(XC,RY,z),parent,at=at,tracks=[turn(*tr,(1,0,0),fold)]); LX=LR if 'Rear' in name else (-.1165,.7365); y=floor+.014
    for x in LX: path(q,'olive',[(x,RY,z),(x,y,z)],.0105,8); lathe(q,'steel',(x-.014,RY,z),[(.0135,0),(.0165,0),(.0165,.028),(.0135,.028)],n=10,rot=(0,0,-pi/2)); cyl(q,'rubber',(x,floor+.0005,z),(x,floor+.030,z),.0145,.0125,n=10)
    path(q,'olive',[(LX[0],floor+.110 if floor<.5 else floor+.075,z),(LX[1],floor+.110 if floor<.5 else floor+.075,z)],.0075,7); return q
rail=lambda p,x,a,b:path(p,'olive',[(x,RY,a),(x,RY,b)],.0135,9)
q=part(B,'bed_FrameRear',(XC,RY,ZH),label='放好后框，展开床腿',step=0,at=(2.1,3.7),tracks=[move(2.1,2.8,(0,.08,0))],tools=[{'type':'hand','at':[[X0,RY,1.4],[X1,RY,1.4]],'axis':[0,1,0],'t':[2.1,2.8]}])
path(q,'olive',[(X0,RY,ZH+.006),(X0,RY,ZR),(X1,RY,ZR),(X1,RY,ZH+.006)],.0135,9,bend=.045)
for z in (1.010,1.470,1.900): path(q,'olive',[(X0,RY-(.0),z),(X1,RY-(.0),z)],.0095 if z!=1.470 else .0085,8)
def pegs(p,zs):
    for z in zs:
        for x in (X0,X1): s=1 if x==X0 else -1; box(p,'soot',(x+s*.004,RY+.0145,z),(.030,.0045,.118),.0015); [box(p,'soot',(x+s*.004,RY+.0215,z+e*.0605),(.030,.0175,.005),.0015) for e in (-1,1)]
SF=[.505,.690,.875]; SR=[1.095,1.260,1.425,1.590,1.755,1.900]
pegs(q,SR); [box(q,'steel',(x,RY+.013,ZH+.024),(.012,.046,.040),.003) for x in (X0,X1)]
legs('bed_LegsMid','bed_FrameRear',1.010,FL,pi/2-.03,(2.7,3.2),(2.75,3.2)); legs('bed_LegsRear','bed_FrameRear',1.900,FC,pi/2-.03,(3.1,3.6),(3.15,3.6))
HA=RY+.031 # hinge axis on top of the rails
q=part(B,'bed_FrameFront',(XC,HA,ZH),label='翻开前框',step=1,at=(3.7,5.6),tracks=[turn(3.9,5.1,(1,0,0),pi)],tools=[{'type':'hand','at':[[XC,RY,ZF]],'axis':[1,0,0],'t':[3.8,5.1]}],shown=2.1,rides='bed_FrameRear')
path(q,'olive',[(X0,RY,ZH-.006),(X0,RY,ZF),(X1,RY,ZF),(X1,RY,ZH-.006)],.0135,9,bend=.045)
for z in (.505,.925): path(q,'olive',[(X0,RY,z),(X1,RY,z)],.0095,8)
pegs(q,SF); [box(q,'steel',(x,RY+.013,ZH-.024),(.012,.046,.040),.003) for x in (X0,X1)]; [cyl(q,'chrome',(x-.016,HA,ZH),(x+.016,HA,ZH),.0062,n=9) for x in (X0,X1)]
legs('bed_LegsFront','bed_FrameFront',.505,FL,-pi/2+.03,(4.3,5.0),(4.35,4.95))
q=part(B,'bed_Latches',(XC,RY-.020,ZH+.052),label='扣上铰链锁扣',step=1,at=(5.6,6.3),tracks=[turn(5.65,6.2,(1,0,0),-1.35)],tools=[{'type':'hand','at':[[x,RY-.02,ZH-.02] for x in (X0,X1)],'axis':[1,0,0],'t':[5.6,6.2]}])
for x,s in ((X0,1),(X1,-1)): x+=s*.019; rb(q,'red',(x,RY-.020,ZH-.001),(.006,.017,.116),.0025); cyl(q,'chrome',(x-.006,RY-.020,ZH+.052),(x+.006,RY-.020,ZH+.052),.007,n=9); cyl(q,'chrome',(x-.006,RY-.020,ZH-.048),(x+.006,RY-.020,ZH-.048),.005,n=8)
TINT=['#ffffff','#efe0cc','#fff2de','#e6d2ba','#fff8ec','#f0dcc2','#ffffff','#e9d8c4','#fbeeda']
for i,z in enumerate(SF+SR): # each drops into its own numbered pair of slots
    t=6.3+i*.45; q=part(B,'bed_Slat%d'%(i+1),(XC,RY+.027,z),label='铺放第 %d 根床板'%(i+1),step=2,at=(t,t+.45),tracks=[move(t,t+.40,(0,.10,0)),turn(t+.05,t+.38,(0,0,1),.10 if i%2 else -.10)],tools=[{'type':'hand','at':[[XC,RY+.035,z]],'axis':[0,1,0],'t':[t,t+.4]}])
    rb(q,'pine',(XC,RY+.0255,z),(.956,.017,.112),.005,n=(6,1,2),k=2,tint=TINT[i],fun=lambda q_,f:q_+A_(0,.004*(1-f[0]**2),0))
    if i in (0,8): decal(q,'slatlabel',(XC+.36,RY+.0345+.002,z),(.040,0,0),(0,0,-.019),(0,1,0))
    for x in (X0,X1): [cyl(q,'steel',(x,RY+.034,z+e*.034),(x,RY+.0355,z+e*.034),.0045,n=7) for e in (-1,1)]
MY=RY+.0385; MH=.092; ZA,ZB,ZC,ZD=.440,.955,1.468,1.981; T0=6.3+9*.45 # 10.35
# one length of foam in three quilted fields, delivered rolled up. The roll is 47 cm across and stays under the lamp shade
# (y 1.36) and off the rear window; it starts with 26 cm already flat and runs forward. One mesh, so the roll is always whole.
T1=T0+2.6; LEN=ZD-ZA
q=part(B,'bed_Mattress',(XC,MY,ZD),label='铺开床垫',step=3,at=(T0,T1),tracks=[move(T0,T0+.6,(0,.08,0)),{'type':'roll','t':[T0+.7,T1-.1],'out':[.26,LEN],'inner':.10,'thick':MH+.002}],tools=[{'type':'hand','at':[[XC-.22,MY+.30,ZD-.26-.225],[XC+.22,MY+.30,ZD-.26-.225]],'axis':[0,0,-1],'t':[T0,T0+.7]},{'type':'hand','at':[[X0+.25,MY+.10,1.20],[X1-.25,MY+.10,1.20]],'axis':[1,0,0],'t':[T0+.7,T1-.1]}])
rb(q,'ticking',(XC,MY+MH/2,(ZA+ZD)/2),(.952,MH,LEN),.026,n=(8,1,42),k=3,along=0,half=True,puff=(0,.004,0)) # stripes run the length of the bed
for y in (MY+.008,MY+MH-.008): path(q,'cotton',[(XC+x*.473,y,z) for x,z in [(-1,ZA+.008+(LEN-.016)*i/42) for i in range(43)]+[(1,ZD-.008-(LEN-.016)*i/42) for i in range(43)]+[(-1,ZA+.0081)]],.0035,5,tint='#7d95a3')
for z in (ZB,ZC): path(q,'cotton',[(XC-.470,MY+MH+.0042,z),(XC+.470,MY+MH+.0042,z)],.0030,5,tint='#7d95a3')
for x in (-.25,0,.25):
    for z in np.linspace(ZA,ZD,11)[1:-1:2]: cyl(q,'cotton',(XC+x,MY+MH+.0030,z),(XC+x,MY+MH+.0052,z),.008,n=8,tint='#c9a878')
# blanket: one sheet, rolled up from the pillow end; the runtime unrolls it and ends on these exact vertices
BY=MY+MH+.0085; BZ0,BZ1=.452,1.560; q=part(B,'bed_Blanket',(XC,BY,BZ1),kind='linen',label='铺开毯子',step=3,at=(T1,T1+1.5),tracks=[unroll(T1+.1,T1+1.45,.030)],tools=[{'type':'hand','at':[[X0+.2,BY+.03,BZ0],[X1-.2,BY+.03,BZ0]],'axis':[1,0,0],'t':[T1+.1,T1+1.45]}],roll=dict(z0=BZ1,z1=BZ0,y=BY))
nx,nz=26,34; g=np.random.default_rng(5); ph=g.random((6,4)); G=[];U=[]
def sheet(x,z): # x across -.5...5, lies on the pads and hangs 45 mm down their sides
    s=abs(x); flat=.456; drop=max(0,s-flat); r_=.034; a=min(drop/r_,pi/2); dx=r_*math.sin(a); dy=r_*(1-math.cos(a))+max(0,drop-r_*pi/2); y=-dy
    w=sum((.0022/(1+k*.35))*math.sin((ph[k,0]*2-1)*22*x+(ph[k,1]*9+4)*z+ph[k,2]*6.28) for k in range(6)); y+=(max(w,-.004)+.0055)*(1 if drop==0 else max(0,1-drop/.03))
    return (math.copysign(min(s,flat)+dx,x),y)
SW=.456+.034*pi/2+.024
for j in range(nz+1):
    z=BZ1+(BZ0-BZ1)*j/nz
    for i in range(nx+1): x=(-1+2*i/nx)*SW; X_,Y_=sheet(x,z); G.append((XC+X_,BY+Y_,z)); U.append(ruv('blanket',.5+x/(2*SW)*.998,.001+.998*j/nz))
P=np.array(G).reshape(nz+1,nx+1,3); N=unit(np.cross(np.gradient(P,axis=0),np.gradient(P,axis=1))); N*=np.where(N[...,1:2]<-1e-6,-1,1)
for i in range(nx+1):
    if abs((-1+2*i/nx)*SW)>.49: N[:,i]*=np.sign(N[:,i,0:1]*(i-nx/2)+1e-9)
q.add(G,N.reshape(-1,3),U,(1,1,1),[[j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i] for j in range(nz) for i in range(nx)],'detail')
T2=T1+1.5; q=part(B,'bed_Pillow',(XC,BY+.045,1.775),label='放好枕头',step=3,at=(T2,T2+.9),tracks=[move(T2,T2+.7,(0,.10,0)),turn(T2+.1,T2+.75,(0,1,0),.10),turn(T2+.1,T2+.75,(1,0,0),-.10)],tools=[{'type':'hand','at':[[XC-.3,BY+.05,1.775],[XC+.3,BY+.05,1.775]],'axis':[0,1,0],'t':[T2,T2+.7]}])
rb(q,'cotton',(XC,BY+.044,1.775),(.620,.088,.350),.040,n=(10,1,6),k=3,puff=(0,.020,0),pinch=.10,fun=lambda q_,f:q_*A_(1,1-.45*(abs(f[0])**6+abs(f[2])**6)*.8,1)+A_(0,-.010*math.exp(-((f[0]-.1)**2+f[2]**2)*5) if f[1]>0 else 0,0))
MOUNT['tool']=(0,0,0) # hand tools, origin on the bolt, +Y away from it
q=part('tool','tool_Socket'); lathe(q,'chrome',(0,0,0),[(.0125,0),(.0125,.026),(.0060,.032)],n=12); cyl(q,'chrome',(0,.030,0),(0,.112,0),.0055,n=8); path(q,'red',[(-.052,.112,0),(.052,.112,0)],.0075,9,caps=True); cyl(q,'chrome',(0,.103,0),(0,.121,0),.0095,n=10)
q=part('tool','tool_Spanner'); lathe(q,'steel',(0,-.004,0),[(.0212,0),(.0300,.0),(.0300,.008),(.0212,.008),(.0212,.0)],n=6,smooth=False); extrude(q,'steel',[(-.009,-.0035),(.009,-.0035),(.007,.0035),(-.007,.0035)],(.026,0,0),(.150,0,0)); cyl(q,'steel',(.150,-.0035,0),(.150,.0035,0),.013,n=12)
STEPS={'tool':dict(seconds=0,steps=[]),'bed':dict(seconds=T2+.9,steps=['固定床脚与后框','展开前框并锁扣','逐根铺放床板','铺床垫、毯子、枕头']),'heater':dict(seconds=8.0,steps=['锁紧底座','放入暖风机芯','卡入出风栅','装旋钮并接线']),'water':dict(seconds=10.6,steps=['锁紧支架与接杯台','放入水罐并扣带','装滤芯、旋紧滤盖','接龙头、水管与接水槽'])}
ANCHORS={'tool':{},'water':{'Spout':SPOUT.tolist(),'CupRest':CUP.tolist(),'CupStored':CUPTOP.tolist(),'CupRim':(CUP+A_(0,.0885,0)).tolist(),'CupHandle':(CUP+A_(.072,.050,0)).tolist(),'CupWaterEmpty':(CUP+A_(0,.0075,0)).tolist(),'CupWaterFull':(CUP+A_(0,.0700,0)).tolist(),'TankSurfaceEmpty':[TX,Y0,0],'TankSurfaceFull':[TX,Y1,0],'LeverGrip':[VX,.402,0],'HoseInlet':[IX,.548,IZ],'TrayOutlet':[CX,HY-.030,HZ+.016]},
 'heater':{'AirOut':on(0,0,.02).tolist(),'KnobGrip':(KP+SN*.030).tolist(),'Lamp':(LP+SN*.012).tolist(),'BatteryPlus':[-.135,.3045,.270],'BatteryMinus':[.135,.3045,.270]},
 'bed':{'Hinge':[XC,HA,ZH],'SeatEdge':[X0,BY,1.10],'Pillow':[XC,BY+.09,1.775],'LieCentre':[XC,BY,1.20]}}
FIXED={'water':['TrayOutlet'],'heater':['BatteryPlus','BatteryMinus'],'bed':list(ANCHORS['bed']),'tool':[]} # anchors that do not change sides
