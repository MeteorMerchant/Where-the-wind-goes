/* Driving is most of the game, so it has to be good by itself. The weight of the car is in wild.js (force builds up, springs and dampers, a wheel that
   turns in and unwinds); here is what she sees and hears of it: her head moves with the car and looks into the bend, the readings clear off the
   glass once she is rolling, the window goes down, and the engine, tyres, puddles, wind and grandfather's tape fill the road (art/score/road.py). */
const RD={hud:1,t:0,show:0,win:0,w:0,look:0,sx:0,sz:0,fv:0,rev:1,load:0,mus:0,rest:0,seam:0}
// ---------- readings: there when something changes, gone when nothing does
function rdHud(){return 1} // they stay; only the names over the road clear off
function rdTick(dt){
 const dr=mode==='drive'&&!CG.on&&!transfer,v=speed,near=niOn()&&NI_STOPS.some(s=>niOpen(s)&&s.d-d>0&&s.d-d<170)
 if(!dr||v<1.5||WD.av&&WD.av.cue||near||fuel<6||QU.keep||abs(v-(RD.v0??v))>5||niIs('hit')){RD.t=0;RD.v0=v}else RD.t+=dt
 const on=RD.t<3||performance.now()<QU.until;RD.hud=clamp(RD.hud+(on?2.2:-.7)*dt);GD.box.style.opacity=mode==='drive'&&!CG.on?RD.hud.toFixed(2):''
 RD.fv=mix(RD.fv,dr&&!chase?ease((v-2.5)/7):0,1-Math.exp(-dt*1.1));const lat=dr?WD.lat||0:0,k=1-Math.exp(-dt*4.5);RD.look=mix(RD.look,dr&&abs(head)<.3?clamp(WD.steer*2.1*clamp(v/7),-.17,.17):0,1-Math.exp(-dt*2.6));RD.sx=mix(RD.sx,clamp(lat*.0062,-.030,.030),k);RD.sz=mix(RD.sz,dr?clamp((WD.a||0)*.0062,-.035,.022):0,k)
 if(dr&&wetness>.15)for(const l of roadHeadlights)l.intensity=max(l.intensity,11*clamp(wetness*2))
 if(RD.win&&(wetness>.15||niIs('night','sleep')))RD.win=0;RD.w=mix(RD.w,RD.win,1-Math.exp(-dt*3.2));if(RD.w<.002)RD.w=0
 if(RD.g===undefined){RD.g=[];wagon.traverse(m=>{if(m.name==='glass-front-side--1')RD.g.push([m,m.position.y])})}for(const [m,y] of RD.g){m.position.y=y-.62*RD.w;m.visible=RD.w<.93}
 rdSound(dt);rdMusic(dt)}
{const c0=camera;camera=function(){c0();if(mode!=='drive'||transfer||SB.v||workshopOpen||busy)return;const e=RD.fv
  if(chase){cam.fov+=5*ease(speed/17);cam.updateProjectionMatrix();return}
  if(abs(head)<.5){const y=wagon.rotation.y,o=V(RD.sx,.012*e,-.25*e+RD.sz).applyAxisAngle(V(0,1,0),y);cam.position.add(o);cam.rotation.x+=.094*e;cam.rotation.y+=RD.look;cam.rotation.z-=RD.look*.10;if(cam.aspect>1)cam.fov+=-11.5*e+3*ease((speed-8)/10);cam.updateProjectionMatrix()}}
 const u=discoveryUpdate;discoveryUpdate=()=>{u();rdTick(min(.08,elapsed))}}
