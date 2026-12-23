/* Workshop: the actual stopped vehicle, isolated from the world temporarily.
   No duplicate inventory, no simulation of travel while the car is on the stand. */
let workshopOpen=false,shopScene,shopCam,shopSaved,shopCut=false,shopView='cut',shopId='bed',shopT=0,shopMove,shopLook=V(0,.8,.1),shopDrag=null,shopMats=[],shopGhost,shopMarker,shopJob=null
const shopSpecs={
 bed:{at:[.31,.76,1.18],eye:[3.50,3.15,4.05],size:'1.02 × 1.55 m',note:'后排座椅 → 可折叠睡铺'},
 locker:{at:[-.55,.83,1.54],eye:[-3.30,2.85,4.10],size:'0.52 × 0.76 m',note:'左后侧 · 储物固定点'},
 lamp:{at:[-.63,1.43,.93],eye:[-2.9,2.8,3.3],size:'12 V / 独立电池',note:'左侧车厢 · 低压照明'}
}
function shopInit(){
 if(shopScene)return
 shopScene=new T.Scene();shopScene.background=new T.Color(0x182426)
 shopCam=new T.PerspectiveCamera(38,1,.04,60)
 shopScene.add(new T.HemisphereLight(0xffedcf,0x566d77,2.0))
 for(let [x,y,z,c,i] of [[-4,7,-4,0xffe2b4,3.4],[5,3,4,0xb4dbe3,1.8],[1,4,-5,0xd2eee2,1.0]]){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);shopScene.add(l);if(x===-4){l.castShadow=true;l.shadow.mapSize.set(1024,1024);Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:20});l.shadow.normalBias=.022;l.shadow.bias=-.00015}}
 let ground=mesh(shopScene,new T.PlaneGeometry(150,150),new T.MeshStandardMaterial({color:0x243537,roughness:.92}),0,-.032,0);ground.rotation.x=-PI/2;ground.castShadow=false
 let grid=new T.GridHelper(22,44,0x67887e,0x47605f);grid.position.y=-.019;grid.material.transparent=true;grid.material.opacity=.29;shopScene.add(grid)
 let disc=mesh(shopScene,new T.CylinderGeometry(3.05,3.12,.08,96),new T.MeshStandardMaterial({color:0x354b49,roughness:.85}),0,-.044,0);disc.castShadow=false
 for(let r of [2.86,3.02]){let line=mesh(shopScene,new T.RingGeometry(r,r+.013,96),new T.MeshBasicMaterial({color:0x88aaaa,side:T.DoubleSide}),0,.002,0);line.rotation.x=-PI/2;line.castShadow=false}
 shopMarker=new T.Mesh(new T.RingGeometry(.10,.114,48),new T.MeshBasicMaterial({color:0xf2cf8a,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide}));shopMarker.renderOrder=20;shopScene.add(shopMarker)
}
function shopSection(cut){
 shopCut=cut
 for(let [m,orig,copy] of shopMats){m.material=orig;copy.dispose()}shopMats=[]
 if(cut){
  const plane=new T.Plane(V(0,-1,0),.93)
  for(let g of [shell,outside])g.traverse(m=>{if(m.isMesh){let orig=m.material;if(Array.isArray(orig))return;let copy=orig.clone();copy.clippingPlanes=[plane];copy.clipShadows=true;m.material=copy;shopMats.push([m,orig,copy])}})
 }
 roofFittings.visible=!cut;for(let arm of frontWipers)arm.visible=!cut;renderer.localClippingEnabled=cut;broken.visible=!cut&&!fixed;repaired.visible=!cut&&fixed
 $('shopCut').textContent=cut?'剖视 · 开':'剖视 · 关'
}
function shopAim(eye,at,seconds=1.12){
 shopMove={from:shopCam.position.clone(),look:shopLook.clone(),to:V(...eye),target:V(...at),start:shopT,seconds}
}
function shopSelect(id,viewName='cut'){
 if(shopJob)return
 shopId=id;shopView=viewName;let s=shopSpecs[id]
 shopSection(viewName!=='whole')
 if(viewName==='whole')shopAim([6.5,3.5,7.8],[0,.85,0])
 else if(viewName==='top')shopAim([.08,8.4,1.2],[0,.7,.24])
 else if(viewName==='side')shopAim([7.2,2.6,.15],[0,.8,.15])
 else shopAim(s.eye,s.at)
 shopPreview();shopUI()
}
function shopPreview(){
 if(shopGhost){shopScene.remove(shopGhost);shopGhost.traverse(o=>{if(o.isMesh)o.material.dispose()});shopGhost=null}
 if(!shopCut||built[shopId]||shopJob)return
 shopGhost=homeParts[shopId+'Installed'].clone(true);shopGhost.visible=true
 shopGhost.traverse(o=>{if(o.isMesh){o.material=new T.MeshBasicMaterial({color:0x85d7bf,transparent:true,opacity:.16,depthWrite:false,wireframe:false});o.castShadow=false;o.receiveShadow=false}else if(o.isLight)o.visible=false})
 shopScene.add(shopGhost)
}
function shopUI(){
 let plan=plans.find(p=>p.id===shopId),spec=shopSpecs[shopId],installed=!!built[shopId]
 $('shopCount').textContent=plans.filter(p=>built[p.id]).length+' / '+plans.length+' 已装配'
 $('shopPart').textContent=plan.name;$('shopDetail').textContent=plan.desc;$('shopSpec').textContent=spec.size;$('shopMount').textContent=spec.note
 $('shopMaterial').textContent=installed?'已装配 · 可使用':stash[shopId]?'材料齐备 · 可安装':'待回收 · '+plan.material
 $('shopInstall').textContent=installed?(shopId==='lamp'?(lampOn?'关闭照明':'开启照明'):'已完成安装'):stash[shopId]?'开始装配':'缺少材料'
 $('shopInstall').disabled=!!shopJob||(!installed&&!stash[shopId])||(installed&&shopId!=='lamp')
 $('shopRest').disabled=!!shopJob||!fixed||!built.bed
 $('shopExit').disabled=!!shopJob
 $('shopList').replaceChildren()
 for(let p of plans){let b=document.createElement('button');b.className='shopItem'+(p.id===shopId?' active':'');b.disabled=!!shopJob
 let name=document.createElement('strong'),state=document.createElement('small');name.textContent=p.name;state.textContent=built[p.id]?'已安装':stash[p.id]?'可装配':'待回收';b.append(name,state);b.onclick=()=>shopSelect(p.id);$('shopList').append(b)}
 for(let k of ['whole','cut','side','top'])$('shopView-'+k).disabled=!!shopJob
}
function openWorkshop(){
 if(workshopOpen||busy||transfer||mode==='cover'||mode==='walk'||speed>.18){if(!workshopOpen)say('停稳车辆，回到车内后再整理家园。',4);return}
 if($('dialog').open)$('dialog').close()
 mode='rear';chase=false;cruise=false;stopped=true;head=tilt=0;keys={};drag=null;releasePad()
 shopInit();shopSaved={p:wagon.position.clone(),q:wagon.quaternion.clone(),parent:wagon.parent}
 shopSaved.parent.remove(wagon);shopScene.add(wagon);wagon.position.set(0,.01,0);wagon.rotation.set(0,0,0)
 inside.visible=outside.visible=shell.visible=true;view.visible=pilot.visible=false
 workshopOpen=true;shopT=0;shopLook.set(0,.8,0);shopCam.position.set(8,4.7,-6)
 document.body.classList.add('workshop');$('workshop').hidden=false
 shopSelect(shopId,'whole');updateAudio()
}
function closeWorkshop(){
 if(!workshopOpen||shopJob)return
 shopSection(false);if(shopGhost){shopScene.remove(shopGhost);shopGhost.traverse(o=>{if(o.isMesh)o.material.dispose()});shopGhost=null}
 shopScene.remove(wagon);shopSaved.parent.add(wagon);wagon.position.copy(shopSaved.p);wagon.quaternion.copy(shopSaved.q)
 workshopOpen=false;shopSaved=null;shopDrag=null;document.body.classList.remove('workshop');$('workshop').hidden=true;buttons();camera();homeLookUntil=clock+5
}
function shopInstall(){
 if(shopJob)return
 if(built[shopId]&&shopId==='lamp'){lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;saveCamp();shopUI();return}
 if(!stash[shopId]||built[shopId])return
 let id=shopId,s=shopSpecs[id],g=homeParts[id+'Installed'];shopSection(true)
 shopJob={id,start:shopT,duration:6.6,g,parts:g.children.map((m,i)=>({m,p:m.position.clone(),q:m.quaternion.clone(),offset:V((i%2?1:-1)*(.25+i*.035),.65+(i%4)*.19,(i%3-1)*.26)}))}
 shopPreview();shopAim(s.eye,s.at,.95);g.visible=true
 for(let a of shopJob.parts){a.m.visible=false}
 $('shopSequence').hidden=false;shopUI()
}
function shopAnimate(){
 let j=shopJob,p=clamp((shopT-j.start)/j.duration),s=shopSpecs[j.id]
 $('shopPercent').textContent=Math.round(p*100)+'%';$('shopBar').value=p
 $('shopPhase').textContent=p<.18?'定位安装点':p<.67?'部件就位 / 装配中':p<.87?'锁紧与检查':'装配验收'
 if(p>.18&&!j.exploded){j.exploded=true;if(j.id==='bed')rearBench.visible=false;shopAim(s.eye.map((x,i)=>i===0?x*.81:i===1?x*.88:x*.90),s.at,2.1)}
 for(let [i,a] of j.parts.entries()){let u=ease((p-.20-i*.14/max(1,j.parts.length-1))/.44);a.m.visible=p>.20+i*.14/max(1,j.parts.length-1);a.m.position.copy(a.p).addScaledVector(a.offset,1-u);a.m.quaternion.copy(a.q)}
 if(p>.76&&!j.final){j.final=true;shopAim([5.5,4.15,4.75],[0,.85,.45],1.5)}
 if(p<1)return
 for(let a of j.parts){a.m.position.copy(a.p);a.m.quaternion.copy(a.q);a.m.visible=true}
 setFurnishing(j.id);stash[j.id]=false;shopJob=null;$('shopSequence').hidden=true;$('shopPhase').textContent='完工';saveCamp();shopUI()
}
function paintWorkshop(dt){
 shopT+=min(dt,.8)
 if(shopJob)shopAnimate()
 if(shopMove){let t=ease((shopT-shopMove.start)/shopMove.seconds);shopCam.position.copy(shopMove.from).lerp(shopMove.to,t);shopLook.copy(shopMove.look).lerp(shopMove.target,t);if(t>=1)shopMove=null}
 let w=innerWidth,h=innerHeight,portrait=w/h<.85
 shopCam.aspect=w/h;shopCam.setViewOffset(w,h,portrait?0:-w*.09,portrait?h*.14:0,w,h)
 shopCam.lookAt(shopLook)
 shopMarker.visible=shopCut&&!shopJob;shopMarker.position.set(...shopSpecs[shopId].at);shopMarker.quaternion.copy(shopCam.quaternion);shopMarker.scale.setScalar(1+.13*sin(shopT*3))
 renderer.setRenderTarget(null);renderer.render(shopScene,shopCam)
}
function bindWorkshop(){
 $('shopExit').onclick=closeWorkshop;$('shopInstall').onclick=shopInstall
 $('shopRest').onclick=()=>{closeWorkshop();startHomeJob('rest')}
 $('shopCut').onclick=()=>{if(!shopJob)shopSelect(shopId,shopCut?'whole':'cut')}
 for(let k of ['whole','cut','side','top'])$('shopView-'+k).onclick=()=>shopSelect(shopId,k)
 $('world').addEventListener('pointerdown',e=>{if(workshopOpen){shopDrag=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId);e.stopImmediatePropagation()}},true)
 $('world').addEventListener('pointermove',e=>{if(!workshopOpen)return;e.stopImmediatePropagation();if(!shopDrag||shopJob)return
 shopMove=null;let v=shopCam.position.clone().sub(shopLook),s=new T.Spherical().setFromVector3(v);s.theta-=(e.clientX-shopDrag[0])*.008;s.phi=clamp(s.phi-(e.clientY-shopDrag[1])*.008,.15,1.49);shopCam.position.copy(shopLook).add(V().setFromSpherical(s));shopDrag=[e.clientX,e.clientY]},true)
 for(let e of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(e,()=>shopDrag=null)
 $('world').addEventListener('wheel',e=>{if(workshopOpen){e.preventDefault();e.stopImmediatePropagation();if(!shopJob){shopMove=null;let v=shopCam.position.clone().sub(shopLook);shopCam.position.copy(shopLook).add(v.setLength(clamp(v.length()+e.deltaY*.009,2.4,12)))}}},{capture:true,passive:false})
 window.addEventListener('keydown',e=>{if(workshopOpen){if(e.key==='Escape')closeWorkshop();e.stopImmediatePropagation()}},true)
}
