/* The first day, without a clock on it. The storm is a forecast, not a pursuer: it will rain tonight, from the west, and night falls when she decides
   to stop. What the player decides is what goes into the two free places in the car, and where the car stands. The same rain then makes a different
   night, and a different morning. Nothing is ever lost for good; a bad choice is a damp blanket and something to laugh about. */
const TN={LATE:1050,r:{},big:['lamp','heater','water'],N:{lamp:'灯',heater:'暖风机',water:'接雨水的'}}
// the front keeps her company: it closes in within the first minutes, hangs just behind, falls back a little when she drives and comes over her when she stops
const tnGap=()=>{const u=d-205,v=speed,to=u<50?1500:mix(1300,170+70*sin(d/150)+v*6-(v<.3?80:0),ease((u-50)/380));TN.gp??=1500;TN.gp+=clamp(to-TN.gp,-30*elapsed,14*elapsed);return max(115,TN.gp)}
const tnRain=g=>clamp((1150-g)/420)*(.08+.80*Math.exp(-max(0,g-100)/330))
// showers of the days after: a stretch of road that has rain on it
const tnShower=()=>{const t=mode==='walk'?-walkPos.z:d,q=(a,b)=>ease((t-a)/90)*ease((b-t)/90);return niIs('after','end')?q(3420,3960)*.42:niIs('gorge')&&!EV.camp?max(q(4480,4900)*.55,q(5390,5760)*.40):0}
const tnDay=()=>niOn()&&leg>0&&niIs('road','race'),tnHas=id=>!!(stash[id]||built[id]),tnTook=()=>TN.big.filter(tnHas)
const tnSpot=()=>({1650:'gas',2400:'camp',3290:'hydro'})[NI_STOPS.find(s=>abs(s.d-d)<28)?.d]||'road'
// ---------- two free places
const tnIds=id=>id==='heater'||id==='battery'?['heater','battery']:[id],tnBig=id=>id==='battery'?'heater':id
function tnTake(id){for(const q of tnIds(id)){stash[q]=true;homeParts[q].visible=false}auPlay('book',.4);say(TN.N[id]+'带上了。',3);SP_ON.sig='';saveCamp()}
{const s0=salvageAction;salvageAction=dist=>{if(!niOn())return s0(dist);const p=plans.find(p=>!tnHas(p.id)&&dist(p.x,p.z)<1.72);if(!p||!seen)return false;const id=tnBig(p.id);if(!TN.big.includes(id))return s0(dist);action('E　带上'+TN.N[id],()=>tnTake(id));return true}}
// what was left behind is not gone: the pump house has room for it, and by then the car has too
function tnMove(){const g=NI.groups.find(g=>g[1]===5050)?.[0];if(!g)return;const at=[[12.9,-3.5],[12.2,-2.2],[12.0,1.0],[13.3,1.2]];let i=0;for(const id of ['lamp','heater','battery','water','locker']){if(tnHas(id))continue;const [x,z]=at[i++%4],o=homeParts[id],p=plans.find(p=>p.id===id),q=gdItems().find(q=>q.id===id);g.add(o);o.position.set(x,.03,z);o.visible=true;g.updateMatrixWorld(true);const w=g.localToWorld(V(x,0,z));p.x=w.x;p.z=w.z;if(q){q.s=5050;for(const [b,k] of GD.beams)if(k===q)b.position.set(w.x,b.position.y,w.z)}}}
// ---------- where to stop
const TN_AT={gas:'加油站',camp:'弃营',hydro:'水文站',road:'路边'}
function tnSay(){const s=tnSpot(),roof=niShed();return [[null,{gas:roof?'头上有顶棚，雨浇不着。四面敞着，能听见风。':'旁边就是棚子，也可以再往里停一点。',camp:'树围了一圈，很安静。雨会直接落在车顶上。',hydro:roof?'有顶有墙，旁边就是河，能听见水声。':'旁边就是棚子，也可以再往里停一点。',road:'路边。开阔，能看见很远。'}[s]],[null,'今晚有雨。车里都收拾好了。']]}
const tnCan=()=>niIs('race')&&!NI.cg&&!CG.on&&speed<.2&&d>700&&(mode==='drive'||mode==='rear')&&!transfer&&!busy&&!workshopOpen&&!SB.v&&!RR.open&&!TN.go&&NI.radio!==1&&!document.body.classList.contains('nicard')&&!$('dialog').open
function tnAsk(){if(!tnCan())return;niPage(TN_AT[tnSpot()]+'，今晚停这儿？',tnSay(),[['就停这儿',tnNight],['再看看',()=>{}]])}
function tnNight(){TN.go=1;saveCamp();keys={};action(null,null);cruise=false;const f=$('niFade');f.classList.add('on');f.querySelector('p').textContent='天黑了。雨到了。';niWait(2300,()=>{f.classList.remove('on');TN.go=0;if(!niIs('race'))return;NI.f=d;niNight()})}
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
  say({gas:r.roof?'顶上倒是一滴都没有。就是这风，四面八方地灌。':'雨点打在车顶上，好听。',camp:'雨砸在树上，哗哗的。风倒是一点都没有。',hydro:r.roof?'进了棚子，外面的雨一下就远了。':'雨点打在车顶上，好听。',road:'今晚就在路边。四周什么都没有，也挺好。'}[r.spot],6)}
 const k0=niNightTick;niNightTick=dt=>{k0(dt);const r=TN.r;if(EV.camp||!r.on)return;const t=NI.t,q=(k,at,f)=>{if(t>at&&!r[k]&&!EV.a&&!CG.on&&clock>messageEnd-.5){r[k]=1;f()}}
  if(!r.roof)q('leak',13,()=>{if(built.water){utilities.water=min(8,utilities.water+4);syncUtilities();say('车顶的水顺着槽子，全进罐子了。一滴都没漏进来。',6)}else{TN.dt=0;say('滴答。……车顶有条缝，正好滴在我床上。',6)}})
  if(r.wind){q('gust',30,()=>{auPlay('gale',.22,{rate:.8});say(utilities.heat?'风吹得车直晃。有暖风机，随它吹。':'门缝里有一点风。拿毯子塞一下就更暖和了。',6)});}
  else if(r.spot==='camp')q('gust',32,()=>say('外面树响得那么厉害，车里一点都不晃。',5))
  else{q('gust',26,()=>say('雨打在铁皮顶上，跟有人在上面倒豆子一样。听着还挺催眠的。',6));q('rise',48,()=>say('等一下，水声怎么这么近……涨到车轮边上了。鞋还在地上呢！',6));const y=r.rise?min(.10,TN.flood.position.y+dt*.02):-.02;if(r.rise){TN.flood.visible=true;TN.flood.position.y=max(TN.flood.position.y,-.03)&&y}}
  const hole=tnHole()&&r.leak;if(hole){TN.dt+=dt;const [x,y,z]=tnDripAt(),u=TN.dt%1.5,f=u/.42;TN.drop.visible=f<1;TN.drop.position.set(x,mix(1.50,y+(r.pot?.05:0),f*f),z);if((TN.dn||0)!==Math.floor((TN.dt+1.08)/1.5)){TN.dn=Math.floor((TN.dt+1.08)/1.5);tnTink(r.pot)}}else TN.drop.visible=false}
 const e0=evTick;evTick=function(dt){e0(dt);const r=TN.r;if(evOn()&&r.on)EV.sway*=r.wind?2.6:r.spot==='camp'?.35:.5}}