// ---------- the window beside her
function rdWin(){if(!niOn()||niIs('pre')||mode!=='drive'&&mode!=='rear')return;if(!RD.win&&wetness>.15){say('下着雨呢。',2);return}RD.win=RD.win?0:1;rdWhirr();if(RD.win&&!RD.told){RD.told=1;setTimeout(()=>RD.win&&!CG.on&&think('rd_win'),2600)}buttons()}
addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='z'&&mode==='drive'&&!CG.on&&!workshopOpen&&!$('dialog').open&&!document.body.classList.contains('nicard')&&!SB.v)rdWin()})
{const b0=buttons;buttons=function(){b0();if(mode==='drive'&&niOn()&&!niIs('pre')){const b=document.createElement('button');b.id='rdWinB';b.textContent=(RD.win?'关窗':'开窗')+(touch?'':' Z');b.onclick=rdWin;$('action').insertBefore(b,$('home')||null)}}}
function rdWhirr(){if(!ac||muted)return;const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(96,t+.15);o.frequency.setValueAtTime(92,t+1);o.frequency.linearRampToValueAtTime(60,t+1.15);f.frequency.value=520;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.08);g.gain.setValueAtTime(.05,t+1);g.gain.linearRampToValueAtTime(0,t+1.2);o.connect(f).connect(g).connect(ac.destination);o.start(t);o.stop(t+1.25)}
// ---------- the sound of it
function rdLoop(n){const b=auGet(n);if(!b)return null;const L=b.length,q=Math.floor(b.sampleRate*.09),x=Math.floor(b.sampleRate*.25),N=L-2*q-x,o=ac.createBuffer(b.numberOfChannels,N,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const s=b.getChannelData(c),y=o.getChannelData(c);for(let i=0;i<N;i++){const k=i<x?i/x:1;y[i]=i<x?s[q+i]*Math.sqrt(k)+s[q+N+i]*Math.sqrt(1-k):s[q+i]}}return o} // cut inside the encoder's padding, ends folded over
function rdSound(dt){
 if(!ac)return;if(!RD.a){const names=['eng0','eng1','tyre','gravel','air','wash'];if(!names.map(auGet).every(Boolean))return;const m=ac.createGain();m.gain.value=1.5;const f=RD.f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1200;m.connect(ac.destination);f.connect(m);RD.m=m;RD.a={};for(const n of names){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=rdLoop(n);s.loop=true;g.gain.value=0;s.connect(g).connect(n==='air'?m:f);s.start();RD.a[n]={s,g}}}
 const A=RD.a,t=ac.currentTime,v=speed,on=!muted&&!document.hidden&&mode!=='cover'&&!workshopOpen&&!CG.on&&niOn()&&!niIs('pre'),car=mode==='drive',S=(n,g,r)=>{A[n].g.gain.setTargetAtTime(on?g:0,t,.10);if(r)A[n].s.playbackRate.setTargetAtTime(r,t,.07)}
 const gate=[5.3,11.4,16.8,24],lo=[0,3.4,8.6,14],i=clamp(gearNo-1,0,3),r=1+(i?.42:.0)+(i?.85:1.35)*clamp((v-lo[i])/(gate[i]-lo[i])),sh=shift>0?sin(PI*shift):0
 RD.load=mix(RD.load,car&&(WD.a||0)>.25?clamp((WD.a||0)/2.4):0,1-Math.exp(-dt*5));if(on&&car&&wetness>.12&&!shelterState().covered){const w=Math.floor(clock*(4+wetness*4)/PI);if(w!==RD.wp){RD.wp=w;rdSwish(w%2)}}RD.rev=mix(RD.rev,(car?r:1)*(1-.16*sh),1-Math.exp(-dt*(shift>0?7:9)));const run=car&&!held_()?1:0,l=RD.load*(1-.75*sh)
 S('eng0',run*(.15+.05*clamp(v/12))*(1-.55*l),RD.rev);S('eng1',run*(.045+.20*l),RD.rev)
 const off=abs(wagon.position.x-wdMid(d)),grass=clamp((off-4.2)/.9)*(niShed()?0:1),dep=GO.dep||0,wet=max(clamp(wetness*1.4),(RL.wet?.value||0)*.55),u=car?clamp(v/19):0
 S('tyre',.34*Math.pow(u,1.1)*(1-grass),.72+.55*u);S('gravel',grass*.42*clamp(v/6)+(1-grass)*.045*clamp(v/9),.8+.4*u);S('air',Math.pow(u,1.5)*mix(.17,.58,RD.w)+RD.w*.035,.82+.36*u);S('wash',(1-grass)*wet*.30*clamp(v/11)+clamp(dep*3)*.5*clamp(v/2.5),.8+.4*u)
 RD.f.frequency.setTargetAtTime(chase||!car?5200:mix(1150,3600,RD.w),t,.2)
 // joints in the concrete: front wheels, back wheels
 if(on&&car&&v>2.5&&!grass){const q=Math.floor(d/11.5);if(q!==RD.seam){RD.seam=q;const g=.030+.045*clamp(v/12);rdKnock(0,g);rdKnock(2.8/v,g*.8)}}
 if(on&&car&&abs(WD.hv||0)>.34&&clock-(RD.bt||0)>.45){RD.bt=clock;auPlay('thud',min(.30,abs(WD.hv)*.32),{rate:.72+.2*Math.random()})}
 // birds, when there is anything to hear them through
 const out=mode==='walk'||RD.w>.5;if(on&&out&&daylightAt()>.45&&wetness<.08&&v<13&&clock>(RD.bird??=clock+3)){RD.bird=clock+3.5+8*Math.random();rdBird()}}
