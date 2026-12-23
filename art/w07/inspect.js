/* W-07 检查页: the game's own scene, light, weather and print pass, with the game loop replaced by an inspection bench.
   Built by build-inspect.cjs. Not part of the game. */
const W7I={yaw:-2.45,pitch:.28,dist:5.6,at:V(0,.85,0),fov:42,look:null,rain:0,place:'road',win:'broken',job:null,explode:0,ex:0,cutY:0,cutX:0,steer:0,roll:0,doors:{},labels:null,fps:[],drag:new Map(),spin:false}
const W7VIEWS={
 '前侧':[-2.45,.28,5.6],'后侧':[.75,.30,5.6],'侧面':[PI/2,.10,5.6],'俯视':[.02,1.35,6.6],
 '驾驶舱':{a:'Camera_Driver',yaw:0,pitch:-.15,fov:68,arms:true},'仪表近景':{p:[-.40,1.12,-.12],yaw:.05,pitch:-.52,fov:46},'后座':{p:[0,1.28,.62],yaw:PI,pitch:-.42,fov:72},'货物区':{p:[.05,1.36,1.86],yaw:0,pitch:-1.02,fov:88},
 '左窗接缝':{p:[-1.75,1.36,-.10],yaw:-.86,pitch:-.13,fov:40},'右后窗':{p:[2.45,1.42,1.95],yaw:1.05,pitch:-.17,fov:46},'右后窗·内':{p:[.12,1.25,1.02],yaw:-PI/2,pitch:-.06,fov:76}}
