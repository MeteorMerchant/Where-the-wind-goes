"""python3 build.py  (needs `pip install bpy`): builds whitegrass.blend, bakes light, writes the GLBs.
Light bake (Cycles): R = open sky, G = the two workshop lamps, B = bounce of the sun. The sun itself stays real time."""
import sys,time; t0=time.time()
from kit import *
import scene as S
QUICK='--quick' in sys.argv;CACHED='--cached' in sys.argv # --cached: keep the last light bake, for small edits to single props
BAKE=here+'/textures/bake.npz'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.unit_settings.system='METRIC'
def B(v): v=np.asarray(v,float); return np.stack([v[...,0]-ORIGIN[0],-(v[...,2]-ORIGIN[2]),v[...,1]],-1)
def Bn(v): v=np.asarray(v,float); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
img={}
for n in ('surface','detail'): im=bpy.data.images.load(here+'/textures/wg_%s.png'%n);im.name='wg_'+n;img[n]=im
def material(name,tex,alpha=None,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=k.get('rough',.82);b.inputs['Metallic'].default_value=0
    if tex:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=img[tex];c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Color';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
        nt.links.new(t.outputs[0],x.inputs[6]);nt.links.new(c.outputs[0],x.inputs[7]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
        if alpha: nt.links.new(t.outputs[1],b.inputs['Alpha'])
    if 'color' in k: b.inputs['Base Color'].default_value=(*k['color'],1);b.inputs['Alpha'].default_value=k.get('a',1)
    if 'emit' in k: b.inputs['Emission Color'].default_value=(*k['emit'],1);b.inputs['Emission Strength'].default_value=4
    m.use_backface_culling=name in('WG_Surface','WG_Detail'); return m
MAT={'surface':material('WG_Surface','surface'),'detail':material('WG_Detail','detail'),'cutout':material('WG_Cutout','detail',True),'decal':material('WG_Decal','detail',True),'glass':material('WG_Glass','detail',True,rough=.12),'skylight':material('WG_Skylight',None,color=(.72,.80,.70),a=.35,rough=.4),'lamp':material('WG_Lamp',None,color=(1,.9,.7),emit=(1,.8,.5))}
LM=512 if QUICK else 1280; uvmap=pack_charts(LM)
def to_mesh(name,parts,coll):
    v=[];n=[];uv=[];c=[];u2=[];f=[];m=[];mats=[]
    for p in parts:
        b=len(v);v+=p.v;n+=p.n;uv+=p.uv;c+=p.c;u2+=[uvmap(q) if len(q)==3 else (0,0) for q in p.uv2];f+=[[b+i for i in q] for q in p.f]
        for k in p.m:
            if k not in mats:mats.append(k)
            m.append(mats.index(k))
    me=bpy.data.meshes.new(name);me.from_pydata(B(v).tolist(),[],f);[me.materials.append(MAT[k]) for k in mats];me.polygons.foreach_set('material_index',m);li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li)
    for nm,d in (('UVMap',uv),('Light',u2)): l=me.uv_layers.new(name=nm);l.data.foreach_set('uv',np.array(d,np.float32)[li].ravel())
    ca=me.color_attributes.new('Color','BYTE_COLOR','POINT');s=np.array(c,np.float32);cc=np.ones((len(s),4),np.float32);cc[:,:3]=s;ca.data.foreach_set('color_srgb',cc.ravel())
    bk=me.color_attributes.new('Bake','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca
    me.polygons.foreach_set('use_smooth',[True]*len(f));me.normals_split_custom_set_from_vertices(Bn(n).tolist());me.update()
    o=bpy.data.objects.new(name,me);coll.objects.link(o);return o
P=[p for p in Part.all if p.f]; tris=sum(len(q)-2 for p in P for q in p.f);print('modules',len(P),'tris',tris,'%.0fs'%(time.time()-t0))
by={};[by.__setitem__(p.name,by.get(p.name,0)+sum(len(q)-2 for q in p.f)) for p in P]; print(sorted(by.items(),key=lambda q:-q[1])[:22])
cols={}
for z,n in (('in','WG_Interior'),('out','WG_Yard'),('roof','WG_Roof'),('film','WG_Pickups'),('tape','WG_Pickups2')): cols[z]=bpy.data.collections.new(n);sc.collection.children.link(cols[z])
mods=[]
for p in P: o=to_mesh(p.name,[p],cols[p.zone]);o['lod']=p.lod;o['bake']='lightmap' if p.surf else 'vertex';mods.append(o)
# colliders, as the game reads them
import re
cc=bpy.data.collections.new('WG_Colliders');sc.collection.children.link(cc)
COL=json.load(open(here+'/colliders.json'))
for i,(l,h,a,b) in enumerate(COL['existing']+COL['added']):
    o=bpy.data.objects.new('COL_%02d'%i,None);o.empty_display_type='CUBE';o.location=B([(l+h)/2,1.,(a+b)/2]);o.scale=((h-l)/2,(b-a)/2,1.);cc.objects.link(o)
pc=bpy.data.collections.new('WG_Anchors');sc.collection.children.link(pc)
for n,q in COL['anchors'].items(): o=bpy.data.objects.new('ANCHOR_'+n,None);o.empty_display_type='SPHERE';o.empty_display_size=.12;o.location=B(q);pc.objects.link(o)
bpy.ops.file.make_paths_relative() if bpy.data.filepath else None
bpy.ops.wm.save_as_mainfile(filepath=here+'/whitegrass.blend',compress=True,relative_remap=True)
# ---------------- runtime chunks ----------------
rt=bpy.data.collections.new('WG_Runtime');sc.collection.children.link(rt);groups={}
for p in P:
    for kind in dict.fromkeys(p.m):
        q=Part.__new__(Part);idx=[i for i,k in enumerate(p.m) if k==kind];used=sorted({i for k in idx for i in p.f[k]});mp={k:i for i,k in enumerate(used)}
        q.v=[p.v[i] for i in used];q.n=[p.n[i] for i in used];q.uv=[p.uv[i] for i in used];q.c=[p.c[i] for i in used];q.uv2=[p.uv2[i] for i in used];q.f=[[mp[i] for i in p.f[k]] for k in idx];q.m=[kind]*len(idx)
        kk={'skylight':'glass'}.get(kind,kind) if 0 else kind; key='_'.join((p.zone,p.lod if kind in('surface','detail') and not p.surf else 'core',kind,'map' if p.surf else 'vtx',*(() if p.shadow or kind in('glass','decal','skylight','lamp') else ('flat',))));groups.setdefault(key,[]).append(q)
chunks={k:to_mesh('wg_'+k,g,rt) for k,g in groups.items()}
for k,o in chunks.items(): print('  ',k,sum(len(q.vertices)-2 for q in o.data.polygons),'tris',len(o.data.vertices),'verts')
for o in mods:o.hide_render=True
for k,o in chunks.items():
    if any(t in k for t in ('glass','decal','skylight','lamp')):o.hide_render=True
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.use_denoising=False;sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=4;sc.cycles.transparent_max_bounces=12
sc.render.bake.use_pass_direct=True;sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False;sc.render.bake.margin=3
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,1,1,1)
gp=bpy.data.meshes.new('ground');gp.from_pydata([(-60,-60,-.03),(60,-60,-.03),(60,60,-.03),(-60,60,-.03)],[],[[0,1,2,3]]);go=bpy.data.objects.new('ground',gp);sc.collection.objects.link(go);gm=bpy.data.materials.new('g');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.30,.29,.17,1);gp.materials.append(gm)
sd=bpy.data.lights.new('sun','SUN');sd.energy=3.14159;sd.angle=.02;so=bpy.data.objects.new('sun',sd);d=Vec(B(np.array([-30,47,19.])+ORIGIN));so.rotation_euler=d.to_track_quat('Z','Y').to_euler();sc.collection.objects.link(so)
LO=[]
for q in S.LAMPS:
    l=bpy.data.lights.new('lamp','SPOT');l.energy=95;l.spot_size=2.65;l.spot_blend=.5;l.shadow_soft_size=.05;o=bpy.data.objects.new('lamp',l);o.location=B([q[0],q[1]-.05,q[2]]);sc.collection.objects.link(o);LO.append(o)
    l2=bpy.data.lights.new('fill','POINT');l2.energy=20;l2.shadow_soft_size=.05;o=bpy.data.objects.new('fill',l2);o.location=B([q[0],q[1]-.12,q[2]]);sc.collection.objects.link(o);LO.append(o)
