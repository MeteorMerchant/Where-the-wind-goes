"""python3 build.py [--quick] : needs `pip install bpy`. Writes w07.blend and w07_runtime.glb.
Bakes one light term only, open sky per vertex (Cycles), into the alpha of the vertex colour. The car moves, so sun,
shadow, storm and lamps all stay real time."""
import time;t0=time.time()
from car import *
import bpy, struct
from mathutils import Vector as Vec
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
QUICK='--quick' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC'
B=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1); iB=lambda v:np.stack([v[...,0],v[...,2],-v[...,1]],-1)
im=bpy.data.images.load(here+'/textures/w07.png');im.name='w07'
def material(name,glass):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.15 if glass else .8;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Color';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
    nt.links.new(t.outputs[0],x.inputs[6]);nt.links.new(c.outputs[0],x.inputs[7]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
    if glass: nt.links.new(t.outputs[1],b.inputs['Alpha'])
    return m
MAT={'body':material('W07_Body',0),'glass':material('W07_Glass',1)}
cols={}
def coll(g):
    if g not in cols: cols[g]=bpy.data.collections.new('W07_'+g);sc.collection.children.link(cols[g])
    return cols[g]
def mesh(p):
    pv=np.array(META[p.name]['pivot']);v=np.array(p.v)-pv;me=bpy.data.meshes.new(p.name);me.from_pydata(B(v).tolist(),[],p.f);kinds=['glass' if k=='glass' else 'body' for k in p.m];use=list(dict.fromkeys(kinds));[me.materials.append(MAT[k]) for k in use];me.polygons.foreach_set('material_index',[use.index(k) for k in kinds])
    li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array(p.uv,np.float32)[li].ravel());ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');c=np.ones((len(v),4),np.float32);c[:,:3]=np.array(p.c);ca.data.foreach_set('color_srgb',c.ravel())
    me.color_attributes.new('Sky','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;me.polygons.foreach_set('use_smooth',[True]*len(p.f));me.normals_split_custom_set_from_vertices(B(np.array(p.n)).tolist());me.update();return me
OB={}
for p in Part.all:
    q=META[p.name];me=mesh(p);o=bpy.data.objects.new(p.name,me);coll(q['group']).objects.link(o);o.location=B(np.array(q['pivot']));o.rotation_euler=(q.get('tilt',0),0,0)
    for k in ('explode','axis','open'):
        if q.get(k) is not None:o['w07_'+k]=q[k]
    OB[p.name]=o
hide=lambda o,h:setattr(o,'hide_render',h)
# ---------------- sky bake ----------------
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.use_denoising=False;sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=4;sc.cycles.samples=16 if QUICK else 160
r=sc.render.bake;r.use_pass_direct=True;r.use_pass_indirect=True;r.use_pass_color=False;r.target='VERTEX_COLORS'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=1
gp=bpy.data.meshes.new('ground');gp.from_pydata([(-40,-40,-.01),(40,-40,-.01),(40,40,-.01),(-40,40,-.01)],[],[[0,1,2,3]]);go=bpy.data.objects.new('ground',gp);sc.collection.objects.link(go);gm=bpy.data.materials.new('g');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.32,.31,.27,1);gp.materials.append(gm)
wheels=[]
for n,q in WHEELS.items(): o=bpy.data.objects.new(n,OB['Wheel'].data);o.location=B(np.array(q));o.rotation_euler=(0,0,math.pi if q[0]<0 else 0);coll('wheel').objects.link(o);wheels.append(o)
free=[n for n in OB if META[n]['free']];panes=[n for n in OB if set(o_.name for o_ in OB[n].data.materials)=={'W07_Glass'}];repair=[n for n in OB if META[n]['group'] in('broken','cloth','film','intact','patchA','patchB') or META[n]['group'].startswith('tape')]
sky={}
def bake(names):
    for n in names:
        o=OB[n];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;o.data.color_attributes.active_color=o.data.color_attributes['Sky'];bpy.ops.object.bake(type='DIFFUSE');a=np.empty(len(o.data.vertices)*4,np.float32);o.data.attributes['Sky'].data.foreach_get('color',a);sky[n]=a.reshape(-1,4)[:,:3].mean(1)
