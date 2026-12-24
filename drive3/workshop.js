/* Workshop: the actual stopped vehicle, isolated from the world temporarily.
   No duplicate inventory, no simulation of travel while the car is on the stand. */
let workshopOpen=false,shopScene,shopCam,shopPerspective,shopOrtho,shopSaved,shopCut=false,shopView='cut',shopId='bed',shopT=0,shopMove,shopLook=V(0,.8,.1),shopDrag=null,shopMats=[],shopGhost,shopMarker,shopJob=null,shopExplode=0,shopExplodeTarget=0,shopTab='parts'
const shopSpecs={
 ...utilitySpecs,
 bed:{at:[.31,.76,1.18],eye:[3.50,3.15,4.05],size:'0.95 × 1.54 m',note:'后排座椅 → 可折叠睡铺'},
 locker:{at:[-.55,.83,1.84],eye:[-3.30,2.85,4.10],size:'0.52 × 0.42 m',note:'后备厢左侧 · 储物固定点'},
 lamp:{at:[-.63,1.43,.93],eye:[-2.9,2.8,3.3],size:'12 V / 独立电池',note:'左侧车厢 · 低压照明'}
}
function shopSpec(id){
 const base=shopSpecs[id],flip=id==='lamp'?homeLayout.lampSide==='right':homeLayout.side==='left'
 const at=[...base.at],eye=[...base.eye]
 if(flip){at[0]*=-1;eye[0]*=-1}
 if(isUtility(id))return {...base,at,eye,note:(homeLayout.side==='left'?'右':'左')+'侧 · '+base.note}
 return {...base,at,eye,note:id==='bed'?(homeLayout.side==='right'?'右':'左')+'侧 · 可折叠睡铺':id==='locker'?'后备厢'+(homeLayout.side==='right'?'左':'右')+'侧 · 储物固定点':(homeLayout.lampSide==='left'?'左':'右')+'侧车厢 · 低压照明'}
}
function shopSwap(){
 if(!workshopOpen||shopJob||isUtility(shopId))return
 if(shopId==='lamp')homeLayout.lampSide=homeLayout.lampSide==='left'?'right':'left'
 else homeLayout.side=homeLayout.side==='left'?'right':'left'
 applyHomeLayout();saveCamp();shopSelect(shopId,'cut')
}
function shopTone(key,i){
 if(!workshopOpen||shopJob||!homeColors[key]||!Number.isInteger(i)||i<0||i>2)return
 homeLayout[key]=i;applyHomeLayout();saveCamp();shopSelect(shopId,'cut')
}
function setShopTab(tab){
 if(shopJob||lifeJob)return
 if(tab==='living'){showCabin('cabin');return}
 shopTab=['supplies','systems'].includes(tab)?tab:'parts'
 if(shopTab==='systems')shopSelect(isUtility(shopId)?shopId:'battery','cut')
 else if(shopTab==='parts')shopSelect(isUtility(shopId)?'bed':shopId,'cut')
 else shopSelect(shopId,'whole')
}
function shopInventory(){
 $('shopStock').textContent=supplyCount()+' / '+supplyCapacity()+' 格'
 $('shopStorageHint').textContent=built.locker?'储物柜已固定 · 额外 3 格':'随身袋 · 安装储物柜可增加 3 格'
 $('shopResources').textContent='燃料 '+fuel.toFixed(1)+' L　车况 '+Math.round(integrity)+'%　保暖 '+Math.round(warmth)+'%'
 $('shopStockList').replaceChildren()
 for(let p of supplyPlans){
  const row=document.createElement('div');row.className='stockRow'
  const txt=document.createElement('div'),name=document.createElement('strong'),note=document.createElement('small'),b=document.createElement('button')
  name.textContent=p.name;note.textContent=p.detail+' · '+(supplies[p.id]?'已收纳':pickedSupplies[p.id]?'已用完':'未回收');txt.append(name,note);b.textContent=supplies[p.id]?(supplyUseful(p.id)?'使用':'已充足'):'—';b.disabled=!supplies[p.id]||!supplyUseful(p.id)||!!shopJob;b.onclick=()=>{if(useSupply(p.id))shopUI()};row.append(txt,b);$('shopStockList').append(row)
 }
}
function shopCustomize(){
 $('shopCustomize').hidden=isUtility(shopId);if(isUtility(shopId))return
 const key={bed:'linen',locker:'cabinet',lamp:'light'}[shopId],colorSet=homeColors[key]
 $('shopSwap').textContent=shopId==='lamp'?'换到另一侧':'对调左右布局'
 $('shopSwap').disabled=!!shopJob
 $('shopLayoutHint').textContent=shopId==='lamp'?'灯具独立换侧':'睡铺与储物柜成对换侧，避免相互占用空间'
 $('shopSwatches').replaceChildren()
 for(let [i,[name,hex]] of colorSet.entries()){
  let b=document.createElement('button'),chip=document.createElement('i');b.className='shopSwatch'+(homeLayout[key]===i?' active':'');chip.style.backgroundColor='#'+hex.toString(16).padStart(6,'0');b.append(chip,name);b.disabled=!!shopJob;b.setAttribute?.('aria-pressed',String(homeLayout[key]===i));b.onclick=()=>shopTone(key,i);$('shopSwatches').append(b)
 }
}
// Original procedural paper wash, shared only by the workshop floor and turntable.
// Brush strokes are in world space; they don't swim when the camera orbits.
let shopPaperMap,shopPrintTarget,shopPrintScene,shopPrintCam,shopPrintMaterial
function shopPaper(){
 if(shopPaperMap)return shopPaperMap
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d')
 let rs=1793;const r=()=>{rs=(Math.imul(1664525,rs)+1013904223)>>>0;return rs/4294967296}
 g.fillStyle='#d9d7cf';g.fillRect(0,0,512,512)
 for(let j=0;j<2500;j++){g.fillStyle=['#c5c2bf22','#eae4d333','#a4aeb523','#898fa21a'][j%4];g.fillRect(r()*512,r()*512,3+r()*48,.5+r()*4)}
 for(let j=0;j<11000;j++){g.fillStyle=j%2?'#665c4520':'#fffbe82a';g.fillRect(r()*512,r()*512,1+r()*2,1+r()*2)}
 shopPaperMap=new T.CanvasTexture(c);shopPaperMap.colorSpace=T.SRGBColorSpace;shopPaperMap.wrapS=shopPaperMap.wrapT=T.RepeatWrapping;shopPaperMap.repeat.set(3,3);shopPaperMap.anisotropy=4
 return shopPaperMap
}
function shopPreparePrint(){
 if(shopPrintTarget)return
 shopPrintTarget=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),magFilter:T.NearestFilter,minFilter:T.NearestFilter})
 shopPrintScene=new T.Scene();shopPrintCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 shopPrintMaterial=new T.ShaderMaterial({
  uniforms:{image:{value:shopPrintTarget.texture},depthMap:{value:shopPrintTarget.depthTexture},px:{value:new T.Vector2()}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D image,depthMap;uniform vec2 px;varying vec2 st;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 rgb(vec2 p){return pow(max(vec3(0.),texture2D(image,p).rgb),vec3(.47));}
   float dep(vec2 p){return 1.-texture2D(depthMap,p).r+.000035;}
   void main(){
    vec2 grid=floor(st/px),uv=(grid+.5)*px;vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
    vec3 c=rgb(uv);float l=dot(c,vec3(.299,.587,.114));
    vec3 adj=(rgb(uv-x)+rgb(uv+x)+rgb(uv-y)+rgb(uv+y))*.25;
    float z=dep(uv);float edge=max(max(dep(uv-x),dep(uv+x)),max(dep(uv-y),dep(uv+y)));
    float ink=smoothstep(1.023,1.28,edge/z);
    c=mix(vec3(l),c,1.04);c=mix(c,adj,-.075);
    c+=vec3(.012,.027,.075)*(1.-smoothstep(.12,.67,l));
    c+=vec3(.036,.012,-.023)*smoothstep(.62,.97,l);
    c=mix(c,vec3(.125,.169,.235),ink*.28);
    float fiber=hash(floor(grid/vec2(5.,2.)))-.5;
    float grain=hash(grid)-.5;c+=grain*.024+fiber*.013;
    float steps=40.;c=floor(clamp(c,0.,1.)*steps+.5+grain*.30)/steps;
    gl_FragColor=vec4(c,1.);
   }`
 });shopPrintScene.add(new T.Mesh(new T.PlaneGeometry(2,2),shopPrintMaterial))
}
function shopPrint(){
 shopPreparePrint();const dw=renderer.domElement.width,dh=renderer.domElement.height;
 // Preserve at least one source pixel per ~1.3 screen pixels on common displays.
 const scale=min(.91,(touch?1100:1600)/dw,(touch?1100:1200)/dh);
 const w=max(2,Math.round(dw*scale)),h=max(2,Math.round(dh*scale));
 if(shopPrintTarget.width!==w||shopPrintTarget.height!==h){shopPrintTarget.setSize(w,h);shopPrintMaterial.uniforms.px.value.set(1/w,1/h)}
 renderer.setRenderTarget(shopPrintTarget);renderer.render(shopScene,shopCam);renderer.setRenderTarget(null);renderer.render(shopPrintScene,shopPrintCam)
}
function shopInit(){
 if(shopScene)return
 shopScene=new T.Scene();shopScene.background=new T.Color(0x354757);shopScene.fog=new T.Fog(0x354757,11,30)
 shopPerspective=new T.PerspectiveCamera(38,1,.04,60);shopCam=shopPerspective;shopOrtho=new T.OrthographicCamera(-4,4,3,-3,.04,60)
 shopScene.add(new T.HemisphereLight(0xffe7c8,0x637799,1.68))
 for(let [x,y,z,c,i] of [[-4,7,-4,0xffdfbe,2.65],[5,3,4,0xb4c9e9,1.46],[1,4,-5,0xd2ddeb,.85]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);shopScene.add(l);if(x===-4){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:20});l.shadow.normalBias=.022;l.shadow.bias=-.00015}}
 let ground=mesh(shopScene,new T.PlaneGeometry(150,150),new T.MeshStandardMaterial({color:0x6a7779,roughness:1,map:shopPaper()}),0,-.032,0);ground.rotation.x=-PI/2;ground.castShadow=false
 let grid=new T.GridHelper(22,44,0xa5a9a4,0x78818b);grid.position.y=-.019;grid.material.transparent=true;grid.material.opacity=.17;shopScene.add(grid)
 let disc=mesh(shopScene,new T.CylinderGeometry(3.05,3.12,.08,96),new T.MeshStandardMaterial({color:0x8d9387,roughness:1,map:shopPaper()}),0,-.044,0);disc.castShadow=false
 for(let r of [2.86,3.02]){let line=mesh(shopScene,new T.RingGeometry(r,r+.013,96),new T.MeshBasicMaterial({color:0xb5b7a8,side:T.DoubleSide}),0,.002,0);line.rotation.x=-PI/2;line.castShadow=false}
 shopMarker=new T.Mesh(new T.RingGeometry(.10,.114,48),new T.MeshBasicMaterial({color:0xf2cf8a,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide}));shopMarker.renderOrder=20;shopScene.add(shopMarker)
 // Fine compass ticks etched into the drawing mat rather than glowing holograms.
 const tick=[];for(let n=0;n<72;n++){let a=n*PI/36,r=n%6===0?2.72:2.82;tick.push(r*cos(a),.005,r*sin(a),2.855*cos(a),.005,2.855*sin(a))}
 const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tick,3));shopScene.add(new T.LineSegments(tg,new T.LineBasicMaterial({color:0xc9c2ab,transparent:true,opacity:.72})))
}
function shopSection(cut,height=.93){
 shopCut=cut
 for(let [m,orig,copy] of shopMats){m.material=orig;copy.dispose()}shopMats=[]
 if(cut){
  const plane=new T.Plane(V(0,-1,0),height)
  for(let g of [shell,outside])g.traverse(m=>{if(m.isMesh){let orig=m.material;if(Array.isArray(orig))return;let copy=orig.clone();copy.clippingPlanes=[plane];copy.clipShadows=true;m.material=copy;shopMats.push([m,orig,copy])}})
 }
 roofFittings.visible=!cut;for(let arm of frontWipers)arm.visible=!cut;renderer.localClippingEnabled=cut;broken.visible=!cut&&!fixed;repaired.visible=!cut&&fixed
 $('shopCut').textContent=cut?'剖视 · 开':'剖视 · 关'
}
function shopAim(eye,at,seconds=1.12){
 shopMove={from:shopCam.position.clone(),look:shopLook.clone(),to:V(...eye),target:V(...at),start:shopT,seconds}
}
function shopSelect(id,viewName='cut'){
 if(shopJob||lifeJob)return
 shopCam=shopPerspective;shopId=id;if(shopTab!=='supplies')shopTab=isUtility(id)?'systems':'parts';shopView=viewName;let s=shopSpec(id)
 shopExplodeTarget=viewName==='explode'&&W07.ok?1:0;
 if(viewName!=='explode')shopResetExplode();
 shopSection(!['whole','explode'].includes(viewName))
 if(viewName==='whole')shopAim([5.9,3.0,6.8],[0,.85,0])
 else if(viewName==='explode')shopAim([8.2,5.9,8.5],[0,1.4,0],1.7)
 else if(viewName==='top')shopAim([.08,8.4,1.2],[0,.7,.24])
 else if(viewName==='side')shopAim([7.2,2.6,.15],[0,.8,.15])
 else shopAim(s.eye,s.at)
 shopPreview();shopUI()
}
function shopResetExplode(){if(W07.ok&&shopExplode>0){W07.pose({explode:0,doors:{}});shopExplode=0;shopExplodeTarget=0}}
function shopPreview(){
 if(shopGhost){shopScene.remove(shopGhost);shopGhost.traverse(o=>{if(o.isMesh)o.material.dispose()});shopGhost=null}
 if(shopTab==='living'||!shopCut||built[shopId]||shopJob)return
 shopGhost=shopPreviewCopy(homeParts[shopId+'Installed']);shopGhost.visible=true;shopGhost.position.copy(homeParts[shopId+'Installed'].position)
 shopGhost.traverse(o=>{if(o.isMesh){let original=o.material;o.material=new T.MeshBasicMaterial({color:original.color?original.color.clone().lerp(new T.Color(0xffd294),.27):0xffd294,map:original.map||null,transparent:true,opacity:.47,depthWrite:false,wireframe:false});o.castShadow=false;o.receiveShadow=false}else if(o.isLight)o.visible=false})
 shopScene.add(shopGhost)
}
function shopUI(){
 document.body.classList.toggle('cabinliving',shopTab==='living');
 $('shopHelp').textContent=shopTab==='living'?'固定机位 · 点击全貌、俯视或另一侧':'拖动观察 · 滚轮远近'
 let plan=plans.find(p=>p.id===shopId),spec=shopSpec(shopId),installed=!!built[shopId]
 $('shopMode').textContent={cabin:'车厢总览',plan:'车厢俯视','cabin-right':'车厢另一侧',whole:'整车观察',cut:'安装点 · 局部剖面',side:'纵向剖面',top:'车厢俯视',explode:'部件分解 · 工程视图'}[shopView];
 $('shopLivingPanel').hidden=shopTab!=='living';$('shopPartPanel').hidden=['supplies','living'].includes(shopTab);$('shopSupplyPanel').hidden=shopTab!=='supplies';$('shopUtilityStatus').hidden=shopTab!=='systems';
 for(let [tab,id] of [['living','shopTabLiving'],['parts','shopTabParts'],['systems','shopTabSystems'],['supplies','shopTabSupplies']]){$(id).classList.toggle('active',shopTab===tab);$(id).disabled=!!shopJob||!!lifeJob;$(id).setAttribute?.('aria-pressed',String(shopTab===tab))}
 shopCustomize();shopInventory();
 const list=plans.filter(p=>isUtility(p.id)===(shopTab==='systems'))
 $('shopCategory').textContent=shopTab==='systems'?'生活设施':'车厢设施'
 $('shopCount').textContent=list.filter(p=>built[p.id]).length+' / '+list.length+' 已装配'
 $('shopPower').value=utilities.charge;$('shopPowerN').textContent=built.battery?Math.round(utilities.charge)+'%':'未安装'
 $('shopWater').value=utilities.water;$('shopWaterN').textContent=built.water?utilities.water.toFixed(1)+' / 8 L':'未安装'
 $('shopUtilityHint').textContent=utilityStatus()

 $('shopPart').textContent=plan.name;$('shopDetail').textContent=plan.desc;$('shopSpec').textContent=spec.size;$('shopMount').textContent=spec.note
 let req=isUtility(shopId)?utilityRequirement(shopId):'',useReq=installed?utilityUseRequirement(shopId):''
 $('shopMaterial').textContent=installed?(useReq||'已装配 · 可使用'):req|| (stash[shopId]?'材料齐备 · 可安装':'待回收 · '+plan.material)
 const toggle=shopId==='lamp'||shopId==='heater'||shopId==='water'
 $('shopInstall').textContent=useReq|| (installed?(shopId==='lamp'?(lampOn?'关闭照明':'开启照明'):shopId==='heater'?(utilities.heat?'关闭暖风':'开启暖风'):shopId==='water'?(utilities.collect?'收起接水槽':'展开接水槽'):'已完成安装'):req?'前置设施未完成':stash[shopId]?'开始装配':'缺少材料')
 $('shopInstall').disabled=!!lifeJob||!!shopJob||(!installed&&(!stash[shopId]||!!req))||(installed&&!toggle)||(installed&&shopId==='heater'&&(!fixed||!utilities.heat&&utilities.charge<1))
 $('shopRest').disabled=!!lifeJob||!!shopJob||!fixed||!built.bed
 $('shopExit').disabled=!!shopJob||!!lifeJob
 $('shopList').replaceChildren()
 for(let p of list){let b=document.createElement('button');b.className='shopItem'+(p.id===shopId?' active':'');b.dataset.state=built[p.id]?'installed':stash[p.id]?'ready':'missing';b.disabled=!!shopJob
 let name=document.createElement('strong'),state=document.createElement('small');name.textContent=p.name;state.textContent=built[p.id]?'已安装':!stash[p.id]?'待回收':isUtility(p.id)&&!utilityReady(p.id)?'需前置设施':'可装配';b.append(name,state);b.onclick=()=>shopSelect(p.id);$('shopList').append(b)}
 for(let k of ['cabin','whole','cut','side','top','explode']){let b=$('shopView-'+k);b.disabled=!!shopJob||k==='explode'&&!W07.ok;b.classList.toggle('active',shopView===k);b.setAttribute?.('aria-pressed',String(shopView===k))}
}
function openWorkshop(){
 if(workshopOpen||busy||lifeJob||cabinTween||cabinPress||cabinResting||transfer||mode==='cover'||mode==='walk'||speed>.18){if(!workshopOpen)say('停稳车辆，回到车内后再整理家园。',4);return}
 if($('dialog').open)$('dialog').close()
 mode='rear';chase=false;cruise=false;stopped=true;head=tilt=0;keys={};drag=null;releasePad()
 shopInit();shopSaved={p:wagon.position.clone(),q:wagon.quaternion.clone(),parent:wagon.parent}
 shopSaved.parent.remove(wagon);shopScene.add(wagon);wagon.position.set(0,.01,0);wagon.rotation.set(0,0,0)
 inside.visible=outside.visible=shell.visible=true;view.visible=pilot.visible=false;if(glassHUD)glassHUD.visible=false
 workshopOpen=true;syncUtilities();shopTab='parts';shopId='bed';shopT=0;shopExplode=shopExplodeTarget=0;shopLook.set(0,.8,0);shopCam=shopPerspective;shopCam.position.set(8,4.7,-6)
 document.body.classList.add('workshop');$('workshop').hidden=false
 shopSelect(shopId,'whole');saveCamp();updateAudio()
}
function closeWorkshop(){
 if(!workshopOpen||shopJob||lifeJob)return
 shopResetExplode();shopSection(false);if(shopGhost){shopScene.remove(shopGhost);shopGhost.traverse(o=>{if(o.isMesh)o.material.dispose()});shopGhost=null}
 shopScene.remove(wagon);shopSaved.parent.add(wagon);wagon.position.copy(shopSaved.p);wagon.quaternion.copy(shopSaved.q)
 workshopOpen=false;if(cabinActive&&!cabinResting)cabinEye.x=cabinAisle();syncUtilities();shopSaved=null;shopDrag=null;document.body.classList.remove('workshop');document.body.classList.remove('cabinliving');$('workshop').hidden=true;buttons();camera();homeLookUntil=clock+5
}
function shopInstall(){
 if(shopJob||lifeJob)return
 if(built[shopId]&&shopId==='lamp'){lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;saveCamp();shopUI();return}
 if(built[shopId]&&isUtility(shopId)){utilityToggle(shopId);shopUI();return}
 if(!stash[shopId]||built[shopId]||isUtility(shopId)&&!utilityReady(shopId))return
 let id=shopId,s=shopSpec(id),g=homeParts[id+'Installed'];shopResetExplode();shopExplodeTarget=0;shopView='cut';shopSection(true)
 const recipe=assemblyRecipes[id],parts=g.children.filter(m=>m.userData.assembly).map(m=>{m.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(m);return {m,p:m.position.clone(),q:m.quaternion.clone(),s:m.scale.clone(),box:b,center:b.getCenter(V())}})
 shopJob={id,start:shopT,duration:3.6+parts.length*2.4,g,parts,stage:-1,phase:'locate'}
 for(let k=0;k<4;k++)$('shopStep'+k).textContent=recipe.steps[k]
 shopPreview();shopCam=shopPerspective;shopSection(true,.48);shopAim([3.2,2.6,4.0],s.at,.9);g.visible=true
 for(let a of shopJob.parts)a.m.visible=false
 document.body.classList.add('installing');prepareInstallTray(shopJob);if(W07.ok)W07.pose({explode:0,doors:{Tailgate:1}})
 $('shopSequence').hidden=false;shopUI()
}
function shopAnimate(){
 let j=shopJob,age=shopT-j.start,p=clamp(age/j.duration),work=clamp((age-2.4)/(j.duration-3.6)),stage=min(j.parts.length-1,Math.floor(work*j.parts.length)),part=j.parts[stage],u=clamp(work*j.parts.length-stage)
 $('shopPercent').textContent=Math.round(p*100)+'%';$('shopBar').value=p
 const step=min(3,Math.floor(work*4));for(let k=0;k<4;k++)$('shopStep'+k).classList.toggle('current',k===step)
 if(j.id==='bed')rearBench.visible=false
 if(age<1.2){j.phase='locate';$('shopPhase').textContent='确认安装位置 · '+plans.find(a=>a.id===j.id).name}
 else if(age<2.4){
  if(j.phase!=='front'){j.phase='front';j.stageShot=0;j.shotKey='part:0';const shot=installationWorkCamera(j,part);shopAim(shot.eye,shot.at,.95)}
  $('shopPhase').textContent='移到安装正面 · 主角准备工具'
 }else{
  j.phase='work';$('shopPhase').textContent=part.m.name+' · '+(stage+1)+' / '+j.parts.length
  if(j.stage!==stage){j.stage=stage;j.takeCamera=shopCam.position.clone();j.takeLook=shopLook.clone()}
 }
 j.source.copy(cabinTray.position);j.source.y=.7255+part.box.getSize(V()).y*.5
 for(let [i,a] of j.parts.entries()){
  if(i<stage)assemblyPose(a,1)
  else if(i===stage){
   assemblyPose(a,1);a.m.visible=true
   const carry=age<2.4?0:ease((u-.10)/.18),offset=j.g.worldToLocal(j.source.clone()).sub(j.g.worldToLocal(a.center.clone()))
   a.m.position.addScaledVector(offset,1-carry);a.m.position.y+=Math.sin(carry*PI)*.26
   if(carry>=1)assemblyPose(a,max(.001,clamp((u-.28)/.70)))
  }else a.m.visible=false
 }
 j.work={part,u,active:age>=2.4&&age<j.duration-1.2}
 if(j.work.active){
  // A fixed work-side shot per interior/exterior stage. Never orbit to the trolley for every screw.
  const exterior=/立架|接水槽|进水管/.test(part.m.name),key='part:'+stage
  const detail=installationContact(part,u),detailKey=detail?key+':'+detail.index:key
  if(j.stageShot!==stage){j.stageShot=stage;j.shotKey=detailKey;shopMove=null;j.cut={shot:installationWorkCamera(j,part,detail?.tool),start:shopT}}
  else if(detail&&j.shotKey!==detailKey){j.shotKey=detailKey;shopMove=null;j.cut={shot:installationWorkCamera(j,part,detail.tool),start:shopT}}
  const shot=installationShot(j,part),carry=ease((u-.10)/.18),lift=Math.sin(carry*PI)*.26
  j.work.grip=V(...shot.at).add(j.source.clone().sub(part.center).multiplyScalar(1-carry)).add(V(0,lift,0))
 }

 if(p<1)return
 for(let a of j.parts)assemblyPose(a,1)
 setFurnishing(j.id);stash[j.id]=false;cabinHero.armRig.visible=false;cabinTool.visible=false;if(cabinTray)cabinTray.visible=false;shopJob=null;$('world').style.opacity='1';document.body.classList.remove('installing');if(W07.ok)W07.pose({explode:0,doors:{}});shopSection(true);shopAim(shopSpec(j.id).eye,shopSpec(j.id).at,.9);$('shopSequence').hidden=true;$('shopPhase').textContent='完工';saveCamp();shopUI()
}
function paintWorkshop(dt){
 if(shopTab==='living'){
  const step=min(dt,.25);clock+=step;const staged=wagon.position.clone();wagon.position.copy(shopSaved.p);updateWeather(step);wagon.position.copy(staged);syncUtilities();updateLifeUI();
 }
 shopT+=min(dt,shopJob?.1:.8)
 if(shopJob)shopAnimate()
 if(W07.ok&&abs(shopExplode-shopExplodeTarget)>.001){shopExplode=mix(shopExplode,shopExplodeTarget,min(1,dt*4.4));W07.pose({explode:shopExplode,doors:{}})}
 if(shopJob?.cut){const c=shopJob.cut,u=clamp((shopT-c.start)/.3);$('world').style.opacity=String(1-Math.sin(PI*u));if(u>=.5){shopCam.position.set(...c.shot.eye);shopLook.set(...c.shot.at)}if(u>=1){$('world').style.opacity='1';shopJob.cut=null}}
 if(shopMove){let t=ease((shopT-shopMove.start)/shopMove.seconds);shopCam.position.copy(shopMove.from).lerp(shopMove.to,t);shopLook.copy(shopMove.look).lerp(shopMove.target,t);if(t>=1)shopMove=null}
 let w=innerWidth,h=innerHeight,portrait=w/h<.85
 if(shopTab==='living')fitCabin(w,h);else{shopCam.aspect=w/h;shopCam.setViewOffset(w,h,shopJob?0:portrait?0:-w*.13,shopJob?0:portrait?h*.21:0,w,h);shopCam.fov=shopJob?58:39;shopCam.updateProjectionMatrix()}
 shopCam.lookAt(shopLook)
 shopMarker.visible=shopTab!=='living'&&shopCut&&(!shopJob||shopJob.phase==='locate');shopMarker.position.set(...shopSpec(shopId).at);shopMarker.quaternion.copy(shopCam.quaternion);shopMarker.scale.setScalar(1+.13*sin(shopT*3))
 if(shopJob)cabinInstallPose(shopJob);else if(cabinHero){cabinHero.armRig.visible=false;cabinTool.visible=false;if(FA.tool)FA.tool.visible=false}
 shopPrint()
}
function bindWorkshop(){
 $('shopTabLiving').onclick=()=>setShopTab('living');$('traveller').onclick=openCabin;
 for(const k of ['pour','drink','eat','rest'])$('life-'+k).onclick=()=>startLifeAction(k);
 $('life-heat').onclick=()=>{utilityToggle('heater');updateLifeUI(true)};$('life-collect').onclick=()=>{utilityToggle('water');updateLifeUI(true)};
 $('life-lamp').onclick=()=>{if(!lifeJob&&built.lamp){lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;saveCamp();updateLifeUI(true)}};
 for(const k of ['cabin','plan','cabin-right'])$('cabin-'+k).onclick=()=>showCabin(k);
 $('shopTabParts').onclick=()=>setShopTab('parts');$('shopTabSystems').onclick=()=>setShopTab('systems');$('shopTabSupplies').onclick=()=>setShopTab('supplies');$('shopSwap').onclick=shopSwap;
 $('shopExit').onclick=closeWorkshop;$('shopInstall').onclick=shopInstall
 $('shopRest').onclick=()=>{closeWorkshop();startHomeJob('rest')}
 $('shopCut').onclick=()=>{if(!shopJob)shopSelect(shopId,shopCut?'whole':'cut')}
 for(let k of ['cabin','whole','cut','side','top','explode'])$('shopView-'+k).onclick=()=>k==='cabin'?showCabin('cabin'):setShopView(k)
 $('world').addEventListener('pointerdown',e=>{if(workshopOpen){if(shopTab==='living'){e.stopImmediatePropagation();return}shopDrag=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId);e.stopImmediatePropagation()}},true)
 $('world').addEventListener('pointermove',e=>{if(!workshopOpen)return;e.stopImmediatePropagation();if(shopTab==='living'||!shopDrag||shopJob)return
 shopMove=null;let v=shopCam.position.clone().sub(shopLook),s=new T.Spherical().setFromVector3(v);s.theta-=(e.clientX-shopDrag[0])*(touch?.004:.006);s.phi=clamp(s.phi-(e.clientY-shopDrag[1])*(touch?.003:.005),.15,1.49);shopCam.position.copy(shopLook).add(V().setFromSpherical(s));shopDrag=[e.clientX,e.clientY]},true)
 for(let e of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(e,()=>shopDrag=null)
 $('world').addEventListener('wheel',e=>{if(workshopOpen){e.preventDefault();e.stopImmediatePropagation();if(!shopJob&&shopTab!=='living'){shopMove=null;let v=shopCam.position.clone().sub(shopLook);shopCam.position.copy(shopLook).add(v.setLength(clamp(v.length()+e.deltaY*.009,2.4,12)))}}},{capture:true,passive:false})
 window.addEventListener('keydown',e=>{if(workshopOpen){if(e.key==='Escape')closeWorkshop();e.stopImmediatePropagation()}},true)
}

function setShopView(k){if(lifeJob)return;if(shopTab==='living')shopTab='parts';shopSelect(shopId,k)}
function openCabin(){openWorkshop();if(workshopOpen&&!shopJob&&!lifeJob)showCabin('cabin')}
function showCabin(viewName='cabin'){
 if(!workshopOpen||shopJob||lifeJob)return
 shopTab='living';shopView=viewName;shopCam=shopOrtho;shopMove=null;shopDrag=null;shopResetExplode();shopSection(true,.66);shopPreview()
 shopLook.set(0,.75,.10)
 const p=viewName==='plan'?[0,9,.11]:viewName==='cabin-right'?[-6,7,5.5]:[6,7,5.5]
 shopCam.position.set(...p);shopCam.up.set(0,1,0);fitCabin(innerWidth,innerHeight);shopCam.lookAt(shopLook)
 shopUI();updateLifeUI(true)
}
function fitCabin(w,h){
 // Orthographic dollhouse view: fit the full car inside the unobstructed region.
 const portrait=w/h<.85,panel=portrait?0:min(370,w*.35),top=portrait?h*.16:75,bottom=portrait?h*.50:32
 const availableW=max(160,w-panel-24),availableH=max(130,h-top-bottom),aspect=w/h
 const halfH=max(2.4*h/availableH,2.7*w/availableW/aspect)
 shopCam.left=-halfH*aspect;shopCam.right=halfH*aspect;shopCam.top=halfH;shopCam.bottom=-halfH
 shopCam.setViewOffset(w,h,-panel*.5,(bottom-top)*.5,w,h);shopCam.updateProjectionMatrix()
}

// Preview copies share geometry but never serialize live mesh/anchor references in userData.
function shopPreviewCopy(node){
 const q=node.isMesh?new T.Mesh(node.geometry,node.material):new T.Group();q.name=node.name;q.position.copy(node.position);q.quaternion.copy(node.quaternion);q.scale.copy(node.scale);q.visible=node.visible
 for(const c of node.children)q.add(shopPreviewCopy(c))
 return q
}
