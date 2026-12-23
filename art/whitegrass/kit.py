"""Small modelling kit on top of bpy. All coordinates are the game's own: metres, Y up, -Z forward.
Objects are stored around ORIGIN (15,0,-200), the middle of the workshop door line."""
import bpy, json, os, math, random
import numpy as np
from mathutils import Vector as Vec, Matrix, Euler
here=os.path.dirname(os.path.abspath(__file__)); ATLAS=json.load(open(here+'/textures/atlas.json')); SZ=2048.
ORIGIN=np.array([15.,0.,-200.]); R=random.Random(7); PX=256. # surface atlas: 256 px per metre
def lin(h):
    if not isinstance(h,str): return tuple(h)
    return tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
def rotm(r): return np.array(Euler(r,'XYZ').to_matrix()) if r is not None else np.eye(3)
class Part:
    all=[]
    def __init__(s,name,zone='in',lod='core',surf=False,shadow=True):
        s.name=name;s.zone=zone;s.lod=lod;s.surf=surf;s.shadow=shadow; s.v=[];s.n=[];s.uv=[];s.c=[];s.uv2=[];s.f=[];s.m=[]; s.xf=[]; Part.all.append(s)
    # local transform stack so that a prop can be modelled at its own origin
    def push(s,pos=(0,0,0),rot=None,scale=1.): s.xf.append((np.array(pos,float),rotm(rot)*scale,rotm(rot))); return s
    def pop(s): s.xf.pop()
    def add(s,v,n,uv,c,f,mat,uv2=None):
        v=np.array(v,float).reshape(-1,3);n=np.array(n,float).reshape(-1,3)
        n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
        for p,m,r in reversed(s.xf): v=v@m.T+p; n=n@r.T
        b=len(s.v); c=np.array(c,float); c=np.tile(c,(len(v),1)) if c.ndim==1 else c
        s.v+=v.tolist();s.n+=n.tolist();k0=math.floor(min(q[0] for q in uv)+1e-6);s.uv+=[(q[0]-k0,q[1]) for q in uv];s.c+=c.tolist();s.uv2+=[tuple(q) for q in (uv2 if uv2 is not None else [(0,0)]*len(v))]
        for q in f:
            a,bb,cc=v[q[0]],v[q[1]],v[q[2]]; fn=np.cross(bb-a,cc-a)
            if np.linalg.norm(fn)<1e-12 and len(q)>3: fn=np.cross(cc-a,v[q[3]]-a)
            if fn@sum(n[i] for i in q)<0: q=q[::-1]
            s.f.append([b+i for i in q]); s.m.append(mat)
def strip(name):
    y,h=ATLAS['surface'][name]; return y,h
def suv(name,a,b,a0,b0,L,H,fit=False):
    """metres -> uv in a tiling strip; a runs along the strip, b down it, H is the extent of the face in b"""
    y,h=strip(name); hm=h/PX-.03; k=1. if (H<=hm and not fit) else hm/H
    return ((a0+a)*PX/SZ,1-(y+4+(b0*(max(0,hm-H*k))+b*k)*PX)/SZ)
def ruv(name,u,v,pad=1.5):
    x,y,w,h=ATLAS['detail'][name]; return ((x+pad+u*(w-2*pad))/SZ,1-(y+pad+v*(h-2*pad))/SZ)
