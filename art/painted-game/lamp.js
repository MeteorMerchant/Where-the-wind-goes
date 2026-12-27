/* Her headlamps (L), and a steady picture.
   The lamps: round glass on the front, a low beam with a flat top that lifts to the right, drawn on whatever the depth picture says is there.
   The picture: every painted frame is laid over the last one, moved to where the camera now sees it, so that grass, wires and window edges no longer
   jump from one frame to the next. Things in the car follow the car, everything else stays where it stands; rain and splashes are left alone. */
const LM={want:null,k:0,ok:false}
{const M=SK.mat,U=M.uniforms;U.hL={value:new T.Vector4()};U.hM={value:new T.Matrix4()}
 const R=(a,b)=>{if(!M.fragmentShader.includes(a))throw Error('lamp: '+a.slice(0,40));M.fragmentShader=M.fragmentShader.replace(a,b)}
 R('uniform float ev,lw,hw;','uniform float ev,lw,hw;uniform vec4 hL;uniform mat4 hM;')
 R('void main(){vec2 u=u_','void main(){float rx=0.,hb=0.;vec2 u=u_')
 R('   // the wet road',`   if(hL.x>.004&&om>.5&&sky<.5){vec3 h_=(hM*vec4(wp,1.)).xyz;float fz=-h_.z-2.15;if(fz>0.){for(int i=0;i<2;i++){vec2 a_=vec2(h_.x-(i==0?-.716:.716),h_.y-.72)/(fz+.45);float top=.012+max(0.,a_.x)*.16;hb+=(exp(-a_.x*a_.x*3.2)*.42+exp(-a_.x*a_.x*26.)*.34)*mix(.07,1.,smoothstep(top+.030,top-.022,a_.y))*smoothstep(-.62,-.12,a_.y);}
    hb*=hL.x*smoothstep(.1,5.,fz)/(1.+pow(fz/36.,2.))*exp(-fz*.008);}}
   // the wet road`)
 R('  // hairs of the brush',`  if(hb>.002){float l3=L(c);c=c*(1.+2.5*hb)+vec3(.050,.042,.022)*hb;c=mix(c,c*vec3(1.08,1.0,.80),min(1.,hb));c=c/(1.+max(0.,L(c)-.50)*1.15);}
  // hairs of the brush`)
 R('vec3 rc=mix(vec3(.72','rx=clamp(vA*1.6,0.,1.);vec3 rc=mix(vec3(.72')
 R('  gl_FragColor=vec4(c,1.);}','  gl_FragColor=vec4(c,1.-rx);}')
 // ---- the steady picture
 const o={depthBuffer:false,type:touch?T.UnsignedByteType:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};LM.a=new T.WebGLRenderTarget(4,4,o);LM.h=[0,1].map(()=>new T.WebGLRenderTarget(4,4,o))
 const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',v=x=>({value:x})
 LM.m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:vs,uniforms:{a:v(null),h:v(null),z:v(null),px:v(new T.Vector2()),iV:v(new T.Matrix4()),pV:v(new T.Matrix4()),iW:v(new T.Matrix4()),pW:v(new T.Matrix4()),w:v(0),dy:v(0)},fragmentShader:`precision highp float;varying vec2 v;uniform sampler2D a,h,z;uniform vec2 px;uniform mat4 iV,pV,iW,pW;uniform float w,dy;
 void main(){vec4 c=texture2D(a,v);if(w<.01){gl_FragColor=vec4(c.rgb,1.);return;}
  vec3 m=c.rgb,s=c.rgb*c.rgb;float d=texture2D(z,v).r,rx=1.-c.a;for(int i=0;i<8;i++){vec2 o=i==0?vec2(-1.,-1.):i==1?vec2(0.,-1.):i==2?vec2(1.,-1.):i==3?vec2(-1.,0.):i==4?vec2(1.,0.):i==5?vec2(-1.,1.):i==6?vec2(0.,1.):vec2(1.,1.);vec4 q=texture2D(a,v+o*px*1.25);m+=q.rgb;s+=q.rgb*q.rgb;rx=max(rx,(1.-q.a)*.8);if(i==1||i==3||i==4||i==6)d=min(d,texture2D(z,v+o*px*1.25).r);}
  m/=9.;s=sqrt(max(s/9.-m*m,0.));vec4 p=iV*vec4(v*2.-1.,d*2.-1.,1.);p/=p.w;vec4 l=iW*p;
  if(abs(l.x)<1.25&&abs(l.z)<2.75&&l.y>.03&&l.y<2.45)p=pW*l;else p.y+=dy;
  vec4 q=pV*p;vec2 u=q.xy/q.w*.5+.5;float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.)*step(0.,q.w);
  vec3 e=s*1.30+.012,b=clamp(texture2D(h,u).rgb,m-e,m+e);gl_FragColor=vec4(mix(c.rgb,b,w*in_*(1.-rx)),1.);}`})
 LM.c=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:vs,uniforms:{a:v(null)},fragmentShader:'precision highp float;varying vec2 v;uniform sampler2D a;void main(){gl_FragColor=vec4(texture2D(a,v).rgb,1.);}'})
 LM.s=new T.Scene();LM.q=new T.Mesh(new T.PlaneGeometry(2,2),LM.m);LM.q.frustumCulled=false;LM.s.add(LM.q)
 LM.pV=new T.Matrix4();LM.pW=new T.Matrix4();LM.pp=V(0,0,0);LM.pq=new T.Quaternion();LM.sz=new T.Vector2();LM.t=0;LM.sig='';LM.y=0
 const r0=renderer.render.bind(renderer);renderer.render=function(sc,c){
  if(sc!==SK.scene||U.t.value!==printTarget.texture||renderer.getRenderTarget()||LM.off)return r0(sc,c)
  const s=renderer.getDrawingBufferSize(LM.sz),W=s.x,H=s.y,still=!!CG.on||workshopOpen||U.nb.value>.01||U.nz.value>.001;let cut=still
  for(const t of [LM.a,...LM.h])if(t.width!==W||t.height!==H){t.setSize(W,H);cut=true}
  const sig=mode+chase+(transfer?1:0)+NI.phase+(SB.v||0)+(printTarget.width),P=cam.position,dt=min(.2,elapsed||.016);if(sig!==LM.sig){LM.sig=sig;cut=true}if(P.distanceTo(LM.pp)>1.2+dt*60||abs(cam.quaternion.dot(LM.pq))<.985)cut=true
  if(still){LM.sig='';return r0(sc,c)}
  renderer.setRenderTarget(LM.a);r0(sc,c)
  const u=LM.m.uniforms,oy=GO.O||0;[LM.h[0],LM.h[1]]=[LM.h[1],LM.h[0]];u.a.value=LM.a.texture;u.h.value=LM.h[1].texture;u.z.value=printTarget.depthTexture;u.px.value.set(1/W,1/H);u.iV.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);u.pV.value.copy(LM.pV);u.iW.value.copy(wagon.matrixWorld).invert();u.pW.value.copy(LM.pW);u.w.value=cut?0:Math.exp(-dt*12);u.dy.value=oy-LM.y
  LM.q.material=LM.m;renderer.setRenderTarget(LM.h[0]);r0(LM.s,SK.cam);LM.c.uniforms.a.value=LM.h[0].texture;LM.q.material=LM.c;renderer.setRenderTarget(null);r0(LM.s,SK.cam)
  LM.pV.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);LM.pW.copy(wagon.matrixWorld);LM.pp.copy(P);LM.pq.copy(cam.quaternion);LM.y=oy}
}
// how bright they are: by themselves when it gets dark or rains hard; L says otherwise until it is light again
function lmDark(){return clamp(max(AR.st*1.6-.15,1.15-daylightAt()*1.7))}
function lmOn(){if(CG.on||workshopOpen||!niOn()||niIs('pre','night','sleep','dawn'))return 0;const k=lmDark();return LM.want===null?(mode==='drive'?ease(k/.45):0):LM.want&&(mode==='drive'||mode==='walk')?1:0}
function lmTurn(){if(mode!=='drive'||!niOn()||niIs('pre')||CG.on||workshopOpen)return;const on=LM.want===null?LM.k>.4:LM.want;LM.want=!on;if(ac&&!muted){rdKnock(0,.05);rdKnock(.03,.03)}buttons()}
function lmTick(dt){
 const dark=lmDark();if(LM.was>.5&&dark<.15&&LM.want===false)LM.want=null;if(dark>.5||dark<.15)LM.was=dark;LM.k=mix(LM.k,lmOn(),1-Math.exp(-dt*9));if(LM.k<.004)LM.k=0
 const lit=LM.k>.4;if(LM.lit!==lit){LM.lit=lit;if(mode==='drive')buttons()}
 if(!LM.g&&wagon){const g=LM.g=group(wagon);LM.g.name='headlamps';for(const s of [-1,1]){const h=group(g,s*.716,.72,-2.165);const r=new T.Mesh(new T.TorusGeometry(.128,.021,10,28),chrome);h.add(r);const c=new T.Mesh(new T.CylinderGeometry(.125,.112,.07,24),mat(0x2a2c2e));c.rotation.x=PI/2;c.position.z=.02;h.add(c);LM.gl??=new T.MeshLambertMaterial({color:0xe9e4d2,emissive:0x000000});const l=new T.Mesh(new T.SphereGeometry(.118,20,12,0,PI*2,0,PI/2),LM.gl);l.rotation.x=-PI/2;l.scale.y=.30;l.position.z=-.012;h.add(l);for(let i=-2;i<3;i++)box(h,mat(0xbdb7a3),i*.042,0,-.040+abs(i)*.006,.004,.19-abs(i)*.022,.006);rounded(g,LM.am??=new T.MeshLambertMaterial({color:0xe88a22,emissive:0x3a1a00}),s*.716,.545,-2.16,.17,.052,.03,.012)}LM.tl=new T.MeshBasicMaterial({color:0xff3418,toneMapped:false,transparent:true,opacity:0});for(const s of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(.30,.13),LM.tl);m.position.set(s*.716,.68,2.170);g.add(m)}}
 if(LM.g){const l=daylightAt();LM.gl.emissive.setRGB(1.0*LM.k,.93*LM.k,.72*LM.k);LM.am.emissive.setRGB(.30*LM.k+.1,.12*LM.k+.03,0);LM.tl.opacity=LM.k*.85}
 SK.mat.uniforms.hL.value.set(LM.k*(1-.72*clamp(daylightAt()*1.2)*(1-AR.st*.75)),0,0,0);SK.mat.uniforms.hM.value.copy(wagon.matrixWorld).invert()
}
{const a0=arSet;arSet=function(){wagon.updateMatrixWorld(true);if(LM.ck!==clock){LM.ck=clock;lmTick(min(.1,elapsed||0))}a0()}
 addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='l'&&!SB.v&&!$('dialog').open&&!document.body.classList.contains('nicard'))lmTurn()})
 const b0=buttons;buttons=function(){b0();if(mode==='drive'&&niOn()&&!niIs('pre')){const b=document.createElement('button');b.id='lmB';b.textContent=(LM.k>.4||LM.want?'关灯':'开灯')+(touch?'':' L');b.onclick=lmTurn;$('action').insertBefore(b,$('rdWinB')||$('home')||null)}}}
