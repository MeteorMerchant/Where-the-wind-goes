"""python3 reach.py reach.json [other.json ...] : how deep arms, hands and cup go into solid meshes during each action.
Every vertex of the deformed mesh is tested against real triangles, 0.1 s apart. Depth = distance to the nearest surface
of an obstacle for vertices that lie behind it. Fingers may press 8 mm into what they touch; everything else 4 mm."""
import json,sys,base64,collections
import numpy as np,bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
f=lambda s,t:np.frombuffer(base64.b64decode(s),t)
REG=['上臂','前臂','手掌','手指']; ZH={'shell':'车壳','inside':'内饰','bed':'睡铺','locker':'柜子','lamp':'灯','battery':'电源','heater':'暖风机','water':'水罐'}
def tree(v,i): return BVHTree.FromPolygons([tuple(map(float,q)) for q in v],[tuple(map(int,q)) for q in i],epsilon=0.)
def run(path):
    D=json.load(open(path));ai=f(D['arm']['i'],np.uint32).reshape(-1,3);reg=f(D['arm']['region'],np.uint8);res=[]
    for R in D['runs']:
        if R.get('refused'): res.append((R['side'],R['act'],None));continue
        S=[]
        for n,o in R['solids'].items():
            v=f(o['p'],np.float32).reshape(-1,3);i=f(o['i'],np.uint32).reshape(-1,3)
            if len(i): S.append((n,tree(v,i),v.min(0),v.max(0)))
        hit=collections.defaultdict(lambda:[0,0,None,0]);gap=[9.,9.]
        for F in R['t']:
            objs=[]
            if 'arm' in F: v=f(F['arm'],np.float32).reshape(-1,3);objs.append(('arm',v,ai)); hand=v[reg%4>=2];gap[0]=min(gap[0],np.linalg.norm(hand-np.array(R['goal']),axis=1).min()) if R['goal'] else gap[0]
            if 'cup' in F: v=f(F['cup'],np.float32).reshape(-1,3);objs.append(('cup',v,f(R['cup'],np.uint32).reshape(-1,3)));gap[1]=min(gap[1],np.linalg.norm(hand[:,None,::1][::7]-v[None,::5],axis=2).min()) if 'arm' in F else gap[1]
            for kind,v,i in objs:
                lo,hi=v.min(0),v.max(0);T=None;frame=collections.defaultdict(float);where={}
                for n,t,a,b in S:
                    if (a>hi).any() or (b<lo).any(): continue
                    T=T or tree(v,i);pr=T.overlap(t)
                    if not pr: continue
                    m=np.where(((v>a-.001)&(v<b+.001)).all(1))[0]
                    for k in m:
                        h=t.find_nearest(Vector(map(float,v[k])),.20)
                        if h[0] is None or (Vector(map(float,v[k]))-h[0]).dot(h[1])>=0: continue
                        r='杯子' if kind=='cup' else REG[reg[k]%4];key=(r,ZH[n.split(':')[0]])
                        if h[3]>frame[key]: frame[key]=h[3];where[key]=(n.split(':')[1],v[k])
                for key,d in frame.items():
                    if d>(.008 if key[0]=='手指' else .004):
                        q=hit[key];q[3]+=1
                        if d>q[0]:q[:3]=[d,F['s'],(where[key][0],np.round(where[key][1],2).tolist())]
        res.append((R['side'],R['act'],dict(hit),len(R['t']),gap))
    return res
if __name__=='__main__':
    for path in sys.argv[1:]:
        print('#',path)
        for r in run(path):
            if r[2] is None: print('  %-5s %-6s 动作被拒绝'%(r[0],r[1]));continue
            print('  %-5s %-6s %s%s%s'%(r[0],r[1],'通过' if not r[2] else '','  手到目标 %.0f mm'%(r[4][0]*1000) if r[4][0]<9 else '','  手到杯子 %.0f mm'%(r[4][1]*1000) if r[4][1]<9 else ''))
            for k,h in sorted(r[2].items(),key=lambda q:-q[1][0]): print('        %s × %-4s %5.1f mm  %2d/%d 帧  最深在 %.1f s  %s'%(k[0],k[1],h[0]*1000,h[3],r[3],h[1],h[2]))
