/* The first day, without a clock on it. The storm is a forecast, not a pursuer: it will rain tonight, from the west, and night falls when she decides
   to stop. What the player decides is what goes into the two free places in the car, and where the car stands. The same rain then makes a different
   night, and a different morning. Nothing is ever lost for good; a bad choice is a damp blanket and something to laugh about. */
const TN={LATE:1040,r:{},big:['lamp','heater','water'],N:{lamp:'灯',heater:'暖风机',water:'接雨水的'}}
const tnGap=()=>mix(1500,930,clamp((journeyMinutes-NI.START)/(TN.LATE-NI.START)))
const tnDay=()=>niOn()&&leg>0&&niIs('road','race'),tnHas=id=>!!(stash[id]||built[id]),tnTook=()=>TN.big.filter(tnHas)
const tnSpot=()=>({1650:'gas',2400:'camp',3290:'hydro'})[NI_STOPS.find(s=>abs(s.d-d)<28)?.d]||'road'
// ---------- two free places
const tnIds=id=>id==='heater'||id==='battery'?['heater','battery']:[id],tnBig=id=>id==='battery'?'heater':id
function tnTake(id){for(const q of tnIds(id)){stash[q]=true;homeParts[q].visible=false}auPlay('book',.4);const n=tnTook().length;say(TN.N[id]+'带上了。'+(n<2?'还剩一个空位。':'两个位置都满了，要换就得放下一样。'),4);SP_ON.sig='';saveCamp()}
function tnDrop(id,x,z){tnIds(id).forEach((q,i)=>{delete built[q];stash[q]=false;homeParts[q+'Installed'].visible=false;const o=homeParts[q],p=plans.find(p=>p.id===q);p.x=x+i*.75;p.z=z;o.position.set(p.x,.03,p.z);o.visible=true;const g=gdItems().find(g=>g.id===q);if(g)g.s=NI_STOPS.reduce((a,s)=>abs(s.d+z)<abs(a+z)?s.d:a,905)});if(id==='heater')utilities.heat=false;if(id==='lamp')homeLight.intensity=0;for(const [b,q] of GD.beams)b.position.set(q.x,b.position.y,q.z);syncUtilities();applyHomeLayout()}
{const s0=salvageAction;salvageAction=dist=>{if(!tnDay())return s0(dist);const p=plans.find(p=>p.id!=='locker'&&!tnHas(p.id)&&dist(p.x,p.z)<1.72);if(!p||!seen)return false;const id=tnBig(p.id);if(!TN.big.includes(id))return s0(dist)
  const T=tnTook();if(T.length<2){action('E　带上'+TN.N[id]+'（占一个位置）',()=>tnTake(id));return true}
  action('E　位置满了，换一样？',()=>niPage('车上就两个空位',[[null,'现在放着：'+T.map(q=>TN.N[q]).join('、')+'。'],[null,TN_WHY[id]]],[...T.map(q=>['放下'+TN.N[q],()=>{const x=p.x,z=p.z;tnDrop(q,x,z);tnTake(id)}]),['不换了',()=>{}]]));return true}
 const g0=gdItems;gdItems=()=>{const L=g0();return tnDay()?L.filter(q=>q.id!=='locker'):L}}
const TN_WHY={lamp:'灯：晚上能写本子，心里踏实。',heater:'暖风机：风再大，车里也是暖的。得先补好窗。',water:'接雨水的：没顶的地方，雨全进罐子，不会往下漏。'}
// what was left behind is not gone: the pump house has room for it, and by then the car has too
function tnMove(){const g=NI.groups.find(g=>g[1]===5050)?.[0];if(!g)return;const at=[[12.9,-3.5],[12.2,-2.2],[12.0,1.0],[13.3,1.2]];let i=0;for(const id of ['lamp','heater','battery','water','locker']){if(tnHas(id))continue;const [x,z]=at[i++%4],o=homeParts[id],p=plans.find(p=>p.id===id),q=gdItems().find(q=>q.id===id);g.add(o);o.position.set(x,.03,z);o.visible=true;g.updateMatrixWorld(true);const w=g.localToWorld(V(x,0,z));p.x=w.x;p.z=w.z;if(q){q.s=5050;for(const [b,k] of GD.beams)if(k===q)b.position.set(w.x,b.position.y,w.z)}}}
// ---------- where to stop
const TN_AT={gas:'加油站',camp:'弃营',hydro:'水文站',road:'路边'}
function tnSay(){const s=tnSpot(),roof=niShed(),w=tnHas('water'),L=[]
 if(s==='gas')L.push(roof?[true,'有顶棚，雨浇不到车上。']:[false,'车还没停到棚子下面。'],[false,'四面没墙，今晚刮西风，会冷。'])
 else if(s==='camp')L.push([true,'树和那辆面包车挡着风，不容易冷。'],[false,'头上没遮的，雨全落在车顶。'])
 else if(s==='hydro')L.push(roof?[true,'有顶也有墙，风雨都进不来。']:[false,'车还没停进棚子里。'],[false,'铁皮顶，下起来会很吵。'],[false,'离河太近，水说不定会涨。'])
 else L.push([false,'没顶也没墙，风雨都得自己扛。'],[null,'不过停哪儿不是停。'])
 if(w)L.push(roof?[null,'顶棚底下接不到雨水。']:[true,'正好接一罐雨水。']);if(!fixed)L.push([false,'后窗还没补。']);const T=TN.big.filter(q=>built[q]&&q!=='water').map(q=>TN.N[q]),un=[...TN.big,'bed'].filter(q=>stash[q]&&!built[q]);if(T.length)L.push([true,'车上有'+T.join('、')+'。']);if(un.length)L.push([null,'有东西还没装上，现在装还来得及。']);return L}
