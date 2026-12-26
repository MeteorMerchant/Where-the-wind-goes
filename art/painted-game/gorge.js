/* Past the relay station the land has height for the first time: a hillside road down into a river valley, the flood plain, a bridge that is
   gone and a ford beside it, and the climb out. Heights are real (goHeight); the car, the girl and everything near them stay at y = 0 and the
   ground is moved instead (GO.O), so nothing in drive3/ has to know. Before t = 4100 all of this is zero. */
const GO={F:-47.5,W:12,S:.5,flat:21,END:5860,O:0,items:[],set:[],foam:null,stall:0}
const GO_GAP=[5237,5263]
GO.WL=GO.F-.45
function goRamp(u,e=.16){u=clamp(u);return u<e?u*u/(2*e*(1-e)):u>1-e?1-(1-u)*(1-u)/(2*e*(1-e)):(u-e/2)/(1-e)}
function nrY(t){return t<4240?0:t<4840?-46*goRamp((t-4240)/600):t<5350?-46:t<5790?-46+27*goRamp((t-5350)/440):-19}
function goX(t){const u=t-4100;return ease((u-60)/150)*(1-ease((t-4950)/230))*(50*sin((u-60)/97)+14*sin(u/43))+ease((t-5330)/80)*(1-ease((t-5650)/170))*(34*sin((t-5330)/72)+10*sin((t-5330)/31))}
const goSec=t=>t<4100?1:Math.hypot(1,(nrX(t+1)-nrX(t-1))/2)
const goGap=t=>t>GO_GAP[0]&&t<GO_GAP[1]
const goBiome=t=>({wood:mix(.35,.85,ease((t-4300)/200))*(1-.75*ease((t-4860)/60)*(1-ease((t-5320)/60)))*(1-.5*ease((t-5780)/60)),wet:0,bare:.45*ease((t-5700)/150)})
// how far the river's middle is from the road's middle: far below at first, then beside it, then across it
const goInv=y=>-70*Math.log(max(.02,1-y/70))/GO.S+GO.flat+GO.W
function goRiv(t){const y=nrY(t)-GO.F-1.4,a=goInv(max(0,y));return t<5210?a+10*ease((t-4985)/35)*(1-ease((t-5100)/60)):t<5290?mix(33,-33,ease((t-5210)/80)):-a}
const goWave=(x,t)=>1+.22*sin(t/19+x*.02)+.14*sin(t/7.3)
const goWet=(x,z,m=0)=>-z>4150&&abs(x-nrX(-z)-goRiv(-z))<GO.W*goWave(x,-z)+1.4+m
// trees keep away from the side with the view
const goView=(x,z)=>{const t=-z,e=(x-nrX(t))*Math.sign(goRiv(t));return t>4236&&(t<4840||t>5360&&t<5790)&&e>0&&e<34&&noise(t*.031,3)<.66}
const goFordX=t=>10+3.6*sin((t-5250)/11.5)
// the way round the bridge is where the road goes now
const goDetour=t=>t>5172&&t<5342?goFordX(t)*ease((t-5174)/30)*(1-ease((t-5308)/32)):0
const goGravel=(x,t)=>{if(t<4200)return 0;const r=abs(x-nrX(t)-goRiv(t))-GO.W*goWave(x,t);return (1-ease((r-1)/7))*.95+(t>5195&&t<5312?.7*(1-ease((abs(x-nrX(t)-goFordX(t))-3)/3)):0)}
function goHeight(x,t,old){
 const e=x-nrX(t),Yr=nrY(t),c=goRiv(t),rd=abs(e-c),W=GO.W*goWave(x,t),n=noise(x*.021+5,t*.019),m=noise(x*.0072+2,t*.0063+9),fine=noise(x*.11,t*.10);let h
 if(rd<W+3)h=GO.F+.25-2.6*Math.pow(clamp(1-(rd/(W+3))**2),.8)
 else{const far=(e-c)*Math.sign(c)>0,r=max(0,rd-GO.flat-GO.W),s=far?.74:GO.S,H=(far?84:70)*(.82+.44*m);h=GO.F+.25+.5*fine*ease((rd-W-3)/6)+H*(1-Math.exp(-r*s/H))*(1+.16*(n-.5)*2*ease(r/24))+1.5*(fine-.5)*ease(r/10);if(far){const st=9+4*m,q=h/st,f=q-Math.floor(q);h=mix(h,(Math.floor(q)+ease((f-.55)/.40))*st,.62*ease(r/14)*ease((n-.22)/.3))+5*abs(noise(x*.045,t*.05)-.5)*ease(r/20)}}
 // the shelf the road was cut into, and the flats where one can stop
 let b=1-ease((abs(e)/goSec(t)-6.6)/8.5);for(const s of NI_STOPS)if(s.d>4100&&abs(t-s.d)<s.len+9)b=max(b,(1-ease((abs(t-s.d)-s.len)/8))*(1-ease((e-s.wide+1)/6))*ease((e+7)/3))
 b*=ease((rd-W-1)/5);h=mix(h,Yr,b)
 if(t>5190&&t<5316){const q=abs(e-goFordX(t)),k=(1-ease((q-3.2)/2.6))*ease((t-5190)/14)*(1-ease((t-5302)/14)),bar=GO.WL-.34-.07*sin(t*.7);h=mix(h,max(bar,min(h,mix(h,GO.F+.4,.6))),k)}
 return mix(old,h,ease((t-4110)/110))}
