// The same roll and tape are used from the back seat and the roadside.
let fuel=32.6,integrity=68,repair=null,lastReadout='',repairRoll,seal=[],film,stickX=0,stickY=0
function repairProps(){
 film=repaired.children[0]
 film.material.opacity=.34
 repairRoll=group(repaired)
 cylinder(repairRoll,0xb7d8da,0,0,0,.033,.565,20)
 for(let y of [-.281,.281])cylinder(repairRoll,wood,0,y,0,.023,.046)
 for(let j=0;j<4;j++){
 let vertical=j%2===1
 let edge=group(repaired,0,j===0?.259:j===2?-.259:0,j===1?.593:j===3?-.593:0)
 box(edge,0xe2bd78,0,0,0,.042,vertical?.548:.048,vertical?.048:1.216)
 for(let t of [-1,1])box(edge,0xd0a263,0,vertical?0:t*.019,vertical?t*.017:0,.044,vertical?.54:.003,vertical?.003:1.212)
 seal.push(edge)
 }
}
function canPatch(){return !fixed&&filmFound&&tapeFound&&!busy&&!transfer&&speed<.18}
function startRepair(){
 if(!canPatch())return
 busy=true;keys={};drag=null;cruise=false;speed=0;stopped=true
 repair={start:clock,side:mode==='walk'?1:-1,phase:-1}
 action(null,null);$('action').hidden=true
 document.body.classList.add('working')
 $('patch').hidden=true
 animateSeal()
}
function animateSeal(){
 let t=clock-repair.start,side=repair.side
 let phase=t<.64?0:t<2.56?1:t<5.16?2:3
 if(phase!==repair.phase){
 repair.phase=phase
 say(['取下旧胶带，清理窗框','沿窗框展开棚膜','贴牢四边','压平翘起的边角'][phase],2)
 }
 let u=ease((t-.64)/1.92)
 broken.visible=t<.55;cloth.scale.y=max(.01,1-ease(t/.52))
 repaired.visible=t>=.55
 film.scale.z=max(.002,u);film.position.z=.62*(u-1)
 repairRoll.visible=t<2.59;repairRoll.position.set(side*.044,0,-.61+1.22*u)
 for(let j=1;j<=14;j++){
 let m=repaired.children[j]
 m.visible=t>=(j<=6?5.16:2.35)
 }
 for(let [j,g] of seal.entries()){
 let a=ease((t-2.56-j*.65)/.65)
 g.visible=a>0;g.position.x=side*.012
 if(j%2){g.scale.y=max(.002,a);g.position.y=(j===1?1:-1)*.274*(1-a)}
 else{g.scale.z=max(.002,a);g.position.z=(j===0?-1:1)*.608*(1-a)}
 }
 if(t<5.94)return
 fixed=complete=true;integrity+=12;busy=false;repair=null
 $('action').hidden=false;document.body.classList.remove('working')
 buttons();say('风声小了。先挡一阵雨，等找到玻璃再换。',4.6)
}
function focusRepair(){
 view.visible=false;pilot.visible=false;outside.visible=repair.side>0
 let offset=repair.side>0?1.24:.753
 let eye=V(.891+repair.side*offset,1.235,1.036)
 cam.position.copy(wagon.localToWorld(eye))
 cam.lookAt(wagon.localToWorld(V(.891,1.185,1.05)))
 let fov=max(54,Math.atan(.714/offset/cam.aspect)*360/PI)
 cam.fov=min(142,fov);cam.updateProjectionMatrix()
}
function monitor(dt){
 if(mode==='drive'&&!busy&&!transfer){
 fuel=max(0,fuel-dt*(.001+speed*.00011+(keys.w?.0014:0)))
 if(speed>6&&abs(wagon.position.x-route(d))>2.36&&d<143)integrity=max(1,integrity-dt*.92)
 }
 let f=fuel.toFixed(2),i=Math.round(integrity),sig=f+i+mode
 if(sig!==lastReadout){
 lastReadout=sig
 $('petrol').value=fuel;$('metal').value=i
 $('litres').textContent=f+' L';$('condition').textContent=i+'%'
 document.body.dataset.mode=mode
 }
 $('patch').hidden=!(canPatch()&&(mode==='drive'||mode==='rear'))
}
$('patch').onclick=startRepair
if(!document.documentElement.requestFullscreen)$('full').hidden=true

// Independent pointer capture lets the player look around while walking or steering.
function bindHold(el,key){
 const clear=()=>{delete keys[key];el.classList.remove('down')}
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys[key]=true;el.classList.add('down')}
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=clear
}
for(let b of document.querySelectorAll('[data-key]'))bindHold(b,b.dataset.key)
if(touch)$('patch').textContent='车内封窗'
let pad=$('stick')
function stickMove(e){
 let r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/37,y=(e.clientY-r.top-r.height/2)/37
 let mag=max(1,Math.hypot(x,y))
 stickX=x/mag;stickY=y/mag
 if(Math.hypot(x,y)<.13)stickX=stickY=0
 pad.firstElementChild.style.transform='translate('+stickX*30+'px,'+stickY*30+'px)'
}
function releasePad(){stickX=stickY=0;pad.firstElementChild.style.transform='none'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stickMove(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stickMove(e)}
pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=releasePad
$('resetLook').onclick=()=>{head=tilt=0;boom=7.84}
$('zoom').onclick=()=>{boom=boom>5?3.28:7.84}
window.addEventListener('blur',releasePad)
window.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()})