[hide(OB[n],True) for n in free+panes+repair];bake([n for n in OB if n not in free+panes+repair]);print('bake car %.0fs'%(time.time()-t0),flush=True)
for n in free: # moving pieces are lit alone, then dimmed to where they live
    [hide(o,True) for o in [*OB.values(),*wheels,go]];hide(OB[n],False);bake([n]);sky[n]=sky[n]*(.34 if META[n]['free']=='cabin' else .80)
for n in repair+panes: sky[n]=np.full(len(OB[n].data.vertices),.55 if n in repair else 1.,np.float32)
[hide(o,False) for o in [*OB.values(),*wheels]];print('bake free %.0fs'%(time.time()-t0),flush=True)
# Vertices sunk into a neighbour see nothing. Give them the light of the open ones around them.
stat=[n for n in OB if n not in free+panes+repair];VV=[];FF=[]
for n in stat:
    p=next(q for q in Part.all if q.name==n);b=len(VV);VV+=[tuple(map(float,q)) for q in p.v];FF+=[[b+i for i in f] for f in p.f]
bvh=BVHTree.FromPolygons(VV,FF);fix=0
for n in stat:
    p=next(q for q in Part.all if q.name==n);v=np.array(p.v);nn=np.array(p.n);s=sky[n].astype(np.float64);bad=np.zeros(len(v),bool)
    for i in range(len(v)):
        d=Vec(nn[i]);h=bvh.ray_cast(Vec(v[i])+d*.0015,d,4.);bad[i]=h[0] is not None and (h[1].dot(d)>0 or h[3]<.010)
    bad|=s<.004;ok=~bad;fix+=bad.sum();print('  %-18s %5d of %5d'%(n,bad.sum(),len(v)));E=np.array([(a,b) for f in p.f for a in f for b in f if a!=b])
    for _ in range(4):
        wt=np.zeros(len(v));su=np.zeros(len(v));m=ok[E[:,1]];np.add.at(wt,E[m,0],1.);np.add.at(su,E[m,0],s[E[m,1]]);t=~ok&(wt>0);s[t]=su[t]/wt[t]*.80;ok|=t
        if not t.any():break
    if not ok.all() and ok.any():
        g=np.flatnonzero(ok);kd=KDTree(len(g));[kd.insert(Vec(v[i]),int(i)) for i in g];kd.balance()
        for i in np.flatnonzero(~ok): s[i]=np.mean([s[j[1]] for j in kd.find_n(Vec(v[i]),6)])*.85
    # one smoothing pass takes the sampling noise out
    wt=np.ones(len(v));su=s.copy();np.add.at(wt,E[:,0],.5);np.add.at(su,E[:,0],.5*s[E[:,1]]);sky[n]=su/wt
print('buried vertices relit',fix)
for n,o in OB.items(): a=np.ones((len(sky[n]),4),np.float32);a[:,:3]=np.sqrt(np.clip(sky[n],0,1))[:,None];o.data.attributes['Sky'].data.foreach_set('color',a.ravel());o.data.color_attributes.active_color=o.data.color_attributes['Color']
for o in (go,):bpy.data.objects.remove(o)
for n,q in ANCHORS.items(): o=bpy.data.objects.new('ANCHOR_'+n,None);o.empty_display_type='ARROWS' if 'Camera' in n else 'SPHERE';o.empty_display_size=.08;o.location=B(np.array(q));coll('anchors').objects.link(o)
OB['Wheel'].hide_render=True;OB['Wheel'].hide_viewport=True;OB['RearWindowR_Intact'].hide_render=True;im.pack() if False else None
bpy.ops.wm.save_as_mainfile(filepath=here+'/w07.blend',compress=True,relative_remap=True)
# ---------------- GLB: one named node per part at its pivot, its mesh below it ----------------
buf=b'';views=[];acc=[];meshes=[];nodes=[]
def view(a,tgt,ct,ty,norm=False,mm=False):
    global buf
    d=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d),'target':tgt});buf+=d+b'\0'*(-len(d)%4);q={'bufferView':len(views)-1,'componentType':ct,'count':a.size if ty=='SCALAR' else len(a),'type':ty}
    if norm:q['normalized']=True
    if mm:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
    acc.append(q);return len(acc)-1