def tone(c,k): return tuple(min(1.,q*k) for q in c)
AX={0:((0,0,1),(0,1,0)),1:((1,0,0),(0,0,1)),2:((1,0,0),(0,1,0))}
def box(p,mat,pos,size,bev=.008,rot=None,tint='#ffffff',faces=None,wear=1.18,seg=.7,skip='',jit=.05,fit=False,vert=False):
    """Chamfered box. mat = strip name; faces={'+z':'rect'} puts a detail rect on one side."""
    w=np.array(size,float); hs=w/2; M=rotm(rot); pos=np.array(pos,float); bev=min(bev,min(w)*.45); c=np.array(lin(tint))*(1+R.uniform(-jit,jit)); c=np.clip(c,0,1); V=[];N=[];U=[];C=[];F=[]; a0=R.random()*8
    main=int(np.argmax(w)); extra=[]
    for ax in range(3):
        o=[i for i in range(3) if i!=ax]; la,lb=(o if w[o[0]]>=w[o[1]] else o[::-1])
        if vert and 1 in o: la=1; lb=[i for i in o if i!=1][0]
        for sg in (-1,1):
            key='-+'[sg>0]+'xyz'[ax]
            if key in skip: continue
            nrm=np.zeros(3);nrm[ax]=sg; nseg=max(1,int(math.ceil(w[la]/seg))) if w[la]>seg*1.3 else 1; b0=R.random(); base=len(V); ia=hs[la]-bev; ib=hs[lb]-bev
            rect=(faces or {}).get(key)
            if rect:
                # read left-to-right for a viewer facing the side
                hor=0 if ax==2 else 2; ver=1 if ax!=1 else 0
                if ax==1: hor,ver=0,2
                q=[]
                for (su,sv) in ((-1,1),(1,1),(1,-1),(-1,-1)):
                    P=np.zeros(3);P[ax]=sg*hs[ax]; hd={'+z':1,'-z':-1,'+x':-1,'-x':1,'+y':1,'-y':1}[key]; vd=-1 if ax==1 else 1
                    P[hor]=su*hd*(hs[hor]-bev);P[ver]=sv*vd*(hs[ver]-bev); q.append(P)
                extra.append((q,nrm,rect)); continue
            for k in range(nseg+1):
                ta=-ia+2*ia*k/nseg
                for sb in (-1,1):
                    P=np.zeros(3);P[ax]=sg*hs[ax];P[la]=ta;P[lb]=sb*ib; V.append(P);N.append(nrm); U.append(suv(mat,ta+hs[la],hs[lb]-P[lb] ,a0+ax*1.7+sg,b0,w[la],w[lb],fit)); C.append(c)
            for k in range(nseg): F.append([base+2*k,base+2*k+1,base+2*k+3,base+2*k+2])
    if bev>0: # chamfers carry a lighter, rubbed tone
        cw=np.clip(c*wear+.03*(wear>1),0,1)
        for ax in range(3):
            o=[i for i in range(3) if i!=ax]; nseg=max(1,int(math.ceil(w[ax]/seg))) if w[ax]>seg*1.3 else 1
            for s0 in (-1,1):
                for s1 in (-1,1):
                    k0='-+'[s0>0]+'xyz'[o[0]];k1='-+'[s1>0]+'xyz'[o[1]]
                    if k0 in skip or k1 in skip: continue
                    b=len(V);b0=R.random()
                    for k in range(nseg+1):
                        t=(-1+2*k/nseg)*(hs[ax]-bev)
                        A=np.zeros(3);A[ax]=t;A[o[0]]=s0*hs[o[0]];A[o[1]]=s1*(hs[o[1]]-bev);B=np.zeros(3);B[ax]=t;B[o[0]]=s0*(hs[o[0]]-bev);B[o[1]]=s1*hs[o[1]]
                        n0=np.zeros(3);n0[o[0]]=s0;n1=np.zeros(3);n1[o[1]]=s1
                        V+=[A,B];N+=[n0+n1*.35,n1+n0*.35];U+=[suv(mat,t+hs[ax],q,a0+ax,b0,w[ax],bev*2) for q in (0,bev)];C+=[cw,cw]
                    for k in range(nseg): F.append([b+2*k,b+2*k+1,b+2*k+3,b+2*k+2])
        for s0 in (-1,1):
            for s1 in (-1,1):
                for s2 in (-1,1):
                    S=np.array([s0,s1,s2]);b=len(V)
                    if any('-+'[int(S[i]>0)]+'xyz'[i] in skip for i in range(3)): continue
                    for i in range(3): P=S*(hs-bev);P[i]=S[i]*hs[i];V.append(P);N.append(S);U.append(suv(mat,0,.01*i,a0,.5,.1,.1));C.append(cw)
                    F.append([b,b+1,b+2])
    mp='detail' if mat in ATLAS['detail'] else 'surface'
    p.add(np.array(V)@M.T+pos,np.array(N)@M.T,U,np.array(C),F,'surface')
    for q,nrm,rect in extra:
        # big pictures are subdivided so that the light bake has something to hold on to
        la,lb=np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[3]-q[0]);turn=rect=='hazard' and la<=lb*1.3;gx,gy=max(1,int(la/.35)),max(1,int(lb/.35));V=[];U=[]
        for b_ in range(gy+1):
            for a_ in range(gx+1):
                u,v=a_/gx,b_/gy;V.append((q[0]*(1-u)+q[1]*u)*(1-v)+(q[3]*(1-u)+q[2]*u)*v);U.append(ruv(rect,v*.6,1-u) if turn else ruv(rect,u,v))
        p.add(np.array(V)@M.T+pos,np.array([nrm]*len(V))@M.T,U,(1,1,1),[[b_*(gx+1)+a_,b_*(gx+1)+a_+1,(b_+1)*(gx+1)+a_+1,(b_+1)*(gx+1)+a_] for b_ in range(gy) for a_ in range(gx)],'detail')
