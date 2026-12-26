/* The dead receiver on the bench of 水文站. Nobody wanted it; the car knows what is still good inside. Once mended it only listens: a music
   channel that never speaks and a relay bulletin that turns out to be a loop. She cannot answer. */
const RR={open:false,m:0,b:0,f:96.4,step:0,done:false,t:0}
function rrModel(p){const g=group(p);rounded(g,paint(0,0x6f7a63),0,.105,0,.36,.21,.13,.018);rounded(g,0xd8cba6,-.065,.125,.066,.17,.10,.008,.006);for(let i=0;i<7;i++)box(g,0x3a3b38,-.125+i*.020,.125,.0715,.006,.075,.003);box(g,0x2c3a38,.095,.155,.067,.13,.042,.006);for(const x of [.055,.135]){const k=cylinder(g,0xb8ab8c,x,.085,.075,.018,.018);k.rotation.x=PI/2}for(const x of [-.14,.14])rod(g,chrome,[x,.21,0],[x,.25,0],.006,6);rod(g,chrome,[-.14,.25,0],[.14,.25,0],.007,6);rod(g,chrome,[.15,.2,-.05],[.26,.52,-.05],.004,5);return g}
{const h=homeScene;homeScene=()=>{h();const s=NI_STOPS[3],G=NI.groups.find(q=>q[1]===s.d)?.[0];if(!G)return;const at=G.localToWorld(V(11.08,.51,-2.5));RR.mesh=rrModel(scene);RR.mesh.position.copy(at);RR.mesh.rotation.y=G.rotation.y-PI/2+.25;RR.hand=rrModel(wagon);RR.hand.visible=false
 RR.item={id:'radio',s:3290,name:'报废的收音机',root:RR.mesh,x:at.x,z:at.z,done:()=>(NI.radio||0)>0}}}
{const a0=siteAction;siteAction=dist=>{if(niOn()&&RR.item&&!NI.radio&&dist(RR.item.x,RR.item.z)<2.3){action('E　拿上报废的收音机',()=>{NI.radio=1;say('后盖没了，天线也断了一截，难怪没人要。带回车上看看能不能修。',6);saveCamp()});return true}return a0(dist)}}
function rrRepair(){
 if(CG.on||NI.radio!==1)return;action(null,null);initRadioAudio();for(const a of radioAudio){a.volume=0;const p=a.play();p?.then?.(()=>{a.pause();a.currentTime=0}).catch(()=>{})}
 const night=mode==='rear',s=cgSide([[2,0,4.6],[0,0,2.4]])
 const sheet=()=>{CG.box.querySelector('.sheet').innerHTML='<div class="rrbg"></div><svg class="rrMap" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid meet"><g fill="none" stroke="#2b303c" stroke-width="4" stroke-linejoin="round"><rect x="330" y="190" width="500" height="290" rx="16"/><rect x="365" y="230" width="230" height="170" rx="8"/><path d="M385 240v150M410 240v150M435 240v150M460 240v150M485 240v150M510 240v150M535 240v150M560 240v150M580 240v150" stroke-width="2.4"/><rect x="630" y="235" width="165" height="58" rx="6"/><circle cx="670" cy="365" r="28"/><circle cx="755" cy="365" r="28"/><path d="M670 365l14-18M755 365l-6-22M790 190L900 40M390 190q0-46 40-46h290q40 0 40 46"/></g><g class="p" fill="none" stroke="#c9433c" stroke-width="5" stroke-linecap="round"><path d="M905 45q24 20 6 44"/><path d="M640 440q20-26 44 0t44 0"/><path d="M430 440h80m-40-16v32"/></g><g class="w" font-family="Hand" font-size="31" fill="#2b303c"><text x="925" y="82">天线：用副驾的旧拉线接</text><text x="850" y="452">电源：并到车上，12 伏</text><text x="60" y="452">电容鼓了：换雾灯里的</text></g><g stroke="#c9433c" stroke-width="2.6" fill="none"><path d="M845 442h-110M325 442h95"/></g><text x="60" y="80" font-family="Hand" font-size="44" fill="#2b303c">公路养护队 · 接收机</text><text x="60" y="126" font-family="Hand" font-size="28" fill="#7d6a55">系统比对：发射部分烧毁，接收部分可修</text></svg>'}
 cgPlay([
  {sec:5.2,at:.7,vo:'r1',start:sheet,paper:u=>{CG.box.querySelectorAll('.rrMap .p path,.rrMap .w text').forEach((e,i)=>e.style.opacity=ease((u*6-1-(i%3)*1.1)))}},
  {sec:5,at:.6,vo:'r2',open:1,start(){CG.box.querySelector('.sheet').replaceChildren();RR.hand.visible=true;RR.hand.position.set(.03,.98,1.98);RR.hand.rotation.set(0,PI-.2,0)},pose:t=>poseWork(t,{y:1.10,z:-.50}),late(){PN.lamp.position.copy(wagon.localToWorld(V(-.45*s,1.62,2.25)));PN.lamp.color.set(0xffcf98);PN.lamp.intensity=5},cam:mv([[s*1.75,1.55,3.9],[.02,1.08,2.2],36],[[s*1.45,1.42,3.45],[.02,1.08,2.1],33])}
 ],()=>{RR.hand.visible=false;PN.lamp.intensity=0;NI.radio=2;radioBody.visible=true;say('亮了亮了！',2.5);rrOpen();saveCamp()})
}
{const b=document.createElement('div');b.id='rr';b.hidden=true;b.innerHTML='<p></p><div class="d"><svg viewBox="0 0 1000 110" preserveAspectRatio="none"></svg><i></i><input type="range" min="87" max="104" step="0.1" aria-label="调频"></div><div class="f"><b></b><button type="button">收起</button></div>';document.body.append(b);RR.box=b
 const X=f=>(f-87)/17*1000;let s='';for(let f=87;f<=104;f+=.5){const M=f%1===0;s+='<path d="M'+X(f)+' '+(M?38:52)+'V74" stroke="#2b303c" stroke-width="'+(M?2.6:1.4)+'"/>'+(M&&f%2===1?'<text x="'+Math.min(972,Math.max(20,X(f)))+'" y="28" font-family="Hand" font-size="26" text-anchor="middle" fill="#2b303c">'+f+'</text>':'')}b.querySelector('svg').innerHTML=s
 const i=b.querySelector('input');i.oninput=()=>{RR.f=+i.value;rrTune()};for(const e of ['pointerup','touchend','change'])i.addEventListener(e,()=>rrTune(true));b.querySelector('button').onclick=rrClose
 b.addEventListener('pointerdown',e=>e.stopPropagation())}
