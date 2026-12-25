/* What the storm is, shown once when she first sees it: the front on the road behind her, its foot through a long lens, and one shot from
   inside it. The outer rain starts here and grows as the front comes closer (night.js, forecast). */
const ST={bolts:[],life:0}
function stInit(){
 const r=vlRnd(77);for(let n=0;n<4;n++){const P=[],I=[],todo=[[0,150+r()*40,.75,60,0]];while(todo.length){let [x,y,w,len,dir]=todo.pop(),n0=P.length/3,k=0;for(let i=0;i<len;i++){P.push(x-w,y,0,x+w,y,0);k++;if(y<=0)break;if(w>.3&&r()<.17)todo.push([x,y,w*.42,4+r()*8|0,r()<.5?-1.6:1.6]);x+=(r()-.5)*15+dir*3;y=Math.max(0,y-(5+r()*7));w*=.985}for(let i=1;i<k;i++){const b=n0+i*2;I.push(b-2,b-1,b,b-1,b+1,b)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xf2f4ff,fog:false,toneMapped:false,side:T.DoubleSide,transparent:true,depthWrite:false}));m.visible=false;m.frustumCulled=false;scene.add(m);ST.bolts.push(m)}
 // loose things that a wind like this picks up
 const n=touch?90:150,g=new T.BoxGeometry(1,1,1),m=ST.junk=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff}),n);m.frustumCulled=false;m.visible=false;m.castShadow=false;const c=new T.Color();ST.j=[];for(let i=0;i<n;i++){const k=r(),s=k<.12?[1.5+r(),.03,.8]:k<.45?[.9+r()*1.3,.05,.16]:[.12+r()*.16,.02,.09+r()*.1];ST.j.push([r(),r(),r(),s,.6+r()*.8,r()*6]);m.setColorAt(i,c.set(k<.12?0x7f929a:k<.45?0x6a4f38:0x6d7a3a).multiplyScalar(.7+r()*.6))}scene.add(m)
 ST.ice=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xc9d6de,transparent:true,opacity:.75}),touch?260:460);ST.ice.frustumCulled=false;ST.ice.visible=false;scene.add(ST.ice)
 if(RL.ok&&RL.geo.pole){ST.pole=new T.Mesh(RL.geo.pole_tx||RL.geo.pole,rlMaterial('nature'));ST.pole.visible=false;ST.pole.frustumCulled=false;scene.add(ST.pole)}
}
{const h=homeScene;homeScene=()=>{h();stInit()}}
function stBolt(x,z){const b=ST.bolts[Math.random()*ST.bolts.length|0];if(!b)return;for(const q of ST.bolts)q.visible=false;const a=wagon.rotation.y+PI+(Math.random()-.5)*1.7+(niIs('hit','night')?(Math.random()-.5)*3:0),D=niIs('hit','night')?230:360;b.position.set(x??wagon.position.x-sin(a)*D,0,z??wagon.position.z-Math.cos(a)*D);b.lookAt(cam.position.x,0,cam.position.z);b.visible=true;ST.life=.34}
{const t0=niTick;niTick=dt=>{t0(dt);if(ST.life>0){ST.life-=dt;for(const b of ST.bolts)if(b.visible){b.material.opacity=ST.life>.24||ST.life<.17?1:.25;if(ST.life<=0)b.visible=false}}}}
const stW=(e,a,f)=>[wagon.worldToLocal(V(...e)).toArray(),wagon.worldToLocal(V(...a)).toArray(),f]
function stInside(t){ // everything that says "inside": set for this one frame, the game sets its own values again on the next
 frontSky.wall.value=0;frontSky.storm.value=1;frontSky.cover.value=1;frontSky.daylight.value=.34+.5*NI.flash;scene.fog.density=.034;scene.fog.color.set(0x2f3b41).lerp(new T.Color(0xb9c4cc),NI.flash*.5);const f=NI.flash;sun.intensity=.12+1.8*f;hemi.intensity=.42+1.9*f;RL.gust.value=2.6;scene.userData.breeze.value=t*9;RL.rain.value=1
 const w=wetness,h=hail,c=clock,ch=chase;wetness=1;hail=1;chase=true;clock=c+t*1.6;paintRain();rainMesh.material.opacity=.62;wetness=w;hail=h;clock=c;chase=ch
 const m=ST.junk,p=cam.position,q=new T.Quaternion(),E=new T.Euler(),M=new T.Matrix4();m.visible=true;ST.j.forEach(([u,v,k,s,sp,a],i)=>{const x=((u+t*.62*sp)%1-.5)*46,y=.3+v*v*8+1.1*sin(t*3*sp+a),z=(k-.5)*30;M.compose(V(p.x+x,y,p.z+(z<0?z-5:z+5)),q.setFromEuler(E.set(t*5*sp+a,t*3.1+a,t*6*sp)),V(...s));m.setMatrixAt(i,M)});m.instanceMatrix.needsUpdate=true
 const H=ST.ice;H.visible=true;for(let i=0;i<H.count;i++){const h=i*.6180339,u=(h*7.1)%1,v=(h*3.7+t*(1.5+u*.5))%1,x=((h*11.3+t*.9)%1-.5)*26;E.set(0,0,-.72);const big=i%9===0?2.2:1;M.compose(V(p.x+x,p.y+7-v*9.5,p.z-1.5-((h*5.9)%1)*15),q.setFromEuler(E),V(.018*big,.26+.25*u,.018*big));H.setMatrixAt(i,M)}H.instanceMatrix.needsUpdate=true
}
function stReveal(){
 NI.cg=true;const c0=cruise,x0=route(62);cruise=true;stopped=false;chase=false;const end=()=>{ST.junk.visible=ST.ice.visible=false;if(ST.pole)ST.pole.visible=false;for(const b of ST.bolts)b.visible=false;NI.cg=false;NI.f=d-1500;NI.flash=0;cruise=true;buttons();niSay('front','雨先到了。沿路能拿的拿，天黑前赶到水文站。',6)}
 const sky=w=>{frontSky.wall.value=w;scene.fog.density=.0062}
 let k=0;const strike=(t,at,x,z)=>{if(k<at.length&&t>at[k]){k++;NI.flash=1;stBolt(x,z);niThunder(.25)}}
 cgPlay([
  {sec:5,say:'后视镜里，云墙又起来了。',start(){k=0},late:t=>{sky(.62);strike(t,[2.6])},cam:mv([[-1.5,.85,-6.4],[.5,2.1,6],40],[[-2.6,.62,-5.2],[.8,3.3,8],44])},
  {sec:4.6,say:'它走过的地方，电线杆是一排一排倒的。',start(){k=0},late:t=>{sky(.80);strike(t,[.7,2.9],wagon.position.x+(k?-46:30),wagon.position.z+330)},cam:mv([[1.2,2.7,9],[1.5,13,120],25],[[1.2,2.9,9],[.5,15,120],21])},
  {sec:6.2,say:'那里面，冰雹有拳头大，风能把铁皮屋顶掀走。',start(){k=0;ST.fell=0;if(ST.pole){ST.pole.visible=true;ST.pole.position.set(x0-5.4,0,-62);ST.pole.rotation.set(0,0,0)}},late(t){strike(t,[.5,2.3,4.4],x0+18,-150);stInside(t);if(ST.pole){const u=clamp((t-2.35)/1.5);ST.pole.rotation.z=-1.45*u*u*u-.03*sin(t*9)*(1-u)}},cam:u=>{const s=.05*sin(u*61)+.03*sin(u*143);return stW([x0+3.4+s,1.15+s*.6,-49],[x0-1.8+s*3,3.0+s*2,-66],58)}}
 ],end)
}
