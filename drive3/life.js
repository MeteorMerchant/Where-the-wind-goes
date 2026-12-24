/* Gentle survival, in game time. Short journeys remain recoverable. */
let life={hunger:82,hydration:80,stamina:85,health:100,comfort:45,exposure:0,rations:2,cup:0},lifeJob=null,lifeCup=null,lifeWater=null,lifeFood=null,lifeUiSig='',lifeNotice=''
function cleanLife(v={}){
 const n=(k,d,cap=100)=>Number.isFinite(v?.[k])?clamp(v[k],0,cap):d
 return {hunger:n('hunger',82),hydration:n('hydration',80),stamina:n('stamina',85),health:n('health',100),comfort:n('comfort',45),exposure:n('exposure',0,180),rations:Math.floor(n('rations',2,9)),cup:n('cup',0,.25)}
}
function lifeCanRun(){return life.stamina>15&&life.hunger>12&&life.hydration>12}
function lifeMoving(){return mode==='walk'&&(keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||Math.hypot(stickX,stickY)>.1)}
function updateLife(dt,w,s){
 if(mode==='cover')return
 dt=clamp(dt,0,5)
 const moving=lifeMoving(),fed=life.hunger>20&&life.hydration>20
 life.hunger=max(0,life.hunger-dt*(moving?.038:.021));life.hydration=max(0,life.hydration-dt*(moving?.07:.038))
 const cozy=s.inCar&&fixed,heat=cozy&&utilities.heat
 const target=clamp(18+(s.safe?15:0)+(cozy?15:0)+(built.bed&&cozy?16:0)+(built.lamp&&lampOn&&cozy?8:0)+(heat?22:0)+(warmth>65?8:0)-(life.hydration<20?16:0)-(life.hunger<20?16:0),0,100)
 life.comfort=mix(life.comfort,target,1-Math.exp(-dt*.15))
 const resting=homeJobs?.id==='rest'||lifeJob?.id==='rest'||cabinResting
 if(moving)life.stamina=max(0,life.stamina-dt*(lifeCanRun()&&(keys.shift||Math.hypot(stickX,stickY)>.88)?.65:.28)*(fed?1:1.6))
 else if(fed&&cozy)life.stamina=min(100,life.stamina+dt*(resting?3.2:heat?.42:.06))
 else if(!fed)life.stamina=max(0,life.stamina-dt*.10)
 const stressed=life.hunger<12||life.hydration<12||warmth<22&&!s.safe
 life.exposure=clamp(life.exposure+dt*(stressed?1:-1.8),0,180)
 if(stressed)life.health=max(15,life.health-dt*.075*(life.exposure>45?2:1))
 else if(fed&&warmth>45&&resting)life.health=min(100,life.health+dt*.32)
 if(lifeJob){
  if(!(cabinAction&&cabinTween&&!workshopOpen))lifeJob.age+=cabinActive&&!workshopOpen?min(dt,.1):dt
  const u=clamp(lifeJob.age/lifeJob.seconds)
  if(lifeCup&&(workshopOpen||!cabinActive)){lifeCup.position.y=.50+(lifeJob.id==='drink'?.64*sin(u*PI):0);lifeCup.rotation.z=lifeJob.id==='drink'?-.42*sin(u*PI):0}
  if(lifeWater&&(workshopOpen||!cabinActive))lifeWater.visible=lifeJob.id==='pour'&&u>.15&&u<.85
  if(lifeFood)lifeFood.visible=lifeJob.id==='eat'
  if(u>=1)finishLifeAction()
 }
 updateLifeUI()
}
function lifeRequirement(id){
 if(lifeJob||shopJob||busy)return '正在进行其他动作'
 if(speed>.18||mode==='walk'||mode==='cover'||transfer)return '先停车，回到车内'
 if(id==='pour')return !built.water?'先安装雨水储存器':life.cup>.001?'杯中已有水':utilities.water<.25?'储水不足 0.25 L':''
 if(id==='drink')return life.cup<.001?'先接一杯水':life.hydration>98?'暂时不渴':''
 if(id==='eat')return life.hunger>98?'暂时不饿':life.rations||supplies.meal?'':'没有干粮，去维修间找一找'
 if(id==='rest')return !built.bed?'先安装睡铺':''
 return '未知动作'
}
function startLifeAction(id){
 const why=lifeRequirement(id);if(why){lifeNotice=why;updateLifeUI(true);return false}
 if(id==='pour')utilities.water-=.25
 if(id==='eat'){if(life.rations>0)life.rations--;else supplies.meal=false}
 lifeJob={id,age:0,seconds:{pour:3,drink:2.8,eat:4,rest:9}[id]};keys={};drag=null;releasePad()
 lifeNotice={pour:'打开龙头，接入搪瓷杯 · 0.25 L',drink:'端起杯子，慢慢喝下',eat:'打开干粮，吃一点东西',rest:'在睡铺上盖好毯子'}[id]
 if(lifeCup){lifeCup.visible=id==='pour'||id==='drink'||life.cup>0;lifeCup.position.set(homeParts.waterInstalled.position.x+.13,.50,1.42)}
 syncUtilities();updateLifeUI(true);saveCamp();return true
}
function finishLifeAction(){
 const id=lifeJob.id
 if(id==='pour'){life.cup=.25;lifeNotice='杯子接满了 · 点「喝水」主动喝下'}
 if(id==='drink'){life.cup=0;life.hydration=min(100,life.hydration+30);life.stamina=min(100,life.stamina+5);lifeNotice='喝了 0.25 L 水 · 水分 +30，体力 +5'}
 if(id==='eat'){life.hunger=min(100,life.hunger+35);life.stamina=min(100,life.stamina+12);lifeNotice='吃过干粮 · 饱食 +35，体力 +12'}
 if(id==='rest'){rested=true;lifeNotice='休息完成 · 体力和健康随休息恢复'}
 lifeJob=null;if(lifeCup){lifeCup.visible=life.cup>0;lifeCup.position.y=.50;lifeCup.rotation.z=0}if(lifeFood)lifeFood.visible=false;if(lifeWater)lifeWater.visible=false
 syncUtilities();updateLifeUI(true);saveCamp()
}
function updateLifeUI(force=false){
 const sig=[...['hunger','hydration','stamina','health','comfort'].map(k=>Math.floor(life[k])),utilities.heat,utilities.collect,Math.floor(utilities.charge),utilities.water.toFixed(2),life.cup,life.rations,lifeJob?.id,Math.floor((lifeJob?.age||0)*5),shopTab,lifeNotice,built.water,built.heater,built.bed,fixed,life.exposure>45,!!supplies.meal].join('|')
 if(!force&&sig===lifeUiSig)return;lifeUiSig=sig
 $('traveller').hidden=mode==='cover';$('traveller').textContent='旅人 · 体力 '+Math.round(life.stamina)+'　水分 '+Math.round(life.hydration)+'　饱食 '+Math.round(life.hunger)
 if(lifeCup&&!lifeJob){lifeCup.visible=life.cup>0;lifeCup.position.set(homeParts.waterInstalled.position.x+.13,.50,1.42)}
 for(const k of ['hunger','hydration','stamina','health','comfort']){$('life-'+k).value=life[k];$('life-'+k+'N').textContent=Math.round(life[k])}
 $('lifeState').textContent=life.exposure>45?'身体不适 · 补水、进食并保暖休息':life.hydration<20?'口渴 · 水罐接水后主动喝下':life.hunger<20?'饥饿 · 进食后更容易恢复体力':'旅人状态'
 for(const id of ['shopExit','shopTabLiving','shopTabParts','shopTabSystems','shopTabSupplies'])$(id).disabled=!!lifeJob||!!shopJob;
 $('lifeFurniture').replaceChildren();for(const p of plans){const b=document.createElement('button');b.textContent=p.name+' · '+(built[p.id]?'已安装':'未安装');b.disabled=!!lifeJob;b.onclick=()=>{lifeNotice=p.name+'：'+p.desc;updateLifeUI(true)};$('lifeFurniture').append(b)}
 $('lifeStores').textContent='电量 '+Math.round(utilities.charge)+'% · 储水 '+utilities.water.toFixed(2)+' L · 干粮 '+(life.rations+(supplies.meal?1:0))+' 份'
 $('lifeNotice').textContent=lifeJob?lifeNotice+' · '+Math.floor(lifeJob.age/lifeJob.seconds*100)+'%':lifeNotice||'点家具名称查看用途，使用下方按钮操作。'
 for(const id of ['pour','drink','eat','rest']){const why=lifeRequirement(id);$('life-'+id).disabled=!!why;$('life-'+id).title=why;$('life-'+id+'Hint').textContent=why||{pour:'从水罐接 0.25 L 到杯中',drink:'水分 +30 · 体力 +5',eat:'饱食 +35 · 体力 +12',rest:'睡铺恢复体力与健康'}[id]}
 $('life-heat').disabled=!!lifeJob||!built.heater||!!utilityUseRequirement('heater');$('life-heat').textContent=utilities.heat?'关闭暖风':'开启暖风';$('lifeHeatHint').textContent=!built.heater?'先安装暖风机':utilityUseRequirement('heater')|| (utilities.heat?'每分钟耗电约 2.1% · 回暖并恢复体力':'独立开关 · 停车保暖与提高舒适度')
 $('life-collect').disabled=!!lifeJob||!built.water;$('life-collect').textContent=utilities.collect?'收起接水槽':'展开接水槽';$('lifeCollectHint').textContent=!built.water?'先安装雨水储存器':utilityStatus()
 $('life-lamp').disabled=!!lifeJob||!built.lamp;$('life-lamp').textContent=lampOn?'关灯':'开灯'
}
function lifeProps(){
 lifeCup=group(wagon,-.42,.50,1.42);cylinder(lifeCup,cream,0,.03,0,.05,.09);cylinder(lifeCup,0x405e60,0,.078,0,.04,.003);ring(lifeCup,cream,.055,.03,0,.032,.006);lifeCup.visible=false
 lifeWater=group(wagon,homeParts.waterInstalled.position.x+.13,.615,1.42);cylinder(lifeWater,0xa9d3d5,0,0,0,.006,.10);lifeWater.visible=false
 lifeFood=group(wagon,0,.92,1.0);rounded(lifeFood,paint(1,0xcdb383),0,0,0,.17,.025,.10,.01);for(let x of [-.04,0,.04])box(lifeFood,0x997d52,x,.015,0,.004,.003,.08);lifeFood.visible=false
}