function w7View(n){let v=W7VIEWS[n];if(Array.isArray(v)){W7I.look=null;[W7I.yaw,W7I.pitch,W7I.dist]=v;W7I.fov=innerWidth<innerHeight?62:42;if(innerWidth<innerHeight)W7I.dist*=1.4}else W7I.look={p:V(...(v.p||W07.info.anchors[v.a])),yaw:v.yaw,pitch:v.pitch,fov:v.fov,arms:!!v.arms}}
function w7Sky(){
 let r=W7I.rain;wetness=r;hail=0;let g=r*.9;sun.intensity=mix(2.28,.48,g);hemi.intensity=mix(1.42,.98,g);scene.fog.density=mix(.0054,.028,g);scene.fog.color.set(0x94b3d7).lerp(new T.Color(0x667986),g)
 if(frontSky){frontSky.t.value=clock;frontSky.storm.value=r*.9;frontSky.cover.value=mix(.17,1,r)}
}
// The right rear window really comes off: rubber first, then what was in the frame; the new pane goes in the other way round.
const W7WIN={broken:()=>[broken],film:()=>[repaired],intact:()=>[W07.parts.RearWindowR_Intact.node],empty:()=>[]}
function w7Window(to){if(W7I.job||to===W7I.win)return;W7I.job={from:W7I.win,to,t:0}}
function w7ShowWindow(){for(let k of ['broken','film','intact'])for(let o of W7WIN[k]())o.visible=W7I.win===k;if(W7I.win==='film'){film.scale.z=1;film.position.z=0;repairRoll.visible=false;for(let m of repaired.children)if(m!==repairRoll)m.visible=true;for(let g of seal){g.visible=true;g.position.x=0}}}
function w7Job(dt){
 let j=W7I.job;if(!j)return;j.t+=dt/3.2;let u=clamp(j.t),rub=W07.parts.RearWindowR_Seal.node,out=ease(u/.22)*(1-ease((u-.80)/.20)),old=ease((u-.18)/.30),fresh=1-ease((u-.52)/.30)
 rub.position.x+=out*.62;if(u<.5){W7I.win=j.from;w7ShowWindow();for(let o of W7WIN[j.from]())o.position.x+=old*1.3}else{W7I.win=j.to;w7ShowWindow();for(let o of W7WIN[j.to]())o.position.x+=fresh*1.3}
 if(u>=1)W7I.job=null
}
function w7Cut(){
 let P=[];if(W7I.cutY>0)P.push(new T.Plane(V(0,-1,0),wagon.position.y+mix(2.4,.42,W7I.cutY)));if(W7I.cutX>0)P.push(new T.Plane(V(1,0,0).applyAxisAngle(V(0,1,0),wagon.rotation.y),-wagon.position.x+mix(1.1,-.75,W7I.cutX)))
 renderer.localClippingEnabled=P.length>0;for(let m of Object.values(W07.mats)){if((m.clippingPlanes||[]).length!==P.length)m.needsUpdate=true;m.clippingPlanes=P.length?P:null;m.clipShadows=false}
}
function w7Labels(on){
 if(!on){if(W7I.labels)W7I.labels.visible=false;return}
 if(!W7I.labels){let g=W7I.labels=group(wagon);for(let [n,p] of Object.entries(W07.info.anchors)){let c=document.createElement('canvas');c.width=320;c.height=48;let q=c.getContext('2d');q.fillStyle='rgba(28,40,44,.82)';q.fillRect(0,0,320,48);q.fillStyle='#f0dfb4';q.font='bold 25px sans-serif';q.textBaseline='middle';q.fillText('+ '+n,8,25);let s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));s.center.set(.03,.5);s.scale.set(.42,.063,1);s.position.set(...p);s.renderOrder=30;g.add(s)}}
 W7I.labels.visible=true
}
function w7Place(p){W7I.place=p;d=p==='road'?60:181;wagon.position.set(p==='road'?route(60):7.05,.012,-d);wagon.rotation.y=0;wagon.updateMatrixWorld(true)}
let w7Last=0,w7Stats=0
function w7Frame(ms){
 requestAnimationFrame(w7Frame);let dt=min(.1,(ms-w7Last)/1000||0);w7Last=ms;clock+=dt;W7I.fps.push(ms);while(W7I.fps[0]<ms-2000)W7I.fps.shift()
 w7Draw(dt)
 if(ms-w7Stats>500){w7Stats=ms;$('w7stat').textContent=((W7I.fps.length-1)/2).toFixed(0)+' 帧/秒 · 车身 '+W7I.tri+' 三角'}
}
function w7Draw(dt){
 let I=W7I,driving=I.look&&I.look.arms;mode='walk';chase=false;I.ex+=(I.explode-I.ex)*(1-Math.exp(-dt*7));if(abs(I.ex-I.explode)<.002)I.ex=I.explode
 for(let k in I.doors){let q=I.doors[k];q.v+=clamp(q.to-q.v,-dt*1.3,dt*1.3)}
 W07.pose({explode:I.ex,doors:Object.fromEntries(Object.entries(I.doors).map(([k,q])=>[k,q.v]))});w7Job(dt)
 inside.visible=shell.visible=outside.visible=true;view.visible=!!driving;pilot.visible=false;contactOff()
 I.roll+=dt*(I.spin?5:0);tires.forEach((t,i)=>t.rotation.x=-I.roll);for(let t of tires)if(t.parent.position.z<0)t.parent.rotation.y=-I.steer*.5
 speed=I.spin?5*.35:0;pose(I.steer*1.8,0);W07.force=I.rain;w7Sky()
 for(let w of frontWipers)w.rotation.z=I.rain>.12?.90-.90*cos(clock*(4+I.rain*4)):0
 cloth.rotation.x=.28*sin(clock*2)
 if(I.look){let l=I.look;cam.position.copy(wagon.localToWorld(l.p.clone()));cam.rotation.set(clamp(l.pitch,-1.5,1.5),l.yaw+wagon.rotation.y,0,'YXZ');cam.fov=l.fov}
 else{let c=wagon.localToWorld(I.at.clone().add(V(0,I.ex*.55,0))),r=I.dist*(1+I.ex*.55),p=clamp(I.pitch,-.02,1.5);cam.position.set(c.x+sin(I.yaw)*cos(p)*r,max(.12,c.y+sin(p)*r),c.z+cos(I.yaw)*cos(p)*r);cam.lookAt(c);cam.fov=I.fov}
 {let P=$('w7panel'),W=innerWidth,H=innerHeight,shut=!P||P.classList.contains('shut');if(shut)cam.clearViewOffset();else if(W>=800)cam.setViewOffset(W,H,165,0,W,H);else cam.setViewOffset(W,H,0,P.offsetHeight/2,W,H)}cam.updateProjectionMatrix();w7Cut();scene.userData.sky.position.copy(cam.position);scene.userData.breeze.value=clock*2.3;sun.target.position.copy(wagon.position);sun.position.copy(wagon.position).add(V(-30,47,19))
 if(glassHUD){glassHUD.visible=!!driving||!!I.look;paintGlassHUD()}
 {let keep=mode;mode='drive';if(I.look)reflectRoad();mode=keep}
 paintRain();paintFrame()
}
function contactOff(){for(let m of outside.children)if(m.isMesh&&m.material.transparent)m.visible=W7I.ex<.05}
function w7UI(){
 document.body.classList.add('w7i');let css=document.createElement('style');css.textContent=`
 body.w7i>*:not(#world):not(#w7ui):not(style){display:none!important}#world{position:fixed;inset:0;width:100%;height:100%;touch-action:none}
 #w7ui{position:fixed;inset:0;pointer-events:none;color:#efe3c4;font:14px/1.4 "Noto Sans SC","Microsoft Yahei",sans-serif}
 #w7ui *{box-sizing:border-box}#w7top{position:absolute;left:14px;top:calc(10px + env(safe-area-inset-top));text-shadow:0 1px 3px #16222a}#w7top b{font-size:17px;display:block}#w7stat{font-size:12px;opacity:.85}
 #w7panel{position:absolute;right:0;bottom:0;left:0;max-height:44vh;overflow:auto;pointer-events:auto;background:#26343ae6;border-top:2px solid #6f7d6c;padding:8px 12px calc(10px + env(safe-area-inset-bottom))}
 #w7panel.shut .w7row{display:none}#w7fold+.w7row{margin-top:40px}#w7fold{position:absolute;right:10px;top:6px;z-index:2}
 .w7row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:5px 0}.w7row>i{font-style:normal;flex:0 0 38px;color:#b9c5a6;font-size:13px}
 #w7ui button{pointer-events:auto;font:inherit;color:#efe3c4;background:#3a4c50;border:1px solid #6f7d6c;border-radius:4px;padding:7px 10px;min-height:36px}#w7ui button.on{background:#b9803a;color:#231c16;border-color:#e3b56a}#w7ui button:focus-visible{outline:2px solid #f3d79b}
 .w7row label{display:flex;align-items:center;gap:6px;flex:1 1 150px;font-size:13px}.w7row input{flex:1;min-width:60px;accent-color:#d99a45;height:30px}
 @media(min-width:800px){#w7panel{left:auto;top:0;width:330px;max-height:none;border-top:0;border-left:2px solid #6f7d6c;padding-top:14px}#w7panel.shut{width:76px;max-height:48px;overflow:hidden}.w7row{margin:9px 0}}`;document.head.append(css)
 let ui=document.createElement('div');ui.id='w7ui';ui.innerHTML='<div id="w7top"><b>W–07 旅行车检查台</b><span id="w7stat"></span></div><div id="w7panel"><button id="w7fold">收起</button></div>';document.body.append(ui);let P=$('w7panel')
 $('w7fold').onclick=()=>{$('w7fold').textContent=P.classList.toggle('shut')?'展开':'收起'}
 const row=t=>{let r=document.createElement('div');r.className='w7row';let i=document.createElement('i');i.textContent=t;r.append(i);P.append(r);return r},but=(r,t,f)=>{let b=document.createElement('button');b.textContent=t;b.onclick=()=>f(b);r.append(b);return b}
 const pick=(t,list,f,first)=>{let r=row(t),all=[];for(let [n,v] of list){let b=but(r,n,()=>{for(let q of all)q.classList.remove('on');b.classList.add('on');f(v)});if(v===first)b.classList.add('on');all.push(b)}return r}
 const slide=(r,t,f)=>{let l=document.createElement('label'),i=document.createElement('input');l.append(t,i);i.type='range';i.min=0;i.max=100;i.value=t==='转向'?50:0;i.oninput=()=>f(i.value/100);r.append(l);return i}
 pick('视角',Object.keys(W7VIEWS).map(k=>[k,k]),w7View,'前侧')
 pick('后窗',[['破损','broken'],['棚膜','film'],['完好玻璃','intact'],['拆空','empty']],w7Window,'broken')
 let r=row('拆解');slide(r,'爆炸',v=>W7I.explode=v);r=row('剖切');slide(r,'水平',v=>W7I.cutY=v);slide(r,'纵向',v=>W7I.cutX=v)
 r=row('开合');for(let [n,k] of [['左前','DoorFL'],['右前','DoorFR'],['左后','DoorRL'],['右后','DoorRR'],['引擎盖','Hood'],['尾门','Tailgate']]){W7I.doors[k]={v:0,to:0};but(r,n,b=>{W7I.doors[k].to=b.classList.toggle('on')?1:0})}
 r=row('行走');slide(r,'转向',v=>W7I.steer=(.5-v)*2);but(r,'车轮滚动',b=>W7I.spin=b.classList.toggle('on'))
 r=pick('天气',[['晴',0],['小雨',.45],['大雨',.95]],v=>W7I.rain=v,0);but(r,'显示锚点',b=>w7Labels(b.classList.toggle('on')))
 pick('地点',[['公路','road'],['白草坡雨棚','bay']],w7Place,'road')
 let C=$('world'),D=W7I.drag;C.addEventListener('pointerdown',e=>{D.set(e.pointerId,[e.clientX,e.clientY]);C.setPointerCapture(e.pointerId);e.stopImmediatePropagation()},true)
 C.addEventListener('pointermove',e=>{let a=D.get(e.pointerId);e.stopImmediatePropagation();if(!a)return;let x=e.clientX-a[0],y=e.clientY-a[1];if(D.size===2){let o=[...D].find(([i])=>i!==e.pointerId)[1],k=Math.hypot(a[0]-o[0],a[1]-o[1])/max(1,Math.hypot(e.clientX-o[0],e.clientY-o[1]));if(W7I.look)W7I.look.fov=clamp(W7I.look.fov*k,14,95);else W7I.dist=clamp(W7I.dist*k,1.6,12)}else if(W7I.look){W7I.look.yaw+=x*.0042;W7I.look.pitch=clamp(W7I.look.pitch+y*.0042,-1.45,1.45)}else{W7I.yaw-=x*.007;W7I.pitch=clamp(W7I.pitch+y*.006,-.02,1.5)}D.set(e.pointerId,[e.clientX,e.clientY])},true)
 for(let n of ['pointerup','pointercancel','lostpointercapture'])C.addEventListener(n,e=>D.delete(e.pointerId),true)
 C.addEventListener('wheel',e=>{e.preventDefault();e.stopImmediatePropagation();let k=Math.exp(e.deltaY*.001);if(W7I.look)W7I.look.fov=clamp(W7I.look.fov*k,14,95);else W7I.dist=clamp(W7I.dist*k,1.6,12)},{capture:true,passive:false})
}
function w7Begin(){
 $('cover').hidden=true;w7UI();if(!W07.ok){$('w7stat').textContent='车辆素材没有载入：'+(W07.error&&W07.error.message);return}
 seen=true;clock=7;elapsed=.02;let n=0;wagon.traverse(m=>{if(m.isMesh&&/^W07_|^glass-/.test(m.name))n+=(m.geometry.index?m.geometry.index.count:0)/3});W7I.tri=n;w7Place('road');w7View('前侧');w7ShowWindow()
}
frame=ms=>{w7Begin();w7Last=ms;if(W07.ok)requestAnimationFrame(w7Frame)}
