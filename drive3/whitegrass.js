/* 白草坡维修间 / White Grass workshop. Original Blender art, see art/whitegrass/.
   Indirect light is baked per vertex and into a small lightmap:  r = open sky, g = workshop lamps, b = bounced sun.
   Sun, shadows, storm, wind and reflections stay live and follow the values that weather.js already sets. */
const WG={root:null,ready:null,lamp:{value:1},wet:{value:0},texs:{},mats:{},objects:{},error:null}
const WG_SKYLIGHTS=[[10.67,1],[16.45,1],[11.63,-1],[18.38,-1]]
function wgTexture(key,srgb=true){
 let img=document.createElement('img'),t=new T.Texture(img);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=key==='surface'?T.RepeatWrapping:T.ClampToEdgeWrapping;t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.anisotropy=touch?2:8
 img.src=WG_ART[key]
 return img.decode().then(()=>{
  if(touch&&key!=='light'){let c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(img,0,0,1024,1024);t.image=c}
  t.needsUpdate=true;return t
 })
}
// Minimal reader for our own GLB: quantised attributes, meshopt buffer views, one node per chunk.
async function wgMeshes(file=WG_ART.glb){
 await WG_DECODER.ready
 let s=atob(file),u8=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u8[i]=s.charCodeAt(i)
 let dv=new DataView(u8.buffer),n=dv.getUint32(12,true),js=JSON.parse(new TextDecoder().decode(u8.subarray(20,20+n))),bin=u8.subarray(28+n),views=[]
 const view=i=>{
  if(views[i])return views[i]
  let v=js.bufferViews[i],x=v.extensions&&(v.extensions.EXT_meshopt_compression||v.extensions.KHR_meshopt_compression)
  if(!x)return views[i]={data:bin.slice(v.byteOffset||0,(v.byteOffset||0)+v.byteLength),stride:v.byteStride||0}
  let out=new Uint8Array(x.count*x.byteStride);WG_DECODER.decodeGltfBuffer(out,x.count,x.byteStride,bin.subarray(x.byteOffset||0,(x.byteOffset||0)+x.byteLength),x.mode,x.filter)
  return views[i]={data:out,stride:x.byteStride}
 }
 const kinds={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
 const attribute=i=>{
  let a=js.accessors[i],v=view(a.bufferView),K=kinds[a.componentType],w=width[a.type],step=v.stride||w*K.BYTES_PER_ELEMENT,src=new K(v.data.buffer,v.data.byteOffset,v.data.byteLength/K.BYTES_PER_ELEMENT|0),out=new K(a.count*w),o=(a.byteOffset||0)/K.BYTES_PER_ELEMENT,st=step/K.BYTES_PER_ELEMENT
  for(let k=0;k<a.count;k++)for(let j=0;j<w;j++)out[k*w+j]=src[o+k*st+j]
  return new T.BufferAttribute(out,w,!!a.normalized)
 }
 return js.nodes.filter(q=>q.mesh!==undefined).flatMap(q=>js.meshes[q.mesh].primitives.map(p=>{
  let g=new T.BufferGeometry();g.setIndex(attribute(p.indices))
  for(let [k,to] of [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv'],['TEXCOORD_1','lightUv'],['COLOR_0','color'],['_BAKE','bake']])if(p.attributes[k]!==undefined)g.setAttribute(to,attribute(p.attributes[k]))
  let t=q.translation||[0,0,0],r=q.rotation||[0,0,0,1],c=q.scale||[1,1,1]
  return {name:q.name,material:js.materials[p.material].name,geometry:g,matrix:new T.Matrix4().compose(new T.Vector3(...t),new T.Quaternion(...r),new T.Vector3(...c))}
 }))
}
const WG_NOISE=`
 float wgH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float wgN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wgH(i),wgH(i+vec2(1.,0.)),f.x),mix(wgH(i+vec2(0.,1.)),wgH(i+vec2(1.,1.)),f.x),f.y);}
`
function wgMaterial(kind,mapped,yard){
 let key=[kind,mapped,yard].join();if(WG.mats[key])return WG.mats[key]
 const detail=kind!=='surface'&&kind!=='skylight',m=new T.MeshLambertMaterial({vertexColors:true,map:kind==='skylight'?null:WG.texs[detail?'detail':'surface'],side:kind==='cutout'||kind==='skylight'||kind==='glass'?T.DoubleSide:T.FrontSide})
 if(kind==='cutout')m.alphaTest=.46
 if(kind==='decal'||kind==='glass'||kind==='skylight'){m.transparent=true;m.depthWrite=false}
 if(kind==='decal'){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2}
 m.name='WG_'+kind+(mapped?'_map':'')+(yard?'_yard':'')
 m.customProgramCacheKey=()=>'wg:'+key // the variants differ only through this closure
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{wgLamp:WG.lamp,wgWind:scene.userData.breeze,wgSky:{value:scene.userData.clouds},wgStorm:frontSky?frontSky.storm:{value:0}});if(mapped)s.uniforms.wgLight={value:WG.texs.light}
  s.vertexShader=(mapped?'attribute vec2 lightUv;varying vec2 vLm;\n':'attribute vec4 bake;varying vec3 vBake;\n')+'uniform float wgWind;varying vec3 vW;varying vec3 vWN;\n'+s.vertexShader
   .replace('#include <uv_vertex>',s.vertexShader.includes('#include <uv_vertex>')?'#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv=vec2(uv.x*4.,uv.y);\n#endif':'')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vec4 wq=modelMatrix*vec4(position,1.);vW=wq.xyz;vWN=normalize(mat3(modelMatrix)*normal);'+(mapped?'vLm=lightUv;':'vBake=bake.rgb;'))
   .replace('#include <project_vertex>',kind==='cutout'?'float sway=(sin(wgWind*.8+vW.x*1.3+vW.z)+.5*sin(wgWind*2.1+vW.x*4.))*.012*min(1.,max(vW.y,.15)*2.);transformed.x+=sway/length(modelMatrix[0].xyz);\n#include <project_vertex>':'#include <project_vertex>')
  let f=(mapped?'varying vec2 vLm;uniform sampler2D wgLight;\n':'varying vec3 vBake;\n')+'uniform float wgLamp,wgStorm;uniform sampler2D wgSky;varying vec3 vW;varying vec3 vWN;\n'+WG_NOISE+s.fragmentShader
  f=f.replace('#include <lights_fragment_begin>',`
   vec3 wb=${mapped?'texture2D(wgLight,vLm).rgb':'vBake'};wb=1.6*wb*wb;
   vec3 wn=normalize(vWN)*(gl_FrontFacing||${kind==='cutout'}?1.:-1.);
   float shade=1.;
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
    DirectionalLightShadow ds=directionalLightShadows[0];
    shade=receiveShadow?getShadow(directionalShadowMap[0],ds.shadowMapSize,ds.shadowBias,ds.shadowRadius,vDirectionalShadowCoord[0]):1.;
   #endif
   #if NUM_DIR_LIGHTS>0
    vec3 sunL=inverseTransformDirection(directionalLights[0].direction,viewMatrix),sunC=directionalLights[0].color;
    float nl=dot(wn,sunL);${kind==='cutout'?'nl=.45+.4*abs(nl);':''}
    // two soft steps, as if the light had been laid in with a flat brush
    float lit=(.62*smoothstep(0.,.22,nl)+.38*smoothstep(.30,.75,nl))*shade;
    vec3 wsun=sunC*lit;
    vec3 wbounce=sunC*vec3(1.06,.93,.76)*wb.b;
   #else
    vec3 wsun=vec3(0.),wbounce=vec3(0.);
   #endif
   #if NUM_HEMI_LIGHTS>0
    vec3 whemi=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5+.5*wn.y)*vec3(.90,.98,1.10);
   #else
    vec3 whemi=vec3(1.);
   #endif
   float open=pow(max(wb.r,0.),.47);
   float brush=wgN(vW.xz*vec2(9.,9.)+vW.y*vec2(13.,7.)),grain=wgN(vW.xz*41.+vW.y*37.);
   vec3 wlamp=vec3(1.,.66,.33)*(sqrt(wb.g)*.85+wb.g*4.4)*wgLamp;
   vec3 wsum=wsun+whemi*open*(${yard?'1.02':'1.26'}+.10*(brush-.5))+wbounce*2.1+wlamp;
   reflectedLight.directDiffuse=diffuseColor.rgb*RECIPROCAL_PI*wsum*(.95+.10*grain);
  `).replace('#include <lights_fragment_maps>','').replace('#include <lights_fragment_end>','').replace('#include <aomap_fragment>','')
  // Reflections come from the painted sky that is on screen, not from a generic cube map.
  const sky=`vec3 eye=normalize(vW-cameraPosition),rr=reflect(eye,wn);vec2 suv=vec2(atan(rr.z,-rr.x)*.159155-.064,clamp(asin(clamp(rr.y,-1.,1.))*.6175+.03,.01,.99));vec3 skyc=mix(texture2D(wgSky,suv).rgb,vec3(.22,.30,.38),wgStorm*.75);`
  let end=''
  if(kind==='surface'&&yard&&mapped)end=sky+`
   float flatness=smoothstep(.97,.995,wn.y),pud=wgN(vW.xz*.55+3.)*.62+wgN(vW.xz*1.7)*.28+wgN(vW.xz*6.)*.10;
   float dry=smoothstep(.60,.68,pud),soak=max(dry*.75,wgStorm*smoothstep(.36,.60,pud))*flatness*smoothstep(.12,.45,wb.r);
   outgoingLight*=1.-.34*max(soak,wgStorm*flatness*smoothstep(.12,.4,wb.r)*.8);
   outgoingLight=mix(outgoingLight,skyc*.80,soak*(.20+.62*pow(1.-max(0.,-eye.y),3.)));`
  if(kind==='glass')end=sky+`
   float fres=.10+.75*pow(1.-abs(dot(eye,wn)),3.),dirt=diffuseColor.a;
   vec3 refl=skyc*(.55+.75*wgN(vW.xy*3.+vW.z));
   outgoingLight=mix(refl,outgoingLight*1.15,clamp(dirt*.9,0.,1.));diffuseColor.a=clamp(dirt*.62+fres*.75,0.,.94);`
  if(kind==='skylight')end=`outgoingLight=vec3(.60,.72,.62)*(hemisphereLights[0].skyColor*.34+directionalLights[0].color*.17)*(.82+.3*brush)*(1.-.28*step(.93,fract(vW.z*.9)));diffuseColor.a=.80;`
  if(kind==='lamp')end='outgoingLight=vec3(1.,.86,.58)*(1.1*wgLamp+.1);'
  s.fragmentShader=f.replace('#include <opaque_fragment>',end+'\n#include <opaque_fragment>')
 }
 return WG.mats[key]=m
}
// Things that other modules put inside the room (cargo on the racks) get the same indoor light.
function wgIndoor(g,k=.34){
 const map=new Map()
 g.traverse(o=>{if(!o.isMesh||o.material.isMeshBasicMaterial)return;let src=o.material;if(!map.has(src)){let m=src.clone();m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=vec3('+(k*.98).toFixed(3)+','+(k*.93).toFixed(3)+','+(k*.94).toFixed(3)+');\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'wgIndoor'+k;map.set(src,m)}o.material=map.get(src)})
}
function wgShafts(root){
 // Sun through the four plastic roof sheets. Fades with the sun and vanishes in a storm.
 const u={sunI:{value:1},t:scene.userData.breeze},L=V(30,-47,-19).normalize(),P=[],U=[],I=[]
 for(let [x,s] of WG_SKYLIGHTS)for(let k=0;k<3;k++){
  let off=(k-1)*.34,z0=-205+s*.35,z1=-205+s*4.7,b=P.length/3,q=[]
  for(let z of [z0,z1]){let y=4.92-Math.abs(z+205)*.244-.03,A=V(x+off,y,z);q.push(A,A.clone().addScaledVector(L,(y-.06)/-L.y))}
  for(let [j,p] of q.entries()){P.push(p.x,p.y,p.z);U.push(j>1?1:0,j%2)}
  I.push(b,b+1,b+2,b+2,b+1,b+3)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I)
 let m=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying vec2 v;varying vec3 w;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:'varying vec2 v;varying vec3 w;uniform float sunI,t;'+WG_NOISE+'void main(){float e=smoothstep(0.,.16,v.x)*smoothstep(1.,.84,v.x),band=.55+.45*wgN(vec2(v.x*9.,1.)),dust=wgN(w.xy*2.+vec2(t*.05,-t*.03));float a=e*band*(1.-v.y*.72)*(.6+.6*dust)*.12*sunI;gl_FragColor=vec4(vec3(1.,.88,.66)*a,a);}'}))

 // soft bloom around the two bulbs
 let c=document.createElement('canvas');c.width=c.height=64;let q=c.getContext('2d'),h=q.createRadialGradient(32,32,1,32,32,31);for(let k=0;k<=12;k++)h.addColorStop(k/12,'rgba(255,'+(226-60*k/12|0)+',130,'+((1-k/12)**3.4*.8).toFixed(3)+')');q.fillStyle=h;q.fillRect(0,0,64,64)
 let halo=new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55});for(let x of [11.2,14.6]){let s=new T.Sprite(halo);s.position.set(x,2.70,-204.4);s.scale.setScalar(1.15);root.add(s)}
 m.name='wg_light_shafts';m.renderOrder=3;m.frustumCulled=false;m.onBeforeRender=()=>{u.sunI.value=clamp((sun.intensity-.45)/1.8)};root.add(m)
}
function whitegrass(){
 const root=WG.root=group(scene);root.name='WhiteGrass'
 WG.ready=(async()=>{
  const names=['surface','detail','light'],[meshes,...tx]=await Promise.all([wgMeshes(),...names.map(n=>wgTexture(n,n!=='light'))]);names.forEach((n,i)=>WG.texs[n]=tx[i])
  for(let q of meshes){
   // wg_<zone>_<lod>_<kind>_<map|vtx>[_flat]
   let [,zone,lod,,mode,flat]=q.name.split('_'),kind=q.material.replace('WG_','').toLowerCase(),mapped=mode==='map',yard=zone==='out'
   let m=new T.Mesh(q.geometry,wgMaterial(kind,mapped,yard));m.name=q.name;m.applyMatrix4(q.matrix);m.position.add(V(15,0,-200))
   m.receiveShadow=true;m.castShadow=!flat&&!['glass','skylight','decal','lamp'].includes(kind)&&!(touch&&(lod==='detail'||kind==='cutout'))
   if(kind==='cutout'&&m.castShadow)m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:WG.texs.detailDepth||(WG.texs.detailDepth=(t=>{t.repeat.set(4,1);return t})(WG.texs.detail.clone())),alphaTest:.46,side:T.DoubleSide})
   let light=null,L=WG_ART.lite[q.name]
   if(L){let s=atob(L[1]),b=new Uint8Array(s.length),out=new Uint8Array(L[0]*4);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);WG_DECODER.decodeIndexBuffer(out,L[0],4,b)
    light=new T.BufferGeometry();for(let [k,a] of Object.entries(q.geometry.attributes))light.setAttribute(k,a);light.setIndex(new T.BufferAttribute(new Uint32Array(out.buffer),1))
    if(touch){m.geometry=light;light=null}
   }
   m.renderOrder=kind==='decal'?1:kind==='glass'||kind==='skylight'?2:0;WG.objects[q.name]=m
   if(zone==='film'||zone==='tape'){(zone==='film'?spare:tape).add(m);continue}
   if(lod==='detail'){ // hand tools, labels and tins are not worth drawing from the road
    let l=new T.LOD();l.position.set(15,1,-204);m.position.sub(l.position);l.addLevel(m,0);l.addLevel(new T.Object3D(),touch?24:42);root.add(l)
   }else if(light){ // from the road the building needs its silhouette, not its bolts
    let l=new T.LOD(),far=m.clone();far.geometry=light;l.position.set(15,1,zone==='out'?-194:-204);m.position.sub(l.position);far.position.sub(l.position);l.addLevel(m,0);l.addLevel(far,45);root.add(l)
   }else root.add(m)
  }
  wgShafts(root)
  if(typeof homeParts!=='undefined')for(let k of ['bed','locker','lamp'])if(homeParts[k])wgIndoor(homeParts[k])
  return true
 })().catch(e=>{WG.error=e;console.warn('White Grass art unavailable:',e.message)})
}
