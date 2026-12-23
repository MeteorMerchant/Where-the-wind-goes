/* 原野公路 / the road, the hills and everything that grows. Original Blender art, see art/landscape/.
   Positions, collision boxes and the shared random stream are those of land.js: rlPlan() makes the same draws in the same order,
   only the pictures differ. If the art cannot be decoded the procedural landscape of land.js is built instead.
   Nothing here decides the weather. It reads wetness, frontSky, sun and fog as weather.js and home.js leave them. */
const RL={ok:false,error:null,info:RL_ART.info,tex:{},geo:{},mats:{},pave:[],plan:null,root:null,trees:[],lods:[],grass:[],side:[],wet:{value:.32},rain:{value:0},time:{value:0},gust:{value:.5},eye:V(1e9,0,0),last:0}
const rlOld={ground,poles,ranges,summer,pavement,brushes}
/* ---------------------------------------- loading ---------------------------------------- */
async function rlImage(key,colour,size){
 const img=document.createElement('img'),t=new T.Texture(img);img.src=RL_ART.tex[key];await img.decode()
 if(touch&&size){let c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(img,0,0,size,size);t.image=c}
 t.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace;t.flipY=false;t.wrapS=T.RepeatWrapping;t.wrapT=colour?T.ClampToEdgeWrapping:T.RepeatWrapping;t.anisotropy=touch?2:8;t.needsUpdate=true;return RL.tex[key]=t
}
async function rlLoad(){
 const [meshes]=await Promise.all([wgMeshes(touch?RL_ART.lite:RL_ART.glb),rlImage('nature',true,1024),rlImage('road',true,512),rlImage('sprites',true),rlImage('grain',false,512),rlImage('tar',false,512)])
 RL.tex.nature.repeat.set(8,1) // U is stored as u/8
 const parts={}
 for(let q of meshes){let g=q.geometry,p=g.attributes.position,out=new Float32Array(p.count*3),v=V();for(let i=0;i<p.count;i++)v.fromBufferAttribute(p,i).applyMatrix4(q.matrix).toArray(out,i*3);g.setAttribute('position',new T.BufferAttribute(out,3));(parts[q.name]||(parts[q.name]=[])).push(g)}
 for(let [n,l] of Object.entries(parts))RL.geo[n]=n.startsWith('Terrain')?l[0]:rlJoin(l.map(g=>[g,null]))
 let h=RL.info.height,s=atob(h.cm),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);h.data=new Int16Array(b.buffer)
 if(!RL.geo.elm_a_0||!RL.geo.Terrain_0_2)throw Error('landscape mesh missing')
}
function rlHeight(x,z){
 let h=RL.info.height,u=clamp((x-h.x0)/h.step,0,h.nx-1.001),v=clamp((z-h.z0)/h.step,0,h.nz-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=(i,j)=>h.data[j*h.nx+i]
 return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b)/100-.019
}
// Merge placed modules: [geometry, matrix, tint]
function rlJoin(list){
 let n=0,m=0;for(let [g] of list){n+=g.attributes.position.count;m+=g.index.count}
 const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Uint8Array(n*4),I=new Uint32Array(m),v=V(),k=new T.Matrix3();let a=0,b=0
 for(let [g,M,tint] of list){
  let {position:p,normal:q,uv:u,color:c}=g.attributes,cs=p.count;if(M)k.getNormalMatrix(M)
  for(let i=0;i<cs;i++){
   v.fromBufferAttribute(p,i);if(M)v.applyMatrix4(M);v.toArray(P,(a+i)*3);v.fromBufferAttribute(q,i);if(M)v.applyMatrix3(k);v.normalize().toArray(N,(a+i)*3)
   U[(a+i)*2]=u.getX(i);U[(a+i)*2+1]=u.getY(i);for(let j=0;j<4;j++)C[(a+i)*4+j]=min(255,c.getComponent(i,j)*255*(tint&&j<3?tint[j]:1))
  }
  for(let i=0;i<g.index.count;i++)I[b+i]=g.index.getX(i)+a;a+=cs;b+=g.index.count
 }
 let o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,3));o.setAttribute('uv',new T.BufferAttribute(U,2));o.setAttribute('color',new T.BufferAttribute(C,4,true));o.setIndex(new T.BufferAttribute(I,1));return o
}
/* ---------------------------------------- materials ---------------------------------------- */
const RL_COMMON=`
 uniform sampler2D rlGrain,rlTar,rlSky;uniform float rlWet,rlRain,rlTime,rlStorm;varying vec3 vRl,vRn;
`+WG_NOISE+`
 float rlStep(float n){return .56*smoothstep(-.02,.26,n)+.44*smoothstep(.26,.80,n);}
 float rlCloud(vec2 p){float n=wgN(p*.0075+vec2(rlTime*.018,rlTime*.007))*.65+wgN(p*.021+vec2(rlTime*.03,2.))*.35;return mix(1.,mix(.70,1.,smoothstep(.34,.56,n)),1.-rlStorm);}
 vec3 rlAir(vec3 r){vec2 u=vec2(atan(r.z,-r.x)*.159155-.064,clamp(asin(clamp(r.y,-1.,1.))*.6175+.03,.01,.99));return mix(texture2D(rlSky,u).rgb,mix(vec3(.34,.42,.48),vec3(.56,.63,.67),smoothstep(0.,.5,r.y)),min(1.,rlStorm*2.2));}
 vec3 rlRamp(vec3 a,vec3 b,vec3 c,float t){return t<.5?mix(a,b,smoothstep(.12,.5,t)):mix(b,c,smoothstep(.5,.88,t));}
 // how deep a hollow of the carriageway is: broad sag, worn wheel tracks, the lip of the verge. m = metres across, along
 float rlPool(vec2 m){float big=texture2D(rlTar,vec2(m.x*.035+.2,m.y/37.)).b*.62+texture2D(rlTar,m/9.3+.4).b*.24+texture2D(rlTar,m/2.1).b*.05,ax=abs(m.x),rut=exp(-pow((ax-1.33)/.34,2.))+exp(-pow((ax-3.04)/.34,2.)),lip=smoothstep(3.2,4.2,ax);return big+.075*rut+.11*lip;}
 float rlWater(vec2 m){float level=mix(.84,.625,smoothstep(0.,1.,rlWet));return smoothstep(level,level+.055,rlPool(m));}
 // rings of falling rain: xy = slope of the water
 vec2 rlRings(vec2 p){vec2 o=vec2(0.);for(int k=0;k<2;k++){vec2 g=p*(k==0?3.1:4.7)+float(k)*5.3,i=floor(g),f=fract(g)-.5;float h=wgH(i),t=fract(rlTime*1.25+h);f-=(vec2(wgH(i+1.7),wgH(i+9.1))-.5)*.5;float d=length(f),w=sin((d-t*.46)*46.)*exp(-pow((d-t*.46)*13.,2.))*(1.-t)*step(1.-rlRain,wgH(i+4.4));o+=f/max(d,.01)*w;}return o;}
`
const RL_HAZE=`
 {float dist=length(vRl-cameraPosition),thick=max(fogDensity-.0054,0.);float haze=1.-exp(-dist*.00135-pow(dist*thick*1.05,2.));float up=smoothstep(6.,95.,vRl.y);haze=min(haze*mix(1.,.82,up*(1.-rlStorm)),mix(RL_CAP,.86,up));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,vec3(.44,.51,.56),up*rlStorm*.55)*RL_TONE,haze);}
`
function rlUniforms(s){Object.assign(s.uniforms,{rlGrain:{value:RL.tex.grain},rlTar:{value:RL.tex.tar},rlSky:{value:scene.userData.clouds},rlWet:RL.wet,rlRain:RL.rain,rlTime:RL.time,rlStorm:frontSky?frontSky.storm:{value:0},rlWind:scene.userData.breeze,rlGust:RL.gust})}
// Shared set-up: flat washes of sun, soft cloud shadow, one haze for near and far.
function rlArm(m,key,{pars='',vertex='',normal='',colour='',ambient='1.',nl='n',end='',vary='',flip=true,cap='.985',tone='1.'}){
 m.name='RL_'+key;m.customProgramCacheKey=()=>'rl:'+key
 m.onBeforeCompile=s=>{
  rlUniforms(s)
  s.vertexShader='uniform float rlWind,rlGust;varying vec3 vRl,vRn;\n'+vary+pars+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+normal).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex+`
   {vec4 q=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    q=instanceMatrix*q;
   #endif
   vRl=(modelMatrix*q).xyz;vec3 qn=objectNormal;
   #ifdef USE_INSTANCING
    qn=mat3(instanceMatrix)*qn;
   #endif
   vRn=normalize(mat3(modelMatrix)*qn);}`)
  let f=RL_COMMON+vary+s.fragmentShader
  f=f.replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace(/saturate\(\s*dot\(\s*geometryNormal,\s*directLight\.direction\s*\)\s*\)/,'rlLit(dot(geometryNormal,directLight.direction))').replace('varying vec3 vViewPosition;','varying vec3 vViewPosition;\n float rlLit(float n){return rlStep('+nl+')*rlCloud(vRl.xz);}'))
  if(!flip)f=f.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g,''))
  f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+colour).replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n irradiance*='+ambient+';').replace('#include <opaque_fragment>',end+'\n#include <opaque_fragment>').replace('#include <fog_fragment>',RL_HAZE.replace('RL_CAP',cap).replace('RL_TONE',tone))
  s.fragmentShader=f
 }
 return m
}
// Cut-outs keep their mass in the distance: alpha is lifted with the mip level before the test.
const RL_CUT=size=>`{vec2 px=vMapUv*vec2(${size});float mip=max(0.,.5*log2(max(dot(dFdx(px),dFdx(px)),dot(dFdy(px),dFdy(px)))));diffuseColor.a*=1.+mip*.24;}
 if(diffuseColor.a<.42)discard;`