// ---------- and what she does about it
EV.L.push(
 ['pot',()=>{const [x,y,z]=tnDripAt();return [x,y+.06,z]},()=>tnHole()&&TN.r.leak&&!TN.r.pot?'拿锅接着':'',()=>{const m=evM(),[x,y,z]=tnDripAt();TN.r.pot=1;TN.pot.visible=true;evAct('pot',2.4,[.02*m,1.30,.74],[x,y+.03,z],(t,e,a)=>{const u=ease(t/1.5),p=[mix(.02*m,x,u),mix(1.05,y,u),mix(1.02,z,u)];TN.pot.position.set(...p);const o=ease((t-1.6)/.6)*.14;rfEyes(e,a,[-1,1].map(s=>({p:[p[0]+s*(.125+o),p[1]+.07+o,p[2]-.02],f:[-s*.45,-.1,.9],n:[-s,-.1,.2],c:[.5,.54,.58,.62]})))},()=>{TN.pot.position.set(x,y,z);say('叮，叮，叮。……还挺好听的。',4)})}],
 ['gap',()=>[-.82,.90,.72],()=>TN.r.on&&TN.r.gust&&TN.r.wind&&!TN.r.gap&&!utilities.heat?'塞住门缝':'',()=>{TN.r.gap=1;TN.roll.visible=true;evAct('gap',2.6,[-.22,1.24,1.02],[-.84,.92,.72],(t,e,a)=>{const u=ease(t/1.2),k=t>1.2&&t<2.3?.012*sin(t*11):0,x=mix(-.45,-.795,u)-k,y=mix(1.08,.885,u);TN.roll.position.set(x,y,.72);rfEyes(e,a,[{p:[x+.06,y+.10,.95],f:[-.9,-.25,0],n:[-.3,-1,0],c:[.2,.2,.2,.25]},{p:[x+.06,y+.10,.52],f:[-.9,-.25,0],n:[-.3,-1,0],c:[.2,.2,.2,.25]}])},()=>{TN.roll.position.set(-.795,.885,.72);warmth=min(100,warmth+8);BD.w=min(100,BD.w+8);say('不漏了。这下暖和了。',4)})}],
 ['lift',()=>[-.18*evM(),.62,.86],()=>TN.r.on&&TN.r.rise&&!TN.r.lift?'把鞋拎上来':'',()=>{const m=evM(),A=[-.18*m,.44,.86],B=[.34*m,tnTop()+.01,.66];TN.r.lift=1;evAct('lift',2.4,[.34*m,1.36,1.46],[.04*m,.76,.78],(t,e,a)=>{const u=ease((t-.5)/1.2),p=A.map((v,i)=>mix(v,B[i],u));p[1]+=.16*sin(u*PI);TN.boots.position.set(...p);const g=ease(t/.5)*(1-ease((t-1.8)/.5)),h=m>0?0:1,L=[null,null];L[h]={p:[p[0],p[1]+.21+(1-g)*.2,p[2]+.05],f:[0,-.9,-.35],n:[0,-.3,1],c:[.6,.64,.68,.72]};rfEyes(e,a,L)},()=>{TN.boots.position.set(...B);say('好险。明天总不能光着脚开车。',4)})}])
{const L=id=>EV.L.find(q=>q[0]===id),b=L('book'),t0=b[2];b[2]=()=>!EV.camp&&TN.r.on&&!(built.lamp&&lampOn)&&!(EV.cook>0)&&!NI.diary?'':t0()}
// ---------- the morning knows all of it
{const s0=niSleep;niSleep=()=>{const was=NI.phase;s0();const r=TN.r;if(EV.camp||!r.on||was!=='night'||NI.phase!=='sleep')return;NI.dry=true;NI.warm=max(NI.warm,62);$('niFade').querySelector('p').textContent='听着雨，睡着了。'}
 const d0=niDawn;niDawn=function(){tnHide();const r=TN.r;d0();if(EV.camp||!r.on)return;if(r.spot==='gas')fuel=min(48,fuel+10);if(r.spot==='camp')life.rations=min(20,life.rations+2);r.on=0;tnMove()}}