const held_=()=>niIs('night','sleep','dawn')
{const u0=updateAudio;updateAudio=function(){u0();if(!ac||!RD.a||!niOn())return;gain.gain.setTargetAtTime(0,ac.currentTime,.05);if(mode==='drive')wind.gain.setTargetAtTime(muted||document.hidden?0:.010+wetness*(shelterState().covered?.02:.10),ac.currentTime,.25)}}
function rdKnock(at,g){const t=ac.currentTime+at,o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(118,t);o.frequency.exponentialRampToValueAtTime(58,t+.06);h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(g,t+.004);h.gain.exponentialRampToValueAtTime(.0004,t+.085);o.connect(h).connect(ac.destination);o.start(t);o.stop(t+.1)}
function rdSwish(b){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;n.buffer=RD.nb??=(()=>{const q=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate),a=q.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return q})();f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(b?520:640,t);f.frequency.linearRampToValueAtTime(b?760:430,t+.3);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.030,t+.10);g.gain.linearRampToValueAtTime(0,t+.34);n.connect(f).connect(g).connect(ac.destination);n.start(t)}
function rdBird(){const n=2+Math.floor(4*Math.random()),f0=2300+1900*Math.random(),p=ac.createStereoPanner?.();if(p){p.pan.value=Math.random()*1.6-.8;p.connect(ac.destination)}const up=Math.random()<.5?1.22:.84,gap=.10+.10*Math.random();for(let i=0;i<n;i++){const t=ac.currentTime+i*gap,o=ac.createOscillator(),g=ac.createGain(),f=f0*(1+.05*Math.random());o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*up,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.011,t+.012);g.gain.exponentialRampToValueAtTime(.0002,t+.09);o.connect(g).connect(p||ac.destination);o.start(t);o.stop(t+.1)}}
// ---------- the tape: it comes in once the car has been rolling for a while, and leaves her the quiet between
function rdMusic(dt){
 if(!ac)return;const ok=niIs('road','race','after','end','gorge')&&!CG.on&&!NI.cg&&!radioState.on&&!RR.open&&!muted;RD.rest=max(0,RD.rest-dt)
 if(AU.name==='road'){RD.mt+=dt;RD.still=speed<.5&&mode!=='drive'?(RD.still||0)+dt:0;if(!ok||RD.mt>121||RD.still>25){if(RD.mt>121)RD.rest=55;else RD.rest=12;auFade(ok?5:1.5);RD.roll=0}return}
 RD.roll=ok&&mode==='drive'&&speed>5?(RD.roll||0)+dt:max(0,(RD.roll||0)-dt*2);if(RD.roll>9&&!RD.rest&&!AU.name){auGet('road');if(AU.buf.get('road')){auMusic('road',false,.30);RD.mt=0;if(!NI.line.tape&&clock>messageEnd){NI.line.tape=1;setTimeout(()=>!CG.on&&think('rd_tape'),1800)}}}}
// ---------- her arms are set last of all, where her eyes really are this frame; and no pair of arms is left behind by whoever used it
{const p0=paintFrame;paintFrame=function(){if(BW.g&&niOn()&&!CG.on)bwPose();if(!CG.on&&mode==='walk'&&!workshopOpen&&!busy){for(const h of [cabinHero,player,CG.hero])if(h)for(const o of [h.armRig,h.rig,h.head])if(o&&(h!==player||o===h.armRig))o.visible=false}else if(mode==='drive'&&!CG.on&&!workshopOpen&&!busy&&cabinHero&&!cabinTween)cabinHero.armRig.visible=false;p0()}}
