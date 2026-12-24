"""python3 build.py [--quick] : needs `pip install bpy`. Writes furniture.blend, furniture_runtime.glb and assembly.json.
Only open sky is baked (Cycles, per vertex, alpha of the vertex colour): sun, shadow, storm and lamps stay live.
Things that are uncovered while assembling are baked without what later lies on them."""
import time;t0=time.time()
from modules import *
import bpy,struct
QUICK='--quick' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC'
B_=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)
im=bpy.data.images.load(here+'/textures/furniture.png');im.name='furniture'
KINDS={'body':'FA_Body','linen':'FA_Linen','clear':'FA_Clear','water':'FA_Water','glow':'FA_Glow','lamp':'FA_Lamp'}
def material(k):
    m=bpy.data.materials.new(KINDS[k]);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.25 if k in('clear','water') else .8;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Color';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1
    nt.links.new(t.outputs[0],x.inputs[6]);nt.links.new(c.outputs[0],x.inputs[7]);out=x.outputs[2]
    if k=='linen': # the dye: blanket alpha is the mask, .43 = undyed yarn
        d=nt.nodes.new('ShaderNodeRGB');d.label='linen dye';d.outputs[0].default_value=(*[((v/255+.055)/1.055)**2.4 for v in (0xb9,0x64,0x4e)],1);y=nt.nodes.new('ShaderNodeMix');y.data_type='RGBA';y.blend_type='MULTIPLY';r=nt.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.5;r.inputs[2].default_value=.95;nt.links.new(t.outputs[1],r.inputs[0]);nt.links.new(r.outputs[0],y.inputs[0]);nt.links.new(out,y.inputs[6]);nt.links.new(d.outputs[0],y.inputs[7]);out=y.outputs[2]
    nt.links.new(out,b.inputs['Base Color'])
    if k=='clear': nt.links.new(t.outputs[1],b.inputs['Alpha'])
    if k in('glow','lamp'): b.inputs['Emission Color'].default_value=(1,.32,.08,1);b.inputs['Emission Strength'].default_value=2.
    return m
MAT={k:material(k) for k in KINDS};cols={};OB={};PT={p.name:p for p in Part.all}
for m in MOUNT: cols[m]=bpy.data.collections.new('FA_'+m);sc.collection.children.link(cols[m]);e=bpy.data.objects.new('MOUNT_'+m,None);e.location=B_(A_(*MOUNT[m]));cols[m].objects.link(e);OB['@'+m]=e
for n in ORDER:
    p=PT[n];q=META[n];v=np.array(p.v)-np.array(q['pivot']);me=bpy.data.meshes.new(n);me.from_pydata(B_(v).tolist(),[],p.f);me.materials.append(MAT[q['kind']])
    li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array(p.uv,np.float32)[li].ravel());ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT');c=np.ones((len(v),4),np.float32);c[:,:3]=np.array(p.c);ca.data.foreach_set('color_srgb',c.ravel())
    me.color_attributes.new('Sky','FLOAT_COLOR','POINT');me.color_attributes.active_color=ca;me.polygons.foreach_set('use_smooth',[True]*len(p.f));me.normals_split_custom_set_from_vertices(B_(unit(np.array(p.n))).tolist());me.update()
    o=bpy.data.objects.new(n,me);cols[q['module']].objects.link(o);par=q['parent'];o.parent=OB[par or '@'+q['module']];o.location=B_(np.array(q['pivot'])-(np.array(META[par]['pivot']) if par else 0));OB[n]=o
    for k in ('label','step','at','kind'):
        if q.get(k) is not None:o['fa_'+k]=q[k]
for m,a in ANCHORS.items():
    for n,v in a.items(): o=bpy.data.objects.new('ANCHOR_%s_%s'%(m,n),None);o.empty_display_size=.025;o.empty_display_type='SPHERE';o.parent=OB['@'+m];o.location=B_(A_(*v));cols[m].objects.link(o)
