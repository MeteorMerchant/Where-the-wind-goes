/* Journey time is independent from weather's real, unpaused seconds.
   FM plays only generated, packaged recordings after an explicit power gesture. */
let journeyMinutes=480,restQuilt=null,restQuiltMat=null,roadHeadlights=[],radioBody,radioScreen,radioMap,radioCanvas,radioSig='',radioAudio=[],radioFailed=false
let radioState={on:false,channel:0,volume:.32},radioHeard=false
const radioBulletins=[
 [0,3.5,'这里是七号公路中继台。'],
 [4,12,'东侧庇护所停电，水泵已经停转。我们需要密封饮水和干燥的毯子。'],
 [12.5,20.5,'有可用车辆的朋友，请封好车窗、节省电池。如果有余力，请分享庇护。'],
 [21,31,'白草坡的公路避雨棚仍然开放。转弯前请减速。注意保暖，你并不孤单。']
]
function cleanRadio(v={}){return {on:!!v?.on,channel:v?.channel===1?1:0,volume:Number.isFinite(v?.volume)?clamp(v.volume,0,.7):.32}}
function journeyTime(){const n=Math.floor(journeyMinutes),h=Math.floor(n/60)%24;return {day:Math.floor(n/1440)+1,hour:h,label:'第 '+(Math.floor(n/1440)+1)+' 日 '+String(h).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}}
function daylightAt(minutes=journeyMinutes){const h=(minutes/60)%24;return ease((sin((h-6)/24*PI*2)+.14)/.38)}
function sunOffset(){const a=((journeyMinutes/60)%24-6)/24*PI*2;return V(-45*cos(a),max(8,55*sin(a)),19)}
function shelterGoal(){
 const p=mode==='walk'?walkPos:workshopOpen&&shopSaved?shopSaved.p:wagon.position
 const sites=[{x:0,z:1,name:'西原落石棚'},{x:7.05,z:-181,name:'白草坡路边避雨棚'},{x:12.8,z:-202.5,name:'白草坡维修间'}]
 if(leg===2)sites.push({x:branch==='north'?-43:43,z:-446,name:branch==='north'?'旧风塔棚':'水文站棚'})
 const g=sites.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)?a:b)
 const distance=Math.hypot(g.x-p.x,g.z-p.z),bearing=Math.atan2(-(g.x-p.x),-(g.z-p.z))-(mode==='walk'?head:wagon.rotation.y+head)
 const a=Math.atan2(sin(bearing),cos(bearing))
 return {...g,distance,arrow:abs(a)<.3?'↑':abs(a)>2.5?'↓':a>0?'←':'→',covered:shelterState().covered}
}
function cabinTemperature(){return Math.round(mix(3,22,warmth/100))}
function advanceJourney(dt,w){
 if(mode==='cover')return
 journeyMinutes+=max(0,dt)*.75 // 32 real minutes per day; menus and hidden tabs pause.
 const light=daylightAt(),dusk=1-abs(light-.5)*2
 sun.intensity*=mix(.025,1,light);sun.color.set(0xffe5bb).lerp(new T.Color(0xf1ac79),dusk*.55)
 hemi.intensity*=mix(.18,1,light);scene.fog.color.lerp(new T.Color(0x18243e),1-light)
 if(frontSky){frontSky.daylight.value=light;frontSky.dusk.value=dusk}
 for(const l of roadHeadlights)l.intensity=mode==='drive'?mix(18,0,light):0
 if(roadHeadlights.length)roadHeadlights[0].parent.visible=!workshopOpen
 if(radioState.on)paintRadioScreen()
 updateShelterMarker(w)
}
function initRoadlife(){
 // A road-facing extension of the existing station canopy, with no pump islands.
 const g=group(scene,7.55,0,-180.95);g.name='白草坡路边避雨棚'
 box(g,paint(0,0x9f6347),0,2.91,0,5.9,.12,7.5)
 for(const x of [2.8])for(const z of [-3.5,3.5]){box(g,chrome,x,1.44,z,.10,2.88,.10);obstacles.push([x+7.55-.09,x+7.55+.09,z-180.95-.09,z-180.95+.09])}
 for(const z of [-3.5,0,3.5])box(g,0x514f48,0,2.76,z,5.7,.16,.09)
 const sign=group(g,0,2.30,3.57);label(sign,'避雨停车 / SHELTER',0,0,0,2.45,.34,'#d5bd80','#33483f',54)
 for(const x of [-1.1,1.1])box(g,0xe5d49a,x,.006,0,.07,.008,6.9)
 batch(g)
 // A tailored quilt has stitched channels, a folded edge and a raised knee profile.
 restQuilt=group(wagon);restQuilt.name='第一视角绗缝毯';const geo=new T.PlaneGeometry(.79,1.32,20,32),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getY(i);const ridge=.035*cos(x*12)+.013*sin(z*38+x*5)+.025*Math.exp(-(((z+.17)/.18)**2));pos.setXYZ(i,x,ridge,-z)}
 geo.computeVertexNormals();restQuiltMat=paint(3,homeColors.linen[homeLayout.linen][1],2,3).clone();restQuiltMat.name='IndependentQuiltCloth';mesh(restQuilt,geo,restQuiltMat,0,0,0)
 for(let x of [-.35,-.18,0,.18,.35]){const pts=[];for(let j=0;j<20;j++){const z=-.63+j/19*1.26;pts.push(x,.035*cos(x*12)+.013*sin(-z*38+x*5)+.025*Math.exp(-(((-z+.17)/.18)**2))+.004,z)}const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));restQuilt.add(new T.Line(geom,new T.LineBasicMaterial({color:0xdfb89a})))}
 cylinder(restQuilt,restQuiltMat,0,.01,.65,.008,.77,12).rotation.z=PI/2;restQuilt.visible=false
 const lamps=group(wagon);for(const x of [-.68,.68]){const l=new T.SpotLight(0xffdfad,0,50,.43,.7,1.2);l.position.set(x,.66,-1.92);l.target.position.set(x,.18,-35);lamps.add(l,l.target);roadHeadlights.push(l)}
 radioBody=group(wagon,.12,.94,-.70);radioBody.name='开局车载FM应急接收机';rounded(radioBody,paint(0,0x40574e),0,0,0,.32,.11,.05,.014)
 radioCanvas=document.createElement('canvas');radioCanvas.width=512;radioCanvas.height=128;radioMap=new T.CanvasTexture(radioCanvas);radioMap.colorSpace=T.SRGBColorSpace
 radioScreen=mesh(radioBody,new T.PlaneGeometry(.23,.061),new T.MeshBasicMaterial({map:radioMap,toneMapped:false}),-.015,0,.028)
 for(const x of [-.143,.141]){const knob=cylinder(radioBody,0xbab29b,x,0,.032,.021,.016);knob.rotation.x=PI/2;box(radioBody,0x2e3c36,x,.008,.045,.004,.014,.004)}
 paintRadioScreen(true)
 $('radioHotspot').onclick=openRadio;$('radioClose').onclick=()=>$('radioDialog').close();$('radioDialog').addEventListener('close',()=>{keys={}})
 $('radioPower').onclick=()=>{radioState.on=!radioState.on;radioFailed=false;radioPlay(true);paintRadioScreen(true);saveCamp()}
 $('radioTune').onclick=()=>{radioState.channel=1-radioState.channel;radioFailed=false;radioPlay(true);paintRadioScreen(true);saveCamp()}
 for(const [id,step] of [['radioDown',-.08],['radioUp',.08]])$(id).onclick=()=>{radioState.volume=clamp(radioState.volume+step,0,.7);radioPlay(true);paintRadioScreen(true);saveCamp()}
 $('shelterHotspot').onclick=()=>{const t=shelterGoal();say(t.name+' · '+Math.ceil(t.distance)+' m。黄色「避雨停车」牌下是可以停入的空棚。',6)}
 initCargo();$('sampleEvening').disabled=false;$('sampleEvening').onclick=()=>{sampleCabin();journeyMinutes=18*60+15;updateWeather(0);say('暮色电台练习：点车载 FM 开机，88.7 是慢拍，91.3 是应急广播。点床躺下，或走到驾驶位看纸质终端。',9)}
}
function initRadioAudio(){
 if(radioAudio.length||typeof Audio==='undefined')return
 for(const [src,loop] of [['audio/fm-open-road.mp3',true],['audio/route-seven-bulletin.mp3',true]]){const a=new Audio(src);a.preload='none';a.loop=loop;a.addEventListener('error',()=>{radioFailed=true;paintRadioScreen(true)});radioAudio.push(a)}
}
function radioPlayable(){return radioState.on&&!document.hidden&&mode!=='cover'&&(!workshopOpen||shopTab==='living')&&!$('dialog').open&&!$('homeDialog').open}
function suspendRadio(){for(const a of radioAudio)a.pause()}
function radioPlay(gesture=false){
 initRadioAudio();for(let i=0;i<radioAudio.length;i++){
 const a=radioAudio[i],play=radioPlayable()&&radioState.channel===i;a.volume=radioState.volume*(mode==='walk'?.28:1)
 if(!play){a.pause();continue}if(gesture||a.paused&&!radioFailed){const p=a.play();if(p?.catch)p.catch(()=>{radioFailed=true;paintRadioScreen(true)})}
 }
}
function radioStation(){return radioState.channel?'91.3 / 七号公路应急联播':'88.7 / 原野慢拍 · LOFI'}
function paintRadioScreen(force=false){
 const n=radioHeard?'已收录一条求助':'等待应急频道',a=radioAudio[1],sub=radioState.on&&radioState.channel===1&&!a?.paused?radioBulletins.find(([b,e])=>a.currentTime>=b&&a.currentTime<=e)?.[2]||'':'',sig=[radioState.on,radioState.channel,Math.round(radioState.volume*100),journeyTime().label,radioFailed,n,sub].join('|');if(sig===radioSig&&!force)return;radioSig=sig
 if(radioCanvas){const c=radioCanvas.getContext('2d');c.fillStyle='#c8cbb4';c.fillRect(0,0,512,128);c.fillStyle='#263c32';c.font='bold 34px sans-serif';c.fillText(radioState.on?radioStation():'FM / 待机',15,46,480);c.font='23px sans-serif';c.fillText(journeyTime().label+'　VOL '+Math.round(radioState.volume*100),15,83);c.fillText(radioFailed?'点电源重连 / 音频未载入':sub?sub.slice(0,19):radioState.on?'● 接收中':'按电源开机',15,115);radioMap.needsUpdate=true}
 $('radioStation').textContent=radioStation();$('radioPower').textContent=radioState.on?'关闭电源':'打开电源';$('radioPower').setAttribute?.('aria-pressed',String(radioState.on));$('radioStatus').textContent=radioFailed?'音频未能播放。请点电源重连。':radioState.on?'接收中 · 音量 '+Math.round(radioState.volume*100)+'%':'待机 · 手动开机后播放';$('radioClock').textContent=journeyTime().label+' · 游戏内 24 小时约 32 分钟正常游玩';$('radioLog').textContent=radioHeard?'东侧庇护所：停电、水泵停转，急需饮水和干毯。白草坡路边空棚仍开放。':'尚未收到消息 · 调到 91.3 收听道路中继台。'
}
function openRadio(){if(mode==='cover'||busy||lifeJob||shopJob)return;keys={};releasePad();$('radioDialog').showModal();paintRadioScreen(true)}
function updateRadio(){
 radioPlay();paintRadioScreen()
 const a=radioAudio[1],t=a?.currentTime||0,heard=radioState.on&&radioState.channel===1&&!a?.paused
 if(heard&&t>12&&!radioHeard){radioHeard=true;paintRadioScreen(true)}
 const sub=heard?radioBulletins.find(([start,end])=>t>=start&&t<=end)?.[2]||'':''
 $('radioSubtitle').textContent=sub|| (radioState.on&&!radioState.channel?'慢一点。让路、风和车厢陪你一会儿。':'应急广播有中文字幕。')
 const b=$('radioHotspot');b.hidden=true
 if(radioBody&&!hiddenUI&&!workshopOpen&&!busy&&!transfer&&['rear','drive'].includes(mode)&&!chase){cam.updateMatrixWorld(true);const p=radioBody.getWorldPosition(V()),n=p.clone().project(cam);if(p.distanceTo(cam.position)<2&&n.z<1&&abs(n.x)<.9&&abs(n.y)<.85){b.hidden=false;b.style.left=(n.x*.5+.5)*innerWidth+'px';b.style.top=(.5-n.y*.5)*innerHeight+'px'}}
}
function updateShelterMarker(w){
 const b=$('shelterHotspot');b.hidden=true;if(hiddenUI||busy||workshopOpen||w.rain<.2&&w.hail<.1||shelterState().covered)return
 const g=shelterGoal(),p=V(g.x,2.7,g.z);cam.updateMatrixWorld(true);const n=p.project(cam);if(g.distance<180&&n.z<1&&abs(n.x)<.9&&abs(n.y)<.8){b.hidden=false;b.textContent='避雨棚 · '+Math.ceil(g.distance)+' m';b.style.left=(n.x*.5+.5)*innerWidth+'px';b.style.top=(.5-n.y*.5)*innerHeight+'px'}
}