def B_co(k): co=np.empty(len(chunks[k].data.vertices)*3,np.float32);chunks[k].data.vertices.foreach_get('co',co);return co.reshape(-1,3)
def bake():
    light=bpy.data.images.new('wg_light',LM,LM,float_buffer=True);res={}
    lit=[k for k in chunks if not any(t in k for t in ('glass','decal','skylight','lamp'))]
    for pas,ch in (('sky',0),('lamp',1),('bounce',2)):
        bg.inputs[1].default_value=1. if pas=='sky' else 0;so.hide_render=pas!='bounce';[setattr(o,'hide_render',pas!='lamp') for o in LO];sc.render.bake.use_pass_direct=pas!='bounce'
        sc.cycles.samples={'sky':(12,110),'lamp':(12,90),'bounce':(16,130)}[pas][0 if QUICK else 1]
        for k in lit:
            o=chunks[k];mp=k.split('_')[3]=='map';bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;sc.render.bake.target='IMAGE_TEXTURES' if mp else 'VERTEX_COLORS';sc.render.bake.use_clear=mp and k==next(q for q in lit if q.split('_')[3]=='map')
            if mp:
                o.data.uv_layers.active=o.data.uv_layers['Light']
                for m in o.data.materials:
                    nt=m.node_tree;t=nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage');t.name='BAKE';t.image=light;nt.nodes.active=t
            else: o.data.color_attributes.active_color=o.data.color_attributes['Bake']
            bpy.ops.object.bake(type='DIFFUSE')
            if not mp: a=np.empty(len(o.data.vertices)*4,np.float32);o.data.attributes['Bake'].data.foreach_get('color',a);res[(k,ch)]=a.reshape(-1,4)[:,:3]@np.array([.3,.59,.11],np.float32)
        a=np.empty(LM*LM*4,np.float32);light.pixels.foreach_get(a);res[('map',ch)]=a.reshape(LM,LM,4)[:,:,:3]@np.array([.3,.59,.11],np.float32);print('bake',pas,'%.0fs'%(time.time()-t0),flush=True)
    import cv2
    L=np.stack([res[('map',i)] for i in range(3)],-1)
    L=np.stack([cv2.bilateralFilter(cv2.medianBlur(L[:,:,i].astype(np.float32),3),7,.08,2.2) for i in range(3)],-1)
    enc=lambda v:np.sqrt(np.clip(v/1.6,0,1)) # stored as sqrt(value/1.6)
    cv2.imwrite(here+'/textures/wg_light.png',(enc(L)[::-1,:,::-1]*255+.5).astype(np.uint8))
    # Vertices buried in a neighbour (a board resting on a frame) see no light. Borrow it from the open ones next to them.
    from mathutils.bvhtree import BVHTree
    VV=[];FF=[]
    for k in lit:
        if 'cutout' in k: continue
        me=chunks[k].data;b=len(VV);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);VV+=co.reshape(-1,3).tolist();FF+=[[b+i for i in q.vertices] for q in me.polygons]
    bvh=BVHTree.FromPolygons(VV,FF);fixed=0
    for k in lit:
        if (k,0) not in res or 'cutout' in k: continue
        me=chunks[k].data;nv=len(me.vertices);co=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);cn=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',cn);no=np.zeros((nv,3),np.float32);no[li]=cn.reshape(-1,3)
        bad=np.zeros(nv,bool)
        for i in range(nv):
            n=Vec(no[i]);h=bvh.ray_cast(Vec(co[i])+n*.0015,n,4.)
            if h[0] is not None and h[1].dot(n)>0: bad[i]=True
            elif h[0] is not None and h[3]<.012: bad[i]=True
        A=[];B_=[]
        for q in me.polygons:
            v=list(q.vertices)
            for a_ in v:
                for b_ in v:
                    if a_!=b_:A.append(a_);B_.append(b_)
        A=np.array(A);B_=np.array(B_);val=np.stack([res[(k,c)] for c in range(3)],-1).astype(np.float64);ok=~bad;fixed+=bad.sum()
        for it in range(4):
            w=np.zeros(nv);s_=np.zeros((nv,3));m=ok[B_];np.add.at(w,A[m],1.);np.add.at(s_,A[m],val[B_[m]]);t=(~ok)&(w>0);val[t]=s_[t]/w[t][:,None]*.72;ok=ok|t
            if not t.any():break
        if not ok.all() and ok.any(): # whole pieces boxed in by their neighbours: take the nearest lit vertex
            from mathutils.kdtree import KDTree
            g_=np.flatnonzero(ok);kd=KDTree(len(g_));[kd.insert(Vec(co[i]),int(i)) for i in g_];kd.balance()
            for i in np.flatnonzero(~ok): val[i]=np.mean([val[j[1]] for j in kd.find_n(Vec(co[i]),6)],0)*.8
        for c in range(3):res[(k,c)]=val[:,c].astype(np.float32)
    print('buried vertices relit',fixed)
    for k in lit:
        if (k,0) in res:
            # cards stand on their surroundings: a soft gradient instead of a bake through their own alpha
            if 'cutout' in k and k.endswith('flat'):
                n=len(res[(k,0)]);yy=np.empty(n*3,np.float32);chunks[k].data.vertices.foreach_get('co',yy);t=np.clip(yy.reshape(-1,3)[:,2]/.35,0,1);o=k.startswith('out')
                for c,(lo,hi) in enumerate(((.35,.85),(0,0),(.12,.30)) if o else ((.05,.14),(.03,.10),(.02,.06))): res[(k,c)]=(lo+(hi-lo)*t).astype(np.float32)
            me=chunks[k].data;a=np.ones((len(me.vertices),4),np.float32);a[:,:3]=enc(np.stack([res[(k,i)] for i in range(3)],-1));me.attributes['Bake'].data.foreach_set('color',a.ravel())
    np.savez_compressed(BAKE,**{k:enc(np.stack([res[(k,i)] for i in range(3)],-1)) for k in lit if (k,0) in res},**{'P_'+k:B_co(k) for k in lit if (k,0) in res})
