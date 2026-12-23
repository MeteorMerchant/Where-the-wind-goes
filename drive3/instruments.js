/* The pre-collapse combiner is part of the car, not an eye-tracking overlay.
   Its image sits just inside the windshield and follows the vehicle in world space. */
let glassHUD=null,hudCanvas,hudMap,hudSig='',hudEnabled=true,instrumentForced=false
function initGlassHUD(){
 hudCanvas=document.createElement('canvas');hudCanvas.width=640;hudCanvas.height=220
 hudMap=new T.CanvasTexture(hudCanvas);hudMap.colorSpace=T.SRGBColorSpace;hudMap.minFilter=T.LinearFilter;hudMap.magFilter=T.LinearFilter;hudMap.generateMipmaps=false
 glassHUD=new T.Mesh(new T.PlaneGeometry(.43,.148),new T.MeshBasicMaterial({map:hudMap,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,opacity:.94,side:T.FrontSide}))
 // The glass rises towards the cabin at the same angle as its front pillars.
 glassHUD.position.set(-.55,1.067,-1.12);glassHUD.rotation.x=.44;glassHUD.visible=false;glassHUD.renderOrder=7;wagon.add(glassHUD)
 paintGlassHUD(true)
}
function paintGlassHUD(force=false){
 if(!hudCanvas)return
 const mph=Math.round(speed*3.6),f=Math.round(fuel/45*100),i=Math.round(integrity),temp=Math.round(warmth)
 const sig=[mph,gearNo,f,i,temp,hail>.1,wetness>.1].join(':')
 if(!force&&sig===hudSig)return;hudSig=sig
 const c=hudCanvas.getContext('2d');c.clearRect(0,0,640,220)
 const mint='#bcf1dc',gold='#ffe2a2',red='#f8b28e',dim='#90cbb9'
 // A nearly transparent optical shade, not a solid dashboard card.
 const haze=c.createLinearGradient(0,0,0,220);haze.addColorStop(0,'rgba(11,33,37,0)');haze.addColorStop(.4,'rgba(11,33,37,.19)');haze.addColorStop(1,'rgba(11,33,37,.04)')
 c.fillStyle=haze;c.fillRect(20,12,600,196)
 c.lineWidth=2;c.strokeStyle='rgba(180,232,215,.54)';c.beginPath();c.moveTo(28,58);c.lineTo(28,25);c.lineTo(75,25);c.moveTo(565,25);c.lineTo(612,25);c.lineTo(612,58);c.moveTo(28,173);c.lineTo(28,198);c.lineTo(76,198);c.moveTo(565,198);c.lineTo(612,198);c.lineTo(612,173);c.stroke()
 c.shadowColor='#123c39';c.shadowBlur=5;c.shadowOffsetX=1;c.shadowOffsetY=2
 const word=(s,x,y,size,color=mint,weight='normal')=>{c.fillStyle=color;c.font=weight+' '+size+'px monospace';c.fillText(s,x,y)}
 word(String(mph).padStart(2,'0'),53,120,90,mint,'bold');word('km/h',175,119,24,dim);word('D'+gearNo,55,158,32,gold,'bold')
 function bar(label,v,x,y,warning){
  word(label,x,y,27,dim);word(String(v)+'%',x+183,y,30,warning?red:gold,'bold')
  for(let k=0;k<10;k++){c.fillStyle=k<Math.round(v/10)?(warning?red:mint):'rgba(137,206,189,.22)';c.fillRect(x+k*23,y+11,18,7)}
 }
 bar('FUEL',f,323,55,f<18);bar('COND',i,323,111,i<40)
 word('TEMP '+temp+'%',323,178,26,temp<30?red:dim)
 if(hail>.1||wetness>.1)word(hail>.1?'HAIL':'RAIN',175,158,23,gold)
 hudMap.needsUpdate=true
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
