"""白草坡维修间: every module of the building, yard and props. Run through build.py."""
from kit import *
TEAL='#3f746d';TEALD='#2f5a58';CREAM='#e4d6b2';RED='#b4483a';REDD='#8e362f';IRON='#5d656c';DARK='#3a3b45';OCHRE='#d9a441';WARM='#c9bda4';BLUEG='#7f98a0';OLIVE='#6d7a55'
F=.05; EAVE=3.7; RIDGE=4.92; ZF,ZB,XL,XR=-200.,-210.,6.6,23.4; ZM=(ZF+ZB)/2
def roof_y(z): return EAVE+(RIDGE-EAVE)*(1-abs(z-ZM)/5.)
def strew(n,x0,x1,z0,z1): return [(R.uniform(x0,x1),R.uniform(z0,z1)) for _ in range(n)]

# ============================ shell ============================
DOOR=(10.35,15.3,0,3.15)
FW=[(7.25,9.65,1.15,2.75),(16.35,18.95,1.15,2.75),(20.05,22.65,1.15,2.75)]
BW=[(11.15,15.65,1.42,3.08)]
SW=[(-204.75,-201.75,1.25,2.75)]
def wall(name,face,a0,a1,holes,inward,axis):
    full=(a0,a1)
    """two skins with thickness; dado strip below 1 m, lime plaster above"""
    p=Part(name,'in',surf=True);q=Part(name+'_out','out',surf=True)
    for part,off,s in ((p,.12*inward,inward),(q,-.12*inward,-inward)):
        a0,a1=full if s==inward or axis=='x' else (full[0]-.24,full[1]+.24) # outer skins meet at the corners
        for mat,y0,y1,v,ch in (('dado',0,1.,(0,1.),0),('plaster',1.,EAVE,(0,2.5),1)):
            hs=[(h[0]-a0,h[1]-a0,h[2]-y0,h[3]-y0) for h in holes if h[3]>y0 and h[2]<y1]
            hs=[(a,b,max(0,c),min(y1-y0,d)) for a,b,c,d in hs]
            o=(a0,y0,face+off) if axis=='x' else (face+off,y0,a0); u=(1,0,0) if axis=='x' else (0,0,1); n=(0,0,s) if axis=='x' else (s,0,0)
            plane(part,mat,o,u,(0,1,0),a1-a0,y1-y0,u0=a0*1.0+(3.3 if s>0 else 0)+(1.9 if axis=='z' else 0),v=v,holes=hs,n=n,cell=1.7,tint='#ffffff' if s==inward else '#f6efe2')
    # reveals
    r=Part(name+'_reveals','out')
    for (a,b,c,d) in holes:
        for lo,hi in (((a,c),(a,d)),((b,c),(b,d)),((a,d),(b,d)))+((((a,c),(b,c)),) if c>0 else ()):
            P=[]
            for w in (-.12,.12):
                for (t,y) in (lo,hi): P.append((t,y,face+w) if axis=='x' else (face+w,y,t))
            m=np.mean(P,0);cc=np.array(((a+b)/2,(c+d)/2,face) if axis=='x' else (face,(c+d)/2,(a+b)/2));nn=cc-m;nn[2 if axis=='x' else 0]=0
            nn=np.array([1 if lo[0]==hi[0] and nn[0]>0 else -1 if lo[0]==hi[0] and nn[0]<0 else 0,0 if lo[0]==hi[0] else np.sign(nn[1]),0]) if axis=='x' else np.array([0,0 if lo[0]==hi[0] else np.sign(nn[1]),np.sign(nn[2]) if lo[0]==hi[0] else 0])
            r.add(P,[nn]*4,[suv('plaster',i%2*1.,i//2*.24,2.,.5,1,.3) for i in range(4)],lin('#cdbfa2'),[[0,1,3,2]],'surface')
wall('WG_wall_front',ZF,XL-.12,XR+.12,[DOOR]+FW,-1,'x')
wall('WG_wall_back',ZB,XL-.12,XR+.12,BW,1,'x')
wall('WG_wall_left',XL,ZB+.12,ZF-.12,[],1,'z')
wall('WG_wall_right',XR,ZB+.12,ZF-.12,SW,-1,'z')
g=Part('WG_gables','out')
for x,s in ((XL,-1),(XR,1)):
    for off,nn in ((s*.12,s),(-s*.12,-s)):
        V=[];U=[]
        for i in range(13):
            z=ZB+(ZF-ZB)*i/12
            for y in (EAVE-.01,roof_y(z)-.02): V.append((x+off,y,z));U.append(suv('plaster',i*.83,(RIDGE-y)+.75,1.+s,0,10,2.4))
        g.add(V,[(nn,0,0)]*len(V),U,lin('#efe4cc'),[[2*i,2*i+1,2*i+3,2*i+2] for i in range(12)],'surface')
floor=Part('WG_floor','in',surf=True,shadow=False)
ch=len(CH);CH.append([16.56,9.76,None]); xs=[6.72,8.72,10.72,12.72,14.72,16.72,18.72,20.72,22.72,23.28];zs=[-209.88,-208,-206,-204,-202,-200.12]
for i in range(9):
    for j in range(5):
        a,b=xs[i+1]-xs[i],zs[j+1]-zs[j]; plane(floor,'concrete',(xs[i],F,zs[j]),(1,0,0),(0,0,1),a,b,u0=2*R.randrange(4)+.015,v=(0,b),n=(0,1,0),chart=(ch,xs[i]-6.72,zs[j]+209.88),tint=tone((1,1,1),R.uniform(.93,1.)),cell=9)
# brick where the render has come away: a ragged island with a thick broken lip
def breakout(p,x,y,z,rx,ry,normal,seed):
    r=random.Random(seed);n=22;ax=np.array([1,0,0]) if abs(normal[2])>.5 else np.array([0,0,1.]);nn=np.array(normal,float);O=np.array([x,y,z]);P=[]
    for i in range(n): t=2*math.pi*i/n;k=.72+.34*r.random()+.12*math.sin(3*t+seed);P.append(ax*math.cos(t)*rx*k+np.array([0,1,0])*math.sin(t)*ry*k)
    sc=.0; rect=ATLAS['detail']['brick'];mw,mh=2.05,1.5
    uvb=lambda q:ruv('brick',(.5+(q@ax)/mw)%1,(.5-q[1]/mh)%1)
    p.add([O+nn*.004]+[O+nn*.004+q*k for k in (.55,.94) for q in P],[nn]*(2*n+1),[uvb(P[0]*0)]+[uvb(q*k) for k in (.55,.94) for q in P],lin('#e9dfd2'),[[0,i+1,(i+1)%n+1] for i in range(n)]+[[1+i,1+(i+1)%n,1+n+(i+1)%n,1+n+i] for i in range(n)],'detail')
    V=[];N=[];U=[];FF=[]
    for i in range(n+1):
        q=P[i%n];d=q/np.linalg.norm(q)
        for (k,h,m) in ((.93,.003,-1),(1.,.020,-.2),(1.07,.001,1)): V.append(O+q*k+nn*h);N.append(nn+d*m*.8);U.append(suv('plaster',i*.12,k*.5,3.,.3,2.4,.6))
    for i in range(n): FF+=[[3*i,3*i+1,3*i+4,3*i+3],[3*i+1,3*i+2,3*i+5,3*i+4]]
    p.add(V,N,U,lin('#efe3cb'),FF,'surface')
b=Part('WG_breakouts','in')
for a in ((6.72,2.35,-206.9,.75,.55,(1,0,0),3),(17.1,2.75,-209.88,.8,.5,(0,0,1),5),(23.28,1.95,-207.9,.6,.7,(-1,0,0),8),(20.4,3.1,-209.88,.5,.35,(0,0,1),13)): breakout(b,*a)
b=Part('WG_breakouts_out','out')
for a in ((9.98,1.5,-199.88,.27,.62,(0,0,1),4),(19.5,1.35,-199.88,.42,.5,(0,0,1),6),(6.48,2.3,-203.2,1.,.6,(-1,0,0),9),(6.48,1.2,-207.4,.6,.5,(-1,0,0),2)): breakout(b,*a)
# piers and ring beam
p=Part('WG_piers','in')
for x in (8.4,11.62 if 0 else 10.0,16.0,18.0 if 0 else 19.5,): 
    box(p,'concrete',(x,1.85,-209.78),(.34,3.6,.2),.02,tint='#d9cfbd',vert=True)
for x in (10.05,15.62,19.5): box(p,'concrete',(x,1.85,-200.2),(.30,3.6,.16),.02,tint='#d9cfbd',vert=True)
for z in (-208.2,-205.,-201.4 if 0 else -200.9): box(p,'concrete',(6.80,1.85,z),(.16,3.6,.32),.02,tint='#d9cfbd',vert=True)
for z in (-208.9,-205.2,-201.2): box(p,'concrete',(23.20,1.85,z),(.16,3.6,.30),.02,tint='#d9cfbd',vert=True)
for z in (-209.8,-200.2): box(p,'concrete',(15,3.62,z),(16.5,.20,.24),.02,tint='#d2c8b6')
# ---------------- roof structure ----------------
TX=[8.4,11.7,15.0,18.3,21.6]
def truss(x):
    p=Part('WG_truss_%02d'%TX.index(x),'in');yb=3.60;a=-200.1;c=-209.9
    for s in (-1,1): angle(p,(x+s*.012,yb,a),(x+s*.012,yb,c),.075,.009,flip=s,tint=TEAL)
    for z0,z1 in ((a,ZM),(c,ZM)):
        for s in (-1,1): angle(p,(x+s*.012,roof_y(z0)-.19,z0),(x+s*.012,RIDGE-.20,z1),.07,.009,flip=s,tint=TEAL)
    zs=[-200.1,-201.75,-203.4,ZM,-206.6,-208.25,-209.9]
    for i in range(1,6):
        z=zs[i];angle(p,(x,yb,z),(x,roof_y(z)-.2,z),.045,.007,up=(1,0,0),tint=TEAL)
    for i,j in ((1,2),(2,3),(4,3),(5,4)): angle(p,(x,yb+.02,zs[j] if 0 else zs[i]),(x,roof_y(zs[j])-.2,zs[j]),.045,.007,up=(1,0,0),tint=TEAL)
    for z in zs: 
        box(p,'paint',(x,yb+.05,z),(.014,.20,.26),.003,tint=TEALD)
        box(p,'paint',(x,roof_y(z)-.20,z),(.014,.17,.26),.003,tint=TEALD)
    d=Part('WG_truss_bolts_%02d'%TX.index(x),'in','detail')
    for z in zs:
        for dz in (-.08,0,.08):
            for y in (yb+.035,roof_y(z)-.18): cyl(d,'steel',(x-.022,y,z+dz),(x+.022,y,z+dz),.012,n=6)
for x in TX: truss(x)
p=Part('WG_purlins','in')
for k in range(5):
    for s in (-1,1):
        z=ZM+s*(.35+k*1.13);y=roof_y(z)-.075; extrude(p,'paint',[(0,0),(.05,0),(.05,.008),(.008,.008),(.008,.10),(.05,.10),(.05,.108),(0,.108)],(6.72,y-.045,z),(23.28,y-.045,z),(0,1,.24*-s),'#b9a98a')
for s in (-1,1):
    for i in (0,3): cyl(p,'rust',(TX[i],3.75,ZM+s*4.6),(TX[i+1],roof_y(ZM+s*.8)-.25,ZM+s*.8),.010,n=6,caps=False);cyl(p,'rust',(TX[i+1],3.75,ZM+s*4.6),(TX[i],roof_y(ZM+s*.8)-.25,ZM+s*.8),.010,n=6,caps=False)
# corrugated sheets, individually laid
SKY={(1,4),(1,10),(-1,5),(-1,12)}
def sheets():
    for s in (1,-1):
        for i in range(18):
            sky=(s,i) in SKY; x0=6.33+i*.964; p=Part('WG_%s_%s%02d'%('skylight' if sky else 'sheet','f' if s>0 else 'b',i),'roof',shadow=not sky)
            lift=R.uniform(0,.012)+(.015 if (s,i) in ((1,17),(-1,2)) else 0); sk=R.uniform(-.008,.008); old=R.random()<.2; tint=(lin(R.choice(['#c98a6a','#b98d74'])) if old else tone(lin('#ffffff'),R.uniform(.82,1.)))
            n=5*4;zz=[ZM,ZM+s*1.8,ZM+s*3.6,ZM+s*5.42];slope=(RIDGE-EAVE)/5.
            for side in (1,-1):
                V=[];N=[];U=[]
                for z in zz:
                    for k in range(n+1):
                        a=2*math.pi*k/4;h=.024*math.cos(a);dx=-.024*math.sin(a)*2*math.pi/(.193)
                        d=abs(z-ZM)/5.42; V.append((x0+k*.0484+sk*d*5,roof_y(ZM)-abs(z-ZM)*slope+.045+h+lift*d+(i%2)*.004-(0 if side>0 else .004),z)); N.append((-dx*side,side,s*slope*side)); U.append(suv('roof' if side>0 else 'paint',abs(z-ZM)*1.,k*.0484,i*.9+s*2,.4,5.4,.97))
                c=lin('#ffffff') if sky else (tint if side>0 else tone(lin('#a9a498'),R.uniform(.85,1.05)))
                p.add(V,N,U,c,[[j*(n+1)+k,j*(n+1)+k+1,(j+1)*(n+1)+k+1,(j+1)*(n+1)+k] for j in range(3) for k in range(n)],'skylight' if sky else 'surface')
                if sky: break
sheets()
p=Part('WG_ridge_eaves','roof')
for i in range(6):
    x=6.4+i*2.88
    for s in (-1,1): box(p,'roof',(x+1.44,RIDGE+.075,ZM+s*.13),(2.94,.012,.29),.003,(s*.24,0,R.uniform(-.004,.004)),wear=1.1)
    cyl(p,'roof',(x,RIDGE+.105,ZM),(x+2.93,RIDGE+.105,ZM),.035,n=8)
for z,s in ((-199.52,1),(-210.48,-1)):
    for i in range(4):
        x=6.3+i*4.36; pr=[(.075*math.cos(t),.075*math.sin(t)) for t in np.linspace(math.pi,2*math.pi,7)]
        extrude(p,'paint',pr+[(q[0]*.88,q[1]*.88) for q in pr[::-1]],(x,3.66-.012*i,z),(x+4.34,3.65-.012*i,z),tint='#8f9d97')
    box(p,'paint',(15,3.735,z-s*.13),(17.6,.17,.03),.006,tint=RED)
for x in (6.35,23.65):
    for s in (-1,1): box(p,'paint',(x,(EAVE+RIDGE)/2+.02,ZM+s*2.66),(.05,.2,5.62),.008,(s*.24,0,0),tint=RED)
tube(p,'paint',[(6.42,3.6,-199.52),(6.42,3.42,-199.6),(6.42,3.2,-199.76),(6.42,2.9,-199.79)],.045,8,8,'#8f9d97');cyl(p,'paint',(6.42,2.92,-199.79),(6.42,.32,-199.79),.045,n=8,tint='#8f9d97');tube(p,'paint',[(6.42,.34,-199.79),(6.42,.2,-199.76),(6.42,.12,-199.58)],.045,8,6,'#8f9d97')
for y in (1.,2.4): box(p,'steel',(6.42,y,-199.82),(.13,.03,.09),.003)
# ---------------- windows ----------------
gl=[]
def window(name,x,y,w,h,nx,ny,z,broken=(),boarded=(),axis='x',zone='out',dirt=True):
    p=Part(name,zone);G=Part(name+'_glass',zone,shadow=False);rot=(0,math.pi/2,0) if axis=='z' else None
    p.push((x,y,z) if axis=='x' else (z,y,x),rot);G.push((x,y,z) if axis=='x' else (z,y,x),rot);t='#4c6f6b'
    for s in (-1,1): box(p,'paint',(s*(w/2-.03),0,0),(.06,h,.07),.006,tint=t);box(p,'paint',(0,s*(h/2-.03),0),(w,.06,.07),.006,tint=t)
    for i in range(1,nx): box(p,'paint',(-w/2+w*i/nx,0,0),(.028 if i%2 else .045,h-.08,.045),.004,tint=t)
    for j in range(1,ny): box(p,'paint',(0,-h/2+h*j/ny,0),(w-.08,.028,.04),.004,tint=t)
    box(p,'concrete',(0,-h/2-.05,.0),(w+.24,.10,.40),.018,tint='#d8cdb8')
    for i in range(nx):
        for j in range(ny):
            cx,cy,pw,ph=-w/2+w*(i+.5)/nx,-h/2+h*(j+.5)/ny,w/nx-.03,h/ny-.03
            if (i,j) in boarded: box(p,'timber',(cx,cy,.035),(pw*1.05,ph*.9,.018),.003,(0,0,R.uniform(-.06,.06)),tint='#cdb18c');continue
            if (i,j) in broken:
                r=random.Random(i*7+j)
                for k in range(7):
                    a=k/7*6.283+r.random()*.5;e=lambda q:np.array([max(-pw/2,min(pw/2,math.cos(q)*pw)),max(-ph/2,min(ph/2,math.sin(q)*ph)),0]);A,B=e(a),e(a+.62);C=(A+B)*.5*(.35+.45*r.random())
                    G.add([A,B,C],[(0,0,1)]*3,[ruv('dirt',.5+q[0]/pw,.5-q[1]/ph) for q in (A,B,C)],(1,1,1),[[0,1,2]],'glass')
                continue
            card(G,'dirt',(cx,cy,0),pw,ph,(R.uniform(-.012,.012),R.uniform(-.012,.012),0),'glass',flip=(i+j)%2==1)
    p.pop();G.pop()
window('WG_window_back',13.4,2.25,4.5,1.66,8,3,ZB,{(2,1),(5,2),(6,2)},{(0,0),(7,1)},zone='in')
window('WG_window_front_1',8.45,1.95,2.4,1.6,4,3,ZF,{(1,2)},{(3,0)})
window('WG_window_front_2',17.65,1.95,2.6,1.6,4,3,ZF,set(),{(0,2)})
window('WG_window_front_3',21.35,1.95,2.6,1.6,4,3,ZF,{(2,1),(3,1)},set())
window('WG_window_side',-203.25,2.0,3.0,1.5,5,3,XR,{(1,1)},{(4,2)},axis='z',zone='in')
# ---------------- door: rolling shutter ----------------
p=Part('WG_door_frame','out')
for x,s in ((10.35,1),(15.3,-1)):
    extrude(p,'paint',[(-.10,-.16),(.10,-.16),(.10,.16),(-.10,.16)],(x+s*.02,0,-200.),(x+s*.02,3.3,-200.),(0,0,1),TEAL)
    for z in (-199.80,): box(p,'paint',(x+s*.11,1.6,z),(.05,3.2,.045),.004,tint='#8d9a96',vert=True);box(p,'paint',(x+s*.11,1.6,z+.09),(.05,3.2,.02),.004,tint='#8d9a96',vert=True)
    box(p,'paint',(x-s*.03,.56,-199.70),(.24,1.02,.06),.012,faces={'+z':'hazard'},tint=OCHRE)
    cyl(p,'rust',(x+s*.33,F,-199.45),(x+s*.33,.82,-199.45),.055,n=10,tint=OCHRE) if 0 else None
ibeam(p,(10.2,3.13,-200.),(15.45,3.13,-200.),.24,.30,.018,tint=TEAL)
for i in range(13): # last slats still hang below the drum
    box(p,'paint',(12.83,3.10-i*.030,-199.72+.004*math.sin(i)),(4.74,.026,.022),.008,tint='#a9b2a6',wear=1.25)
box(p,'steel',(12.83,2.70,-199.72),(4.78,.035,.05),.008);cyl(p,'steel',(12.83,2.69,-199.69),(12.83,2.60,-199.69),.012,n=6)
s_=Part('WG_shutter_drum','out');box(s_,'paint',(12.83,3.36,-199.62),(5.2,.56,.40),.03,tint='#9fa79a',skip='+z');cyl(s_,'paint',(10.3,3.34,-199.6),(15.36,3.34,-199.6),.17,n=12,tint='#a9b2a6')
p=Part('WG_sign_service','out')
box(p,'paint',(12.83,3.38,-199.36),(5.36,.70,.07),.015,tint=TEALD,faces={'+z':'sign_service'})
for y in (3.045,3.715): box(p,'paint',(12.83,y,-199.335),(5.42,.045,.09),.01,tint=CREAM)
for x in (10.14,15.52): box(p,'paint',(x,3.38,-199.335),(.045,.71,.09),.01,tint=CREAM)
for x in (10.9,14.76):
    tube(p,'paint',[(x,3.70,-199.36),(x,3.98,-199.3),(x,4.08,-199.02),(x,3.96,-198.82)],.016,6,10,DARK);lathe(p,'paint',(x,3.80,-198.80),[(.03,.17),(.05,.15),(.075,.10),(.17,.0),(.175,-.01)],12,TEALD,(.35,0,0));lathe(p,'paint',(x,3.80,-198.80),[(.165,-.005),(.07,.09),(.0,.12)],12,'#f1e6c8',(.35,0,0))
p=Part('WG_sign_name','out');box(p,'paint',(19.5,3.26,-199.72),(3.3,.62,.07),.015,tint=REDD,faces={'+z':'sign_name'})
for y in (2.94,3.58): box(p,'paint',(19.5,y,-199.70),(3.36,.04,.09),.01,tint=CREAM)
for x in (18.1,20.9): box(p,'steel',(x,3.26,-199.8),(.05,.75,.1),.004)
# wall furniture outside
p=Part('WG_front_services','out')
box(p,'paint',(7.0,1.75,-199.77),(.36,.52,.2),.02,tint='#8f9d97');lathe(p,'paint',(7.0,1.82,-199.66),[(.0,.05),(.07,.045),(.085,.0)],12,'#dfe4dc',(1.571,0,0));box(p,'paint',(7.0,1.58,-199.665),(.2,.12,.01),.002,tint='#e8dfc4')
cyl(p,'paint',(7.0,2.02,-199.82),(7.0,3.5,-199.82),.018,n=6,tint='#a8aea6');cyl(p,'paint',(7.0,.0,-199.82),(7.0,1.5,-199.82),.024,n=6,tint='#a8aea6')
for k in range(7): box(p,'paint',(15.95,2.95+k*.055,-199.80),(.5,.012,.1),.002,(.5,0,0),tint='#8f9d97')
box(p,'paint',(15.95,3.12,-199.84),(.58,.48,.06),.01,tint='#7d8b86',skip='')
lathe(p,'paint',(16.0,1.35,-199.68),[(.0,.16),(.05,.16),(.05,.06),(.21,.05),(.22,.12),(.24,.12),(.24,.0),(.05,.0)],16,RED,(1.571,0,0))
for k in range(4): lathe(p,'steel',(16.0,1.35,-199.665+.024*k),[(.10+.03*(k%3),.0),(.125+.03*(k%3),.012),(.10+.03*(k%3),.024)],16,'#4f7a55',(1.571,0,0))
tube(p,'steel',[(16.15,1.2,-199.6),(16.2,.7,-199.6),(16.24,.2,-199.55),(16.5,.07,-199.45),(16.9,.06,-199.62)],.016,6,16,'#4f7a55')
for x,c in ((19.75,RED),(19.98 if 0 else 22.95,OCHRE)): lathe(p,'paint',(x,F-.03,-199.62),[(.0,.01),(.10,.0),(.105,.0),(.14,.25),(.148,.255),(.135,.25),(.10,.03),(.0,.03)],12,c);tube(p,'steel',[(x-.14,.25,-199.62),(x-.1,.38,-199.6),(x,.43,-199.58),(x+.1,.38,-199.6),(x+.14,.25,-199.62)],.005,4,10)
box(p,'timber',(18.2,.42,-199.72),(1.5,.05,.28),.008);[box(p,'timber',(x,.2,-199.72),(.06,.4,.24),.006) for x in (17.6,18.8)]
for x,h,c in ((17.75,.22,'#7a8f6a'),(18.05,.17,'#b07a5a'),(18.5,.2,'#b07a5a')): lathe(p,'paint',(x,.445,-199.70),[(.0,0),(.06,0),(.085,h),(.095,h),(.095,h+.02),(.08,h+.02),(.07,h-.03),(.0,h-.03)],10,c)
# ============================ interior ============================
p=Part('WG_floor_fittings','in')
box(p,'steel',(12.83,F+.004,-200.0),(4.74,.014,.36),.004);
for i in range(56): box(p,'rust',(10.5+i*.085,F+.006,-200.78),(.028,.02,.24),.003,tint='#8c8076',seg=9)
box(p,'steel',(12.83,F+.003,-200.65),(4.84,.012,.03),.002);box(p,'steel',(12.83,F+.003,-200.91),(4.84,.012,.03),.002);box(p,'rust',(12.83,F-.012,-200.78),(4.8,.01,.24),0,tint='#2b2830')
px,pz0,pz1=12.8,-204.75,-201.45
for i in range(11):
    z=pz0+.15+i*.30; box(p,'timber',(px+R.uniform(-.01,.01),F+.012+R.uniform(-.003,.004),z),(1.02,.05,.285),.008,(R.uniform(-.006,.006),R.uniform(-.008,.008),R.uniform(-.006,.006)),tint=tone(lin('#b99a78'),R.uniform(.75,1.1)))
for x in (px-.55,px+.55): box(p,'steel',(x,F+.006,(pz0+pz1)/2),(.06,.02,pz1-pz0+.12),.004)
for z in (pz0-.03,pz1+.03): box(p,'steel',(px,F+.006,z),(1.16,.02,.06),.004)
y_=Part('WG_floor_paint','in','detail',shadow=False)
for (a,b,c,d) in ((px-.98,pz0-.2,px-.88,pz1+.35),(px+.88,pz0-.2,px+.98,pz1+.35),(px-.98,pz1+.35,px+.98,pz1+.45)):
    y_.add([(a,F+.003,b),(c,F+.003,b),(c,F+.003,d),(a,F+.003,d)],[(0,1,0)]*4,[suv('paint',q[1],q[0],1.,.5,3,.1) for q in ((a,b),(c,b),(c,d),(a,d))],lin('#d6a94c'),[[0,1,2,3]],'surface')
def tyre(p,pos,Rr=.52,w=.2,rot=None,n=22,hub=None):
    q=[(Rr*.62,-w*.38),(Rr*.70,-w*.5),(Rr*.86,-w*.52),(Rr*.95,-w*.44)];  p.push(pos,rot)
    lathe(p,'rust',(0,0,0),q,n,rect='sidewall');lathe(p,'rust',(0,0,0),[(a,-b) for a,b in q[::-1]],n,rect='sidewall')
    V=[];N=[];U=[];prof=[(Rr*.95,-w*.44,-.7),(Rr,-w*.33,-.15),(Rr,w*.33,.15),(Rr*.95,w*.44,.7)]
    for k in range(n+1):
        th=2*math.pi*k/n
        for (a,b,m) in prof: V.append((a*math.cos(th),b,a*math.sin(th)));N.append((math.cos(th),m,math.sin(th)));U.append(ruv('tread',(k/n*3)%1 if k<n else 1,(b/w+.44)/.88))
    FF=[[k*4+j,k*4+j+1,k*4+j+5,k*4+j+4] for k in range(n) for j in range(3) if (k/n*3)%1<((k+1)/n*3)%1 or k==n-1]
    p.add(V,N,U,(1,1,1),FF,'detail'); 
    miss=[k for k in range(n) if not((k/n*3)%1<((k+1)/n*3)%1 or k==n-1)]
    for k in miss:
        vv=[];nn=[];uu=[]
        for e in (0,1):
            th=2*math.pi*(k+e)/n
            for (a,b,m) in prof: vv.append((a*math.cos(th),b,a*math.sin(th)));nn.append((math.cos(th),m,math.sin(th)));uu.append(ruv('tread',(k/n*3)%1 if e==0 else 1,(b/w+.44)/.88))
        p.add(vv,nn,uu,(1,1,1),[[j,j+1,j+5,j+4] for j in range(3)],'detail')
    lathe(p,'rust',(0,0,0),[(Rr*.62,w*.38),(Rr*.60,0),(Rr*.62,-w*.38)],n,'#4a4850')
    if hub: lathe(p,'paint',(0,0,0),[(.0,.03),(Rr*.16,.035),(Rr*.2,.01),(Rr*.42,-.01),(Rr*.5,.05),(Rr*.6,.055),(Rr*.63,w*.40)],n,hub);[cyl(p,'steel',(Rr*.3*math.cos(t),.0,Rr*.3*math.sin(t)),(Rr*.3*math.cos(t),.03,Rr*.3*math.sin(t)),.012,n=6) for t in np.linspace(0,5.03,5)]
    p.pop()
# ---------- workbench ----------
p=Part('WG_workbench','in');T=1.075
for i in range(5): box(p,'timber',(12.79+R.uniform(-.015,.015),T-.045,-206.49+i*.243),(4.84,.09,.236),.012,(R.uniform(-.002,.002),0,0),tint=tone(lin('#d6b189'),R.uniform(.82,1.05)),wear=1.22)
for x in (10.55,12.79,15.03):
    for z in (-206.5,-205.5): angle(p,(x,F,z),(x,T-.09,z),.065,.009,up=(0,0,1 if z<-206 else -1),flip=1 if x<15 else -1,tint=TEAL);box(p,'paint',(x+.02,F+.006,z),(.13,.012,.13),.003,tint=TEALD)
for z in (-206.5,-205.5): angle(p,(10.55,T-.10,z),(15.03,T-.10,z),.06,.008,up=(0,-1,0),tint=TEAL)
for i in range(4): box(p,'timber',(13.9,.33,-206.42+i*.26),(2.3,.03,.24),.005,tint='#b89368')
for z in (-206.5,-205.5): angle(p,(12.79,.30,z),(15.03,.30,z),.05,.007,tint=TEAL)
box(p,'paint',(11.66,.60,-206.0),(2.12,.84,.98),.012,tint=TEAL) # drawer cabinet
for i in range(3):
    for j in range(4):
        x=10.96+i*.70;y=.27+j*.215;o=.0+(.16 if (i,j)==(1,3) else .03 if (i,j)==(2,1) else 0)
        box(p,'paint',(x,y,-205.50+o),(.665,.195,.028),.010,tint=tone(lin('#5b8f86'),R.uniform(.9,1.1)),wear=1.3)
        tube(p,'steel',[(x-.09,y+.02,-205.485+o),(x-.07,y+.015,-205.45+o),(x+.07,y+.015,-205.45+o),(x+.09,y+.02,-205.485+o)],.007,5,8)
        box(p,'paint',(x,y+.062,-205.484+o),(.12,.035,.006),.002,tint='#efe3c2')
        if o>.1: [box(p,'paint',(x+s*.32,y,-205.58+o/2),(.01,.16,.2),.002,tint=TEALD) for s in (-1,1)];box(p,'paint',(x,y-.08,-205.58),(.63,.01,.24),.002,tint=TEALD)
# back board with tools
p=Part('WG_toolboard','in')
for x in (10.75,14.83): box(p,'timber',(x,1.50,-206.60),(.06,1.05,.05),.006,vert=True)
box(p,'paint',(12.79,1.56,-206.60),(4.02,.78,.022),.004,tint=TEALD,faces={'+z':'pegboard'},skip='')
for y in (1.16,1.965): box(p,'timber',(12.79,y,-206.59),(4.14,.045,.05),.006)
q=Part('WG_tools','in','detail');ZT=-206.572
def flat(pts,z,th,tint,mat='steel'):
    n=len(pts);A=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n));pts=pts if A>0 else pts[::-1]
    from mathutils.geometry import tessellate_polygon
    tri=tessellate_polygon([[Vec((a,b,0)) for a,b in pts]]);q.add([(a,b,z+th) for a,b in pts],[(0,0,1)]*n,[suv(mat,a%1,b%1*.2,2.,.2,1,.2) for a,b in pts],lin(tint),[list(t) for t in tri],'surface')
    for i in range(n):
        a,b=pts[i],pts[(i+1)%n];nn=(b[1]-a[1],-(b[0]-a[0]),.4);q.add([(*a,z+th),(*b,z+th),(*b,z),(*a,z)],[nn]*4,[suv(mat,k*.05,0,1.,.5,1,.1) for k in (0,1,1,0)],tone(lin(tint),1.2),[[0,1,2,3]],'surface')
def spanner(x,y,L,rot,tint='#c3c9cb'):
    P=[];w=L*.045;hd=L*.11
    P+=[(-w,-L/2+hd),(-w,L/2-hd*1.2)]; 
    for t in np.linspace(math.pi*1.18,math.pi*.68,5): P.append((hd*math.cos(t),L/2-hd*.3+hd*math.sin(t)))
    P+=[(-hd*.38,L/2-hd*.35),(hd*.38,L/2-hd*.35)]
    for t in np.linspace(math.pi*.32,-math.pi*.18,5): P.append((hd*math.cos(t),L/2-hd*.3+hd*math.sin(t)))
    P+=[(w,L/2-hd*1.2),(w,-L/2+hd)]
    for t in np.linspace(-.3,-math.pi+.3,7): P.append((hd*.8*math.cos(t),-L/2+hd*.35+hd*.8*math.sin(t)))
    c,s=math.cos(rot),math.sin(rot); flat([(x+a*c-b*s,y+a*s+b*c) for a,b in P],ZT+.012,.010,tint); cyl(q,'steel',(x,y+L*.36,ZT-.01),(x,y+L*.36,ZT+.035),.005,n=5)
for i in range(7): spanner(11.0+i*.095,1.60-i*.012,.40-i*.034,R.uniform(-.05,.05),['#c3c9cb','#aeb6ba'][i%2])
def driver(x,y,L,c): cyl(q,'paint',(x,y,ZT+.03),(x,y-.10,ZT+.03),.016,.013,8,c);cyl(q,'steel',(x,y-.1,ZT+.03),(x,y-L,ZT+.03),.005,n=6)
for i,c in enumerate((RED,OCHRE,'#39688a',RED,TEAL)): driver(11.85+i*.07,1.82,.22+.03*(i%3),c)
cyl(q,'timber',(12.42,1.30,ZT+.03),(12.42,1.68,ZT+.03),.014,.012,8);box(q,'steel',(12.42,1.70,ZT+.03),(.15,.045,.04),.01) # hammers
cyl(q,'timber',(12.62,1.36,ZT+.03),(12.62,1.66,ZT+.03),.012,.011,8);box(q,'rust',(12.62,1.69,ZT+.03),(.12,.06,.05),.012,tint='#8b8f92')
flat([(12.86,1.72),(13.42,1.62),(13.42,1.56),(12.86,1.52)],ZT+.008,.004,'#c9ced0');box(q,'timber',(12.82,1.62,ZT+.02),(.11,.2,.03),.012,tint='#b9754a')
for x,c in ((13.62,RED),(13.82,'#39688a')):
    for s in (-1,1): tube(q,'paint',[(x+s*.01,1.66,ZT+.025),(x+s*.035,1.58,ZT+.025),(x+s*.03,1.44,ZT+.025)],.010,6,6,c);tube(q,'steel',[(x+s*.01,1.66,ZT+.025),(x+s*.018,1.72,ZT+.025),(x+s*.004,1.78,ZT+.025)],.009,5,5)
flat([(14.0,1.78),(14.04,1.78),(14.04,1.46),(14.24,1.46),(14.24,1.42),(14.0,1.42)],ZT+.008,.006,'#b9bfc2');lathe(q,'steel',(14.48,1.62,ZT+.035),[(.10,-.02),(.115,0),(.10,.02),(.085,0),(.10,-.02)],18,'#3a3b45',(1.571,0,0));tube(q,'steel',[(14.4,1.55,ZT+.03),(14.45,1.35,ZT+.05),(14.55,1.3,ZT+.05),(14.6,1.5,ZT+.03)],.007,5,12,'#b3503c')
card(q,'note1',(14.62,1.80,ZT+.006),.15,.17,(0,0,-.06))
# bench-top still life
p=Part('WG_bench_top','in')
def toolbox(p,x,y,z,ry,c=RED,o=False):
    p.push((x,y,z),(0,ry,0));box(p,'paint',(0,.10,0),(.56,.20,.27),.018,tint=c,wear=1.3);box(p,'paint',(0,.235,0),(.57,.065,.28),.022,tint=c,wear=1.3);box(p,'steel',(0,.203,0),(.575,.012,.285),.003)
    for s in (-1,1): box(p,'steel',(s*.17,.20,.143),(.05,.075,.014),.004);box(p,'steel',(s*.09,.285,0),(.018,.05,.02),.003)
    cyl(p,'steel',(-.1,.312,0),(.1,.312,0),.012,n=8,tint='#4a4a52');p.pop()
toolbox(p,10.98,T,-206.12,.12)
p.push((14.72,T,-205.60),(0,-.05,0)) # vise
box(p,'paint',(0,.025,0),(.20,.05,.22),.012,tint='#40566a');lathe(p,'paint',(0,.05,0),[(.095,0),(.09,.03),(.06,.05),(.055,.09)],12,'#40566a');box(p,'paint',(0,.17,-.02),(.13,.10,.20),.022,tint='#40566a',wear=1.3);box(p,'paint',(0,.17,.15),(.13,.10,.07),.018,tint='#40566a',wear=1.3);box(p,'steel',(0,.215,.10),(.15,.035,.02),.004);box(p,'steel',(0,.215,.072),(.15,.035,.02),.004);box(p,'steel',(0,.135,.06),(.05,.045,.28),.006);cyl(p,'steel',(0,.15,.18),(0,.15,.27),.014,n=8);cyl(p,'steel',(-.13,.10,.255),(.10,.21,.255),.008,n=6);p.pop()
def tin(p,x,y,z,r,h,k,lid=True,rot=None,open_=False):
    p.push((x,y,z),rot or (0,R.random()*6,0));cyl(p,'steel',(0,0,0),(0,h,0),r,n=14,rect='tin%d'%k,capmat='steel');[lathe(p,'steel',(0,yy,0),[(r*.99,0),(r*1.04,.004),(r*1.04,.010),(r*.99,.014)],14) for yy in (0,h-.012)]
    if lid: cyl(p,'steel',(r*.4,h,0),(r*.4,h+.025,0),r*.24,n=8,tint=DARK)
    p.pop()
def oilcan(p,x,y,z,c='#7f8a6a',ry=0): p.push((x,y,z),(0,ry,0));lathe(p,'paint',(0,0,0),[(.0,0),(.06,0),(.062,.07),(.05,.10),(.018,.135),(.014,.16)],12,c);tube(p,'steel',[(0,.15,0),(.03,.24,0),(.10,.30,0)],.006,6,8);p.pop()
for i,(x,z,k) in enumerate(((12.72,-206.36,0),(12.93,-206.40,1),(13.13,-206.36,2))): tin(p,x,T,z,.085,.21,k)
oilcan(p,13.36,T,-206.33,OCHRE,.6);oilcan(p,14.33,T,-206.28,'#a35340',2.4)
def jar(p,x,y,z,r,h,c): cyl(p,'paint',(x,y,z),(x,y+h,z),r,n=10,tint=c);cyl(p,'steel',(x,y+h,z),(x,y+h+.018,z),r*.92,n=10,tint=TEAL)
for i,c in enumerate(('#b9a27c','#9b8f86','#a87f5c','#8f9a96')): jar(p,13.62+i*.105,T,-206.40,.042,.095,c)
p.push((14.28,T,-205.92),(0,-.35,0));box(p,'timber',(0,.075,0),(.30,.15,.12),.012,tint='#8a5a42',faces={'+z':'radio'});cyl(p,'steel',(.12,.15,-.03),(.26,.48,-.05),.003,n=5);p.pop() # radio
p.push((13.05,T,-205.72),(0,.25,0));box(p,'timber',(0,.008,0),(.24,.016,.32),.003,tint='#8a4a3c');box(p,'paint',(0,.020,.0),(.22,.012,.30),.002,tint='#efe6cc',faces={'+y':'note0'});p.pop();cyl(p,'paint',(13.21,T+.012,-205.60),(13.29,T+.012,-205.78),.005,n=6,tint=OCHRE)
lathe(p,'paint',(13.42,T,-205.52),[(.0,.004),(.036,0),(.04,.08),(.043,.082),(.038,.08),(.034,.012),(.0,.012)],12,'#e9ead9');tube(p,'paint',[(13.46,T+.065,-205.52),(13.49,T+.055,-205.52),(13.49,T+.03,-205.52),(13.46,T+.02,-205.52)],.005,5,8,'#e9ead9')
box(p,'steel',(12.35,T+.012,-205.52),(.34,.022,.18),.006,(0,.1,0));[cyl(p,'steel' if i%3 else 'rust',(12.23+i*.045,T+.03,-205.56+.03*(i%2)),(12.25+i*.045,T+.03,-205.49),.010,.006,6) for i in range(6)]
box(p,'canvas' if 0 else 'paint',(11.55,T+.012,-205.42),(.34,.02,.22),.008,(0,.5,.02),tint='#a34a3e')
p.push((10.72,T,-206.35)) # clamp lamp
lathe(p,'paint',(0,0,0),[(.0,.03),(.05,.028),(.085,.012),(.09,0)],12,TEALD);tube(p,'steel',[(0,.02,0),(-.05,.3,.02),(.02,.52,.08),(.14,.60,.20)],.008,6,10);lathe(p,'paint',(.17,.56,.24),[(.02,.09),(.035,.07),(.09,.0),(.095,-.005)],12,TEALD,(.45,0,-.3));p.pop()
# under the bench
for x,z,k in ((13.2,-206.1,0),(14.2,-206.05,1)): 
    p.push((x,.345,z),(0,R.uniform(-.1,.1),0));box(p,'timber',(0,.15,0),(.48,.30,.36),.006,tint='#c79a6b',faces={'+z':'carton%d'%k,'-z':'carton%d'%k});p.pop()
lathe(p,'steel',(14.72,.35,-205.95),[(.0,0),(.12,0),(.15,.16),(.155,.165)],12)
# ---------- slotted-angle racks ----------
def rack(i,x):
    p=Part('WG_rack_%d'%i,'in');zb,zf=-209.62,-209.06
    for sx in (-1.38,1.38):
        for z in (zb,zf): angle(p,(x+sx,F,z),(x+sx,2.46,z),.05,.006,up=(0,0,1 if z==zb else -1),flip=1 if sx<0 else -1,tint='#59756f')
        angle(p,(x+sx,.62,-208.0),(x+sx,F,-208.0),.045,.006,up=(0,0,-1),tint='#59756f');angle(p,(x+sx,.55,zf),(x+sx,.55,-207.98),.04,.006,tint='#59756f')
    for y in (.18,1.24,1.80,2.36):
        for k in range(2): box(p,'timber',(x,y,zb+.14+k*.285),(2.74,.026,.275),.004,tint=tone(lin('#c9a57c'),R.uniform(.8,1.02)))
        for z in (zb,zf): angle(p,(x-1.38,y-.05,z),(x+1.38,y-.05,z),.04,.005,tint='#59756f')
    for k in range(6): box(p,'timber',(x,.565,zb+.13+k*.279),(2.74,.028,.268),.005,tint=tone(lin('#c9a57c'),R.uniform(.8,1.05)))
    cyl(p,'steel',(x-1.38,.7,zb),(x+1.38,2.2,zb),.006,n=5,caps=False);cyl(p,'steel',(x+1.38,.7,zb),(x-1.38,2.2,zb),.006,n=5,caps=False)
    return p
def carton(p,x,y,z,w,h,d,k,ry=0): p.push((x,y,z),(0,ry,0));box(p,'timber',(0,h/2,0),(w,h,d),.006,tint='#cba272',faces={'+z':'carton%d'%k,'+x':'carton%d'%(1-k)});p.pop()
def belt(p,x,y,z,r): tube(p,'steel',[(x+r*.6*math.cos(t),y+r*math.sin(t),z+.012*math.sin(2*t)) for t in np.linspace(0,2*math.pi,13)],.008,5,20,DARK)
Z=-209.33
p=rack(1,8.4);d=Part('WG_rack_goods_1','in','detail')
for i in range(6): tin(d,7.2+i*.21,1.254,Z+R.uniform(-.05,.05),.082,.20,i%4)
carton(d,8.75,1.254,Z,.42,.28,.34,0,.08);carton(d,9.3,1.254,Z,.46,.24,.36,1,-.05);carton(d,7.35,1.814,Z,.50,.30,.38,1,.04);tin(d,7.8,1.814,Z+.05,.11,.26,1);tin(d,8.05,1.814,Z-.04,.11,.26,0)
d.push((8.75,1.814,Z+.03));box(d,'timber',(0,.105,0),(.62,.21,.17),.005,tint='#a98a6a',faces={'+z':'books'});d.pop();oilcan(d,9.35,1.814,Z,'#7f8a6a',1.);oilcan(d,9.55,1.814,Z+.08,OCHRE,2.)
toolbox(d,7.5,2.374,Z,.1,'#4f7484');tyre(d,(8.7,2.47,Z-.02),.30,.15,None,16);carton(d,9.4,.195,Z,.5,.3,.4,0);carton(d,7.4,.195,Z,.52,.26,.4,1);tin(d,8.1,.195,Z+.1,.14,.30,2)
p=rack(2,18.0);d=Part('WG_rack_goods_2','in','detail')
for i in range(3): lathe(d,'paint',(16.95+i*.34,1.42,Z+.08),[(.0,.0),(.05,.01),(.12,.05),(.135,.08),(.14,.02),(.135,-.05),(.0,-.08)],14,['#d8dbd2','#c9cfc9','#d8dbd2'][i],(1.35,0,0)) # headlamps
carton(d,18.2,1.254,Z,.44,.26,.36,1,.1);carton(d,18.75,1.254,Z,.4,.30,.34,0,-.1);[jar(d,19.05+i*.10,1.254,Z+.08*(i%2),.043,.11,c) for i,c in enumerate(('#a87f5c','#b9a27c','#7f8f8a'))]
for i in range(4): cyl(d,'steel',(17.0+i*.17,1.814,Z),(17.0+i*.17,1.814+.2,Z),.058,n=10,tint=['#c8883f','#5a7f86'][i%2])
d.push((17.95,1.814,Z));box(d,'steel',(0,.09,0),(.36,.18,.26),.012,tint='#8b8f92');[cyl(d,'steel',(-.12+i*.08,.18,0),(-.12+i*.08,.21,0),.02,n=8) for i in range(4)];d.pop();carton(d,18.7,1.814,Z,.55,.24,.38,0)
d.push((17.3,2.374,Z));box(d,'timber',(0,.02,0),(.6,.04,.4),.004);d.pop();lathe(d,'steel',(17.3,2.41,Z),[(.0,.09),(.05,.09),(.14,.03),(.19,.02),(.2,0)],16);lathe(d,'steel',(17.32,2.43,Z),[(.0,.09),(.05,.09),(.14,.03),(.19,.02),(.2,0)],16);carton(d,18.6,2.374,Z,.6,.22,.4,1,.05);tin(d,16.9,.195,Z,.13,.28,3);tin(d,17.2,.195,Z,.13,.28,3);carton(d,18.9,.195,Z,.55,.32,.4,1)
p=rack(3,21.4);d=Part('WG_rack_goods_3','in','detail')
for i in range(5): tin(d,20.25+i*.2,1.254,Z+.04*(i%2),.078,.19,(i+2)%4)
carton(d,21.6,1.254,Z,.46,.3,.36,0,.06);d.push((22.25,1.254,Z));box(d,'paint',(0,.12,0),(.46,.24,.3),.02,tint='#5c6f58');box(d,'steel',(0,.2,.155),(.12,.05,.01),.003);d.pop()
[tube(d,'steel',[(20.55+.17*math.cos(t),1.99+.0+.012*k,Z+.17*math.sin(t)) for t in np.linspace(0,6.283,13)],.013,5,18,'#b3603c') for k in range(4)]
carton(d,21.2,1.814,Z,.5,.26,.36,1);tin(d,21.75,1.814,Z,.10,.24,0);tin(d,22.0,1.814,Z+.05,.10,.24,2);tin(d,22.3,1.814,Z,.12,.28,1);carton(d,20.7,2.374,Z,.62,.25,.42,0,.03);carton(d,22.0,2.374,Z,.5,.2,.4,1,-.08);carton(d,20.5,.195,Z,.5,.3,.4,0);tyre(d,(21.9,.27,Z),.30,.15,None,16)
# tyre rack at the old tyre positions
p=Part('WG_tyre_rack','in')
for x in (16.05,19.55):
    for z,s in ((-206.24,1),(-205.38,-1)): angle(p,(x,F,z),(x,1.02,-205.81-s*.24),.05,.007,up=(1,0,0),tint=TEALD)
    angle(p,(x,.40,-206.16),(x,.40,-205.46),.045,.006,tint=TEALD)
for z in (-206.03,-205.59): cyl(p,'steel',(16.0,.30,z),(19.6,.30,z),.022,n=8);
for z in (-206.05,-205.57): cyl(p,'steel',(16.0,.98,z),(19.6,.98,z),.016,n=8)
for k in range(5): tyre(p,(16.41+.636*k,.76,-205.81),.47,.215,(0,0,math.pi/2),22,['#a7aaa4',None,'#b98d4a',None,None][k])
tyre(p,(19.92,.50,-205.7),.47,.21,(0,.25,1.36),22,None)
# hoist and engine
p=Part('WG_hoist','in');ibeam(p,(15.3,3.33,-202.55),(23.2,3.33,-202.55),.22,.12,.014,tint=OCHRE)
for x in (18.3,21.6): box(p,'steel',(x,3.58,-202.55),(.08,.09,.14),.006)
EX,EZ=20.0,-202.55
for s in (-1,1): box(p,'steel',(EX,3.31,EZ+s*.075),(.26,.16,.016),.01);[cyl(p,'steel',(EX+u*.08,3.355,EZ+s*.02),(EX+u*.08,3.355,EZ+s*.07),.035,n=10) for u in (-1,1)]
box(p,'paint',(EX,3.10,EZ),(.24,.24,.20),.03,tint=RED,wear=1.3);tube(p,'steel',[(EX-.06,3.,EZ),(EX-.07,2.2,EZ+.02),(EX-.055,1.5,EZ)],.010,5,10,'#8d9296')
for s in (0,.05): tube(p,'steel',[(EX+.09+s,3.,EZ+.05),(EX+.11+s,2.0,EZ+.08),(EX+.12+s,1.15,EZ+.09),(EX+.15,1.02,EZ+.09)],.007,4,12,'#8d9296')
tube(p,'steel',[(EX-.055,1.56,EZ),(EX-.055,1.46,EZ),(EX-.01,1.38,EZ),(EX+.04,1.41,EZ),(EX+.035,1.47,EZ)],.016,6,12)
p=Part('WG_engine','in');p.push((EX,0,EZ),(0,.5,0))
for s in (-1,1): tube(p,'steel',[(s*.24,1.06,0),(0,1.41,0)],.008,5,4,'#8d9296')
box(p,'paint',(0,.70,0),(.62,.34,.34),.03,tint='#6f7f80');box(p,'paint',(0,.92,0),(.60,.13,.30),.02,tint='#8b9593');box(p,'paint',(0,1.02,0),(.56,.09,.20),.035,tint=RED,wear=1.3);[cyl(p,'steel',(x,1.06,0),(x,1.085,0),.018,n=8) for x in (-.18,.18)]
box(p,'paint',(-.02,.49,0),(.54,.10,.26),.03,tint=DARK)
for i in range(4): x=-.21+i*.14;tube(p,'rust',[(x,.90,.15),(x,.92,.24),(x*.8,.80,.28),(x*.4,.62,.27)],.026,7,8);cyl(p,'steel',(x,.90,-.15),(x,.95,-.21),.012,n=6);tube(p,'steel',[(x,.95,-.21),(x*.8,1.06,-.24),(-.05,1.02,-.26)],.006,4,8,DARK)
for y,z,r in ((.62,0,.11),(.88,.06,.07),(.78,-.17,.055)): cyl(p,'steel',(.33,y,z),(.37,y,z),r,n=16,tint='#5b5f66');cyl(p,'steel',(.37,y,z),(.385,y,z),r*.4,n=8)
tube(p,'steel',[(.355,.73,.0),(.355,.90,.13),(.355,.95,.03),(.355,.85,-.20),(.355,.70,-.17),(.355,.51,0),(.355,.62,.11),(.355,.73,.10)],.010,4,20,DARK)
for t in range(5): a=t*1.257;box(p,'paint',(.41,.88+.12*math.cos(a),.06+.12*math.sin(a)),(.012,.17,.07),.004,(a,.35,0),tint='#c9a24a')
cyl(p,'steel',(-.12,.62,-.17),(-.12,.62,-.26),.055,n=12,tint=OCHRE);box(p,'steel',(.12,.66,-.22),(.2,.12,.1),.02);p.pop()
p.push((EX,0,EZ),(0,.5,0));[box(p,'timber',(0,.40,s*.18),(1.0,.10,.12),.01,tint='#9a7a5a') for s in (-1,1)];[box(p,'timber',(s*.36,.30,0),(.12,.10,.66),.01,tint='#8d6e50') for s in (-1,1)];box(p,'timber',(0,.20,0),(1.04,.09,.70),.012,tint='#a88766')
for sx in (-1,1):
    for sz in (-1,1): cyl(p,'steel',(sx*.42,.105,sz*.26-.03),(sx*.42,.105,sz*.26+.03),.052,n=12,tint=DARK)
p.pop()
# red roll cabinet
p=Part('WG_roll_cabinet','in');p.push((22.82,0,-206.95),(0,-math.pi/2,0));box(p,'paint',(0,.60,0),(.86,.94,.46),.02,tint=RED,wear=1.3);box(p,'paint',(0,1.20,-.02),(.80,.25,.40),.02,tint=RED,wear=1.3)
for j,h in enumerate((.10,.10,.14,.14,.24)): y=[.98,.865,.73,.575,.37][j];o=.09 if j==1 else 0;box(p,'paint',(0,y,.235+o),(.78,h,.02),.008,tint=tone(lin(RED),1.08),wear=1.3);box(p,'steel',(0,y+h*.32,.255+o),(.72,.018,.018),.005);o and box(p,'paint',(0,y,.19),(.74,h*.8,.12),.004,tint=DARK)
for j in range(2): box(p,'paint',(0,1.265-j*.11,.185),(.72,.09,.018),.006,tint=tone(lin(RED),1.08),wear=1.3);box(p,'steel',(0,1.29-j*.11,.202),(.5,.014,.014),.004)
for sx in (-1,1):
    for sz in (-1,1): cyl(p,'steel',(sx*.36-.02,.095,sz*.18),(sx*.36+.02,.095,sz*.18),.045,n=10,tint=DARK)
tin(p,-.22,1.325,0,.07,.16,3);box(p,'steel',(.16,1.335,.03),(.3,.02,.2),.005);p.pop()
# gas bottles, left front corner
p=Part('WG_gas_bottles','in')
for x,z,c,h in ((7.06,-200.95,'#4d7f9a',1.32),(7.32,-200.72,'#a8493a',1.05)):
    lathe(p,'paint',(x,F,z),[(.0,0),(.11,0),(.118,.02),(.118,h-.14),(.10,h-.05),(.05,h),(.035,h+.02),(.035,h+.06)],14,c);cyl(p,'steel',(x,h+.1,z),(x,h+.2,z),.022,n=8);cyl(p,'steel',(x-.05,h+.17,z),(x+.07,h+.17,z),.014,n=6)
lathe(p,'paint',(7.16,1.56,-200.86),[(.0,.03),(.045,.03),(.05,.0)],12,'#e8dfc4',(1.571,0,0));tube(p,'steel',[(7.0,1.45,-200.95),(6.95,1.1,-200.7),(7.1,.5,-200.45),(7.4,.09,-200.5),(7.6,.08,-200.8),(7.35,.08,-201.1)],.011,5,22,'#b3503c');tube(p,'steel',[(6.92,.9,-201.1),(7.1,.86,-200.78),(7.5,.9,-200.62),(7.5,.92,-200.42)],.007,4,12)
# left wall: little door, sink, coat, papers
p=Part('WG_side_door','in');X=6.72
box(p,'timber',(X+.05,1.08,-202.62),(.05,2.02,.88),.01,tint='#6f9a90',vert=True);[box(p,'timber',(X+.08,y,-202.62),(.02,h,.62),.012,tint='#7fa89c') for y,h in ((.55,.7),(1.55,.8))]
for z in (-203.11,-202.13): box(p,'timber',(X+.05,1.08,z),(.10,2.1,.10),.012,tint='#c9bb98',vert=True)
box(p,'timber',(X+.05,2.16,-202.62),(.10,.10,1.08),.012,tint='#c9bb98');cyl(p,'steel',(X+.08,1.05,-202.27),(X+.14,1.05,-202.27),.012,n=6);lathe(p,'steel',(X+.14,1.05,-202.27),[(.0,.05),(.025,.045),(.03,.02),(.015,0)],10,OCHRE,(0,0,-1.571))
p=Part('WG_sink','in');[box(p,'paint',(X+.24+dx,.86,-206.0+dz),(a,.17,c),.012,tint='#e6e4d6') for dx,dz,a,c in ((-.19,0,.04,.56),(.19,0,.04,.56),(0,-.26,.335,.04),(0,.26,.335,.04))];box(p,'paint',(X+.24,.80,-206.),(.335,.02,.475),.004,tint='#d6d2c2')
tube(p,'steel',[(X+.03,1.12,-206.),(X+.14,1.14,-206.),(X+.2,1.10,-206.),(X+.2,1.04,-206.)],.012,6,8);cyl(p,'paint',(X+.24,.8,-206.),(X+.24,.42,-206.),.022,n=8,tint='#8f9d97');tube(p,'paint',[(X+.24,.44,-206.),(X+.22,.34,-206.),(X+.05,.34,-206.)],.022,8,6,'#8f9d97');[tube(p,'steel',[(X+.02,.78,-206.+s*.22),(X+.36,.80,-206.+s*.22)],.012,5,2) for s in (-1,1)]
lathe(p,'paint',(X+.24,F,-206.05),[(.0,.01),(.12,0),(.16,.24),(.168,.245),(.15,.24),(.11,.02),(.0,.02)],12,'#7d99a3')
p=Part('WG_papers','in','detail',shadow=False);ry=(0,math.pi/2,0)
card(p,'map',(X+.030,1.72,-204.05),1.05,.75,ry,grid=3);[box(p,'timber',(X+.022,1.72+a*.39,-204.05),(.036,.04,1.13),.006,tint='#7c5c48') for a in (-1,1)];[box(p,'timber',(X+.022,1.72,-204.05+a*.545),(.036,.78,.04),.006,tint='#7c5c48',vert=True) for a in (-1,1)];card(p,'poster_car',(X+.012,1.78,-201.62),.42,.585,(0,math.pi/2,.03));card(p,'note2',(X+.014,1.32,-203.52),.15,.17,(0,math.pi/2,-.08));card(p,'poster_hail',(10.0,1.95,-209.675),.36,.50,(0,0,-.02));card(p,'calendar',(16.0,1.9,-209.675),.28,.38,(0,0,.03));card(p,'poster_hail',(23.115,2.2,-201.2),.30,.42,(0,-math.pi/2,0));card(p,'note0',(9.86,1.6,-209.67),.15,.17,(0,0,.1))
p=Part('WG_wall_fittings','in')
lathe(p,'paint',(13.4,3.36,-209.70),[(.0,.03),(.15,.03),(.165,.045),(.18,.04),(.185,.0)],20,TEALD,(1.571,0,0));card(p,'clock',(13.4,3.36,-209.665),.30,.30)
box(p,'paint',(16.25,2.25,-209.80),(.42,.56,.14),.02,tint='#8f9d97') if 0 else None
box(p,'paint',(23.06,1.62,-201.2),(.10,.62,.24),.015,tint='#8f9d97');[box(p,'paint',(23.0,1.44+i*.12,-201.2),(.03,.07,.12),.006,tint=DARK) for i in range(4)];cyl(p,'paint',(23.1,1.94,-201.2),(23.1,3.5,-201.2),.016,n=6,tint='#a8aea6');cyl(p,'paint',(23.12,3.44,-201.2),(23.12,3.44,-209.7),.014,n=6,tint='#a8aea6')
lathe(p,'paint',(15.62,1.05,-200.35),[(.0,0),(.07,0),(.075,.02),(.075,.36),(.06,.42),(.025,.45),(.02,.48)],12,RED);box(p,'steel',(15.62,1.55,-200.33),(.05,.05,.12),.006);tube(p,'steel',[(15.65,1.5,-200.32),(15.73,1.4,-200.30),(15.71,1.2,-200.30)],.010,5,8,DARK)
box(p,'timber',(X+.03,1.85,-204.95),(.03,.10,.7),.008) if 0 else box(p,'timber',(X+.03,1.72,-207.35),(.03,.10,.9),.008)
[tube(p,'steel',[(X+.045,1.72,z),(X+.10,1.70,z),(X+.11,1.75,z)],.007,5,6) for z in (-207.7,-207.35,-207.0)]
# canvas coat on a hook
p=Part('WG_coat','in');V=[];U=[];N=[];n=14;m=10
for j in range(m+1):
    t=j/m
    for i in range(n+1):
        a=math.pi*i/n;w=.10+.13*min(1,t*3)+.03*t;fold=.018*math.sin(i*1.9+t*2)*t; V.append((X+.04+(.05+.05*min(1,t*2)+fold)*math.sin(a),1.72-t*.92,-207.35-w*math.cos(a)));N.append((math.sin(a)+.3*math.cos(i*1.9),.1,-math.cos(a)));U.append(ruv('canvas',i/n,t))
p.add(V,N,U,(1,1,1),[[j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i] for j in range(m) for i in range(n)],'detail')
# someone rested here: car seat, blanket, kettle, lantern
p=Part('WG_rest_corner','in');p.push((21.35,0,-200.80),(0,math.pi,0))
box(p,'steel',(0,.12,0),(1.5,.08,.5),.01,tint='#4a4a52');[box(p,'timber',(s*.6,.06,0),(.12,.09,.5),.008) for s in (-1,1)]
for i in range(3): soft(p,'paint',(-.5+i*.5,.29,.02),(.51,.25,.60),None,'#a8623f');soft(p,'paint',(-.5+i*.5,.62,-.24),(.51,.54,.19),(-.16,0,0),'#a8623f')
for x in (-.25,.25): cyl(p,'paint',(x,.415,-.18),(x,.415,.24),.008,n=5,tint='#c98a5c')
soft(p,'paint',(-.42,.46,.03),(.52,.11,.46),(0,.06,0),rect='blanket',sq=.3);soft(p,'paint',(-.40,.55,.02),(.47,.09,.41),(0,-.05,0),rect='blanket',sq=.3);p.pop()
p.push((20.2,F,-200.95),(0,.2,0));box(p,'timber',(0,.38,0),(.52,.03,.42),.006);[box(p,'timber',(0,.06+.12*k,s*.20),(.52,.09,.018),.004,tint='#b98f66') for k in range(3) for s in (-1,1)];[box(p,'timber',(s*.25,.18,0),(.018,.36,.40),.004,tint='#a37b54') for s in (-1,1)]
lathe(p,'paint',(-.10,.395,.02),[(.0,0),(.085,0),(.10,.05),(.085,.11),(.045,.14),(.05,.145),(.02,.165),(.0,.17)],14,'#5f8791');tube(p,'paint',[(-.02,.46,.02),(.03,.50,.02),(.045,.55,.02)],.012,6,6,'#5f8791');tube(p,'steel',[(-.18,.53,.02),(-.16,.62,.02),(-.04,.62,.02),(-.02,.53,.02)],.005,5,10,DARK)
lathe(p,'paint',(.16,.395,-.08),[(.0,0),(.06,0),(.06,.03),(.045,.04)],12,TEALD);cyl(p,'paint',(.16,.435,-.08),(.16,.55,-.08),.038,n=10,tint='#f2dfb0');lathe(p,'paint',(.16,.55,-.08),[(.05,0),(.045,.02),(.02,.045),(.015,.06)],12,TEALD);tube(p,'steel',[(.11,.56,-.08),(.12,.68,-.08),(.2,.68,-.08),(.21,.56,-.08)],.004,4,10);lathe(p,'paint',(.15,.395,.12),[(.0,.004),(.034,0),(.038,.07),(.03,.07),(.03,.01),(.0,.01)],10,'#e9ead9');p.pop()
# bucket below the leak, ladder, broom, hose, planks
p=Part('WG_floor_props','in');lathe(p,'paint',(17.2,F,-203.9),[(.0,.01),(.12,0),(.165,.27),(.175,.275),(.155,.27),(.14,.17)],14,'#8f9ba0');cyl(p,'steel',(17.2,F+.165,-203.9),(17.2,F+.17,-203.9),.143,n=14,tint='#5f7f8d')
p.push((7.02,F,-208.05),(0,0,0));[box(p,'timber',(dx,1.45,-.0+dz),(.045,2.9,.07),.006,(0,0,.075),tint='#c79c6c',vert=True) for dx,dz in ((0,-.2),(0,.2))];[cyl(p,'timber',(.105-.075*(.3+k*.29)*1.0,.3+k*.29,-.2),(.105-.075*(.3+k*.29),.3+k*.29,.2),.016,n=6) for k in range(9)];p.pop() if 1 else None
cyl(p,'timber',(16.05,F+.02,-200.55),(15.88,1.45,-200.33),.013,n=7);box(p,'timber',(16.06,F+.07,-200.56),(.34,.05,.07),.01,(0,.2,.1));box(p,'paint',(16.06,F+.03,-200.56),(.33,.07,.06),.01,(0,.2,.1),tint='#a98548')
[tube(p,'steel',[(22.5+(.24+.012*k)*math.cos(t),F+.02+.024*(k//2),-204.3+(.24+.012*k)*math.sin(t)) for t in np.linspace(0,6.283,15)],.013,5,20,'#3f5f52') for k in range(6)]
[box(p,'timber',(9.86+k*.05,1.3,-200.42-.0*k),(.03,2.55-.2*k,.16),.004,(.045,0,.02*k),tint=tone(lin('#c9a57c'),.85+.08*k),vert=True) for k in range(3)]
for i in range(3): # jerrycans
    p.push((16.45+i*.27,F,-200.5),(0,R.uniform(-.1,.1),0));c=[OLIVE,RED,OLIVE][i];box(p,'paint',(0,.21,0),(.17,.42,.33),.04,tint=c,vert=True);[box(p,'paint',(s*.03,.445,0),(.018,.04,.18),.006,tint=c) for s in (-1,0,1)];cyl(p,'paint',(0,.42,.12),(0,.47,.14),.025,n=8,tint=c);[box(p,'paint',(s*.087,.21,0),(.006,.26,.035),.002,(a,0,0),tint=tone(lin(c),.85)) for s in (-1,1) for a in (.65,-.65)];p.pop()
# pendant lamps
p=Part('WG_lamps','in',shadow=False);LAMPS=[(11.2,2.72,-204.4),(14.6,2.72,-204.4)]
for x,y,z in LAMPS:
    cyl(p,'steel',(x,y+.2,z),(x,3.65,z),.006,n=5,tint=DARK,caps=False);lathe(p,'paint',(x,y,z),[(.025,.24),(.035,.22),(.05,.17),(.055,.13),(.12,.09),(.23,.0),(.235,-.012)],18,TEALD,wear=1 if 0 else None) if 0 else lathe(p,'paint',(x,y,z),[(.025,.24),(.035,.22),(.05,.17),(.055,.13),(.12,.09),(.23,.0),(.235,-.012)],18,TEALD);lathe(p,'paint',(x,y,z),[(.228,-.010),(.115,.08),(.05,.12),(.0,.125)],18,'#fbf1d6')
    V=[];b=lathe
    q=Part('WG_bulb','in',shadow=False);n0=len(q.m);lathe(q,'paint',(x,y,z),[(.0,-.035),(.03,-.028),(.042,.0),(.035,.035),(.018,.06)],10,'#fff1cf');q.m=['lamp']*len(q.m)
tube(p,'steel',[(11.2,3.63,-204.4),(12.,3.52,-204.4),(13.,3.50,-204.4),(14.6,3.63,-204.4)],.007,4,14,DARK);tube(p,'steel',[(14.6,3.63,-204.4),(17,3.52,-203.5),(20.,3.55,-202.),(23.1,3.5,-201.2)],.007,4,18,DARK)
# ============================ yard ============================
a=Part('WG_apron','out',surf=True,shadow=False);ch=len(CH);CH.append([16.4,16.,None]);jo=Part('WG_apron_edges','out','detail',shadow=False)
for i in range(8):
    for j in range(8):
        x,z=8.4+i*2.05,-199.86+j*2.0;y=.034+R.uniform(-.005,.009);w,dd=2.02,1.97
        if j==0:y=.044
        tl=(R.uniform(-.006,.006),R.uniform(-.006,.006)); n=(-tl[0],1,-tl[1])
        plane(a,'concrete',(x,y,z),(1,tl[0],0),(0,tl[1],1),w,dd,u0=2*R.randrange(4)+.02,v=(0,1.95),n=(0,1,0),chart=(ch,i*2.05,j*2.),tint=tone(lin('#f1e6d3'),R.uniform(.88,1.)),cell=9)
        for (A,B,nn) in (((x,z),(x+w,z),(0,0,-1)),((x,z+dd),(x+w,z+dd),(0,0,1)),((x,z),(x,z+dd),(-1,0,0)),((x+w,z),(x+w,z+dd),(1,0,0))):
            jo.add([(A[0],y+.002,A[1]),(B[0],y+.002,B[1]),(B[0],-.03,B[1]),(A[0],-.03,A[1])],[nn]*4,[suv('concrete',q,t,1.,.3,2,.1) for q,t in ((0,0),(2,0),(2,.06),(0,.06))],lin('#a59a88'),[[0,1,2,3]],'surface')
# canopy
C0,C1,CZ0,CZ1=5.1,20.9,-194.9,-185.1
p=Part('WG_canopy_frame','out')
for x in (9.5,17.5):
    box(p,'concrete',(x,.30,-190),(.52,.62,.55),.03,tint='#d6ccb8')
    for s in (-1,1): box(p,'paint',(x,.33,-190+s*.29),(.40,.40,.03),.006,tint=OCHRE,faces={'+z' if s>0 else '-z':'hazard'})
    box(p,'paint',(x,2.68,-190),(.22,4.2,.26),.02,tint=TEAL,vert=True);box(p,'steel',(x,.625,-190),(.40,.025,.44),.005);[cyl(p,'steel',(x+sx*.15,.63,-190+sz*.17),(x+sx*.15,.68,-190+sz*.17),.018,n=6) for sx in (-1,1) for sz in (-1,1)]
    for sx in (-1,1): angle(p,(x+sx*.1,3.75,-190),(x+sx*1.5,4.62,-190),.09,.011,up=(0,0,1),tint=TEAL);angle(p,(x,3.75,-190+sx*.12),(x,4.62,-190+sx*1.5),.09,.011,up=(1,0,0),tint=TEAL)
    for k in range(3): box(p,'paint',(x,1.1+k*1.2,-190),(.235,.05,.275),.006,tint=TEALD)
ibeam(p,(C0+.1,4.58,-190),(C1-.1,4.58,-190),.34,.24,.02,tint=TEAL)
for i in range(8): ibeam(p,(C0+.35+i*2.155,4.78,CZ0+.1),(C0+.35+i*2.155,4.78,CZ1-.1),.18,.11,.012,tint=TEAL)
for z in (-193.4,-191.7,-188.3,-186.6): extrude(p,'paint',[(0,0),(.05,0),(.05,.05),(0,.05)],(C0+.1,4.95,z),(C1-.1,4.95,z),tint=TEAL)
p=Part('WG_canopy_deck','out')
for i in range(16):
    x=C0+i*(C1-C0)/16;w=(C1-C0)/16;V=[];N=[];U=[];y=5.02+R.uniform(0,.008);tn=tone(lin('#ddd5c2'),R.uniform(.86,1.04))
    if i==12: y-=.05
    for z in np.linspace(CZ0+.05,CZ1-.05,8):
        for k,(u,h,nx) in enumerate(((0,0,0),(.62,0,0),(.62,0,-1),(.72,.05,-1),(.72,.05,0),(.9,.05,0),(.9,.05,1),(1.,0,1))): V.append((x+u*w,y+h,z));N.append((-nx,-1,0));U.append(suv('paint',z+200,u*w*.5,i*1.3,0,10,.5))
    p.add(V,N,U,tn,[[j*8+k,j*8+k+1,j*8+k+9,j*8+k+8] for j in range(7) for k in (0,2,4,6)],'surface')
box(p,'paint',((C0+C1)/2,5.50,-190),(C1-C0-.1,.03,9.7),.01,tint='#a9a294',seg=2.2)
f=Part('WG_canopy_fascia','out')
def fascia(n,A,B,sgn,ax,sign=None):
    for i in range(n):
        t=A+(B-A)*(i+.5)/n;w=(B-A)/n-.012;tl=R.uniform(-.012,.012);pos=(t,5.28,sgn+R.uniform(-.006,.006)) if ax=='x' else (sgn+R.uniform(-.006,.006),5.28,t);sz=(w,.52,.05) if ax=='x' else (.05,.52,w)
        box(f,'roof',pos,sz,.012,(tl,0,0) if ax=='x' else (0,0,tl),wear=1.12,seg=9)
fascia(7,C0,C1,CZ1,'x');fascia(7,C0,C1,CZ0,'x');fascia(4,CZ0,CZ1,C0,'z');fascia(4,CZ0,CZ1,C1,'z')
for y,h in ((5.03,.05),(5.555,.06)):
    for z in (CZ0,CZ1): box(f,'paint',(13,y,z),(C1-C0+.14,h,.11),.012,tint=CREAM)
    for x in (C0,C1): box(f,'paint',(x,y,-190),(.11,h,CZ1-CZ0+.1),.012,tint=CREAM)
box(f,'paint',(13.0,5.29,CZ1+.045),(6.0,.44,.05),.01,tint=REDD,faces={'+z':'sign_field'});box(f,'paint',(C0-.045,5.29,-190),(.05,.44,5.0),.01,tint=REDD,faces={'-x':'sign_field'})
for i,(x,z,r) in enumerate(((9.5,-187.3,0),(9.5,-192.7,0),(17.5,-187.3,.0),(17.5,-192.7,.16))): 
    f.push((x,4.72-(.18 if r else 0),z),(0,0,r));box(f,'paint',(0,0,0),(1.8,.09,.36),.02,tint='#cfd2c6');[cyl(f,'paint',(-.82,-.06,s*.09),(.82,-.06,s*.09),.022,n=8,tint='#f4f1e0') for s in ((-1,1) if not r else (1,))];[box(f,'steel',(s*.7,.09 if not r else .05,0),(.03,.12,.03),.003) for s in (-1,1)];f.pop()
cyl(f,'paint',(9.70,4.9,-190.2),(9.70,.45,-190.2),.035,n=8,tint='#a8aea6')
# pumps
def pump(name,x,z,open_=False,tilt=0,glob=True,c=RED):
    p=Part(name,'out');p.push((x,.19,z),(0,0,tilt))
    box(p,'steel',(0,.04,0),(.70,.08,.52),.01,tint='#5a5f66');box(p,'paint',(0,.52,0),(.64,.88,.46),.035,tint=c,wear=1.25,vert=True)
    for s in (-1,1):
        if not(open_ and s>0): box(p,'paint',(0,.45,s*.236),(.52,.62,.018),.012,tint=tone(lin(c),1.08),wear=1.3,vert=True);[box(p,'paint',(0,.22+k*.035,s*.247),(.34,.012,.008),.002,tint=DARK) for k in range(5)];cyl(p,'steel',(.2,.62,s*.24),(.2,.62,s*.262),.018,n=8)
        else:
            box(p,'paint',(0,.45,.225),(.50,.60,.02),.0,tint='#2b2830');p.push((-.28,.45,.24),(0,-1.9,0));box(p,'paint',(.26,0,0),(.52,.62,.018),.012,tint=c,wear=1.3);p.pop();[tube(p,'steel',[(-.15+i*.1,.72,.24),(-.13+i*.1,.5,.27),(-.18+i*.13,.25,.25)],.012,5,8,['#c98a4a','#8d9296','#4f7f86'][i]) for i in range(3)];cyl(p,'steel',(.1,.38,.2),(.1,.38,.28),.07,n=12)
        box(p,'steel',(0,.985,s*.236),(.60,.03,.012),.004)
    box(p,'paint',(0,1.34,0),(.62,.70,.40),.06,tint=CREAM,wear=1.1,faces={'+z':'pump','-z':'pump'},vert=True);box(p,'paint',(0,1.70,0),(.56,.05,.34),.02,tint=c)
    if glob: lathe(p,'steel',(0,1.72,0),[(.07,0),(.07,.03)],10);lathe(p,'paint',(0,1.75,0),[(.05,0),(.13,.05),(.165,.14),(.15,.23),(.08,.30),(.0,.32)],14,'#f5ecd2')
    sx=1 if x-round(x)>.2 or x in(10.49,17.29) else -1
    box(p,'steel',(sx*.335,.98,.02),(.05,.22,.14),.012,tint='#5a5f66')
    p.push((sx*.40,1.0,.02),(0,0,sx*.25));box(p,'steel',(0,.05,0),(.045,.17,.06),.012,tint='#8d9296');tube(p,'steel',[(0,.12,0),(sx*.02,.18,.03),(sx*.0,.21,.12),(0,.19,.20)],.014,6,8);p.pop()
    tube(p,'steel',[(sx*.31,1.52,-.05),(sx*.50,1.38,-.04),(sx*.55,.75,.02),(sx*.48,.22,.06),(sx*.40,.35,.05),(sx*.41,.95,.03)],.021,7,22,DARK);p.pop()
for k,x in enumerate((10.,16.8)):
    p=Part('WG_pump_island_%d'%k,'out');box(p,'concrete',(x,.095,-189),(2.4,.20,1.48),.05,tint='#ded3bc',seg=.8)
    for s in (-1,1): box(p,'steel',(x,.10,-189+s*.745),(2.2,.12,.012),.004)
    for s in (-1,1):
        cyl(p,'paint',(x+s*1.05,.19,-188.42),(x+s*1.05,.95,-188.42),.055,n=10,tint=OCHRE);lathe(p,'paint',(x+s*1.05,.95,-188.42),[(.055,0),(.045,.03),(.0,.045)],10,OCHRE)
        for y in (.45,.70): cyl(p,'paint',(x+s*1.05,y,-188.42),(x+s*1.05,y+.09,-188.42),.057,n=10,tint=DARK,caps=False)
pump('WG_pump_1',9.51,-189.05);pump('WG_pump_2',10.49,-189.05,True,0,False);pump('WG_pump_3',16.31,-189.05,False,.035,True,TEAL);pump('WG_pump_4',17.29,-189.05,False,0,False,TEAL)
# price mast
p=Part('WG_price_mast','out')
for x in (11.84,13.17): cyl(p,'paint',(x,0,-174),(x,4.3,-174),.055,n=10,tint=TEAL);box(p,'concrete',(x,.06,-174),(.4,.16,.4),.03,tint='#d6ccb8');lathe(p,'paint',(x,4.3,-174),[(.06,0),(.05,.04),(.0,.06)],8,TEAL)
box(p,'paint',(12.505,3.10,-174),(1.62,2.14,.12),.02,tint=REDD,faces={'+z':'price','-z':'price'});[box(p,'paint',(12.505,y,-174),(1.72,.06,.17),.012,tint=CREAM) for y in (2.0,4.2)];cyl(p,'steel',(11.84,1.4,-174),(13.17,1.9,-174),.012,n=6)
# tyres, crates
p=Part('WG_yard_tyres','out');
for i,(dx,dz,r) in enumerate(((0,0,.49),(.03,.02,.48),(-.03,.01,.49),(.05,-.03,.47))): tyre(p,(7.75+dx,.14+i*.232,-198+dz),r,.225,(0,i*.7,R.uniform(-.02,.02)),24)
tyre(p,(8.42,.44,-197.72),.46,.2,(0,.6,1.25),22,'#b9aa8a')
def crate(p,x,z,y=0,ry=0,lid=True,c='#c49a6c'):
    p.push((x,y,z),(0,ry,0))
    for s in (-1,1):
        for k in range(4): box(p,'timber',(0,.14+k*.235,s*.475),(.98,.215,.024),.005,tint=tone(lin(c),R.uniform(.82,1.06)));box(p,'timber',(s*.475,.14+k*.235,0),(.024,.215,.93),.005,tint=tone(lin(c),R.uniform(.82,1.06)))
        for t in (-1,1): box(p,'timber',(t*.44,.5,s*.50),(.09,.98,.026),.005,tint=c,vert=True);box(p,'timber',(s*.50,.5,t*.42),(.026,.98,.09),.005,tint=c,vert=True)
        box(p,'timber',(0,.5,s*.501),(1.22,.08,.022),.005,(0,0,.78*s),tint=c)
    if lid: [box(p,'timber',(0,.99,-.40+k*.2),(1.0,.026,.185),.005,(0,R.uniform(-.02,.02),0),tint=tone(lin(c),R.uniform(.85,1.08))) for k in range(5)]
    else: box(p,'timber',(0,.55,0),(.92,.02,.92),0,tint='#6d5a45')
    p.pop()
p=Part('WG_yard_crates','out');crate(p,20,-198,.0,.03);crate(p,21.04,-198,.0,-.04,False);crate(p,20,-196.88,.0,-.02);crate(p,21.04,-196.88,.0,.05);crate(p,20.45,-197.45,1.0,.32)
for i in range(7): x,z=20.74+(i%3)*.27,-198.25+(i//3)*.24;lathe(p,'paint',(x,.56,z),[(.0,0),(.055,0),(.058,.2),(.04,.26),(.018,.30),(.018,.37),(.0,.37)],8,['#6f8f7a','#8f7a4f','#7f9aa0'][i%3])
for i in range(3): box(p,'paint',(20.0,1.03+.05*i,-198.02),(.72-.05*i,.055,.62),.02,(0,.05*i,0),tint='#7c8964',faces={'+y':'canvas','+z':'canvas'})
# old kerb stones on the east edge
p=Part('WG_kerb','out')
for i in range(9): box(p,'concrete',(25.14+R.uniform(-.02,.02),.075,-181-i*4.1),(.26,.2,3.95),.035,(0,R.uniform(-.008,.008),R.uniform(-.03,.03)),tint=tone(lin('#e6dbc6'),R.uniform(.85,1.05)))
# ---------------- decals and plants ----------------
def ground(p,rect,x,z,w,h,ry=0,y=.045,tint='#ffffff'):
    c,s=math.cos(ry),math.sin(ry);P=[(x+a*c+b*s,y,z-a*s+b*c) for a,b in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))];p.add(P,[(0,1,0)]*4,[ruv(rect,u,v) for u,v in ((0,0),(1,0),(1,1),(0,1))],lin(tint),[[0,1,2,3]],'decal')
p=Part('WG_decals_in','in',shadow=False);k=0
for rect,x,z,w in (('stain',20.1,-202.5,2.1),('stain',11.6,-203.4,1.5),('ring',14.9,-203.1,.8),('stain',15.6,-204.6,1.1),('ring',22.0,-202.9,.6),('litter',10.9,-200.6,1.6),('litter',14.8,-200.9,1.3),('litter',9.2,-201.3,1.2),('stain',8.4,-204.2,1.8),('litter',7.4,-209.0+2.2,.9),('ring',17.2,-203.9,.75),('stain',18.5,-207.6,1.4)): k+=1;ground(p,rect,x,z,w,w*R.uniform(.8,1.1),R.random()*6,F+.002+k*.0006)
p2=Part('WG_decals_out','out',shadow=False)
for rect,x,z,w in (('stain',10.0,-187.2,1.9),('stain',16.8,-190.9,1.6),('ring',12.9,-192.5,1.1),('stain',13.4,-196.6,2.2),('litter',9.3,-198.9,1.4),('litter',17.6,-198.9,1.6),('litter',14.2,-186.2,1.5),('ring',18.9,-194.2,1.),('litter',22.3,-196.9,1.3)): k+=1;ground(p2,rect,x,z,w,w,R.random()*6,.048+(k%10)*.0007)
for x,y,z,w,h,n in ((8.45,.98,-199.872,2.3,.5,1),(17.65,.92,-199.872,2.5,.6,1),(21.35,.95,-199.872,2.4,.6,1),(19.5,2.72,-199.872,2.8,.5,1)): card(p2,'streak',(x,y,z),w,h,None,'decal')
card(p,'streak',(13.4,1.12,-209.872),4.2,.6,None,'decal');card(p,'streak',(23.27,.98,-203.25),2.8,.6,(0,-math.pi/2,0),'decal');card(p,'streak',(6.73,2.9,-204.4),2.,1.2,(0,math.pi/2,0),'decal')
card(p2,'streak',(13,5.3,CZ1+.075),9.,.44,None,'decal')
g=Part('WG_grass','out','core',shadow=False)
def tuft(p,x,z,h,y=0,t=None):
    a=R.random()*3.14;tt=t or tone(lin('#ffffff'),R.uniform(.75,1.05))
    for k in range(2): card(p,'grass%d'%R.randrange(2),(x,y+h*.47,z),h*1.15,h,(0,a+k*1.4,0),'cutout',tint=tt,flip=R.random()<.5,nrm=(0,1,.0))
for i in range(74):
    x=R.uniform(6.5,23.6)
    if 9.9<x<15.8: continue
    tuft(g,x,-199.72+R.uniform(0,.22),R.uniform(.22,.62))
for i in range(120): # along slab joints
    if R.random()<.5: x=8.4+2.05*R.randrange(0,9)-.02;z=R.uniform(-199.5,-184.2)
    else: x=R.uniform(8.4,24.6);z=-199.88+2.0*R.randrange(1,9)
    if 9.8<x<15.9 and z<-196: continue
    tuft(g,x,z,R.uniform(.10,.30),.0)
for i in range(70): z=R.uniform(-215,-179);tuft(g,25.3+R.uniform(-.55,.5),z,R.uniform(.3,.75))
for i in range(40): tuft(g,6.3+R.uniform(-.35,.05),R.uniform(-210,-200),R.uniform(.25,.7))
for x in (11.84,13.17,7.4,20.,21.6): [tuft(g,x+R.uniform(-.4,.4),(-174 if x in(11.84,13.17) else -197.4)+R.uniform(-.4,.4),R.uniform(.25,.5)) for _ in range(5)]
gi=Part('WG_grass_in','in','core',shadow=False)
for x,z,h in ((10.62,-200.3,.24),(15.05,-200.35,.3),(7.0,-209.6,.35),(22.95,-209.5,.4),(6.95,-203.9,.2),(23.1,-205.6,.25),(16.35,-209.7,.3)): tuft(gi,x,z,h,F)
v=Part('WG_ivy','out','core')
def ivy(p,x,y,z,w,h,ry=0,n=3):
    for k in range(n): card(p,'ivy%d'%R.randrange(2),(x+R.uniform(-.25,.25)*w*math.cos(ry),y-h/2+R.uniform(-.08,.05),z+R.uniform(-.25,.25)*w*math.sin(ry)+(.03+.05*k)*(math.cos(ry))),w,h*R.uniform(.7,1.05),(R.uniform(-.06,.1),ry+R.uniform(-.22,.22),0),'cutout',flip=R.random()<.5,tint=tone(lin('#ffffff'),R.uniform(.72,1.05)),nrm=(-.2,.6,.8),grid=2)
for a_ in ((5.9,5.56,CZ1+.05,1.7,1.5),(7.1,5.56,CZ1+.05,1.5,.95),(19.8,5.56,CZ1+.05,1.6,1.7),(18.6,5.56,CZ1+.05,1.3,.9),(6.9,3.78,-199.45,1.3,1.5),(8.3,3.76,-199.45,1.4,.8),(22.9,3.78,-199.45,1.5,2.1),(21.6,3.78,-199.45,1.3,1.1),(16.4,3.8,-199.45,1.1,.8)): ivy(v,*a_)
ivy(v,C0-.06,5.56,-186.6,1.7,1.4,-math.pi/2,3);ivy(v,6.4,3.7,-208.5,2.2,2.4,-math.pi/2,4);ivy(v,6.4,3.7,-206.6,1.8,1.6,-math.pi/2,3)
vi=Part('WG_ivy_in','in','core');[ivy(vi,*q) for q in ((15.0,3.14,-209.78,1.3,1.25),(14.2,3.14,-209.78,1.1,.7),(12.0,3.14,-209.78,1.,.6),(22.6,4.2,-209.6,1.4,1.7),(23.0,3.9,-208.9,1.,1.3))]
for q in ((6.35,3.6,-209.4),(23.7,3.6,-207.)): pass

# ---------------- the two things she can take: own nodes, toggled by the game ----------------
p=Part('WG_pickup_film','film');p.push((11.88,1.224,-205.76),(-.118*0,.092,0))
cyl(p,'paint',(-.565,0,0),(.565,0,0),.146,n=24,rect='film',capmat='steel',seg=.3)
for x in (-.2,.42): tube(p,'paint',[(x+.02*math.sin(t*2),.148*math.cos(t),.148*math.sin(t)) for t in np.linspace(0,6.283,13)],.003,4,20,'#d3e2df')
for s in (-1,1): cyl(p,'timber',(s*.56,0,0),(s*.60,0,0),.066,n=12,tint='#b98d62');cyl(p,'timber',(s*.6,0,0),(s*.602,0,0),.04,n=10,tint='#3a3036');lathe(p,'timber',(s*.35,0,0),[(.147,-.016),(.151,-.012),(.151,.012),(.147,.016)],20,'#cbb084',(0,0,math.pi/2))
T_=[.75-1.0*k/7 for k in range(8)] # paper label, wrapped round the roll
p.add([(x,.1485*math.sin(t),.1485*math.cos(t)) for t in T_ for x in (-.02,.30)],[(0,math.sin(t),math.cos(t)) for t in T_ for x in (0,1)],[ruv('note1',u,k/7) for k in range(8) for u in (0,1)],(1,1,1),[[2*k,2*k+1,2*k+3,2*k+2] for k in range(7)],'detail');p.pop()
p=Part('WG_pickup_tape','tape');p.push((13.85,1.078,-205.64),(0,.4,0))
lathe(p,'paint',(0,0,0),[(.062,0),(.115,0),(.118,.004),(.118,.052),(.115,.056),(.062,.056),(.062,0)],24,'#4a4d58');lathe(p,'timber',(0,0,0),[(.055,.002),(.062,.0),(.062,.056),(.055,.054),(.055,.002)],20,'#c9a57c');box(p,'paint',(.13,.028,.045),(.07,.05,.003),0,(0,-.5,0),tint='#4a4d58');p.pop()