const goG=(x,t)=>t<4100?0:rlHeight(x,-t)
const goDepth=(x,t)=>t<5150||t>5345?0:max(0,GO.WL-goG(x,t))
function goHalf(t){for(const s of NI_STOPS)if(abs(s.d-t)<s.len+2)return [s.d===5050?9:6.6,s.wide-3];if(t<4840)return [6.4,6.3];if(t<5195)return [10,13];if(t<5318)return [9+goDetour(t),19-goDetour(t)];return t<5790?[6.3,6.4]:[7,9]}
function goDeep(x,t){const D=goDepth(x,t);if(D<(NI.snork===2?1.05:.92))return null;const s=goDepth(x+1.2,t)>goDepth(x-1.2,t)?1:-1;return {x:x+s*2}}
function goTilt(x,t,yaw){const c=Math.cos(yaw),s=sin(yaw),g=(a,b)=>goG(x+a*c+b*s,t+a*s-b*c),F=(g(-.7,-1.4)+g(.7,-1.4))/2,B=(g(-.7,1.4)+g(.7,1.4))/2,L=(g(-.7,-1.4)+g(-.7,1.4))/2,R=(g(.7,-1.4)+g(.7,1.4))/2,k=1-Math.exp(-min(.1,elapsed)*9);GO.p=mix(GO.p||0,clamp(Math.atan2(F-B,2.8),-.3,.3),k);GO.r=mix(GO.r||0,clamp(Math.atan2(R-L,1.4),-.25,.25),k);return [GO.p,GO.r]}
// slope and water work on the car
function goPull(v,x,t,yaw,dt,on){
 const g=(goG(x,t+1.5)-goG(x,t-1.5))/3;if(abs(v)>.4||on)v-=g*4.2*dt
 const D=goDepth(x,t);GO.dep=D;if(D>.08){const m=max(2.4,7.4-7*D);if(abs(v)>m)v-=Math.sign(v)*min(abs(v)-m,dt*9);wagon.position.x+=dt*.30*D*Math.sign(goRiv(t)-goRiv(t+4))*-1*min(1,abs(v))
  if(D>.62&&NI.snork!==2&&!(GO.stall>0)&&clock>(GO.ok||0)){GO.stall=3.2;integrity=max(5,integrity-7);auPlay('thud',.7,{rate:.6});think('vs')}}
 if(GO.stall>0){GO.stall-=dt;v*=Math.exp(-dt*3);if(GO.stall<=0){GO.ok=clock+7;auPlay('thud',.4,{rate:1.4})}}
 if(D>.1)GO.was=1;else if(GO.was&&t>5290){GO.was=0;if(!GO.over){GO.over=1;think('v5');setTimeout(()=>think('v5b'),3800);saveCamp()}}
 return v}
