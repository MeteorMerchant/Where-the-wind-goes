/* 第一晚: from 白草坡 to dawn. One rule carries it: a storm front runs up the road from behind at a steady pace. Every stop costs time,
   what was found and fitted decides the night, and a light far off gives a reason to drive on.
   phase: road (as before) > race > hit > night > sleep > dawn > after > end */
const NI_KEY="wind-road-first-night-1"
const NI={map:{},got:{},phase:'road',f:-1e4,v:10.4,t:0,still:0,flash:0,next:5,halt:0,built:0,lit:0,answer:0,said:0,look:{},groups:[],roofs:[],START:810,SHED:3290,LAST:4060,line:{}}
const niOn=()=>!campSample&&!routeSample,niIs=(...p)=>niOn()&&p.includes(NI.phase),niGap=()=>d-NI.f,niShed=()=>underRoof(wagon.position.x,wagon.position.z)
const NI_STOPS=[{d:905,name:'翻倒的货车',len:13,wide:17,side:1},{d:1650,name:'旧加油站',len:17,wide:22,side:1},{d:2400,name:'弃营',len:13,wide:19,side:1},{d:3290,name:'水文站',len:17,wide:19,side:1},{d:4060,name:'七号中继台',len:9,wide:12,side:1},{d:4262,name:'观景台',len:11,wide:12,side:1},{d:5050,name:'抽水房',len:12,wide:18,side:1},{d:5860,name:'六号中继台',len:9,wide:12,side:1}]
NR.stops.push(...NI_STOPS)
const niYaw=t=>-Math.atan2(nrX(t+1)-nrX(t-1),2)
// ---------- places
function niPlace(s,f){
 const g=group(scene,nrX(s.d),0,-s.d);g.rotation.y=niYaw(s.d);g.updateMatrixWorld(true);const at=(x,y,z)=>g.localToWorld(V(x,y,z)),stat=group(g)
 const solid=(x,z,w,l,e=.2)=>{const c=at(x,0,z);obstacles.push([c.x-w/2-e,c.x+w/2+e,c.z-l/2-e,c.z+l/2+e])}
 const item=(id,x,z,y=.03)=>{const p=plans.find(p=>p.id===id)||supplyPlans.find(p=>p.id===id),o=homeParts[id]&&plans.includes(p)?homeParts[id]:supplyMeshes[id],c=at(x,y,z);p.x=c.x;p.z=c.z;o.position.copy(c);o.rotation.y=g.rotation.y}
 const wreck=(kind,M,col,seed)=>{const b=vlBuilder();vlCar(b,M,kind,col,vlRnd(seed));const q=b.done();q.deleteAttribute('kind');const m=new T.Mesh(q,NI.carMat??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;g.add(m)}
 const kit=(name,x,z,o={})=>{if(!RL.ok||!RL.geo[name])return;(kit.l??=[]).push([RL.geo[name],new T.Matrix4().compose(V(x,o.y??0,z),new T.Quaternion().setFromEuler(new T.Euler(o.lean||0,o.yaw||0,o.roll||0,'YXZ')),V(o.s||1,o.s||1,o.s||1)),o.tint])}
 f({g:stat,top:g,at,solid,item,wreck,kit,roof:(x,z,w,l)=>NI.roofs.push([g,x,z,w,l]),look:(x,z,text,...say)=>{const c=at(x,0,z);NI.look[s.d+':'+x]={x:c.x,z:c.z,text,say}}})
 if(kit.l){const o=rlSolid(rlJoin(kit.l),'ni_side'+s.d,!touch);g.add(o)}batch(stat);NI.groups.push([g,s.d]);return g
}
function niBoard(p,text,x,z,w=2.3,y=1.55,yaw=0,bg='#6d5a43',fg='#efe3c4'){const g=group(p,x,0,z);g.rotation.set(.03,yaw,.02);for(const s of [-1,1])box(g,wood,s*w*.36,y*.55,-.03,.07,y*1.1,.06);box(g,wood,0,y,0,w,.50,.035);label(g,text,0,y,.024,w*.95,.42,bg,fg,58)}
function niScene(){
 const metal=paint(0,0x8faaa2),plaster=paint(1,0xbabca6),gravel=pavement(true),pad=(g,x,z,w,l)=>box(g,gravel,x,-.043,z,w,.10,l)
 niPlace(NI_STOPS[0],({g,solid,item,wreck,kit,look})=>{ // a truck that left the road, its load across the verge
  wreck('truck',vlAt(10.6,1.12,.4,.42,.02,1.52),'#5b7078',31);solid(10.4,.2,4.6,7.6)
  for(const [x,z,y,s,c] of [[7.1,4.6,.7,.55,0x8a6c4b],[7.9,5.4,.2,.62,0x7b5e42],[6.6,2.7,1.4,.46,0x93765a],[7.0,-3.9,.4,.58,0x7b6248],[8.3,-4.9,1.1,.5,0x8a6c4b]]){const q=box(g,paint(3,c),x,s/2-.02,z,s*1.25,s,s);q.rotation.y=y;solid(x,z,s,s,.05)}
  const sheet=rounded(g,paint(3,0x64757c),8.9,.09,3.6,1.9,.09,1.3,.04);sheet.rotation.set(.04,.5,.05);for(let i=0;i<5;i++){const q=cylinder(g,trim,5.6+i*.5,.05,-2.4+sin(i*4)*1.2,.05,.5);q.rotation.set(PI/2,i*1.3,0)}
  kit('tyre',6.3,-5.6,{yaw:.4});kit('barrel',9.7,-6.0,{yaw:1,lean:1.4,y:.25});kit('litter',7.6,1.2,{s:.8});item('lamp',7.0,1.6);item('fuel',8.0,-3.4)
  look(6.2,-.6,'看看驾驶室','发动机好好的，就是一点电都没有。那天晚上停下来的车，全都这样。','仪表台上贴了张纸条：「往东走的都掉头了。」……那我也别往东了。')})
 niPlace(NI_STOPS[1],({g,solid,item,kit,roof,look,wreck})=>{ // petrol station: a canopy that still keeps the rain off
  pad(g,11,0,13.6,17);const y=3.5;box(g,paint(0,0x9a5a44),10.2,y,0,7.4,.34,10.6);box(g,cream,10.2,y+.02,5.33,7.42,.24,.03);box(g,cream,6.48,y+.02,0,.03,.24,10.6);roof(10.2,0,7.4,10.6)
  for(const x of [8.2,12.2])for(const z of [-3.9,3.9]){box(g,cream,x,y/2,z,.24,y,.24);solid(x,z,.3,.3,.05)}
  for(const z of [-1.9,1.9]){box(g,plaster,10.2,.08,z,1.0,.18,2.0);rounded(g,paint(0,0x5f7f7c),10.2,.88,z,.55,1.42,.74,.04);box(g,black,9.91,1.18,z,.02,.34,.48);rod(g,black,[10.2,1.1,z+.40],[10.0,.35,z+.62],.022);solid(10.2,z,1.0,1.6,.1)}
  // kiosk: three walls and a front with an open door
  for(const [x,z,w,l] of [[19.0,0,.2,6.4],[16.9,-3.1,4.2,.2],[16.9,3.1,4.2,.2],[14.9,-2.1,.2,2.0],[14.9,1.65,.2,2.9]]){box(g,plaster,x,1.4,z,w,2.8,l);solid(x,z,w,l,.18)}
  box(g,plaster,14.9,2.5,-.45,.2,.6,1.4);box(g,paint(0,0x7d4a3a),16.9,2.92,0,4.8,.18,7.0);roof(16.9,0,4.6,6.6);box(g,black,14.78,1.5,1.65,.02,1.05,2.0);for(const z of [1.0,1.65,2.3])box(g,wood,14.75,1.5,z,.04,.13,.6)
  label(g,'加 油 / 小 卖',14.78,2.52,1.7,2.5,.42,'#4b5b57','#efe3c4').rotation.y=-PI/2;for(const h of [.75,1.35,1.95])box(g,wood,18.6,h,-.4,.5,.05,4.2);box(g,wood,16.6,.5,2.2,1.6,1.0,.6);solid(16.6,2.2,1.6,.6,.1);solid(18.6,-.4,.5,4.2,.05)
  for(let i=0;i<8;i++)box(g,[0x9c5d42,0x697f86,0xb39b65][i%3],18.55,.86+(i%3)*.6,-2.2+i*.5,.16,.17,.16)
  box(g,trim,6.0,2.2,8.4,.14,4.4,.14);solid(6.0,8.4,.2,.2,.05);box(g,rust,6.0,3.7,8.455,1.8,.9,.05);label(g,'油 · 空',6.0,3.7,8.49,1.7,.8,'#7d4a3a','#efe3c4',70)
  wreck('sedan',vlAt(13.4,-.02,7.3,2.1),'#6a6257',12);solid(13.4,7.3,3.8,3.0);kit('barrel',14.2,-5.2);kit('tyre',14.0,-6.4);kit('tyre',14.05,-6.4,{y:.22,yaw:.6});kit('litter',9.2,5.9);kit('pebbles',7.9,-7.2)
  item('battery',12.6,-4.7,.0);item('heater',16.6,-1.5,.03);item('parts',16.9,1.1,.03);look(10.2,3.4,'看看加油机','价牌还是三年前的价钱，这条路就是那年封的。','油枪上绑了根新布条，写着「没油」。看来这两天有人来过。')})
 niPlace(NI_STOPS[2],({g,solid,item,wreck,kit,look})=>{ // a camp someone left tidily
  wreck('van',vlAt(12.6,-.04,-3.2,1.25),'#7c7a5e',44);solid(12.6,-3.2,5.0,3.2);const cloth=paint(3,0x8d7a55)
  for(const [x,z] of [[7.0,1.2],[7.0,4.6],[10.8,1.2],[10.8,4.6]])rod(g,wood,[x,0,z],[x+.05,x<8?1.45:2.1,z],.04);const t=box(g,cloth,8.9,1.80,2.9,4.1,.03,3.9);t.rotation.z=.165
  for(let i=0;i<9;i++){const a=i/9*PI*2,q=oval(g,0x77726a,8.2+cos(a)*.48,.06,7.0+sin(a)*.48,.15,.11,.13);q.rotation.y=a}for(let i=0;i<4;i++)rod(g,black,[8.2-.25,.05+.03*i,7.0-.2+i*.12],[8.2+.28,.09,7.0+.18-i*.1],.035)
  for(const [x,z,a] of [[7.3,6.6,.6],[9.2,7.8,-2.2]]){const s=group(g,x,0,z);s.rotation.y=a;box(s,cloth,0,.38,0,.46,.03,.44);box(s,cloth,0,.66,.22,.46,.42,.03);for(const u of [-.21,.21])for(const v of [-.2,.2])rod(s,chrome,[u,0,v],[u,.38,-v],.012)}
  rounded(g,paint(3,0x5d7a86),9.6,.13,3.4,.62,.24,.40,.09);box(g,wood,10.2,.24,2.0,.7,.46,.46);solid(10.2,2.0,.7,.46,.05)
  kit('barrel',6.4,-1.4);kit('log',10.0,8.4,{yaw:.3,s:.5});kit('litter',7.8,.2);item('water',8.2,1.7,.03);item('locker',9.4,4.4,.03);item('meal',10.2,2.9,.03);look(8.2,7.0,'看看火堆','灰还是潮的，估计前天晚上还有人在这儿烤火。','车打不着，他们应该是走着离开的。东西都没拿……我借用一下。')})
 niPlace(NI_STOPS[3],({g,solid,kit,roof,look})=>{ // 水文站: a shed wide enough for the car
  pad(g,8.4,0,9.4,18);const y=3.15;box(g,petrol,8.2,y,0,7.6,.2,11);roof(8.2,0,7.6,11);for(let i=0;i<13;i++)box(g,metal,4.5+i*.61,y+.13,0,.05,.09,11)
  for(const z of [-5.0,0,5.0]){box(g,trim,11.6,y/2,z,.16,y,.16);solid(11.6,z,.2,.2,.05)}for(const z of [-5.0,5.0]){box(g,trim,4.75,y/2,z,.16,y,.16);solid(4.75,z,.2,.2,.05)}
  box(g,plaster,11.75,1.4,0,.2,2.8,10.6);solid(11.75,0,.3,10.6,.15);box(g,petrol,8.2,2.76,5.48,4.8,.52,.05);label(g,'河 道 / 水 文 站',8.2,2.76,5.52,4.6,.46,'#46504c','#f6e7c2');box(g,wood,11.1,.46,-1.8,.55,.10,3.0);for(const z of [-3,-.6])box(g,trim,11.1,.22,z,.45,.44,.1);solid(11.1,-1.8,.5,3.0,.05)
  box(g,cream,11.6,1.45,3.3,.06,2.6,.36);for(let j=0;j<18;j++)box(g,j%5?trim:rust,11.55,.30+j*.13,3.3,.03,.03,j%5?.15:.30);label(g,'那年夏天',11.55,2.35,2.6,.8,.22,'#8c4a38','#f5e5c4',60).rotation.y=-PI/2
  kit('barrel',10.8,-4.4);kit('tyre',10.9,4.4,{yaw:.7});look(10.7,2.9,'看看水位线','水都涨到这儿过？比图册上写的高了快两米。','别的东西都搬空了，就剩长凳上那台收音机，没人要。')})
 const relay=six=>({g,top,solid,kit,look})=>{ // a relay station that runs by itself
  pad(g,9,0,8,9);const con=paint(1,0xbabca6);for(const [x,z,w,l] of [[12.2,0,.2,4],[10.4,-1.9,3.6,.2],[10.4,1.9,3.6,.2],[8.6,-1.35,.2,1.3],[8.6,1.35,.2,1.3]]){box(g,con,x,1.25,z,w,2.5,l);solid(x,z,w,l,.12)}box(g,con,8.6,2.3,0,.2,.4,1.5);box(g,paint(0,0x5f7f7c),10.4,2.58,0,4.3,.16,4.5)
  const dr=group(g,8.6,0,.70);dr.rotation.y=-2.2;box(dr,petrol,0,1.05,-.68,.06,2.1,1.36);label(g,six?'06 / 中 继 台':'07 / 中 继 台',8.48,2.32,0,1.3,.30,'#46504c','#f6e7c2').rotation.y=-PI/2
  for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])rod(g,trim,[7.0+a*1.3,0,-4.2+b*1.3],[7.0+a*.35,11.5,-4.2+b*.35],.045,6);for(let k=0;k<8;k++){const u=k/8,v=(k+1)/8,w=q=>.65-.47*q,q=k%2?1:-1;for(const [c,e] of [[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]]){rod(g,trim,[7+c[0]*w(u),u*11.5,-4.2+c[1]*w(u)],[7+e[0]*w(v),v*11.5,-4.2+e[1]*w(v)],.022,5);rod(g,trim,[7+c[0]*w(v),v*11.5,-4.2+c[1]*w(v)],[7+e[0]*w(v),v*11.5,-4.2+e[1]*w(v)],.022,5)}}solid(7,-4.2,1.6,1.6)
  for(const y of [9.2,10.3])for(const x of [-1,1])rod(g,chrome,[7,y,-4.2],[7+x*1.2,y+.1,-4.2],.02,5);const p=group(g,10.4,2.7,0);p.rotation.x=-.5;box(p,0x24344e,0,.45,0,2.6,.05,1.5);for(let i=0;i<5;i++)box(p,0x8fa2b8,-1.04+i*.52,.48,0,.02,.01,1.5)
  const l=mesh(top,ball,new T.MeshBasicMaterial({color:0xffc46a,fog:false}),7,11.75,-4.2);l.scale.setScalar(.17);six?GO.lamp=l:NI.lantern=l;l.castShadow=false
  for(const [y,w] of [[.9,.7],[1.35,.7]])rounded(g,paint(0,0x596a70),11.7,y,-.9,.55,.40,w,.02);for(let i=0;i<5;i++)box(g,[0x9ddc9a,0xffc46a][i%2],11.41,1.35,-1.15+i*.11,.02,.03,.04);solid(11.7,-.9,.6,.8,.05);box(g,wood,11.4,.75,1.0,.9,.06,1.0);solid(11.4,1.0,.9,1.0,.02);cylinder(g,cream,11.4,.83,1.2,.045,.09)
  six?look(9.6,.2,'看看里面',()=>VO_T.y1,()=>{GO.fin=1;setTimeout(goEnd,5200);return VO_T.y2}):look(9.6,.2,'看看里面',()=>VO_T.z1,()=>VO_T.z2)}
 niPlace(NI_STOPS[4],relay(0));niPlace(NI_STOPS[7],relay(1))
 // signs along the way
 const s=group(scene);for(const [t,x,text] of [[1235,6.4,'旧风塔　封路　←']]){const g=group(s,nrX(t),0,-t);g.rotation.y=niYaw(t);niBoard(g,text,x,0)}batch(s)
 // the light in the hills and the rain that comes in through a broken window
 const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d'),r=q.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff6d8');r.addColorStop(.12,'#ffd98f');r.addColorStop(.35,'#ffb85a44');r.addColorStop(1,'#ffb85a00');q.fillStyle=r;q.fillRect(0,0,64,64)
 NI.star=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,toneMapped:false}));NI.star.scale.set(11,11,1);NI.star.visible=false;scene.add(NI.star)
 const n=70,geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));NI.leak=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xcfe2ea,transparent:true,opacity:.62}));NI.leak.frustumCulled=false;NI.leak.visible=false;wagon.add(NI.leak);NI.leakR=Array.from({length:n},()=>[Math.random(),Math.random(),Math.random()])
 NI.dim=homeLight?homeLight.intensity:0
}
{const u=underRoof,q=V();underRoof=(x,z)=>{if(z>-600)return u(x,z);for(const [g,X,Z,w,l] of NI.roofs){if(abs(z-g.position.z)>40)continue;g.worldToLocal(q.set(x,0,z));if(abs(q.x-X)<w/2-.1&&abs(q.z-Z)<l/2-.1)return true}return false}}
{const h=homeScene;homeScene=()=>{h();NI.ready=NR.ready;if(NI.ready)niScene();try{const c=JSON.parse(localStorage.getItem(NI_KEY)||'null');checkpoint=validCheckpoint(c)&&c.night?c:null}catch{checkpoint=null}$('continueHome').hidden=!checkpoint;$('continueHome').textContent='继续旅程'}}
// ---------- the road's own rules
nextStop=()=>{if(!niOn())return routeStops[leg]||endRoad;if(leg===0)return 181;if(niIs('night','sleep','dawn'))return d;if(NI.halt)return NI.halt;if(niIs('gorge'))return GO.END;return niIs('after','end')&&(NI.radio===2||d>NI.SHED+1)?NI.LAST:NI.SHED}
stopName=()=>leg===0?'白草坡':nextStop()===GO.END?'六号中继台':nextStop()===NI.LAST?'七号中继台':'水文站'
locatedName=()=>{if(d<195)return d<12?'西原':d<166?'七号公路':'白草坡';const s=NI_STOPS.find(s=>abs(s.d-d)<45);return s?s.name:d<700?'风口原野':d<1700?'林边公路':d<2550?'洪水漫过的低地':d<4120?'河滩':d<4830?'下坡路':d<5200?'河谷':d<5320?'渡口':'北坡'}
NR.aim=t=>{const u=ease((t-(NI.SHED-62))/46)*(1-ease((t-NI.SHED-16)/46));return nrX(t)+mix(lane,7.4,u)}
routeArrival=()=>{if(niIs('night','sleep','dawn'))return;discovered.fork=true;if(leg===0){seen=true;discovered.white=true;say('到了。先进维修间翻翻，找点能补窗户的东西。',6)}else if(niIs('after')&&NI.radio===2){NI.phase='end';say('原来是这座塔。灯是它自己在闪啊。',6)}else if(!NI.halt){discovered.water=true;say(niIs('race')?'赶上了赶上了。棚子还在，刚好停得下一辆车。':niIs('after')?'总算到水文站了，雨都停了我才到。':'总算到棚子底下了。',6)}saveCamp();buttons()}
{const n=departNext;departNext=b=>{if(!niOn())return n(b);if(leg!==0)return false;const r=n();if(r)discovered.fork=true;if(r)say(fixed?'走吧。水文站那边有棚，天黑前最好能到。':'窗户还没补呢……算了，先去水文站再说。',6);return r}}
{const n=routeButton;routeButton=()=>niOn()&&leg>0?'':n()}
{const n=renderAtlas;renderAtlas=()=>{n();if(niOn()&&leg>0)$('routeChoices').hidden=true}}
siteAction=dist=>{for(const k in NI.look){const q=NI.look[k];if(dist(q.x,q.z)<2.6){if(q.done>1)continue;action('E　'+q.text,()=>{q.done=(q.done||0)+1;const s=q.say[q.done-1];say(typeof s==='function'?s():s,6.5);if(NI.phase==='end'&&q.done>1)NI.fin=1});return true}}return false}
{const e=enterWalk;enterWalk=()=>{if(niIs('night','sleep','dawn')){say('外面这雨，出去站都站不住。',3);return}e();if(mode==='walk'&&d>200){const s=NI_STOPS.find(s=>abs(s.d-d)<40),q=wagon.localToWorld(V(1.62,1.58,-1.0));if(canStand(q.x,q.z))walkPos.copy(q);head=s?Math.atan2(-(nrX(s.d)+9-walkPos.x),-(-s.d-walkPos.z)):wagon.rotation.y-.6;say(s?{905:'东西撒了一地啊。找找有没有能用的。',1650:'这加油站好几年前就关了，屋里说不定还有东西。',2400:'有人在这儿住过一晚，好像刚走没多久。',3290:'有棚，还有张长凳。',4060:'除了我，好像没别人来过。',4262:'站在这儿能看到整条河。',5050:'抽水房，门锁早就锈断了。',5860:'这座比七号还旧。'}[s.d]:'车留在原地。走近车门可以回去。',4)}}}
{const p0=drive;drive=dt=>{p0(dt);const k=niOn()&&leg===1&&abs(lane)>2.3&&speed>12;if(k)integrity=max(1,integrity-dt*.5)}}
shelterGoal=(o=>()=>{if(!niOn()||leg===0)return o();const p=mode==='walk'?walkPos:workshopOpen&&shopSaved?shopSaved.p:wagon.position,back=NI_STOPS[1],s=-p.z<back.d+30?back:NI_STOPS[3],x=nrX(s.d)+8.5,D=Math.hypot(x-p.x,-s.d-p.z);return {x,z:-s.d,name:s.name+'棚',distance:D,arrow:s.d+p.z>=-8?'↑':'↓',covered:shelterState().covered}})(shelterGoal)
// ---------- weather belongs to the front
{const f0=forecast;forecast=age=>{
 if(!niOn()||NI.phase==='road'&&leg>0)return f0(age)
 const W=(key,o)=>({...climate[key],key,next:'',remaining:0,...o}),g=niGap()
 if(NI.phase==='road')return W('calm',{label:'云隙',next:'西面天边发暗',remaining:900,cloud:.30,wind:.22})
 if(NI.phase==='race'){const n=clamp(1-g/1500),r=.15+.65*Math.exp(-max(0,g)/420);return W(g<130?'shower':'building',{label:'云墙接近',next:'云墙在身后 '+niFar(g),remaining:g/NI.v,rain:NI.cg?.10:r,hail:.25*ease((60-g)/60),cloud:mix(.40,.80,n),wind:mix(.3,.85,n)})}
 if(NI.phase==='hit'){const h=ease(NI.t/6)*(1-ease((NI.t-50)/14));return W(h>.3?'hail':'downpour',{next:'找个能停的地方',remaining:600,rain:.90,hail:.93*h,cloud:1,wind:1})}
 if(niIs('night','sleep'))return W('downpour',{next:'天亮前不会停',remaining:600,rain:mix(.94,.62,ease((NI.t-60)/80)),cloud:1,wind:.75})
 return W('calm',{label:'雨后放晴',next:'路上还有积水',remaining:900,cloud:.20,wind:.12})}}
