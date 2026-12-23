/* W-07 旅行车 / the wagon. Original Blender art, see art/w07/.
   car.js still builds the old car first, so every group, light, mirror and variable that other modules use exists as before.
   This file then swaps the visible meshes inside those groups. If the art cannot be decoded, the old car simply stays. */
const W07={ok:false,error:null,info:W07_ART.info,parts:{},paint:null,mats:{},open:{value:0},wet:{value:0},time:{value:0},wipe:{value:new T.Vector4()},state:{explode:0,doors:{}}}
const W7_PANES={Glass_Front:'glass-front',Glass_Rear:'glass-rear',Glass_DoorFL:'glass-front-side--1',Glass_DoorFR:'glass-front-side-1',Glass_DoorRL:'glass-rear-side--1'}
// What travels with a panel when it swings open.
const W7_CARRY={DoorFL:['Glass_DoorFL','MirrorL'],DoorFR:['Glass_DoorFR','MirrorR'],DoorRL:['Glass_DoorRL'],DoorRR:['RearWindowR_Seal','RearWindowR_Broken','RearWindowR_Film','RearWindowR_Intact'],Tailgate:['Glass_Rear']}
async function w7Load(){
 const img=document.createElement('img'),t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.anisotropy=touch?2:8;t.repeat.set(8,1) // U is stored as u/8
 img.src=W07_ART.paint
 const [meshes]=await Promise.all([wgMeshes(touch?W07_ART.lite:W07_ART.glb),img.decode()])
 if(touch){let c=document.createElement('canvas');c.width=1024;c.height=2048;c.getContext('2d').drawImage(img,0,0,1024,2048);t.image=c}
 t.needsUpdate=true;W07.paint=t
 for(let q of meshes){ // into plain floats around the pivot, so that shaders and tests see metres
  let name=q.name.replace('__mesh',''),g=q.geometry,p=g.attributes.position,out=new Float32Array(p.count*3),v=V()
  for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(q.matrix).toArray(out,i*3)
  g.setAttribute('position',new T.BufferAttribute(out,3))
  if(/^Wheel(FR|RL|RR)$/.test(name)||name==='WiperR')continue
  ;(W07.parts[name]||(W07.parts[name]={name,geo:[]})).geo.push([q.material==='W07_Glass'?'glass':'body',g])
 }
}
const W7_LIGHT=`
 uniform float w7Open,w7Wet;uniform sampler2D w7Sky;uniform float w7Storm;varying vec3 vW7,vN7;
`+WG_NOISE+`
 float w7Step(float n){return .60*smoothstep(0.,.24,n)+.40*smoothstep(.28,.80,n);} // two flat washes with a soft edge
 vec3 w7Air(vec3 r){vec2 u=vec2(atan(r.z,-r.x)*.159155-.064,clamp(asin(clamp(r.y,-1.,1.))*.6175+.03,.01,.99));return mix(texture2D(w7Sky,u).rgb,vec3(.22,.30,.38),w7Storm*.75);}
`
function w7Material(kind){
 if(W07.mats[kind])return W07.mats[kind]
 const pane=kind!=='body',m=new T.MeshLambertMaterial({vertexColors:true,map:W07.paint,side:T.DoubleSide,transparent:pane,depthWrite:!pane});m.name='W07_'+kind
 const key=()=>'w07:'+kind,compile=s=>{
  Object.assign(s.uniforms,{w7Open:W07.open,w7Wet:W07.wet,w7Time:W07.time,w7Wipe:W07.wipe,w7Sky:{value:scene.userData.clouds},w7Storm:frontSky?frontSky.storm:{value:0}})
  s.vertexShader='varying vec3 vW7,vN7,vP7;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vW7=(modelMatrix*vec4(position,1.)).xyz;vN7=normalize(mat3(modelMatrix)*normal);vP7=position;')
  let f=W7_LIGHT+'varying vec3 vP7;uniform float w7Time;uniform vec4 w7Wipe;\n'+s.fragmentShader
  f=f.replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace(/saturate\(\s*dot\(\s*geometryNormal,\s*directLight\.direction\s*\)\s*\)/,'w7Step(dot(geometryNormal,directLight.direction))'))
  f=f.replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
   float sky7=mix(vColor.a,1.,w7Open),brush7=wgN(vP7.xz*9.+vP7.y*vec2(13.,7.));
   irradiance*=mix(.62,1.18,smoothstep(.10,1.,sky7))+.10*(brush7-.5);`)
  let end=''
  if(!pane)end=`
   vec3 eye7=normalize(vW7-cameraPosition),nn7=normalize(vN7)*(gl_FrontFacing?1.:-1.);float out7=smoothstep(.62,.84,vColor.a),fr7=pow(1.-abs(dot(eye7,nn7)),3.);
   outgoingLight*=1.-.20*w7Wet*out7;
   outgoingLight=mix(outgoingLight,w7Air(reflect(eye7,nn7))*.85,out7*(.03+fr7*(.13+.24*w7Wet)+.045*w7Wet*max(nn7.y,0.)));
   #if NUM_CLIPPING_PLANES>0
    // the inside of cut sheet metal, hatched like a workshop drawing
    if(!gl_FrontFacing){float h7=step(.5,fract((vP7.x+vP7.y+vP7.z)*34.));outgoingLight=mix(vec3(.30,.115,.075),vec3(.42,.17,.10),h7);}
   #endif`
  else end=`
   vec3 eye7=normalize(vW7-cameraPosition),nn7=normalize(vN7);float dirt7=diffuseColor.a/max(opacity,.01),fr7=.035+.55*pow(1.-abs(dot(eye7,nn7)),4.);
   vec3 refl7=w7Air(reflect(eye7,nn7))*(.70+.45*wgN(vP7.xy*3.+vP7.z*2.));float a7=${kind==='film'?'.26+dirt7*.72':'dirt7*.62'};
   #ifdef USE_MAP
    vec3 c7=mix(refl7,outgoingLight*1.10,clamp(a7/(a7+fr7),0.,1.));float alpha7=clamp(a7+fr7,0.,.94);
    if(w7Wet>.02){ // beads that cling and runs that crawl down the pane
     vec2 q=abs(nn7.x)>.5&&abs(vP7.x)>.86?vP7.zy:vP7.xy;float bead=0.,run=0.;
     for(int k=0;k<2;k++){float s=k==0?46.:27.;vec2 g=q*s+float(k)*7.3,i=floor(g),c=fract(g)-.5;float r=wgH(i);c+=vec2(wgH(i+3.1)-.5,wgH(i+7.7)-.5)*.5;float d=length(c*vec2(1.,.82)),z=.10+.20*wgH(i+1.7);bead+=step(1.-w7Wet*.62,r)*smoothstep(z,z*.55,d)*(.45+.9*smoothstep(-.1,.25,c.y));}
     float col=floor(q.x*30.),h=wgH(vec2(col,4.)),y=fract(q.y*.9+w7Time*(.10+.22*h)+h*9.),x=fract(q.x*30.)-.5+.22*sin(q.y*38.+h*20.);
     run=step(1.-w7Wet*.55,h)*smoothstep(.16,.03,abs(x))*smoothstep(0.,.03,y)*smoothstep(.34,.04,y);
     float clean=0.; // the wipers keep two fans clear
     if(abs(vP7.x)<.86&&vP7.z<-.9){for(int k=0;k<2;k++){vec2 c=vec2(vP7.x-(k==0?-.544:.284),(vP7.y-.952)*1.107);float r=length(c),t=atan(c.y,c.x);clean=max(clean,smoothstep(.08,.10,r)*smoothstep(.515,.495,r)*smoothstep(.05,.12,t)*smoothstep(w7Wipe.y+.1,w7Wipe.y,t));}}
     float w=clamp(bead*.75+run,0.,1.)*(1.-clean*w7Wipe.x);c7=mix(c7,mix(vec3(.24,.31,.38),vec3(.72,.80,.86),clamp(bead,0.,1.)),w);alpha7=max(alpha7,w*.52);
    }
    outgoingLight=c7;diffuseColor.a=alpha7;
   #endif`
  s.fragmentShader=f.replace('#include <opaque_fragment>',end+'\n#include <opaque_fragment>')
 }
 // Material.clone() drops shader hooks; the workshop's cut-away view clones these.
 const arm=q=>{q.onBeforeCompile=compile;q.customProgramCacheKey=key;q.clone=()=>arm(T.MeshLambertMaterial.prototype.clone.call(q));return q}
 return W07.mats[kind]=arm(m)
}
function w7Meshes(name,film){
 return W07.parts[name].geo.map(([kind,g])=>{
  let m=new T.Mesh(g,name==='HUD_Combiner'?new T.MeshBasicMaterial({color:0xb5d6ae,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide}):w7Material(film?'film':kind)),pane=kind==='glass'
  m.name='W07_'+name;m.castShadow=!pane;m.receiveShadow=!pane;m.renderOrder=pane?2:0;return m
 })
}
function w7Car(){
 const I=W07.info.parts,mine={shell,inside,outside,rearBench,roofFittings,broken,gear,needle,glass:shell,intact:shell,combiner:inside,wheel_steer:wheel}
 const keep=new Set([silver,...mirrors.map(s=>s.material)]),glassRooms=[shell,inside,roofFittings]
 // Mirrors stay with the game: the planes that show its render targets are kept.
 for(let g of glassRooms)for(let m of [...g.children])if(m.isMesh&&!keep.has(m.material))g.remove(m)
 for(let m of [...outside.children])if(m.isMesh&&!m.material.transparent)outside.remove(m) // joints and contact shade remain
 for(let g of [rearBench,wheel,gear,needle,broken])g.clear()
 for(let [name,p] of Object.entries(W07.parts)){
  let q=I[name];if(!q||!mine[q.group])continue
  let host=mine[q.group],at=V(...q.pivot);if(host!==shell&&host!==inside&&host!==outside&&host!==rearBench&&host!==roofFittings)at.sub(host.position)
  let ms=w7Meshes(name),o=ms.length===1?ms[0]:new T.Group();if(ms.length>1)o.add(...ms)
  o.name=W7_PANES[name]||'W07_'+name;o.position.copy(at);if(host===wheel||host===gear||host===needle)o.position.set(0,0,0);if(host===needle)needle.position.set(...q.pivot)
  if(q.group==='intact')o.visible=false
  if(touch&&host!==shell&&host!==outside)o.traverse(m=>m.castShadow=false)
  host.add(o);p.node=o
 }
 { // corners of the windscreen in the order the regression test reads them
  let g=W07.parts.Glass_Front.node.geometry,P=g.attributes.position,order=[0,1,2,3].sort((a,b)=>P.getY(a)-P.getY(b)),x=i=>P.getX(i),[a,b,c,e]=order;if(x(a)>x(b))[a,b]=[b,a];if(x(c)<x(e))[c,e]=[e,c]
  for(let at of Object.values(g.attributes)){let w=at.itemSize,src=at.array.slice();[a,b,c,e].forEach((s,i)=>{for(let k=0;k<w;k++)at.array[i*w+k]=src[s*w+k]})}
  g.setIndex([0,1,2,0,2,3])
 }
 tires.forEach((hub,i)=>{hub.clear();let side=hub.parent.position.x<0,m=w7Meshes('WheelFL')[0],turn=group(hub);if(side)turn.rotation.y=PI;turn.add(m)})
 for(let arm of frontWipers){arm.clear();arm.add(...w7Meshes('WiperL'))}
 cloth=group(broken,...V(...I.RearWindowR_Cloth.pivot).sub(broken.position).toArray());cloth.add(...w7Meshes('RearWindowR_Cloth'))
 // repair.js addresses these by index: 0 the film, 1-6 appear at the end, 7-14 half way through.
 repaired.clear();for(let j=0;j<15;j++)repaired.add(j===0?w7Meshes('RearWindowR_Film',true)[0]:j===1?w7Meshes('RearWindowR_Patches')[0]:j===7?w7Meshes('RearWindowR_Tabs')[0]:new T.Object3D())
 repaired.children[0].material=repaired.children[0].material.clone()
 repaired.children[0].onBeforeRender=()=>{if(!repair)for(let g of seal)g.position.x=0} // tape lies flat again once the work is done
 W07.parts.RearWindowR_Broken.node=broken;W07.parts.RearWindowR_Film={node:repaired,name:'RearWindowR_Film',geo:W07.parts.RearWindowR_Film.geo}
 mirrors.forEach((s,i)=>{let m=shell.children.find(q=>q.material===s.material);if(m)W07.parts[s.dir<0?'MirrorL':'MirrorR']={node:m,name:m.name=s.dir<0?'MirrorL':'MirrorR'}})
 for(let p of Object.values(W07.parts))if(p.node)p.home=p.node.position.clone()
 wagon.userData.w07=W07.info;w7Tick()
}
// Follows the weather that weather.js and home.js already compute; changes nothing there.
function w7Tick(){
 const m=W07.parts.BodyShell.node,hook=m.isMesh?m:m.children[0];hook.onBeforeRender=()=>{
  let dry=workshopOpen||underRoof(wagon.position.x,wagon.position.z)
  if(W07.force===undefined)W07.wet.value=clamp(W07.wet.value+clamp((dry?0:wetness)-W07.wet.value,-.012,.03));else W07.wet.value=W07.force
  W07.time.value=clock;let on=frontWipers[0].rotation.z;W07.wipe.value.set(on>.001||W07.wipe.value.x>.5&&W07.wet.value>.12&&mode==='drive'?.85:0,1.85,0,0)
 }
}
/* ---- for the inspection page, and for the main line when it wants moving parts ----
   W07.pose({explode:0..1, doors:{DoorFL:0..1, Hood:.., Tailgate:..}})   W07.anchor('Camera_Driver') -> Object3D on the wagon */
