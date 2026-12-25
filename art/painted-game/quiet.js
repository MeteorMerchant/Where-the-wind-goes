/* While the car is moving the screen belongs to the road: every button fades. Pedals and steering keep working where they were.
   A tap (or moving the mouse) brings the buttons back; so does stopping. 更多 > 界面 keeps them on for good. */
const QU={keep:false,until:0,on:false};try{QU.keep=localStorage.getItem('wind-road-ui')==='keep'}catch{}
{const wake=(s=3.2)=>{QU.until=performance.now()+s*1000}
 addEventListener('pointerdown',e=>{if(e.target.closest?.('#pad'))return;if(e.target===$('world')){QU.tap=[e.clientX,e.clientY,performance.now()];return}wake()},true)
 addEventListener('pointerup',e=>{if(QU.tap&&Math.hypot(e.clientX-QU.tap[0],e.clientY-QU.tap[1])<9&&performance.now()-QU.tap[2]<350)wake();QU.tap=null},true)
 if(!touch){let x=0,y=0;addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>24){x=e.clientX;y=e.clientY;if(!drag)wake(2)}})}
 const b=document.createElement('button');b.id='skAuto';const t=()=>b.textContent=QU.keep?'界面：一直显示':'界面：自动隐藏';t();b.onclick=()=>{QU.keep=!QU.keep;try{localStorage.setItem('wind-road-ui',QU.keep?'keep':'auto')}catch{}t()};$('tools').append(b)
 const u=discoveryUpdate;discoveryUpdate=()=>{u();const on=!QU.keep&&mode==='drive'&&speed>1.2&&performance.now()>QU.until;if(on!==QU.on){QU.on=on;document.body.classList.toggle('skquiet',on);if(on&&document.body.classList.contains('skopen'))$('skMore').click()}
  document.body.classList.toggle('sklook',abs(head)>.35||abs(tilt)>.25);document.body.classList.toggle('skweak',Math.min(life.stamina,life.hunger,life.hydration)<25)}
}
// a sharper picture on phones: the canvas follows the real screen, the brush gets finer
if(touch){resize=()=>{const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,2048/max(w,h)));renderer.setSize(w,h,false)};addEventListener('resize',()=>resize());resize()}