# ---------------- sky bake, inside a plain stand-in of the cabin ----------------
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.use_denoising=False;sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=3;sc.cycles.samples=16 if QUICK else 144
r=sc.render.bake;r.use_pass_direct=True;r.use_pass_indirect=True;r.use_pass_color=False;r.target='VERTEX_COLORS'
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
def proxy(lo,hi):
    x0,y0,z0=lo;x1,y1,z1=hi;V=np.array([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],float);me=bpy.data.meshes.new('proxy');me.from_pydata(B_(V).tolist(),[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=bpy.data.objects.new('proxy',me);sc.collection.objects.link(o);me.materials.append(gm);return o
gm=bpy.data.materials.new('cabin');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.22,.20,.17,1)
cab=[proxy(*q) for q in (((-.9,.30,.2),(.9,.4735,1.63)),((-.9,.30,1.63),(.9,.5675,2.12)),((-.93,.3,.2),(-.838,.93,2.1)),((.838,.3,.2),(.93,.93,2.1)),((-.84,.4,1.08),(-.692,.742,1.70)),((.692,.4,1.08),(.84,.742,1.70)),((-.7,.4,.30),(.7,1.25,.395)),((-.9,.3,2.062),(.9,.93,2.12)))]
sky={}
def bake(names,seen):
    for n,o in OB.items():
        if n in META:o.hide_render=n not in seen and n not in names
    for n in names:
        o=OB[n];bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;o.data.color_attributes.active_color=o.data.color_attributes['Sky'];bpy.ops.object.bake(type='DIFFUSE');a=np.empty(len(o.data.vertices)*4,np.float32);o.data.attributes['Sky'].data.foreach_get('color',a);sky[n]=a.reshape(-1,4)[:,:3].mean(1)
M=lambda m:[n for n in ORDER if META[n]['module']==m]
soft=[n for n in M('bed') if META[n]['label'] and META[n]['step']==3];slats=[n for n in ORDER if 'Slat' in n];frame=[n for n in M('bed') if n not in soft+slats]
bake(frame,[]);bake(slats,frame);pads=[n for n in soft if 'Mattress' in n];bake(pads,frame+slats);bake([n for n in soft if n not in pads],M('bed'))
bake(M('heater'),[]);solid=[n for n in M('water') if META[n]['kind'] not in('clear','water')]
bake(solid,[]);[bake([n],[]) for n in M('tool')];print('bake %.0fs'%(time.time()-t0),flush=True)
for n in ORDER:
    if n not in sky: sky[n]=np.full(len(PT[n].v),.9,np.float32)
    if n in('water_Tray','water_Rack','water_Collar','water_Brace','water_Cup'): sky[n]=np.maximum(sky[n],.75)
    s=np.clip(sky[n],0,1).astype(np.float64);p=PT[n];E=np.array([(a,b) for f in p.f for a in f for b in f if a!=b]);wt=np.ones(len(s));su=s.copy();np.add.at(wt,E[:,0],.5);np.add.at(su,E[:,0],.5*s[E[:,1]]);sky[n]=np.maximum(su/wt,.03)
    a=np.ones((len(s),4),np.float32);a[:,:3]=np.sqrt(sky[n])[:,None];o=OB[n];o.data.attributes['Sky'].data.foreach_set('color',a.ravel());o.data.color_attributes.active_color=o.data.color_attributes['Color'];o.hide_render=False
for o in cab:bpy.data.objects.remove(o)
OB['water_Water'].scale[2]=(Y1-Y0)*.5
bpy.ops.wm.save_as_mainfile(filepath=here+'/furniture.blend',compress=True,relative_remap=True)
# ---------------- GLB: nodes nest as in assembly.json; each mesh sits about its own pivot ----------------
buf=b'';views=[];acc=[];meshes=[];nodes=[]
def view(a,tgt,ct,ty,norm=False,mm=False):
    global buf
    d=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d),'target':tgt});buf+=d+b'\0'*(-len(d)%4);q={'bufferView':len(views)-1,'componentType':ct,'count':a.size if ty=='SCALAR' else len(a),'type':ty}
    if norm:q['normalized']=True
    if mm:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
    acc.append(q);return len(acc)-1
