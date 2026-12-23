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
 const mint='#d0e6ce',gold='#e6cc9b',red='#e8a485',dim='#a9c7ae'
 // Matte, aged optical readout: sparse lines and no floating rectangular panel.
 c.lineWidth=1.5;c.strokeStyle='rgba(195,222,194,.38)';c.beginPath();c.moveTo(40,191);c.lineTo(597,191);c.stroke()
 c.shadowColor='#123c39';c.shadowBlur=2;c.shadowOffsetX=1;c.shadowOffsetY=2
 const word=(s,x,y,size,color=mint,weight='normal')=>{c.fillStyle=color;c.font=weight+' '+size+'px monospace';c.fillText(s,x,y)}
 word(String(mph).padStart(2,'0'),53,120,90,mint,'bold');word('km/h',175,119,24,dim);word('D'+gearNo,55,158,32,gold,'bold')
 function bar(label,v,x,y,warning){
  word(label,x,y,27,dim);word(String(v)+'%',x+183,y,30,warning?red:gold,'bold')
  for(let k=0;k<10;k++){c.fillStyle=k<Math.round(v/10)?(warning?red:mint):'rgba(137,206,189,.22)';c.fillRect(x+k*23,y+11,18,7)}
 }
 bar('FUEL',f,323,55,f<18);bar('COND',i,323,111,i<40)
 word('CAB '+temp+'%',323,178,23,temp<30?red:dim)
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