const tnCan=()=>niIs('race')&&!NI.cg&&!CG.on&&speed<.2&&d>700&&(mode==='drive'||mode==='rear')&&!transfer&&!busy&&!workshopOpen&&!SB.v&&!RR.open&&!TN.go&&NI.radio!==1&&!document.body.classList.contains('nicard')&&!$('dialog').open
function tnAsk(){if(!tnCan())return;niPage(TN_AT[tnSpot()]+'，今晚停这儿？',tnSay(),[['就停这儿',tnNight],['再看看',()=>{}]])}
function tnNight(){TN.go=1;saveCamp();TN.cp=JSON.stringify(checkpoint);keys={};action(null,null);cruise=false;const f=$('niFade');f.classList.add('on');f.querySelector('p').textContent='天黑了。雨到了。';niWait(2300,()=>{f.classList.remove('on');TN.go=0;if(!niIs('race'))return;NI.f=d;niNight()})}
{const b=document.createElement('button');b.id='tnBtn';b.type='button';b.hidden=true;b.textContent='今晚停这儿'+(touch?'':'　Y');b.onclick=tnAsk;document.body.append(b);TN.b=b;addEventListener('keydown',e=>{if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&e.key.toLowerCase()==='y'&&tnCan())tnAsk()})
 const u=discoveryUpdate;discoveryUpdate=()=>{u();const h=!tnCan()||hiddenUI;if(b.hidden!==h)b.hidden=h;if(!h)b.classList.toggle('want',tnSpot()!=='road')}}
// ---------- things in the car that belong to a bad night
function tnInit(){const R=TN.g=group(wagon),st=chrome;TN.pot=group(R);{const p=TN.pot;const c=new T.Mesh(new T.CylinderGeometry(.105,.092,.10,20,1,true),new T.MeshStandardMaterial({color:0x8f9a9c,roughness:.45,metalness:.3,side:T.DoubleSide}));c.position.y=.05;p.add(c);cylinder(p,st,0,.006,0,.092,.010,20);cylinder(p,mat(0x5f8796),0,.045,0,.094,.004,20);for(const s of [-1,1])rod(p,mat(0x2b2620),[s*.10,.075,0],[s*.16,.078,0],.011,7)}
 TN.drop=new T.Mesh(new T.SphereGeometry(.011,8,6),new T.MeshBasicMaterial({color:0xcfe6ee}));R.add(TN.drop);TN.roll=group(R);{const g=new T.CylinderGeometry(.052,.052,.86,18,26),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),w=Math.atan2(z,x),e=ease((.43-abs(y))/.05),k=(.55+.45*e)*(1+.13*sin(y*21+w*2)+.10*sin(w*5+y*9));a.setXYZ(i,x*k,y,z*k*.95)}g.computeVertexNormals();const m=new T.Mesh(g,pnCloth(0xa05a48));m.rotation.x=PI/2;m.position.y=.045;m.castShadow=true;TN.roll.add(m);for(const z of [-.22,.20]){const q=new T.Mesh(new T.TorusGeometry(.056,.007,6,16),pnCloth(0xe0c07a));q.position.set(0,.045,z);TN.roll.add(q)}}
 TN.boots=group(R);for(const s of [-1,1]){const b=group(TN.boots,s*.065,0,0);b.rotation.y=s*.12;rounded(b,mat(0x9a5f3e),0,.045,-.03,.085,.075,.24,.03);rounded(b,mat(0xb07248),0,.13,.045,.085,.14,.10,.03);box(b,mat(0x2b2620),0,.008,-.03,.09,.016,.25)}
 TN.flood=new T.Mesh(new T.PlaneGeometry(70,70,1,1),new T.MeshStandardMaterial({color:0x4f6b74,roughness:.22,transparent:true,opacity:.88}));TN.flood.rotation.x=-PI/2;TN.flood.visible=false;TN.flood.position.set(nrX(3290)+22,-.3,-3290);scene.add(TN.flood);tnHide()}
