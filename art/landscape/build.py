"""python3 build.py : needs `pip install bpy`, gcc. Writes landscape.blend, build/raw.glb, textures/sprites.png, layout.json."""
import time;t0=time.time()
from nature import *
import terrain as TR
import bpy, struct, cv2
from PIL import Image
os.makedirs(here+'/build',exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC'
B=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)
im=bpy.data.images.load(here+'/textures/nature.png');im.name='nature'
def material(name,cut):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.9;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Color';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;nt.links.new(t.outputs[0],x.inputs[6]);nt.links.new(c.outputs[0],x.inputs[7]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
    if cut: g=nt.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.42;nt.links.new(t.outputs[1],g.inputs[0]);nt.links.new(g.outputs[0],b.inputs['Alpha'])
    return m
MAT={'surface':material('RL_Solid',0),'cutout':material('RL_Cutout',1)};cols={}
def coll(g):
    if g not in cols: cols[g]=bpy.data.collections.new('RL_'+g);sc.collection.children.link(cols[g])
    return cols[g]
OB={};px={}
for p in Part.all:
    v=np.array(p.v);me=bpy.data.meshes.new(p.name);me.from_pydata(B(v).tolist(),[],p.f);kinds=['cutout' if k=='cutout' else 'surface' for k in p.m];use=list(dict.fromkeys(kinds));[me.materials.append(MAT[k]) for k in use];me.polygons.foreach_set('material_index',[use.index(k) for k in kinds])
    li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array(p.uv,np.float32)[li].ravel());ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');c=np.ones((len(v),4),np.float32);c[:,:3]=np.clip(np.array(p.c),0,1);c[:,3]=p.sway;ca.data.foreach_set('color_srgb',c.ravel());me.polygons.foreach_set('use_smooth',[True]*len(p.f));me.normals_split_custom_set_from_vertices(B(np.array(p.n)).tolist());me.update()
    k=META[p.name]['kind'];o=bpy.data.objects.new(p.name,me);coll(k+('_lod1' if p.name.endswith('_1') and k=='tree' else '')).objects.link(o);px[k]=px.get(k,0)+(9 if k=='tree' else 3.2);o.location=(px[k],{'tree':0,'stone':12,'bush':18,'prop':24,'flat':30}[k]+(-14 if p.name.endswith('_1') and k=='tree' else 0),0);OB[p.name]=o
# terrain in the .blend, 4 m grid, with its painted colour
s=slice(None,None,2);h,xx,zz=TR.H[s,s],TR.XX[s,s],TR.ZZ[s,s];n,m=h.shape;me=bpy.data.meshes.new('Terrain');me.from_pydata(B(np.dstack([xx,h,zz]).reshape(-1,3)).tolist(),[],[[i*m+j,i*m+m+j,i*m+m+j+1,i*m+j+1] for i in range(n-1) for j in range(m-1)]);ca=me.color_attributes.new('Color','BYTE_COLOR','POINT');c=np.ones((n*m,4),np.float32);c[:,:3]=np.clip(TR.C[s,s].reshape(-1,3),0,1);ca.data.foreach_set('color_srgb',c.ravel());me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));tm=bpy.data.materials.new('RL_Terrain');tm.use_nodes=True;vc=tm.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Color';tm.node_tree.links.new(vc.outputs[0],tm.node_tree.nodes['Principled BSDF'].inputs['Base Color']);me.materials.append(tm);to=bpy.data.objects.new('Terrain',me);coll('terrain').objects.link(to);to.location=(0,0,-60)
bpy.ops.wm.save_as_mainfile(filepath=here+'/landscape.blend',compress=True,relative_remap=True);print('blend %.0fs'%(time.time()-t0),flush=True)
# ------------------------------------------------ far sprites, rendered from the same trees ------------------------------------------------
names=TREES;cell=256;sheet=Image.new('RGBA',(1024,512));info={}
em=[]
for k,m in MAT.items(): # unlit: colour times painted occlusion, light is added in the game
    nt=m.node_tree;b=nt.nodes['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket;e=nt.nodes.new('ShaderNodeEmission');nt.links.new(src,e.inputs[0]);tr=nt.nodes.new('ShaderNodeBsdfTransparent');mx_=nt.nodes.new('ShaderNodeMixShader');al=b.inputs['Alpha'].links;nt.links.new(tr.outputs[0],mx_.inputs[1]);nt.links.new(e.outputs[0],mx_.inputs[2]);mx_.inputs[0].default_value=1
    if al: nt.links.new(al[0].from_socket,mx_.inputs[0])
    nt.links.new(mx_.outputs[0],nt.nodes['Material Output'].inputs[0])
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=12;sc.cycles.transparent_max_bounces=24;sc.cycles.use_denoising=False;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=cell*2;sc.view_settings.view_transform='Standard'
cd=bpy.data.cameras.new('c');cd.type='ORTHO';co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co
for o in OB.values(): o.hide_render=True
to.hide_render=True
for i,nme in enumerate(names):
    o=OB[nme+'_0'];o.hide_render=False;v=np.array(Part.all[[q.name for q in Part.all].index(nme+'_0')].v);w=max(np.abs(v[:,0]).max(),.1)*2.04;hh=v[:,1].max()*1.02;sz=max(w,hh);cd.ortho_scale=sz;co.location=(o.location.x,o.location.y-60,sz/2-.02);co.rotation_euler=(math.pi/2,0,0);sc.render.filepath=here+'/build/s_%d.png'%i;bpy.ops.render.render(write_still=True);o.hide_render=True
    a=np.asarray(Image.open(sc.render.filepath).convert('RGBA'),np.float32);al=a[...,3];rgb=a[...,:3].copy();w_=(al>128).astype(np.float32);acc=rgb*w_[...,None];done=al>128
    for k in (2,4,8,16,32,64): num=cv2.GaussianBlur(acc,(0,0),k);d=cv2.GaussianBlur(w_,(0,0),k);q=(d>.01)&~done;rgb[q]=(num/np.maximum(d,1e-6)[...,None])[q];done|=q
    if nme.startswith('dead'): al=np.clip(cv2.dilate(al,np.ones((2,2)))*1.0,0,255)
    sheet.paste(Image.fromarray(np.dstack([rgb,al]).astype(np.uint8),'RGBA').resize((cell,cell),Image.LANCZOS),(i%4*cell,i//4*cell));info[nme]=dict(height=META[nme+'_0']['height'],size=float(sz),cell=[i%4*cell/1024,i//4*cell/512])
sheet.save(here+'/textures/sprites.png');print('sprites %.0fs'%(time.time()-t0),flush=True)
# ------------------------------------------------ raw GLB for pack.mjs ------------------------------------------------
buf=b'';views=[];acc=[];meshes=[];nodes=[]
def view(a,tgt,ct,ty,norm=False,mm=False):
    global buf
    d=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d),'target':tgt});buf+=d+b'\0'*(-len(d)%4);q={'bufferView':len(views)-1,'componentType':ct,'count':a.size if ty=='SCALAR' else len(a),'type':ty}
    if norm:q['normalized']=True
    if mm:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
    acc.append(q);return len(acc)-1