root=[];MI={}
for p in Part.all:
    q=META[p.name];v=(np.array(p.v)-np.array(q['pivot'])).astype(np.float32);nn=np.array(p.n,np.float32);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6);uv=np.array(p.uv,np.float32);uv[:,1]=1-uv[:,1];cs=np.array(p.c);cl=np.where(cs<=.04045,cs/12.92,((cs+.055)/1.055)**2.4);c=(np.clip(np.concatenate([cl,np.sqrt(np.clip(sky[p.name],0,1))[:,None]],1),0,1)*255+.5).astype(np.uint8);prims=[]
    for kind in ('body','glass'):
        T=[(f[0],f[i],f[i+1]) for f,m in zip(p.f,p.m) if (m=='glass')==(kind=='glass') for i in range(1,len(f)-1)]
        if not T: continue
        t=np.array(T,np.int64);e=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[e>1e-10] # folded fans leave slivers of no area
        used,ix=np.unique(t,return_inverse=True);ix=ix.reshape(-1,3).astype(np.uint32);prims.append({'attributes':{'POSITION':view(v[used],34962,5126,'VEC3',mm=True),'NORMAL':view(nn[used],34962,5126,'VEC3'),'TEXCOORD_0':view(uv[used],34962,5126,'VEC2'),'COLOR_0':view(c[used],34962,5121,'VEC4',True)},'indices':view(ix.ravel(),34963,5125,'SCALAR'),'material':0 if kind=='body' else 1})
    MI[p.name]=len(meshes);meshes.append({'name':p.name,'primitives':prims})
def node(name,pos,mesh,extras=None,rot=None): nodes.append({'name':name+'__mesh','mesh':mesh});nodes.append({'name':name,'translation':list(pos),'children':[len(nodes)-1],**({'rotation':rot} if rot else {}),**({'extras':extras} if extras else {})});root.append(len(nodes)-1)
for p in Part.all:
    q=META[p.name];ex={k:q[k] for k in ('group','explode','axis','open') if q.get(k) is not None}
    if p.name=='Wheel': [node(n,pos,MI['Wheel'],{'group':'wheel','axis':[1,0,0],'steer':[0,1,0] if n[5]=='F' else None,'explode':[1.0 if pos[0]>0 else -1.0,0,0]},[0,1,0,0] if pos[0]<0 else None) for n,pos in WHEELS.items()]
    elif p.name=='Wiper': [node(n,ANCHORS['WiperPivot'+n[-1]],MI['Wiper'],{'group':'wiper','axis':[0,0,1]},[math.sin(.215),0,0,math.cos(.215)]) for n in ('WiperL','WiperR')]
    else: node(p.name,q['pivot'],MI[p.name],ex,[math.sin(q['tilt']/2),0,0,math.cos(q['tilt']/2)] if 'tilt' in q else None)
for n,q in ANCHORS.items(): nodes.append({'name':'ANCHOR_'+n,'translation':q});root.append(len(nodes)-1)
nodes.append({'name':'W07','children':root});d=open(here+'/textures/w07.png','rb').read();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d)});buf+=d+b'\0'*(-len(d)%4)
tex={'index':0};js={'asset':{'version':'2.0','generator':'W-07 build.py (Blender %s)'%bpy.app.version_string,'copyright':'Original art for Where the Wind Goes'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}],'images':[{'bufferView':len(views)-1,'mimeType':'image/png','name':'w07'}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':33071}],'materials':[{'name':'W07_Body','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':tex,'metallicFactor':0,'roughnessFactor':.82}},{'name':'W07_Glass','doubleSided':True,'alphaMode':'BLEND','pbrMetallicRoughness':{'baseColorTexture':tex,'metallicFactor':0,'roughnessFactor':.12}}]}
for q in js['nodes']:
    if 'extras' in q:q['extras']={k:v for k,v in q['extras'].items() if v is not None}
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(here+'/w07_runtime.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x004E4942)+buf)
json.dump({'parts':META,'wheels':WHEELS,'anchors':ANCHORS},open(here+'/parts.json','w'),indent=1);print('done %.0fs'%(time.time()-t0))
