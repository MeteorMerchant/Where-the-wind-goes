/* 0.9: weather is a local, finite event on the White Grass Hill route.
   Weather, shelter, salvage and installed furnishings share one game clock. */
let campSample=false,lastFrontKey="",weatherAge=-1,wetness=0,hail=0,warmth=82,stormPassed=false,rainMesh,hailMesh,rainData=[],weatherText='',homeJobs=null,rested=false,homeLight=null,homeLookUntil=0,lampOn=true,homeParts={},stash={},built={},checkpoint=null
// Finite salvage. The portable satchel is small; a secured locker expands it.
let homeLayout={side:'right',lampSide:'left',linen:0,cabinet:0,light:0},supplies={},pickedSupplies={},supplyMeshes={},linenMat,drawerMat,lampGlowMat
const homeColors={linen:[['赭红',0xb9644e],['海松绿',0x71948a],['麦芽黄',0xd6b379]],cabinet:[['旧木',0xe0b784],['灰绿',0x83998a],['暗蓝',0x71899d]],light:[['暖琥珀',0xffc184],['柔白',0xffeed4],['浅青',0xb9ded5]]}
const supplyPlans=[
 {id:'fuel',name:'小燃油罐',detail:'补充 5 L 燃料',x:10.4,z:-201.5,color:0x9c5d42},
 {id:'parts',name:'备用零件',detail:'修复 12% 车况',x:18,z:-207.4,color:0x697f86},
 {id:'meal',name:'密封干粮',detail:'饱食 +35 · 体力 +12',x:15.8,z:-208.8,color:0xb39b65},
 {id:'wrap',name:'保温袋',detail:'恢复 20% 保暖',x:13.85,z:-204.3,color:0xbb9a64}
]
function supplyCapacity(){const d=cargoDimensions('car');return d.w*d.h}
function supplyCount(){return supplyPlans.reduce((n,p)=>n+(supplies[p.id]?1:0),0)}
function cleanLayout(c={}){
 c=c||{};return {side:c.side==='left'?'left':'right',lampSide:c.lampSide==='right'?'right':'left',linen:[0,1,2].includes(c.linen)?c.linen:0,cabinet:[0,1,2].includes(c.cabinet)?c.cabinet:0,light:[0,1,2].includes(c.light)?c.light:0}
}
function applyHomeLayout(){
 // Bed/locker are a paired left/right set to keep the narrow load floor clear.
 let left=homeLayout.side==='left'
 homeParts.bedInstalled.position.x=left?-.62:0
 homeParts.lockerInstalled.position.x=left?1.10:0
 homeParts.lampInstalled.position.x=0;homeParts.lampInstalled.scale.x=homeLayout.lampSide==='right'?-1:1
 linenMat.color.setHex(homeColors.linen[homeLayout.linen][1]);drawerMat.color.setHex(homeColors.cabinet[homeLayout.cabinet][1])
 const tint=homeColors.light[homeLayout.light][1];lampGlowMat.color.setHex(tint);homeLight.color.setHex(tint)
 homeLight.intensity=lampOn?3.2:0
 utilityLayout()
}
function supplyAvailable(id){return !!supplies[id]}
function supplyUseful(id){if(id==='meal')return life.hunger<98;return id==='fuel'?fuel<44.95:id==='parts'?integrity<99.5:warmth<99.5}
function useSupply(id){
 if(!workshopOpen||shopJob||!supplyAvailable(id)||!supplyUseful(id))return false
 if(id==='meal')return startLifeAction('eat')
 if(id==='fuel')fuel=min(45,fuel+5);else if(id==='parts')integrity=min(100,integrity+12);else if(id==='wrap')warmth=min(100,warmth+20);else return false
 supplies[id]=false;saveCamp();monitor(0);updateHomeUI();return true
}
function supplyScene(){
 for(let p of supplyPlans){
  let g=group(scene,p.x,.03,p.z);supplyMeshes[p.id]=g
  if(p.id==='fuel'){
   rounded(g,paint(1,p.color),0,.22,0,.29,.42,.18,.035);box(g,trim,0,.45,0,.18,.048,.07);cylinder(g,chrome,.08,.42,-.01,.035,.045);label(g,'5 L',0,.23,.095,.15,.07,'#75533c','#e4c695',54)
  }else if(p.id==='parts'){
   rounded(g,paint(0,p.color),0,.13,0,.37,.24,.25,.025);box(g,trim,0,.26,0,.36,.045,.24);for(let x of [-.11,.11])box(g,chrome,x,.18,.13,.025,.06,.02);label(g,'PARTS',0,.1,.132,.23,.06,'#495657','#ded4b6',40)
  }else if(p.id==='meal'){
   cylinder(g,paint(1,p.color),0,.12,0,.12,.23);cylinder(g,chrome,0,.24,0,.12,.018);label(g,'FOOD',0,.12,.125,.18,.07,'#6a6140','#f5e5bb',40)
  }else{
   rounded(g,paint(3,p.color),0,.1,0,.30,.15,.25,.03);for(let x of [-.09,.09])box(g,trim,x,.11,0,.03,.17,.26);label(g,'HEAT',0,.1,.131,.17,.06,'#7f633e','#f1d8ac',48)
  }
  batch(g)
 }
}
function supplyAction(dist){
 if(!seen)return false
 let p=supplyPlans.find(p=>!pickedSupplies[p.id]&&dist(p.x,p.z)<1.25)
 if(!p)return false
 if(!cargoCanCollect(p.id)){action('E　储物空间不足',()=>say('随身袋满了。回车里使用物资，或安装储物柜。',4));return true}
 action('E　回收'+p.name,()=>{if(pickedSupplies[p.id]||!cargoCanCollect(p.id))return;pickedSupplies[p.id]=true;supplies[p.id]=true;supplyMeshes[p.id].visible=false;say(p.name+'已放入随身袋。点储物袋可整理，回车边可存入车载箱。',4);saveCamp()});return true
}
const HOME_KEY='wind-road-whitegrass-v09'
const plans=[
 {id:'bed',name:'折叠睡铺',material:'木板和旧毯',cost:'1 组木板和旧毯',desc:'拆下后座，铺出睡铺。封窗后主动休息，恢复体温、体力和健康。',x:8.4,z:-207.5},
 {id:'locker',name:'储物柜',material:'旧收纳箱和绑带',cost:'1 组旧收纳箱和绑带',desc:'工具收进柜里，车载箱由 6×5 扩至 6×8 格，杯具固定在柜顶。',x:18,z:-207.4},
 {id:'lamp',name:'暖光灯',material:'12V 灯和备用电池',cost:'1 组灯和备用电池',desc:'独立电池照明，手动开关；点亮后提高车厢舒适度。',x:21.4,z:-207.4},
 ...utilityPlans
]
function underRoof(x,z){
 return (abs(x)<5.65&&z>-5.25&&z<12.1)||(x>4.9&&x<10.2&&z> -184.6&&z< -177.3)||(x>5.15&&x<21.1&&z>-195.1&&z< -184.9)||(x>6.52&&x<23.48&&z< -199.3&&z> -210.15)||extraRoof(x,z)
}
function shelterState(){
 const inCar=mode!=='walk',p=inCar?wagon.position:walkPos,covered=underRoof(p.x,p.z)
 return {inCar,covered,safe:covered||(inCar&&fixed),where:covered?'棚下':inCar?(fixed?'车内 · 窗已封':'车内 · 漏风'):'露天'}
}
function homeScene(){
 // Cargo props remain actual meshes in the scene until collected.
 for(const p of plans.filter(p=>!isUtility(p.id))){
  let g=group(scene,p.x,.58,p.z-.78);homeParts[p.id]=g
  if(p.id==='bed'){
   for(let i=0;i<4;i++)rounded(g,wood,0,.03+i*.045,-.01,.90,.034,.45,.009).rotation.y=(i-1.5)*.023
   rounded(g,paint(3,0x9d645e),.09,.25,0,.58,.21,.39,.04)
   for(let x of [-.09,.21])box(g,0x544b39,x,.255,0,.035,.245,.43)
  }else if(p.id==='locker'){
   rounded(g,paint(0,0x687f72),0,.10,0,.73,.32,.39,.025)
   rounded(g,0x7a9689,0,.29,0,.77,.07,.42,.018)
   for(let x of [-.24,.24])box(g,0x3d5550,x,.16,.205,.05,.24,.018)
   rod(g,chrome,[-.09,.29,.23],[.09,.29,.23],.015)
  }else{
   rounded(g,0x484d51,.08,.12,0,.42,.27,.34,.02)
   for(let x of [-.04,.2])cylinder(g,chrome,x,.28,0,.035,.05)
   label(g,'12 V',.08,.12,.175,.28,.12,'#393c3a','#ffe5a8')
   cylinder(g,leather,-.32,.07,0,.105,.16)
   oval(g,0xf5d7a2,-.32,.17,0,.092,.085,.088)
  }
  batch(g)
  // Small matching physical label on the shelf.
  label(g,p.name,0,-.18,.27,.63,.12,'#293c44','#f4e1b8',52)
 }
 // Each furnishing remains separate from the vehicle's static batched geometry.
 let bedRoot=group(wagon);homeParts.bedInstalled=bedRoot;let bed=assemblyPart(bedRoot,"床架与锁脚","tighten")
 for(const x of [-.14,.76]){box(bed,trim,x,.54,1.18,.035,.035,1.55);for(const z of [.49,1.0,1.51])box(bed,chrome,x,.50,z,.036,.16,.04)}
 for(let j=0;j<9;j++){
  bed=assemblyPart(bedRoot,"铺放第 "+(j+1)+" 根床板","seat")
  let z=.491+j*.171
  rounded(bed,wood,.31,.593,z,1.02,.07,.163,.012)
 }
 bed=assemblyPart(bedRoot,"放入床垫","seat")
 rounded(bed,paint(3,0xf4dfbb),.31,.713,1.177,1.01,.16,1.55,.068)
 for(let j=0;j<8;j++)box(bed,0xd6bd93,.31,.797,.48+j*.18,.98,.004,.006)
 bed=assemblyPart(bedRoot,"铺开毯子","hinge")
 linenMat=paint(3,0xb9644e).clone();rounded(bed,linenMat,.30,.815,.96,1.02,.06,1.005,.025)
 for(let z of [.49,.54,1.39,1.44])box(bed,0xf0c28b,.30,.849,z,.99,.006,.014)
 for(let i=0;i<5;i++)box(bed,0x9e5144,-.19,.808,.55+i*.18,.014,.055,.15)
 bed=assemblyPart(bedRoot,"放好枕头","seat")
 rounded(bed,paint(3,0xf8e5c6),.31,.847,1.79,.59,.17,.33,.076)
 rounded(bed,0xb79476,.31,.918,1.79,.48,.017,.27,.007)
 bed=assemblyPart(bedRoot,"扣紧固定带","tighten")
 for(let z of [.47,1.48])for(let x of [-.16,.78]){box(bed,trim,x,.805,z,.035,.021,.063);box(bed,0xd1bb93,x,.818,z,.028,.004,.046)}
 for(let j=0;j<12;j++)box(bed,0xb88970,.30,.849,.54+j*.073,.94,.002,.004)
 finishAssembly(bedRoot)
 let lockerRoot=group(wagon);homeParts.lockerInstalled=lockerRoot;let locker=assemblyPart(lockerRoot,"定位柜壳","seat")
 rounded(locker,wood,-.55,.70,1.54,.52,.53,.76,.023)
 drawerMat=paint(3,0xe0b784).clone();for(let j=0;j<2;j++){
  locker=assemblyPart(lockerRoot,"推入第 "+(j+1)+" 层抽屉","slide")
  let y=.57+j*.255
  rounded(locker,drawerMat,-.55,y,1.142,.473,.236,.045,.012)
  rod(locker,chrome,[-.64,y,1.105],[-.46,y,1.105],.015)
 }
 locker=assemblyPart(lockerRoot,"固定台面","seat")
 rounded(locker,petrol,-.55,1.002,1.54,.52,.075,.76,.015)
 for(let z of [1.22,1.85])box(locker,trim,-.55,1.05,z,.56,.027,.032)
 locker=assemblyPart(lockerRoot,"固定保温杯与搪瓷杯","tighten")
 // thermos and enamel cup secured on the surface
 cylinder(locker,0x536d68,-.58,1.136,1.66,.075,.22)
 cylinder(locker,chrome,-.58,1.265,1.66,.073,.044)
 cylinder(locker,cream,-.43,1.085,1.36,.055,.12)
 cylinder(locker,0x5e5747,-.43,1.147,1.36,.041,.007)
 ring(locker,cream,-.37,1.09,1.36,.039,.009)
 for(let x of [-.76,-.34]){box(locker,trim,x,.70,1.114,.029,.52,.025);for(let y of [.48,.91])oval(locker,chrome,x,y,1.097,.013,.012,.007)}
 for(let j=0;j<3;j++)box(locker,0x927c59,-.81,.49+j*.025,1.36,.006,.009,.43)
 finishAssembly(lockerRoot);lockerRoot.scale.z=.55;lockerRoot.position.z=.99
 let lampRoot=group(wagon);homeParts.lampInstalled=lampRoot;let lamp=assemblyPart(lampRoot,"拧紧灯座","turn")
 box(lamp,trim,-.68,1.48,.93,.08,.08,.20)
 lamp=assemblyPart(lampRoot,"卡入灯罩","seat")
 rounded(lamp,0xc4b892,-.63,1.43,.93,.12,.10,.28,.021)
 lamp=assemblyPart(lampRoot,"接好发光板","slide")
 lampGlowMat=new T.MeshBasicMaterial({color:0xffd8a1});rounded(lamp,lampGlowMat,-.63,1.378,.93,.102,.027,.249,.007)
 lamp=assemblyPart(lampRoot,"固定线缆","tighten")
 rod(lamp,trim,[-.72,1.47,.9],[-.77,.99,1.14],.008)
 homeLight=new T.PointLight(0xffc184,3.2,2.8);homeLight.position.set(-.56,1.34,.94);lamp.add(homeLight);finishAssembly(lampRoot)
 utilityScene();for(let p of plans)homeParts[p.id+'Installed'].visible=false
 applyHomeLayout();supplyScene();lifeProps()
 // Seeded world-space rain geometry, drawn only outside roof volumes.
 let n=touch?450:850,positions=new Float32Array(n*6),colors=new Float32Array(n*6)
 for(let i=0;i<n;i++){
  let z=(i*0.61803398875)%1,x=(i*.754877666)%1,y=(i*.41421356)%1
  rainData.push([x,y,z])
  colors.set([.48,.61,.72,.72,.83,.92],i*6)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(positions,3));geo.setAttribute('color',new T.BufferAttribute(colors,3))
 rainMesh=new T.LineSegments(geo,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false}));rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh)
 let hailGeo=new T.BufferGeometry();hailGeo.setAttribute('position',new T.BufferAttribute(new Float32Array((touch?140:270)*3),3));hailMesh=new T.Points(hailGeo,new T.PointsMaterial({color:0xe1edf2,size:.055,sizeAttenuation:true,transparent:true,opacity:.8,depthWrite:false}));hailMesh.frustumCulled=false;hailMesh.visible=false;scene.add(hailMesh)
 try{checkpoint=JSON.parse(localStorage.getItem(HOME_KEY)||'null');if(!validCheckpoint(checkpoint))checkpoint=null}catch{checkpoint=null}
 $('continueHome').hidden=!checkpoint
 updateHomeUI()
}
function validCheckpoint(c){return !!c&&(c.v===1||c.v===2)&&Number.isFinite(c.fuel)&&Number.isFinite(c.integrity)&&Number.isFinite(c.warmth)&&Number.isFinite(c.weatherAge)&&typeof c.fixed==='boolean'&&c.stash&&c.built}
function setFurnishing(id){
 built[id]=true;homeParts[id+'Installed'].visible=true
 if(id==='battery')utilities.charge=45
 syncUtilities()
 if(id==='bed')rearBench.visible=false
 if(id==='lamp')homeLight.intensity=lampOn?3.2:0
 applyHomeLayout()
}
function salvageAction(dist){
 if(!seen)return false
 let p=plans.find(p=>!stash[p.id]&&!built[p.id]&&dist(p.x,p.z)<1.72)
 if(!p)return false
 action('E　收集'+p.material,()=>{stash[p.id]=true;homeParts[p.id].visible=false;say('收好了。停车后打开「家园」即可安装'+p.name+'。',4);saveCamp()})
 return true
}
function updateHomeUI(){
 let f=forecast(weatherAge),s=shelterState()
 const sig=f.label+f.next+Math.floor(warmth)+s.where+Object.keys(built).length
 if(sig===weatherText)return
 weatherText=sig
 $('weatherName').textContent=f.label+' · '+s.where
 $('forecast').textContent=f.next
 $('warmth').value=warmth;$('warmthN').textContent=Math.round(warmth)+'%'
}
function updateWeather(dt){
 if(weatherAge<0&&d>6)weatherAge=0
 if(weatherAge>=0)weatherAge+=dt
 const w=forecast(weatherAge),s=shelterState(),old=wetness
 wetness=w.rain;hail=w.hail
 if(lastFrontKey!==w.key){if(w.key==='clearing')say('雨势小了，云层开始松开。',4);if(w.key==='hail')say('冰雹来了。棚下比车内更安全。',4);lastFrontKey=w.key||''}
 if(old<.12&&wetness>=.12)say('雨线靠近了。车载终端会指向最近的避雨棚，封窗能挡住风雨。',6)
 if(!s.covered&&hail>.1&&s.inCar)integrity=max(25,integrity-dt*hail*(fixed?.006:.018)*(speed>5?1.4:1))
 let loss=s.covered?.0:s.inCar?(fixed?.006:.045):.12
 if(wetness>.02)warmth=clamp(warmth-wetness*loss*dt,0,100)
 if(s.covered||s.inCar&&fixed)warmth=min(100,warmth+dt*(built.bed?.045:.012))
 if(homeJobs?.id==='rest')warmth=min(100,warmth+dt*6)
 updateUtilities(dt,w,s);updateLife(dt,w,s)
 // A low condition floor keeps the short prototype recoverable.
 if(warmth<20&&mode==='walk'&&!s.covered)warmth=max(10,warmth)
 let gloom=max(wetness*.9,hail*.85)
 sun.intensity=mix(2.28,.48,gloom);hemi.intensity=mix(1.42,.98,gloom)
 scene.fog.density=mix(.0054,.028,gloom)
 scene.fog.color.set(0x94b3d7).lerp(new T.Color(0x667986),gloom)
 paintWeatherSky(w);advanceJourney(dt,w)
 if(hail>.1&&Math.floor(weatherAge*6)%73===5){sun.intensity+=1.8}
 document.body.classList.toggle('raining',wetness>.04)
 for(let wiper of frontWipers)wiper.rotation.z=wetness>.12&&mode==='drive'&&!s.covered?(.90-.90*cos(clock*(4.0+wetness*4))):0
 updateHomeUI()
}
function paintRain(){
 if(!rainMesh)return
 rainMesh.visible=wetness>.02;hailMesh.visible=hail>.08
 if(!rainMesh.visible)return
 let a=rainMesh.geometry.attributes.position.array,k=0,r=cam.position,t=clock,windX=1.1+hail*3.4
 for(let i=0;i<rainData.length;i++){
  let [u,v,w]=rainData[i],x=r.x+((u+t*.07)%1-.5)*30,z=r.z+((w+t*.029)%1-.5)*30,y=((v-t*(hail?.67:.5))%1+1)%1*10
  let roof=underRoof(x,z),insideCar=mode!=='walk'&&!chase&&Math.hypot(x-wagon.position.x,z+d)<2.7
  if(i>rainData.length*wetness||insideCar||roof&&y<5.7)y=-20
  let len=.34+hail*.15
  a[k++]=x;a[k++]=y;a[k++]=z;a[k++]=x-windX*.055;a[k++]=y+len;a[k++]=z+.06
 }
 rainMesh.geometry.attributes.position.needsUpdate=true;rainMesh.material.opacity=.46+hail*.22
 if(hailMesh.visible){
  let h=hailMesh.geometry.attributes.position.array
  for(let i=0;i<h.length/3;i++){
   let [u,v,w]=rainData[i],x=r.x+((u+t*.09)%1-.5)*22,z=r.z+((w+t*.045)%1-.5)*24,y=((v-t*.87)%1+1)%1*9
   if(i>h.length/3*hail||underRoof(x,z)&&y<5.7||mode!=='walk'&&!chase&&Math.hypot(x-wagon.position.x,z+d)<2.7)y=-20
   h[i*3]=x;h[i*3+1]=y;h[i*3+2]=z
  }
  hailMesh.geometry.attributes.position.needsUpdate=true
 }
}
function openHome(){openWorkshop()}
function renderHome(){
 $('homeSummary').textContent=(fixed?'右后窗已临时封好':'右后窗仍漏风')+'　·　'+plans.filter(p=>built[p.id]).length+'/'+plans.length+' 件设施'
 $('homeList').replaceChildren()
 for(let p of plans){
  let row=document.createElement('section'),title=document.createElement('h3'),desc=document.createElement('p'),cost=document.createElement('small'),b=document.createElement('button')
  title.textContent=p.name;desc.textContent=p.desc;cost.textContent=built[p.id]?'已安装':stash[p.id]?'材料已收集':p.cost+' · 维修间后方货架'
  b.textContent=built[p.id]?'已安装':!stash[p.id]?'缺少材料':'安装';b.disabled=!!built[p.id]||!stash[p.id]
  if(p.id==='lamp'&&built.lamp){b.disabled=false;b.textContent=lampOn?'关灯':'开灯'}
  b.onclick=()=>{if(p.id==='lamp'&&built.lamp){lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;saveCamp();renderHome()}else startHomeJob(p.id)};row.append(title,desc,cost,b);$('homeList').append(row)
 }
 $('restHome').disabled=!fixed||!built.bed
 $('restHint').textContent=rested?'可以继续休息，等待天气转好。':fixed&&built.bed?'盖上毯子休息，恢复体温，天气按实际游玩时间变化。':'封窗并安装睡铺后，可以休息。'
}
function startHomeJob(id){
 if(mode!=='rear'||busy||speed>.18)return
 if(id==='rest'?(!built.bed||!fixed):(!plans.some(p=>p.id===id)||!stash[id]||built[id]||(isUtility(id)&&!utilityReady(id))))return
 $('homeDialog').close();busy=true;keys={};releasePad();homeJobs={id,start:clock,duration:id==='rest'?9:4.6}
 document.body.classList.add('working');$('action').hidden=true;action(null,null)
 $('workProgress').hidden=false;$('workBar').value=0
}
function animateHome(){
 let job=homeJobs,pct=clamp((clock-job.start)/job.duration)
 $('workBar').value=pct
 const plan=plans.find(p=>p.id===job.id)
 $('workLabel').textContent=job.id==='rest'?'在车里休息 · '+Math.floor(pct*100)+'%':(pct<.25?'整理材料':pct<.6?'固定部件':'检查接合处')+' · '+plan.name
 if(plan){let g=homeParts[plan.id+'Installed'];if(pct>.30){g.visible=true;g.position.y=(isUtility(plan.id)?.47:0)-.10*(1-ease((pct-.30)/.66));g.children.forEach((m,i)=>m.visible=i<Math.ceil(g.children.length*ease((pct-.30)/.66)));if(plan.id==='bed')rearBench.visible=false}}
 if(pct<1)return
 if(plan){setFurnishing(plan.id);homeParts[plan.id+'Installed'].position.y=isUtility(plan.id)?.47:0;homeParts[plan.id+'Installed'].children.forEach(m=>m.visible=true);stash[plan.id]=false;say(plan.name+'已经装好了。',4)}
 else{rested=true;warmth=min(100,warmth+12);say(finishUtilityRest(),4)}
 homeJobs=null;busy=false;homeLookUntil=clock+8;document.body.classList.remove('working');$('action').hidden=false;$('workProgress').hidden=true;buttons();saveCamp()
}
function focusHome(){
 if(mode!=='rear')return
 cam.position.copy(wagon.localToWorld(V(.04,1.35,.20)))
 cam.lookAt(wagon.localToWorld(V(.02,.82,1.40)));cam.fov=72;cam.updateProjectionMatrix()
}
function saveCamp(){
 if(campSample||routeSample||d<180.85||!seen)return
 let c={v:2,d,leg,branch,discovered:{...discovered},notes:{...notes},x:workshopOpen?shopSaved.p.x:wagon.position.x,yaw:workshopOpen?new T.Euler().setFromQuaternion(shopSaved.q).y:wagon.rotation.y,weatherAge,weatherSeed,journeyMinutes,radio:{...radioState},cargo:{...cargo},warmth,fuel,integrity,fixed,filmFound,tapeFound,stash:{...stash},built:{...built},rested,lampOn,layout:{...homeLayout},supplies:{...supplies},pickedSupplies:{...pickedSupplies},utilities:{...utilities},life:{...life}}
 try{localStorage.setItem(HOME_KEY,JSON.stringify(c));checkpoint=c}catch{}
}
function resumeCamp(){
 if(!validCheckpoint(checkpoint))return
 let c=checkpoint;journeyMinutes=Number.isFinite(c.journeyMinutes)?max(0,c.journeyMinutes):8*60;cargo=cleanCargo(c.cargo);radioState=cleanRadio(c.radio);life=cleanLife(c.life);lifeJob=null;homeLayout=cleanLayout(c.layout);supplies={};pickedSupplies={};for(let p of supplyPlans){pickedSupplies[p.id]=!!(c.pickedSupplies?.[p.id]||c.supplies?.[p.id]);supplies[p.id]=!!c.supplies?.[p.id];supplyMeshes[p.id].visible=!pickedSupplies[p.id]}applyHomeLayout();begin();journeyMinutes=Number.isFinite(c.journeyMinutes)?max(0,c.journeyMinutes):480;cargo=cleanCargo(c.cargo);radioState=cleanRadio(c.radio);life=cleanLife(c.life);leg=c.v===2?clamp(Number(c.leg)||0,0,2):0;branch=['north','water'].includes(c.branch)?c.branch:'';if(leg===2&&!branch)leg=1;d=c.v===2?clamp(Number(c.d)||181,181,nextStop()):181;discovered={west:true,white:true,...(c.discovered||{})};notes={...(c.notes||{})};wagon.position.set(Number.isFinite(c.x)?c.x:7.05,.012,-d);wagon.rotation.y=Number.isFinite(c.yaw)?c.yaw:0;seen=true;stopped=true;clock=7;weatherAge=c.weatherAge;resetWeather(Number.isFinite(c.weatherSeed)?c.weatherSeed:weatherSeed);warmth=clamp(c.warmth,0,100);fuel=clamp(c.fuel,0,45);integrity=clamp(c.integrity,1,100)
 filmFound=!!c.filmFound;tapeFound=!!c.tapeFound;spare.visible=!filmFound;tape.visible=!tapeFound
 if(c.fixed){fixed=complete=true;broken.visible=false;repaired.visible=true;film.scale.z=1;film.position.z=0;repairRoll.visible=false;for(let g of seal)g.visible=true}
 for(let p of plans){if(c.built[p.id])setFurnishing(p.id);else if(c.stash[p.id])stash[p.id]=true;homeParts[p.id].visible=!stash[p.id]&&!built[p.id]}
 utilitySaveClock=clock;utilities=sanitizeUtilities(c.utilities);if(built.battery&&!c.utilities)utilities.charge=45;syncUtilities();rested=!!c.rested;lampOn=c.lampOn!==false;homeLight.intensity=lampOn?3.2:0;applyHomeLayout();mode='rear';head=tilt=0;transfer=null;buttons();homeLookUntil=clock+10;say('回到'+locatedName()+'。图册和上一次整理的物品还在。',4)
}
$('menuHome').onclick=openHome
$('homeClose').onclick=()=>$('homeDialog').close()
$('restHome').onclick=()=>startHomeJob('rest')
$('continueHome').onclick=resumeCamp
function sampleCamp(){
 life=cleanLife({hunger:48,hydration:38,stamina:45,health:90});lifeJob=null;lifeNotice='';campSample=true;begin();d=181;wagon.position.set(7.05,.012,-181);wagon.rotation.y=0;seen=true;stopped=true;clock=7
 resetWeather();weatherAge=0;while(forecast(weatherAge).rain<.42&&weatherAge<10000)weatherAge++;warmth=46;mode='rear';head=tilt=0;transfer=null
 filmFound=tapeFound=true;spare.visible=tape.visible=false
 for(let p of plans){stash[p.id]=true;homeParts[p.id].visible=false}
 supplies={fuel:true,wrap:true};pickedSupplies={fuel:true,wrap:true};for(let p of supplyPlans)supplyMeshes[p.id].visible=!pickedSupplies[p.id];
 buttons();homeLookUntil=clock+10;monitor(0);updateWeather(0);camera();cabinAnimate(0)
 say('营地练习：材料已备齐。先封窗，再点改装安装家具；返回车内直接点床、龙头和开关。练习不覆盖正式存档。',8)
}
$('sampleHome').onclick=sampleCamp