const tnHide=()=>{for(const k of ['pot','drop','roll','boots'])TN[k].visible=false}
{const h=homeScene;homeScene=()=>{h();if(NI.ready&&!TN.g)tnInit()}}
const tnTop=()=>built.bed?.93:.80,tnDripAt=()=>[.26*evM(),tnTop(),.98],tnHole=()=>TN.r.on&&!TN.r.roof&&!built.water
function tnTink(p){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=p?'triangle':'sine';o.frequency.value=p?1500+500*Math.random():210;g.gain.setValueAtTime(p?.045:.07,t);g.gain.exponentialRampToValueAtTime(.0004,t+(p?.22:.08));o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.25)}
{const n0=niNight;niNight=function(){const camp=EV.camp;TN.r={};n0();if(camp)return;const r=TN.r={on:1,spot:tnSpot(),roof:niShed()};NI.spot=r.spot;r.wind=r.spot==='gas'||r.spot==='road';tnHide();if(r.spot==='hydro'){TN.boots.visible=true;TN.boots.position.set(-.18*evM(),.44,.86)}
  say({gas:r.roof?'顶上倒是一滴都没有。就是这风，四面八方地灌。':'棚子就在旁边，我怎么没停进去……',camp:'雨砸在树上，哗哗的。风倒是一点都没有。',hydro:r.roof?'进了棚子，外面的雨一下就远了。':'棚子就在旁边，我怎么没停进去……',road:'行吧，今晚就路边。'}[r.spot],6)}
 const k0=niNightTick;niNightTick=dt=>{k0(dt);const r=TN.r;if(EV.camp||!r.on)return;const t=NI.t,q=(k,at,f)=>{if(t>at&&!r[k]&&!EV.a&&!CG.on&&clock>messageEnd-.5){r[k]=1;f()}}
  if(!r.roof)q('leak',13,()=>{if(built.water){utilities.water=min(8,utilities.water+4);syncUtilities();say('车顶的水顺着槽子，全进罐子了。一滴都没漏进来。',6)}else{TN.dt=0;say('滴答。……车顶有条缝，正好滴在我床上。',6)}})
  if(r.wind){q('gust',30,()=>{auPlay('gale',.22,{rate:.8});say(utilities.heat?'风吹得车直晃。有暖风机，随它吹。':'门缝在漏风，脚都冰了。拿毯子塞一下？',6)});if(r.gust&&!utilities.heat){const l=r.gap?.05:.32;warmth=max(18,warmth-dt*l);BD.w=max(18,BD.w-dt*l)}}
  else if(r.spot==='camp')q('gust',32,()=>say('外面树响得那么厉害，车里一点都不晃。',5))
  else{q('gust',26,()=>say('雨打在铁皮顶上，跟有人在上面倒豆子一样。今晚别想睡踏实了。',6));q('rise',48,()=>say('等一下，水声怎么这么近……涨到车轮边上了。鞋还在地上呢！',6));const y=r.rise?min(.10,TN.flood.position.y+dt*.02):-.02;if(r.rise){TN.flood.visible=true;TN.flood.position.y=max(TN.flood.position.y,-.03)&&y}}
  const hole=tnHole()&&r.leak;if(hole){TN.dt+=dt;const [x,y,z]=tnDripAt(),u=TN.dt%1.5,f=u/.42;TN.drop.visible=f<1;TN.drop.position.set(x,mix(1.50,y+(r.pot?.05:0),f*f),z);if((TN.dn||0)!==Math.floor((TN.dt+1.08)/1.5)){TN.dn=Math.floor((TN.dt+1.08)/1.5);tnTink(r.pot)}}else TN.drop.visible=false}
 const e0=evTick;evTick=function(dt){e0(dt);const r=TN.r;if(evOn()&&r.on)EV.sway*=r.wind?2.6:r.spot==='camp'?.35:.5}}