def basis(d):
    d=d/np.linalg.norm(d); a=np.array([0,1.,0]) if abs(d[1])<.9 else np.array([1.,0,0]); x=np.cross(a,d);x/=np.linalg.norm(x); return x,np.cross(d,x),d
def cyl(p,mat,a,b,r,r1=None,n=10,tint='#ffffff',caps=True,rect=None,capmat=None,wear=1.15,seg=.8,capr=None):
    a=np.array(a,float);b=np.array(b,float);r1=r if r1 is None else r1; x,y,d=basis(b-a); L=np.linalg.norm(b-a); c=np.clip(np.array(lin(tint))*(1+R.uniform(-.05,.05)),0,1); a0=R.random()*8;b0=R.random(); m=max(1,int(math.ceil(L/seg))) if L>seg*1.3 else 1; V=[];N=[];U=[];F=[]
    for k in range(m+1):
        t=k/m; q=a+(b-a)*t; rr=r+(r1-r)*t
        for i in range(n+1):
            th=2*math.pi*i/n; nn=x*math.cos(th)+y*math.sin(th); V.append(q+nn*rr);N.append(nn+d*(r-r1)/L); U.append(ruv(rect,i/n,1-t) if rect else suv(mat,L*t,2*math.pi*max(r,r1)*i/n,a0,b0,L,2*math.pi*max(r,r1)))
    w=n+1
    for k in range(m):
        for i in range(n): F.append([k*w+i,k*w+i+1,k*w+w+i+1,k*w+w+i])
    p.add(V,N,U,c,F,'detail' if rect else 'surface')
    if caps:
        cc=tone(tuple(c),wear) if not capr else (1,1,1)
        for q,rr,s in ((a,r,-1),(b,r1,1)):
            if rr<.004: continue
            e=rr*.12; V=[];N=[];U=[]
            for i in range(n): th=2*math.pi*i/n; nn=x*math.cos(th)+y*math.sin(th); V.append(q+nn*rr);N.append(d*s); U.append(ruv(capr,.5+.5*math.cos(th),.5+.5*math.sin(th)) if capr else suv(capmat or mat,rr+rr*math.cos(th),rr+rr*math.sin(th),a0,b0,2*rr,2*rr))
            p.add(V,N,U,cc,[list(range(n))],'detail' if capr else 'surface')
def lathe(p,mat,pos,prof,n=14,tint='#ffffff',rot=None,rect=None,arc=1.,smooth=True,rspan=None):
    """profile [(radius, height)], optionally tinted per ring with a third entry"""
    M=rotm(rot);pos=np.array(pos,float);V=[];N=[];U=[];C=[];F=[];a0=R.random()*8;b0=R.random();L=[0.]
    for i in range(1,len(prof)): L.append(L[-1]+math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]))
    P=[]; # split hard corners so that rims stay crisp
    for i in range(len(prof)-1):
        A,B=prof[i],prof[i+1]; nn=np.array([B[1]-A[1],-(B[0]-A[0])]); nn=nn/(np.linalg.norm(nn)+1e-9); P.append((A,B,nn,L[i],L[i+1]))
    rm=max(q[0] for q in prof)
    for i,(A,B,nn,la,lb) in enumerate(P):
        na=nn if i==0 or P[i-1][2]@nn<.55 or not smooth else P[i-1][2]+nn; nb=nn if i==len(P)-1 or P[i+1][2]@nn<.55 or not smooth else P[i+1][2]+nn; b=len(V)
        for (q,no,l) in ((A,na,la),(B,nb,lb)):
            for k in range(n+1):
                th=2*math.pi*arc*k/n; V.append((q[0]*math.cos(th),q[1],q[0]*math.sin(th)));N.append((no[0]*math.cos(th),no[1],no[0]*math.sin(th)))
                U.append(ruv(rect,k/n,1-l/max(L[-1],1e-6)) if rect else suv(mat,rm*2*math.pi*k/n,l,a0,b0,2*math.pi*rm,L[-1])); C.append(lin(q[2]) if len(q)>2 else lin(tint))
        F+=[[b+k,b+k+1,b+n+1+k+1,b+n+1+k] for k in range(n)]
    p.add(np.array(V)@M.T+pos,np.array(N)@M.T,U,np.array(C),F,'detail' if rect else 'surface')
def curve(pts,n):
    P=[np.array(q,float) for q in pts];out=[]
    for i in range(n+1):
        x=i/n*(len(P)-1);j=min(len(P)-2,int(x));t=x-j;a,b,c,d=P[max(0,j-1)],P[j],P[j+1],P[min(len(P)-1,j+2)]
        out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out