niCard=function(){const r=TN.r,L=[[null,{gas:'睡在加油站的棚子底下。风声很大，车里很稳。',camp:'睡在弃营的树底下。一夜都很安静。',hydro:'睡在水文站的棚子里，听了一夜的雨和河水。',road:'睡在路边。醒来的时候，整片原野都是我的。'}[r.spot]||'睡得很好。']]
 if(!r.roof&&built.water)L.push([true,'雨水接了满满一罐。']);if(r.pot)L.push([true,'车顶漏了一条缝，拿锅接着，叮叮当当响了一晚上。']);if(r.gap)L.push([true,'门缝塞上毯子，一点风都没有了。']);if(r.rise)L.push([null,r.lift?'水涨到车底下又退了。鞋在床上陪我睡了一晚。':'水涨到车底下又退了，鞋漂到了车尾，像条小船。'])
 if(NI.heat)L.push([true,'暖风开了一晚上，外面再冷都不关我的事。']);if(built.lamp)L.push([true,'有灯，像在自己房间里一样。']);if(built.bed)L.push([true,'躺平睡的，一觉到天亮。'])
 const g={gas:'天亮才看见，收银台底下还有半桶油。',camp:'面包车座位底下翻出两个罐头。',hydro:NI.radio===2?'':'长凳上那台收音机，一开门就能拿到。'}[r.spot];if(g)L.push([null,g]);niPage('第三天，夜里',L,[['继续上路',niGo]])}
{const r0=resumeCamp;resumeCamp=()=>{r0();TN.r={};TN.gp=undefined;if(TN.pot)tnHide();if(!tnDay())tnMove()};$('continueHome').onclick=()=>resumeCamp()
 const t0=niTick;niTick=dt=>{t0(dt);if(TN.flood?.visible&&!niIs('night','sleep','dawn')&&(abs(d-3290)>150||niIs('race','road')))TN.flood.visible=false}}
// no lamp: the heater's glow, or the watch face held over what she is doing
{const e0=evLight;evLight=function(){e0();const on=evOn()&&TN.r.on&&EV.k>0&&!(built.lamp&&lampOn)&&EV.hw<.05&&(utilities.heat||EV.a);if(on){const U=SK.mat.uniforms,h=!EV.a,p=h?cabinLocal('heater'):V(...EV.a.look);p.y+=h?.12:.22;U.hw.value=h?.62+.05*sin(clock*3):.75;U.hp.value.copy(p);PN.lamp.color.setHex(h?0xff8a3c:0xd8f0dc);PN.lamp.intensity=h?1.0:1.3;PN.lamp.position.copy(wagon.localToWorld(p.clone()));TN.pl=1}else if(TN.pl){TN.pl=0;if(!(EV.hw>.03))PN.lamp.intensity=0}}}