W07.pose=(s={})=>{
 Object.assign(W07.state,s);const I=W07.info.parts,t=W07.state.explode,carried={};W07.open.value=clamp(t*1.6)
 for(let [door,list] of Object.entries(W7_CARRY))for(let n of list)carried[n]=door
 for(let p of Object.values(W07.parts)){
  if(!p.node||!p.home)continue
  let door=carried[p.name],own=I[p.name]||I[door],e=V(...(p.name.startsWith('Mirror')?I[door]:own).explode).multiplyScalar(t),lead=door||(own.open?p.name:null),u=lead?W07.state.doors[lead]||0:0
  p.node.position.copy(p.home);p.node.quaternion.identity()
  if(u){let L=I[lead],c=V(...L.pivot),r=new T.Quaternion().setFromAxisAngle(V(...L.axis),L.open*ease(u));p.node.position.sub(c).applyQuaternion(r).add(c);p.node.quaternion.copy(r)}
  p.node.position.add(e)
 }
 for(let i=0;i<tires.length;i++){let j=tires[i].parent,x=Math.sign(j.position.x);j.position.x=x*(.856+t*.95)}
}
W07.anchor=n=>{let a=W07.info.anchors[n];if(!a)return null;let o=wagon.getObjectByName('ANCHOR_'+n);if(!o){o=group(wagon,...a);o.name='ANCHOR_'+n}return o}
{ // hook in without editing game.js, car.js or repair.js
 const station=prepareStation,old=car,props=repairProps
 prepareStation=async()=>{await Promise.all([station(),w7Load().catch(e=>{W07.error=e})])}
 car=()=>{old();if(!W07.error){
  const groups=[shell,inside,outside,roofFittings,rearBench,wheel,gear,needle,broken,repaired,...tires,...frontWipers];
  const snapshot=groups.map(g=>({g,children:[...g.children],p:g.position.clone(),q:g.quaternion.clone()})),oldCloth=cloth;
  try{w7Car();W07.ok=true}catch(e){W07.error=e;for(const {g,children,p,q} of snapshot){g.clear();g.add(...children);g.position.copy(p);g.quaternion.copy(q)}cloth=oldCloth;delete wagon.userData.w07}
 }if(W07.error)console.warn('W-07 art unavailable, keeping the old wagon:',W07.error.message)}
 repairProps=()=>{props();if(W07.ok)seal.forEach((g,j)=>{g.clear();g.add(...w7Meshes('RearWindowR_Tape'+j))})}
}