// ---------- and what she does about it
EV.L.push(
 ['pot',()=>{const [x,y,z]=tnDripAt();return [x,y+.06,z]},()=>tnHole()&&TN.r.leak&&!TN.r.pot?'拿锅接着':'',()=>{const m=evM(),[x,y,z]=tnDripAt();TN.r.pot=1;TN.pot.visible=true;evAct('pot',2.4,[.02*m,1.30,.74],[x,y+.03,z],(t,e,a)=>{const u=ease(t/1.5),p=[mix(.02*m,x,u),mix(1.05,y,u),mix(1.02,z,u)];TN.pot.position.set(...p);const o=ease((t-1.6)/.6)*.14;rfEyes(e,a,[-1,1].map(s=>({p:[p[0]+s*(.125+o),p[1]+.07+o,p[2]-.02],f:[-s*.45,-.1,.9],n:[-s,-.1,.2],c:[.5,.54,.58,.62]})))},()=>{TN.pot.position.set(x,y,z);say('叮，叮，叮。……还挺好听的。',4)})}],
 ['gap',()=>[-.82,.90,.72],()=>TN.r.on&&TN.r.gust&&TN.r.wind&&!TN.r.gap&&!utilities.heat?'塞住门缝':'',()=>{TN.r.gap=1;TN.roll.visible=true;evAct('gap',2.6,[-.22,1.24,1.02],[-.84,.92,.72],(t,e,a)=>{const u=ease(t/1.2),k=t>1.2&&t<2.3?.012*sin(t*11):0,x=mix(-.45,-.795,u)-k,y=mix(1.08,.885,u);TN.roll.position.set(x,y,.72);rfEyes(e,a,[{p:[x+.06,y+.10,.95],f:[-.9,-.25,0],n:[-.3,-1,0],c:[.2,.2,.2,.25]},{p:[x+.06,y+.10,.52],f:[-.9,-.25,0],n:[-.3,-1,0],c:[.2,.2,.2,.25]}])},()=>{TN.roll.position.set(-.795,.885,.72);warmth=min(100,warmth+8);BD.w=min(100,BD.w+8);say('不漏了。就是今晚少盖一层。',4)})}],
 ['lift',()=>[-.18*evM(),.62,.86],()=>TN.r.on&&TN.r.rise&&!TN.r.lift?'把鞋拎上来':'',()=>{const m=evM(),A=[-.18*m,.44,.86],B=[.34*m,tnTop()+.01,.66];TN.r.lift=1;evAct('lift',2.4,[.34*m,1.36,1.46],[.04*m,.76,.78],(t,e,a)=>{const u=ease((t-.5)/1.2),p=A.map((v,i)=>mix(v,B[i],u));p[1]+=.16*sin(u*PI);TN.boots.position.set(...p);const g=ease(t/.5)*(1-ease((t-1.8)/.5)),h=m>0?0:1,L=[null,null];L[h]={p:[p[0],p[1]+.21+(1-g)*.2,p[2]+.05],f:[0,-.9,-.35],n:[0,-.3,1],c:[.6,.64,.68,.72]};rfEyes(e,a,L)},()=>{TN.boots.position.set(...B);say('好险。明天总不能光着脚开车。',4)})}])
{const L=id=>EV.L.find(q=>q[0]===id),b=L('book'),t0=b[2];b[2]=()=>!EV.camp&&TN.r.on&&!(built.lamp&&lampOn)&&!(EV.cook>0)&&!NI.diary?'':t0()}
// ---------- the morning knows all of it
{const s0=niSleep;niSleep=()=>{const was=NI.phase;s0();const r=TN.r;if(EV.camp||!r.on||was!=='night'||NI.phase!=='sleep')return;r.wet=!!r.leak&&tnHole()&&!r.pot||!fixed&&!r.roof;r.cold=r.wind&&!NI.heat;NI.dry=!r.wet;if(r.cold)NI.warm=min(NI.warm,r.gap?48:34);else if(r.spot==='camp'||NI.heat)NI.warm=max(NI.warm,62);else NI.warm=max(NI.warm,54);$('niFade').querySelector('p').textContent=r.wet?'毯子越来越沉。':r.cold?r.gap?'缩成一团，睡一会儿，醒一会儿。':'冷。':r.spot==='hydro'&&r.roof?'吵归吵，还是睡着了。':'……'}
 const d0=niDawn;niDawn=function(){tnHide();const r=TN.r;d0();if(EV.camp||!r.on)return;if(r.spot==='hydro')life.stamina=max(20,life.stamina-14);if(r.spot==='gas')fuel=min(48,fuel+10);if(r.spot==='camp')life.rations=min(20,life.rations+2);r.on=0;tnMove()}}