const RR_ST=[[88.7,0],[91.3,1]]
function rrTune(g){const i=RR.box.querySelector('i');i.style.left=((RR.f-87)/17*100)+'%';RR.box.querySelector('b').textContent=RR.f.toFixed(1)+' 兆赫';const n=RR_ST.find(s=>abs(s[0]-RR.f)<.36);radioState.on=!!n;if(n){radioState.channel=n[1];radioState.volume=mix(.42,.10,clamp((abs(n[0]-RR.f)-.05)/.3))}RR.on=n?n[1]:-1;if(g)radioPlay(true)}
function rrOpen(){if(NI.radio!==2)return;RR.open=true;RR.box.hidden=false;document.body.classList.add('rron');if(mode!=='drive'){keys={};releasePad()}RR.box.querySelector('input').value=RR.f;rrTune(true);if(!RR.m)RR.text='全是沙沙声。左右转转看。'}
function rrClose(){RR.open=false;RR.box.hidden=true;document.body.classList.remove('rron');if(RR.on<0){radioState.on=false}radioPlay(true);if(RR.done&&!RR.told){RR.told=1;say(niIs('night')?'信号是从北边来的。明天去看看吧。':'信号是从北边来的。去看看吧。',6)}saveCamp()}
function rrTick(dt){
 if(!niOn())return;if(radioBody)radioBody.visible=NI.radio===2&&!CG.on;if(RR.mesh)RR.mesh.visible=!NI.radio&&abs((mode==='walk'?-walkPos.z:d)-NI.SHED)<300;if(NI.radio!==2)$('radioHotspot').hidden=true
 if(NI.radio===1&&!CG.on&&!NI.cg&&(mode==='rear'||mode==='drive')&&speed<.18&&!transfer&&!busy&&!workshopOpen&&!niIs('night','sleep','dawn'))action('E　修那台收音机',rrRepair)
 // the dial is the only light in a car without a lamp
 if(!CG.on&&!niIs('pre')){const on=NI.radio===2&&(RR.open||radioState.on)&&niIs('night')&&!workshopOpen;PN.lamp.intensity=on?1.5:0;if(on){PN.lamp.color.set(0xffb765);PN.lamp.position.copy(wagon.localToWorld(V(.12,1.12,-.48)))}}
 if(ac&&!RR.g){const n=ac.createBufferSource(),f=ac.createBiquadFilter();n.buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const a=n.buffer.getChannelData(0);let k=0;for(let i=0;i<a.length;i++){if(Math.random()<.0009)k=1;k*=.992;a[i]=(Math.random()*2-1)*(.5+k*.6)}f.type='bandpass';f.frequency.value=1900;f.Q.value=.5;RR.g=ac.createGain();RR.g.gain.value=0;n.loop=true;n.connect(f).connect(RR.g).connect(ac.destination);n.start()}
 if(RR.g){const q=min(...RR_ST.map(s=>abs(s[0]-RR.f)));RR.g.gain.setTargetAtTime(RR.open&&!muted?mix(.006,.11,clamp((q-.08)/.5)):0,ac.currentTime,.06)}
 if(!RR.open)return;const a=radioAudio[1]
 if(RR.on===0){RR.m+=dt;RR.text=RR.m<7?'有歌！……没人说话，就一直在放。':'再往右拧一点，好像有人在说话。'}
 else if(RR.on===1){RR.b+=dt;const t=a&&!a.paused&&!radioFailed?a.currentTime:RR.b%32;RR.text=RR.b>33?RR.b<39?'……咦，怎么又从头开始了？':'是录音。一遍一遍地放，那头没有人。':radioBulletins.find(([s,e])=>t>=s&&t<=e)?.[2]||'……';if(RR.b>33){if(!RR.done&&RR.b>39)auVo('r3');if(RR.b>39)RR.done=true}}
 else RR.text=RR.b>33?'别的地方都是沙沙声。':RR.m>3?'又是沙沙声。右边那儿好像有人在说话。':'全是沙沙声。左右转转看。'
 const p=RR.box.querySelector('p');if(p.textContent!==RR.text)p.textContent=RR.text
}
openRadio=(o=>()=>{if(!niOn())return o();if(NI.radio===2)rrOpen();else say(NI.radio===1?'收音机还没修。先停车。':'车上没有收音机。',3)})(openRadio)
{const u=discoveryUpdate;discoveryUpdate=()=>{u();rrTick(min(.1,elapsed))}}
{const p0=niPrompt;niPrompt=()=>{if(RR.open){action(null,null);return}p0()}}
