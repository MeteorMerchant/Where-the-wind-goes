/* First-person cabin: real-object targets, local aisle movement and shared hero IK.
   No duplicate room, detached inventory furniture, or change to vehicle coordinates. */
let cabinActive=false,cabinResting=false,cabinEye=V(-.27,1.27,.64),cabinTween=null,cabinAction=null,cabinPress=null,cabinFocus=null,cabinBedContact=0,cabinDrawer=0,cabinDrawerTarget=0
let cabinTray=null,cabinWaterReturn=null
let cabinHero,cabinActorRoot,cabinTool,cabinValve,cabinHeatSwitch,cabinLampSwitch,cabinFoodTin,cabinDrawerParts=[],cabinPointer=null,cabinRelease=null,cabinLastGrips=null
let cabinLabelsAt=-1,cabinBoundsKey='',cabinBounds=[]
function cabinVisible(o){for(let p=o;p;p=p.parent)if(p.visible===false)return false;return true}
const cabinRay=new T.Raycaster(),cabinTargets=[],cabinUp=V(0,1,0)
const cabinAnchors={bed:[.31,.88,1.2],locker:[-.55,.825,1.10],lamp:[-.565,1.40,.93],battery:[0,.285,.08],heater:[.15,.24,.08],water:[.13,.683,-.20]}
function cabinAisle(){const width=FA.ok?.23:.26;return homeLayout.side==='left'?width:-width}
function cabinWorld(id){
 if(id==='driver')return wagon.localToWorld(V(-.18,1.34,.32))
 if(id==='cup')return lifeCup.localToWorld(V(0,.06,0))
 if(FA.ok&&['bed','heater','water','collect'].includes(id)){const key={bed:'LieCentre',heater:'KnobGrip',water:'LeverGrip',collect:'LeverGrip'}[id];return wagon.localToWorld(FA.anchor(id==='collect'?'water':id,key))}
 const base=id==='food'?'locker':id==='collect'?'water':id
 let p=V(...(id==='food'?[-.55,1.10,1.55]:cabinAnchors[base]))
 return homeParts[base+'Installed'].localToWorld(p)
}
function cabinLocal(id){wagon.updateWorldMatrix(true,true);return wagon.worldToLocal(cabinWorld(id))}
function cabinAvailable(id){return id==='driver'?true:id==='cup'?life.cup>0:id==='food'?!!built.locker:!!built[(id==='collect'?'water':id)]}
function cabinText(id){return {driver:'坐到驾驶位',bed:cabinResting?'起身':'躺到睡铺上',locker:cabinDrawerTarget?'关上抽屉':'拉开抽屉',lamp:lampOn?'关灯':'开灯',battery:'查看生活电源',heater:utilities.heat?'关闭暖风':'开启暖风',water:'接一杯水',collect:utilities.collect?'收起接水槽':'展开接水槽',cup:'端起杯子喝水',food:'打开干粮吃一点'}[id]}
function cabinAllowed(){return cabinActive&&mode==='rear'&&!workshopOpen&&!busy&&!transfer&&speed<.18&&!$('dialog').open}
function cabinInit(){
 cabinActorRoot=group(wagon);cabinActorRoot.name='CabinHero';cabinHero=createHero(cabinActorRoot);cabinHero.rig.visible=false;cabinHero.head.visible=false;cabinHero.armRig.visible=false
 cabinTool=group(wagon);cabinTool.name='CabinScrewdriver';cylinder(cabinTool,chrome,0,.075,0,.007,.15);rounded(cabinTool,paint(1,0x9c633b),0,.20,0,.034,.115,.035,.012);box(cabinTool,0x413a32,0,.26,0,.027,.012,.029);cabinTool.visible=false
 if(FA.ok){cabinValve=FA.nodes.water.water_Lever;cabinHeatSwitch=FA.nodes.heater.heater_Knob}
 else{
 cabinValve=group(homeParts.waterInstalled,.13,.67,-.20);cabinValve.name='固定水阀手柄';cabinValve.userData.assembly={name:cabinValve.name,motion:'turn'};box(cabinValve,chrome,0,.013,0,.082,.014,.022)
 cabinHeatSwitch=group(homeParts.heaterInstalled,.155,.25,-.044);cabinHeatSwitch.name='安装暖风开关';cabinHeatSwitch.userData.assembly={name:cabinHeatSwitch.name,motion:'turn'};box(cabinHeatSwitch,0xe0c48d,0,.015,0,.012,.026,.045)
 }
 cabinLampSwitch=group(homeParts.lampInstalled,-.68,1.44,.82);cabinLampSwitch.name='固定灯具开关';cabinLampSwitch.userData.assembly={name:cabinLampSwitch.name,motion:'tighten'};box(cabinLampSwitch,chrome,0,0,0,.024,.027,.018)
 cabinFoodTin=group(wagon);cylinder(cabinFoodTin,paint(1,0xb99e65),0,.06,0,.065,.12);cylinder(cabinFoodTin,chrome,0,.123,0,.065,.008);cabinFoodTin.visible=false
 cabinDrawerParts=homeParts.lockerInstalled.children.filter(g=>g.name.startsWith('推入第')).map(g=>({g,p:g.position.clone()}))
 for(const id of ['bed','locker','lamp','battery','heater','water','collect','cup','food','driver']){
  const b=document.createElement('button');b.className='cabinHotspot';b.dataset.entity=id;b.hidden=true;b.setAttribute?.('aria-label',cabinText(id));b.onclick=()=>cabinUse(id);$('cabinHotspots').append(b);cabinTargets.push({id,b})
 }
 $('sampleCabin').onclick=sampleCabin;
 $('cabinStand').onclick=cabinGetUp
 // Taps act on the actual nearest mesh. A drag never also activates furniture.
 $('world').addEventListener('pointerdown',e=>{if(cabinAllowed()&&!lifeJob)cabinPointer={x:e.clientX,y:e.clientY,id:e.pointerId,moved:false}})
 $('world').addEventListener('pointermove',e=>{if(cabinPointer&&Math.hypot(e.clientX-cabinPointer.x,e.clientY-cabinPointer.y)>8)cabinPointer.moved=true})
 $('world').addEventListener('pointerup',e=>{const p=cabinPointer;cabinPointer=null;if(p&&!p.moved&&p.id===e.pointerId&&cabinAllowed())cabinPick(e.clientX,e.clientY,true)})
 $('world').addEventListener('pointercancel',()=>cabinPointer=null)
}
function cabinEnter(){
 if(mode!=='rear'||workshopOpen)return false
 if(!cabinActive){cabinActive=true;cabinLabelsAt=-1;cabinTargets.forEach(t=>t.occluded=false);cabinResting=false;cabinEye.set(cabinAisle(),1.27,.64);cabinTween=null;head=tilt=0}
 return true
}
function cabinMoveTo(eye,yaw,pitch,seconds=.8){
 cabinTween={from:cabinEye.clone(),to:eye.clone(),fromYaw:head+(cabinResting?0:-PI),fromPitch:tilt-.12,yaw,pitch,start:clock,seconds};keys={};releasePad();homeLookUntil=0
}
function cabinLie(){
 if(!cabinAllowed()||lifeJob||!built.bed)return false
 const p=FA.ok?FA.anchor('bed','Pillow').add(V(0,.205,.035)):V(.31,1.15,1.81).add(homeParts.bedInstalled.position)
 const fromYaw=head-PI,fromPitch=tilt-.12;cabinResting=true;cabinMoveTo(p,0,-.18,1.2);cabinTween.fromYaw=fromYaw;cabinTween.fromPitch=fromPitch
 head=tilt=0;startLifeAction('rest');return true
}
function cabinGetUp(){
 if(!cabinResting||!cabinAllowed()||lifeJob&&lifeJob.id!=='rest')return false
 if(lifeJob?.id==='rest'){lifeJob=null;lifeNotice='坐起身，离开睡铺。'}
 cabinAction=null;const yaw=head, pitch=tilt+.12;cabinResting=false;cabinMoveTo(V(cabinAisle(),1.27,1.4),-PI,-.12,1.1);cabinTween.fromYaw=yaw;cabinTween.fromPitch=pitch
 head=tilt=0;saveCamp();return true
}
function cabinUse(id){
 if(!cabinAllowed()||lifeJob||cabinTween||cabinPress||!cabinAvailable(id))return false
 if(id==='driver'){seat();return true}
 if(id==='bed')return cabinResting?cabinGetUp():cabinLie()
 if(cabinResting){say('先坐起身，再走到家具旁。',2);return false}
 if(id==='water'||id==='cup'||id==='food')return startLifeAction({water:'pour',cup:'drink',food:'eat'}[id])
 if(id==='heater'||id==='collect'){
  const why=id==='heater'?utilityUseRequirement('heater'):'';if(why){say(why,3);return false}cabinPress={id,age:0,seconds:1.6,apply:()=>utilityToggle(id==='heater'?'heater':'water')};cabinPreparePress(id);return true
 }
 if(id==='lamp'){cabinPress={id,age:0,seconds:1.6,apply:()=>{lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;saveCamp()}};cabinPreparePress(id);return true}
 if(id==='locker'){cabinPress={id,age:0,seconds:1.6,apply:()=>cabinDrawerTarget=cabinDrawerTarget?0:1};cabinPreparePress(id);return true}
 if(id==='battery'){cabinPress={id,age:0,seconds:1.6};cabinPreparePress(id);say('生活电源 '+Math.round(utilities.charge)+'% · 行车充电，停车供暖。',4);return true}
 return false
}
function cabinPick(x,y,activate=false){
 if(!cabinAllowed()||lifeJob||cabinTween)return null
 cabinRay.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam)
 const hits=[]
 for(const t of cabinTargets){
  if(!cabinAvailable(t.id)||t.id==='collect'||t.id==='food'||t.id==='driver')continue
  const root=t.id==='cup'?lifeCup:homeParts[t.id+'Installed']
  for(const hit of cabinHits([root]))if(hit.distance<1.85&&cabinVisible(hit.object))hits.push({...hit,id:t.id})
 }
 hits.sort((a,b)=>a.distance-b.distance);if(!hits.length)return null
 const best=hits[0],block=cabinHits([shell,inside,...(!built.bed?[rearBench]:[])]).find(h=>h.distance<best.distance-.025&&cabinVisible(h.object)&&!h.object.material?.transparent)
 if(block)return null
 if(activate)cabinUse(best.id)
 return best.id
}
function cabinCanMove(x,z){
 if(x<-.72||x>.72||z<.18||z>1.70)return false
 if(z<.52&&abs(x)>.20)return false
 const key=homeLayout.side+':'+plans.map(p=>Number(!!built[p.id])).join('')+':'+cabinDrawerTarget
 if(key!==cabinBoundsKey){
  cabinBoundsKey=key;wagon.updateWorldMatrix(true,true);const inverse=wagon.matrixWorld.clone().invert()
  cabinBounds=['bed','locker','battery','heater','water'].filter(id=>built[id]).map(id=>({id,box:cabinCollisionBox(id)}))
 }
 for(const {id,box:b} of cabinBounds)if(x>b.min.x-.025&&x<b.max.x+.025&&z>b.min.z-.025&&z<b.max.z+.025)return id
 return true
}
function cabinWalk(dt){
 if(!cabinAllowed()||lifeJob||cabinPress||cabinResting||cabinTween)return
 let move=V(Number(!!keys.d)-Number(!!keys.a)+stickX,0,Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup))+stickY)
 move.clampLength(0,1).applyAxisAngle(cabinUp,head-PI).multiplyScalar(dt*.6)
 if(cabinEye.z<.45)cabinEye.x=mix(cabinEye.x,0,min(1,dt*4))
 const tx=cabinEye.x+move.x,tz=cabinEye.z+move.z,check=cabinCanMove(tx,tz)
 if(check===true)cabinEye.set(tx,1.27,tz)
 else{if(cabinCanMove(tx,cabinEye.z)===true)cabinEye.x=tx;if(cabinCanMove(cabinEye.x,tz)===true)cabinEye.z=tz}
 cabinBedContact=0 // Movement against furniture never activates a bed.
 if(cabinSeatNear()&&cabinEye.z<.56&&move.z<-.001){seat();return}

}
function cabinCamera(){
 cabinEnter();cam.fov=64;cam.updateProjectionMatrix()
 let yaw=head+(cabinResting?0:-PI),pitch=tilt+(cabinResting?.12:-.12)
 if(cabinTween){cabinTween.yaw=cabinTween.fromYaw+Math.atan2(Math.sin(cabinTween.yaw-cabinTween.fromYaw),Math.cos(cabinTween.yaw-cabinTween.fromYaw));const t=ease((clock-cabinTween.start)/cabinTween.seconds);cabinEye.copy(cabinTween.from).lerp(cabinTween.to,t);yaw=mix(cabinTween.fromYaw,cabinTween.yaw,t);pitch=mix(cabinTween.fromPitch,cabinTween.pitch,t);if(t>=1){head=cabinTween.yaw-(cabinResting?0:-PI);tilt=cabinTween.pitch-(cabinResting?.12:-.12);cabinTween=null}}
 cam.position.copy(wagon.localToWorld(cabinEye.clone()));cam.rotation.set(clamp(pitch,-1.2,1.2),yaw+wagon.rotation.y,0,'YXZ')
}
function cabinBeginAction(id){
 if(!cabinAllowed())return
 cabinAction={id,returnEye:cabinEye.clone(),returnYaw:head+(cabinResting?0:-PI),returnPitch:tilt+(cabinResting?.12:-.12)}
 if(id==='rest')return
 if(id==='pour')cabinWaterReturn={eye:cabinAction.returnEye.clone(),yaw:cabinAction.returnYaw,pitch:cabinAction.returnPitch}
 if(id==='drink'&&cabinWaterReturn){cabinAction.returnEye.copy(cabinWaterReturn.eye);cabinAction.returnYaw=cabinWaterReturn.yaw;cabinAction.returnPitch=cabinWaterReturn.pitch;cabinWaterReturn=null}
 const target=cabinLocal(id==='eat'?'food':id==='drink'?'cup':id==='pour'?'water':id)
 const eye=cabinActionEye(id==='eat'?'food':id,target)
 const look=target.clone().sub(eye).normalize(),yaw=Math.atan2(-look.x,-look.z),pitch=Math.asin(look.y)
 cabinMoveTo(eye,yaw,pitch,.75)
}
function cabinHand(arm,grip,eye,q,curl=.7){
 const s=arm.dir,handQ=knobGrip(s,grip).q,W=grip.clone().sub(V(-s*.035,-.075,.004).applyQuaternion(handQ))
 const S=V(s*.18,-.18,.055).applyQuaternion(q).add(eye),delta=W.clone().sub(S),limit=(UPPER+FORE)*.97,distance=delta.length()
 if(distance>limit)S.addScaledVector(delta.normalize(),distance-limit)
 cabinHero.reach(arm,S,W,handQ,V(s*.6,-1,.2));cabinHero.fingers(arm,[curl,curl,curl*.95,curl*.8],.5)
}
function cabinHandsAt(left,right,eye,q,{tool=false,twist=0,curl=.7}={}){
 if(!cabinHero)return
 cabinLastGrips=[left.clone(),right.clone()];
 cabinHero.armRig.visible=true;cabinHero.rig.visible=false;cabinHero.head.visible=false
 const targets=[left,right];for(let i=0;i<2;i++)cabinHand(cabinHero.arms[i],targets[i],eye,q,curl)
 cabinTool.visible=tool
 if(tool){const n=eye.clone().sub(right).normalize();cabinTool.position.copy(right);cabinTool.quaternion.setFromUnitVectors(V(0,1,0),n);cabinTool.rotateY(twist);cabinHand(cabinHero.arms[1],right.clone().addScaledVector(n,.19),eye,q,.93)}
}
function cabinAnimate(dt){
 if(!cabinHero)return
 if(FA.tool)FA.tool.visible=false
 const live=cabinAllowed();if(restQuilt){restQuiltMat.color.setHex(homeColors.linen[homeLayout.linen][1]);restQuilt.visible=live&&cabinResting&&!cabinTween;restQuilt.position.copy(homeParts.bedInstalled.position).add(V(.31,(FA.ok?.906:.85)+.22,1.06));restQuilt.position.y+=.0025*sin(clock*1.3)};cabinHero.armRig.visible=false;cabinHero.rig.visible=false;cabinTool.visible=false
 document.body.classList.toggle('incabin',live);$('cabinStand').hidden=!(live&&cabinResting)
 if(!live){if(mode!=='rear'&&!workshopOpen){cabinActive=false;cabinResting=false;cabinTween=null;cabinAction=null;cabinPress=null}cabinTargets.forEach(t=>t.b.hidden=true);return}
 if(cabinValve&&!FA.ok)cabinValve.rotation.y=lifeJob?.id==='pour'?-.9*Math.sin(clamp(lifeJob.age/lifeJob.seconds)*PI):0
 if(!FA.ok)cabinHeatSwitch.rotation.x=utilities.heat?-.45:.25;cabinLampSwitch.rotation.x=lampOn?-.3:.3
 cabinDrawer=mix(cabinDrawer,cabinDrawerTarget,min(1,dt*6));for(const a of cabinDrawerParts)a.g.position.z=a.p.z-cabinDrawer*.18
 cabinFoodTin.visible=!!built.locker&&cabinDrawer>.5;cabinFoodTin.position.copy(wagon.worldToLocal(homeParts.lockerInstalled.localToWorld(V(-.55,.75,1.08-cabinDrawer*.3))))
 const eye=cabinEye.clone(),q=wagon.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.getWorldQuaternion(new T.Quaternion()))
 if(cabinResting){cabinHero.reset();cabinHero.rig.visible=!cabinTween;cabinHero.rig.position.copy(homeParts.bedInstalled.position).add(V(.31,(FA.ok?.906:.85)+.065,.30));cabinHero.rig.rotation.set(PI/2,0,0);cabinHero.bone.spine.rotation.x=.025*sin(clock*1.3)}
 if(cabinTween){cabinLabels();return}
 if(cabinAction&&lifeJob){
  const id=lifeJob.id,u=clamp(lifeJob.age/lifeJob.seconds),reach=ease(u/.22)*ease((1-u)/.18),tap=cabinLocal('water'),cupBase=cabinCupBase()
  if(id==='pour'){
   if(FA.ok){lifeCup.position.copy(faAlong(FA.cupWay('fetch'),ease((u-.09)/.17)))}else lifeCup.position.copy(cupBase);lifeCup.visible=true;lifeWater.visible=u>.28&&u<.83
   const hold=lifeCup.position.clone().add(V(FA.ok?(homeLayout.side==='left'?-.072:.072):.05,FA.ok?.05:.025,0)),idle=eye.clone().add(V(-.15,-.27,-.12).applyQuaternion(q)),idleR=eye.clone().add(V(.15,-.27,-.12).applyQuaternion(q))
   cabinHandsAt(idle.lerp(hold,FA.ok?ease(u/.08)*ease((1-u)/.18):reach),idleR.lerp(tap,reach),eye,q,{curl:.72})
  }else if(id==='drink'){
   const sip=eye.clone().add(V(.025,-.14,-.22).applyQuaternion(q)),k=ease(u/.3)*ease((1-u)/.25)
   lifeCup.position.copy(FA.ok?faAlong([...FA.cupWay('lift'),sip],k):cabinCarry(cupBase,sip,k));lifeCup.quaternion.identity();if(k>.65)lifeCup.quaternion.slerp(q,ease((k-.65)/.35));lifeCup.rotateX(-.5*Math.sin(u*PI));lifeCup.visible=true;if(FA.ok)faWaterDisc(lifeCup,1-ease((u-.32)/.42),0)
   const both=[lifeCup.position.clone().add(V(-.045,.03,0).applyQuaternion(q)),lifeCup.position.clone().add(V(.055,.04,0).applyQuaternion(q))],off=homeLayout.side==='left'?0:1 // one hand on the shelf, the second joins in the aisle
   both[off].copy(eye.clone().add(V(off?.17:-.17,-.24,-.14).applyQuaternion(q)).lerp(both[off],FA.ok?ease((k-.55)/.3):1));if(FA.ok)both[1-off].copy(lifeCup.position).add(V(homeLayout.side==='left'?-.072:.072,.05,0)).lerp(lifeCup.position.clone().add(V(off?-.045:.055,.035,0).applyQuaternion(q)),ease((k-.55)/.3));cabinHandsAt(both[0],both[1],eye,q)
  }else if(id==='eat'){
   const bite=Math.sin(u*PI*3)**2*ease(u/.15)*ease((1-u)/.15);lifeFood.position.copy(eye).add(V(0,-.13+.03*bite,-.24+.05*bite).applyQuaternion(q));lifeFood.quaternion.copy(q);lifeFood.rotateZ(.10*Math.sin(u*PI*3));lifeFood.scale.x=1-.22*Math.floor(u*3)/3;lifeFood.visible=true
   cabinHandsAt(lifeFood.position.clone().add(V(-.07,0,0).applyQuaternion(q)),lifeFood.position.clone().add(V(.07,.015*Math.sin(u*PI*5),0).applyQuaternion(q)),eye,q)
  }else if(id==='rest'&&u<.22){const p=homeParts.bedInstalled.position.clone().add(V(.31,.91,1.12));cabinHandsAt(p.clone().add(V(-.16,0,0)),p.clone().add(V(.16,0,0)),eye,q,{curl:.25});cabinHero.rig.visible=!cabinTween}
 }
 if(cabinPress){
  cabinPress.age+=dt;if(cabinPress.age>=.95&&cabinPress.apply){cabinPress.apply();cabinPress.apply=null}const u=clamp((cabinPress.age-.6)/.8),target=cabinLocal(cabinPress.id==='collect'?'water':cabinPress.id);if(cabinPress.id==='locker')target.z-=cabinDrawer*.18 // the hand rides on the drawer
  const rest=[-1,1].map(k=>eye.clone().add(V(.17*k,-.22,-.14).applyQuaternion(q)));rest[cabinPress.hand??1].lerp(target,Math.sin(u*PI))
  cabinHandsAt(rest[0],rest[1],eye,q,{curl:.2});if(cabinPress.age>=cabinPress.seconds){const a=cabinPress;cabinPress=null;if(a.returnEye)cabinMoveTo(a.returnEye,a.returnYaw,a.returnPitch,.6)}
 }
 if(cabinRelease&&!lifeJob&&!cabinPress){cabinRelease.age+=dt;const t=ease(cabinRelease.age/.55);cabinHandsAt(cabinRelease.grips[0].clone().lerp(eye.clone().add(V(-.17,-.4,-.06).applyQuaternion(q)),t),cabinRelease.grips[1].clone().lerp(eye.clone().add(V(.17,-.4,-.06).applyQuaternion(q)),t),eye,q,{curl:.2});if(t>=1)cabinRelease=null}
 cabinLabels()
}
function cabinLabels(){
 if(!cabinAllowed())return
 cam.updateMatrixWorld(true);wagon.updateWorldMatrix(true,true)
 const checkOcclusion=clock<cabinLabelsAt||clock-cabinLabelsAt>.12;if(checkOcclusion)cabinLabelsAt=clock
 for(const t of cabinTargets){
  const p=cabinAvailable(t.id)&&!(t.id==='driver'&&!cabinSeatNear())?cabinWorld(t.id):null
  if(p&&t.id==='bed'&&!cabinResting)p.add(V(0,.14,.14))
  if(!p||lifeJob||cabinPress||cabinTween||cabinResting&&t.id!=='bed'||t.id==='water'&&life.cup>0){t.b.hidden=true;continue}
  const d=p.distanceTo(cam.position),ndc=p.clone().project(cam)
  const direction=p.clone().sub(cam.position).normalize();cabinRay.set(cam.position,direction)
  const base=t.id==='collect'?'water':t.id==='food'?'locker':t.id,occluders=[shell,inside,...(!built.bed?[rearBench]:[]),...plans.filter(p=>built[p.id]&&p.id!==base).map(p=>homeParts[p.id+'Installed'])];if(checkOcclusion)t.occluded=cabinHits(occluders).some(h=>h.distance<d-.05&&cabinVisible(h.object)&&!h.object.material?.transparent);const blocked=t.occluded
  t.b.hidden=blocked||d>1.85||ndc.z>1||abs(ndc.x)>.96||abs(ndc.y)>.88
  if(t.b.hidden)continue
  const x=Math.round((ndc.x*.5+.5)*innerWidth*2)/2,y=Math.round((.5-ndc.y*.5)*innerHeight*2)/2
  if(t.x!==x){t.b.style.left=x+'px';t.x=x}if(t.y!==y){t.b.style.top=y+'px';t.y=y}
  const text=cabinText(t.id);if(t.text!==text){t.b.textContent=text;t.b.setAttribute?.('aria-label',text);t.text=text}
  if(t.margin===undefined){t.margin=t.id==='collect'?-34:t.id==='food'?28:0;t.b.style.marginTop=t.margin+'px'}
 }
 if(checkOcclusion)cabinFocus=cabinPick(innerWidth/2,innerHeight/2)
 if(cabinSeatNear()&&!lifeJob)action('E　坐到驾驶位',seat);else if(cabinFocus&&!lifeJob)action('E　'+cabinText(cabinFocus),()=>cabinUse(cabinFocus));else if(!lifeJob)action(null,null)
}
// Hooks keep all resource checks and checkpoint writes in life.js.
const cabinStartLife=startLifeAction,cabinFinishLife=finishLifeAction
startLifeAction=id=>{const ok=cabinStartLife(id);if(ok&&!workshopOpen){action(null,null);cabinBeginAction(id)};return ok}
finishLifeAction=()=>{const a=cabinAction;cabinRelease=null;cabinFinishLife();lifeCup.quaternion.identity();lifeFood.quaternion.identity();lifeFood.scale.setScalar(1);if(a?.id==='pour'){
 const cup=V().copy(cabinCupBase()).add(V(0,.06,0)),look=cup.sub(cabinEye).normalize();cabinMoveTo(cabinEye.clone(),Math.atan2(-look.x,-look.z),Math.asin(look.y),.55)
 }else if(a&&a.id!=='rest'){cabinMoveTo(a.returnEye,a.returnYaw,a.returnPitch,.75)}cabinAction=null}