function rlMaterial(kind){
 if(RL.mats[kind])return RL.mats[kind];let m
 if(kind==='nature')m=rlArm(new T.MeshLambertMaterial({map:RL.tex.nature,vertexColors:true,side:T.DoubleSide}),kind,{flip:false,cap:'.92',tone:'(1.-.20*rlStorm)',
  vertex:`{vec3 w=(modelMatrix*vec4(position,1.)).xyz;
   #ifdef USE_INSTANCING
    w=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
   #endif
   float k=color.a*color.a*rlGust;transformed.x+=k*(.13*sin(rlWind*.75+w.x*.35+w.z*.22)+.05*sin(rlWind*2.3+w.x*1.7+w.y));transformed.y+=k*.045*sin(rlWind*1.9+w.z*1.3+w.x);}`,
  colour:'diffuseColor.a=sampledDiffuseColor.a;'+RL_CUT('2048.')+`diffuseColor.a=1.;`,nl:'mix(n,n*.72+.24,smoothstep(.28,.34,vColor.a))',ambient:'(1.14+.10*(wgN(vRl.xz*7.+vRl.y*vec2(9.,5.))-.5))',
  end:`outgoingLight*=1.-.20*rlWet*(1.-.5*smoothstep(.28,.34,vColor.a));`})
 if(kind==='grass')m=rlArm(new T.MeshLambertMaterial({map:RL.tex.nature,side:T.DoubleSide}),kind,{flip:false,vary:'varying vec4 vTuft;\n',
  pars:'attribute vec4 iPos,iDim;attribute vec3 iCol;uniform vec4 rlRect[12];\n',
  normal:'float ga=iPos.w+position.z;objectNormal=normalize(vec3(cos(ga)*position.x*1.1,1.,sin(ga)*position.x*1.1));',
  vertex:`{float v=position.y,sw=v*v;transformed=vec3(cos(ga)*position.x*iDim.x,v*iDim.y,sin(ga)*position.x*iDim.x);
   float gust=sin(iPos.x*.16+iPos.z*.21+rlWind*.62)*.5+.5;transformed.xz+=vec2(iDim.w,iDim.w*.4)*sw;
   transformed.x+=sw*iDim.y*rlGust*(.20*sin(iPos.x*.56+iPos.z*.81+rlWind)+.10*sin(iPos.z*1.71+rlWind*.75)+.34*gust);transformed.y-=sw*iDim.y*rlGust*.10*gust;transformed+=iPos.xyz;
   vec4 r=rlRect[int(iDim.z+.5)];vMapUv=vec2(r.x+uv.x*r.z,r.y+uv.y*r.w);vTuft=vec4(iCol,v);}`,
  colour:RL_CUT('2048.')+`if(vTuft.a<.04+.20*wgN(vec2(vMapUv.x*260.,vTuft.r*40.)))discard;diffuseColor=vec4(diffuseColor.rgb*vTuft.rgb*mix(.70,1.28,smoothstep(.05,.75,vTuft.a)),1.);diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,1.10));`,nl:'n*.80+.16',
  end:'outgoingLight*=1.-.17*rlWet;'})
 if(kind==='sprite')m=rlArm(new T.MeshLambertMaterial({map:RL.tex.sprites,side:T.DoubleSide}),kind,{flip:false,cap:'.92',tone:'(1.-.20*rlStorm)',vary:'varying vec3 vShade;\n',pars:'attribute vec4 sPos,sCell;\n',
  normal:'vec3 sEye=normalize(vec3(cameraPosition.x-sPos.x,0.,cameraPosition.z-sPos.z)),sR=vec3(sEye.z,0.,-sEye.x);objectNormal=normalize(sR*position.x*1.5+vec3(0.,(uv.y-.45)*1.5+.25,0.)+sEye*.55);',
  vertex:'transformed=sPos.xyz+sR*position.x*sPos.w+vec3(0.,position.y*sPos.w,0.);vMapUv=vec2(sCell.x+(sCell.w>.5?1.-uv.x:uv.x)*.25,sCell.y+(1.-uv.y)*.5);vShade=vec3(sCell.z);',
  colour:RL_CUT('vec2(1024.,512.)').replace('vec2(vec2(1024.,512.))','vec2(1024.,512.)')+'diffuseColor=vec4(diffuseColor.rgb*vShade*1.12,1.);',nl:'n*.72+.24',end:'outgoingLight*=1.-.17*rlWet;'})
 if(kind==='terrain')m=rlArm(new T.MeshLambertMaterial({vertexColors:true}),kind,{vary:'varying vec4 vB;\n',pars:'attribute vec4 bake;\n',vertex:'vB=bake;',nl:'mix(n,vB.r,.80)',ambient:'mix(.52,1.16,vB.g)',
  colour:`{vec2 p=vRl.xz;float far=smoothstep(30.,190.,length(vRl-cameraPosition)),hill=smoothstep(3.,16.,vRl.y),n1=wgN(p*.09),n2=wgN(p*.31+7.);
   // turf in two scales, turned against each other so that no tile shows
   float t1=texture2D(rlGrain,p*.21).r,t2=texture2D(rlGrain,mat2(.8,-.6,.6,.8)*p*.067+.3).r,t3=texture2D(rlGrain,p*.017+vec2(vRl.y*.02)).r,turf=mix(mix(t1,t2,.45),t3,far*.8);
   vec3 c=diffuseColor.rgb,warm=vec3(1.12,1.03,.72),cool=vec3(.70,.86,.74);
   float near=1.-far;c=mix(c,vec3(dot(c,vec3(.33))),.10);c*=mix(cool,warm,clamp(turf*.95+(n1-.5)*.6,0.,1.))*mix(.62+.70*turf,.22+1.02*turf*turf+.16*n2,near);
   float bare=smoothstep(.66,.84,n1*.6+n2*.4+.18*(turf-.5))*(1.-hill)*.75;float g=texture2D(rlGrain,p*.33).g;c=mix(c,rlRamp(vec3(.105,.075,.05),vec3(.27,.20,.125),vec3(.50,.40,.26),g),bare);
   vec2 q=vec2(vRl.x*.7+vRl.z*.7,vRl.y*1.25+.12*(vRl.x-vRl.z));float r1=texture2D(rlGrain,q*.050).b,r2=texture2D(rlGrain,q*.0135+.2).b,rr=r1*.5+r2*.5;
   vec3 rk=vColor.rgb*rlRamp(vec3(.42,.40,.56),vec3(.92,.88,.92),vec3(1.70,1.46,1.16),rr);c=mix(c,rk,smoothstep(.25,.62,vB.a+.35*(rr-.5)));
   c=mix(c,vec3(.80,.83,.88)*(.84+.25*r2),smoothstep(.32,.60,vB.b+.35*(rr-.5)));diffuseColor.rgb=c*1.10;}`,
  end:'outgoingLight*=1.-.24*rlWet*(1.-smoothstep(.3,.7,vB.b));'})
 if(kind==='verge')m=rlArm(new T.MeshLambertMaterial({}),kind,{vary:'varying vec3 vM;\n',pars:'attribute vec3 road;\n',vertex:'vM=road;',
  colour:`float gv=texture2D(rlGrain,vRl.xz*.37).g,gb=texture2D(rlTar,vRl.xz*.13).b,gn=wgN(vRl.xz*3.1),gt=texture2D(rlGrain,vRl.xz*.23).r;
   {float inner=smoothstep(0.,.30,vM.x),cut=vM.x*3.2+(gb-.5)*1.5+(gn-.5)*.7+(gv-.5)*.5;if(cut<.38)discard;float o=(1.-vM.x)*2.6+(gb-.5)*1.3+(gn-.5)*.9+(gt-.5)*.8;if(o<.42)discard;
   vec3 c=rlRamp(vec3(.085,.068,.055),vec3(.25,.195,.135),vec3(.56,.47,.34),gv*.9+.1*gn);c=mix(c,rlRamp(vec3(.05,.075,.03),vec3(.16,.19,.06),vec3(.38,.37,.13),gt),smoothstep(.40,.72,vM.x+(gb-.5)*.7+(gn-.5)*.3));c*=mix(.72,1.,smoothstep(.38,.62,cut));diffuseColor.rgb=c;}`,
  end:`{float w=smoothstep(mix(.90,.60,rlWet),mix(.94,.68,rlWet),gb*.8+.2*gn);vec3 e=normalize(vRl-cameraPosition);outgoingLight*=1.-.34*rlWet;outgoingLight=mix(outgoingLight,rlAir(reflect(e,vec3(0.,1.,0.)))*.8,w*(.14+.62*pow(1.-abs(e.y),4.)));}`})
 if(kind==='decal')m=rlArm(new T.MeshLambertMaterial({map:RL.tex.road,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),kind,{vary:'varying vec3 vM;\n',pars:'attribute vec3 road;\n',vertex:'vM=road;',
  end:`{float w=rlWater(vM.xy);vec3 e=normalize(vRl-cameraPosition);outgoingLight*=1.-.30*rlWet;
   float cup=vM.z*smoothstep(.12,.45,rlWet)*smoothstep(.75,1.,diffuseColor.a);vec2 r=rlRings(vRl.xz)*.10*rlRain;outgoingLight=mix(outgoingLight,rlAir(reflect(e,normalize(vec3(r.x,1.,r.y))))*.85,cup*(.25+.6*pow(1.-abs(e.y),3.)));diffuseColor.a*=1.-.80*w*(1.-cup);}`})
 return RL.mats[kind]=m
}
// The road keeps its strips and its metre-true UVs (u across, v = metres/30). The markings stay where the old canvas had them.
function rlPavement(m){
 m.map=RL.tex.tar;m.side=T.DoubleSide;m.color.set(0xffffff)
 rlArm(m,'road',{vary:'varying vec2 vRoad;\n',vertex:'vRoad=vec2((uv.x-.5)*8.94,uv.y*30.);',
  colour:`vec2 rm=vRoad;float ra=abs(rm.x);
  {vec3 a=texture2D(rlTar,rm/2.9).rgb,b=texture2D(rlTar,mat2(.6,.8,-.8,.6)*rm/6.7+.31).rgb,z=texture2D(rlTar,rm/vec2(19.,43.)).rgb;float agg=mix(a.r,b.r,.40),track=exp(-pow((ra-1.33)/.36,2.))+exp(-pow((ra-3.04)/.36,2.));
   float t=agg*.86+(z.b-.5)*.42+.10-.10*track;vec3 c=rlRamp(vec3(.046,.047,.066),vec3(.118,.116,.142),vec3(.285,.265,.255),t);
   c=mix(c,c*vec3(1.16,1.06,.90),smoothstep(.45,.8,b.b)*.6);
   // one lane was relaid long ago; its joint wanders beside the centre line
   float joint=rm.x-.42-.10*sin(rm.y*.35)-.05*sin(rm.y*1.1);c*=mix(1.,.90,smoothstep(-.03,.03,joint));c=mix(c,vec3(.03,.03,.042),.75*smoothstep(.030,.012,abs(joint))*smoothstep(.30,.42,b.g));
   // paint: worn by tyres, flaked by frost, never the same twice
   float w=a.g*.55+b.g*.45,old=w+(z.b-.5)*.75+.16*track,s=mod(rm.y,10.),mark=0.;
   float edge=smoothstep(.066,.052,abs(ra-3.785+.012*sin(rm.y*.7)));float dash=smoothstep(.076,.060,abs(rm.x))*smoothstep(4.08,4.16,s+.06*(a.g-.5))*smoothstep(7.79,7.71,s+.06*(b.g-.5));
   mark=max(edge*smoothstep(.70,.56,old),dash*smoothstep(.82,.66,old));float ghost=(edge+dash)*.16;
   c=mix(c,vec3(.52,.49,.42),ghost);c=mix(c,vec3(.80,.73,.58)*(.72+.45*agg),mark*.92);
   // the margin breaks up into gravel
   float rim=smoothstep(3.95,4.47,ra+.55*(a.g-.5)+.35*(b.b-.5));vec3 gr=rlRamp(vec3(.07,.058,.05),vec3(.22,.18,.135),vec3(.50,.43,.33),texture2D(rlGrain,rm*.37).g);c=mix(c,gr,rim*smoothstep(.35,.6,agg+rim*.4));diffuseColor.rgb=c;}`,
  end:`{float w=rlWater(rm),damp=rlWet*(1.-w);vec3 e=normalize(vRl-cameraPosition);float g=1.-abs(e.y);outgoingLight*=1.-.36*damp-.42*w;
   vec2 r=rlRings(vRl.xz)*.16*rlRain+(vec2(wgN(vRl.xz*2.+rlTime*.6),wgN(vRl.zx*2.-rlTime*.5))-.5)*.02;vec3 sky=rlAir(reflect(e,normalize(vec3(r.x,1.,r.y))));
   outgoingLight=mix(outgoingLight,sky*.86,w*(.16+.72*pow(g,3.5))+damp*(.05+.62*pow(g,5.)));outgoingLight+=w*rlRain*max(0.,r.x+r.y)*.9*vec3(.5,.56,.6);}`})
 // the shared texture only switches USE_MAP on; colour comes from the layers above
 const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','')};m.needsUpdate=true
}
/* ---------------------------------------- the same draws as land.js ---------------------------------------- */
function rlPlan(){
 const P={trees:[],tufts:[],posts:[],snags:[]},burn=n=>{while(n--)rnd()}
 burn(46*(2+88*5));burn(85*3);burn(85*3+38*2) // the three painted brushes
 for(let i=0;i<144;i++){
  let z=rnd()*372-307,x=route(-z)+(rnd()<.5?-1:1)*(17+rnd()*75)
  if(x>0&&x<36&&z<-157&&z>-232||noise(x*.044,z*.035)<.33)continue
  let h=3+rnd()*8;if(abs(x)<30)obstacles.push([x-.4,x+.4,z-.4,z+.4])
  let dead=i%5===1||i%11===3,spread=.6+1.25*rnd();burn(14+(dead?0:21));P.trees.push({x,z,h,dead,spread,i})
 }
 for(let i=0;i<(touch?12400:24300);i++){
  let z=rnd()*312-263,side=rnd()<.5?-1:1,dist=4.95+Math.pow(rnd(),1.83)*48,x=route(-z)+side*dist
  if(abs(x)<6.38&&z> -5.75&&z<13)continue
  if(x>2&&x<25.5&&z<-172.6&&z>-215.6)continue
  let n=noise(x*.18,z*.15),h=(.37+rnd()*.69)*(.51+.87*n)*(.63+.37*ease((dist-4.43)/.73)),shade=rnd(),flower=rnd()<.11&&dist<11,w=1.13+rnd()*.88
  P.tufts.push([x,z,w,h,rnd()*PI,n,shade,flower?1:0,dist])
 }
 for(let i=0;i<280;i++){let z=-172.8-rnd()*40,x=24.68+rnd()*1.64;if(i%2){x=5.3+rnd()*18;z=-199.46+rnd()*1.2;if(x>10&&x<15.6)continue}let h=.15+rnd()*.57;P.tufts.push([x,z,.64,h,rnd()*PI,.4,.5,2,9])}
 for(let i=0;i<72;i++){let z=-68-i*1.38,x=route(-z)+7.35;if(z<-154)break;P.posts.push([x,z,i]);obstacles.push([x-.31,x+.31,z-.31,z+.31])}
 for(let i=0;i<23;i++){let z=-9-i*6.5+3*sin(i*7),x=route(-z)+(i%5<3?1:-1)*(8.5+11*rnd()),y=.45+rnd()*1.28;P.snags.push([x,z,y]);obstacles.push([x-.38,x+.53,z-.4,z+.4])}
 return P
}
function rlDice(s){return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}} // private stream for everything new
/* ---------------------------------------- grass ---------------------------------------- */
const RL_TUFTS=['g_long','g_gold','g_straw','g_lush','g_oat','g_turf','g_daisy','g_vetch','g_broom','g_reed','w_dock','w_thistle']
function rlTuftShape(cards,rows){
 let P=[],U=[],I=[],N=[];for(let c=0;c<cards;c++)for(let j=0;j<=rows;j++)for(let i=0;i<2;i++){P.push(i-.5,j/rows,c*PI/cards);U.push(i,1-j/rows);N.push(0,1,0)}
 for(let c=0;c<cards;c++)for(let j=0;j<rows;j++){let b=(c*(rows+1)+j)*2;I.push(b,b+1,b+2,b+2,b+1,b+3)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g
}
function rlField(list,name){ // list: [x,y,z,yaw, w,h,kind,bend, r,g,b]
 const near=rlTuftShape(touch?2:3,2),far=rlTuftShape(2,1),cells=new Map(),m=rlMaterial('grass')
 if(!m.userData.rects){let [W,H]=RL.info.atlas.size,q=RL_TUFTS.map(n=>{let r=RL.info.atlas.rects[n];return new T.Vector4((r[0]+1)/W,(r[1]+1)/H,(r[2]-2)/W,(r[3]-2)/H)});m.userData.rects=q;const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.uniforms.rlRect={value:q}}}
 for(let q of list){let k=Math.floor(q[2]/44)+'';if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)}
 for(let [k,l] of cells){
  let n=l.length,A=new Float32Array(n*4),B=new Float32Array(n*4),C=new Uint8Array(n*3),box=new T.Box3()
  l.forEach((q,i)=>{A.set(q.slice(0,4),i*4);B.set(q.slice(4,8),i*4);for(let j=0;j<3;j++)C[i*3+j]=clamp(q[8+j])*255;box.expandByPoint(V(q[0]-1,q[1]-.1,q[2]-1));box.expandByPoint(V(q[0]+1,q[1]+1.6,q[2]+1))})
  let sphere=box.getBoundingSphere(new T.Sphere()),at=[['iPos',new T.InstancedBufferAttribute(A,4)],['iDim',new T.InstancedBufferAttribute(B,4)],['iCol',new T.InstancedBufferAttribute(C,3,true)]]
  let [g0,g1]=[near,far].map(b=>{let g=new T.InstancedBufferGeometry();g.index=b.index;for(let a of ['position','normal','uv'])g.setAttribute(a,b.attributes[a]);for(let [a,d] of at)g.setAttribute(a,d);g.instanceCount=n;g.boundingSphere=sphere;return g})
  let o=new T.Mesh(g1,m);o.name='RL_grass_'+name+k;o.receiveShadow=true;o.castShadow=false;RL.root.add(o);RL.grass.push({o,g0,g1,c:sphere.center,r:sphere.radius})
 }
}
function rlTuft(x,z,w,h,yaw,n,shade,flower,dist,r){
 // drier on the open ground, lusher in the hollows that hold water
 let dry=noise(x*.031+9,z*.027+4),patch=noise(x*.09+31,z*.08),kind
 if(flower===1)kind=patch<.38?7:patch<.62?6:8
 else if(flower===2)kind=r()<.5?5:3
 else kind=dry<.40?(r()<.55?3:0):dry<.60?(r()<.62?0:r()<.5?1:4):(r()<.34?1:r()<.5?2:r()<.4?4:0)
 let t=new T.Color(0xa9cfa8).lerp(new T.Color(0xfff3dc),clamp(n*1.3)).multiplyScalar(.74+.30*shade),low=kind===5||kind>=6&&kind<=8
 return [x,rlHeight(x,z)-.05-.10*h,z,yaw,w*(low?.80:.84)+.10,h*(low?1.10:1.28)+.06,kind,(r()-.35)*.22*h*2,t.r,t.g,t.b]
}
function rlMeadow(){
 const r=rlDice(4711),L=[];for(let q of RL.plan.tufts)L.push(rlTuft(...q,r))
 // short turf and weeds close the verge, where the road shows the ground
 for(let i=0;i<(touch?2600:7600);i++){
  let z=r()*318-268,s=r()<.5?-1:1,dist=5.0+r()**1.5*11,x=route(-z)+s*dist;if(abs(x)<6.6&&z>-6&&z<13.4||x>2&&x<26&&z<-172&&z>-216.4)continue
  let k=r(),n=noise(x*.2,z*.2),kind=k<.80?5:k<.90?10:11,t=new T.Color(0xc4cf86).lerp(new T.Color(0xfff0b8),n).multiplyScalar(.95+.25*r()),h=kind===5?.20+.24*r():.24+.26*r()
  L.push([x,rlHeight(x,z)-.05,z,r()*PI,kind===5?.42+r()*.45:h*1.25,h,kind,0,t.r,t.g,t.b])
 }
 rlField(L,'a')
}
// regions.js plants the far branches with brushes(); hand it the same interface and turn its dabs into the new plants.
function rlBrushes(leaves,flowers=false){
 rlOld.brushes(leaves,flowers) // keeps the random stream in step
 const r=rlDice(leaves?91:flowers?92:93),L=[]
 return {dab(x,y,z,w,h,a,c){L.push([x,y,z,w,h,a,c])},finish(){
  if(leaves){let g=[];for(let [x,y,z,w,h,a,c] of L){let q=['sage','bramble','thicket'][Math.floor(r()*3)];g.push([RL.geo[q],new T.Matrix4().compose(V(x,y-.1,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),a),V(w*.42,h*.62,w*.42)),[min(1,c.r*1.5),min(1,c.g*1.5),min(1,c.b*1.5)]])}if(g.length)rlSolid(rlJoin(g),'crowns');return}
  rlField(L.map(([x,y,z,w,h,a,c])=>{let q=rlTuft(x,z,w,h,a,noise(x*.18,z*.15),r(),flowers&&r()<.07?1:0,20,r);if(!flowers&&r()<.7)q[6]=9;return q}),flowers?'b':'c')
 }}
}
/* ---------------------------------------- trees ---------------------------------------- */
const RL_KINDS=['elm_a','elm_b','poplar','amber','willow','dead_a','dead_b','dead_c']
function rlTrees(){
 const up=V(0,1,0),M=new T.Matrix4()
 for(let t of RL.plan.trees){
  let r=rlDice(t.i*7919+13),grove=noise(t.x*.021+3,t.z*.019+8),k=t.dead?5+Math.floor(r()*3):t.i%4===0?3:grove<.36?4:grove<.54?(r()<.6?2:0):r()<.5?0:1
  let name=RL_KINDS[k],s=t.h/RL.info.sprites[name].height*(k===2?1.12:1.04),y=rlHeight(t.x,t.z)-.06
  t.k=k;t.m=new T.Matrix4().compose(V(t.x,y,t.z),new T.Quaternion().setFromAxisAngle(up,r()*PI*2),V(s*(.88+.16*t.spread),s,s*(.88+.16*t.spread)));t.y=y;t.s=s
  let v=.86+.20*r();t.c=new T.Color(v*(.96+.08*r()),v,v*(.94+.08*r()));t.flip=r()<.5?1:0;t.shade=v
 }
 RL_KINDS.forEach((n,k)=>{let same=RL.plan.trees.filter(t=>t.k===k);RL.lods[k]=[0,1].map(l=>{let m=new T.InstancedMesh(RL.geo[n+'_'+l],rlMaterial('nature'),max(1,same.length));m.name='RL_'+n+'_'+l;m.frustumCulled=false;m.castShadow=l===0;m.receiveShadow=l===0;m.count=0;m.visible=false;if(l===0)m.customDepthMaterial=rlDepth();RL.root.add(m);return m})})
 RL.far=rlSprites(RL.plan.trees.length,'trees')
 // woods on the far slopes: sprites only
 let sites=RL.info.sites.filter((_,i)=>!touch||i%2===0),r=rlDice(77),S=rlSprites(sites.length,'woods')
 sites.forEach(([x,z,y],i)=>{let k=[0,1,4,0,3,1,2,5][Math.floor(r()*8)];rlSprite(S,i,k,x,y-.3,z,(6+5*r())/RL.info.sprites[RL_KINDS[k]].height,.62+.22*r(),r()<.5?1:0)});S.count(sites.length)
}
let rlDepthMat=null
function rlDepth(){if(!rlDepthMat)rlDepthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:RL.tex.nature,alphaTest:.42,side:T.DoubleSide});return rlDepthMat}
function rlSprites(n,name){
 let g=new T.InstancedBufferGeometry(),A=new T.InstancedBufferAttribute(new Float32Array(max(1,n)*4),4),B=new T.InstancedBufferAttribute(new Float32Array(max(1,n)*4),4)
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));g.setIndex([0,1,2,2,1,3]);g.setAttribute('sPos',A);g.setAttribute('sCell',B)
 let m=new T.Mesh(g,rlMaterial('sprite'));m.name='RL_'+name;m.frustumCulled=false;m.castShadow=m.receiveShadow=false;RL.root.add(m);return {m,A,B,count(c){g.instanceCount=c;m.visible=c>0;A.needsUpdate=B.needsUpdate=true}}
}
function rlSprite(S,i,k,x,y,z,s,shade,flip){let q=RL.info.sprites[RL_KINDS[k]];S.A.setXYZW(i,x,y,z,q.size*s);S.B.setXYZW(i,q.cell[0],q.cell[1],shade,flip)}
// Full trees near the camera, light ones in the middle distance, sprites beyond.
function rlSort(p){
 let [a,b]=touch?[20,62]:[36,100],n=RL.lods.map(()=>[0,0]),f=0
 for(let t of RL.plan.trees){let e=Math.hypot(t.x-p.x,t.z-p.z),l=e<a?0:e<b?1:2;if(l===2){rlSprite(RL.far,f++,t.k,t.x,t.y,t.z,t.s,t.shade,t.flip);continue}let m=RL.lods[t.k][l],i=n[t.k][l]++;m.setMatrixAt(i,t.m);m.setColorAt(i,t.c)}
 RL.lods.forEach((q,k)=>q.forEach((m,l)=>{m.count=n[k][l];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}));RL.far.count(f)
 for(let q of RL.grass){let e=Math.hypot(q.c.x-p.x,q.c.z-p.z)-q.r;q.o.geometry=e<(touch?2:5)?q.g0:q.g1}
 for(let [m,a,b] of RL.side)m.castShadow=p.z>a-26&&p.z<b+26 // the shadow map only covers 27 m around the car
}
/* ---------------------------------------- stones, bushes, roadside ---------------------------------------- */
function rlSolid(g,name,shadow=true){let m=new T.Mesh(g,rlMaterial('nature'));m.name='RL_'+name;m.castShadow=shadow;m.receiveShadow=true;if(shadow)m.customDepthMaterial=rlDepth();RL.root.add(m);return m}
function rlRoadside(){
 const cells=new Map(),r=rlDice(20261),Q=new T.Quaternion(),E=new T.Euler(),free=(x,z,d)=>!obstacles.some(([l,h,a,b])=>x>l-d&&x<h+d&&z>a-d&&z<b+d)
 const put=(name,x,z,{y,yaw=0,s=1,sy,sz,lean=0,roll=0,tint}={})=>{let k=Math.floor(z/56);if(!cells.has(k))cells.set(k,[]);s=[].concat(s);cells.get(k).push([RL.geo[name],new T.Matrix4().compose(V(x,y??rlHeight(x,z)+.0,z),Q.setFromEuler(E.set(lean,yaw,roll,'YXZ')).clone(),V(s[0],sy??s[0],sz??s[0])),tint])}
 const yard=(x,z)=>x>2.5&&x<27&&z<-170&&z>-218||abs(x)<7&&z>-7&&z<14.5||abs(x-6)<8&&z<-289&&z>-309
 // poles and wires, as before one every 28 m
 const wire=[]
 for(let d=-24,k=0;d<300;d+=28,k++){
  let x=route(d)-6,nx=route(d+28)-6;put(d%56===4?'pole_tx':'pole',x,-d,{y:0,lean:.012*sin(k*5),roll:.016*sin(k*3)})
  for(let j of [-1,0,1]){
   let snapped=k===5&&j===1||k===8&&j===-1
   wire.push(snapped?[[x+j,7.57,-d],[x+j+.1,5.9,-d-1.2],[x+j+.35,2.6,-d-2.0],[x+j+.2,.25,-d-2.9],[x+j-.5,.04,-d-4.4],[x+j-.2,.04,-d-6.2]]:Array.from({length:11},(_,i)=>{let t=i/10;return [mix(x,nx,t)+j,7.57-1.04*sin(t*PI),-d-t*28]}))}
 }
 {let P=[],N=[],U=[],C=[],I=[],s=RL.info.atlas.strips.iron,v=(s[0]+s[1]*.5)/RL.info.atlas.size[1]
  for(let w of wire){let b=P.length/3;w.forEach((q,i)=>{for(let k=0;k<3;k++){let a=k*2.094;P.push(q[0]+.017*cos(a),q[1]+.017*sin(a),q[2]);N.push(cos(a),sin(a),0);U.push(.01*i,v);C.push(150,150,160,0)}if(i)for(let k=0;k<3;k++){let a=b+(i-1)*3+k,c=b+(i-1)*3+(k+1)%3;I.push(a,c,a+3,a+3,c,c+3)}})}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),4,true));g.setIndex(I);rlSolid(g,'wires',false)}
 for(let i=0;i<33;i++){let z=-i*9.7,x=route(-z)-4.81;put(i%7===4?'marker_b':'marker',x,z,{y:-.02,yaw:.12*sin(i*3),lean:.07*sin(i*5),roll:.09*sin(i*2.3)})}
 for(let [x,z,i] of RL.plan.posts){
  put('fence_post'+i%2,x,z,{y:0,yaw:i*2.1,lean:.09*sin(i*7),roll:.05*sin(i*4)})
  if(i%12>1)for(let y of [.4,.89]){let nx=route(-z-1.38)+7.35,yaw=Math.atan2(nx-x,1.38)*0+Math.atan2(route(-z-1.38)-route(-z),-1.38),gone=(i*5+(y>.5?3:0))%17===0;put(gone?'fence_broken':'fence_rail',x,z+1.38,{y:y+.012*sin(i*9+y),yaw:0+Math.atan2(x-(route(-z-1.38)+7.35),-1.38)+0,roll:.3*sin(i)})}
 }
 for(let [x,z,y] of RL.plan.snags){put('snag',x,z,{y:0,sy:y+.12,yaw:0});put('log',x+.36,z,{y:0})}
 // stones: large ones only where nobody can walk, small ones anywhere on the grass
 for(let i=0;i<34;i++){let left=r()<.5,z=24-r()*300,x=left?-17.5-r()*48:29+r()*46,n=1+Math.floor(r()*3);if(!left&&z<-150&&z>-236&&x<34)continue
  for(let k=0;k<n;k++){let X=x+(r()-.5)*3.6*k,Z=z+(r()-.5)*3.6*k,s=(k?.35:.7)+r()*.55;if(X>-16.2&&X<28.2)continue;put(['stone_a','stone_b','stone_c','stone_d','slab'][Math.floor(r()*5)],X,Z,{y:rlHeight(X,Z)-.10*s,yaw:r()*6.3,s,lean:(r()-.5)*.3})}}
 for(let i=0;i<(touch?45:90);i++){let z=20-r()*286,s=r()<.5?-1:1,x=route(-z)+s*(5.3+r()**1.6*20),k=r();if(yard(x,z)||!free(x,z,.25))continue;put(k<.55?'pebbles':k<.8?'slab':'stone_c',x,z,{y:-.05,yaw:r()*6.3,s:k<.55?.8+r()*.8:.20+r()*.22})}
 // bushes
 for(let i=0;i<(touch?150:230);i++){
  let z=26-r()*300,s=r()<.5?-1:1,e=6.6+r()**1.35*52,x=route(-z)+s*e,wild=x<-16||x>29,k=r(),n=noise(x*.05+7,z*.05);if(yard(x,z)||n<.40||!free(x,z,.5))continue
  let q=wild&&k<.26?'thicket':k<.50?'bramble':k<.88?'sage':'tumble',v=.80+.26*r();put(q,x,z,{y:rlHeight(x,z)-.06,yaw:r()*6.3,s:(q==='thicket'?.8:.62)+r()*.55,tint:q==='thicket'||q==='bramble'?[v*1.35,v*1.32,v*1.2]:[v,v,v*.96]})}
 for(let i=0;i<46;i++){let z=20-r()*286,s=r()<.5?-1:1,x=route(-z)+s*(4.9+r()*1.5);if(yard(x,z))continue;put('litter',x,z,{y:.02,yaw:r()*6.3,s:.8+r()*.7})}
 // what people left behind; low, or beyond the ground that can be walked
 put('sign_wind',route(33)-6.9,-33,{y:0,yaw:.25,roll:-.16});put('milestone',route(100)+5.55,-100,{y:-.03,yaw:-.12,roll:.07});put('milestone',5.6,-262,{y:-.03,yaw:.1,lean:-.10})
 for(let s of [-1,1])put('culvert',route(79)+s*5.35,-79,{y:.0,yaw:s*PI/2});put('rail_bent',route(112)-5.5,-112,{y:0,yaw:PI/2-.35});put('rail_bent',route(117.4)-5.7,-117.4,{y:-.05,yaw:PI/2-.1,roll:.05})
 put('pole_fallen',-24,-108,{yaw:.7});put('tyre',route(47)+6.3,-47.5,{y:0,yaw:1});put('tyre',-18.5,-61,{lean:.2});put('barrel',-19,-62.4,{yaw:1.2});put('barrel',5.8,-246,{y:0,yaw:.4})
 for(let [x,z,a] of [[39,-84,.3],[44,-97,1.1],[36,-112,.2],[52,-120,2.0],[47,-137,.6],[60,-104,1.5],[-31,-140,.9],[-38,-152,.1],[-29,-20,1.3]])put('bale',x,z,{yaw:a,s:1.05})
 for(let [k,l] of cells)RL.side.push([rlSolid(rlJoin(l),'side'+k),k*56,k*56+56])
}
/* ---------------------------------------- carriageway: verge and unique damage ---------------------------------------- */
// [function of metres along -> x, half width, from, to]
const rlWays=[[t=>route(t),4.47,-177,300],[t=>branchX(t,'north'),3.55,300,478],[t=>branchX(t,'water'),3.55,300,478]]
function rlVerge(){
 let P=[],N=[],R=[],I=[]
 rlWays.forEach(([f,h,a,b],w)=>{for(let s of [-1,1]){
  let prev=-1;for(let t=a;t<=b;t+=1.5){
   let skip=!w&&(t>-14.5&&t<6||s>0&&t>170.5&&t<217||s>0&&t>289.5)||w&&t<332&&(w===1?s>0:s<0)||w===2&&s>0&&t<309;if(skip){prev=-1;continue}
   let yaw=-Math.atan2(f(t+1)-f(t-1),2),x=f(t),n=P.length/3
   for(let [o,y,u] of [[-.62,.022,0],[.35,.034,.38],[1.15,.012,.72],[1.95,-.030,1]]){let e=s*(h+o);P.push(x+e*cos(yaw),y,-t-e*sin(yaw));N.push(0,1,0);R.push(u,t,s)}
   if(prev>=0)for(let k=0;k<3;k++){let q=prev+k,p=n+k;s>0?I.push(q,q+1,p,p,q+1,p+1):I.push(q,p,q+1,p,p+1,q+1)}prev=n}
 }})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('road',new T.Float32BufferAttribute(R,3));g.setIndex(I);let m=new T.Mesh(g,rlMaterial('verge'));m.name='RL_verge';m.receiveShadow=true;m.castShadow=false;m.material.side=T.DoubleSide;RL.root.add(m)
}
function rlDamage(){
 // name, length, width, how often, placement: c anywhere, t wheel track, e edge, j along the joint
 const kinds=[['crack0',3.4,.80,16,'c'],['crack1',3.4,.80,16,'c'],['crack2',2.6,.62,14,'c'],['tar0',3.7,.86,5,'j'],['croc0',2.5,2.0,12,'t'],['croc1',2.3,1.85,12,'t'],['patch0',2.0,1.75,5,'t'],['patch1',2.7,1.6,5,'c'],['hole',1.0,1.0,7,'t'],['oil',1.2,1.2,6,'t'],['gravel',2.3,1.15,15,'e'],['leaves',2.2,1.1,15,'e'],['skid',4.6,.92,3,'t']],total=kinds.reduce((n,k)=>n+k[3],0),r=rlDice(3307)
 let P=[],N=[],U=[],R=[],I=[]
 rlWays.forEach(([f,h,a,b],w)=>{for(let t=a+3;t<b-3;t+=w?3.4:2.35){
  if(r()<.12)continue;let v=r()*total,k;for(k of kinds){v-=k[3];if(v<0)break}
  let [name,L,W,,how]=k,s=r()<.5?-1:1,e=how==='e'?s*(h-.55+r()*.5):how==='t'?s*(r()<.5?1.33:h-1.45)+(r()-.5)*.5:how==='j'?.42:(r()-.5)*2*(h-1.4),z=t+r()*1.6,yaw=-Math.atan2(f(z+1)-f(z-1),2),a2=how==='c'?(r()<.45?(r()-.5)*.5:PI/2+(r()-.5)*.9):how==='j'||name==='skid'?PI/2:PI/2+(r()-.5)*(name[0]==='p'?.08:.5),size=.8+r()*.5
  if(!w&&z>-13&&z<5&&how==='e')continue
  let q=RL.info.atlas.road[name],c=cos(a2),d=sin(a2),flip=r()<.5,n=P.length/3
  for(let [i,j] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){let u=i*L*size,o=j*W*size*(flip?-1:1),X=e+u*c-o*d,S=z+u*d+o*c,ex=f(S)+X*cos(yaw);P.push(ex,.0245,-S-X*sin(yaw));N.push(0,1,0);U.push((q[0]+1+(i+.5)*(q[2]-2))/1024,(q[1]+1+(j+.5)*(q[3]-2))/1024);R.push(X,S,name==='hole'?1:0)}
  I.push(...(flip?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]))
 }})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('road',new T.Float32BufferAttribute(R,3));g.setIndex(I);let m=new T.Mesh(g,rlMaterial('decal'));m.material.side=T.DoubleSide;m.name='RL_damage';m.receiveShadow=true;m.castShadow=false;m.renderOrder=1;RL.root.add(m)
}
/* ---------------------------------------- assembly ---------------------------------------- */
function rlBuild(){
 RL.root=group(scene);RL.root.name='Landscape'
 for(let [n,g] of Object.entries(RL.geo))if(n.startsWith('Terrain')){let m=new T.Mesh(g,rlMaterial('terrain'));m.name='RL_'+n;m.receiveShadow=true;m.castShadow=false;RL.root.add(m)}
 rlVerge();rlDamage();rlRoadside();rlTrees();rlMeadow();for(let m of RL.pave)rlPavement(m)
 // follows the camera and the weather; one tiny mesh that is always drawn carries the hook
 let tick=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3)),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));tick.name='RL_tick';tick.frustumCulled=false;tick.castShadow=false
 tick.onBeforeRender=(_,__,c)=>{if(c===cam)rlTick()};RL.root.add(tick);rlSort(V(route(0),0,0))
}
function rlTick(){
 let dt=clamp(clock-RL.last,0,.5);RL.last=clock;RL.time.value=clock
 if(RL.force===undefined){let w=wetness;RL.wet.value=clamp(RL.wet.value+dt*(w>.05?w*.055:-.0085),.10,1);RL.rain.value=clamp(w*1.15)}else{RL.wet.value=max(.10,RL.force);RL.rain.value=RL.force}
 RL.gust.value=frontSky?.42+frontSky.air.value*1.15:.5
 let p=cam.position;if(Math.hypot(p.x-RL.eye.x,p.z-RL.eye.z)>2){RL.eye.copy(p);rlSort(p)}
}
function rlLegacy(){ // build the procedural landscape after all, from the same place in the random stream
 let now=seed,n=obstacles.length;if(RL.root)scene.remove(RL.root);seed=RL.seed;rlOld.ground();rlOld.poles();rlOld.ranges();rlOld.summer();obstacles.length=n;seed=now;batch(land)
}
{ // hook in without editing game.js
 ground=()=>{};ranges=()=>{}
 poles=()=>{for(let d=-24;d<300;d+=28){let x=route(d)-6;obstacles.push([x-.35,x+.35,-d-.35,-d+.35])}}
 summer=()=>{RL.seed=seed;scene.userData.breeze={value:0};RL.plan=rlPlan()}
 pavement=yard=>{let m=rlOld.pavement(yard);if(!yard){if(RL.ok)rlPavement(m);else RL.pave.push(m)}return m}
 brushes=(l,f)=>RL.ok?rlBrushes(l,f):rlOld.brushes(l,f)
 const station=prepareStation
 prepareStation=async()=>{
  $('start').textContent='正在载入原野公路…'
  try{await rlLoad();rlBuild();RL.ok=true}catch(e){RL.error=e;console.warn('Landscape art unavailable, using the procedural one:',e.message);rlLegacy()}
  return station()
 }
}
