/* The pre-collapse combiner is part of the car, not an eye-tracking overlay.
   Its image sits just inside the windshield and follows the vehicle in world space. */
let glassHUD=null,hudCanvas,hudMap,hudSig='',hudEnabled=true,instrumentForced=false
function initGlassHUD(){
 hudCanvas=document.createElement('canvas');hudCanvas.width=960;hudCanvas.height=400
 hudMap=new T.CanvasTexture(hudCanvas);hudMap.colorSpace=T.SRGBColorSpace;hudMap.minFilter=T.LinearFilter;hudMap.magFilter=T.LinearFilter;hudMap.generateMipmaps=false
 glassHUD=new T.Mesh(new T.PlaneGeometry(.60,.25),new T.MeshBasicMaterial({map:hudMap,toneMapped:false,side:T.FrontSide}))
 glassHUD.position.set(-.48,1.04,-.97);glassHUD.rotation.x=.44;glassHUD.visible=false;wagon.add(glassHUD)
 const housing=box(glassHUD,paint(0,0x47564e),0,0,-.018,1.045,1.08,.018);housing.scale.set(.627,.27,.018);housing.name='EInkHousing'
 // A low physical bracket holds the paper display above the dashboard.
 for(const x of [-.21,.21])box(glassHUD,trim,x,-.147,-.035,.018,.055,.07)
 paintGlassHUD(true)
}
function paintGlassHUD(force=false){
 if(!hudCanvas)return
 const mph=Math.round(speed*3.6),f=Math.round(fuel/45*100),i=Math.round(integrity),temp=cabinTemperature(),time=journeyTime(),w=forecast(weatherAge),goal=shelterGoal(),night=daylightAt()<.35
 const sig=[mph,gearNo,f,i,temp,time.label,w.key,Math.floor(w.remaining/60),Math.ceil(goal.distance),goal.arrow,goal.covered,utilities.heat,Math.round(utilities.charge),night].join(':')
 if(!force&&sig===hudSig)return;hudSig=sig
 const c=hudCanvas.getContext('2d'),paper=night?'#b8bba2':'#dedcc5',ink='#273d33',muted='#52614e',warn='#8b4534';c.fillStyle=paper;c.fillRect(0,0,960,400)
 // Deterministic paper fibres, no flashing refresh animation.
 c.fillStyle='#52614e09';for(let n=0;n<800;n++)c.fillRect((n*137)%960,(n*83)%400,2+(n%8),1)
 const word=(s,x,y,size,color=ink,bold=false)=>{c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px sans-serif';c.fillText(s,x,y)}
 word(time.label,28,50,37,ink,true);word(w.label,595,50,37,muted)
 c.strokeStyle='#566451';c.lineWidth=2;c.beginPath();c.moveTo(28,68);c.lineTo(932,68);c.moveTo(330,88);c.lineTo(330,258);c.moveTo(28,278);c.lineTo(932,278);c.stroke()
 word(String(mph).padStart(2,'0'),28,211,142,ink,true);word('km/h  D'+gearNo,41,255,35,muted)
 function bar(label,value,y,warning){word(label,365,y,38,muted);word(value+'%',774,y,43,warning?warn:ink,true);c.fillStyle='#52614e35';c.fillRect(365,y+10,552,9);c.fillStyle=warning?warn:ink;c.fillRect(365,y+10,552*value/100,9)}
 bar('燃油',f,135,f<18);bar('车况',i,223,i<40)
 word('车内 '+temp+'°C'+(utilities.heat?' · 暖风开':''),28,324,34,temp<8?warn:ink)
 word('生活电量 '+Math.round(utilities.charge)+'%',600,324,32,muted)
 const route=goal.covered?'棚下 · 已避雨':w.rain>.2||w.hail>.1?goal.arrow+' 避雨棚 '+Math.ceil(goal.distance)+' m':'下一站 '+stopName()+' '+Math.max(0,Math.ceil(nextStop()-d))+' m'
 word(route,28,378,36,goal.covered?ink:w.rain>.2?warn:muted,true);hudMap.needsUpdate=true
}
function toggleInstruments(){
 if(mode==='drive'&&!chase){hudEnabled=!hudEnabled;$('instrument').textContent=hudEnabled?'HUD 开 I':'HUD 关 I';$('instrument').setAttribute?.('aria-pressed',String(hudEnabled));if(glassHUD)glassHUD.visible=hudEnabled&&!hiddenUI&&!transfer&&!busy}
 else {instrumentForced=!instrumentForced;$('instrument').setAttribute?.('aria-pressed',String(instrumentForced))}
}
$('instrument').onclick=toggleInstruments
function inspectInstruments(){
 const panel=$('vitals'),inFront=mode==='drive'&&!chase
 document.body.dataset.mode=mode
 let visible=inFront&&hudEnabled&&!transfer&&!busy&&!hiddenUI&&!studioOpen&&!workshopOpen
 if(glassHUD){glassHUD.visible=visible;if(visible)paintGlassHUD()}
 // Detailed readout remains available only outside the first-person driving view.
 panel.classList.toggle('gaze',false)
 panel.hidden=hiddenUI||studioOpen||workshopOpen||mode==='cover'||busy||inFront||!instrumentForced
 $('instrument').textContent=inFront?(hudEnabled?'HUD 开 I':'HUD 关 I'):'仪表 I'
 $('instrument').setAttribute?.('aria-pressed',String(inFront?hudEnabled:instrumentForced))
 $('instrumentTitle').textContent=mode==='walk'?'旧工程终端 · 环境与营地':'旧工程终端 · 车辆诊断'
}