def tube(p,mat,pts,r,n=6,seg=12,tint='#ffffff'):
    Q=curve(pts,seg);c=lin(tint);V=[];N=[];U=[];F=[];l=0;x=None;a0=R.random()*8
    for i,q in enumerate(Q):
        d=Q[min(i+1,seg)]-Q[max(i-1,0)];d/=np.linalg.norm(d)+1e-9
        if x is None: x=basis(d)[0]
        x=x-d*(x@d);x/=np.linalg.norm(x);y=np.cross(d,x); l+=np.linalg.norm(q-Q[i-1]) if i else 0
        for k in range(n+1): th=2*math.pi*k/n;nn=x*math.cos(th)+y*math.sin(th);V.append(q+nn*r);N.append(nn);U.append(suv(mat,l,r*th,a0,.3,1,2*math.pi*r))
    w=n+1;F=[[i*w+k,i*w+k+1,i*w+w+k+1,i*w+w+k] for i in range(seg) for k in range(n)]; p.add(V,N,U,c,F,'surface')
def extrude(p,mat,prof,a,b,up=(0,1,0),tint='#ffffff',closed=True,seg=.7,caps=True):
    """prof = 2D outline (side, up) swept from a to b"""
    a=np.array(a,float);b=np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;up=np.array(up,float);x=np.cross(up,d);x/=np.linalg.norm(x);u=np.cross(d,x);c=np.clip(np.array(lin(tint))*(1+R.uniform(-.05,.05)),0,1);m=max(1,int(math.ceil(L/seg)));a0=R.random()*8;b0=R.random()
    E=list(zip(prof,prof[1:]+(prof[:1] if closed else [])));area=sum(q[0]*w[1]-w[0]*q[1] for q,w in zip(prof,prof[1:]+prof[:1]))
    for (q,w) in E:
        e=np.array(w)-np.array(q);H=np.linalg.norm(e);nn=np.array([e[1],-e[0]])/H*(1 if area>0 else -1);V=[];U=[]
        for k in range(m+1):
            o=a+d*L*k/m
            for j,z in enumerate((q,w)): V.append(o+x*z[0]+u*z[1]);U.append(suv(mat,L*k/m,H*j,a0,b0,L,H))
        p.add(V,[x*nn[0]+u*nn[1]]*len(V),U,c,[[2*k,2*k+1,2*k+3,2*k+2] for k in range(m)],'surface')
    if caps and closed and len(prof)==4:
        for o,s in ((a,-1),(b,1)): p.add([o+x*z[0]+u*z[1] for z in prof],[d*s]*4,[suv(mat,z[0],z[1],a0,b0,1,.2) for z in prof],c,[[0,1,2,3]],'surface')
def angle(p,a,b,w=.06,t=.008,up=(0,1,0),mat='paint',tint='#4a7f78',flip=1): extrude(p,mat,[(0,0),(w*flip,0),(w*flip,t),(t*flip,t),(t*flip,w),(0,w)],a,b,up,tint)
def ibeam(p,a,b,h=.18,w=.1,t=.012,up=(0,1,0),mat='paint',tint='#3f716c'): extrude(p,mat,[(-w/2,0),(w/2,0),(w/2,t),(t/2,t),(t/2,h-t),(w/2,h-t),(w/2,h),(-w/2,h),(-w/2,h-t),(-t/2,h-t),(-t/2,t),(-w/2,t)],a,b,up,tint)
def card(p,rect,pos,w,h,rot=None,mat='detail',tint='#ffffff',flip=False,nrm=None,grid=1):
    """flat picture facing +Z, origin in its centre"""
    M=rotm(rot);V=[];U=[];g=grid
    for j in range(g+1):
        for i in range(g+1): u,v=i/g,j/g;V.append(((u-.5)*w,(.5-v)*h,0));U.append(ruv(rect,1-u if flip else u,v))
    n=np.array(nrm if nrm else M@np.array([0,0,1.])); p.add(np.array(V)@M.T+np.array(pos),[n]*len(V),U,lin(tint),[[j*(g+1)+i,j*(g+1)+i+1,(j+1)*(g+1)+i+1,(j+1)*(g+1)+i] for j in range(g) for i in range(g)] if nrm is None else [],mat)
    if nrm is not None:
        b=len(p.v)-len(V); p.f+=[[b+(j+1)*(g+1)+i,b+(j+1)*(g+1)+i+1,b+j*(g+1)+i+1,b+j*(g+1)+i] for j in range(g) for i in range(g)]; p.m+=[mat]*g*g
