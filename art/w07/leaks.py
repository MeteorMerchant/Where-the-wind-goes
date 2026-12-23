"""python3 leaks.py : fires rays from seven places in the cabin in every direction. A ray that leaves the car without touching
metal, trim, rubber or a pane is a gap. The broken right rear window is counted apart, once open and once with the film."""
from car import *
from mathutils import Vector as Vec
from mathutils.bvhtree import BVHTree
SKIP={'RearWindowR_Intact','RearWindowR_Broken','RearWindowR_Cloth'}|{p.name for p in Part.all if META[p.name]['group'] in('outside','wheel','wiper','wheel_steer','gear','needle')}
def tree(skip):
    V=[];F=[]
    for p in Part.all:
        if p.name in skip: continue
        b=len(V);V+=[tuple(map(float,q)) for q in p.v];F+=[[b+i for i in f] for f in p.f]
    return BVHTree.FromPolygons(V,F)
film={p.name for p in Part.all if p.name.startswith('RearWindowR_') and p.name!='RearWindowR_Seal'}
A=tree(SKIP);B=tree(SKIP|film);n=120000;g=(1+5**.5)/2;i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=2*math.pi*i/g;D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1)
bad=0
for name,o in {'driver':(-.41,1.212,.135),'passenger':(.41,1.21,.135),'rear left':(-.45,1.2,1.05),'rear right':(.45,1.2,1.05),'middle':(0,1.3,.5),'cargo':(0,1.15,1.75),'low':(0,.75,.45)}.items():
    leak=[];hole=0
    for d in D:
        d=Vec(d)
        if A.ray_cast(Vec(o),d,20.)[0] is None: leak.append(d)
        if B.ray_cast(Vec(o),d,20.)[0] is None: hole+=1
    bad+=len(leak);print('%-10s gaps %5d of %d   through the missing window %5d'%(name,len(leak),n,hole-len(leak)))
    from collections import Counter
    c=Counter()
    for d in leak: # where on the shell
        t=min(((.90 if d.x>0 else -.90)-o[0])/d.x if abs(d.x)>1e-6 else 9,((2.05 if d.z>0 else -1.2)-o[2])/d.z if abs(d.z)>1e-6 else 9,((1.56 if d.y>0 else .4)-o[1])/d.y if abs(d.y)>1e-6 else 9);q=[o[k]+d[k]*t for k in range(3)];c[tuple(round(v*10)/10 for v in q)]+=1
    if c:print('   ',c.most_common(8))
print('total',bad);sys.exit(bad>0)
