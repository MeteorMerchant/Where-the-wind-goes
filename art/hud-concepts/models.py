"""HUD concepts, modelled in metres. Every device has its own frame: origin in the middle of its face, +Z towards the driver, Y up.
A panel : matte paper display.  B pod : mechanical speed dial, two ribbon gauges, small paper display.
C glass : combiner glass on a projector + C strip : paper strip on the dash.  FM : receiver in the original radio slot."""
import sys,os,json,math
import numpy as np
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here+'/../whitegrass');sys.dont_write_bytecode=True
import kit
from kit import Part,box,cyl,lathe,card,tube
_a=json.load(open(here+'/textures/atlas.json'));W=1024;PX=1500.
kit.ATLAS={'surface':_a['strips'],'detail':_a['rects']}
def suv(n,a,b,a0,b0,L,H,fit=False):
    y,h=_a['strips'][n];hm=h/PX-.005;k=1. if (H<=hm and not fit) else hm/H
    return ((a0+a)*PX/W,1-(y+3+(b0*max(0,hm-H*k)+b*k)*PX)/W)
def ruv(n,u,v,pad=1.):x,y,w,h=_a['rects'][n];return ((x+pad+u*(w-2*pad))/W,1-(y+pad+v*(h-2*pad))/W)
kit.suv=suv;kit.ruv=ruv
INFO={}
def dev(name,screen=None,**k):INFO[name]=dict(screen=screen,**k);return Part(name)
def frame(p,w,h,z0,z1,b,mat,r=.004,tint='#ffffff',low=0):
    """picture-frame bezel around an opening w x h"""
    d=z1-z0;z=(z0+z1)/2
    for s in (-1,1):box(p,mat,(s*(w/2+b/2),0,z),(b,h+2*b,d),r,tint=tint);box(p,mat,(0,s*(h/2+b/2),z),(w,b,d),r,tint=tint)
def screw(p,x,y,z,r=.0042):lathe(p,'chrome',(x,y,z),[(r,0),(r,.0016),(r*.6,.0026),(0,.0026)],n=10,rot=(math.pi/2,0,0));box(p,'rubber',(x,y,z+.0027),(r*1.5,.0011,.0004),0,rot=(0,0,.6+x*9))
def legs(p,xs,y,back=-.030):
    for x in xs:
        box(p,'steel',(x,y+.012,back),(.030,.060,.008),.002);box(p,'steel',(x,y-.012,back-.032),(.030,.008,.070),.002);cyl(p,'chrome',(x-.019,y+.036,back),(x+.019,y+.036,back),.006,n=10)
# ---------------- A: paper display, green enamel case, thick bezel, rain lip, thumb wheel ----------------
A=dev('A',screen=[0,.004,.0035,.418,.182])
box(A,'green',(0,0,-.018),(.462,.222,.030),.008);frame(A,.418,.182,-.006,.0095,.013,'bakelite',.003)
box(A,'green',(0,.112,.004),(.468,.008,.040),.003,rot=(.10,0,0))
for s in (-1,1):
    for t in (-1,1):screw(A,s*.2165,t*.0995,.0095)
legs(A,(-.13,.13),-.108)
cyl(A,'ivory',(.234,-.045,-.016),(.243,-.045,-.016),.017,n=18);[box(A,'rubber',(.2385,-.045+.0172*math.sin(a),-.016+.0172*math.cos(a)),(.008,.0014,.0014),0,rot=(-a,0,0)) for a in np.linspace(0,6.283,15)[:-1]]
tube(A,'rubber',[(-.20,-.10,-.034),(-.215,-.13,-.05),(-.19,-.15,-.07),(-.15,-.16,-.09)],.0035,n=5,seg=8)
# ---------------- B: enamel pod, 186 mm dial, ribbons, small paper ----------------
B=dev('B',screen=[.095,.040,.0035,.232,.111],dial=[-.140,0,.0050,.080,-120,120,120],ribbons=[[.095,-.046,.0065,.232,.034],[.095,-.085,.0065,.232,.034]])
box(B,'walnut',(0,0,-.020),(.486,.222,.026),.010);box(B,'bakelite',(0,0,-.006),(.464,.202,.008),.004)
lathe(B,'rubber',(-.140,0,-.003),[(.0935,0),(.0935,.012),(.0990,.0125),(.102,.0)],n=40,rot=(math.pi/2,0,0));lathe(B,'chrome',(-.140,0,-.002),[(.0905,.012),(.0935,.017),(.0985,.017),(.1015,.010),(.1025,0)],n=44,rot=(math.pi/2,0,0))
V=[(-.140,0,.001)];U=[ruv('speed',.5,.5)];n=44 # the face is a disc, not a square card
for i in range(n):a=2*math.pi*i/n;V.append((-.140+.0925*math.cos(a),.0925*math.sin(a),.001));U.append(ruv('speed',.5+.5*math.cos(a),.5-.5*math.sin(a)))
B.add(V,[(0,0,1)]*len(V),U,(1,1,1),[[0,1+i,1+(i+1)%n] for i in range(n)],'detail')
B.push((.095,.040,0));frame(B,.232,.111,-.004,.0085,.008,'green',.002);B.pop()
for r,y in (('fuel',-.046),('car',-.085)):card(B,r,(.095,y,.0012),.232,.034);B.push((.095,y,0));frame(B,.232,.034,-.004,.0085,.0032,'chrome',.0012);B.pop()
for s in (-1,1):
    for t in (-1,1):screw(B,s*.2265,t*.096,-.002)