// ---------- what one cell of the valley gets on top: verge and damage laid on the slope, bushes, boulders, rails, the river
function goLay(L){for(const m of L){if(!/verge|damage/.test(m.name))continue;const p=m.geometry.attributes.position,I=m.geometry.index;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+nrY(-p.getZ(i)));const K=[];for(let i=0;i<I.count;i+=3)if(!goGap(-p.getZ(I.getX(i))))K.push(I.getX(i),I.getX(i+1),I.getX(i+2));m.geometry.setIndex(K);p.needsUpdate=true;m.geometry.computeBoundingSphere()}}
function goCell(c,g,put,r){
 for(let q=0;q<(touch?14:24);q++){const t=-c.z0+r()*NR.size,s=r()<.62?Math.sign(goRiv(t)):-1,x=nrX(t)+s*(70+r()*170);if(t<4170||goWet(x,-t,6))continue;const y=rlHeight(x,-t);if(abs(rlHeight(x+3,-t)-y)<3.4)nrTree(x,-t,4+r()*7,r()<.25,r,c.i)}
 const T=()=>-c.z0+r()*NR.size,at=(t,e)=>[nrX(t)+e*goSec(t),-t]
 for(let q=0;q<26;q++){const t=T(),s=goRiv(t)>0?-1:1,[x,z]=at(t,s*(9+r()**1.6*46));if(t<4200||nrStop(x,z,2)||goWet(x,z)||t>5186&&t<5320&&x>nrX(t)-4)continue;const k=.5+r()*1.5;put(['stone_a','stone_b','stone_d','stone_c'][q%4],x,z,{y:rlHeight(x,z)-.2*k,yaw:r()*6,s:k,lean:.3*r()})}
 for(let q=0;q<34;q++){const t=T();if(t<4500)continue;const w=GO.W*goWave(0,t),x=nrX(t)+goRiv(t)+(r()<.5?-1:1)*(w-1.5+r()*5),k=.3+r()*.9;if(t>5196&&t<5310&&abs(x-nrX(t)-goFordX(t))<5||abs(x-nrX(t))<6.5&&!(t>5232&&t<5268))continue;put(['stone_c','stone_a','slab','stone_b'][q%4],x,-t,{y:rlHeight(x,-t)-.15*k,yaw:r()*6,s:k})}
}
function goWater(c){
 const z1=-c.z0+NR.size;if(z1<4300)return;const P=[],C=[],I=[],n=18,m=Math.round(NR.size/2.2);for(let j=0;j<=m;j++){const t=-c.z0+j*NR.size/m,mid=nrX(t)+goRiv(t);for(let i=0;i<=n;i++){const x=mid+(i/n*2-1)*(GO.W*1.42+4),D=GO.WL-rlHeight(x,-t);P.push(x,GO.WL,-t);C.push(clamp(D/1.6),clamp(1-abs(D-.22)/.34),clamp((D+.05)/.12),1)}if(j)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+n+1;I.push(a,a+1,b,a+1,b+1,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setIndex(I);g.computeVertexNormals()
 GO.wm??=rlArm(new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}),'gowater',{colour:'vec4 gC=vColor;diffuseColor=vec4(1.);',end:`{vec3 gq=(goW*vec4(vRl,1.)).xyz;if(abs(gq.x)<.88&&gq.z>-2.0&&gq.z<2.16&&gq.y>.05)discard;vec3 e=normalize(vRl-cameraPosition);vec2 f=vRl.xz*vec2(.9,.30)+vec2(0.,rlTime*1.25);float a=wgN(f*1.1),b=wgN(f*2.7+a*2.+7.),dp=gC.r;vec2 r=(vec2(a,b)-.5)*.22+rlRings(vRl.xz)*.14*rlRain;vec3 k=rlAir(reflect(e,normalize(vec3(r.x,1.,r.y))));float li=clamp(dot(k,vec3(.36,.42,.30)),.05,1.2);
  vec3 body=mix(vec3(.74,.72,.47),mix(vec3(.24,.50,.47),vec3(.035,.15,.19),smoothstep(.38,.85,dp)),smoothstep(.17,.40,dp))*(.30+li*.85);float fr=pow(1.-abs(e.y),2.6);vec3 o=mix(body,k,.06+.50*fr*smoothstep(.16,.55,dp));
  float st=smoothstep(.56,.72,wgN(vec2(vRl.x*1.9,vRl.z*.62+rlTime*1.7)+b))*gC.g+smoothstep(.74,.84,b)*.25*(1.-dp);o=mix(o,vec3(.93,.95,.92)*(.35+li*.8),clamp(st,0.,1.)*.88);outgoingLight=o;diffuseColor.a=gC.b*mix(.62,.95,smoothstep(.05,.5,dp));}`})
 if(!GO.inv){GO.inv={value:new T.Matrix4()};const f=GO.wm.onBeforeCompile;GO.wm.onBeforeCompile=s=>{f(s);s.uniforms.goW=GO.inv;s.fragmentShader='uniform mat4 goW;\n'+s.fragmentShader}} // no water inside the car
 const w=new T.Mesh(g,GO.wm);w.name='RL_go_water';w.renderOrder=2;RL.root.add(w)}
