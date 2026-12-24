/* A small 12 V habitation circuit, separate from the drivetrain.
   Values are compressed game-time balances, not engineering specifications. */
const utilityPlans=[
 {id:'battery',name:'生活电源',material:'备用电池与隔离器',cost:'1 组电源组件',desc:'在睡铺旁固定独立生活电池。行车时自动充电，熄火后仍能驱动取暖设备。',x:8.3,z:-203.2},
 {id:'heater',name:'低压暖风机',material:'风机与旧发热模块',cost:'1 组暖风模块',desc:'停车后使用生活电池取暖。窗未封闭或电量不足时，暖风机无法启动。',x:16.5,z:-202.2},
 {id:'water',name:'雨水储存器',material:'折叠接水槽与过滤罐',cost:'1 组储水模块',desc:'露天停车时展开接水槽，过滤雨水并收纳。通过水龙头接 0.25 L 到杯中，再主动喝水，恢复水分和体力。',x:21.5,z:-204}
]
const utilityIds=utilityPlans.map(p=>p.id),isUtility=id=>utilityIds.includes(id)
const utilitySpecs={
 battery:{at:[-.55,.66,.82],eye:[-2.7,2.4,2.9],size:'12 V · 100% 容量',note:'车厢地板 · 独立电路'},
 heater:{at:[-.55,.66,.49],eye:[-2.8,2.3,2.4],size:'低压 · 停车取暖',note:'车厢地板 · 暖风出口'},
 water:{at:[-.55,.75,1.22],eye:[-2.9,2.7,3.8],size:'8 L · 过滤储水',note:'车厢地板 · 可折叠接水槽'}
}
let utilities={charge:0,water:0,heat:false,collect:false},utilityGauges={},rainCollector=null,utilitySaveClock=0
function sanitizeUtilities(c={}){return {charge:clamp(Number(c?.charge)||0,0,100),water:clamp(Number(c?.water)||0,0,8),heat:!!c?.heat,collect:!!c?.collect}}
function utilityReady(id){return !!built.bed&&(id!=='heater'||!!built.battery)}
function utilityRequirement(id){return !built.bed?'先安装折叠睡铺，腾出后排地板':id==='heater'&&!built.battery?'先安装生活电源':''}
function utilityUseRequirement(id){return id==='heater'?(!fixed?'先封好破损车窗':!utilities.heat&&utilities.charge<1?'生活电源电量不足':''):''}
function utilityStatus(){
 const states=[]
 if(utilities.heat)states.push('暖风已开启 · 车厢生活中耗电取暖')
 if(utilities.collect){
  const p=workshopOpen?shopSaved.p:wagon.position
  states.push(utilities.water>=8?'储水已满 · 8 L':underRoof(p.x,p.z)?'接水槽已展开 · 需把车停到露天':forecast(weatherAge).rain>.02?'接水槽已展开 · 车厢生活中收集雨水':'接水槽已展开 · 等待降雨')
 }
 return states.join('；')||'行车充电 · 停车取暖与集水'
}
function utilityModel(g,id){
 // Distinct casings, handles, vents and cable/pipe details share existing painted materials.
 const root=g,steel=paint(0,0x596a70),dark=0x304047
 if(id==='battery'){
  g=assemblyPart(root,'定位电池托盘','tighten');box(g,trim,0,.01,0,.44,.03,.29);
  g=assemblyPart(root,'放入电池盒','seat');rounded(g,steel,0,.12,0,.40,.22,.25,.018);rounded(g,0x333e42,0,.245,0,.41,.035,.25,.009)
  g=assemblyPart(root,'接好正负端子','turn');for(let x of [-.135,.135]){cylinder(g,x<0?0xc47755:chrome,x,.276,-.06,.023,.040);rod(g,trim,[x,.294,-.06],[x*.75,.294,.10],.009)}
  g=assemblyPart(root,'压紧电池绑带','tighten');for(let x of [-.16,.16])box(g,trim,x,.12,.13,.025,.22,.018)
  label(g,'12 V / AUX',0,.135,.134,.27,.078,'#253c42','#e7d6a5',47)
  box(g,0x7d9d89,0,.267,.07,.11,.015,.025)
 }else if(id==='heater'){
  g=assemblyPart(root,'锁紧暖风机底座','tighten');box(g,trim,0,.01,0,.45,.025,.27);
  g=assemblyPart(root,'放入暖风机芯','seat');rounded(g,paint(1,0xa7835b),0,.115,0,.42,.21,.23,.023);rounded(g,dark,0,.12,.119,.34,.142,.023,.012)
  g=assemblyPart(root,'卡入出风栅','slide');for(let i=0;i<7;i++)box(g,0xb7af94,-.135+i*.045,.12,.135,.012,.12,.014)
  g=assemblyPart(root,'安装开关旋钮','turn');cylinder(g,chrome,.155,.245,-.044,.025,.035)
  label(g,'HEAT',0,.222,.125,.20,.035,'#6c5034','#f2d4a0',46)
 }else{
  g=assemblyPart(root,'锁紧水罐支架','tighten');box(g,trim,0,.01,0,.44,.025,.36);
  g=assemblyPart(root,'放入储水罐','seat');rounded(g,paint(0,0x75918c),0,.15,0,.40,.30,.32,.025);rounded(g,0x44655e,0,.315,0,.39,.04,.30,.012)
  g=assemblyPart(root,'旋入过滤盖','turn');cylinder(g,0xcac0a2,.11,.35,-.08,.045,.045)
  for(let x of [-.155,.155])box(g,trim,x,.15,.167,.025,.3,.012)
  box(g,0x2d4845,-.06,.15,.167,.055,.20,.012);for(let i=0;i<5;i++)box(g,0xcfe0c5,-.06,.065+i*.04,.178,.043,.004,.004)
  label(g,'8 L',.08,.164,.174,.15,.06,'#3b5f59','#e7dabb',54)
  g=assemblyPart(root,'接好水龙头','turn');rod(g,chrome,[.13,.20,.16],[.13,.20,.20],.017);rod(g,chrome,[.13,.20,.20],[.13,.165,.20],.015)
 }
 finishAssembly(root)
}
function darkGauge(){return 0x263933}
function utilityScene(){
 for(let p of utilityPlans){
  let loot=group(scene,p.x,.03,p.z);utilityModel(loot,p.id);homeParts[p.id]=loot
  label(loot,p.name,0,.40,.14,.56,.11,'#293c44','#f4e1b8',48)
  let mount=group(wagon,-.55,.47,utilitySpecs[p.id].at[2]);utilityModel(mount,p.id);homeParts[p.id+'Installed']=mount
  const gaugeHost=assemblyPart(mount,p.id==='battery'?'通电检查':p.id==='water'?'检查水位计':'检查暖风指示灯','tighten')
  if(p.id==='battery'||p.id==='water'){
   const bar=new T.MeshBasicMaterial({color:p.id==='battery'?0xb3d6aa:0x9bd2cd})
   const y=p.id==='battery'?.269:.338
   box(gaugeHost,darkGauge(),0,y,.045,.30,.009,.038)
   utilityGauges[p.id]=box(gaugeHost,bar,0,y+.007,.045,.29,.007,.026)
  }else utilityGauges.heater=box(gaugeHost,new T.MeshBasicMaterial({color:0x4c5d54}),-.12,.231,.05,.024,.009,.024)
  if(p.id==='water'){
   // The fallback tank sits on a real stand above the battery, clear of the locker.
   for(const child of mount.children)child.position.add(V(0,.47,-.40))
   const stand=assemblyPart(mount,'固定高位水罐支架','tighten');box(stand,trim,0,.46,-.40,.46,.025,.35)
   for(const x of [-.22,.22])for(const z of [-.54,-.26])box(stand,chrome,x,.235,z,.025,.46,.025)
   mount.children.unshift(mount.children.pop())
  }
 }
 // The removable rear gutter appears only when the collector is deployed outdoors.
 rainCollector=group(wagon,0,1.12,2.17);rounded(rainCollector,paint(0,0x6a8b86),0,.0,.15,.83,.035,.34,.016)
 for(let x of [-.41,.41])box(rainCollector,chrome,x,.045,.15,.022,.09,.35)
 box(rainCollector,chrome,0,.045,.32,.83,.09,.025)
 rod(rainCollector,trim,[.33,0,.24],[.33,-.37,.07],.017)
 for(let x of [-.34,.34])rod(rainCollector,chrome,[x,-.01,.28],[x,-.25,0],.012)
 rainCollector.visible=false
}
function utilityLayout(){if(typeof lifeWater!=='undefined'&&lifeWater){lifeWater.position.x=homeLayout.side==='left'?.68:-.42;if(lifeCup&&!lifeJob)lifeCup.position.x=lifeWater.position.x;}for(let id of utilityIds)if(homeParts[id+'Installed'])homeParts[id+'Installed'].position.x=homeLayout.side==='left'?.55:-.55}
function syncUtilities(){
 if(!built.battery){utilities.charge=0;utilities.heat=false}
 if(!built.heater||!fixed||utilities.charge<.01)utilities.heat=false
 if(!built.water){utilities.water=0;utilities.collect=false}
 for(let [id,frac] of [['battery',utilities.charge/100],['water',utilities.water/8]]){
  const g=utilityGauges[id];if(g){g.scale.x=max(.001,.29*frac);g.position.x=-.145+.145*frac}
 }
 if(utilityGauges.heater)utilityGauges.heater.material.color.setHex(utilities.heat?0xffbc75:0x4c5d54)
 if(rainCollector)rainCollector.visible=!!(utilities.collect&&speed<.18&&(!workshopOpen||shopTab==='living')&&!underRoof((workshopOpen?shopSaved.p:wagon.position).x,(workshopOpen?shopSaved.p:wagon.position).z))
}
function utilityToggle(id){
 if((!workshopOpen&&mode!=='rear')||speed>.18||busy||transfer||shopJob||lifeJob||!built[id])return false
 if(id==='heater'){if(utilityUseRequirement(id))return false;utilities.heat=!utilities.heat}
 else if(id==='water'){utilities.collect=!utilities.collect}
 else return false
 syncUtilities();saveCamp();return true
}
function updateUtilities(dt,w,s){
 if(!built.battery&&!built.water)return
 if(speed>.18){utilities.heat=false;utilities.collect=false;if(built.battery)utilities.charge=min(100,utilities.charge+dt*.08)}
 if(utilities.heat&&built.heater&&fixed&&utilities.charge>0&&speed<.18){
  const used=min(utilities.charge,dt*.035);utilities.charge-=used
  if(s.inCar)warmth=min(100,warmth+dt*.12)
 }
 // Rain collection requires the actual parked vehicle, not the walking avatar's roof.
 if(built.water&&utilities.collect&&speed<.18&&!underRoof(wagon.position.x,wagon.position.z))
  utilities.water=min(8,utilities.water+dt*w.rain*.004)
 syncUtilities()
 if(speed<.18&&!busy&&!transfer&&clock-utilitySaveClock>=10){utilitySaveClock=clock;saveCamp()}
}
function finishUtilityRest(){return '盖好毯子休息过了。补水请在车厢总览里主动接水、喝水。'}