const niOpen=s=>s.d<=NI.SHED||s.d===NI.LAST&&niIs('after','end')||s.d>4100&&niIs('gorge')
const niFar=x=>x>950?(x/1000).toFixed(1)+' 公里':max(0,Math.round(x/10)*10)+' 米'
{const i0=initWeatherSky;initWeatherSky=()=>{i0();frontSky.wall={value:0};frontSky.bolt={value:0};frontSky.aur={value:0};{const i=$('skWall'),x=new T.Texture(i);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;x.needsUpdate=true;frontSky.wallTex={value:x}}const m=scene.userData.sky.material;m.fragmentShader=m.fragmentShader.replace('uniform float t,','uniform sampler2D wallTex;uniform float wall,bolt,aur,t,').replace(' float star=',` if(aur>.001){float up=clamp((r.y+.02)*1.25,0.,1.);vec3 g=vec3(0.);for(int i=0;i<3;i++){float f=float(i),n=texture2D(noiseTex,vec2(az*3.+f*.31+t*.0030,f*.27+t*.0012)).r,w=az*6.2832*(1.4+f*.5)+n*7.+f*2.;float base=.10+.10*f+.13*sin(w)+.10*n,hh=(r.y-base)/(.42+.1*f),ray=.45+.75*texture2D(noiseTex,vec2(az*26.+n*2.+t*.006,.2+f*.3)).r;float c=smoothstep(0.,.07,hh)*pow(max(0.,1.-hh),2.2)*ray;g+=c*mix(vec3(.10,.95,.48),vec3(.55,.22,.85),clamp(hh*1.5-.1,0.,1.))*(1.-.25*f);}color+=g*aur*.85*(1.-daylight);}
 float star=`).replace(' color=mix(vec3(.025,.045,.105)',`
 if(wall>.001){ // the ray-marched front (art/storm-front): near means larger, higher and darker
  float zoom=mix(.80,1.42,wall*wall),wa=atan(r.x,r.z)/mix(5.0,5.7,wall),we=(asin(clamp(r.y,-1.,1.))*57.2958/zoom+1.6)/54.;vec2 q=vec2(wa*3.,we*1.4);
  float s1=texture2D(noiseTex,q+vec2(t*.0016,-t*.0030)).r,s2=texture2D(noiseTex,q*2.3+vec2(-t*.0022,-t*.0050)).r;vec2 mv=(vec2(s1,s2)-.5)*vec2(.010,.030)*smoothstep(.04,.22,we);
  // ahead of the front the whole sky behind her is already shut: a high sheet that thins out only towards where she is going
  {float bz=r.z/max(length(r.xz),.001),hi=texture2D(noiseTex,vec2(az*4.,r.y*1.1)+vec2(t*.0009,-t*.0015)).r,h2=texture2D(noiseTex,vec2(az*9.,r.y*2.6)-vec2(t*.0012,0.)).r;float sheet=smoothstep(mix(.10,-.95,wall),mix(.75,-.15,wall),bz+r.y*.55+(hi-.5)*.7);color=mix(color,mix(vec3(.20,.255,.34),vec3(.46,.52,.59),smoothstep(.25,.75,hi*.65+h2*.35))*mix(1.,.62,wall),sheet*.94);}
  vec4 c4=texture2D(wallTex,clamp(vec2(.5+wa,we)+mv,vec2(.002),vec2(.998)));float m=c4.a*smoothstep(.5,.40,abs(wa));vec3 k=c4.rgb*mix(vec3(1.08,1.02,.98),vec3(.40,.47,.57),smoothstep(.05,.9,wall));
  {float fl=smoothstep(.135,.075,we)*smoothstep(.5,.40,abs(wa));k=mix(vec3(.055,.080,.105),k,c4.a);m=max(m,fl*.96);}float low=smoothstep(.16,.0,we),sh=texture2D(noiseTex,vec2(wa*22.+we*1.2,.2+t*.006)).r;k*=1.-low*(.25+.55*smoothstep(.45,.70,sh))*(.4+.6*wall); // shafts of hail under the shelf
  k=mix(k,vec3(.42,.50,.58),(1.-wall)*.22);float cell=texture2D(noiseTex,vec2(wa*2.2+floor(t*.31)*.37,we*1.5)).r;k+=vec3(.80,.86,1.)*bolt*smoothstep(.50,.72,cell)*(.35+c4.rgb.g*1.4);color=mix(color,k,m);}
 color+=vec3(.5,.56,.7)*bolt*.35*storm;
 color=mix(vec3(.025,.045,.105)`)}}