if not CACHED: bake()
bk=dict(np.load(BAKE))
if CACHED:
    from mathutils.kdtree import KDTree
    for k in [k for k in bk if not k.startswith('P_')]:
        co=B_co(k);old=bk.get('P_'+k)
        if old is None and len(co)!=len(bk[k]): bk[k]=np.tile(np.median(bk[k],0),(len(co),1))
        elif old is not None and (len(old)!=len(co) or np.abs(old-co).max()>1e-4):
            kd=KDTree(len(old));[kd.insert(Vec(q),n) for n,q in enumerate(old)];kd.balance();bk[k]=np.stack([bk[k][kd.find(Vec(q))[1]] for q in co])
# ---------------- export ----------------
def write_glb(path,objs):
    """plain glTF 2.0, positions relative to the group origin (15,0,-200); triangulated, one primitive per material"""
    import struct
    buf=b'';views=[];acc=[];meshes=[];nodes=[];mats=[]
    def view(a,tgt,ct,ty,norm=False,mm=False):
        nonlocal buf
        d=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d),'target':tgt});buf+=d+b'\0'*(-len(d)%4);q={'bufferView':len(views)-1,'componentType':ct,'count':len(a) if ty!='SCALAR' else a.size,'type':ty}
        if norm:q['normalized']=True
        if mm:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
        acc.append(q);return len(acc)-1
    for name,o,bake in objs:
        me=o.data;me.calc_loop_triangles();nv=len(me.vertices);co=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);co=np.stack([co[:,0],co[:,2],-co[:,1]],-1)
        li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);cn=np.empty(len(me.loops)*3,np.float32);me.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3);no=np.zeros((nv,3),np.float32);no[li]=cn;no=np.stack([no[:,0],no[:,2],-no[:,1]],-1);no/=np.maximum(np.linalg.norm(no,axis=1,keepdims=True),1e-6)
        def uvl(n): u=np.empty(len(me.loops)*2,np.float32);me.uv_layers[n].data.foreach_get('uv',u);r=np.zeros((nv,2),np.float32);r[li]=u.reshape(-1,2);r[:,1]=1-r[:,1];return r
        c=np.empty(nv*4,np.float32);me.attributes['Color'].data.foreach_get('color',c);c=(np.clip(c.reshape(-1,4),0,1)*255+.5).astype(np.uint8)
        lt=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',lt);lm=np.empty(len(me.loop_triangles),np.int32);me.loop_triangles.foreach_get('material_index',lm);prims=[]
        at={'POSITION':view(co,34962,5126,'VEC3',mm=True),'NORMAL':view(no,34962,5126,'VEC3'),'TEXCOORD_0':view(uvl('UVMap'),34962,5126,'VEC2'),'COLOR_0':view(c,34962,5121,'VEC4',True)}
        if bake is not None: at['_BAKE']=view(np.concatenate([(np.clip(bake,0,1)*255+.5).astype(np.uint8),np.full((nv,1),255,np.uint8)],1),34962,5121,'VEC4',True)
        elif 'map' in name.split('_'): at['TEXCOORD_1']=view(uvl('Light'),34962,5126,'VEC2')
        for k,m in enumerate(me.materials):
            if m.name not in mats:mats.append(m.name)
            t=lt.reshape(-1,3)[lm==k].astype(np.uint32);prims.append({'attributes':at,'indices':view(t.ravel(),34963,5125,'SCALAR'),'material':mats.index(m.name)})
        meshes.append({'name':name,'primitives':prims});nodes.append({'name':name,'mesh':len(meshes)-1})
    T={'WG_Surface':0,'WG_Detail':1,'WG_Cutout':1,'WG_Decal':1,'WG_Glass':1};js={'asset':{'version':'2.0','generator':'White Grass build.py (Blender %s)'%bpy.app.version_string,'copyright':'Original art for Where the Wind Goes'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes}
    M=[]
    for m in mats:
        q={'name':m,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.85}}
        if m in T:q['pbrMetallicRoughness']['baseColorTexture']={'index':T[m]}
        if m=='WG_Cutout':q.update(alphaMode='MASK',alphaCutoff=.5,doubleSided=True)
        if m in('WG_Decal','WG_Glass','WG_Skylight'):q.update(alphaMode='BLEND',doubleSided=True)
        if m=='WG_Skylight':q['pbrMetallicRoughness']['baseColorFactor']=[.72,.8,.7,.35]
        if m=='WG_Lamp':q['emissiveFactor']=[1,.85,.6]
        M.append(q)
    js.update(materials=M,textures=[{'source':0,'sampler':0},{'source':1,'sampler':0}],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}]);ims=[]
    for n in ('surface','detail'):
        d=open(here+'/textures/wg_%s.png'%n,'rb').read();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d)});buf+=d+b'\0'*(-len(d)%4);ims.append({'bufferView':len(views)-1,'mimeType':'image/png','name':'wg_'+n})
    js.update(images=ims,bufferViews=views,accessors=acc,buffers=[{'byteLength':len(buf)}]);j=json.dumps(js,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<III',0x46546C67,2,20+len(j)+8+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x4E4942)+buf);print(path,os.path.getsize(path)//1024,'KB')
write_glb(here+'/whitegrass_modules.glb',[(o.name,o,None) for o in mods])
write_glb(here+'/whitegrass_runtime.glb',[(o.name,o,bk[k] if k in bk else None) for k,o in chunks.items()])
print('done %.0fs'%(time.time()-t0))
