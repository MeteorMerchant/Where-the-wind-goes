/* 车厢家具实物 / cabin furniture, stage one: bed, heater, rain-water store. Original Blender art, see art/cabin-furniture/.
   home.js, utilities.js and life.js still build their prototypes and own every number, save and rule. This file then swaps
   the visible contents of the same mount nodes and moves the parts after the state that those files already keep.
   If the art cannot be decoded, the prototypes simply stay. */
const FA={ok:false,error:null,info:FA_ART.info,geo:{},mats:{},nodes:{},merged:{},mod:{},heat:0,knob:0,tray:0,level:0,spin:0,indoor:.40,tool:null}
const FA_IDS=['bed','heater','water']
async function faLoad(){
 const img=document.createElement('img'),t=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.anisotropy=touch?2:8;t.repeat.set(8,1) // U is stored as u/8
 img.src=FA_ART.paint
 const [meshes]=await Promise.all([wgMeshes(touch?FA_ART.lite:(FA_ART.glb||FA_ART.lite)),img.decode()])
 if(touch){let c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(img,0,0,1024,1024);t.image=c}
 t.needsUpdate=true;FA.paint=t
 for(let q of meshes){
  let g=q.geometry,p=g.attributes.position,out=new Float32Array(p.count*3),v=V()
  for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(q.matrix).toArray(out,i*3)
  g.setAttribute('position',new T.BufferAttribute(out,3));FA.geo[q.name.replace('__mesh','')]=g
 }
 for(let id of [...FA_IDS,'tool'])for(let n in FA.info.modules[id].parts)if(!FA.geo[n])throw Error('missing part '+n)
}
/* One painted atlas; the variants share the light of the wagon: stepped sun, live hemisphere, baked open sky per vertex. */
function faMaterial(kind){
 if(FA.mats[kind])return FA.mats[kind]
 if(kind==='glow'||kind==='lamp')return FA.mats[kind]=new T.MeshBasicMaterial({color:kind==='glow'?0x4a4340:0x4c5d54})
 const clear=kind==='clear',store=kind==='store',m=new T.MeshLambertMaterial({vertexColors:true,map:FA.paint,side:clear?T.FrontSide:T.DoubleSide,transparent:clear,depthWrite:!clear});m.name='FA_'+kind
 const compile=s=>{
  Object.assign(s.uniforms,{faSky:{value:scene.userData.clouds},faStorm:frontSky?frontSky.storm:{value:0}})
  s.vertexShader='varying vec3 vWf,vNf,vPf;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vWf=(modelMatrix*vec4(position,1.)).xyz;vNf=normalize(mat3(modelMatrix)*normal);vPf=position;')
  let f='varying vec3 vWf,vNf,vPf;uniform sampler2D faSky;uniform float faStorm;\n'+WG_NOISE+`float faStep(float n){return .60*smoothstep(0.,.24,n)+.40*smoothstep(.28,.80,n);}
  vec3 faAir(vec3 r){vec2 u=vec2(atan(r.z,-r.x)*.159155-.064,clamp(asin(clamp(r.y,-1.,1.))*.6175+.03,.01,.99));return mix(texture2D(faSky,u).rgb,vec3(.22,.30,.38),faStorm*.75);}\n`+s.fragmentShader
  f=f.replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace(/saturate\(\s*dot\(\s*geometryNormal,\s*directLight\.direction\s*\)\s*\)/,'faStep(dot(geometryNormal,directLight.direction))'))
  f=f.replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
   float brushf=wgN(vPf.xz*11.+vPf.y*vec2(13.,7.));irradiance*=mix(.36,.98,smoothstep(.15,1.,vColor.a))+.10*(brushf-.5);reflectedLight.directDiffuse*=mix(.42,.80,smoothstep(.15,.75,vColor.a));`)
  if(kind==='linen')f=f.replace('#include <map_fragment>','vec4 yarn=texture2D(map,vMapUv);diffuseColor=vec4(mix(vec3(1.),diffuse,smoothstep(.5,.95,yarn.a))*yarn.rgb,opacity);')
  let end=''
  if(clear||kind==='water')end=`vec3 eyef=normalize(vWf-cameraPosition),nf=normalize(vNf);float frf=pow(1.-abs(dot(eyef,nf)),3.);`
  if(clear)end+=`outgoingLight=mix(outgoingLight*1.12,faAir(reflect(eyef,nf)),.10+.40*frf);diffuseColor.a=clamp(sampledDiffuseColor.a*.92+frf*.45,0.,.92);`
  if(kind==='water')end+=`outgoingLight=mix(outgoingLight*vec3(.42,.66,.72),faAir(reflect(eyef,nf)),.06+.40*frf*max(nf.y,0.));`
  if(store)end+='outgoingLight*=vec3(.39,.37,.375);'
  s.fragmentShader=f.replace('#include <opaque_fragment>',end+'\n#include <opaque_fragment>')
 }
 const arm=q=>{q.onBeforeCompile=compile;q.customProgramCacheKey=()=>'fa:'+kind;q.clone=()=>arm(T.MeshLambertMaterial.prototype.clone.call(q));return q}
 return FA.mats[kind]=arm(m)
}
const FA_SLOT={FA_Body:'body',FA_Linen:'linen',FA_Clear:'clear',FA_Water:'water',FA_Glow:'glow',FA_Lamp:'lamp'}
function faMesh(n,spec){
 const kind=FA_SLOT[spec.material],m=new T.Mesh(FA.geo[n],faMaterial(kind));m.name='FA_'+n;m.receiveShadow=true;m.castShadow=false;m.userData.solid=kind==='body'||kind==='linen';m.renderOrder=kind==='clear'?1:0;return m
}
function faMerge(list,host){ // [mesh, offset] of one material -> one draw call for the finished piece
 const keys=['position','normal','uv','color'],g=new T.BufferGeometry(),n=list.reduce((s,[m])=>s+m.geometry.attributes.position.count,0),ix=[]
 for(let k of keys){
  let a0=list[0][0].geometry.attributes[k],out=new a0.array.constructor(n*a0.itemSize),o=0
  for(let [m,at] of list){let a=m.geometry.attributes[k];out.set(a.array,o);if(k==='position')for(let i=o;i<o+a.array.length;i+=3){out[i]+=at.x;out[i+1]+=at.y;out[i+2]+=at.z}o+=a.array.length}
  g.setAttribute(k,new T.BufferAttribute(out,a0.itemSize,a0.normalized))
 }
 let b=0;for(let [m] of list){let q=m.geometry;for(let i=0;i<q.index.count;i++)ix.push(q.index.getX(i)+b);b+=q.attributes.position.count}
 g.setIndex(ix);const m=new T.Mesh(g,list[0][0].material);m.name='FA_finished';m.receiveShadow=true;m.userData.solid=true;host.add(m);return m
}
/* The right-hand layout is modelled. For the left one every part goes over as its `side` says: mirror = own mirrored mesh,
   turn = lettering moved over and turned round, keep = symmetric or tied to the car. Tracks, tool contacts and pivots go with
   it, so the runtime reads plain coordinates of the current layout and never a negative scale. */
const faFlip=v=>[-v[0],v[1],v[2]],faSpin=v=>[v[0],-v[1],-v[2]]
function faOther(s){
 if(s.side==='keep')return s
 const o={...s,final:{...s.final,position:faFlip(s.final.position)}}
 if(s.tools)o.tools=s.tools.map(k=>({...k,at:k.at.map(faFlip),axis:faFlip(k.axis)}))
 if(s.tracks)o.tracks=s.tracks.map(k=>k.type==='move'?{...k,from:faFlip(k.from)}:k.type==='turn'?{...k,axis:faSpin(k.axis)}:k.type==='screw'?{...k,axis:faFlip(k.axis)}:k)
 if(s.open)o.open=[faSpin(s.open[0]),s.open[1]]
 if(s.spin)o.spin=faSpin(s.spin)
 return o
}
function faOtherMesh(g,side){
 if(side==='keep')return g
 const o=g.clone(),P=o.attributes.position,N=o.attributes.normal,turned=side==='turn'
 for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i));if(turned){P.setZ(i,-P.getZ(i));N.setZ(i,-N.getZ(i))}}
 if(!turned){const I=o.index;for(let i=0;i<I.count;i+=3){const a=I.getX(i);I.setX(i,I.getX(i+2));I.setX(i+2,a)}}
 o.computeBoundingBox();o.computeBoundingSphere();return o
}
const faAt=(v,w=V())=>w.set(v[0],v[1],v[2])
function faBuild(id){
 const I=FA.info.modules[id],root=homeParts[id+'Installed'],N=FA.nodes[id]={},tops=[];root.clear()
 const make=n=>{
  if(N[n])return N[n]
  const s=I.parts[n],P=s.parent?make(s.parent):root,at=faAt(s.final.position);if(s.parent)at.sub(faAt(I.parts[s.parent].final.position))
  const g=group(P,at.x,at.y,at.z),m=faMesh(n,s);g.name=s.label||n;g.add(m);g.userData.fa={id,n,s,mesh:m,home:at.clone(),sides:{right:[s,m.geometry],left:[faOther(s),faOtherMesh(m.geometry,s.side)]}}
  if(!s.parent){tops.push(g);if(s.label)g.userData.assembly={name:s.label,motion:'fa'}}
  return N[n]=g
 }
 for(let n in I.parts)make(n)
 const all=Object.values(N),still=g=>!g.userData.fa.s.live&&FA_SLOT[g.userData.fa.s.material]==='body'
 const under=(g,n)=>{for(let q=g;q&&q!==root;q=q.parent)if(q===N[n])return true;return false}
 const pack=(filter,host,base)=>{
  const G=all.filter(g=>still(g)&&filter(g)),of=side=>G.map(g=>{const [s,geometry]=g.userData.fa.sides[side];return [{geometry,material:g.userData.fa.mesh.material},faAt(s.final.position).sub(base)]})
  const mesh=faMerge(of('right'),host),left=G.some(g=>g.userData.fa.s.side!=='keep')?faMerge(of('left'),host):null;if(left)left.removeFromParent()
  return {mesh,parts:G.map(g=>g.userData.fa.mesh),sides:{right:mesh.geometry,left:(left||mesh).geometry}}
 }
 FA.merged[id]=id==='water'?[pack(g=>!under(g,'water_Rack')&&!under(g,'water_Hose'),root,V()),pack(g=>under(g,'water_Rack'),N.water_Rack,V())]:[pack(()=>true,root,V())]
 FA.mod[id]={root,tops,seconds:I.seconds,labels:Object.values(I.parts).filter(s=>s.label).sort((a,b)=>a.at[0]-b.at[0])}
 Object.assign(assemblyRecipes[id],{seconds:I.seconds,steps:I.steps})
}
// The finished piece is drawn as one mesh; its parts return as soon as they have to move on their own.
function faSettle(id,done){for(let q of FA.merged[id]){q.mesh.visible=done;for(let m of q.parts)m.visible=!done}}
/* ---- mechanical motion: every track is relative to the final pose, so its end is exact ---- */
const faQ=new T.Quaternion(),faV=V()
function faTrack(g,s,base){
 const q=g.userData.fa.s,shown=q.shown??q.at?.[0]??0;g.visible=s>=shown;g.position.copy(base);g.quaternion.identity()
 for(let k of q.tracks||[]){
  const u=clamp((s-k.t[0])/(k.t[1]-k.t[0])),left=1-ease(u)
  if(k.type==='move')g.position.addScaledVector(faAt(k.from,faV),left)
  else if(k.type==='turn')g.quaternion.multiply(faQ.setFromAxisAngle(faAt(k.axis,faV),k.from*left))
  else if(k.type==='screw'){g.position.addScaledVector(faAt(k.axis,faV),k.lift*(1-u));g.quaternion.multiply(faQ.setFromAxisAngle(faAt(k.axis,faV),k.turns*2*PI*(1-u)))}
  else if(k.type==='unroll')faUnroll(g.userData.fa.mesh,ease(u),k.radius)
  else if(k.type==='roll')faRoll(g.userData.fa.mesh,mix(k.out[0],k.out[1],ease(u)),k)
 }
 if(q.rides){const o=FA.nodes[g.userData.fa.id][q.rides].userData.fa.s;for(let k of o.tracks)if(k.type==='move')g.position.addScaledVector(faAt(k.from,faV),1-ease((s-k.t[0])/(k.t[1]-k.t[0])))}
}
function faNested(g,s){for(let c of g.children)if(c.userData.fa){if(c.userData.fa.s.tracks||c.userData.fa.s.at)faTrack(c,s,c.userData.fa.home);faNested(c,s)}}
function faFlat(mesh){ // keeps the finished shape; normals become floats so that they can be turned
 if(mesh.userData.flat)return mesh.userData.flat
 const g=mesh.geometry,a=g.attributes.normal,o=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){o[i*3]=a.getX(i);o[i*3+1]=a.getY(i);o[i*3+2]=a.getZ(i)}
 g.setAttribute('normal',new T.BufferAttribute(o,3));return mesh.userData.flat={p:g.attributes.position.array.slice(),n:o.slice(),u:null}
}
// A thick sheet on an Archimedean roll: its underside is the outside of the roll. out = length that already lies flat.
function faRoll(mesh,out,k){
 const W=faFlat(mesh),P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal,L=k.out[1];if(W.u===out)return;W.u=out;P.needsUpdate=N.needsUpdate=true
 if(out>=L-1e-6){P.array.set(W.p);N.array.set(W.n);return}
 const R0=Math.sqrt(k.inner**2+(L-out)*k.thick/PI)
 for(let i=0;i<P.count;i++){
  const j=i*3,rem=-W.p[j+2]-out,h=W.p[j+1];if(rem<=0){for(let q=0;q<3;q++){P.array[j+q]=W.p[j+q];N.array[j+q]=W.n[j+q]}continue}
  const R=Math.sqrt(max(k.inner**2,R0*R0-rem*k.thick/PI)),a=(R0-R)*2*PI/k.thick,c=cos(a),s=sin(a),r=R-h,ny=W.n[j+1],nz=W.n[j+2]
  P.array[j]=W.p[j];P.array[j+1]=R0-r*c;P.array[j+2]=-out-r*s;N.array[j]=W.n[j];N.array[j+1]=ny*c-nz*s;N.array[j+2]=ny*s+nz*c
 }
}
function faUnroll(mesh,u,r){
 const W=faFlat(mesh),g=mesh.geometry,P=g.attributes.position
 if(W.u===u)return;W.u=u;const N=g.attributes.normal;P.needsUpdate=N.needsUpdate=true;if(u>=1){P.array.set(W.p);N.array.set(W.n);return}
 let L=0;for(let i=2;i<W.p.length;i+=3)L=max(L,-W.p[i]);const out=L*u,R0=Math.sqrt(r*r+(L-out)*.009/PI)
 for(let i=0;i<P.count;i++){
  let y=W.p[i*3+1],z=-W.p[i*3+2],rem=z-out;if(rem<=0){for(let k=0;k<3;k++){P.array[i*3+k]=W.p[i*3+k];N.array[i*3+k]=W.n[i*3+k]}continue}
  let a=rem/(R0*.86),rho=max(.006,R0-rem*.009/(2*PI*R0)),flat=1-clamp(rem/.05);P.array[i*3]=W.p[i*3];P.array[i*3+1]=y*flat+R0-rho*cos(a);P.array[i*3+2]=-(out+rho*sin(a));N.array[i*3]=0;N.array[i*3+1]=cos(a);N.array[i*3+2]=sin(a)
 }
}
function faAssemble(id,s){
 const M=FA.mod[id];for(let g of M.tops)if(g.userData.assembly){faTrack(g,s,g.userData.fa.base||g.userData.fa.home);faNested(g,s)}
 if(id==='water'){const N=FA.nodes.water;N.water_Water.visible=N.water_Cup.visible=N.water_Stream.visible=false;faCollector()}
 if(id==='heater'){const N=FA.nodes.heater;N.heater_Coil.visible=N.heater_Fan.visible=N.heater_Lamp.visible=true}
 // the wrench that is turning at this moment
 let hit=null;for(let {userData:{fa:{s:q}}} of Object.values(FA.nodes[id]))for(let k of q.tools||[])if((k.type==='wrench'||k.type==='spanner')&&s>=k.t[0]&&s<k.t[1])hit=[k,q]
 faTool(id,hit&&hit[0],s,hit&&hit[1].car)
}
function faTool(id,k,s,car){
 if(!FA.tool){FA.tool=group(wagon);for(let n in FA.info.modules.tool.parts)FA.tool.add(faMesh(n,FA.info.modules.tool.parts[n]))}
 FA.tool.visible=!!k;if(!k)return
 const root=homeParts[id+'Installed'],u=(s-k.t[0])/(k.t[1]-k.t[0]),axis=faAt(k.axis);FA.tool.children[0].visible=k.type==='wrench';FA.tool.children[1].visible=k.type==='spanner'
 FA.tool.position.copy(faAt(k.at[0])).add(root.position).addScaledVector(axis,.012*(1-ease(u)));if(car)FA.tool.position.x-=root.position.x+.55
 FA.tool.quaternion.setFromUnitVectors(V(0,1,0),axis).multiply(faQ.setFromAxisAngle(V(0,1,0),k.type==='spanner'?PI+.5-1.1*((u*3)%1):-u*2*PI*1.5))
}
/* ---- finished furniture follows the live state ---- */
function faLayout(){
 const side=homeLayout.side==='left'?'left':'right',N=FA.nodes.water
 if(FA.side!==side){
  FA.side=side
  for(let id of FA_IDS){
   for(let g of Object.values(FA.nodes[id])){const f=g.userData.fa,up=g.parent.userData.fa;[f.s,f.mesh.geometry]=f.sides[side];f.home=faAt(f.s.final.position);if(up)f.home.sub(faAt(up.sides[side][0].final.position))}
   for(let q of FA.merged[id])q.mesh.geometry=q.sides[side]
   for(let g of Object.values(FA.nodes[id])){g.position.copy(g.userData.fa.home);g.quaternion.identity()}
  }
  lifeCup.children[0].geometry=N.water_Cup.userData.fa.mesh.geometry
 }
 const rack=N.water_Rack;rack.position.x=-homeParts.waterInstalled.position.x-.55;rack.userData.fa.base=rack.position.clone()
 FA.boxCache=null
}
function faCollector(){ // tray, its two braces and the collars that slide on the posts
 const N=FA.nodes.water,S=FA.info.modules.water.parts,t=S.water_Tray.final.position,b=S.water_Brace.brace,a=mix(S.water_Tray.stow[1],0,ease(FA.tray)),lift=N.water_Tray.position.clone().sub(N.water_Tray.userData.fa.home)
 N.water_Tray.quaternion.setFromAxisAngle(V(1,0,0),a)
 const y=b.pin[0]*cos(a)-b.pin[1]*sin(a),z=b.pin[0]*sin(a)+b.pin[1]*cos(a),drop=Math.sqrt(max(0,b.length**2-(z-b.post)**2)),d0=Math.atan2(b.pin[1]-b.post,b.pin[0]-b.foot),d1=Math.atan2(z-b.post,drop)
 N.water_Brace.position.set(t[0],t[1]+y,t[2]+z).add(lift);N.water_Brace.quaternion.setFromAxisAngle(V(1,0,0),d1-d0);N.water_Collar.position.set(t[0],t[1]+y-drop,t[2]+b.post)
 N.water_TrayFilm.visible=FA.tray>.97&&wetness>.03
}
function faTick(dt){
 if(!FA.ok)return
 const job=shopJob&&FA.mod[shopJob.id]?shopJob.id:null,near=(v,to,s)=>v+clamp(to-v,-dt*s,dt*s)
 FA.heat+=((utilities.heat?1:0)-FA.heat)*(1-Math.exp(-dt*(utilities.heat?1.6:.9)));FA.knob=near(FA.knob,utilities.heat?1:0,5);FA.tray=near(FA.tray,rainCollector.visible?1:0,.75);FA.spin+=dt*FA.heat*24
 {const N=FA.nodes.heater;N.heater_Fan.quaternion.setFromAxisAngle(faAt(N.heater_Fan.userData.fa.s.spin),FA.spin);FA.mats.glow.color.setHex(0x5a504a).lerp(new T.Color(0xff7d2a),FA.heat*(.93+.07*sin(clock*31)))
  if(job!=='heater')faOpen(N.heater_Knob,ease(FA.knob))}
 if(job!=='water'){faCollector();FA.nodes.water.water_Rack.visible=shopExplode<.02;faCup()}
 for(let id of FA_IDS)if(homeParts[id+'Installed'].visible)for(let q of FA.merged[id])q.mesh.castShadow=workshopOpen
 FA.nodes.bed.bed_Blanket.userData.fa.mesh.castShadow=FA.nodes.water.water_Hose.userData.fa.mesh.castShadow=workshopOpen
}
/* The game counts: 0.25 l leaves the tank when pouring starts, reaches the cup when it ends, and is only drunk on demand.
   Here the same numbers are shown: cup under the spout, valve, stream, two water levels, valve, cup in hand. */
const FA_POUR={carry:[0,.22],open:[.22,.30],run:[.29,.82],shut:[.82,.90]}
const faOpen=(g,u)=>g.quaternion.setFromAxisAngle(faAt(g.userData.fa.s.open[0]),g.userData.fa.s.open[1]*u)
// Points of a cup's way, in mount space of the current layout. The spout is shut, i.e. swung aside, whenever the cup moves.
function faCupWay(name){
 const A=FA.info.modules.water.anchors,dir=homeLayout.side==='left'?-1:1,at=v=>V(v[0]*dir,v[1],v[2]),stored=at(A.CupStored),rest=at(A.CupRest),over=.66
 const fetch=[stored,V(stored.x,over,stored.z),V(rest.x+.03*dir,over,rest.z),V(rest.x+.03*dir,rest.y+.03,rest.z),rest] // off the tank, over the shut spout, down on the aisle side
 const lift=[rest,V(rest.x+.03*dir,rest.y+.03,rest.z),V(rest.x+.07*dir,.60,rest.z)] // straight up into the aisle, then the mouth decides
 return name==='fetch'?fetch:name==='lift'?lift:name==='store'?[lift[2],V(rest.x+.03*dir,over,rest.z),V(stored.x,over,stored.z),stored]:null
}
function faAlong(P,u){const L=P.slice(1).map((p,i)=>p.distanceTo(P[i])),sum=L.reduce((a,b)=>a+b,0);let d=clamp(u)*sum;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1)return P[i].clone().lerp(P[i+1],L[i]?min(1,d/L[i]):1);d-=L[i]}}
function faCupPose(){
 const A=FA.info.modules.water.anchors,dir=homeLayout.side==='left'?-1:1,at=v=>V(v[0]*dir,v[1],v[2])
 let p=at(life.cup>0?A.CupRest:A.CupStored),tilt=0,fill=life.cup>0?1:0,lever=0,run=0
 if(lifeJob?.id==='pour'){
  const u=clamp(lifeJob.age/lifeJob.seconds),K=FA_POUR,part=k=>clamp((u-K[k][0])/(K[k][1]-K[k][0]))
  p=faAlong(faCupWay('fetch'),ease(part('carry')));fill=part('run');lever=ease(part('open'))-ease(part('shut'));run=u>K.run[0]&&u<K.run[1]?min(1,(u-K.run[0])*40):0
 }else if(lifeJob?.id==='drink'){
  const u=clamp(lifeJob.age/lifeJob.seconds),lift=ease(u/.30),down=ease((u-.80)/.20),sip=ease((u-.28)/.10)*(1-ease((u-.74)/.08)),mouth=V(.30*dir,.80,.05)
  p=down>0?faAlong([mouth,...faCupWay('store')],down):faAlong([...faCupWay('lift'),mouth],lift);tilt=sip*(.35+.85*clamp((u-.3)/.44));fill=1-ease((u-.32)/.42)
 }
 return {p,tilt,fill,lever,run,dir}
}
function faWaterDisc(g,fill,tilt=0){const w=g.userData.disc,A=FA.info.modules.water.anchors;w.visible=fill>.01;w.position.y=mix(A.CupWaterEmpty[1],A.CupWaterFull[1],fill)-A.CupRest[1];w.rotation.z=-tilt;let r=mix(.0370,.0412,fill);w.scale.set(r*(1+tilt*.1),1,r)}
function faCup(){
 const N=FA.nodes.water,A=FA.info.modules.water.anchors,c=faCupPose(),root=homeParts.waterInstalled,S=FA.info.modules.water.parts.water_Water.surface
 const inTank=utilities.water+(lifeJob?.id==='pour'?.25*(1-c.fill):0);N.water_Water.visible=inTank>.02;N.water_Water.scale.y=max(.0005,(S[1]-S[0])*clamp(inTank/8))
 faOpen(N.water_Lever,c.lever)
 lifeCup.position.copy(c.p).add(root.position);lifeCup.rotation.set(0,0,-c.tilt*c.dir)
 faWaterDisc(lifeCup,c.fill,lifeCup.rotation.z)
 const idle=N.water_Cup;idle.visible=!lifeCup.visible;idle.position.copy(faAt(A.CupStored));idle.position.x*=c.dir
 const st=N.water_Stream;st.visible=c.run>0;if(st.visible){const top=A.Spout[1],low=mix(A.CupWaterEmpty[1],A.CupWaterFull[1],c.fill);st.scale.set(.9+.12*sin(clock*37),(top-low)*c.run,.9+.12*sin(clock*41+1))}
}
function faInstall(){
 for(let id of FA_IDS){faBuild(id);faSettle(id,true)}
 // the dye slot keeps the name that home.js colours
 linenMat=faMaterial('linen')
 const N=FA.nodes.water,disc=N.water_CupWater,cup=N.water_Cup;cup.userData.disc=disc;faWaterDisc(cup,0)
 lifeCup.clear();{const m=faMesh('water_Cup',FA.info.modules.water.parts.water_Cup),w=group(lifeCup);w.add(faMesh('water_CupWater',FA.info.modules.water.parts.water_CupWater));lifeCup.add(m);lifeCup.userData.disc=w}
 lifeWater.clear();rainCollector.clear() // both stay as the game's own switches; the stream and the tray are drawn above
 utilityGauges.heater=FA.nodes.heater.heater_Lamp.userData.fa.mesh
 faAssemble('water',1e3);faAssemble('heater',1e3);faAssemble('bed',1e3)
 // the same objects wait on the workshop floor until they are collected
 for(let [id,skip] of [['heater',/Terminal/],['water',/Rack|Tray|Brace|Collar|Hose|Stream|CupWater|Cup$|_Water$|Scale/]]){
  const g=homeParts[id],plate=g.children.filter(m=>m.geometry?.type==='PlaneGeometry'&&m.position.y>.38);g.clear();g.add(...plate);if(id==='water')for(let m of plate)m.position.set(0,.70,.05)
  const P=FA.info.modules[id].parts,L=Object.keys(P).filter(n=>!skip.test(n)&&P[n].material==='FA_Body').map(n=>[{geometry:FA.geo[n],material:faMaterial('store')},faAt(P[n].final.position)]);const m=faMerge(L,g);m.name='FA_store';m.castShadow=!touch
  if(id==='water'){const t=faMesh('water_Tank',P.water_Tank);t.position.copy(faAt(P.water_Tank.final.position));g.add(t)}
 }
 applyHomeLayout();faLayout();syncUtilities();faTick(9)
}
/* ---- space ----
   FA.boxes(): rigid stand-ins for everything a hand, forearm or cup could run into, in wagon space, for the current layout,
   for what is installed now and for the drawers as they stand. One box per solid body instead of one per piece of furniture,
   so that the air under the tank, over the battery and between lamp and bed stays usable. Soft bedding is included at rest. */
const FA_CAR=[['seatL',[-.70,.52,.10],[-.115,1.10,.405]],['seatR',[.115,.52,.10],[.70,1.10,.405]],['headrestL',[-.55,1.08,.22],[-.27,1.33,.43]],['headrestR',[.27,1.08,.22],[.55,1.33,.43]],['archL',[-.836,.474,1.05],[-.688,.747,1.72]],['archR',[.688,.474,1.05],[.836,.747,1.72]],['sideL',[-.95,.47,.2],[-.836,.935,2.1]],['sideR',[.836,.47,.2],[.95,.935,2.1]],['loadFloor',[-.836,.40,1.63],[.836,.568,2.06]],['floor',[-.836,.35,.2],[.836,.474,1.63]],['ridge',[-.10,.47,.65],[.10,.530,1.20]]]
const FA_SOLID={bed:['bed_Mattress','bed_Blanket','bed_Pillow','bed_FrameRear','bed_FrameFront'],heater:[],water:['water_Tank','water_FilterCap','water_CupShelf']}
FA.boxes=()=>{
 const key=homeLayout.side+homeLayout.lampSide+plans.map(p=>+!!built[p.id]).join('')+cabinDrawer.toFixed(2);if(FA.boxCache?.key===key)return FA.boxCache.list
 const list=FA_CAR.map(([name,a,b])=>({id:'car',name,b:new T.Box3(V(...a),V(...b))})),add=(id,name,node)=>{const b=cabinLocalBounds([node]);if(!b.isEmpty())list.push({id,name,b})}
 for(const {id} of plans)if(built[id]){
  if(FA_SOLID[id])for(const n of FA_SOLID[id]){const g=FA.nodes[id][n],m=g.userData.fa.mesh,was=m.visible;m.visible=true;add(id,n,m);m.visible=was}
  else for(const g of homeParts[id+'Installed'].children)if(g.userData.assembly&&g!==cabinLampSwitch&&!/线缆/.test(g.name))add(id,g.name,g)
 }
 if(built.heater){const o=homeParts.heaterInstalled.position;for(const [n,y0,y1,z1] of [['foot',.004,.135,.125],['slope',.135,.190,.080],['top',.190,.236,.034]])list.push({id:'heater',name:'heater_'+n,b:new T.Box3(V(o.x-.172,o.y+y0,o.z-.072),V(o.x+.172,o.y+y1,o.z+z1))})} // the space in front of the sloping face is free: that is where the switch is
 if(built.water){const x=homeParts.waterInstalled.position.x,m=homeLayout.side==='left'?-1:1,b=new T.Box3(V(x-.135*m,.474,1.10),V(x+.085*m,.765,1.34));list.push({id:'water',name:'water_Stand',b:new T.Box3().setFromPoints([b.min,b.max])})}
 FA.boxCache={key,list};return list
}
FA.cupWay=name=>faCupWay(name).map(p=>p.add(homeParts.waterInstalled.position)) // wagon space: 'fetch' tank -> under the spout, 'lift' shelf -> aisle, 'store' aisle -> tank
/* For the inspection page and for later work: FA.pose('bed',3.2) shows any second of an assembly, FA.pose('bed') the finished
   piece; FA.anchor('water','Spout') returns a point on the wagon. */
FA.pose=(id,s)=>{if(s===undefined){faAssemble(id,1e3);faSettle(id,true)}else{faSettle(id,false);faAssemble(id,s)}}
FA.anchor=(id,n)=>{const I=FA.info.modules[id],p=faAt(I.anchors[n]);if(homeLayout.side==='left'&&!I.anchorsFixed.includes(n))p.x*=-1;return p.add(homeParts[id+'Installed'].position)}
{ // hook in without editing home.js, utilities.js, life.js, workshop.js or assembly.js
 const station=prepareStation,home=homeScene
 prepareStation=async()=>{await Promise.all([station(),faLoad().catch(e=>{FA.error=e})])}
 homeScene=()=>{home();if(!FA.error){
  const groups=[...FA_IDS.map(id=>homeParts[id+'Installed']),homeParts.heater,homeParts.water,lifeCup,lifeWater,rainCollector],was=groups.map(g=>[g,[...g.children],g.children.map(m=>m.position.clone())]),keep=[linenMat,utilityGauges.heater,...FA_IDS.map(id=>({...assemblyRecipes[id]}))]
  try{faInstall();FA.ok=true}catch(e){FA.error=e;for(let [g,c,p] of was){g.clear();g.add(...c);c.forEach((m,i)=>m.position.copy(p[i]))}linenMat=keep[0];utilityGauges.heater=keep[1];FA_IDS.forEach((id,i)=>Object.assign(assemblyRecipes[id],keep[i+2]));if(FA.tool)FA.tool.removeFromParent();applyHomeLayout()}
 }if(FA.error)console.warn('Cabin furniture art unavailable, keeping the prototypes:',FA.error.message)}
 const pose=assemblyPose;assemblyPose=(part,t)=>{
  const f=part.m.userData.fa;if(!FA.ok||!f)return pose(part,t)
  part.m.scale.copy(part.s);if(t<=0){part.m.visible=false;return}
  const [a,b]=f.s.at,s=a+clamp(t)*(b-a);faTrack(part.m,s,part.p);part.m.visible=true;faNested(part.m,t>=1?1e3:s);if(t>=1){part.m.quaternion.copy(part.q);if(f.n==='water_Rack')faCollector()}
 }
 const start=shopInstall;shopInstall=()=>{const had=shopJob;start();if(FA.ok&&shopJob&&shopJob!==had&&FA.mod[shopJob.id])FA.pose(shopJob.id,0)}
 const run=shopAnimate;shopAnimate=()=>{
  const j=shopJob;run();if(!FA.ok||!FA.mod[j.id])return
  if(!shopJob){FA.pose(j.id);faTick(9);return}
  if(typeof cabinInstallPose==='function')return // v0.17 owns per-part camera, pickup and hands
  const M=FA.mod[j.id],s=clamp((shopT-j.start)/j.duration)*M.seconds;faAssemble(j.id,s)
  let i=0;M.labels.forEach((q,k)=>{if(q.at[0]<=s)i=k});$('shopPhase').textContent=M.labels[i].label+' · '+(i+1)+' / '+M.labels.length;for(let k=0;k<4;k++)$('shopStep'+k).classList.toggle('current',k===M.labels[i].step)
 }
 const paint=paintWorkshop;paintWorkshop=dt=>{if(FA.ok)faTick(min(dt,.25));paint(dt)}
 const weather=updateWeather;updateWeather=dt=>{weather(dt);if(FA.ok&&!workshopOpen)faTick(min(dt,.25))}
 const proxies=cabinBodyBoxes;cabinBodyBoxes=()=>FA.ok?FA.boxes():proxies() // the asset layer supplies the solids (issue 9, 24 Dec); the solver in cabin-safety.js is unchanged
 const layout=utilityLayout;utilityLayout=()=>{layout();if(FA.ok){faLayout();faCup()}}
 const cups=updateLifeUI;updateLifeUI=force=>{cups(force);if(FA.ok)faCup()}
 const lives=updateLife;updateLife=(...q)=>{lives(...q);if(FA.ok)faCup()}
}