// ---------- time, front, damage and the night, once per frame with the game's own weather step
{const a0=advanceJourney;advanceJourney=(dt,w)=>{
 if(!niOn()||mode==='cover'||!NI.ready){if(frontSky?.wall)frontSky.wall.value=0;return a0(dt,w)}
 const j0=journeyMinutes;niTick(dt);let j=journeyMinutes!==j0?journeyMinutes:j0
 if(NI.phase==='race')j+=dt*clamp((1124-j)/max(20,niGap()/NI.v),.2,3);else if(NI.phase==='hit')j+=dt*.3;else if(NI.phase==='night')j+=dt*1.6;else if(niIs('dawn','pre'))j+=0;else j+=dt*.75
 journeyMinutes=j-dt*.75;a0(dt,w);frontSky.wall.value=NI.phase==='race'?clamp(1-(niGap()-40)/1750)*.9+.10:NI.phase==='hit'?1-ease(NI.t/7):0;if(NI.phase==='race')scene.fog.density=mix(.0056,.0125,clamp(1-niGap()/1100))
 if(NI.phase==='race'){const n=clamp(1-niGap()/900);scene.fog.color.lerp(new T.Color(0x5b6a7c),n*.55*daylightAt());sun.intensity*=1-.45*n}
 if(niIs('night','hit')){hemi.intensity+=2.4*NI.flash;sun.intensity+=1.6*NI.flash}
 if(niIs('dawn','after','end','gorge')){scene.fog.color.lerp(new T.Color(0xd9b7a0),.42*(1-clamp((journeyMinutes-1822)/120)));scene.fog.density=.0066}
 frontSky.bolt.value=NI.flash}}