legs(B,(-.13,.13),-.108)
N=dev('needle',at=[-.140,0,.0055]);box(N,'red',(0,.026,0),(.0048,.090,.0016),.0006);box(N,'red',(0,-.022,0),(.009,.016,.0016),.0006);lathe(N,'bakelite',(0,0,-.001),[(.012,0),(.011,.005),(0,.006)],n=16,rot=(math.pi/2,0,0))
S=dev('slider');box(S,'red',(0,0,0),(.0045,.032,.0022),.0008);box(S,'red',(0,.0125,.0008),(.011,.007,.0022),.0008)
# ---------------- C: projector and glass, paper strip on the dash ----------------
C=dev('C',screen=[0,0,.001,.560,.170])
box(C,'bakelite',(0,-.112,.020),(.300,.026,.075),.007);box(C,'rubber',(0,-.0985,.020),(.250,.003,.045),.001);box(C,'chrome',(0,-.0975,.020),(.220,.002,.026),.0006)
for s in (-1,1):cyl(C,'steel',(s*.235,-.125,.004),(s*.235,-.074,-.002),.0055,n=9);box(C,'bakelite',(s*.235,-.077,0),(.034,.024,.012),.003);screw(C,s*.235,-.077,.006,.0045)
box(C,'steel',(0,-.122,.012),(.500,.007,.024),.002)
G=dev('glass');q=[(-.29,-.075),(-.275,-.090),(.275,-.090),(.29,-.075),(.29,.075),(.275,.090),(-.275,.090),(-.29,.075)];G.add([(x,y,0) for x,y in q],[(0,0,1)]*8,[ruv('speed',.5,.5)]*8,(1,1,1),[list(range(8))],'detail')
G2=dev('edge')
for (x0,y0),(x1,y1) in zip(q,q[1:]+q[:1]):cyl(G2,'ivory',(x0,y0,0),(x1,y1,0),.0013,n=5,caps=False)
D=dev('strip',screen=[0,0,.0035,.420,.090]);box(D,'bakelite',(0,0,-.014),(.456,.126,.026),.007);frame(D,.420,.090,-.004,.008,.011,'bakelite',.003)
for s in (-1,1):screw(D,s*.2205,0,.0075)
legs(D,(-.13,.13),-.062)
# ---------------- FM: a real receiver, one row of keys; nothing floats ----------------
F=dev('FM',screen=[.030,.0285,.0035,.316,.072],keys={'power':[-.044,-.0385],'prev':[.011,-.0385],'next':[.058,-.0385],'volume':[.160,-.0385]})
box(F,'bakelite',(0,0,-.018),(.402,.156,.030),.008)
F.push((.030,.0285,0));frame(F,.316,.072,-.004,.009,.008,'chrome',.002);F.pop()
for k in range(9):box(F,'rubber',(-.166,.052-k*.013,-.0025),(.040,.0045,.002),0) # speaker slots
box(F,'red',(-.044,-.0385,.002),(.034,.034,.016),.003,faces={'+z':'power'})
for r,x in (('prev',.011),('next',.058)):box(F,'ivory',(x,-.0385,.002),(.041,.031,.014),.003,faces={'+z':r})
card(F,'volume',(.109,-.0385,-.0025),.052,.0246)
for i in range(9):a=math.radians(-135+i*33.75);r0=.0235;box(F,'ivory',(.160+r0*math.sin(a),-.0385+r0*math.cos(a),-.0020),(.0016,.004+.0004*i,.0012),0,rot=(0,0,-a))
for s in (-1,1):screw(F,s*.1945,.070,-.003,.0035);screw(F,s*.1945,-.070,-.003,.0035)
K=dev('knob',at=[.160,-.0385,-.003]);lathe(K,'chrome',(0,0,0),[(.0195,0),(.0195,.004),(.0175,.005),(.0165,.019),(.014,.021),(0,.0215)],n=22,rot=(math.pi/2,0,0));box(K,'red',(0,.0105,.0215),(.0030,.012,.0016),.0005)
if __name__=='__main__':
    for p in Part.all:print(p.name,sum(len(f)-2 for f in p.f))