/* Installation direction is chosen per real part. Exterior is cut below the
   work surface; the camera also avoids seats and already installed furniture. */
function installationShot(job,part){
 const b=part.box,at=part.center.clone(),extent=b.getSize(V()),sign=homeLayout.side==='left'?-1:1
 if(job.id==='bed')at.y=b.max.y+.008
 else if(job.id==='locker')at.z=b.min.z-.008
 else at.z=b.max.z+.008
 // Aim at this part's actual fastener or support when the artist supplied one.
 const f=part.m.userData.fa,tool=f?.s.tools?.find(t=>t.type!=='hand')||f?.s.tools?.[0]
 if(tool){at.set(0,0,0);for(const p of tool.at)at.add(installationToolPoint(job.id,part,p));at.multiplyScalar(1/tool.at.length);wagon.localToWorld(at)}
 const distance=clamp(Math.max(extent.x,extent.y,extent.z)*.68,.44,.92)
 const candidates=job.id==='bed'?[V(.2,.8,1),V(-.4,.9,1)]:job.id==='lamp'?[V(sign*.9,-.1,.6),V(sign,.15,0)]:job.id==='locker'?[V(sign*.7,.35,-1),V(sign*.9,.5,-.6)]:[V(sign*.9,.55,.75),V(sign*1.1,.6,.3),V(sign*.9,1,.5)]
 const blockers=[inside,...plans.filter(p=>built[p.id]&&p.id!==job.id).map(p=>homeParts[p.id+'Installed'])]
 if(job.id!=='bed'&&!built.bed)blockers.push(rearBench)
 let eye=null
 for(const n of candidates){const p=at.clone().addScaledVector(n.normalize(),distance),ray=new T.Raycaster(p,at.clone().sub(p).normalize(),.035,distance-.04);if(!cabinHits(blockers,ray).some(h=>cabinVisible(h.object))){eye=p;break}}
 if(!eye)eye=at.clone().add(V(sign*.36,.42,.32))
 return {eye:eye.toArray(),at:at.toArray()}
}
function cabinInstallPose(job){
 const w=job.work;cabinHero.armRig.visible=false;cabinHero.rig.visible=false;cabinTool.visible=false
 if(!w?.active||w.u<.15)return
 const shot=installationShot(job,w.part),point=wagon.worldToLocal(w.grip?w.grip.clone():V(...shot.at)),eye=wagon.worldToLocal(shopCam.position.clone()),q=wagon.getWorldQuaternion(new T.Quaternion()).invert().multiply(shopCam.quaternion),size=w.part.box.getSize(V())
 const contact=clamp(Math.min(size.x,size.z)*.35,.025,.15),gripL=point.clone().add(V(-contact,0,0)),gripR=point.clone().add(V(contact,0,0))
 const tool=/锁|紧|接|固定|端子|检查|旋|扣/.test(w.part.m.name),k=Math.sin(w.u*PI)
 const idleL=eye.clone().add(V(-.16,-.25,-.1).applyQuaternion(q)),idleR=eye.clone().add(V(.16,-.25,-.1).applyQuaternion(q))
 if(FA.tool)FA.tool.visible=false
 const f=w.part.m.userData.fa,localTime=f?f.s.at[0]+clamp((w.u-.28)/.70)*(f.s.at[1]-f.s.at[0]):0
 const toolContact=f&&w.u>=.28?(f.s.tools||[]).find(t=>localTime>=t.t[0]&&localTime<=t.t[1]):null
 if(toolContact){
  const at=v=>{if(f.s.car)return installationToolPoint(job.id,w.part,v);const x=faAt(v).sub(faAt(f.s.final.position));return wagon.worldToLocal(w.part.m.localToWorld(x))}
  if(toolContact.type==='hand'){gripL.copy(at(toolContact.at[0]));gripR.copy(at(toolContact.at[1]||toolContact.at[0]))}
  else{faTool(job.id,toolContact,localTime,f.s.car);const right=V(1,0,0).applyQuaternion(q);if(toolContact.type==='spanner'){gripR.copy(V(.135,0,0).applyQuaternion(FA.tool.quaternion).add(FA.tool.position));gripL.copy(idleL)}else{gripR.copy(FA.tool.position).addScaledVector(faAt(toolContact.axis),.12);gripL.copy(at(toolContact.at[0])).addScaledVector(right,-.07).add(V(0,.025,0))}}
  const view=installationView(w.part,toolContact);if(toolContact.type==='hand'){if(!toolContact.at[1]){if(view?.hand===0)gripR.copy(idleR);else gripL.copy(idleL)}else if(gripR.clone().sub(gripL).dot(V(1,0,0).applyQuaternion(q))<0){const t=gripL.clone();gripL.copy(gripR);gripR.copy(t)}}
  if(view&&!view.assist&&toolContact.type!=='hand')gripL.copy(idleL)
  cabinHandsAt(gripL,gripR,eye,q,{curl:.8})
 }else cabinHandsAt(idleL.lerp(gripL,ease(k*1.6)),idleR.lerp(gripR,ease(k*1.6)),eye,q,{tool:!f&&tool&&w.u>.70&&w.u<.97,twist:Math.sin(w.u*PI*6)*.7,curl:tool?.9:.5})
}
function cabinPreparePress(id){
 if(!cabinPress)return
 Object.assign(cabinPress,{returnEye:cabinEye.clone(),returnYaw:head-PI,returnPitch:tilt-.12})
 const target=cabinLocal(id==='collect'?'water':id),eye=cabinActionEye(id,target)
 const look=target.clone().sub(eye).normalize(),yaw=Math.atan2(-look.x,-look.z),pitch=Math.asin(look.y);cabinPress.hand=cabinTouchHand(target,eye,yaw,pitch);cabinMoveTo(eye,yaw,pitch,.6)
}
function sampleCabin(){
 cabinActive=false;cabinResting=false;cabinTween=null;cabinPress=null;cabinWaterReturn=null;sampleCamp()
 startRepair();clock+=6.1;if(repair)animateSeal()
 for(const p of plans){setFurnishing(p.id);stash[p.id]=false;homeParts[p.id].visible=false}
 utilities.charge=65;utilities.water=2;life=cleanLife({hunger:40,hydration:35,stamina:48,health:90});lifeJob=null;cabinAction=null;cabinRelease=null
 mode='rear';transfer=null;head=0;tilt=-.20;cabinDrawerTarget=cabinDrawer=0;syncUtilities();buttons();camera();cabinAnimate(0)
 say('家具已经装好。拖动环顾，直接点床、龙头、杯子和开关；左侧摇杆可在过道挪动。',8)
}
function prepareInstallTray(job){
 if(!cabinTray){
  cabinTray=group(shopScene);cabinTray.name='PhysicalPartsTrolley'
  rounded(cabinTray,wood,0,.70,0,1.15,.045,.54,.012)
  for(const x of [-.55,.55])box(cabinTray,trim,x,.76,0,.027,.11,.57)
  for(const z of [-.27,.27])box(cabinTray,trim,0,.76,z,1.15,.11,.027)
  for(const x of [-.45,.45])for(const z of [-.20,.20]){box(cabinTray,chrome,x,.36,z,.028,.65,.028);cylinder(cabinTray,0x35444a,x,.018,z,.047,.035).rotation.z=PI/2}
  label(cabinTray,'W–07 / 零件台',0,.53,.282,.50,.09,'#354b48','#ead9b8',42);batch(cabinTray)
 }
 cabinTray.visible=true;cabinTray.position.set(0,0,2.85);job.source=cabinTray.position.clone().add(V(0,.84,0))
}

function cabinCupBase(){return FA.ok?FA.anchor('water','CupRest'):V(homeParts.waterInstalled.position.x+.13,.97,1.05)}

function cabinCollisionBox(id){
 if(FA.ok&&id==='water')return cabinLocalBounds([FA.merged.water[0].mesh,FA.nodes.water.water_Tank])
 return cabinLocalBounds([homeParts[id+'Installed']])
}

// Raycaster ignores Object3D.visible itself. Exclude hidden merged source meshes before triangle tests.
function cabinHits(roots,ray=cabinRay){
 const meshes=[];for(const root of roots)if(root&&cabinVisible(root))root.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 return ray.intersectObjects(meshes,false)
}