function niSay(k,text,s=5.5){if(NI.line[k])return false;NI.line[k]=1;say(text,s);return true}
function niTick(dt){
 dt=min(dt,.5);NI.t+=dt;const p=NI.phase,parked=speed<.18,inCar=mode!=='walk'
 for(const [g,t] of NI.groups)g.visible=abs(t-(mode==='walk'?-walkPos.z:d))<430
 if(p==='road'){if(leg===1&&d>205){niTo('race');NI.f=d-1500;NI.built=Object.values(built).filter(Boolean).length;stReveal()}}
 if(p==='race'&&NI.cg)NI.f=d-1500;else if(p==='race'){const b=Object.values(built).filter(Boolean).length,at=d>=NI.SHED-1;if(b>NI.built){NI.f+=NI.v*16*(b-NI.built);NI.built=b}NI.f=max(NI.f+dt*(at&&parked?80:NI.v),d-1750);const g=niGap()
  if(g<800)niSay('w1','雨越来越大了，它追得好快。',4.5);if(g<350)niSay('w2',mode==='walk'?'怎么突然没风了……不对，快回车上！':'怎么突然没风了……要来了。',4.5)
  for(const s of NI_STOPS.slice(0,3))if(s.d-d<230&&s.d>d&&mode==='drive')niSay('s'+s.d,['前面那个是'+s.name+'吧？去看看有没有能用的。','那边有'+s.name+'，要不要停一下？','前面是'+s.name+'。时间还够吗……'][NI_STOPS.indexOf(s)],4.5)
  if(g<=0){niTo('hit');NI.f=d;NI.flash=1;stBolt();niThunder(.2);say(mode==='walk'?'追上来了！快回车里！':underRoof(wagon.position.x,wagon.position.z)?'来了来了……这棚顶，不会塌吧。':'追上来了！赶紧找个地方停。',5)}}
 if(p==='hit'){
  if(NI.t>62&&!NI.halt&&!parked&&NI.SHED-d>60){NI.halt=d+16;say('水都漫到路上来了，不能再开了。今晚就在这儿凑合吧。',6)}
  NI.still=parked&&inCar&&!transfer&&!busy&&!workshopOpen&&!keys.w&&!keys.arrowup?NI.still+dt:0;if(NI.still>2&&NI.t>7)niSay('stay','行，就停这儿吧，等天亮再说。',4);if(NI.still>6.5&&NI.t>10)niNight()
  if(mode==='walk'&&!shelterState().covered){warmth=max(8,warmth-dt*.6);if(NI.t>18)niSay('in','再淋下去要生病了，赶紧回车里。',5)}}
 if(p==='night')niNightTick(dt)
 if(niIs('hit','night')){NI.next-=dt;if(NI.next<0){NI.next=3.5+Math.random()*8;NI.flash=.55+.45*Math.random();niThunder(.5+Math.random()*2.2);if(Math.random()<.6)stBolt()}}else if(p==='race'&&!NI.cg){NI.next-=dt;if(NI.next<0){const g=niGap();NI.next=5+Math.random()*9;NI.flash=.45+.5*Math.random();if(Math.random()<.5)stBolt();niThunder(1+g/340)}}NI.flash=NI.flash>.02?NI.flash*Math.exp(-dt*(6+4*sin(clock*60))):0
 if(niIs('after','end','gorge')){const s=NI.star,l=(p==='gorge'?GO.lamp:NI.lantern).getWorldPosition(V()),D=l.distanceTo(cam.position),k=max(1.1,min(D,420)*.030);s.visible=true;s.material.blending=T.NormalBlending;s.material.opacity=1;s.scale.set(k,k,1);s.position.copy(cam.position).add(l.sub(cam.position).multiplyScalar(min(1,420/D)));if(D>420)s.position.y+=2.5}
 if(p==='end'&&NI.fin&&NI.fin!==2){NI.fin=2;setTimeout(niEnd,6800)}
 // rain through the broken window
 const L=NI.leak,on=!fixed&&wetness>.12&&inCar&&!chase&&!niShed();L.visible=on;if(on){const a=L.geometry.attributes.position.array;NI.leakR.forEach(([u,v,w],i)=>{const q=(clock*(1.1+u*.7)+w)%1,x=.86-q*(.35+.75*v),y=1.40-.18*v-q*q*(.62+.2*u),z=.72+w*.66-q*.12;a.set([x,y,z,x-.030,y-.022-.05*q,z-.004],i*6)});L.geometry.attributes.position.needsUpdate=true}

 niSound()
}
const niTo=p=>{NI.phase=p;NI.t=0;NI.still=0}
function niNight(){
 niTo('night');NI.star.scale.set(11,11,1);NI.star.material.blending=T.AdditiveBlending;NI.halt=0;NI.line={};NI.where=niShed()?'shed':'road';NI.at=d;journeyMinutes=max(journeyMinutes,1152);cruise=false;keys={};if(mode==='drive'){if(chase)switchView();rear()}buttons();say(NI.where==='shed'?'今晚就在棚子底下睡。外面吵是吵，至少淋不着。':fixed?'雨打在棚膜上咚咚咚的，居然真的没漏。':'窗户没补，雨全扫进来了……我的毯子！',6)
}
function niNightTick(dt){
 const t=NI.t,shed=NI.where==='shed',dry=fixed||shed,lamp=built.lamp&&lampOn,inside=mode==='rear'||mode==='drive'

 if(t>9&&!fixed&&!shed)niSay('win',filmFound&&tapeFound?'对了，棚膜和胶带都带着呢，现在补也来得及。':'没东西能挡啊……先拿毯子堵一下吧。')
 if(t>17)niSay('lamp',built.lamp?lamp?'灯一开，感觉像在自己房间里一样。':'灯都装好了，怎么忘了开。':'什么都看不见。打闪电的时候才能看到自己的手。')
 if(t>26)niSay('heat',built.heater?utilities.heat?'暖风机嗡嗡响，手总算不僵了。':fixed&&utilities.charge>1?'有暖风机啊，开一下吧。':'暖风机转不起来……白装了。':built.bed?'有点冷。裹紧一点，应该能撑到天亮。':'好冷……哈口气都是白的。')
 // the light
 const s=NI.star,on=NI.radio===2||t>70;s.visible=on;s.material.opacity=on&&(t%3.2)<.7?1:.05;s.position.copy(wagon.position).add(V(-19,9.5,-120).applyAxisAngle(V(0,1,0),wagon.rotation.y))
 if(NI.radio!==2&&t>74)niSay('light','北边山脚下好像有灯在闪，三秒一下，三秒一下。不像是人在按。',7)
 if(t>112)niSay('tired',warmth<28?'冷得睡不着。闭会儿眼睛也行。':'好困……',5)
}
function niPrompt(){
 const t=NI.t,inside=mode==='rear'||mode==='drive';if(!inside||workshopOpen||busy||transfer||lifeJob&&lifeJob.id!=='rest')return
 if(NI.radio===1)action('E　修那台收音机',rrRepair)
 else if(t>26)action('E　睡吧',niSleep)
 if(cabinResting&&t>40&&!RR.open)NI.lie=(NI.lie||0)+min(.1,elapsed);if(NI.lie>5||t>260&&!RR.open)niSleep()
}
{const u=discoveryUpdate;let nav='';discoveryUpdate=()=>{u();if(niOn()&&leg>0&&mode==='walk'){const t=locatedName()+' <span>带上了 '+(plans.filter(p=>stash[p.id]||built[p.id]).length+supplyPlans.filter(p=>pickedSupplies[p.id]).length)+' 样东西</span>';if(t!==nav||!$('nav').innerHTML.includes('带上了')){nav=t;$('nav').innerHTML=t;lastInfo=''}}if(niIs('night')&&!CG.on)niPrompt()}}
function niSleep(){
 if(NI.phase!=='night')return;NI.shed=NI.where==='shed';NI.dry=fixed||NI.shed;NI.warm=warmth;NI.lamp=!!built.lamp;NI.bed=!!built.bed;NI.heat=!!utilities.heat
 niTo('sleep');action(null,null);keys={};$('msg').hidden=true;const f=document.getElementById('niFade');f.classList.add('on');f.querySelector('p').textContent=NI.dry&&NI.warm>50?'……':NI.dry?'睡一会儿，醒一会儿。':'一直听着雨。'
 niWait(4200,niDawn)
}
const niWait=(ms,f)=>{NI.later=f;setTimeout(()=>{if(NI.later===f){NI.later=null;f()}},ms)}
function niDawn(){
 niTo('dawn');NI.star.visible=false;NI.flash=0;journeyMinutes=1440+400;wetness=hail=0;warmth=NI.dry?max(warmth,NI.warm>50?78:52):max(24,warmth);life.hunger=max(18,life.hunger-16);life.hydration=max(18,life.hydration-14);life.stamina=NI.bed&&NI.dry?min(100,life.stamina+30):life.stamina
 cabinResting=false;cabinTween=null;cabinAction=null;lifeJob=null;utilities.heat=false;transfer=null;mode='drive';head=tilt=0;chase=false;if(RL.ok)RL.wet.value=1;updateWeather(0);buttons();document.getElementById('niFade').classList.remove('on')
 const cup=built.water&&utilities.water>=.25&&NI.dry,look=(t)=>{if(cup){const P=poseMug(t,.1,false);cgHero().put(1.75,-1.0,.06);cgHero().look(-.10,.03);cgCup(P,'drink')}else niStand(t)}
 cgPlay([
  {sec:5.4,at:.8,vo:NI.dry&&NI.warm>50?'w1':NI.dry?'w2':'w3',pose:null,cam:mv([[-3.6,.62,-4.6],[.2,.92,.2],38],[[-4.3,.95,-3.6],[.1,.98,.1],36])},
  {sec:6.2,at:1,vo:'w4',pose:look,cam:mv([[2.9,1.52,1.9],[1.15,1.42,-6],44],[[2.45,1.58,1.35],[1.0,1.55,-9],42])},
  {sec:7,at:1.4,vo:'w5',start:()=>{NI.day=1},keep:()=>{niDayStar(2.5,4.8,-70,9)},pose:look,cam:mv([[-1.6,2.1,6.4],[-.6,1.9,-20],46],[[-1.2,3.0,8.2],[-.9,2.6,-20],44])}],niCard)
}
function niDayStar(x,y,z,k){const s=NI.star;s.visible=true;s.material.blending=T.NormalBlending;s.material.opacity=1;s.scale.set(k,k,1);s.position.copy(wagon.position).add(V(x,y,z).applyAxisAngle(V(0,1,0),wagon.rotation.y))}
function niStand(t){const h=cgHero();h.reset();h.bone.hips.rotation.set(.02,0,.05);h.bone.spine.rotation.set(-.02,0,-.04);h.bone.thighL.rotation.set(.02,.10,-.10);h.bone.thighR.rotation.set(.17,-.22,.06);h.bone.shinR.rotation.x=-.32;h.bone.footR.rotation.x=.15;cgBreath(t);h.ground();h.touch(0,[-.235,.70,-.05],[.05,-1,-.12],[1,0,.1],.35,[-.3,-.2,1]);h.touch(1,[.235,.70,-.05],[-.05,-1,-.12],[-1,0,.1],.35,[.3,-.2,1]);h.put(1.75,-1.0,.06);h.look(-.10,.03)}
// ---------- the page she writes in the morning
{const f=document.createElement('div');f.id='niFade';f.innerHTML='<p></p>';const r=document.createElement('div');r.id='niFrost';const c=document.createElement('div');c.id='niCard';c.hidden=true;document.body.append(r,f,c)}
function niPage(title,lines,btn){const c=document.getElementById('niCard');c.innerHTML='<div><h2></h2><ul></ul><nav></nav></div>';c.querySelector('h2').textContent=title;for(const [ok,s] of lines){const l=document.createElement('li');l.textContent=s;l.className=ok===null?'':ok?'ok':'no';c.querySelector('ul').append(l)}for(const [s,fn] of btn){const b=document.createElement('button');b.type='button';b.textContent=s;b.onclick=()=>{c.hidden=true;document.body.classList.remove('nicard');fn()};c.querySelector('nav').append(b)}c.hidden=false;document.body.classList.add('nicard');keys={};releasePad()}
const niAgain=()=>{try{localStorage.removeItem(NI_KEY)}catch{}location.reload()}
function niCard(){
 niPage('第三天，夜里',[[null,NI.shed?'天黑之前赶到水文站了，车就停在棚子底下。':abs(NI.SHED-NI.at)<60?'都到水文站了，车没开进棚子底下，在外面淋了一晚上。':'没赶到水文站，在路边睡的。就差 '+niFar(NI.SHED-NI.at)+'，气死了。'],[fixed||NI.shed,fixed?'窗户补好了，一滴都没漏，我真厉害。':NI.shed?'窗户还是破的，幸好头上有棚。':'窗户没补，后座全湿了，毯子也湿了。'],[NI.lamp,NI.lamp?'有灯，还趴着写了会儿日记。':'没有灯，一晚上黑漆漆的，有点怕。'],[built.heater,NI.heat?'暖风开了一晚上，太舒服了。':built.heater?'暖风机装是装了，忘了开。':NI.warm>70?'没有暖风，好在裹着毯子，不算太冷。':'没有暖风，车里才 '+Math.round(mix(3,22,NI.warm/100))+' 度。'],[NI.bed,NI.bed?'有床就是不一样，躺平睡的。':'缩在座位上睡的，起来腿都麻了。'],NI.radio===2?[true,'收音机修好了！只能听，不能说话。']:[null,abs(NI.SHED-NI.at)<60?'棚子里好像有台收音机，等会儿去看看。':'水文站还没到，待会儿先往前开。']],[['继续上路',niGo],['重新过这一晚',niAgain]])
}
function niGo(){niTo('after');mode='drive';stopped=true;NI.halt=0;buttons();say(NI.radio===2?'往北再开 '+niFar(NI.LAST-d)+'，去看看是谁在放广播。':'水文站就在前面了，'+niFar(NI.SHED-d)+'。',6);saveCamp()}
function niEnd(){if(niIs('gorge'))return;niPage('第四天',[[null,'广播是录音，台里一个人都没有。'],[null,'值班本上最后一句是停电那晚写的：备用电源自己接上了，我回家看看。'],[null,'墙上有张图，这样的台一共七座，我全补进地图里了。'],[null,'下一座在河那边。不知道亮没亮着，我想去看看。']],[['往河那边开',goStart],['再待一会儿',goStart]])}
// menus, sleep and pages stop the world; the picture keeps its last frame
{const f=drive,w=walk;drive=dt=>{if(document.body.classList.contains('nicard')){speed=0;return}f(dt)};walk=dt=>{if(document.body.classList.contains('nicard'))return;w(dt);if(niOn()&&leg>0&&!fixed&&!(filmFound&&tapeFound)&&!$('prompt').hidden&&/破损/.test($('prompt').textContent))action('E　坐回驾驶位',seat)}}
{const u=underRoof;const b=begin;begin=()=>{b();if(niOn()){bdLoad();life.rations=6;BD.w=warmth=84;BD.curl=0;journeyMinutes=NI.START;niTo('road');NI.halt=0;NI.radio=0;NI.line={}}}}
// ---------- windscreen
{const p0=paintGlassHUD;paintGlassHUD=function(){p0();if(!hudCanvas||!niOn()||leg===0||!NI.ready)return
 const s0=NI_STOPS.find(s=>s.d>d+4&&s.d-d<520&&niOpen(s))||(niIs('gorge')?NI_STOPS[7]:niIs('after','end')?NI_STOPS[4]:NI_STOPS[3]),s={d:s0.d,name:emName(s0)},far=niFar(max(0,s.d-d)),g=niGap(),race=NI.phase==='race',hit=niIs('hit','night'),alt=touch&&clock%7<3.5
 GH.set({sky:'放晴',storm:race?1:hit?1:null,stormName:touch&&alt?s.name:race?'云墙':'大雨',stormText:touch&&alt?far:race?'身后 '+niFar(g):'找地方停车',out:BD.out,cabin:BD.cabin,calmText:touch?s.name+' '+far:'车况 '+Math.round(integrity)+'%',goal:touch?null:[s.name,far,s.d===NI.SHED||s.d===1650?1:0]})}}
