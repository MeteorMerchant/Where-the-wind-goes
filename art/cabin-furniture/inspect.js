/* 车厢家具检查页: the game's own wagon, workshop light and print pass with a bench in place of the game loop.
   Built by build-inspect.cjs. Not part of the game. */
const FI={yaw:.62,pitch:.62,dist:4.4,at:V(0,.75,.95),fov:36,id:'all',t:null,play:false,wire:null,marks:null,fps:[],drag:new Map(),cut:true}
const FIV={'全貌':[.62,.62,4.4,[0,.75,.95]],'俯视':[0,1.50,5.4,[0,.6,1.0]],'另一侧':[-.62,.62,4.4,[0,.75,.95]],'睡铺':[.55,.72,2.7,[.25,.75,1.2]],'暖风机':[.42,.72,1.25,[-.55,.60,.50]],'开关':[.55,.80,.55,[-.43,.66,.51]],'水罐':[1.0,.50,1.45,[-.58,.82,1.22]],'出水口':[1.15,.55,.60,[-.42,.74,1.22]],'车尾接水槽':[.55,.30,2.6,[0,.95,2.2]]}
function fiView(n){let v=FIV[n],left=homeLayout.side==='left',m=left&&!['全貌','俯视','另一侧','车尾接水槽'].includes(n)?-1:1;[FI.yaw,FI.pitch,FI.dist]=v;FI.yaw*=m;FI.at.set(...v[3]);FI.at.x*=m;if(innerWidth<innerHeight)FI.dist*=1.45}
function fiShow(id){FI.id=id;FI.t=null;FI.play=false;for(let k of FA_IDS){FA.pose(k);homeParts[k+'Installed'].visible=id==='all'||id===k||k!=='bed'&&false}for(let k of ['locker','lamp','battery'])homeParts[k+'Installed'].visible=id==='all'||id==='heater'&&k==='battery';if(FA.tool)FA.tool.visible=false}
function fiBoxes(on){if(FI.wire){FI.wire.removeFromParent();FI.wire=null}if(!on)return;FI.wire=group(wagon);for(const {id,b} of FA.boxes()){const h=new T.Box3Helper(b,{car:0x8fa3a8,bed:0xd9694e,water:0x58b8c4,heater:0xe2a03c}[id]||0xd8d0a0);FI.wire.add(h)}for(const [n,c] of [['fetch',0xf4f0d0],['lift',0x7fe08a]])FI.wire.add(new T.Line(new T.BufferGeometry().setFromPoints(FA.cupWay(n)),new T.LineBasicMaterial({color:c,depthTest:false})))}
function fiMarks(on){
 if(FI.marks){FI.marks.removeFromParent();FI.marks=null}if(!on)return
 let g=FI.marks=group(wagon);for(let id of FA_IDS)if(homeParts[id+'Installed'].visible)for(let n in FA.info.modules[id].anchors){let c=document.createElement('canvas');c.width=260;c.height=40;let q=c.getContext('2d');q.fillStyle='rgba(28,40,44,.85)';q.fillRect(0,0,260,40);q.fillStyle='#f0dfb4';q.font='bold 22px sans-serif';q.textBaseline='middle';q.fillText('+ '+id+' '+n,6,21);let s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));s.center.set(.03,.5);s.scale.set(.26,.04,1);s.position.copy(FA.anchor(id,n));s.renderOrder=30;g.add(s)}
}
let fiLast=0,fiStat=0
function fiFrame(ms){requestAnimationFrame(fiFrame);let dt=min(.1,(ms-fiLast)/1000||0);fiLast=ms;FI.fps.push(ms);while(FI.fps[0]<ms-2000)FI.fps.shift();fiDraw(dt);if(ms-fiStat>500){fiStat=ms;$('fistat').textContent=((FI.fps.length-1)/2).toFixed(0)+' 帧/秒'+(FI.note?' · '+FI.note:'')}}
function fiDraw(dt){
 clock+=dt;shopT+=dt;const id=FI.id==='all'?null:FI.id
 if(id&&FI.t!==null){const S=FA.mod[id].seconds;if(FI.play){FI.t=min(S,FI.t+dt);if(FI.t>=S)FI.play=false;if(FI.slider)FI.slider.value=FI.t/S*100}if(FI.t>=S){FA.pose(id);FI.t=null;faTick(dt);FI.note='装好了'}else{FA.pose(id,FI.t);let q=FA.mod[id].labels.filter(q=>q.at[0]<=FI.t).pop();FI.note=(q?q.label:'')+' '+FI.t.toFixed(1)+' s'}}
 else{if(lifeJob)updateLife(dt,forecast(weatherAge),shelterState());faTick(dt)}
 shopCam=shopPerspective;const p=clamp(FI.pitch,-.05,1.52);shopCam.position.set(FI.at.x+sin(FI.yaw)*cos(p)*FI.dist,FI.at.y+sin(p)*FI.dist,FI.at.z+cos(FI.yaw)*cos(p)*FI.dist);shopCam.fov=FI.fov;shopCam.aspect=innerWidth/innerHeight
 {let P=$('fipanel'),shut=!P||P.classList.contains('shut');if(shut)shopCam.clearViewOffset();else if(innerWidth>=800)shopCam.setViewOffset(innerWidth,innerHeight,165,0,innerWidth,innerHeight);else shopCam.setViewOffset(innerWidth,innerHeight,0,P.offsetHeight/2,innerWidth,innerHeight)}
 shopCam.updateProjectionMatrix();shopCam.lookAt(FI.at);shopMarker.visible=false;if(shopGhost)shopGhost.visible=false;shopPrint()
}
function fiUI(){
 document.body.classList.add('fi');let css=document.createElement('style');css.textContent=`
 body.fi>*:not(#world):not(#fiui):not(style){display:none!important}#world{position:fixed;inset:0;width:100%;height:100%;touch-action:none}
 #fiui{position:fixed;inset:0;pointer-events:none;color:#efe3c4;font:14px/1.4 "Noto Sans SC","Microsoft Yahei",sans-serif}#fiui *{box-sizing:border-box}
 #fitop{position:absolute;left:14px;top:calc(10px + env(safe-area-inset-top));text-shadow:0 1px 3px #16222a}#fitop b{font-size:17px;display:block}#fistat{font-size:12px;opacity:.9}
 #fipanel{position:absolute;right:0;bottom:0;left:0;max-height:44vh;overflow:auto;pointer-events:auto;background:#26343ae6;border-top:2px solid #6f7d6c;padding:8px 12px calc(10px + env(safe-area-inset-bottom))}
 #fipanel.shut .row{display:none}#fifold+.row{margin-top:40px}#fifold{position:absolute;right:10px;top:6px;z-index:2}
 .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:5px 0}.row>i{font-style:normal;flex:0 0 38px;color:#b9c5a6;font-size:13px}
 #fiui button{pointer-events:auto;font:inherit;color:#efe3c4;background:#3a4c50;border:1px solid #6f7d6c;border-radius:4px;padding:7px 10px;min-height:36px}#fiui button.on{background:#b9803a;color:#231c16;border-color:#e3b56a}#fiui button:focus-visible{outline:2px solid #f3d79b}
 .row input{flex:1;min-width:110px;accent-color:#d99a45;height:30px}
 @media(min-width:800px){#fipanel{left:auto;top:0;width:330px;max-height:none;border-top:0;border-left:2px solid #6f7d6c;padding-top:14px}#fipanel.shut{width:76px;max-height:48px;overflow:hidden}.row{margin:9px 0}}`;document.head.append(css)
 let ui=document.createElement('div');ui.id='fiui';ui.innerHTML='<div id="fitop"><b>车厢家具检查台</b><span id="fistat"></span></div><div id="fipanel"><button id="fifold">收起</button></div>';document.body.append(ui);let P=$('fipanel')
 $('fifold').onclick=()=>{$('fifold').textContent=P.classList.toggle('shut')?'展开':'收起'}
 const row=t=>{let r=document.createElement('div');r.className='row';let i=document.createElement('i');i.textContent=t;r.append(i);P.append(r);return r},but=(r,t,f)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>f(b);r.append(b);return b}
 const pick=(t,list,f,first)=>{let r=row(t),all=[];for(let [n,v] of list){let b=but(r,n,()=>{for(let q of all)q.classList.remove('on');b.classList.add('on');f(v)});if(v===first)b.classList.add('on');all.push(b)}return r}
 pick('家具',[['全部','all'],['睡铺','bed'],['暖风机','heater'],['水罐','water']],v=>{FI.note='';fiShow(v);fiView({all:'全貌',bed:'睡铺',heater:'暖风机',water:'水罐'}[v])},'all')
 {let r=row('装配'),i=document.createElement('input');i.type='range';i.min=0;i.max=100;i.value=100;i.setAttribute('aria-label','装配进度');i.oninput=()=>{if(FI.id==='all')return;FI.play=false;FI.t=i.value/100*FA.mod[FI.id].seconds};FI.slider=i;but(r,'播放',()=>{if(FI.id==='all'){FI.note='先选一件家具';return}FI.t=0;FI.play=true});r.append(i)}
 pick('视角',Object.keys(FIV).map(k=>[k,k]),fiView,'全貌')
 pick('布局',[['床在右','right'],['床在左','left']],v=>{homeLayout.side=v;applyHomeLayout();fiMarks(!!FI.marks);fiBoxes(!!FI.wire);fiView('全貌')},'right')
 {let r=row('开关');but(r,'暖风',b=>{utilities.charge=80;utilities.heat=b.classList.toggle('on');syncUtilities()});but(r,'接水槽',b=>{utilities.collect=b.classList.toggle('on');rainCollector.visible=utilities.collect;wetness=utilities.collect?.6:0});but(r,'接一杯水',()=>{if(lifeJob||FI.id!=='all'&&FI.id!=='water')return;life.cup=0;utilities.water=max(1,utilities.water);startLifeAction('pour')});but(r,'喝掉',()=>{life.hydration=40;startLifeAction('drink')})}
 pick('毯色',homeColors.linen.map(([n],i)=>[n,i]),v=>{homeLayout.linen=v;applyHomeLayout()},0)
 {let r=row('标注');but(r,'锚点',b=>fiMarks(b.classList.toggle('on')));but(r,'碰撞代理与取杯路径',b=>fiBoxes(b.classList.toggle('on')))}
 let C=$('world'),D=FI.drag;C.addEventListener('pointerdown',e=>{D.set(e.pointerId,[e.clientX,e.clientY]);C.setPointerCapture(e.pointerId);e.stopImmediatePropagation()},true)
 C.addEventListener('pointermove',e=>{let a=D.get(e.pointerId);e.stopImmediatePropagation();if(!a)return;let x=e.clientX-a[0],y=e.clientY-a[1];if(D.size===2){let o=[...D].find(([i])=>i!==e.pointerId)[1];FI.dist=clamp(FI.dist*Math.hypot(a[0]-o[0],a[1]-o[1])/max(1,Math.hypot(e.clientX-o[0],e.clientY-o[1])),.35,9)}else{FI.yaw-=x*.007;FI.pitch=clamp(FI.pitch+y*.006,-.05,1.52)}D.set(e.pointerId,[e.clientX,e.clientY])},true)
 for(let n of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(n,e=>D.delete(e.pointerId),true)
 C.addEventListener('wheel',e=>{e.preventDefault();e.stopImmediatePropagation();FI.dist=clamp(FI.dist*Math.exp(e.deltaY*.001),.35,9)},{capture:true,passive:false})
}
function fiBegin(){
 $('cover').hidden=true;sampleCamp();fixed=true;for(let p of plans)setFurnishing(p.id);utilities.charge=80;utilities.water=5;life.cup=0;openWorkshop();setShopTab('parts');shopSelect('bed','cut');if(shopGhost)shopScene.remove(shopGhost);fiUI();if(!FA.ok){$('fistat').textContent='家具素材没有载入：'+(FA.error&&FA.error.message);return}
 fiShow('all');fiView('全貌');syncUtilities()
}
frame=ms=>{fiBegin();fiLast=ms;if(FA.ok)requestAnimationFrame(fiFrame)}
