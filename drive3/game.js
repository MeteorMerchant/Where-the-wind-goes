let steer=0,travel=0
// Pure pursuit follows a movable aim point. Integrate the rear axle, then recover the body centre.
function advance(dt,direction){
 const L=2.82,back=1.425
 let yaw=wagon.rotation.y,x=wagon.position.x+back*sin(yaw),z=d-back*cos(yaw)
 lane=clamp(lane-direction*min(5,speed*.68)*dt,-2.64,2.64)
 let look=4.1+speed*.19,t=z+look
 let goal=pathAim(t)
 let dx=goal-x,dz=t-z
 let desired=Math.atan2(2*L*(-dx*cos(yaw)-dz*sin(yaw)),dx*dx+dz*dz)
 if(speed<.15&&direction)desired=.45*direction
 if(speed<.15&&!direction)desired=0
 steer+=clamp(clamp(desired,-.48,.48)-steer,-dt*1.92,dt*1.92)
 let curvature=Math.tan(steer)/L
 for(let tire of tires){
 let joint=tire.parent
 if(joint.position.z<0)joint.rotation.y=Math.atan2(L*curvature,1+joint.position.x*curvature)}
 let ds=min(speed*dt,max(0,nextStop()-d)),angle=ds*curvature
 travel+=ds;x-=sin(yaw+angle*.5)*ds;z+=cos(yaw+angle*.5)*ds
 yaw+=angle;d=clamp(z+back*cos(yaw),0,nextStop())
 wagon.position.set(x-back*sin(yaw),.012,-d);wagon.rotation.y=yaw
 turn=clamp(steer*5.3,-1.15,1.15)
}
let boom=7.84
$('world').addEventListener('wheel',e=>{
 if(mode==='drive'&&chase){boom=clamp(boom+e.deltaY*.004,3.2,9);e.preventDefault()}
},{passive:false})
let mode='cover',clock=0,d=0,lane=0,speed=0,turn=0,gearNo=1,shift=0,cruise=false,stopped=false,head=0,tilt=0,walkAngle=0,walkPos=V(),bob=0,drag=null,keys={},messageEnd=0,task=null,busy=false,filmFound=false,tapeFound=false,fixed=false,complete=false,seen=false
let detail=2,hiddenUI=false,transfer=null,chase=false,followAngle=0
function switchView(){
 if(mode!=='drive'||transfer)return
 chase=!chase;head=tilt=0;followAngle=wagon.rotation.y;buttons()
}
function moveView(seconds){
 // Walk/drive changes are cuts at the door. Only move the eye through the aisle between seats.
 if(mode==='walk'||mode==='drive'&&seconds===.62||chase){transfer=null;return}
 transfer={start:clock,seconds:1.28,fromRear:mode!=='drive',p:wagon.worldToLocal(cam.position.clone()),q:cam.quaternion.clone()}
}
let ac,engine,gain,wind,muted=false,music,beat=0,nextBeat=0
function audio(){
 if(ac||!window.AudioContext)return
 ac=new AudioContext()
 engine=ac.createOscillator();engine.type='triangle';gain=ac.createGain();gain.gain.value=0;engine.connect(gain).connect(ac.destination);engine.start()
 let n=ac.createBufferSource(),filter=ac.createBiquadFilter();n.buffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let arr=n.buffer.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 music=ac.createGain();music.gain.value=0;music.connect(ac.destination);wind=ac.createGain();wind.gain.value=0;filter.frequency.value=500;n.loop=true;n.connect(filter).connect(wind).connect(ac.destination);n.start()
}
function updateAudio(){
 if(!ac)return
 let t=ac.currentTime,on=!muted&&!document.hidden&&!$('dialog').open&&!$('homeDialog').open&&!studioOpen&&!workshopOpen
 music.gain.setTargetAtTime(on?.085:0,t,.18)
 if(on&&t>=nextBeat){
 let chord=[[50,57,61,64,66],[47,54,57,62,66],[43,50,54,57,59],[45,52,55,59,62]][Math.floor(beat/8)%4]
 let pluck=(key,v)=>{let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=440*2**((key-69)/12)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.031);g.gain.exponentialRampToValueAtTime(.0002,t+2.55)
 o.connect(g).connect(music);o.start(t);o.stop(t+2.6)}
 if(beat%8===0)chord.forEach((k,i)=>pluck(k,i?.17:.36))
 if(beat%2||beat%8===4)pluck(chord[[0,2,0,4,3,1,3,2][beat%8]]+12,.16)
 nextBeat=t+(beat%2?.366:.454);beat++}
 engine.frequency.setTargetAtTime(38+speed*6/gearNo,t,.08)
 gain.gain.setTargetAtTime(on&&mode==='drive'?.027+speed*.003:0,t,.14)
 wind.gain.setTargetAtTime(on?(mode==='walk'?.21:fixed?.045:.13)+speed*.003+wetness*(shelterState().covered?.03:.18):0,t,.25)
}
function say(text,seconds=4){$('msg').textContent=text;$('msg').hidden=false;messageEnd=clock+seconds}
function action(text,fn){task=fn;$('prompt').hidden=!text;if(text){const label=touch?text.replace(/^E　/,''):text;if($('prompt').textContent!==label)$('prompt').textContent=label}}
function buttons(){
 releasePad()
 $('action').innerHTML=mode==='drive'?'<button id="pov">'+(chase?'车内':'跟车')+' V</button><button id="rear">走进车厢 R</button><button id="auto">'+(cruise?'退出巡航':'巡航 C')+'</button><button id="park">停车 P</button><button id="home">改装 B</button><button id="door">下车 E</button>':mode==='rear'?'<button id="home">改装 B</button><button id="frontSeat">驾驶位 R</button>':''
 $('help').textContent=mode==='walk'?'WASD 行走　拖动环顾　Shift 快走':mode==='drive'?'W 加速　A D 转向　S 刹车　H 隐藏界面':'拖动环顾　双击回正'
 $('action').innerHTML+=routeButton();bindRouteButton()
 if(touch)for(let b of document.querySelectorAll('#action button,#tools button'))b.textContent=b.textContent.replace(/ [A-Z]$/,'')
 if($('home'))$('home').onclick=openHome
 if($('door'))$('door').onclick=enterWalk
 if($('frontSeat'))$('frontSeat').onclick=seat
 if($('park')){$('pov').onclick=switchView;$('park').onclick=park;$('auto').onclick=auto;$('rear').onclick=rear}
}
function seat(){
 if(cabinResting){cabinGetUp();return}if(lifeJob||cabinTween||cabinPress){say('先完成手边的动作，再坐回驾驶位。',2);return;}
 homeLookUntil=0;if(mode==='intro'||mode==='rear')moveView(.87)
 else if(mode==='walk'&&walkPos.x<wagon.position.x-.9&&abs(walkPos.z+d)<.9)moveView(.55)
 else transfer=null
 action(null,null);mode='drive';head=tilt=0;buttons()
 if(d>181){say('沿旧公路前行。图册上有下一处停靠点。',4);return}
 if(fixed){say('风小了好多。今夜，总算能摊开地图了。',5);return}
 say(d<2?'雹停了。趁路面还没结冰，去白草坡修窗，找些能改造车的材料。':'拖动环顾。材料齐了可停车在车内封窗。',5.3)}