toL=lambda cs:np.where(cs<=.04045,cs/12.92,((cs+.055)/1.055)**2.4)
for p in Part.all:
    v=np.array(p.v,np.float32);nn=np.array(p.n,np.float32);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6);uv=np.array(p.uv,np.float32);uv[:,1]=1-uv[:,1];c=(np.clip(np.concatenate([toL(np.clip(np.array(p.c),0,1)),np.array(p.sway)[:,None]],1),0,1)*255+.5).astype(np.uint8);prims=[]
    for kind in ('surface','cutout'):
        T=[(f[0],f[i],f[i+1]) for f,mm_ in zip(p.f,p.m) if (mm_=='cutout')==(kind=='cutout') for i in range(1,len(f)-1)]
        if not T: continue
        t=np.array(T,np.int64);e=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[e>1e-9];used,ix=np.unique(t,return_inverse=True);ix=ix.reshape(-1,3).astype(np.uint32);prims.append({'attributes':{'POSITION':view(v[used],34962,5126,'VEC3',mm=True),'NORMAL':view(nn[used],34962,5126,'VEC3'),'TEXCOORD_0':view(uv[used],34962,5126,'VEC2'),'COLOR_0':view(c[used],34962,5121,'VEC4',True)},'indices':view(ix.ravel(),34963,5125,'SCALAR'),'material':0 if kind=='surface' else 1})
    meshes.append({'name':p.name,'primitives':prims});nodes.append({'name':p.name,'mesh':len(meshes)-1,'extras':{'kind':META[p.name]['kind']}})
# terrain at full 2 m, pack.mjs reduces it where it is smooth
v=np.dstack([TR.XX,TR.H-.019,TR.ZZ]).reshape(-1,3).astype(np.float32);nz,nx=TR.H.shape;i=np.arange((nz-1)*(nx-1)).reshape(nz-1,nx-1);i=(np.arange(nz-1)[:,None]*nx+np.arange(nx-1)[None]).ravel();ix=np.stack([i,i+nx,i+nx+1,i,i+nx+1,i+1],1).astype(np.uint32)
c=(np.clip(np.concatenate([toL(np.clip(TR.C.reshape(-1,3),0,1)),np.ones((nz*nx,1))],1),0,1)*255+.5).astype(np.uint8);b=(np.clip(TR.BAKE.reshape(-1,4),0,1)*255+.5).astype(np.uint8)
meshes.append({'name':'Terrain','primitives':[{'attributes':{'POSITION':view(v,34962,5126,'VEC3',mm=True),'NORMAL':view(TR.Nn.reshape(-1,3).astype(np.float32),34962,5126,'VEC3'),'COLOR_0':view(c,34962,5121,'VEC4',True),'_BAKE':view(b,34962,5121,'VEC4',True)},'indices':view(ix.ravel(),34963,5125,'SCALAR'),'material':2}]});nodes.append({'name':'Terrain','mesh':len(meshes)-1})
js={'asset':{'version':'2.0','generator':'landscape build.py (Blender %s)'%bpy.app.version_string,'copyright':'Original art for Where the Wind Goes'},'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}],'materials':[{'name':'RL_Solid','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9}},{'name':'RL_Cutout','doubleSided':True,'alphaMode':'MASK','alphaCutoff':.42,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.9}},{'name':'RL_Terrain','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}}]}
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(here+'/build/raw.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x004E4942)+buf)
# heights every 4 m where things are planted (centimetres), so that props stand on the ground
gx=np.arange(-150,150.1,4);gz=np.arange(-560,121,4);hg=cv2.remap(TR.H.astype(np.float32),*[q.astype(np.float32) for q in np.meshgrid((gx-TR.X0)/TR.CELL,(gz-TR.Z0)/TR.CELL)],cv2.INTER_LINEAR)
json.dump({'height':dict(x0=-150,z0=-560,step=4,nx=len(gx),nz=len(gz),cm=np.round(hg*100).astype(int).ravel().tolist()),'sites':[[round(q,1) for q in s_] for s_ in TR.SITES],'sprites':info,'atlas':json.load(open(here+'/textures/atlas.json')),'parts':META},open(here+'/layout.json','w'),separators=(',',':'));print('done %.0fs'%(time.time()-t0))