niCard=function(){const r=TN.r,L=[]
 L.push([null,{gas:r.roof?'睡在加油站的棚子底下。':'睡在加油站，车没停进棚子。',camp:'睡在弃营的树底下。',hydro:r.roof?'睡在水文站的棚子里。':'睡在水文站，车没停进棚子。',road:'睡在路边。'}[r.spot]||'睡在路边。'])
 if(!r.roof)L.push(built.water?[true,'一整晚的雨全进了罐子，满满一罐。']:r.pot?[true,'漏了一条缝，接了半锅水。叮了一晚上。']:r.leak?[false,'车顶漏水，毯子能拧出一盆来。']:[true,'居然没漏。']);if(!fixed)L.push([!!r.roof,r.roof?'窗户还是破的，幸好头上有棚。':'后窗没补，雨全扫进来了。'])
 L.push(NI.heat?[true,'暖风开了一晚上，外面再冷都不关我的事。']:r.wind?r.gap?[null,'风太大，塞了门缝还是冻醒两回。']:[false,'风从门缝灌进来，脚到现在都没知觉。']:[true,r.spot==='camp'?'没有风，裹着毯子就够暖了。':'墙把风挡住了，不冷。'])
 if(r.spot==='hydro')L.push([false,'铁皮顶响了一夜，没怎么睡着。'],r.rise?r.lift?[true,'水涨到车底下，还好鞋拎上来了。']:[false,'水涨进来过，鞋漂到了车尾。']:[null,'水好像涨过，车轮上有印子。'])
 L.push([!!built.lamp,built.lamp?'有灯，像在自己房间里。':'没有灯，一晚上黑漆漆的。'],[!!built.bed,built.bed?'躺平睡的。':'缩在座位上睡的，腿都麻了。'])
 const g={gas:'天亮才看见，收银台底下还有半桶油。',camp:'面包车座位底下翻出两个罐头。',hydro:NI.radio===2?'':'长凳上那台收音机，一开门就能拿到。'}[r.spot];if(g)L.push([true,g])
 L.push([null,'下回：'+(r.wet?'没顶的地方，得把接雨水的装上。':r.wind&&!NI.heat?'刮风的晚上，要么有墙，要么有暖风机。':r.spot==='hydro'?'别离河这么近。':!built.lamp?'得有盏灯。':'就照这样来。')])
 niPage('第三天，夜里',L,[['继续上路',niGo],...(TN.cp?[['回到昨天傍晚，换个过法',tnBack]]:[])])}
function tnBack(){checkpoint=JSON.parse(TN.cp);TN.r={};tnHide();TN.flood.visible=false;resumeCamp();NI.diary='';EV.did={};say('重新想想，今晚停哪儿。',5)}
{const r0=resumeCamp;resumeCamp=()=>{r0();TN.r={};if(TN.pot)tnHide();if(!tnDay())tnMove()};$('continueHome').onclick=()=>resumeCamp()
 const g0=niGo;niGo=function(){const n=['lamp','heater','water'].some(q=>!tnHas(q));g0();if(n)setTimeout(()=>say('工具挪到床底下，又腾出地方了。以后看见什么都能带。',6),6500)}
 const t0=niTick;niTick=dt=>{t0(dt);if(tnDay()&&homeParts.locker)homeParts.locker.visible=false;if(TN.flood?.visible&&!niIs('night','sleep','dawn')&&(abs(d-3290)>150||niIs('race','road')))TN.flood.visible=false}}
// no lamp: the heater's glow, or the watch face held over what she is doing
{const e0=evLight;evLight=function(){e0();const on=evOn()&&TN.r.on&&EV.k>0&&!(built.lamp&&lampOn)&&EV.hw<.05&&(utilities.heat||EV.a);if(on){const U=SK.mat.uniforms,h=!EV.a,p=h?cabinLocal('heater'):V(...EV.a.look);p.y+=h?.12:.22;U.hw.value=h?.62+.05*sin(clock*3):.75;U.hp.value.copy(p);PN.lamp.color.setHex(h?0xff8a3c:0xd8f0dc);PN.lamp.intensity=h?1.0:1.3;PN.lamp.position.copy(wagon.localToWorld(p.clone()));TN.pl=1}else if(TN.pl){TN.pl=0;if(!(EV.hw>.03))PN.lamp.intensity=0}}}
