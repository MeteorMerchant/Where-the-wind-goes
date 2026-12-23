/* Numbers are available on request, not permanently painted across the view. */
let instrumentForced=false,instrumentFocus=0,focusLast='',readoutUntil=0
function toggleInstruments(){
 instrumentForced=!instrumentForced
 $('instrument').setAttribute?.('aria-pressed',String(instrumentForced))
 if(instrumentForced)readoutUntil=clock+20
 else readoutUntil=0
}
$('instrument').onclick=toggleInstruments
function inspectInstruments(){
 const panel=$('vitals'),inFront=mode==='drive'&&!chase&&!transfer&&!busy
 document.body.dataset.mode=mode
 let gaze=false
 if(inFront){
  cam.updateMatrixWorld(true)
  const pt=wagon.localToWorld(V(-.285,.908,-.58)),relative=pt.clone().sub(cam.position),forward=cam.getWorldDirection(V())
  let aim=relative.normalize().dot(forward),ndc=pt.project(cam)
  if(aim>.97&&ndc.z<1&&ndc.z>-1){
   instrumentFocus+=elapsed;gaze=instrumentFocus>.35
   if(gaze){
    const x=clamp((ndc.x*.5+.5)*innerWidth,120,innerWidth-120),y=clamp((.5-ndc.y*.5)*innerHeight,180,innerHeight-20)
    panel.style.setProperty?.('--gx',x+'px');panel.style.setProperty?.('--gy',y+'px')
   }
  }else instrumentFocus=0
 }else instrumentFocus=0
 if(instrumentForced&&clock>readoutUntil){instrumentForced=false;$('instrument').setAttribute?.('aria-pressed','false')}
 panel.classList.toggle('gaze',gaze&&!instrumentForced)
 panel.hidden=hiddenUI||studioOpen||mode==='cover'||busy||(!gaze&&!instrumentForced)
 $('instrumentTitle').textContent=mode==='walk'?'旧工程终端 · 环境与营地':'旧工程终端 · 车辆诊断'
}