// ---------- built things
function goSpot(d,f){niPlace({d,name:'',len:0,wide:0,side:1},f)}
function goScene(){
 const con=paint(1,0xb7b0a0),steel=paint(0,0x8f9a94),red=paint(0,0xb5402f),dark=paint(0,0x4b5557)
 // rails on the side where it drops, with the places where someone went through
 const rail=(a,b,side,skip)=>{for(let q=a;q<b;q+=48)goSpot(q,({g})=>{const P=t=>{const x=nrX(t)+side*6.0*goSec(t),p=g.parent.worldToLocal(V(x,0,-t));p.y=nrY(t)-nrY(q);return p};for(let t=q;t<min(b,q+48);t+=4){if(skip.some(([m,n])=>t+4>m&&t<n)||NI_STOPS.some(s=>s.side===side&&abs(s.d-t-2)<s.len+3))continue;const u=P(t),v=P(t+4),L=u.distanceTo(v);box(g,steel,u.x,u.y+.36,u.z,.12,.9,.12);const m=box(g,noise(t*.3,1)>.60?red:steel,(u.x+v.x)/2,(u.y+v.y)/2+.66,(u.z+v.z)/2,.06,.30,L+.08);m.quaternion.setFromUnitVectors(V(0,0,-1),v.clone().sub(u).normalize())}})}
 rail(4236,4832,1,[[4478,4494],[4660,4668]]);rail(5372,5770,-1,[[5540,5556]])
 // where she first sees it
 niPlace(NI_STOPS[5],({g,solid,kit,look})=>{box(g,pavement(true),6.6,-.045,0,8.4,.10,21);for(let z=-9;z<9;z+=3){box(g,steel,10.6,.45,z,.10,1.0,.10);box(g,steel,10.6,.92,z+1.5,.07,.09,3)}solid(10.6,0,.3,20,.05);const b=group(g,8.6,0,1.5);b.rotation.y=.2;box(b,wood,0,.46,0,.42,.07,1.7);for(const z of [-.65,.65])box(b,con,0,.22,z,.36,.44,.12);solid(8.6,1.5,.5,1.7,.05);niBoard(g,'观 景 台',7.4,5.6,2.2,1.6,-PI/2+.5,'#46504c','#f6e7c2');kit('litter',7.2,-2.4);kit('marker',5.0,8.4)
  look(9.7,-1.2,'往下看看','河在最底下，声音这儿都能听见。桥……中间那截好像没了。','对面山上有灯，三秒一下，跟七号台一样。真的还有一座。')})
 // the pump house: brick, a big pipe, what the last keeper left
 niPlace(NI_STOPS[6],({g,solid,kit,roof,look,wreck})=>{const brick=paint(1,0x9a5f49);box(g,pavement(true),10.6,-.045,0,12.4,.10,17)
  for(const [x,z,w,l] of [[16.2,-1,.22,7],[13.4,-4.5,5.6,.22],[13.4,2.5,5.6,.22],[10.7,-3.2,.22,2.6],[10.7,1.3,.22,2.4]]){box(g,brick,x,1.4,z,w,2.8,l);solid(x,z,w,l,.15)}box(g,brick,10.7,2.45,-.9,.22,.7,2.0);const rf=box(g,paint(0,0x5f7f7c),13.4,2.98,-1,6.4,.16,7.8);rf.rotation.z=-.05;roof(13.4,-1,5.8,7.2);label(g,'抽 水 房',10.57,2.46,-.9,1.7,.44,'#46504c','#f6e7c2').rotation.y=-PI/2
  for(const [x,z] of [[14.6,-2.6],[14.6,.6]]){const m=cylinder(g,paint(0,0x4f7a86),x,.62,z,.46,1.1,18);m.rotation.z=PI/2;cylinder(g,dark,x-.9,.62,z,.22,.9,12).rotation.z=PI/2;box(g,con,x,.10,z,1.5,.20,1.1);solid(x,z,1.6,1.1,.05)}const pp=cylinder(g,paint(0,0x6a5146),17.2,.7,4.8,.34,12,14);pp.rotation.set(0,.5,PI/2);solid(16.6,4.8,3,1.0)
  box(g,wood,12.6,.86,2.05,1.9,.06,.6);for(const x of [11.8,13.4])box(g,wood,x,.42,2.05,.08,.84,.5);solid(12.6,2.05,1.9,.6,.02);kit('barrel',9.9,4.4);kit('tyre',7.6,5.8,{yaw:.5});kit('litter',8.4,-3.6);wreck('van',vlAt(8.6,-.03,-8.4,1.2),'#8a8f86',61);solid(8.6,-8.4,4.8,3.0)
  const P=(x,y,z,f)=>{const q=group(g.parent,x,y,z);f(q);return q},I=(id,name,root,take)=>{const p=root.getWorldPosition(V());GO.items.push({id,s:5050,name,root,x:p.x,z:p.z,take,done:()=>!!NI.got[id]})}
  I('snork','波纹管（接高进气口）',P(12.5,.95,2.05,q=>{for(let i=0;i<13;i++){const a=i/12*4.6,m=cylinder(q,mat(0x2f3336),.24*cos(a),.02+i*.004,.24*sin(a),.055,.13,10);m.rotation.set(PI/2,0,-a);m.rotation.order='YXZ'}}),()=>{NI.snork=1;think('vk')})
  I('can','汽油桶（加 9 升）',P(11.6,.0,-3.8,q=>{rounded(q,mat(0xa9382c),0,.22,0,.34,.44,.18,.03);rod(q,trim,[-.09,.47,0],[.09,.47,0],.018);cylinder(q,trim,.13,.47,0,.03,.07)}),()=>{fuel=min(48,fuel+9);say('还有大半桶，全倒进油箱了。',4)})
  I('tins','三个罐头',P(15.7,.02,2.0,q=>{for(let i=0;i<3;i++)cylinder(q,mat([0xb8552f,0xd0a648,0x5c7f86][i]),[-.06,.06,0][i],i===2?.16:.055,0,.05,.11,14)}),()=>{life.rations=min(20,life.rations+3);BD.bottles=min(30,BD.bottles+1);say('午餐肉！还有一瓶水。',3.5)})
  look(8.0,1.2,'看看水泵','泵早就停了，墙上记着每年的水位。最后一行写着：桥墩裂了，已上报。','那行字是六年前的。报是报了，没人来修。')})
 // the bridge
 goSpot(5250,({g,solid,kit})=>{const y=-.0,D=(z0,z1,tilt=0,dy=0)=>{const m=group(g,0,dy,(z0+z1)/2);m.rotation.x=tilt;const L=abs(z1-z0);box(m,con,0,-.28,0,9.4,.5,L);box(m,mat(0x4d5058),0,-.02,0,8.6,.05,L);for(const s of [-1,1]){box(m,con,s*4.6,.24,0,.22,.5,L);for(let z=-L/2+.6;z<L/2;z+=2.2)box(m,steel,s*4.6,.82,z,.09,.8,.09);box(m,steel,s*4.6,1.2,0,.08,.10,L)}return m}
  D(13.6,8.2);D(-13.6,-7.4);const f=D(5.4,-1.6,.42,-1.7);f.rotation.z=.16;for(const [z,h] of [[8.4,3.6],[-7.6,3.6],[.6,1.7]])for(const x of [-2.7,2.7]){box(g,con,x,-.5-h/2,z,1.1,h,1.0)}for(let i=0;i<10;i++){const a=i%2?8.0:-7.2;rod(g,rust,[-4+i*.9,-.2,a],[-4+i*.9+.2*sin(i*3),-.55-.4*abs(sin(i*5)),a+(i%2?-1:1)*(.5+.6*abs(sin(i*2)))],.022,5)}
  for(const [z,s] of [[17.6,1],[-17.6,-1]]){for(const x of [-2.9,0,2.9]){const b=box(g,con,x,.42,z,2.3,.84,.5);b.rotation.y=.10*sin(x*3+z)}solid(0,z,8.8,.6,.1)}
  niBoard(g,'桥断　绕行 ↘',3.6,20.4,2.7,1.7,0,'#b5402f','#fff1d8')})
 for(const [t,s] of [[5204,1],[5298,-1]])goSpot(t,({g})=>{for(const e of [-3.6,3.6]){const x=nrX(t)+goFordX(t)+e,p=g.parent.worldToLocal(V(x,0,-t));const y=rlHeight(x,-t)-nrY(t);rod(g,wood,[p.x,y-.2,p.z],[p.x+.05,y+1.5,p.z],.05,6);box(g,red,p.x+.05,y+1.42,p.z,.13,.26,.13)}})
 // cars that did not make the bends, a slide on the far slope
 goSpot(4420,({solid,wreck})=>{wreck('sedan',vlAt(-3.4,.0,2,.35),'#7d8f98',71);solid(-3.4,2,2.6,4.6,.0)});goSpot(4486,({g,wreck})=>{const x=11.5,y=rlHeight(nrX(4486)+x,-4486)-nrY(4486);wreck('hatch',vlAt(x,y+.55,0,1.3,.25,1.0),'#b0604a',72)});goSpot(4705,({solid,wreck,kit})=>{wreck('truck',vlAt(3.0,.0,-3,.12),'#6b7a5c',73);solid(3.0,-3,2.9,8,.0);kit('barrel',.6,3.6,{lean:1.5,y:.25,yaw:.4});kit('litter',1.6,5)})
 goSpot(5470,({g,solid,kit})=>{const R=vlRnd(99);for(let i=0;i<22;i++){const x=6.4-R()*7.2,z=(R()-.5)*13,s=.35+R()*1.1*(x>1?1.25:.6);if(x<.2&&s>.7)continue;kit(['stone_a','stone_b','stone_d','stone_c'][i%4],x,z,{y:-.12*s,yaw:R()*6,s})}solid(4.4,0,4.4,11,.0);solid(1.7,-1.5,1.2,6,.0);kit('log',2.4,5.4,{yaw:.9,s:.8,y:.2})})
 goSpot(5640,({solid,wreck})=>{wreck('wagon',vlAt(2.9,.0,0,-.2),'#8f8a6a',77);solid(2.9,0,2.4,4.8,.0)})
 niBoardAt(4168,'急弯下坡　3 公里');niBoardAt(5150,'前方大桥')
 // spray
 const n=touch?90:160,q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3).fill(-999),3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'#fff');r.addColorStop(.5,'#fffc');r.addColorStop(1,'#fff0');x.fillStyle=r;x.fillRect(0,0,32,32);GO.foam=new T.Points(q,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.085,transparent:true,depthWrite:false,color:0xf2f6f4}));GO.foam.frustumCulled=false;GO.foam.visible=false;scene.add(GO.foam);{const m=GO.haze=new T.Mesh(new T.CylinderGeometry(600,600,1,64,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{c:{value:new T.Color()}},vertexShader:'varying float v;void main(){v=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float v;void main(){gl_FragColor=vec4(c,smoothstep(1.,.45,v)*.96);\n#include <colorspace_fragment>\n}'}));m.scale.y=130;m.renderOrder=1;m.frustumCulled=false;m.visible=false;scene.add(m)}GO.fp=Array.from({length:n},()=>({l:0,p:V(),v:V()}));GO.fi=0
 // the raised intake
 const s=GO.sn=group(wagon),part=(name,f)=>{const g=group(s);g.name=name;g.userData.assembly={name,motion:'turn'};f(g);return g},K=mat(0x2f3336),Q=[[.80,.96,-1.36],[.93,1.02,-1.18],[.94,1.10,-1.02],[.86,1.44,-.70],[.80,1.70,-.50],[.80,1.94,-.47]]
 part('波纹管',g=>{for(let i=0;i<Q.length-1;i++){rod(g,K,Q[i],Q[i+1],.042,10);const a=V(...Q[i]),b=V(...Q[i+1]),L=a.distanceTo(b);for(let u=.04;u<L;u+=.05){const w=a.clone().lerp(b,u/L),k=cylinder(g,K,w.x,w.y,w.z,.050,.018,12);k.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}oval(g,K,...Q[i+1],.045,.045,.045)}});part('卡箍',g=>{for(const [x,y,z] of [[.93,1.06,-1.10],[.90,1.27,-.86],[.82,1.62,-.55]]){const k=cylinder(g,chrome,x,y,z,.058,.03,14);k.rotation.set(.9,0,.2);box(g,chrome,x-.05,y,z,.08,.03,.03)}});part('防雨帽',g=>{rounded(g,K,.80,2.0,-.50,.15,.15,.22,.03);for(let i=0;i<4;i++)box(g,chrome,.80,1.95+i*.032,-.612,.12,.010,.01)});for(const g of s.children)batch(g);s.visible=false
}
function niBoardAt(t,text){goSpot(t,({g})=>niBoard(g,text,6.6,0,2.9,1.7,0,'#46704f','#f6f0dc'))}
const goSnork=()=>{if(GO.sn)GO.sn.visible=NI.snork===2;for(const q of GO.items)q.root.visible=!NI.got[q.id]}
{const h=homeScene;homeScene=()=>{h();if(NI.ready){goScene();emScene();GD.items=null}}}
{const g=gdItems;gdItems=()=>{const L=g();return niIs('gorge')?[...L,...GO.items]:L}}
// ---------- every frame: put the ground under her feet
function goTick(){
 const w=mode==='walk',x=w?walkPos.x:wagon.position.x,t=w?-walkPos.z:d,O=goG(x,t),on=t>4080||GO.O!==0;if(GO.haze)GO.haze.visible=on&&t>4080;if(!on)return;GO.O=O;GO.haze.position.set(cam.position.x,-8,cam.position.z);GO.haze.material.uniforms.c.value.copy(scene.fog.color).lerp(GO.wh??=new T.Color(0xffffff),.10)
 if(RL.root)RL.root.position.y=-O;for(const [g,q] of NI.groups)g.position.y=nrY(q)-O;for(const [g] of WD.groups)g.position.y=-O;if(WD.flood)WD.flood.position.y=.055-O
 if(w)wagon.position.y=.012+goG(wagon.position.x,d)-O;for(const [b,q] of GD.beams)if(q.s>4100)b.position.y=nrY(q.s)-O
 GO.near=niOn()&&t>4100?clamp(1-abs(x-nrX(t)-goRiv(t))/90):0}
{const c0=camera;camera=function(){goTick();c0();if(GO.inv){wagon.updateMatrixWorld(true);GO.inv.value.copy(wagon.matrixWorld).invert()}}}
{const c0=canStand;canStand=(x,z)=>{const t=-z;if(t<4110)return c0(x,z);if(t>NR.end+10||goDepth(x,t)>.55)return false;const e=x-nrX(t),h=goG(x,t),s=Math.hypot(goG(x+.8,t)-goG(x-.8,t),goG(x,t+.8)-goG(x,t-.8))/1.6;if(abs(e)>26||s>.75&&abs(e)>7||goGap(t)&&abs(e)<4.7)return false;const dx=x-wagon.position.x,dz=z+d,a=wagon.rotation.y;if(abs(dx*cos(a)-dz*sin(a))<1.21&&abs(dz*cos(a)+dx*sin(a))<2.48)return false;return !obstacles.some(([l,h,a,b])=>x>l&&x<h&&z>a&&z<b)}}
{const u=discoveryUpdate;discoveryUpdate=()=>{u();if(!niIs('gorge')||CG.on)return;goSay();goSpray();goSound()}}
function goSay(){const t=d,k=(id,a,b)=>{if(t>a&&t<b&&mode==='drive'&&!NI.line['g'+id]){NI.line['g'+id]=1;think(id)}};k('v1',4196,4400);k('v3',4838,4960);k('v4',5176,5232);if(NI.line.gv4&&t>5184&&t<5240&&!NI.line.gv4b&&clock>(GO.b??=clock+4.2)){NI.line.gv4b=1;think('v4b')}k('v6',5422,5470)
 if(mode==='walk'&&NI.snork===1&&!busy&&d>200){const p=wagon.worldToLocal(walkPos.clone());if(p.x>.7&&p.x<2.4&&p.z<-.3&&p.z>-2.8)action('E　把进气口接高',goSnorkStart)}}
