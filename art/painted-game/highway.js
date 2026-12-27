/* Three more kilometres of road. The landscape kit of drive3/landscape.js (grass, trees, poles, verge, damage, terrain shader) is used
   again on a new line, 88 m at a time: built ahead of the car one small job per frame, dropped behind it. The old fork is not built. */
const NR={a:300,end:5960,size:88,ahead:touch?4:5,cells:new Map(),jobs:[],stops:[],shift:{value:0},ready:false}
const nrX=t=>{if(t<300)return route(t);if(t>4100)return goX(t);const u=t-300,k=ease(u/240)*ease((4010-t)/220);return k*(24*sin(u/196)+15*sin(u/88+.7)-6*sin(u/47))}
const nrBiome=t=>t>4100?goBiome(t):({wood:ease((t-760)/160)*ease((1650-t)/180),wet:ease((t-1700)/160)*ease((2560-t)/160),bare:ease((t-2560)/160)})
// the pass: the road goes through a notch in bare hills
const nrPass=t=>ease((t-2630)/90)*ease((3110-t)/90)
const nrStop=(x,z,m=0)=>NR.stops.some(s=>{const q=x-nrX(s.d);return abs(-z-s.d)<s.len+m&&(s.side>0?q>3.2&&q<s.wide+m:q<-3.2&&q>-s.wide-m)})
rlWays.length=1;chapterLandscape=()=>{} // set before init() reaches them
{
 const h0=rlHeight,far=(x,z)=>{const t0=-z,e=abs(x-nrX(t0)),ps=nrPass(t0),wd=nrBiome(t0).wood||0,wt=t0<4100?nrBiome(t0).wet:0,n=noise(x*.013+3,z*.011),m=noise(x*.0052+11,z*.0045+5);const a0=.02+ease((e-16)/60)*(1.2+3.2*n)*(1-.95*wt*(1-ease((e-100)/60)))-wt*ease((e-8)/5)*(1-ease((e-100)/40))*(.30-.42*ease((n-.62)/.2))+wd*ease((e-9)/26)*(2.2+5*n)+(ps?ps*(ease((e-9.8)/(9+7*n))*(8+11*n)+ease((e-26)/50)*(10+20*m)+2.2*abs(noise(x*.09,z*.08)-.5)*ease((e-11)/6)):0);return a0+ease((e-70)/130)*(5+30*m*m)+ease((e-190)/160)*(16+66*m)}
 rlHeight=(x,z)=>{if(z>-480)return h0(x,z);const k=ease((-z-480)/110);if(z<-4100)return goHeight(x,-z,far(x,z));return mix(k<1?h0(x,max(z,-558))*ease((abs(x-nrX(-z))-9)/16):0,far(x,z),k)}
}
function nrTerrain(z0){ // ground of one cell, finer beside the road
 const go=-z0>4060,X=[];for(let x=0;x<440;x+=go?x<72?3.5:x<120?8:x<240?20:50:x<48?6:x<120?12:x<240?24:50)X.push(x);if(!go&&nrPass(-z0+44)>.02){X.length=0;for(let x=0;x<440;x+=x<48?2.6:x<120?8:x<240?20:50)X.push(x)}const L=[...X.slice(1).reverse().map(v=>-v),...X],nz=go?26:12,P=[],C=[],B=[],I=[],mid=nrX(-z0+NR.size/2)
 const k0=go?-1:0,k1=go?nz+1:nz;for(let j=k0;j<=k1;j++)for(const u of L){const z=z0-clamp(j,0,nz)*NR.size/nz,x=mid+u,y=rlHeight(x,z)-.022-(j<0||j>nz?5:0),s=Math.hypot(rlHeight(x+3,z)-y,rlHeight(x,z-3)-y)/3,g=noise(x*.03,z*.03),b=nrBiome(-z),rock=clamp((s-.42)*2.2)*ease((go?y+58:y)/(nrPass(-z)>.02?2.4:9)),gr=go?goGravel(x,-z):0;P.push(x,y,z);const v=.86+.22*g;C.push(mix((.300-.06*b.wet)*v,.40*v,gr),mix((.262+.018*b.wet)*v,.375*v,gr),mix((.150+.03*b.wet)*v,.31*v,gr),1);const l=clamp(.72+.9*(rlHeight(x+4,z)-rlHeight(x-4,z))/8*-1);B.push(l,clamp(.96-s*.5,.4,1),0,rock)}
 const w=L.length;for(let j=0;j<k1-k0;j++)for(let i=0;i<w-1;i++){const a=j*w+i;I.push(a,a+1,a+w,a+1,a+w+1,a+w)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,4));g.setAttribute('bake',new T.Float32BufferAttribute(B,4));g.setIndex(I);g.computeVertexNormals();return g
}
function nrRoad(a,b){const P=[],U=[],I=[];let n=0;for(let t=a;t<=b+.01;t+=2.2){const y=-Math.atan2(nrX(t+1)-nrX(t-1),2);for(const s of [-4.47,4.47]){P.push(nrX(t)+s*cos(y),nrY(t)+.018,-t-s*sin(y));U.push(s<0?0:1,t/30)}if(n&&!goGap(t-1.1))I.push(n*2-2,n*2-1,n*2,n*2-1,n*2+1,n*2);n++}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
function nrTree(x,z,h,dead,r,own){
 const grove=noise(x*.021+3,z*.019+8),k=dead?5+Math.floor(r()*3):r()<.24?3:grove<.36?4:grove<.54?(r()<.6?2:0):r()<.5?0:1,name=RL_KINDS[k],s=h/RL.info.sprites[name].height*(k===2?1.12:1.04),y=rlHeight(x,z)-.06,sp=.6+1.25*r(),v=.86+.20*r()
 const t={x,z,h,dead,k,y,s,own,m:new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),r()*PI*2),V(s*(.88+.16*sp),s,s*(.88+.16*sp))),c:new T.Color(v*(.96+.08*r()),v,v*(.94+.08*r())),flip:r()<.5?1:0,shade:v};RL.plan.trees.push(t);if(abs(x-nrX(-z))<66)nrBlock(own,x-.4,x+.4,z-.4,z+.4)
}
const nrBlock=(own,...b)=>{b.own=own;obstacles.push(b)}
function nrCell(i){
 const c={i,meshes:[],z0:-(256+i*NR.size),r:rlDice(5501+i*977)},{z0,r}=c,z1=z0-NR.size,a=max(300,-z0),b=-z1;NR.cells.set(i,c)
 const keep=f=>{const n=RL.root.children.length,g=RL.grass.length;f();for(const m of RL.root.children.slice(n))c.meshes.push(m);c.grass=(c.grass||[]).concat(RL.grass.slice(g))}
 const add=(g,m,name)=>{const o=new T.Mesh(g,m);o.name=name;o.receiveShadow=true;o.castShadow=false;RL.root.add(o);return o},live=()=>NR.cells.get(i)===c
 const J=f=>NR.jobs.push(()=>{if(live())f()})
 if(b>300)J(()=>keep(()=>{if(-z1>560)add(nrTerrain(z0),rlMaterial('terrain'),'RL_NR_ground');add(nrRoad(a,min(b,NR.end+40)+.4),NR.tar,'RL_NR_road')}))
 if(b>300)J(()=>keep(()=>{const d0=rlDice;rlDice=s=>d0(s+i*131);rlWays.splice(0,9,[nrX,4.47,9,0],[nrX,4.47,a,min(b,NR.end+40)]);rlVerge();rlDamage();rlWays.splice(0,9,[t=>route(t),4.47,-177,300]);rlDice=d0;if(b>4100)goLay(RL.root.children.slice(-2))}))
 const L=[],n=touch?2100:4300,B=nrBiome(-z0+44)
 const grow=(from,to)=>{for(let q=from;q<to;q++){const z=z0-r()*NR.size,s=r()<.5?-1:1,dist=4.95+r()**1.83*50,x=nrX(-z)+s*dist*goSec(-z);if(goWet(x,z))continue;if(nrStop(x,z)&&dist<18&&r()<.94)continue;if(Math.abs(-z-1650)<4.4&&x-nrX(-z)>5.5&&x-nrX(-z)<20.5||Math.abs(-z-2536)<5.5&&x-nrX(-z)>16.5&&x-nrX(-z)<24.5)continue;const e=noise(x*.18,z*.15),h=(.37+r()*.69)*(.51+.87*e)*(.63+.37*ease((dist-4.43)/.73))*mix(1,.62,B.bare)
   const T1=rlTuft(x,z,1.13+r()*.88,h,r()*PI,e,r(),r()<.11&&dist<11?1:0,dist,r);if(r()<B.wet*.55)T1[6]=9;L.push(T1)}
  for(let q=from;q<to*.32;q++){const z=z0-r()*NR.size,s=r()<.5?-1:1,x=nrX(-z)+s*(5+r()**1.5*11)*goSec(-z);if(nrStop(x,z)||goWet(x,z)||Math.abs(-z-2536)<5.5&&x-nrX(-z)>16.5&&x-nrX(-z)<24.5)continue;const k=r(),e=noise(x*.2,z*.2),kind=k<.8?5:k<.9?10:11,t=new T.Color(0xc4cf86).lerp(new T.Color(0xfff0b8),e).multiplyScalar(.95+.25*r()),h=kind===5?.20+.24*r():.24+.26*r();L.push([x,rlHeight(x,z)-.05,z,r()*PI,kind===5?.42+r()*.45:h*1.25,h,kind,0,t.r,t.g,t.b])}}
 J(()=>grow(0,n/2));J(()=>grow(n/2,n));J(()=>keep(()=>rlField(L,'nr'+i+'_')))
 J(()=>{ // trees and everything solid
  const m=Math.round(mix(14,84,B.wood)*mix(1,.35,max(B.bare,B.wet||0))*(touch?.8:1));for(let q=0;q<m;q++){const z=z0-r()*NR.size,x=nrX(-z)+(r()<.5?-1:1)*(mix(17,9.5,B.wood)+r()**1.25*78);if(nrStop(x,z,5)||goWet(x,z,5)||goView(x,z))continue;nrTree(x,z,(3+r()*8)*mix(1,1.25,B.wood),r()<mix(.24,.86,max(B.wet,B.bare*.7)),r,i)}
  const g=[],Q=new T.Quaternion(),E=new T.Euler(),put=(name,x,z,{y,yaw=0,s=1,sy,lean=0,roll=0,tint}={})=>{if(RL.geo[name])g.push([RL.geo[name],new T.Matrix4().compose(V(x,y??rlHeight(x,z),z),Q.setFromEuler(E.set(lean,yaw,roll,'YXZ')).clone(),V(s,sy??s,s)),tint])}
  const wires=[];for(let k=Math.ceil((-z0+24)/28);k*28-24<b;k++){const t=k*28-24;if(t<300||t>4080&&(t<4140||t>5180&&t<5330||t>NR.end-20))continue;const x=nrX(t)-6*goSec(t),Y=nrY(t),down=B.bare>.3?k%3===1:k%9===4;if(down){put('pole_fallen',x-3,-t,{yaw:.5+.3*sin(k),y:Y});continue}put(t%56===4?'pole_tx':'pole',x,-t,{y:Y,lean:.02*sin(k*5),roll:.03*sin(k*3)});nrBlock(i,x-.35,x+.35,-t-.35,-t+.35)
   const next=k+1,nd=B.bare>.3?next%3===1:next%9===4;for(const j of [-1,0,1]){if(nd||(k*7+j)%11===0){wires.push([[x+j,Y+7.57,-t],[x+j+.1,Y+5.6,-t-1.4],[x+j+.3,Y+2.4,-t-2.2],[x+j+.2,Y+.2,-t-3.2],[x+j-.3,Y+.05,-t-5.6]]);continue}if(t+28>4080&&t<4140||t<5180&&t+28>5180)continue;const x2=nrX(t+28)-6*goSec(t+28),Y2=nrY(t+28);wires.push(Array.from({length:9},(_,e)=>{const v=e/8;return [mix(x,x2,v)+j,mix(Y,Y2,v)+7.57-1.04*sin(v*PI),-t-v*28]}))}}
  for(let t=Math.ceil(-z0/9.7)*9.7,k=0;t<b;t+=9.7,k++)if(t>302&&t<NR.end-10&&r()>.25&&!(t>5190&&t<5325))put(r()<.2?'marker_b':'marker',nrX(t)-4.81*goSec(t),-t,{y:nrY(t)-.02,yaw:.12*sin(t),lean:.16*(r()-.5),roll:.2*(r()-.5)})
  for(let q=0;q<(touch?34:58);q++){const z=z0-r()*NR.size,s=r()<.5?-1:1,x=nrX(-z)+s*(6.6+r()**1.35*50),k=r();if(nrStop(x,z,1)||goWet(x,z)||noise(x*.05+7,z*.05)<.36)continue;const v=.80+.26*r();put(k<.2&&abs(x-nrX(-z))>16?'thicket':k<.5?'bramble':k<.88?'sage':'tumble',x,z,{y:rlHeight(x,z)-.06,yaw:r()*6.3,s:.62+r()*.55,tint:[v*1.15,v*1.12,v]})}
  for(let q=0;q<16;q++){const z=z0-r()*NR.size,x=nrX(-z)+(r()<.5?-1:1)*(5.2+r()**1.6*22),k=r();if(nrStop(x,z))continue;put(k<.4?'pebbles':k<.6?'litter':k<.8?'slab':'stone_c',x,z,{y:-z>4100?rlHeight(x,z)-.04:-.04,yaw:r()*6.3,s:.3+r()*.5})}
  if(nrPass(-z0+44)>.4)for(let q=0;q<26;q++){const z=z0-r()*NR.size,s=r()<.5?-1:1,x=nrX(-z)+s*(8.6+r()**1.4*16),k=r();put(['stone_a','stone_b','stone_d','stone_c'][q%4],x,z,{y:rlHeight(x,z)-.12,yaw:r()*6,s:.35+k*k*1.5})}
  for(let q=0;q<5;q++){const z=z0-r()*NR.size,x=nrX(-z)+(r()<.5?-1:1)*(30+r()*50),s=.8+r()*.9;put(['stone_a','stone_b','stone_d'][q%3],x,z,{y:rlHeight(x,z)-.1,yaw:r()*6,s});if(abs(x-nrX(-z))<66)nrBlock(i,x-s*.5,x+s*.5,z-s*.5,z+s*.5)}
  if(a>4060)goCell(c,g,put,r);else if(r()<.4){const s=r()<.5?-1:1,t0=-z0+r()*50;for(let q=0;q<14;q++){const t=t0+q*1.38,x=nrX(t)+s*7.35;if(nrStop(x,-t,1))continue;put('fence_post'+q%2,x,-t,{y:0,yaw:q*2,lean:.12*sin(q*7),roll:.1*sin(q*4)});if(r()>.3)put(r()<.25?'fence_broken':'fence_rail',x,-t+.02,{y:.5+.03*sin(q*9),yaw:Math.atan2(nrX(t+1.38)-nrX(t),1.38)*-1,roll:.3*sin(q)})}}
  if(B.wet>.5&&i%2)for(let q=0;q<7;q++){const z=z0-r()*NR.size,x=nrX(-z)+(r()<.5?-1:1)*(20+r()*40);put('tyre',x,z,{y:.02,yaw:r()*6,lean:r()*.3})}
  keep(()=>{if(g.length){const o=rlSolid(rlJoin(g),'nr_side'+i,!touch);RL.side.push(c.side=[o,z1,z0])}if(wires.length)rlSolid(nrWires(wires),'nr_wires',false)
   if(a>4060)goWater(c);else if(B.wet>.4)for(const s of [-1,1]){const w=new T.Mesh(nrPool(c,s),NR.water);w.name='RL_NR_water';RL.root.add(w)}})
  RL.eye.set(1e9,0,0)})
}
function nrWires(W){const P=[],N=[],U=[],C=[],I=[],s=RL.info.atlas.strips.iron,v=(s[0]+s[1]*.5)/RL.info.atlas.size[1];for(const w of W){const b=P.length/3;w.forEach((q,i)=>{for(let k=0;k<3;k++){const a=k*2.094;P.push(q[0]+.017*cos(a),q[1]+.017*sin(a),q[2]);N.push(cos(a),sin(a),0);U.push(.01*i,v);C.push(150,150,160,0)}if(i)for(let k=0;k<3;k++){const a=b+(i-1)*3+k,c=b+(i-1)*3+(k+1)%3;I.push(a,c,a+3,a+3,c,c+3)}})}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(C),4,true));g.setIndex(I);return g}
function nrPool(c,s){const P=[],I=[];let n=0;for(let j=0;j<=16;j++){const z=c.z0-j*NR.size/16,m=nrX(-z),B=ease((-z-1760)/120)*ease((2300+z)/90),e=mix(17,8.4,B)+(2.4*sin(z*.05+s)+1.4*sin(z*.13))*(1-.5*B),w=mix(20,96,B)+10*sin(z*.031+s*2);P.push(m+s*e,.10,z,m+s*(e+w),.10,z);if(j)s>0?I.push(n-2,n-1,n,n-1,n+1,n):I.push(n-2,n,n-1,n-1,n,n+1);n+=2}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function nrDrop(i){const c=NR.cells.get(i);if(!c)return;NR.cells.delete(i);for(const m of c.meshes){m.removeFromParent();m.geometry.dispose()}for(const q of c.grass||[]){q.g0.dispose();q.g1.dispose()}RL.grass=RL.grass.filter(q=>!(c.grass||[]).includes(q));RL.side=RL.side.filter(q=>q!==c.side);RL.plan.trees=RL.plan.trees.filter(t=>t.own!==i);for(let k=obstacles.length-1;k>=0;k--)if(obstacles[k].own===i)obstacles.splice(k,1);RL.eye.set(1e9,0,0)}
function nrInit(){
 if(!RL.ok)return false
 NR.tar=pavement(false);NR.water=rlArm(new T.MeshLambertMaterial({color:0x5d747c,transparent:true,opacity:.93,side:T.DoubleSide}),'nrwater',{end:`{vec3 e=normalize(vRl-cameraPosition);vec2 r=rlRings(vRl.xz)*.16*rlRain+(vec2(wgN(vRl.xz*1.3+rlTime*.5),wgN(vRl.zx*1.4-rlTime*.4))-.5)*.05;vec3 k=rlAir(reflect(e,normalize(vec3(r.x,1.,r.y))));outgoingLight=mix(outgoingLight*.6,k*.92,.30+.65*pow(1.-abs(e.y),3.));}`})
 // more room for near trees and far ones
 RL.lods=RL.lods.map(q=>q.map((m,l)=>{const o=new T.InstancedMesh(m.geometry,m.material,touch?46:80);o.name=m.name;o.frustumCulled=false;o.castShadow=m.castShadow;o.receiveShadow=m.receiveShadow;o.count=0;o.visible=false;if(m.customDepthMaterial)o.customDepthMaterial=m.customDepthMaterial;RL.root.add(o);m.removeFromParent();return o}))
 RL.far.m.removeFromParent();RL.far=rlSprites(700,'trees');const cap=touch?46:80,s0=rlSort;rlSort=p=>{const seen=RL.plan.trees;if(seen.length>690)RL.plan.trees=seen.slice(-690);s0(p);for(const q of RL.lods)for(const m of q)m.count=min(m.count,cap);RL.plan.trees=seen}
 // the mountains at the end of the valley stay as far away as they look
 const old=RL.mats.terrain;delete RL.mats.terrain;const m=rlMaterial('terrain'),f=m.onBeforeCompile;RL.mats.terrain=old;m.customProgramCacheKey=()=>'rl:terrain:far';m.onBeforeCompile=s=>{f(s);s.uniforms.nrShift=NR.shift;s.fragmentShader='uniform float nrShift;\n'+s.fragmentShader.replace('vec2 p=vRl.xz;','vec3 vS=vRl-vec3(0.,0.,nrShift);vec2 p=vS.xz;').replace('vRl.x*.7+vRl.z*.7','vS.x*.7+vS.z*.7').replace('.12*(vRl.x-vRl.z)','.12*(vS.x-vS.z)')}
 NR.ring=RL.root.children.filter(o=>/^RL_Terrain_\d_0$/.test(o.name));for(const o of NR.ring){o.material=m;o.frustumCulled=false}
 NR.side=RL.root.children.filter(o=>/^RL_Terrain_/.test(o.name)&&!NR.ring.includes(o));// both sides of the seam come down to the same valley floor, so no cut edge is left standing when the mountains move off
 for(const o of RL.root.children.filter(o=>/^RL_Terrain_\d_[01]$/.test(o.name))){const far=/_0$/.test(o.name),g=o.geometry=o.geometry.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=far?ease((z+760)/150):ease((-z-470)/90);if(k>0)p.setY(i,mix(p.getY(i),rlHeight(x,z)-.35,k)-(far?0:7*ease((-z-528)/14)));if(far)p.setY(i,p.getY(i)*(1-ease((z+690)/125))-3*ease((z+600)/40))}p.needsUpdate=true;g.computeVertexNormals();if(far){const b=g.attributes.bake=g.attributes.bake.clone();for(let i=0;i<b.count;i++)b.setZ(i,b.getZ(i)*.30)}} // less snow: a white field in fog reads as a hole in the mountain
 // the woods painted on those slopes belong to them: the ones on the moving mountains move, the rest stay on the ground they stand on
 {const old=RL.root.children.find(o=>o.name==='RL_woods'),A=old.geometry.attributes.sPos,B=old.geometry.attributes.sCell,n=A.count,a=[],b=[];for(let i=0;i<n;i++){const z=A.getZ(i),x=A.getX(i);if(z<-600){a.push(i);if(z>-760)A.setY(i,mix(A.getY(i),rlHeight(x,z)-.6,ease((z+760)/150))*(1-ease((z+690)/125))-.4)}else{b.push(i);if(z<-470)A.setY(i,mix(A.getY(i),rlHeight(x,z)-.6,ease((-z-470)/90)))}}
  const make=(L,name)=>{const S=rlSprites(L.length,name);L.forEach((k,i)=>{S.A.setXYZW(i,A.getX(k),A.getY(k),A.getZ(k),A.getW(k));S.B.setXYZW(i,B.getX(k),B.getY(k),B.getZ(k),B.getW(k))});S.count(L.length);return S.m};NR.ring.push(NR.woods=make(a,'woods_far'));NR.side.push(make(b,'woods_near'));old.removeFromParent()}
 {const k=scene.userData.sky;k.renderOrder=-100;k.material.depthTest=false;k.frustumCulled=false} // drawn first: the dome used to cut the mountains that stand beyond it
 NR.ready=true;return true
}
function nrTick(all=false){
 if(!NR.ready)return
 const at=mode==='walk'?-walkPos.z:d,k=Math.floor((at-256)/NR.size),last=Math.floor((NR.end+260-256)/NR.size)
 if(at>60){for(let i=max(0,k-1);i<=min(last,k+NR.ahead);i++)if(!NR.cells.has(i))nrCell(i);for(const i of [...NR.cells.keys()])if(i<k-2||i>k+NR.ahead+1)nrDrop(i)}
 const s=-max(0,at-250)-190*ease((at-250)/520);if(NR.shift.value!==s){NR.shift.value=s;for(const o of NR.ring)o.position.z=s}
 for(const o of NR.side)o.visible=at<1300
 let n=all?1e4:1;while(n--&&NR.jobs.length)NR.jobs.shift()()
}
// the car's line along the new road
{const p0=pathAim;pathAim=t=>leg===0?p0(t):leg===1?(t<300?mix(7.05,route(t)+lane,ease((t-181)/23)):NR.aim?NR.aim(t):nrX(t)+lane):p0(t)}
{const c0=canStand;canStand=(x,z)=>{if(z>-262)return c0(x,z);const t=-z;if(t>NR.end+34||abs(x-nrX(t))>25)return false;const dx=x-wagon.position.x,dz=z+d,a=wagon.rotation.y;if(abs(dx*cos(a)-dz*sin(a))<1.21&&abs(dz*cos(a)+dx*sin(a))<2.48)return false;return !obstacles.some(([l,h,a,b])=>x>l&&x<h&&z>a&&z<b)}}
{const i0=homeScene;homeScene=()=>{i0();nrInit()}}
{const f0=camera;camera=function(){nrTick();f0()}}
