const fs=require('fs'),{createCanvas,loadImage,Image}=require('@napi-rs/canvas')
class E{constructor(){this.hidden=false;this.disabled=false;this.style={};this.dataset={};this.classList={toggle(){},add(){},remove(){}};this.children=[];this.firstElementChild={style:{}}}addEventListener(){}replaceChildren(){this.children=[]}after(){}append(...a){this.children.push(...a)}showModal(){this.open=true}close(){this.open=false}setPointerCapture(){}}
let elements={}
const html=fs.readFileSync('play.html','utf8')
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const M={exports:{}};new Function('module','exports',scripts[1])(M,M.exports);const T=M.exports
for(let id of html.matchAll(/id="([^"]+)"/g))elements[id[1]]=new E()
let attrs=html.match(/<img hidden id="atlas" src="([^"]+)"><img hidden id="sky" src="([^"]+)"><img hidden id="tex" src="([^"]+)">/)
let imgs=attrs.slice(1).map(v=>Buffer.from(v.split(',')[1],'base64'))
function imageElement(){const im=new Image();if(process.env.LANDSCAPE_ART){const ready=new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject});im.decode=()=>ready}return im}
const document={getElementById(id){return elements[id]||(elements[id]=new E())},body:new E(),documentElement:new E(),createElement(name){return name==='canvas'?createCanvas(1,1):name==='img'?imageElement():new E()},querySelectorAll(){return []},hidden:false}
class Audio{constructor(src){this.src=src;this.paused=true;this.currentTime=0;this.volume=1;this.playCount=0}addEventListener(){}play(){this.paused=false;this.playCount++;return Promise.resolve()}pause(){this.paused=true}}
const window={addEventListener(){}},navigator={maxTouchPoints:process.env.WG_TOUCH?1:0},matchMedia=()=>({matches:false}),innerWidth=1100,innerHeight=640,devicePixelRatio=1,requestAnimationFrame=()=>{},localStorage={store:{},getItem(k){return this.store[k]},setItem(k,v){this.store[k]=v}}
const THREE={...T,WebGLRenderer:class{constructor(){this.shadowMap={};this.domElement={width:1100,height:640}}setPixelRatio(){}setSize(w,h){this.domElement.width=w;this.domElement.height=h}setRenderTarget(){}render(){} }}
;(async()=>{
 for(let i=0;i<imgs.length;i++){let im=await loadImage(imgs[i]);im.decode=async()=>{};Object.defineProperty(im,'naturalWidth',{value:im.width});Object.defineProperty(im,'naturalHeight',{value:im.height});elements[['atlas','sky','tex'][i]]=im}
 let src=scripts[2].replace(/init\(\)\.catch\(e=>\{\$\('start'\)\.textContent='无法载入场景';console\.error\(e\)\}\)/,'')
 await eval('(async()=>{'+src+`
 if(process.env.FURNITURE_FAIL==='decode')faLoad=async()=>{throw Error('forced furniture decode failure')};if(process.env.FURNITURE_FAIL==='install')faInstall=()=>{throw Error('forced furniture install failure')};if(process.env.W07_FAIL)w7Tick=()=>{throw Error('forced replacement failure')};if(process.env.WG_FAIL)wgMeshes=async()=>{throw Error('forced decode failure')};if(process.env.LANDSCAPE_FAIL)rlLoad=async()=>{throw Error('forced landscape decode failure')};await init();if($('start').disabled)throw Error('init');
 if(process.env.LANDSCAPE_ART&&!process.env.WG_FAIL&&!process.env.FURNITURE_FAIL)okFA();function okFA(){if(!FA.ok)throw Error('furniture art '+FA.error)}
 if(process.env.FURNITURE_FAIL) {if(FA.ok||!FA.error||!homeParts.waterInstalled.children.length)throw Error('furniture fallback')}
 console.log('initialized',scene.children.length);if(!process.env.WG_FAIL){if(WG.error)throw WG.error;if(Object.keys(WG.objects).length<20)throw Error('WG mesh count');console.log('art loaded',Object.keys(WG.objects).length,'meshes')}else{if(!WG.error||WG.root.parent)throw Error('fallback failed');console.log('fallback active')}
 function ok(x,m){if(!x)throw Error(m)}
 if(process.env.LANDSCAPE_FAIL)ok(!RL.ok&&RL.error&&land.children.length>0,'independent landscape fallback')
 if(process.env.LANDSCAPE_ART&&!process.env.WG_FAIL&&!process.env.LANDSCAPE_FAIL){
  ok(RL.ok&&RL.root.parent===scene,'landscape assets loaded: '+RL.error)
  const keep=[...obstacles],now=seed,artOK=RL.ok,br=scene.userData.breeze,nl=land.children.length,ns=scene.children.length
  const run=f=>{seed=RL.seed;obstacles.length=0;f();return JSON.stringify([seed,obstacles])}
  RL.ok=false;const a=run(()=>rlPlan()),b=run(()=>rlOld.summer());RL.ok=artOK
  land.children.splice(nl);scene.children.splice(ns);scene.userData.breeze=br;obstacles.length=0;obstacles.push(...keep);seed=now
  ok(a===b,'landscape collision and random-stream parity')
  console.log('landscape textures, meshes, collisions and random stream OK')
 }
 if(!process.env.WG_FAIL&&!process.env.W07_FAIL){ok(W07.ok,'W07 load '+W07.error);console.log('W07 loaded',Object.keys(W07.parts).length)}else ok(!W07.ok,'W07 fallback');
 sampleWhitegrass();ok(campSample&&mode==='walk'&&canStand(walkPos.x,walkPos.z)&&!filmFound&&!tapeFound,'direct art exploration');campSample=false;d=0;wagon.position.set(route(0),.012,0);seen=false;weatherAge=-1;stopped=false;mode='cover';resetWeather(52);begin();clock=7;seat();transfer=null;
 camera();inspectInstruments();ok(glassHUD.visible&&glassHUD.parent===wagon,'default world-space HUD');ok($('vitals').hidden,'no first-person floating diagnostics');const housing=glassHUD.getObjectByName('EInkHousing');ok(housing&&housing.position.z+housing.scale.z/2<0,'instrument housing cannot cover its own paper display');
 cam.updateMatrixWorld(true);wagon.updateMatrixWorld(true);let ndc=glassHUD.getWorldPosition(V()).project(cam);ok(abs(ndc.x)<.85&&abs(ndc.y)<.85&&ndc.z<1,'HUD in windshield view '+ndc.toArray());
 let sig=hudSig;speed=7;paintGlassHUD();ok(hudSig!==sig,'HUD updates speed');speed=0;toggleInstruments();inspectInstruments();ok(!glassHUD.visible,'HUD toggle off');toggleInstruments();
 chase=true;camera();inspectInstruments();ok(!glassHUD.visible,'third person HUD hidden');chase=false;camera();inspectInstruments();ok(glassHUD.visible,'return cockpit HUD');head=1.9;camera();cam.updateMatrixWorld(true);let side=glassHUD.getWorldPosition(V()).project(cam);ok(abs(side.x)>1||side.z>1,'HUD leaves screen when looking away');head=0;camera();
 let panes=shell.children.filter(m=>m.name.startsWith('glass-'));ok(panes.length===5,'intact glass count '+panes.length);ok(!panes.some(m=>m.name==='glass-rear-side-1'),'broken right rear has no intact glass');
 let front=pane=>pane.geometry.attributes.position;let windGeo=front(panes.find(m=>m.name==='glass-front'));ok(windGeo.count===4&&abs(windGeo.getZ(0)+1.23)<.001&&abs(windGeo.getZ(2)+.965)<.001,'front glass geometry');ok(needle.parent===wagon,'independent backup gauge'); 
 console.log('windshield projection, live numbers, toggle, third-person and look-away OK',ndc.toArray());keys={w:true};let ticks=0
 while((d<181||speed>.18)&&ticks++<2500){clock+=.033;drive(.033);monitor(.033);updateWeather(.033)}
 ok(d>=180.86,'drive arrival '+d)
 console.log('arrival',d,weatherAge,forecast(weatherAge).label)
 speed=0;seen=true;enterWalk();
 // Follow physically reachable points from v0.8 regression and test new salvage triggers.
 for(let [x,z] of [[11.88,-204.3],[13.85,-204.3],[8.4,-207.4],[18,-207.4],[21.4,-207.4],[8.3,-203.2],[16.5,-202.2],[21.5,-204]]){
 let start=[Math.round(walkPos.x*4),Math.round(walkPos.z*4)],goal=[Math.round(x*4),Math.round(z*4)],todo=[start],seenCells=new Set([start.join(',')]),found=false
 for(let i=0;i<todo.length;i++){let [a,b]=todo[i];if(a===goal[0]&&b===goal[1]){found=true;break}
 for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let A=a+dx,B=b+dz,k=A+','+B;if(!seenCells.has(k)&&canStand(A/4,B/4)){seenCells.add(k);todo.push([A,B])}}
 }
 ok(found,'unreachable pickup '+x+','+z)
 walkPos.set(goal[0]/4,1.59,goal[1]/4);keys={};walk(.033);ok(!!task,'missing action '+x+','+z);interact()
 }
 // Finite optional loot: verify walkability and that the small satchel cannot take all 3.
 for(let p of supplyPlans){
  let start=[Math.round(walkPos.x*4),Math.round(walkPos.z*4)],goal=[Math.round(p.x*4),Math.round(p.z*4)],todo=[start],seenCells=new Set([start.join(',')]),found=false
  for(let i=0;i<todo.length;i++){let [a,b]=todo[i];if(a===goal[0]&&b===goal[1]){found=true;break}for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let A=a+dx,B=b+dz,k=A+','+B;if(!seenCells.has(k)&&canStand(A/4,B/4)){seenCells.add(k);todo.push([A,B])}}}
  ok(found,'supply unreachable '+p.id);walkPos.set(goal[0]/4,1.59,goal[1]/4);keys={};walk(.033);ok(task,'supply action '+p.id);interact()
 }
 ok(supplyCount()===3&&supplies.fuel&&supplies.parts&&supplies.meal&&!supplies.wrap&&supplyMeshes.wrap.visible,'portable capacity / finite loot');
 ok(filmFound&&tapeFound&&plans.every(p=>stash[p.id]),'salvage inventory')
 walkPos.set(wagon.position.x+1.45,1.59,-d);seat();transfer=null;startRepair();clock+=6;animateSeal();ok(fixed,'seal')
 openHome();ok(workshopOpen,'workshop opened');let before=shopSaved.p.clone();ok(wagon.parent===shopScene,'actual vehicle staged')
 if(W07.ok){let roof=W07.parts.Roof;let origin=roof.node.position.clone();shopSelect('bed','explode');for(let i=0;i<40;i++)paintWorkshop(.08);ok(roof.node.position.distanceTo(origin)>.5,'actual explosion');shopSelect('bed','whole');ok(roof.node.position.distanceTo(origin)<.001,'actual restore')}
 shopSelect('bed','cut');shopSwap();shopTone('linen',2);ok(homeLayout.side==='left'&&homeParts.bedInstalled.position.x<-.6&&homeParts.lockerInstalled.position.x>1,'paired layout');
 shopSelect('lamp','cut');shopSwap();shopTone('light',1);ok(homeParts.lampInstalled.scale.x===-1&&homeLight.color.getHex()===homeColors.light[1][1],'lamp mount and tone');
 setShopTab('supplies');ok(!$('shopSupplyPanel').hidden&&$('shopPartPanel').hidden,'inventory tab');let f0=fuel;ok(useSupply('fuel')&&Math.abs(fuel-f0-5)<.001&&!useSupply('fuel'),'consume once');setShopTab('parts');
 setShopTab('systems');ok(shopId==='battery'&&!$('shopUtilityStatus').hidden&&$('shopCustomize').hidden,'system tab')
 shopSelect('heater');shopInstall();ok(!shopJob&&$('shopInstall').disabled,'heater prerequisite')
 setShopTab('parts');
 for(let p of plans){
 shopSelect(p.id,'cut');shopInstall();ok(!!shopJob,'build started '+p.id);for(let i=0;i<700&&shopJob;i++)paintWorkshop(.08);ok(built[p.id]&&homeParts[p.id+'Installed'].visible,'build complete '+p.id)
 }
 ok(shopMats.length>0,'cutaway material');ok(supplyCapacity()===48,'locker capacity');ok(linenMat.color.getHex()===homeColors.linen[2][1],'linen persisted on install');closeWorkshop();ok(wagon.position.distanceTo(before)<.001&&wagon.parent===scene,'stage restore');console.log('workshop install and restoration OK')
 ok(!rearBench.visible,'rear seat not removed')
 ok(built.battery&&built.heater&&built.water&&utilities.charge===45&&homeParts.waterInstalled.position.x>.5,'utility mounting and battery')
 openHome();setShopTab('systems');shopSelect('heater');
 fixed=false;shopUI();ok($('shopInstall').disabled&&$('shopMaterial').textContent.includes('车窗')&&!utilityToggle('heater'),'explain unsealed heater');fixed=true
 const batteryCharge=utilities.charge;utilities.charge=0;shopUI();ok($('shopInstall').disabled&&$('shopMaterial').textContent.includes('电量')&&!utilityToggle('heater'),'explain empty heater');utilities.charge=batteryCharge
 ok(utilityToggle('heater'),'heater on');shopSelect('water');ok(utilityToggle('water'),'collector on');shopUI();ok($('shopUtilityHint').textContent.includes('暖风')&&$('shopUtilityHint').textContent.includes('接水槽'),'show both active systems')
 const parked=shopSaved.p.clone();shopSaved.p.set(10,.012,-190);shopUI();ok($('shopUtilityHint').textContent.includes('露天'),'collector reports actual sheltered parking');shopSaved.p.set(7.05,.012,-181);weatherAge=34;shopUI();ok($('shopUtilityHint').textContent.includes('停到露天'),'new road shelter is physically covered parking');shopSaved.p.copy(parked);closeWorkshop();
 let savedPos=wagon.position.clone(),oldD=d;wagon.position.set(2,.012,-181);d=181;speed=0;
 let charge0=utilities.charge;warmth=30;updateUtilities(10,{rain:.8},shelterState());
 ok(utilities.charge<charge0&&warmth>30&&utilities.water>=.03&&rainCollector.visible,'heat and collection');
 let rain0=utilities.water;wagon.position.set(10,.012,-190);d=190;updateUtilities(8,{rain:1},shelterState());ok(utilities.water===rain0&&!rainCollector.visible,'shelter prevents collection');
 speed=8;let c0=utilities.charge;updateUtilities(5,{rain:1},shelterState());ok(utilities.charge>c0&&!utilities.collect&&!utilities.heat&&!rainCollector.visible,'driving charge and stow');
 speed=0;wagon.position.copy(savedPos);d=oldD;utilities.water=3;
 openHome();setShopTab('systems');shopSelect('heater');closeWorkshop();

 warmth=31;weatherAge=34;startHomeJob('rest');for(let i=0;i<300;i++){clock+=.035;updateWeather(.035);if(homeJobs)animateHome()}
 ok(rested&&warmth>80&&!busy&&utilities.water===3,'rest warmth and water '+warmth)
 saveCamp();let prior=JSON.parse(localStorage.getItem(HOME_KEY));ok(prior.built.bed&&prior.built.lamp&&prior.fixed&&prior.layout.side==='left'&&prior.layout.light===1&&prior.pickedSupplies.fuel&&!prior.supplies.fuel&&prior.supplies.parts&&prior.utilities.water===3&&prior.utilities.charge>0,'save')
 mode='walk';walkPos.set(13,1.59,-205);ok(shelterState().covered,'garage roof')
 walkPos.set(2,1.59,-80);ok(!shelterState().covered,'road exposure');while(!['shower','downpour','hail'].includes(forecast(weatherAge).key)||forecast(weatherAge).rain<.65)weatherAge++;warmth=70;updateWeather(1);ok(warmth<70,'cold in rain')
 camera();paintRain();ok(rainMesh.visible,'rain geometry')
 checkpoint=prior;built={};stash={};rearBench.visible=true;for(let p of plans)homeParts[p.id+'Installed'].visible=false;fixed=false;filmFound=tapeFound=false;mode='cover';resumeCamp();ok(mode==='rear'&&fixed&&built.bed&&built.locker&&built.lamp&&!rearBench.visible&&Math.abs(fuel-prior.fuel)<.001,'resume');ok(homeLayout.side==='left'&&homeParts.lampInstalled.scale.x===-1&&supplies.parts&&!supplies.fuel&&!supplyMeshes.fuel.visible&&utilities.water===prior.utilities.water&&utilities.charge===prior.utilities.charge,'restore layout, supplies and systems');console.log('full weather, shelter, salvage, seal, furnishings, rest and checkpoint restore OK',prior)

 // 0.16: full cabin framing, separate mechanical groups and explicit living actions.
 openCabin();ok(shopTab==='living'&&shopCam.isOrthographicCamera&&$('shopPartPanel').hidden,'one-tap orthographic living view');
 setShopTab('parts');ok(shopCam.isPerspectiveCamera&&shopView==='cut','living to assembly restores perspective camera');setShopTab('living');ok(shopCam.isOrthographicCamera,'return to full orthographic cabin');
 const parking=shopSaved.p.clone(),worldAge=weatherAge;paintWorkshop(.2);ok(weatherAge>worldAge&&shopSaved.p.equals(parking),'living view advances world without moving parked vehicle');
 for(const [w,h] of [[1280,800],[844,390],[390,844]]){
  fitCabin(w,h);shopCam.lookAt(shopLook);shopCam.updateMatrixWorld(true);wagon.updateMatrixWorld(true)
  for(const x of [-1.12,1.12])for(const y of [.35,1.6])for(const z of [-2.4,2.4]){
   const q=wagon.localToWorld(V(x,y,z)).project(shopCam)
   ok(abs(q.x)<.99&&abs(q.y)<.99,'full cabin fits '+w+'x'+h+' '+q.toArray())
  }
 }
 for(const id of ['bed','locker','lamp','battery','heater','water']){
  const g=homeParts[id+'Installed'],parts=g.children.filter(m=>m.userData.assembly)
  ok(parts.length>=4&&new Set(parts.map(m=>m.name)).size===parts.length,'named assemblies '+id)
  for(const m of parts){const a={m,p:m.position.clone(),q:m.quaternion.clone(),s:m.scale.clone()};assemblyPose(a,.5);ok(m.position.distanceTo(a.p)<=(m.userData.fa?.s.tracks?.length ? .6 : .056),'bounded assembly motion '+id);assemblyPose(a,1);ok(m.position.equals(a.p)&&m.quaternion.equals(a.q)&&m.scale.equals(a.s),'assembly exact restoration '+id)}
 }
 life=cleanLife({hunger:35,hydration:30,stamina:40,health:70});utilities.water=1;utilities.heat=false;updateLifeUI(true)
 ok(!startLifeAction('drink'),'empty cup cannot hydrate');ok(startLifeAction('pour')&&utilities.water===.75&&life.hydration===30,'reserve exactly one cup, no automatic drinking')
 ok(!startLifeAction('pour'),'no duplicate reservation');closeWorkshop();ok(workshopOpen,'cannot abort reserved action by leaving')
 for(let i=0;i<16;i++)paintWorkshop(.25)
 ok(!lifeJob&&life.cup===.25&&life.hydration<31,'water goes into physical cup only');const hydrationBefore=life.hydration
 ok(startLifeAction('drink'),'manual drink begins');for(let i=0;i<14;i++)paintWorkshop(.25)
 ok(!lifeJob&&life.cup===0&&life.hydration>hydrationBefore+29&&utilities.water>=.75&&!lifeCup.visible,'manual drink restores hydration exactly once')
 const food0=life.rations,foodBefore=life.hunger;ok(startLifeAction('eat'),'eat begins');for(let i=0;i<18;i++)paintWorkshop(.25)
 ok(!lifeJob&&life.rations===food0-1&&life.hunger>foodBefore+34,'food consumption and recovery')
 utilities.charge=60;utilities.heat=false;warmth=30;life.stamina=40;const comfort0=life.comfort;ok(utilityToggle('heater'),'physical heater switch');for(let i=0;i<40;i++)paintWorkshop(.25)
 ok(utilities.charge<60&&warmth>31&&life.stamina>43&&life.comfort>comfort0,'heater has power, warmth, stamina and comfort effects')
 warmth=60;const stamina0=life.stamina,health0=life.health,waterBeforeRest=utilities.water;ok(startLifeAction('rest'),'bed rest begins');for(let i=0;i<40;i++)paintWorkshop(.25)
 ok(!lifeJob&&life.stamina>stamina0+20&&life.health>health0&&utilities.water>=waterBeforeRest,'rest restores stamina and health without drinking for player')
 utilities.charge=0;syncUtilities();updateLifeUI(true);ok(!utilities.heat&&$('life-heat').disabled,'empty battery stops heater')
 closeWorkshop();const healthy=life.health;life.hunger=0;life.hydration=0;for(let i=0;i<14;i++)updateLife(5,forecast(weatherAge),shelterState())
 ok(life.health<healthy&&life.exposure>45,'sustained unmet needs cause discomfort and health loss')
 life.hunger=70;life.hydration=65;life.cup=.25;life.rations=1;saveCamp();const lifeCheckpoint=JSON.parse(localStorage.getItem(HOME_KEY));life=cleanLife();checkpoint=lifeCheckpoint;mode='cover';resumeCamp();
 ok(life.hunger===70&&life.hydration===65&&life.cup===.25&&life.rations===1,'new needs and held cup restore from checkpoint')
 ok(cleanLife({hunger:NaN,hydration:Infinity,rations:-6}).hydration===80&&cleanLife({}).health===100,'old and malformed saves get finite defaults')
 console.log('cabin framing, named assemblies, manual drinking, food, heater, rest, health and saves OK')

 // 0.17: direct object interactions while the real vehicle stays in the world.
 mode='rear';speed=0;transfer=null;lifeJob=null;cabinTween=null;cabinPress=null;cabinActive=false;camera();
 function cabinTick(n,dt=.05){for(let k=0;k<n;k++){clock+=dt;cabinWalk(dt);updateWeather(dt);camera();cabinAnimate(dt)}}
 ok(cabinActive&&!workshopOpen&&wagon.parent===scene&&!renderer.localClippingEnabled&&cam.fov===64,'first-person cabin, full exterior, ordinary lens')
 life.cup=0;life.hydration=30;life.hunger=35;utilities.water=1;utilities.charge=55;utilities.heat=false
 ok(cabinUse('water')&&!workshopOpen&&lifeJob.id==='pour'&&utilities.water===.75,'tap physical water tank without menu')
 cabinTick(42);ok(lifeCup.position.y>.474,'cup remains above cabin floor');ok(cabinHero.armRig.visible&&(FA.ok?FA.nodes.water.water_Stream.visible:lifeWater.visible)&&abs(cabinValve.rotation.y)>.2,'hands, valve and water stream during pour')
 cabinHero.armRig.updateMatrixWorld(true);cabinHero.sleeves.skeleton.update();let skinInside=0,skinHits={},skinBounds=new T.Box3();const cabinSkinModel=cabinHero.sleeves,cabinSkinVerts=cabinSkinModel.geometry.attributes.position
 for(let i=0;i<cabinSkinVerts.count;i+=5){const v=V().fromBufferAttribute(cabinSkinVerts,i);cabinSkinModel.applyBoneTransform(i,v);v.applyMatrix4(cabinSkinModel.matrixWorld);wagon.worldToLocal(v);skinBounds.expandByPoint(v);for(const {id,b} of cabinBodyBoxes())if(b.clone().expandByScalar(-.015).containsPoint(v)){skinInside++;skinHits[id]=(skinHits[id]||0)+1;if(process.env.CONTACT_DEBUG&&skinInside<6)console.log('skin probe',i,v.toArray(),id);break}}
 ok(skinBounds.min.x> -2.5&&skinBounds.max.x<2.5&&skinBounds.min.z> -3&&skinBounds.max.z<3,'skinned probes are inside wagon coordinates, never at the parked world position');
 if(process.env.CONTACT_DEBUG)console.log('skin counts',skinHits,cabinHandStatus);ok(skinInside===0&&cabinHandStatus.every(s=>s.safe),'sampled deformed arm skin clears rigid furniture during pour: '+skinInside);const beforeStall=lifeJob.age;updateLife(3,forecast(weatherAge),shelterState());ok(lifeJob&&lifeJob.age-beforeStall<=.101,'slow frame cannot skip the physical interaction')
 for(let a=0;a<2;a++){const arm=cabinHero.arms[a],palm=V(-arm.dir*.035,-.075,.004).applyQuaternion(arm.hand.quaternion).add(arm.hand.position);ok(arm.sleeve.position.distanceTo(cabinHandStatus[a].shoulder)<.001,'arm keeps its shoulder fixed instead of teleporting '+a)}
 cabinTick(60);ok(!lifeJob&&!cabinTween&&life.cup===.25&&life.hydration<31,'filled physical cup does not automatically hydrate');ok(!cabinTargets.find(t=>t.id==='cup').b.hidden,'filled cup stays visible and directly drinkable after pouring')
 ok(cabinUse('cup'),'tap physical cup to drink');cabinTick(42);ok(lifeCup.visible&&cabinHero.armRig.visible&&lifeCup.position.y>.7,'cup raised toward first-person mouth');cabinTick(60);ok(!lifeJob&&!cabinTween&&life.hydration>58&&!lifeCup.visible,'physical drink finishes once')
 const oldLamp=lampOn;ok(cabinUse('lamp'),'tap lamp switch');cabinTick(6);ok(lampOn===oldLamp,'switch waits for hand contact');cabinTick(70);ok(lampOn!==oldLamp&&!cabinPress&&!cabinTween,'lamp physical toggle completes')
 ok(cabinUse('heater'),'tap heater switch');cabinTick(70);ok(utilities.heat&&utilities.charge<55&&!cabinPress&&!cabinTween,'heater operates directly')
 ok(cabinUse('locker'),'tap cabinet');cabinTick(70);ok(cabinDrawer>.9&&cabinFoodTin.visible&&cabinDrawerParts.every(a=>a.g.position.z<a.p.z-.16),'drawers and contents physically open')
 ok(cabinUse('food'),'tap food on cabinet table');cabinTick(42);ok(cabinHero.armRig.visible&&lifeFood.visible,'hands hold actual food');cabinTick(80);ok(!lifeJob&&!cabinTween&&life.hunger>67,'eat without menu')
 ok(cabinUse('bed')&&cabinResting&&lifeJob?.id==='rest','tap bed starts lying and rest');cabinTick(32);ok(cabinEye.y>1.08&&cabinEye.y<1.25&&restQuilt.visible&&cabinHero.rig.visible&&wagon.parent===scene&&!workshopOpen,'lying camera and body stay on real bed');ok(cabinGetUp(),'can get up before rest timer finishes');cabinTick(30);ok(!cabinResting&&!cabinTween&&cabinEye.y>1.2&&!cabinHero.rig.visible,'stand up restores first-person eye')
 const ce=cabinEye.clone();keys={w:true};cabinTick(5);keys={};ok(cabinEye.distanceTo(ce)>.001,'first-person aisle movement')
 // Walk the real aisle toward the front row in both layouts, then use the seat portal.
 for(const side of ['right','left']){homeLayout.side=side;applyHomeLayout();cabinBoundsKey='';cabinEye.set(cabinAisle(),1.27,.64);head=PI;tilt=0;keys={w:true};cabinTick(30);keys={};ok(mode==='drive','walk from rear to driver seat '+side);transfer=null;mode='rear';cabinActive=false;camera()}

 const parkYaw=wagon.rotation.y;for(const yaw of [0,.4,-.6]){wagon.rotation.y=yaw;cabinBoundsKey='';ok(cabinCanMove(cabinAisle(),1.4)===true,'local aisle clearance is invariant under parking yaw '+yaw)}wagon.rotation.y=parkYaw;cabinBoundsKey=''
 if(FA.ok){const r=homeParts.heaterInstalled,p={m:{userData:{fa:{s:{car:true}}}}},v=[-.135,.3045,.27],actual=installationToolPoint('heater',p,v);ok(abs(actual.y-(r.position.y+v[1]))<.001&&abs(actual.z-(r.position.z+v[2]))<.001,'car-wide tool points preserve module mount height and depth')}
 ok(cabinTargets.length===10&&cabinTargets.every(t=>t.b.onclick),'all furniture and supplies have direct object controls')
 // Hidden source meshes must not enter the expensive raycast, including hidden parents.
 const rayRoots=group(scene),ghostRoot=group(rayRoots),hiddenMesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());ghostRoot.add(hiddenMesh);ghostRoot.visible=false
 const visibleMesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial());rayRoots.add(visibleMesh);let rayInput=null
 cabinHits([rayRoots],{intersectObjects:meshes=>{rayInput=meshes;return []}});ok(rayInput.length===1&&rayInput[0]===visibleMesh,'hidden assembly meshes excluded before triangle tests');scene.remove(rayRoots)

 // Installation has two establishing camera phases before any named part moves.
 openWorkshop();shopSelect('battery','cut');const savedBattery=built.battery;built.battery=false;stash.battery=true;homeParts.batteryInstalled.visible=false;shopInstall();
 ok(shopJob&&shopJob.phase==='locate','installation establishes location');for(let k=0;k<16;k++)paintWorkshop(.1);ok(shopJob.phase==='front'&&cabinTray.visible&&shopJob.parts[0].m.visible,'front camera shows real parts trolley before installation');for(let k=0;k<14;k++)paintWorkshop(.1);const stableCamera=shopCam.position.clone();for(let k=0;k<2;k++)paintWorkshop(.1);ok(shopCam.position.distanceTo(stableCamera)<.001,'installation camera remains still while parts change');for(let k=0;k<5;k++)paintWorkshop(.1);ok(shopJob.phase==='work'&&cabinHero.armRig.visible,'hero participates in installation');const actorEye=wagon.worldToLocal(shopCam.position.clone());ok(cabinHandStatus.every(s=>s.shoulder.distanceTo(actorEye)<.3),'installation shoulders stay behind first-person work camera');
 for(let k=0;k<700&&shopJob;k++)paintWorkshop(.08);ok(!shopJob&&built.battery&&!cabinHero.armRig.visible&&!cabinTool.visible,'installation completes and clears actor');closeWorkshop();cabinTween=null;cabinPress=null
 for(const side of ['right','left']){
  homeLayout.side=side;applyHomeLayout();cabinTween=null;cabinPress=null;cabinResting=false
  const p=cabinLocal('water');cabinEye.set(side==='right'?-.14:.14,1.05,p.z+.05);const dir=p.clone().sub(cabinEye).normalize();head=Math.atan2(-dir.x,-dir.z)+PI;tilt=Math.asin(dir.y)+.12;camera();cam.updateMatrixWorld(true)
  const hit=cabinPick(innerWidth/2,innerHeight/2);ok(hit==='water','physical ray hits actual water tank in '+side+' layout, got '+hit)
 }
 cabinEye.set(cabinAisle(),1.27,.8);head=tilt=0;camera()

 // Each supplied tool contact must select the authored front view in either layout, even when parked at an angle.
 if(FA.ok){let testedViews=0;const oldSide=homeLayout.side,oldYaw=wagon.rotation.y;for(const side of ['right','left'])for(const yaw of [0,.4]){homeLayout.side=side;wagon.rotation.y=yaw;applyHomeLayout();for(const id of ['bed','heater','water'])for(const m of Object.values(FA.nodes[id])){if(!m.userData.assembly)continue;const part={m};for(const tool of m.userData.fa?.s.tools||[]){const view=installationView(part,tool);ok(view,'authored view exists for '+id+' '+m.name);const shot=installationWorkCamera({id},part,tool),eye=wagon.worldToLocal(V(...shot.eye)),at=wagon.worldToLocal(V(...shot.at));ok(eye.distanceTo(V(...view.eye))<.0001&&at.distanceTo(V(...view.at))<.0001,'contact camera respects wagon transform '+id);ok(eye.distanceTo(at)>.08&&eye.distanceTo(at)<2,'contact camera has usable working distance '+id);testedViews++}}}homeLayout.side=oldSide;wagon.rotation.y=oldYaw;applyHomeLayout();ok(testedViews>40,'tool cameras cover individual contacts');console.log('authored first-person tool cameras checked',testedViews)}
 console.log('first-person object taps, physical hands/cup/valve, drawers, lying/getting up, movement and installation camera phases OK')

 // Both branch drives and collision path to the actual notebook.
 function driveTo(stop){let n=0,maxError=0;while((d<stop||speed>.18)&&n++<5000){clock+=.033;drive(.033);monitor(.033);updateWeather(.033);let aim=leg===2?branchX(d):pathAim(d);maxError=Math.max(maxError,Math.abs(wagon.position.x-aim));if(d>184)ok(!obstacles.some(([l,h,a,b])=>wagon.position.x>l-.9&&wagon.position.x<h+.9&&-d>a-1.95&&-d<b+1.95),'car collision '+d+' '+wagon.position.x)}ok(d===stop&&speed<.18,'arrive '+stop+' got '+d);console.log('driven',stop,'branch',branch,'max lateral error',maxError)}
 ok(departNext(),'leave station');transfer=null;driveTo(junction);ok(discovered.fork,'fork revealed');let forkSave=checkpoint;ok(forkSave.leg===1&&forkSave.d===300,'fork checkpoint')
 for(let b of ['north','water']){
  if(branch){mode='cover';checkpoint=forkSave;resumeCamp();seat();transfer=null;mode='drive'}
  ok(departNext(b),'select '+b);transfer=null;driveTo(endRoad);ok(discovered[b]&&branch===b,'branch arrival')
  enterWalk();let x=b==='north'?-43:43,z=-446;let start=[Math.round(walkPos.x*4),Math.round(walkPos.z*4)],goal=[Math.round((x+(b==='north'?1:-1))*4),Math.round((z+.9)*4)],todo=[start],visited=new Set([start.join(',')]),found=false
  for(let i=0;i<todo.length;i++){let [a,c]=todo[i];if(a===goal[0]&&c===goal[1]){found=true;break}for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let A=a+dx,B=c+dz,k=A+','+B;if(!visited.has(k)&&canStand(A/4,B/4)){visited.add(k);todo.push([A,B])}}}
  ok(found,'walk path '+b);walkPos.set(goal[0]/4,1.59,goal[1]/4);keys={};walk(.03);ok(task,'note interaction '+b);interact();ok(notes[b],'note recorded '+b);ok(shelterState().covered,'station roof '+b)
  let c=JSON.parse(localStorage.getItem(HOME_KEY));ok(c.notes[b]&&c.branch===b&&c.d===438,'branch save '+b)
  console.log('branch walk and note OK',b)
 }
 // Key salvage is highlighted nearby, disappears after collection and never disables depth testing.
 mode='walk';filmFound=false;spare.visible=true;const filmHint=discoveryMarks.find(m=>m.id==='film');cam.position.copy(filmHint.root.localToWorld(filmHint.at.clone())).add(V(0,0,2));discoveryUpdate();ok(filmHint.g.visible&&filmHint.mat.depthTest,'visible depth-tested key material hint');filmFound=true;discoveryUpdate();ok(!filmHint.g.visible,'collected material hint removed')
 sampleCabin();camera();cabinAnimate(.2);ok(mode==='rear'&&cabinActive&&fixed&&plans.every(p=>built[p.id])&&utilities.water>0,'ready-to-use cabin practice');ok(cabinTargets.some(t=>!t.b.hidden),'visible physical controls are not blocked by hidden old seats');cabinTween=null;transfer=null;head=tilt=0;camera();cabinLabelsAt=-1;cabinLabels();ok(!cabinTargets.find(t=>t.id==='bed').b.hidden,'bed control stays visible without forcing the player to look down');
 let real=JSON.stringify(checkpoint);mode='cover';sampleRoute();ok(routeSample&&leg===1&&d===300&&$('dialog').open,'route sample');saveCamp();ok(JSON.stringify(checkpoint)===real,'sample no overwrite')
 console.log('chapter regression OK')
 // v19: real-time front holds, independent day clock and stable seeded long events.
 $('dialog').close();$('radioDialog').close();$('cargoDialog').close();resetWeather(52);forecast(200000);
 ok(fronts.every(f=>f.end-f.start>=300),'all ordinary weather fronts hold at least five real minutes')
 const frontSnapshot=JSON.stringify(fronts);resetWeather(52);forecast(200000);ok(JSON.stringify(fronts)===frontSnapshot,'weather reconstruction remains deterministic')
 let hasHours=false;for(let seed=0;seed<100&&!hasHours;seed++){resetWeather(seed);forecast(100000);hasHours=fronts.some(f=>f.extended&&f.end-f.start>=3600)}ok(hasHours,'rare stalled weather lasts hours');resetWeather(52)
 journeyMinutes=480;mode='rear';weatherAge=10;homeJobs={id:'rest'};const weather0=weatherAge;updateWeather(2);ok(weatherAge===weather0+2&&journeyMinutes===481.5,'rest never accelerates the minimum weather hold; day clock is separate');homeJobs=null
 ok(daylightAt(12*60)>.99&&daylightAt(0)<.01,'day and night solar extremes');journeyMinutes=1439;advanceJourney(2,forecast(weatherAge));ok(journeyTime().day===2&&journeyTime().label.includes('00:00'),'midnight and day counter')
 // Both bed-side approaches used to auto-trigger lying down while heading for the front.
 sampleCabin();lifeJob=null;cabinAction=null;cabinTween=null;cabinResting=false;transfer=null
 for(const side of ['right','left']){homeLayout.side=side;applyHomeLayout();cabinBoundsKey='';mode='rear';cabinActive=true;cabinEye.set(cabinAisle(),1.27,1.4);head=0;tilt=0;keys=side==='right'?{a:true}:{d:true};cabinTick(70);keys={};ok(!cabinResting&&!lifeJob&&mode==='rear','bed collisions cannot lie down '+side);cabinEye.set(cabinAisle(),1.27,1.4);head=PI;keys={w:true};cabinTick(70);keys={};ok(mode==='drive'&&!cabinResting,'complete rear aisle to driver '+side);transfer=null;mode='rear';cabinActive=false;camera()}
 ok(quiltHeight(0,.65)<quiltHeight(0,.25)-.07,'blanket near edge drapes down instead of hovering across the eye');ok(restQuiltMat&&!restQuiltMat.vertexColors&&restQuiltMat.name==='IndependentQuiltCloth','quilt uses a standalone material without furniture-only vertex shader requirements');ok(cabinUse('bed'),'explicit bed still works');cabinTick(40);ok(restQuilt.visible&&cabinHero.rig.visible&&cam.position.distanceTo(cabinHero.rig.getWorldPosition(V()))>.8,'detailed body and stitched quilt at pillow eye');cabinGetUp();cabinTick(30);lifeJob=null;cabinTween=null;cabinAction=null
 // Grid occupancy, rotation, capacity, transfer, ownership and legacy migration.
 supplies={fuel:true,parts:true,meal:true,wrap:true};stash={};cargo={};cargoSync();ok(Object.keys(cargo).length===5,'grid uses existing ownership exactly once')
 const fpos={...cargo.fuel};ok(!cargoMove('parts',fpos.box,fpos.x,fpos.y),'overlap rejected');ok(!cargoMove('fuel','bag',3,2),'out-of-bounds rejected')
 ok(cargoTransfer('fuel')&&cargo.fuel.box==='car'&&supplies.fuel,'transfer keeps item ownership');ok(cargoTransfer('parts'),'free rectangle by moving parts to car');ok(cargoMove('fuel','bag',0,0,true)&&cargo.fuel.r,'rotation swaps physical footprint');
 for(const [id,p] of Object.entries(cargo))ok(cargoFits(id,p.box,p.x,p.y,p.r),'every migrated placement has no overlaps '+id)
 const ownedBefore=JSON.stringify(supplies);cargo=cleanCargo({fuel:{box:'car',x:999,y:999},parts:{box:'bad',x:0,y:0}});cargoSync();ok(JSON.stringify(supplies)===ownedBefore&&Object.keys(cargo).length===5,'corrupt or legacy placements cannot delete items')
 // FM starts silent, uses packaged Sound assets and stops the other channel.
 initRadioAudio();radioState=cleanRadio();updateRadio();ok(radioAudio.length===2&&radioAudio.every(a=>a.paused&&a.playCount===0),'no autoplay before FM power gesture')
 $('radioPower').onclick();ok(!radioAudio[0].paused&&radioAudio[1].paused,'FM power starts original recording');$('radioTune').onclick();ok(radioAudio[0].paused&&!radioAudio[1].paused,'tuning stops prior station');radioAudio[1].currentTime=15;updateRadio();ok(radioHeard&&$('radioSubtitle').textContent.includes('车辆'),'emergency speech has timed Chinese subtitles and retained message')
 document.hidden=true;updateRadio();ok(radioAudio.every(a=>a.paused),'hidden tab pauses audio');document.hidden=false;$('radioPower').onclick();ok(radioAudio.every(a=>a.paused),'FM off is silent')
 ok(underRoof(7.05,-181)&&scene.getObjectByName('白草坡路边避雨棚'),'guidance destination has real roof geometry and protection')
 // Save all new systems and restore into the existing v2 checkpoint shape.
 campSample=routeSample=false;d=181;seen=true;mode='rear';journeyMinutes=1850;cargoSync();saveCamp();const saved19=checkpoint;journeyMinutes=0;cargo={};radioState.volume=.01;resumeCamp();cargoSync();ok(journeyMinutes===1850&&radioState.volume===saved19.radio.volume&&JSON.stringify(cargo)===JSON.stringify(saved19.cargo),'clock, FM and grid restore without resetting legacy life')
 console.log('v19 weather holds, hours events, day/night, bed collision, driving access, storage, radio and migration OK')


 })()`)
})().catch(e=>{console.error(e);process.exitCode=1})