function goSpray(){const f=GO.foam,D=mode==='drive'?GO.dep||0:0,A=f.geometry.attributes.position,dt=min(.06,elapsed);f.visible=D>.05||GO.fl>0;GO.fl=D>.05?1.4:max(0,(GO.fl||0)-dt);if(!f.visible)return
 let n=D>.08&&abs(WD.v)>.8?Math.ceil(abs(WD.v)*(touch?.6:1.1)):0;while(n--){const p=GO.fp[GO.fi=(GO.fi+1)%GO.fp.length],s=Math.random()<.5?-1:1,fr=Math.random()<.7;p.l=.5+.5*Math.random();p.p.set(s*(1.0+.25*Math.random()),D+.02,fr?-1.5-.5*Math.random():1.2);wagon.localToWorld(p.p);p.p.y=GO.WL-GO.O+.04;p.v.set(s*(1+1.6*Math.random()),1.2+abs(WD.v)*.32*Math.random(),(Math.random()-.5)-.4*WD.v).applyAxisAngle(V(0,1,0),wagon.rotation.y)}
 GO.fp.forEach((p,i)=>{if(p.l>0){p.l-=dt;p.v.y-=9*dt;p.p.addScaledVector(p.v,dt);A.setXYZ(i,p.p.x,p.p.y,p.p.z)}else A.setXYZ(i,0,-999,0)});A.needsUpdate=true}
