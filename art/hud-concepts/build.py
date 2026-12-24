"""python3 build.py [--quick] (needs `pip install bpy`): hud.blend, hud_runtime.glb and drive3/hud-art-data.js.
Open sky is baked per vertex with Cycles into the alpha of the vertex colour; sun, storm and night stay live."""
from models import *
import bpy,struct,base64,subprocess
QUICK='--quick' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;B_=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)
im=bpy.data.images.load(here+'/textures/hud.png');m=bpy.data.materials.new('HA_Paint');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.8;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;nt.links.new(t.outputs[0],b.inputs['Base Color'])
gm=bpy.data.materials.new('HA_Glass');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.12
OFF={'A':(0,0,0),'B':(.6,0,0),'needle':(.6-.140,0,.0055),'slider':(.6+.095,-.046,.0065),'C':(1.3,0,0),'glass':(1.3,0,0),'edge':(1.3,0,0),'strip':(1.3,-.3,0),'FM':(0,-.3,0),'knob':(.160,-.3385,-.003)};OB={}
for p in Part.all:
    v=np.array(p.v);me=bpy.data.meshes.new(p.name);me.from_pydata(B_(v).tolist(),[],p.f);me.materials.append(gm if p.name=='glass' else m);li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=me.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.array(p.uv,np.float32)[li].ravel())
    me.color_attributes.new('Sky','FLOAT_COLOR','POINT');me.polygons.foreach_set('use_smooth',[True]*len(p.f));N=np.array(p.n);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);me.normals_split_custom_set_from_vertices(B_(N).tolist());o=bpy.data.objects.new(p.name,me);o.location=B_(np.array(OFF[p.name],float));sc.collection.objects.link(o);OB[p.name]=o
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=16 if QUICK else 128;sc.cycles.use_denoising=False;r=sc.render.bake;r.use_pass_color=False;r.target='VERTEX_COLORS';w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);OB['glass'].hide_render=True
SK={}
for n,o in OB.items():
    k=len(o.data.vertices)
    if n=='glass':SK[n]=np.ones(k);continue
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;o.data.color_attributes.active_color=o.data.color_attributes['Sky'];bpy.ops.object.bake(type='DIFFUSE');a=np.empty(k*4,np.float32);o.data.attributes['Sky'].data.foreach_get('color',a);SK[n]=np.clip(a.reshape(-1,4)[:,:3].mean(1),.05,1)
bpy.ops.wm.save_as_mainfile(filepath=here+'/hud.blend',compress=True,relative_remap=True)
# GLB for other tools, compact arrays for the game
buf=b'';V_=[];ac=[];ms=[];nd=[];G_={}
def view(a,tgt,ct,ty,norm=False,mm=False):
    global buf
    d=a.tobytes();V_.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(d),'target':tgt});buf+=d+b'\0'*(-len(d)%4);q={'bufferView':len(V_)-1,'componentType':ct,'count':a.size if ty=='SCALAR' else len(a),'type':ty}
    if norm:q['normalized']=True
    if mm:q['min']=a.min(0).tolist();q['max']=a.max(0).tolist()
    ac.append(q);return len(ac)-1
b64=lambda a:base64.b64encode(a.tobytes()).decode();tri=0
for i,p in enumerate(Part.all):
    v=np.array(p.v,np.float32);N=np.array(p.n,np.float32);N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);uv=np.array(p.uv,np.float32);uv[:,1]=1-uv[:,1];cs=np.array(p.c);lin_=np.where(cs<=.04045,cs/12.92,((cs+.055)/1.055)**2.4);c=(np.clip(np.concatenate([lin_,np.sqrt(SK[p.name])[:,None]],1),0,1)*255+.5).astype(np.uint8)
    t=np.array([(f[0],f[j],f[j+1]) for f in p.f for j in range(1,len(f)-1)],np.uint16);tri+=len(t)
    ms.append({'name':p.name,'primitives':[{'attributes':{'POSITION':view(v,34962,5126,'VEC3',mm=True),'NORMAL':view(N,34962,5126,'VEC3'),'TEXCOORD_0':view(uv,34962,5126,'VEC2'),'COLOR_0':view(c,34962,5121,'VEC4',True)},'indices':view(t.reshape(-1).astype(np.uint32),34963,5125,'SCALAR'),'material':int(p.name=='glass')}]});nd.append({'name':p.name,'mesh':i,'translation':list(map(float,OFF[p.name]))})
    assert np.abs(v).max()<=.4 and uv.max()<16 and uv.min()>-1e-3,(p.name,uv.min(),uv.max())
    n4=np.zeros((len(N),4),np.int8);n4[:,:3]=np.round(N*127);G_[p.name]={'p':b64(np.round(v/.4*32767).astype(np.int16)),'n':b64(n4),'u':b64(np.round(uv/[16,1]*65535).clip(0,65535).astype(np.uint16)),'c':b64(c),'i':b64(t.reshape(-1))}
png=open(here+'/textures/hud.png','rb').read();V_.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(png)});buf+=png+b'\0'*(-len(png)%4)
js={'asset':{'version':'2.0','generator':'hud-concepts build.py','copyright':'Original art for Where the Wind Goes'},'scene':0,'scenes':[{'nodes':list(range(len(nd)))}],'nodes':nd,'meshes':ms,'accessors':ac,'bufferViews':V_,'buffers':[{'byteLength':len(buf)}],'images':[{'bufferView':len(V_)-1,'mimeType':'image/png'}],'samplers':[{}],'textures':[{'source':0,'sampler':0}],'materials':[{'name':'HA_Paint','doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.8}},{'name':'HA_Glass','alphaMode':'BLEND','doubleSided':True,'pbrMetallicRoughness':{'baseColorFactor':[.7,.85,.8,.12],'metallicFactor':0}}]}
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(here+'/hud_runtime.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(buf))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(buf),0x004E4942)+buf)
from PIL import Image
Image.open(here+'/textures/hud.png').save(here+'/textures/hud.webp',quality=90,method=6)
tex=base64.b64encode(open(here+'/textures/hud.webp','rb').read()).decode();out=here+'/../../drive3/hud-art-data.js'
open(out,'w').write('/* Generated by art/hud-concepts/build.py. Original Blender art for the three in-car displays and the FM receiver. */\nconst HUD_ART={paint:"data:image/webp;base64,'+tex+'",info:'+json.dumps(INFO,separators=(',',':'))+',geo:'+json.dumps(G_,separators=(',',':'))+'}\n');print(tri,'triangles',os.path.getsize(out)>>10,'KB js',len(tex)*3//4>>10,'KB webp')