function rear(){if(transfer)return;if(busy||lifeJob)return;if(speed>.15){say('先停稳，再到后排看看。',2);return}moveView(.86);action(null,null);speed=0;mode='rear';cabinEnter();cruise=false;head=tilt=0;buttons()}
function auto(){if(mode!=='drive'||transfer)return;if(atStop()){if(campSample||leg===2){say('已停在此页终点。下车看看。');return}if(leg===0){departNext();return}popup(true);return}stopped=false;cruise=!cruise;buttons()}
function park(){if(mode==='drive'){cruise=false;stopped=true;keys={};buttons()}}
function enterWalk(){
 if(speed>.18||mode!=='drive')return
 moveView(.62);speed=0;mode='walk';cruise=false;stopped=true;walkAngle=0;head=d>300?(branch==='north'?.9:-.9):d>163?-.29:0;tilt=0;for(let x of [-1.53,1.53,-1.92,1.92]){
 let p=wagon.localToWorld(V(x,1.58,.05))
 if(canStand(p.x,p.z)){walkPos.copy(p);break}
 }
 buttons();say(d>315?'沿路边到测站棚下，看看桌上的旧记录。':d>280?'路口两条支路，图册上可以选择。':d>148?'红顶棚后面，维修间的门开着。':'车留在原地。走近车门可以回去。',4)
}
function interact(){if(!busy&&task&&!$('dialog').open){let fn=task;action('',null);fn()}}
function begin(){
 if(!campSample&&!routeSample)life=cleanLife();lifeJob=null;
 try{audio()}catch{ac=null};$('cover').hidden=true;mode='intro';clock=0;head=tilt=0;buttons()
 say('昨天下午，路面还在冒热气。转眼就下起了冰雹。',3)
}
function popup(map=false){
 if(mode==='cover'||$('dialog').open)return
 keys={};drag=null
 $('menuHome').disabled=mode==='walk'||speed>.18||busy||!!transfer
 $('heading').textContent=map?'旅途图册':'风过旷野　/　'+locatedName()
 hideAtlas()
 $('journal').textContent=map?'下一站：'+stopName()+'　·　'+Math.max(0,Math.ceil(nextStop()-d))+' m\n'+forecast(weatherAge).label+' · '+forecast(weatherAge).next+'\n'+(fixed?'右后窗已封好。':'右后窗漏风。'):'W 加速，A / D 转向，S 刹车，C 巡航，P 停车。\nE 上下车或交互；R 查看后排；F 封窗；B 家园。\nV 切换驾驶视角，M 打开图册，I 查看仪表。\n步行 WASD，拖动环顾，Shift 快走。\n白草坡停车后可继续旅程；路口停车后打开图册选支路。'
 if(touch&&!map)$('journal').textContent='横屏体验更佳。方向键和油门控制车辆，也可巡航；下车后摇杆走动，拖动转头。白草坡可以继续旅程，风口岔路打开图册选路。'
 if(map)renderAtlas()
 $('dialog').showModal();updateAudio()
}
$('quality').onclick=()=>{
 detail=(detail+1)%3;$('quality').textContent=['像素','柔绘','精细'][detail]+' G'
}
$('resume').onclick=()=>$('dialog').close();$('again').onclick=()=>location.reload()
$('menu').onclick=()=>popup();$('book').onclick=()=>popup(true)
$('sound').onclick=()=>{muted=!muted;$('sound').textContent='声音 '+(muted?'关':'开');updateAudio()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('prompt').onclick=()=>{if(!transfer)interact()};$('start').onclick=begin
$('world').onpointerdown=e=>{drag=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId)}
$('world').onpointermove=e=>{if(!drag||busy||lifeJob||cabinTween||cabinPress||transfer||mode==='intro'&&clock<6.45)return
 homeLookUntil=0;head-=clamp(e.clientX-drag[0],-60,60)*(touch?.003:.005);tilt=clamp(tilt-clamp(e.clientY-drag[1],-60,60)*(touch?.0025:.004),-1.1,1.1);drag=[e.clientX,e.clientY]}