function goSound(){if(!ac)return;if(!GO.sg){const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const a=n.buffer.getChannelData(0);let y=0;for(let i=0;i<a.length;i++){y=y*.93+(Math.random()*2-1)*.22;a[i]=y*(.8+.3*sin(i/ac.sampleRate*PI*.5*3))}f.type='bandpass';f.frequency.value=620;f.Q.value=.4;GO.sg=ac.createGain();GO.sg.gain.value=0;n.loop=true;n.connect(f).connect(GO.sg).connect(ac.destination);n.start()}
 GO.sg.gain.setTargetAtTime(muted||document.hidden||mode==='cover'?0:(GO.near||0)**2*(mode==='walk'?.16:.09)+(GO.dep>.1?.05:0),ac.currentTime,.5)}
// ---------- the intake goes up
function goSnorkStart(){
 if(CG.on||NI.snork!==1)return;const g=GO.sn,parts=[...g.children],s=1;let k=0;const show=u=>parts.forEach((p,i)=>{const a=clamp(u*3.2-i);p.visible=a>0;p.position.set(.25*(1-ease(a)),.18*(1-ease(a)),0)})
 g.visible=true;action(null,null)
 cgPlay([{sec:3.0,start(){show(1);cgSheet('snork',g,parts);CG.box.querySelector('.sheet h2').textContent='高位进气管'},paper:cgSheetDraw},
  {at:.6,vo:'k_1',tail:1.1,open:0,pose:t=>{const h=cgHero();h.reset();h.bone.spine.rotation.set(-.24,0,0);h.bone.chest.rotation.set(-.10,0,0);h.bone.thighL.rotation.set(.05,.1,-.10);h.bone.thighR.rotation.set(.16,-.1,.08);h.bone.shinR.rotation.x=-.22;cgBreath(t,.5);h.ground();h.put(1.62,-1.02,PI/2);h.touch(0,[-.14,1.12+.012*sin(t*5),-.60],[.1,.3,-1],[1,0,0],.6);h.touch(1,[.20,1.02,-.62],[-.1,.2,-1],[-1,0,0],.62);h.look(.10*sin(t*.8),-.30)},late(t,u){show(u*1.25);for(const L of [.9,2.0,3.0])if(t>L&&k<L){k=L;auPlay('thud',.3,{rate:1.7})}},cam:mv([[3.3,1.62,-3.3],[1.05,1.18,-.9],38],[[3.0,1.66,-3.0],[1.0,1.24,-.85],34])},
  {at:.7,vo:'k_2',tail:1.4,open:0,start(){show(1)},cam:mv([[2.6,1.1,-3.2],[.75,1.40,-.75],38],[[2.3,2.0,-2.5],[.75,1.66,-.6],34])}],()=>{show(1);parts.forEach(p=>{p.visible=true;p.position.set(0,0,0)});NI.snork=2;goSnork();SP_ON.sig='';saveCamp()})}
// ---------- on from the first station, and the end of this stretch
function goStart(){emFix(4060,()=>{niTo('gorge');NI.fin=3;GO.O=0;buttons();think('v0');saveCamp()})}
function goEnd(){emFix(5860,()=>niPage('第四天，天黑前',[[true,'过河了。桥断了，从浅滩蹚过来的。'],[NI.snork===2,NI.snork===2?'进气口接到了车顶上，水深也不怕。':'进气口呛没呛水，全看运气。下回得接高点。'],[null,'六号台的机器冻坏了，地图板还能读一角。'],[null,'往北是五号，图上一大片白，写着：积雪路段。'],[null,'我那几件衣服，肯定不够。']],[['再待一会儿',()=>{}],['重新开始',niAgain]]))}
{const r=routeArrival;routeArrival=()=>{if(niIs('gorge')){say('到了。灯还亮着，跟我在上面看见的一样。',5);saveCamp();buttons();return}r()}}
{const p0=wdPlaces;wdPlaces=()=>{p0();if(niIs('gorge')&&abs(d-GO.END)<16&&speed<.3&&!WD.arr.g6){WD.arr.g6=1;routeArrival()}}}
