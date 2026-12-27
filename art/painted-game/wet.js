/* Taken from three clips the author filmed on a wet evening by the sea: the ground goes nearly black while the sky keeps its light; a lamp ahead draws a
   long broken streak down the wet road to your feet; drops on the glass scatter every far lamp into sparks; orange snow stakes answer the headlights;
   empty drying racks stand black against the cloud. No frame or sound of the clips is used, only what they showed. */
const WT={src:[],n:5,w:0}
{const M=SK.mat,U=M.uniforms;U.pV={value:new T.Matrix4()};U.lP={value:[...Array(5)].map(()=>new T.Vector4())};U.lC={value:[...Array(5)].map(()=>new T.Vector3())};U.wt={value:new T.Vector4()}
 const R=(a,b)=>{if(!M.fragmentShader.includes(a))throw Error('wet: '+a.slice(0,40));M.fragmentShader=M.fragmentShader.replace(a,b)}
 // where each lamp is on the picture and how much of it can be seen, once per frame at the corners of the picture
 M.vertexShader=`uniform mat4 pV;uniform vec4 lP[5];uniform sampler2D z;varying vec4 wS[5];float W(float a){return .025*800./(800.-a*(800.-.025));}
 void main(){u_=uv;gl_Position=vec4(position.xy,0.,1.);for(int i=0;i<5;i++){vec4 q=pV*vec4(lP[i].xyz,1.);if(q.w<.3||lP[i].w<=0.){wS[i]=vec4(9.,9.,0.,1.);continue;}vec2 s=q.xy/q.w*.5+.5;float o=0.;for(int k=0;k<5;k++){vec2 e=s+vec2(k==1?.004:k==2?-.004:0.,k==3?.006:k==4?-.006:0.);o+=step(q.w-.5-q.w*.02,W(texture2D(z,clamp(e,.001,.999)).r))*.2;}
  if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)o=.8;wS[i]=vec4(s,o,q.w);}}`.replace('uniform mat4','varying vec2 u_;uniform mat4')
 R('uniform float ev,lw,hw;','uniform float ev,lw,hw;uniform vec4 lP[5],wt;uniform vec3 lC[5];varying vec4 wS[5];')
 R('   // distance\n',`   // the wet road: sky at a low angle, and every lamp ahead pulled out into a streak broken by the grain of the stone
   if(wt.x>.02&&land>.5){float flat_=smoothstep(.13,.05,abs(wp.y))*smoothstep(.17,.07,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));if(flat_>.01){
    float pat=smoothstep(.30,.66,texture2D(n,wp.xz*vec2(.11,.016)).b),sz=.019*exp2(ceil(log2(max(1.,d0/6.)))),wq2=wt.x*flat_;vec2 gi=floor(wp.xz/vec2(sz,sz*1.6));vec2 gh=fract(sin(vec2(dot(gi,vec2(12.98,78.23)),dot(gi,vec2(39.34,11.13))))*vec2(43758.5,24634.6))-.5;float gd=smoothstep(.62,.18,length(fract(wp.xz/vec2(sz,sz*1.6))-.5));
    c=mix(c,mix(aF*vec3(.80,.86,1.02),aW*1.6,mv.z*smoothstep(-.35,.55,rd.z)),pow(1.-min(1.,abs(rd.y)),6.)*wq2*mix(.16,.42,pat));
    
    for(int i=0;i<5;i++){if(lP[i].w<=0.)continue;vec3 l=lP[i].xyz-wp;float dl=length(l);l/=dl;vec3 h=normalize(l-rd);vec2 hd=normalize(wp.xz-cp.xz);float al=dot(h.xz,hd),la=dot(h.xz,vec2(-hd.y,hd.x)),s0=exp(-la*la*900.-al*al*(al>0.?60.:16.)),s1=exp(-pow(la+gh.x*.05,2.)*420.-al*al*11.)*(gh.y+.5);c+=lC[i]*lP[i].w*wS[i].z*(s0*.62+s1*1.9*gd*smoothstep(70.,14.,d0))*mix(.38,1.15,pat)*wq2/(1.+dl*.035);}}}
   // distance
`)
 R('  // hairs of the brush',`  if(nb<.5)for(int i=0;i<5;i++){if(lP[i].w<=0.||wS[i].z<.02)continue;vec2 dd=(u-wS[i].xy)*vec2(px.y/px.x,1.);float r2=dot(dd,dd),nr=1./(1.+wS[i].w*.05),pw=lP[i].w*wS[i].z*smoothstep(1.5,4.,wS[i].w);
   float gl2=exp(-r2/(.00016*nr*nr+.000006))*.9+(exp(-r2*160.)*.16+exp(-r2*14.)*.10)*wt.y;
   if(wt.z>.02&&d0>2.6){vec2 gc=u*vec2(px.y/px.x,1.)*mix(95.,150.,nr),gi=floor(gc),gf=fract(gc)-.5;float g1=fract(sin(dot(gi,vec2(12.98,78.23)))*43758.5),g2=fract(g1*57.3);gl2+=step(.52,g1)*smoothstep(.34,.10,length(gf-(vec2(g2,fract(g1*91.))-.5)*.4))*exp(-r2*650.)*(.4+.9*g2)*wt.z;}
   c=1.-(1.-c)*(1.-clamp(lC[i]*gl2*pw,0.,1.));}
  // hairs of the brush`)
 // the land goes down, the sky keeps some light and a little violet
 R('float dk=mix(mix(.72,.50,om),.42,sky);g1*=','float dk=mix(mix(.72,.43,om),.56,sky);g1*=mix(vec3(1.),vec3(1.07,.985,1.02),sky);g1*=')
}
// a lamp: where it is, which way it shines (null: all round), colour, strength
function wtLamp(at,dir,c,k,r=140){WT.src.push({at,dir,c:new T.Vector3(...c),k,r});return WT.src[WT.src.length-1]}
function wtScene(){
 const wood=mat(0x4d453d),wood2=mat(0x5d5348),R=vlRnd(90210),Y=(x,z)=>max(-.05,rlHeight(x,z)),spot=t=>{const g=group(scene,nrX(t),0,-t);g.rotation.y=-Math.atan2(nrX(t+1)-nrX(t-1),2);g.updateMatrixWorld(true);WD.groups.push([g,t]);return g}
 // ---- drying racks: leaning pairs of trunks, long poles laid across, nothing hanging any more
 const rack=(t,s,x0,n,lamps)=>{const g=spot(t),S=group(g),yy=(x,z)=>{const p=g.localToWorld(V(x,0,z));return Y(p.x,p.z)},J=a=>(R()-.5)*a,H=4.5,w=2.7
  for(let i=0;i<=n;i++){const z=(i-n/2)*3.1,x=s*x0,p=.09+R()*.02;for(const q of [-1,1])rod(S,wood,[x+q*w+J(.2),yy(x+q*w,z)-.3,z+J(.3)],[x-q*.45+J(.15),H+.75+J(.4),z+J(.3)],p,5);rod(S,wood2,[x-w*.72,2.0+J(.1),z],[x+w*.72,2.0+J(.1),z],.07,5);if(i<n&&i%2===0)rod(S,wood,[x-w*.8,1.0,z+.1],[x-w*.42,3.4,z+3.0],.055,4)}
  const L=n*3.1+1.4;for(const [u,y,r] of [[-w*.80,1.55,.07],[-w*.56,2.75,.07],[-w*.34,3.75,.07],[0,H+.35,.10],[w*.34,3.75,.07],[w*.56,2.75,.07],[w*.80,1.55,.07]])for(let k=0;k<2;k++){const a=-L/2+k*L/2+J(.5),b=a+L/2+.8+J(.7);if(R()<.12)rod(S,wood2,[s*x0+u,y,a],[s*x0+u+J(.6),yy(s*x0+u,b)+.1,b-1],r,5);else rod(S,wood2,[s*x0+u+J(.08),y+J(.1),a],[s*x0+u+J(.08),y+J(.16),b],r,5)}
  for(let i=0;i<n*3;i++){const z=J(L*.9),x=s*x0+J(3.2);if(R()<.7)rod(S,wood,[x-1.6+J(.4),3.05+J(.2),z],[x+1.6+J(.4),3.1+J(.2),z+J(.7)],.045,4)}
  if(lamps)for(let i=0;i<5;i++){const z=(i-2)*2.6,x=s*x0-s*1.25,y=2.34,b=box(S,mat(0x2e2c2b),x,y+.11,z,.16,.05,.16);rod(S,mat(0x2e2c2b),[x,y+.1,z],[x,2.75,z],.012,4);const m=new T.Mesh(new T.SphereGeometry(.075,8,6),WT.bulb??=new T.MeshBasicMaterial({color:0xffc873,toneMapped:false}));m.position.set(x,y,z);g.add(m);(WT.gl??=[]).push(awGlow(g,1.5,0));WT.gl[WT.gl.length-1].position.set(x,y,z);if(i%2===0)wtLamp(g.localToWorld(V(x,y,z)),null,[1,.70,.34],.44,95)}
  batch(S);{const p=g.localToWorld(V(s*x0,0,0));WD.obs.push({x:p.x,z:p.z,w:3.0,l:n*1.55+.8,s:sin(g.rotation.y),c:Math.cos(g.rotation.y),car:1})}return g}
 rack(1886,-1,17,5);rack(1912,-1,24.5,6);rack(2052,1,15,5);rack(2108,-1,13.2,6);rack(2112,1,13.6,7,1);rack(2140,1,21,5);rack(2310,-1,15.5,5)
 // ---- a car somebody left in a hurry, its lamps still on
 {const t=2196,g=spot(t),b=vlBuilder();VL.dead=true;vlCar(b,vlAt(0,0,0,PI+.10,0,0),'wagon','#8c96a0',vlRnd(77));const q=b.done();q.deleteAttribute('kind');q.computeBoundingBox();const bb=q.boundingBox;q.translate(-3.55,-bb.min.y-.03,0);const m=new T.Mesh(q,NI.carMat);m.castShadow=m.receiveShadow=true;g.add(m);const L=VL_BODY.wagon?.L||4.6;wdBox(g.localToWorld(V(-3.55,0,0)).x,t,.86*(VL_BODY.wagon?.w||1.8)/2*1.1,L/2*.95,g.rotation.y+.1)
  const F=V(sin(.10),0,Math.cos(.10)),dir=F.clone().applyQuaternion(g.quaternion);WT.car={t,g,on:[]};for(const e of [-.58,.58]){const p=V(-3.55+e,.72,L/2+.02),bm=awGlow(g,.9,0);bm.position.copy(p);bm.material.color.setHex(0xfff0cc);WT.car.on.push(bm);wtLamp(g.localToWorld(p.clone()),dir,[1,.93,.74],1.25,170).car=1;WT.car.p=p}
  WT.car.dir=dir}
 // ---- snow stakes, both sides
 {const A=[];for(let t=1180;t<4000;t+=27)for(const s of [-1,1]){const x=nrX(t)+s*5.55;if(nrStop(x,-t,2)||abs(t-2196)<9&&s<0)continue;A.push([x,-t+J0(t+s)*.8,s,J0(t*3+s)])}
  const n=A.length,pg=new T.CylinderGeometry(.026,.032,1.75,6),bg=new T.CylinderGeometry(.036,.036,.16,8);pg.translate(0,.85,0);bg.translate(0,1.42,0);const p=WT.st=new T.InstancedMesh(pg,new T.MeshLambertMaterial({color:0xe0561c,emissive:0x2a0c02}),n),b=WT.sb=new T.InstancedMesh(bg,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),n),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),c=new T.Color(.5,.5,.5);A.forEach(([x,z,s,j],i)=>{M.compose(V(x,Y(x,z)-.12,z),q.setFromEuler(e.set(j*.16,0,s*.05+j*.10)),V(1,1,1));p.setMatrixAt(i,M);b.setMatrixAt(i,M);b.setColorAt(i,c)});p.frustumCulled=b.frustumCulled=false;p.castShadow=true;scene.add(p,b);WT.A=A}
 // the car's own lamps
 for(const x of [-.72,.72]){const s=wtLamp(V(0,0,0),V(0,0,0),[1,.12,.04],.34,60);s.own=[x,.74,2.2,1]}for(const x of [-.716,.716]){const s=wtLamp(V(0,0,0),V(0,0,0),[1,.86,.58],1.1,120);s.own=[x,.72,-2.3,-1]}
}
const J0=v=>{const q=Math.sin(v*12.9898)*43758.5;return q-Math.floor(q)-.5}
function wtSet(){ // each painted frame
 const U=SK.mat.uniforms,on=!CG.on&&niOn()&&!niIs('pre')&&!workshopOpen&&WT.st,dark=clamp(max(AR.st*1.25,1-daylightAt()*1.15)),t=mode==='walk'?-walkPos.z:d;for(const l of U.lP.value)l.w=0
 WT.w=max(AR.rn,((RL.wet?.value||0)-.25)*1.1);U.wt.value.set(on?clamp(WT.w)*(.35+.65*dark):0,.35+.65*AR.rn,on&&mode==='drive'&&!chase||on&&mode==='rear'?clamp(wetness*1.6)*(niShed()?.4:1):0,0);if(!WT.st)return
 const vis=on&&t>1000&&t<4100;WT.st.visible=WT.sb.visible=vis
 {const l=clamp(daylightAt()*1.6);U.aF.value.multiplyScalar(mix(.60,1,l));U.aF.value.lerp(WT.nf??=new T.Vector3(.13,.17,.27),.75*(1-l));U.aS.value.lerp(U.aF.value,1-l)}U.pV.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);if(!on)return
 const k=LM.k,P=cam.position,B=[],q=WT.q??=V(0,0,0),f=WT.f??=V(0,0,0),fl=.86+.14*noise(clock*3.1,5)
 for(const s of WT.src){if(s.own){if(k<.02)continue;s.at.set(s.own[0],s.own[1],s.own[2]);wagon.localToWorld(s.at);s.dir.set(-Math.sin(wagon.rotation.y)*-s.own[3],0,Math.cos(wagon.rotation.y)*s.own[3])}
  q.copy(P).sub(s.at);const e=q.length();if(e>s.r)continue;q.divideScalar(e);let w=s.k*(s.own?k:s.car?fl:.10+.90*dark)*ease((s.r-e)/(s.r*.35));if(s.dir)w*=.05+.95*Math.pow(clamp(q.dot(s.dir)),s.own&&s.own[3]>0?2:5);if(!s.own&&!s.car&&dark<.25)w*=dark*4;if(w>.02)B.push([w,s])}
 B.sort((a,b)=>b[0]-a[0]);for(let i=0;i<Math.min(5,B.length);i++){const [w,s]=B[i];U.lP.value[i].set(s.at.x,s.at.y,s.at.z,w);U.lC.value[i].copy(s.c)}
 for(const g of WT.gl||[])g.material.opacity=.55*dark;const C=WT.car;for(const g of C.on){q.copy(P).sub(C.g.position).normalize();g.material.opacity=.75*fl*Math.pow(clamp(q.dot(C.dir)),2)}
 // stakes send the light back to whoever is behind the lamps
 if(vis){const c=WT.c??=new T.Color(),wx=wagon.position.x,wz=wagon.position.z,sy=Math.sin(wagon.rotation.y),cy=Math.cos(wagon.rotation.y);WT.A.forEach(([x,z],i)=>{const dx=x-wx,dz=z-wz,r=Math.hypot(dx,dz);if(r>130)return;const a=(-dx*sy-dz*cy)/(r||1),g=k*ease((a-.80)/.16)*Math.exp(-r/55)*2.2,b=.10+.34*daylightAt()*(1-.5*AR.st);c.setRGB(b+g,b+g*.96,b+g*.86);WT.sb.setColorAt(i,c)});WT.sb.instanceColor.needsUpdate=true}
 // she notices, once each
 if(mode==='drive'&&!NI.cg&&!CG.on){const L=NI.line;if(!L.wt1&&t>2064&&t<2150&&dark>.2){L.wt1=1;think('wt_rack')}else if(!L.wt2&&t>2200&&t<2260&&L.wt1){L.wt2=1;think('wt_car')}}
}
{const h=homeScene;homeScene=()=>{h();if(NI.ready&&RL.ok&&!WT.st)wtScene()};const a0=arSet;arSet=function(){a0();wtSet()}
 // inside, in the rain: the low weight of the road under the floor
 const s0=rdSound;rdSound=function(dt){s0(dt);if(!ac||!RD.a)return;if(!WT.a){if(!auGet('cabin'))return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=rdLoop('cabin');s.loop=true;g.gain.value=0;s.connect(g).connect(ac.destination);s.start();WT.a=g}
  const in_=mode==='drive'&&!chase||mode==='rear',ok=!muted&&!document.hidden&&!workshopOpen&&!CG.on&&niOn()&&!niIs('pre')&&in_;WT.a.gain.setTargetAtTime(ok?clamp(wetness*1.5)*(niShed()?.25:1)*(.16+.30*clamp(speed/15))*(1-.4*RD.w):0,ac.currentTime,.35)}}