kid={}
for n in ORDER:
    q=META[n];p=PT[n];v=(np.array(p.v)-np.array(q['pivot'])).astype(np.float32);nn=unit(np.array(p.n)).astype(np.float32);uv=np.array(p.uv,np.float32);uv[:,1]=1-uv[:,1];cs=np.array(p.c);cl=np.where(cs<=.04045,cs/12.92,((cs+.055)/1.055)**2.4);c=(np.clip(np.concatenate([cl,np.sqrt(np.clip(sky[n],0,1))[:,None]],1),0,1)*255+.5).astype(np.uint8)
    t=np.array([(f[0],f[i],f[i+1]) for f in p.f for i in range(1,len(f)-1)],np.int64);e=np.linalg.norm(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]),axis=1);t=t[e>1e-10]
    if n in('bed_Blanket',): used=np.arange(len(v));ix=t # the runtime unrolls this grid row by row
    else: used,ix=np.unique(t,return_inverse=True)
    meshes.append({'name':n,'primitives':[{'attributes':{'POSITION':view(v[used],34962,5126,'VEC3',mm=True),'NORMAL':view(nn[used],34962,5126,'VEC3'),'TEXCOORD_0':view(uv[used],34962,5126,'VEC2'),'COLOR_0':view(c[used],34962,5121,'VEC4',True)},'indices':view(ix.reshape(-1).astype(np.uint32),34963,5125,'SCALAR'),'material':list(KINDS).index(q['kind'])}]})
def emit(n):
    q=META[n];nodes.append({'name':n+'__mesh','mesh':ORDER.index(n)});i=len(nodes)-1;ch=[i]+[emit(m) for m in ORDER if META[m]['parent']==n];o=np.array(q['pivot'])-(np.array(META[q['parent']]['pivot']) if q['parent'] else 0);nodes.append({'name':n,'translation':o.tolist(),'children':ch});return len(nodes)-1
root=[]
for m in MOUNT:
    ch=[emit(n) for n in M(m) if META[n]['parent'] is None]
    for a,v in ANCHORS[m].items(): nodes.append({'name':'ANCHOR_%s_%s'%(m,a),'translation':list(map(float,v))});ch.append(len(nodes)-1)
    nodes.append({'name':'MOUNT_'+m,'translation':list(MOUNT[m]),'children':ch});root.append(len(nodes)-1)
d=open(here+'/textures/furniture.png','rb').read();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d)});buf+=d+b'\0'*(-len(d)%4)
mats=[{'name':KINDS[k],'doubleSided':True,**({'alphaMode':'BLEND'} if k in('clear','water') else {}),**({'emissiveFactor':[1,.35,.1]} if k in('glow','lamp') else {}),'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.3 if k in('clear','water') else .82}} for k in KINDS]
js={'asset':{'version':'2.0','generator':'cabin-furniture build.py (Blender %s)'%bpy.app.version_string,'copyright':'Original art for Where the Wind Goes'},'scene':0,'scenes':[{'nodes':root}],'nodes':nodes,'meshes':meshes,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}],'images':[{'bufferView':len(views)-1,'mimeType':'image/png','name':'furniture'}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':33071}],'materials':mats}
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(here+'/furniture_runtime.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x004E4942)+buf)
# ---------------- assembly.json ----------------
def clean(x):
    if isinstance(x,dict):return {k:clean(v) for k,v in x.items() if v is not None and v!=[] and v is not False}
    if isinstance(x,(list,tuple)):return [clean(v) for v in x]
    if isinstance(x,(float,np.floating)):return round(float(x),5)
    return x
out={'units':'metres, Y up, -Z forward, radians, seconds','note':'Coordinates are those of the mount node homeParts[id+"Installed"]. final = translation(pivot), no rotation, scale 1; every track is relative to final and ends in it. Coordinates are the right-hand layout; side says how a part goes over: mirror x->-x, turn = moved over and turned round, keep.','modules':{}}
for m in MOUNT:
    P={}
    for n in M(m):
        q=dict(META[n]);q.pop('module');q['mesh']=n;q['final']={'position':q.pop('pivot'),'quaternion':[0,0,0,1],'scale':[1,1,1]};q['material']=KINDS[q.pop('kind')];P[n]=q
    out['modules'][m]={'mount':'homeParts.%sInstalled'%m if m!='tool' else None,'mountOnWagon':list(MOUNT[m]),**STEPS[m],'anchors':ANCHORS[m],'anchorsFixed':FIXED[m],'parts':P}
out['materialSlots']={'FA_Linen':'homeColors.linen, set through linenMat.color; texture alpha is the dye mask','FA_Body':'shared painted atlas','FA_Clear':'frosted tank','FA_Water':'water','FA_Glow':'heating wire, driven by utilities.heat','FA_Lamp':'heater indicator, driven by utilityGauges.heater'}
json.dump(clean(out),open(here+'/assembly.json','w'),ensure_ascii=False,indent=1);print('done %.0fs'%(time.time()-t0),sum(sum(len(f)-2 for f in p.f) for p in Part.all),'triangles')