# ---------- baked surfaces: rectangles that own a piece of the lightmap ----------
CH=[]
def plane(p,mat,o,ux,vy,a,b,tint='#ffffff',u0=None,v=None,cell=2.,holes=(),n=None,chart=None,rect=None):
    """rectangle o + ux*[0,a] + vy*[0,b]; vy points up the wall. v=(top,bottom) metres inside the strip."""
    o=np.array(o,float);ux=np.array(ux,float);vy=np.array(vy,float);nn=np.cross(ux,vy) if n is None else np.array(n,float); u0=R.random()*8 if u0 is None else u0
    if chart is None: chart=len(CH);CH.append([a,b,None]);cu=cv=0.
    else: chart,cu,cv=chart
    X=sorted({0.,a,*[k*cell for k in range(1,int(a/cell)+1) if k*cell<a-.02],*[q for h in holes for q in h[:2]]});Y=sorted({0.,b,*[k*cell for k in range(1,int(b/cell)+1) if k*cell<b-.02],*[q for h in holes for q in h[2:]]})
    V=[];U=[];T=[];F=[];y0,hpx=strip(mat);hm=hpx/PX
    for y in Y:
        for x in X: V.append(o+ux*x+vy*y);T.append((chart,cu+x,cv+y)); f=(b-y)/b; vv=(v[0]+(v[1]-v[0])*f) if v else min(f*b,hm)*1.; U.append(((u0+x)*PX/SZ,1-(y0+2+vv*(hpx-4)/hm)/SZ))
    w=len(X)
    for j in range(len(Y)-1):
        for i in range(w-1):
            mx,my=(X[i]+X[i+1])/2,(Y[j]+Y[j+1])/2
            if any(h[0]<mx<h[1] and h[2]<my<h[3] for h in holes): continue
            F.append([j*w+i,j*w+i+1,j*w+w+i+1,j*w+w+i])
    used=sorted({i for q in F for i in q});m={k:i for i,k in enumerate(used)}
    p.add([V[i] for i in used],[nn]*len(used),[U[i] for i in used],lin(tint),[[m[i] for i in q] for q in F],'surface',[T[i] for i in used]); return chart
def pack_charts(size):
    """shelf packing at the highest density that fits"""
    for d in range(60,8,-1):
        x=y=2;row=0;ok=True;pos={}
        for i in sorted(range(len(CH)),key=lambda i:-CH[i][1]):
            w,h=int(CH[i][0]*d)+4,int(CH[i][1]*d)+4
            if x+w>size:x=2;y+=row;row=0
            if y+h>size or w>size: ok=False;break
            pos[i]=(x+2,y+2);x+=w;row=max(row,h)
        if ok:break
    assert ok; print('lightmap density',d,'px/m',len(CH),'charts')
    return lambda q:((pos[q[0]][0]+q[1]*d)/size,(pos[q[0]][1]+q[2]*d)/size)

def soft(p,mat,pos,size,rot=None,tint='#ffffff',rect=None,sq=.38,n=(9,16)):
    """cushion: a superellipsoid, for upholstery and folded cloth"""
    M=rotm(rot);V=[];N=[];U=[];c=np.clip(np.array(lin(tint))*(1+R.uniform(-.05,.05)),0,1);a0=R.random()*8;g=lambda v,e:math.copysign(abs(v)**e,v);a,b=n
    for j in range(a+1):
        ph=-math.pi/2+math.pi*j/a
        for i in range(b+1):
            th=2*math.pi*i/b;q=np.array([g(math.cos(ph),sq)*g(math.cos(th),sq),g(math.sin(ph),sq),g(math.cos(ph),sq)*g(math.sin(th),sq)]);V.append(q*np.array(size)/2)
            m=np.array([g(math.cos(ph),2-sq)*g(math.cos(th),2-sq),g(math.sin(ph),2-sq),g(math.cos(ph),2-sq)*g(math.sin(th),2-sq)]);N.append(m/np.array(size));U.append(ruv(rect,.5+q[0]*.49,.5+(q[2] if abs(q[1])>.8 else q[1])*.49) if rect else suv(mat,(q[0]+1)*size[0]/2,(q[2]+q[1]+2)*.25*size[2],a0,.4,size[0],size[2]))
    p.add(np.array(V)@M.T+np.array(pos),np.array(N)@M.T,U,(1,1,1) if rect else c,[[j*(b+1)+i,j*(b+1)+i+1,(j+1)*(b+1)+i+1,(j+1)*(b+1)+i] for j in range(a) for i in range(b)],'detail' if rect else 'surface')
