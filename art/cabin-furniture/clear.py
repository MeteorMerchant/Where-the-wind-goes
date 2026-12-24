"""python3 clear.py poses.json : walks through every assembly at 0.1 s and reports where a part cuts into the wagon, into
other furniture or into a different module, with the deepest point. Depth is measured from the nearest surface of the obstacle."""
import json,sys,collections
import numpy as np, bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D=json.load(open(sys.argv[1]));tol=.004
def tree(v,i): return BVHTree.FromPolygons([tuple(map(float,q)) for q in v],[tuple(map(int,q)) for q in i],epsilon=0.)
def arr(o): return np.array(o['p'],float).reshape(-1,3),np.array(o['i']).reshape(-1,3)
# the underbody lies below the cabin floor mesh and is left out
car={n:arr(o) for n,o in D['car'].items() if o['i'] and 'Underbody' not in n}; carT={n:tree(*o) for n,o in car.items()}
def cut(v,t,i,o,ov,oi):
    """deepest point of part (v,i) below the surface of the obstacle, looking only at triangles that really cross it"""
    pairs=t.overlap(o)
    if not pairs:return 0,None
    vs=np.unique(i[[a for a,_ in pairs]].ravel());best=(0,None)
    for k in vs:
        h=o.find_nearest(Vector(v[k]),.06)
        if h[0] is not None and (Vector(v[k])-h[0]).dot(h[1])<0 and h[3]>best[0]:best=(h[3],v[k])
    return best if best[1] is not None else (1e-4,v[vs[0]])
for side,S in D['sides'].items():
    old={n:arr(o) for n,o in S['old'].items()};oldT={n:tree(*o) for n,o in old.items()};final={}
    for id,R in S['run'].items():
        last=R['t'][-1];F={}
        for n,m in last['pose'].items(): v,i=arr(R['geo'][n]);M=np.array(m).reshape(4,4).T;v=v@M[:3,:3].T+M[:3,3];F[n]=(v,i,tree(v,i))
        final[id]=F
    # feet and brackets that stand inside the floor never cross its surface, so ask for the floor height above them as well
    floor=[carT[n] for n in carT if n.endswith(('W07_Interior','W07_CargoDeck'))];sunk=[]
    for id,F in final.items():
        for n,(v,i,t) in F.items():
            m=(np.abs(v[:,0])<.82)&(v[:,2]<2.05);w=(0,None)
            for q in v[m][::3]:
                h=[o.ray_cast(Vector((q[0],.80,q[2])),Vector((0,-1,0)),.5) for o in floor];h=max([a[0][1] for a in h if a[0] is not None],default=0)
                if h-q[1]>w[0]:w=(h-q[1],np.round(q,3).tolist())
            if w[0]>tol:sunk.append((n,round(w[0]*1000,1),w[1]))
    print('==',side,'finished pieces below the floor or arch surface (mm):',sunk or 'none')
    hit=collections.defaultdict(lambda:(0,None,None,None))
    for id,R in S['run'].items():
        geo={n:arr(o) for n,o in R['geo'].items()}
        for f in R['t']:
            for n,m in f['pose'].items():
                if n in('water_Stream','water_TrayFilm','water_CupWater'):continue
                v,i=geo[n]
                if f['roll'] and n=='bed_Blanket':v=np.array(f['roll']).reshape(-1,3)
                M=np.array(m).reshape(4,4).T;v=v@M[:3,:3].T+M[:3,3];t=tree(v,i)
                for g,(T_,O_) in {'车':(carT,car),'旧家具':(oldT,old)}.items():
                    for on,o in T_.items():
                        d,q=cut(v,t,i,o,*O_[on]);k=(id,n,g+' '+on.split(':')[0 if g=='旧家具' else -1])
                        if d>hit[k][0]:hit[k]=(d,f['s'],np.round(q,3).tolist(),f is R['t'][-1])
                for other,F in final.items():
                    if other==id:continue
                    for on,(ov,oi,ot) in F.items():
                        if on in('water_Stream','water_TrayFilm'):continue
                        d,q=cut(v,t,i,ot,ov,oi);k=(id,n,other+' '+on)
                        if d>hit[k][0]:hit[k]=(d,f['s'],np.round(q,3).tolist(),False)
    print('==',side,'layout: contacts deeper than %.0f mm'%(tol*1000));L=[(k,h) for k,h in hit.items() if h[0]>tol]
    for k,h in sorted(L,key=lambda q:-q[1][0]):print('  %-24s x %-34s %4.1f mm at %5.1f s  %s'%(k[1],k[2],h[0]*1000,h[1],h[2]))
    print('  touching but within tolerance:',sum(1 for h in hit.values() if 0<h[0]<=tol),'pairs')