// ---------- her map: the same page, this road
{const A=SK_ATLAS;atlasMarkup=()=>{
 const P=A.P,k=!!discovered.white||leg>0,u=clamp(d/181),v=clamp((d-181)/1050),w=clamp((d-1231)/(NI.SHED-1231)),pa=(q,c,x='')=>'<path d="'+q+'" fill="none" stroke="'+c+'" stroke-width="13" stroke-linecap="round" '+x+'/>',E=q=>{const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',q);return e},on=(q,s)=>{const e=E(q),p=e.getPointAtLength(e.getTotalLength()*s);return [p.x,p.y]}
 const R=[A.R.walked[0],A.R.north[0],A.R.south[0]],me=d<181?on(R[0],u):d<1231?on(R[1],v):on(R[2],w),z=touch?92:66,tx=(x,y,s)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+z+'" fill="#2b303c" stroke="#f3ecd9" stroke-width="12" paint-order="stroke" stroke-linejoin="round">'+s+'</text>',at=t=>t<1231?on(R[1],(t-181)/1050):on(R[2],(t-1231)/(NI.SHED-1231)),dash='stroke-dasharray="30 26" opacity=".85"'
 const dot=(t,s,dx,dy)=>{const p=at(t),seen=d>t-250||emKnown(t);return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="17" fill="'+(seen?'#f2c33f':'#efe6cf')+'" stroke="#2b303c" stroke-width="5"/>'+tx(p[0]+dx,p[1]+dy,seen?s:'？')}
 const st=NI.phase==='race'?at(clamp(NI.f,181,3200)):null
 return '<div class="skMap"><svg viewBox="0 0 2400 1500" role="img" aria-label="手绘旅程图册，虚线表示今天要走的路"><image href="'+A.img+'" width="2400" height="1500"/>'+(k?'':pa(R[0],'#d0383c',dash))+(k?pa(R[1],'#2d6fb4',dash)+pa(R[2],'#2d6fb4',dash):'')+[[R[0],u],[R[1],v],[R[2],w]].map(([q,s])=>s>0?pa(q,'#d0383c','pathLength="1000" stroke-dasharray="'+(s*1000).toFixed(1)+' 2000"'):'').join('')+tx(P.xiyuan[0]+10,P.xiyuan[1]+96,'西原')+tx(P.baicao[0]-150,P.baicao[1]+84,'白草坡')+(k?dot(905,'货车',40,100)+dot(1650,'加油站',90,-50)+dot(2400,'弃营',150,30)+tx(P.hydro[0]+160,P.hydro[1]+70,'水文站'):'')
  +(st?'<g transform="translate('+(st[0]-60)+' '+(st[1]-40)+') scale(2.6)"><path d="M2 34q-6-12 6-15 1-15 15-13 9-9 17 2 13-1 12 12 9 8-2 14z" fill="#7f8fb0" stroke="#2b303c" stroke-width="2"/><path d="M12 40l-4 9M24 40l-4 9M36 40l-4 9" stroke="#2d6fb4" stroke-width="2.4"/></g>':'')
  +'<g transform="translate('+me[0].toFixed(0)+' '+me[1].toFixed(0)+') scale(3.1) translate(-27 -31)"><ellipse cx="27" cy="26" rx="25" ry="16.5" fill="#f6efddb0" stroke="#cf2f35" stroke-width="2.6"/><path d="M11 31v-8l5-1 4-8h17l5 8 2 1v8z" fill="#efb52c" stroke="#2b303c" stroke-width="1.8"/><path d="M19 21l3-5h6v5zM31 21v-5h5l3 5z" fill="#d5e6ea" stroke="#2b303c"/><path d="M21 13h14v-4H23z" fill="#b94a3a" stroke="#2b303c"/><circle cx="18" cy="31" r="3.6" fill="#4a4f59" stroke="#2b303c"/><circle cx="37" cy="31" r="3.6" fill="#4a4f59" stroke="#2b303c"/></g></svg><p>'+(campSample?'营地练习不写进图册。':!k?'从西原出发，先去白草坡修窗。':NI.phase==='race'?'云墙在身后 '+niFar(niGap())+'，水文站还有 '+niFar(max(0,NI.SHED-d))+'。':niIs('gorge')?'过了河，六号中继台在北坡上。':niIs('after','end')?'闪灯的地方，在水文站再往北。':'天黑前到水文站，那里有棚。')+'</p></div>'}}
// ---------- sound: rain on the roof, thunder, a dead channel
function niSound(){if(!ac)return;if(!NI.rainG){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createBiquadFilter();n.buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const a=n.buffer.getChannelData(0);let k=0;for(let i=0;i<a.length;i++){if(Math.random()<.004)k=.5+Math.random();k*=.985;a[i]=(Math.random()*2-1)*(.22+k)}f.type='bandpass';f.frequency.value=1500;f.Q.value=.35;h.type='highshelf';h.frequency.value=3500;h.gain.value=-9;NI.rainG=ac.createGain();NI.rainG.gain.value=0;n.loop=true;n.connect(f).connect(h).connect(NI.rainG).connect(ac.destination);n.start()}
 const on=!muted&&!document.hidden&&mode!=='cover';NI.rainG.gain.setTargetAtTime(on?wetness*(mode==='walk'?.05:niShed()?.10:.085)+hail*.10:0,ac.currentTime,.4)}
function niThunder(delay){if(!ac||muted)return;const t=ac.currentTime+delay,n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),L=3.4;n.buffer=ac.createBuffer(1,ac.sampleRate*L|0,ac.sampleRate);const a=n.buffer.getChannelData(0);let y=0;for(let i=0;i<a.length;i++){const s=i/ac.sampleRate;y=y*.985+(Math.random()*2-1)*.12;a[i]=y*Math.exp(-s*1.1)*(1+.7*sin(s*17)*sin(s*5.3))}f.frequency.value=mix(420,150,clamp(delay/2.6));g.gain.value=mix(1.1,.45,clamp(delay/2.6));n.connect(f).connect(g).connect(ac.destination);n.start(t)}
function niStatic(){if(!ac||muted)return;const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);const a=n.buffer.getChannelData(0);for(let i=0;i<a.length;i++){const s=i/ac.sampleRate,v=.5+.5*sin(s*21+3*sin(s*7));a[i]=((Math.random()*2-1)*(.35+.3*sin(s*2.7))+.35*sin(s*2*PI*(190+40*sin(s*9)))*v*v)*ease(s/.2)*ease((5-s)/.6)}f.type='bandpass';f.frequency.value=1300;f.Q.value=1.1;g.gain.value=.16;n.connect(f).connect(g).connect(ac.destination);n.start()}
// ---------- saving: this night has its own slot and never touches the older one
{const s0=saveCamp;saveCamp=()=>{
 if(!niOn()||niIs('hit','night','sleep','dawn'))return
 let old=null;try{old=localStorage.getItem(HOME_KEY)}catch{return}const was=checkpoint;s0();if(checkpoint===was)return
 const look={};for(const k in NI.look)if(NI.look[k].done)look[k]=NI.look[k].done
 checkpoint.night={phase:NI.phase,gap:niGap(),radio:NI.radio,map:NI.map,got:NI.got,diary:NI.diary||'',ford:!!GO.over,look,said:NI.line,body:bdSave()};try{localStorage.setItem(NI_KEY,JSON.stringify(checkpoint));old===null?localStorage.removeItem(HOME_KEY):localStorage.setItem(HOME_KEY,old)}catch{}}
 const r0=resumeCamp;resumeCamp=()=>{const c=checkpoint,n=c?.night;if(!n)return r0();NI.halt=99999;r0();NI.halt=0;d=c.d;wagon.position.z=-d;leg=c.leg?1:0;NI.phase=n.phase==='end'?'after':n.phase;NI.t=0;NI.f=d-max(520,n.gap||1500);NI.radio=n.radio||0;NI.map=n.map||{};NI.diary=n.diary||'';NI.got=n.got||{};GO.over=!!n.ford;goShow();if(d>3400)say('接着上回停的地方走。',4);bdLoad(n.body);NI.line=n.said||{};NI.built=Object.values(built).filter(Boolean).length;for(const k in n.look||{})if(NI.look[k])NI.look[k].done=n.look[k];nrTick(true)}
 $('continueHome').onclick=()=>resumeCamp()}