$('world').onlostpointercapture=()=>drag=null
$('world').ondblclick=()=>{head=tilt=0}
onblur=()=>{drag=null;keys={}}
onkeydown=e=>{
 if(mode==='cover'||$('dialog').open||$('homeDialog').open||e.ctrlKey||e.altKey||e.metaKey)return
 let k=e.key.toLowerCase();if(e.target?.closest?.('button,input,select,textarea')&&(k==='enter'||k===' '||k==='tab'))return;if(busy||lifeJob)return;keys[k]=true
 if(k===' '||k.startsWith('arrow'))e.preventDefault()
 if(e.repeat)return
 if(k==='escape')popup()
 if(k==='m')popup(true)
 if(k==='b')openHome()
 if(k==='i')toggleInstruments()
 if(k==='e'&&!transfer)interact()
 if(k==='v')switchView()
 if(k==='h'){hiddenUI=!hiddenUI;document.body.classList.toggle('quiet',hiddenUI)}
 if(k==='g')$('quality').click()
 if(k==='c')auto()
 if(k==='p')park()
 if(k==='r'&&!transfer){if(mode==='drive')rear();else if(mode==='rear')seat()}
 if(k==='f'&&!$('patch').hidden)startRepair();else if(k==='f')$('full').click()
}
onkeyup=e=>delete keys[e.key.toLowerCase()]
function drive(dt){
 let limit=nextStop(),accel=d<limit&&(keys.w||keys.arrowup),braking=keys.s||keys[' ']||keys.arrowdown
 if(accel)stopped=false
 if(braking&&cruise){cruise=false;buttons()}
 let target=fuel<=0||stopped||braking?0:accel?19:cruise?13:0
 if(wetness>.2)target*=mix(1,.66,wetness)
 if(d>limit-55)target=min(target,Math.sqrt(max(0,6.6*(limit-d))),max(0,(limit-d)*.93))
 if(d>=limit-.15&&speed<.30){speed=0;target=0;if(d!==limit||cruise||!discovered[leg===0?'white':leg===1?'fork':branch]){d=limit;wagon.position.z=-d;cruise=false;stopped=true;routeArrival()}}
 speed+=clamp(target-speed,-(braking||stopped?7:3.9)*dt,dt*(2.1+1.5*ease(speed/4))*(shift>0?.45:1))
 speed=max(0,speed)
 let direction=Number(!!(keys.a||keys.arrowleft))-Number(!!(keys.d||keys.arrowright))
 advance(dt,direction)
 if(shift>0){shift+=dt/1.1;if(shift>=1)shift=0}
 else if(speed>5.3&&gearNo===1||speed>11.4&&gearNo===2||speed>16.8&&gearNo===3){gearNo++;shift=.001}
 else if(gearNo>1&&speed<[0,0,3.6,9.5,15.2][gearNo]){gearNo--;shift=.001}
 pose(turn,shift)
 action(speed<.18&&!accel?'E　下车':null,enterWalk)
}
function canStand(x,z){
 if(z>6||z< -465||x< -62||x>54)return false
 if(z>-220&&(x<-15||x>27))return false
 if(z<-378&&x>51.5)return false
 let dx=x-wagon.position.x,dz=z+d,a=wagon.rotation.y
 if(abs(dx*cos(a)-dz*sin(a))<1.21&&abs(dz*cos(a)+dx*sin(a))<2.48)return false
 return !obstacles.some(([l,h,a,b])=>x>l&&x<h&&z>a&&z<b)
}
function walk(dt){
 if(keys.arrowleft)head+=dt*1.8;if(keys.arrowright)head-=dt*1.8
 let move=V(Number(!!keys.d)-Number(!!keys.a),0,Number(!!(keys.s||keys.arrowdown))-Number(!!(keys.w||keys.arrowup)))
 move.x+=stickX;move.z+=stickY;move.clampLength(0,1).applyAxisAngle(V(0,1,0),head).multiplyScalar(((keys.shift||Math.hypot(stickX,stickY)>.88)&&lifeCanRun()?5.25:2.42)*dt*mix(.64,1,ease(warmth/35))*mix(.65,1,ease(life.stamina/25)))
 if(canStand(walkPos.x+move.x,walkPos.z))walkPos.x+=move.x
 if(canStand(walkPos.x,walkPos.z+move.z))walkPos.z+=move.z
 bob+=move.length()*3.3;walkPos.y=1.59+.035*sin(bob)
 const dist=(x,z)=>Math.hypot(walkPos.x-x,walkPos.z-z),carDist=dist(wagon.position.x,-d)
 if(dist(12.8,-202)<9)seen=true
 if(!filmFound&&dist(11.88,-205.5)<2.2)action('E　取走防水棚膜',()=>{filmFound=true;spare.visible=false;say(tapeFound?'带回车内或车右后方，就可以封窗了。':'这卷棚膜够宽。沿窗框裁一块，再找点胶带。')})
 else if(!tapeFound&&dist(13.85,-205.5)<2.2)action('E　取走密封胶带',()=>{tapeFound=true;tape.visible=false;say(filmFound?'带回车内或车右后方，就可以封窗了。':'再找块能挡雨的薄膜。')})
 else if(salvageAction(dist))return
 else if(supplyAction(dist))return
 else if(siteAction(dist))return
 else if(!fixed&&dist(wagon.position.x+.95,1.05-d)<1.95)action(filmFound&&tapeFound?'E　裁膜封窗':'E　查看破损',()=>{
 if(filmFound&&tapeFound)startRepair()
 else say('这里需要棚膜和防水胶带。')})
 else if(carDist<3.05)action('E　坐回驾驶位',seat)
 else action(null,null)
}
function camera(){
 const intro=mode==='intro',rearView=mode==='rear'||intro,driving=mode==='drive'
 const third=chase&&driving
 document.body.classList.toggle('chasing',third)
 view.visible=driving;outside.visible=mode==='walk'||third
 pilot.visible=third
 for(let eye of eyes)eye.scale.y=.08+.92*ease(abs(clock%4.85-2.4)/.099)
 gaze.rotation.y=turn*.18;gaze.rotation.x=.035*sin(clock*1.6)+.19*sin(shift*PI);gaze.getObjectByName('ponytail').rotation.z=turn*.09+.02*sin(clock*2.4)
 if(mode==='rear')cabinEnter();
 let fov=third?mix(32,51,ease((boom-3.2)/3)):mode==='walk'?65:68
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 for(let tire of tires)tire.rotation.x=-travel/.35
 if(mode==='drive')followAngle+= (wagon.rotation.y-followAngle)*(1-Math.exp(-7*elapsed))
 cloth.rotation.x=.28*sin(clock*(fixed?1:5))
 if(mode==='rear'&&cabinActive)cabinCamera()
 else if(mode==='walk'){cam.position.copy(walkPos);cam.rotation.set(tilt-.08,head,0,'YXZ')}
 else if(third){
 const center=V(wagon.position.x,1.1,-d),az=followAngle+head,up=clamp(.202+tilt,.075,.98)
 const dir=V(sin(az)*cos(up),sin(up),cos(az)*cos(up))
 let radius=boom+speed*.036
 // Shorten the boom before a pole, canopy support or sign can cover the lens.
 for(let [l,h,a,b] of obstacles){
 let ix=dir.x||1e-7,iz=dir.z||1e-7
 let u=(l-center.x)/ix,v=(h-center.x)/ix,s=(a-center.z)/iz,t=(b-center.z)/iz
 let enter=max(min(u,v),min(s,t))
 if(enter>0&&enter<radius&&enter<min(max(u,v),max(s,t)))radius=min(radius,max(3.16,enter-.28))
 }
 if(center.z> -5.6&&dir.y>0)radius=min(radius,2.88/dir.y)
 cam.position.copy(center).addScaledVector(dir,radius)
 if(cam.position.z> -5.6&&abs(cam.position.x)<6.1)cam.position.y=min(cam.position.y,4.05)
 cam.lookAt(center.add(V(0,.18+.382*ease((boom-3.2)/4.64),0)))
 }
 else{
 let shiftLook=shift>0?sin(PI*shift):0
 let p=V(-.41+.41*ease((1-cos(head))*.66),1.212+.003*sin(d*2.5),.135),yaw=head,pitch=-.15+tilt-.248*shiftLook
 if(rearView){let u=intro?ease((clock-1.25)/3.2):0
 p.set(-.055+.365*u,1.295-.06*u,.538+u*.267);yaw=-2.87+1.18*u+head;pitch=-.45+.345*u+tilt}
 else yaw-=shiftLook*.29
 cam.position.copy(wagon.localToWorld(p));cam.rotation.set(clamp(pitch,-1.41,1.41),yaw+wagon.rotation.y,0,'YXZ')
 }
 if(transfer){
 let u=ease((clock-transfer.start)/transfer.seconds)
 let end=wagon.worldToLocal(cam.position.clone())
 let gates=[V(0,1.344,.615),V(0,1.36,.085)]
 if(!transfer.fromRear)gates.reverse()
 let path=[transfer.p,...gates,end],k=min(2,Math.floor(u*3))
 let eye=path[k].clone().lerp(path[k+1],u*3-k)
 cam.position.copy(wagon.localToWorld(eye))
 cam.quaternion.slerp(transfer.q,1-ease((u-.01)/.86))
 if(u>=1)transfer=null
 }
 scene.userData.sky.position.copy(cam.position);scene.userData.breeze.value=clock*2.3
 sun.target.position.copy(cam.position);sun.position.copy(cam.position).add(V(-30,47,19))
}
let elapsed=.016,previous=0,prevMode='',lastInfo=''
function frame(ms){
 requestAnimationFrame(frame)
 let wallDt=min(5,max(0,(ms-previous)/1000)),dt=min(.5,wallDt);previous=ms
 if(studioOpen){paintStudio(ms);return}
 if(workshopOpen){if(!document.hidden)paintWorkshop(wallDt);return}
 if(document.hidden||mode==='cover'||$('dialog').open||$('homeDialog').open)return
 elapsed=min(.1,dt);clock+=wallDt
 if(clock>messageEnd)$('msg').hidden=true
 if(busy){if(homeJobs)animateHome();else{let was=fixed;animateSeal();if(!was&&fixed)saveCamp()}}
 else if(mode==='intro'){
 if(clock>2.94&&clock<3.8&&messageEnd<=3.1)say('雹子砸穿了右后窗。还好赶在封路前躲进了落石棚。',5.8)
 if(clock>6.45)action('E　坐到驾驶位',seat)
 }else if(mode==='drive'&&!transfer){let n=max(1,Math.ceil(dt/.05));for(let i=0;i<n;i++)drive(dt/n)}
 else if(transfer)action(null,null)
 else if(mode==='walk'){let n=max(1,Math.ceil(dt/.05));for(let i=0;i<n;i++)walk(dt/n)}
 else if(mode==='rear')cabinWalk(elapsed)
 else action('E　坐回驾驶位',seat)
 monitor(dt);if($('home'))$('home').disabled=speed>.18||!!transfer||busy;if($('door'))$('door').disabled=speed>.18||!!transfer||busy;updateWeather(wallDt);camera();if(busy){if(homeJobs)focusHome();else if(repair)focusRepair()};cabinAnimate(elapsed);paintRain();animateRegion(elapsed);inspectInstruments();updateAudio()
 let info=mode==='drive'?stopName()+'　'+Math.max(0,Math.ceil(nextStop()-d))+' m <span>'+Math.round(speed*3.6)+' km/h　D'+gearNo+'</span>':mode==='walk'?locatedName()+' <span>'+(d>315?'搜索旧记录':d>280?'查看路牌':'物资 '+(Number(filmFound)+Number(tapeFound))+'/2')+'</span>':locatedName()+'　<span>'+(campSample?'营地练习':routeSample?'图册练习':'旅途')+'</span>'
 if(info!==lastInfo){$('nav').innerHTML=info;lastInfo=info}
 if(!chase&&!busy)reflectRoad()
 discoveryUpdate();paintFrame()
}
function sampleWhitegrass(){
 campSample=true;begin();d=181;wagon.position.set(7.05,.012,-181);wagon.rotation.y=0;seen=true;stopped=true
 clock=7;resetWeather(52);weatherAge=0;mode='walk';walkPos.set(4.6,1.6,-190.6);head=-.72;tilt=.10;walkAngle=0;transfer=null
 discovered.white=true;buttons();monitor(0);updateWeather(0);camera()
 say('白草坡。旧维修间的独立应急灯还亮着，进去看看。',5)
}
$('sampleArt').onclick=sampleWhitegrass
async function init(){
 await Promise.all([$('sky').decode(),$('tex').decode(),$('atlas').decode()])
 landscape();initWeatherSky();await prepareStation();chapterLandscape();car();studioInput();repairProps();homeScene();finishStationLighting();initGlassHUD();bindWorkshop();cabinInit();discoveryInit();preparePrint();pose(0,0);wagon.position.x=route(0);camera();renderer.render(scene,cam)
 $('start').disabled=false;$('sampleHome').disabled=false;$('sampleRoute').disabled=false;$('sampleArt').disabled=false;$('sampleCabin').disabled=false;$('start').textContent='▶　开始旅程';requestAnimationFrame(frame)
}
init().catch(e=>{$('start').textContent='无法载入场景';console.error(e)})

