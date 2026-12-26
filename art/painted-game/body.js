/* Her body, and the watch that tells it. Four readings that do something and are quick to put right: a tin, a bottle, a sleep, the heater (or
   curling up, which is slower and only goes so far). Nothing here kills her. The old teaspoon rules of drive3/life.js stay for its practice modes. */
const BD={cabin:15,out:14,bottles:8,curl:0,curlK:0,w:82,want:false,k:0,idle:0,act:null,hand:1,said:{},nap:0}
const bdSave=()=>({bottles:BD.bottles,cabin:+BD.cabin.toFixed(1)}),bdLoad=o=>{BD.bottles=clamp(Math.floor(o?.bottles??8),0,30);BD.cabin=clamp(o?.cabin??15,-5,30)}
const bdInCar=()=>mode!=='walk',bdNear=()=>bdInCar()||walkPos.distanceTo(wagon.position)<6,bdHeat=()=>34.6+.024*warmth
function bdOut(w){const h=(journeyMinutes/60)%24,day=.5+.5*Math.cos((h-14.5)/24*2*PI);let t=mix(3,15,day);if(NI.phase==='race')t-=7*clamp(1-niGap()/1300);if(niIs('hit','night','sleep'))t-=5;return t-3*w.hail}
cabinTemperature=(o=>()=>niOn()?Math.round(BD.cabin):o())(cabinTemperature)
function bdTick(dt,w,s){
 const moving=lifeMoving(),run=moving&&lifeCanRun()&&(keys.shift||Math.hypot(stickX,stickY)>.88),inCar=s.inCar,asleep=lifeJob?.id==='rest'||BD.nap>0,pre=niIs('pre')
 if(abs(warmth-BD.w)>4)BD.w=warmth // something outside gave or took a lot at once (a wrap, the morning)
 BD.out+=(bdOut(w)-BD.out)*min(1,dt*.4);const leak=!fixed&&inCar&&!s.covered?wetness:0,aim=utilities.heat?24:BD.out+(fixed?6:2)-3*leak;BD.cabin+=(aim-BD.cabin)*(1-Math.exp(-dt*(utilities.heat?.045:.012)))
 if(!inCar&&BD.curl)BD.curl=0;if(BD.curl&&(speed>.3||keys.w||mode==='drive'&&(keys.a||keys.d)))BD.curl=0
 const air=inCar?BD.cabin:BD.out,wet=inCar?22*leak:s.covered?0:70*wetness,aimW=clamp((air-1)*5.2+(BD.curl?24:0)+(asleep&&built.bed?18:0)-wet,4,100)
 BD.w=clamp(BD.w+dt*(clamp((aimW-BD.w)*.012,-.55,.30)+(utilities.heat&&inCar?.75:0)+(BD.curl&&BD.w<62?.16:0)),0,100);if(pre)BD.w=max(BD.w,82);warmth=BD.w
 const slow=asleep?.35:1;if(!pre){life.hunger=max(0,life.hunger-dt*.042*slow*(moving?1.3:1));life.hydration=max(0,life.hydration-dt*.062*slow*(moving?1.35:1))}
 const poor=life.hunger<12||life.hydration<12,cap=poor?45:100;let e=0;if(pre)e=1;else if(run)e=-1.1;else if(moving)e=-.16;else if(asleep)e=built.bed?9:5;else if(inCar&&speed<.2)e=BD.w>40?.22:.04;else e=-.012;life.stamina=clamp(life.stamina+dt*e,0,e>0?max(cap,life.stamina):100)
 life.health=100;life.exposure=0;life.comfort=mix(life.comfort,(BD.w+life.stamina+life.hunger+life.hydration)/4,min(1,dt*.2))
 if(supplies.meal){supplies.meal=false;life.rations=min(20,life.rations+2);BD.bottles=min(30,BD.bottles+2)}
 if(lifeJob){lifeJob.age+=min(dt,.1);if(lifeJob.age>=lifeJob.seconds)finishLifeAction()}
 if(BD.nap>0){BD.nap-=dt;if(BD.nap<=0)bdWake()}
 bdFeel(dt)
}
{const u0=updateLife;updateLife=(dt,w,s)=>{if(!niOn())return u0(dt,w,s);if(mode==='cover')return;bdTick(clamp(dt,0,5),w,s);updateLifeUI();if(FA.ok)faCup()}}
// ---------- what it feels like
{const v=document.createElement('div');v.id='bdVeil';document.body.append(v);BD.veil=v}
function bdFeel(dt){
 const low=(v,a=26)=>clamp((a-v)/a),T0=low(life.stamina,24),H=low(life.hydration,22),F=low(life.hunger,20),C=clamp((38-BD.w)/30),calm=CG.on||niIs('pre','sleep','dawn');BD.cold=C;BD.hand=1-.22*max(C,T0*.7)
 const a=calm?0:.55*T0*(.75+.25*sin(clock*2.1))+.22*F,o=a.toFixed(2);if(BD.vo!==o){BD.vo=o;BD.veil.style.opacity=o}
 const f=calm||H<.02?'':'saturate('+(1-.55*H).toFixed(2)+') contrast('+(1-.12*H).toFixed(2)+')';if(BD.vf!==f){BD.vf=f;$('world').style.filter=f}
 const fr=calm&&!niIs('sleep')?0:C;if(abs(fr-(BD.fr||0))>.02){BD.fr=fr;document.getElementById('niFrost').style.opacity=(fr*.9).toFixed(2)}
 BD.quiet=max(0,(BD.quiet||0)-dt);if(calm||workshopOpen||BD.quiet>0||RR.open)return
 for(const k of ['hunger','hydration','stamina'])life[k]=max(life[k],46);BD.w=max(BD.w,46);warmth=max(warmth,46);fuel=max(fuel,4) // she is never pushed
 for(const [k,v,at] of [['k4',BD.w,36],['k2',life.hydration,27],['k1',life.hunger,27],['k3',life.stamina,20]]){if(v>at+14)BD.said[k]=0;if(v<at&&clock>(BD.said[k]||0)){BD.said[k]=clock+150;BD.quiet=14;think(k);bdShow(true,7);break}}
}
{const c0=camera;camera=function(){c0();if(!niOn()||CG.on)return;const C=BD.cold||0;if(C>.05){cam.rotation.z+=.0035*C*sin(clock*43);cam.rotation.x+=.0025*C*sin(clock*51+1)}BD.curlK+=((BD.curl?1:0)-BD.curlK)*min(1,elapsed*2.6);const k=BD.curlK;if(k>.004&&mode!=='walk'&&!chase&&!cabinResting){cam.position.y-=.20*k;cam.rotation.x-=.16*k;cam.rotation.z+=.10*k+.006*k*sin(clock*1.7)}}}
// ---------- doing something about it
const bdCan=()=>!CG.on&&!busy&&!transfer&&!workshopOpen&&!BD.act&&!(BD.nap>0)&&!document.body.classList.contains('nicard')&&!niIs('pre','sleep','dawn')
function bdEat(){if(!bdCan())return;if(!bdNear()){say('吃的都在车上。',2.5);return}if(life.hunger>97){say('还不饿。',2);return}if(!life.rations){say('罐头吃完了，得再找点。',3);return}BD.act={id:'eat',t:0,s:3.4};bdShow(true,6)}
function bdDrink(){if(!bdCan())return;if(!bdNear()){say('水都在车上。',2.5);return}if(life.hydration>97){say('现在不渴。',2);return}const tank=built.water&&utilities.water>=.3;if(!tank&&!BD.bottles){say(built.water?'水喝完了，等下场雨吧。':'水喝完了。要是有个接雨水的罐子就好了。',4);return}BD.act={id:'drink',t:0,s:2.7,tank};bdShow(true,6)}
function bdFinish(a){
 if(a.id==='eat'){life.rations--;life.hunger=min(100,life.hunger+48);life.stamina=min(100,life.stamina+10)}else{if(a.tank)utilities.water=max(0,utilities.water-.3);else BD.bottles--;life.hydration=min(100,life.hydration+45);life.stamina=min(100,life.stamina+4)}
 const k=a.id==='eat'?'k5':'k6';if(clock>(BD.said[k]||0)){BD.said[k]=clock+240;think(k)}syncUtilities();saveCamp()}
function bdCurl(){if(!bdCan()||!bdInCar())return;if(speed>.3){say('先停车。',2);return}BD.curl=BD.curl?0:1;if(BD.curl&&clock>(BD.said.k8||0)){BD.said.k8=clock+240;think('k8')}bdShow(true,6)}
function bdWarm(){if(!built.heater||!bdInCar())return;if(!utilities.heat){if(!fixed){say('窗户还漏风，先把窗补上，不然白开。',3.5);return}if(utilities.charge<1){say('没电了，开一会儿车就能充上。',3.5);return}}utilities.heat=!utilities.heat;syncUtilities();if(utilities.heat){auPlay('thud',.25,{rate:1.8});if(clock>(BD.said.k9||0)){BD.said.k9=clock+300;setTimeout(()=>utilities.heat&&!CG.on&&think('k9'),5200)}}bdShow(true,6);saveCamp()}
function bdLamp(){if(!built.lamp||!bdInCar())return;lampOn=!lampOn;homeLight.intensity=lampOn?3.2:0;auPlay('thud',.15,{rate:2.4});saveCamp()}
function bdSleep(){
 if(!bdCan()||!bdInCar())return;if(speed>.2){say('先停车再睡。',2);return}if(niIs('night')){niSleep();return}if(niIs('hit')){say('外面这样，睡不着。',2.5);return}if(NI.phase==='race'&&niGap()<420){say('它就在后面，现在不能睡。',3);return}if(life.stamina>92){say('现在不困。',2);return}
 BD.nap=5.2;BD.want=false;keys={};const f=document.getElementById('niFade');f.classList.add('on');f.querySelector('p').textContent=built.bed?'眯一会儿……':'靠着座椅眯一会儿……'}
function bdWake(){BD.nap=0;life.stamina=built.bed?100:max(life.stamina,82);journeyMinutes+=25;if(NI.phase==='race')NI.f+=130;document.getElementById('niFade').classList.remove('on');think('k7');saveCamp()}
{const d0=drive,w0=walk;drive=dt=>{if(BD.nap>0){keys={};speed=0;WD.v=0;action(null,null);return}d0(dt)};walk=dt=>{if(BD.nap>0){keys={};return}w0(dt)}}
// ---------- the watch: raised with T, or by itself when something runs low
const BW={k:0,sig:''}
function bwInit(){
 BW.g=group(scene);BW.h=createHero(BW.g);BW.h.rig.visible=BW.h.head.visible=false;BW.w=group(BW.g)
 // drawn, not modelled: a round case on a strap that bends over the wrist, laid sharp over the picture like the rest of the paper things
 BW.scene=new T.Scene();BW.scene.matrixWorldAutoUpdate=false;const lay=(g,m,o)=>{const q=new T.Mesh(g,m);q.frustumCulled=false;q.matrixAutoUpdate=false;q.renderOrder=o;BW.scene.add(q);return q},tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t},M=t=>new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,side:T.DoubleSide})
 const g=new T.PlaneGeometry(1,1,2,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getY(i)*2.5;p.setXYZ(i,p.getX(i)*.0330*(1-.10*abs(p.getY(i))*2),.0400*sin(a),-.0230+.0310*cos(a))}
 BW.sm=M(tex(bwStrap()));BW.strap=lay(g,BW.sm,1);BW.c=document.createElement('canvas');BW.c.width=BW_W;BW.c.height=BW_H;BW.t=tex(BW.c);BW.face=lay(new T.PlaneGeometry(.0560,.0678),M(BW.t),2)
 const b=BW.b=group(BW.g);cylinder(b,new T.MeshLambertMaterial({color:0x9fc8d6}),0,0,0,.030,.165,14);cylinder(b,mat(0x7fb4c8),0,-.02,0,.0306,.06,14);cylinder(b,mat(0x9fc8d6),0,.094,0,.016,.03,12);const n=BW.n=group(BW.g);cylinder(n,mat(0xb8552f),0,0,0,.040,.088,16);cylinder(n,chrome,0,.045,0,.040,.004,16);cylinder(n,mat(0x7a4a2c),0,.043,0,.036,.004,16);rod(n,chrome,[.012,.045,0],[.050,.125,.02],.0034,6);BW.g.visible=false}
function bwStrap(){const c=document.createElement('canvas');c.width=256;c.height=1280;const x=c.getContext('2d');x.fillStyle='#7b4a2b';x.fillRect(0,0,256,1280)
 let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#3a1f1488');g.addColorStop(.16,'#a5683c88');g.addColorStop(.5,'#8a553088');g.addColorStop(.84,'#a5683c66');g.addColorStop(1,'#3a1f14aa');x.fillStyle=g;x.fillRect(0,0,256,1280)
 const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(77);x.lineCap='round';for(let i=0;i<260;i++){x.strokeStyle=R()<.5?'#3a1f1422':'#e0a06a1c';x.lineWidth=1+3*R();const X=256*R(),Y=1280*R();x.beginPath();x.moveTo(X,Y);x.lineTo(X+26*(R()-.5),Y+14+40*R());x.stroke()}
 for(const Y of [250,300,352,930,985]){x.strokeStyle='#33190f66';x.lineWidth=5;x.beginPath();x.moveTo(20,Y);x.quadraticCurveTo(128,Y+9,236,Y-2);x.stroke();x.strokeStyle='#d9985c55';x.lineWidth=3;x.beginPath();x.moveTo(24,Y+6);x.quadraticCurveTo(128,Y+15,232,Y+4);x.stroke()}
 for(const X of [34,222])for(let Y=8;Y<1280;Y+=34){x.strokeStyle='#2c160d';x.lineWidth=9;x.beginPath();x.moveTo(X,Y+2);x.lineTo(X,Y+20);x.stroke();x.strokeStyle='#ecd9ae';x.lineWidth=6;x.beginPath();x.moveTo(X-1,Y);x.lineTo(X-1,Y+17);x.stroke()}
 x.strokeStyle='#231711';x.lineWidth=13;x.strokeRect(3,-20,250,1320);g=x.createLinearGradient(0,0,0,1280);g.addColorStop(0,'#160d0add');g.addColorStop(.26,'#160d0a00');g.addColorStop(.74,'#160d0a00');g.addColorStop(1,'#160d0aee');x.fillStyle=g;x.fillRect(0,0,256,1280);return c}
// the watch itself: a square steel case he filed out of a gauge housing, one screen, four plain lines
const BW_W=1024,BW_H=1240
function bwCase(){const c=document.createElement('canvas');c.width=BW_W;c.height=BW_H;const x=c.getContext('2d'),ink='#1e1c20',R=(n=>()=>(n=n*16807%2147483647)/2147483647)(31),B=(a,b,w,h,r,f,l)=>{x.beginPath();x.roundRect(a,b,w,h,r);if(l){x.lineWidth=l;x.strokeStyle=f;x.stroke()}else{x.fillStyle=f;x.fill()}}
 const G=(x0,y0,x1,y1,L)=>{const g=x.createLinearGradient(x0,y0,x1,y1);L.forEach((k,i)=>g.addColorStop(i/(L.length-1),k));return g},steel=['#ece6d6','#b9b2a2','#7f7a70','#cbc4b3','#6d6961','#a39d90'];x.lineJoin=x.lineCap='round'
 for(const v of [0,1])for(const h of [250,694]){B(h,v?1120:8,80,112,16,G(h,0,h+80,0,['#6d6961','#e4deCc','#8d877b']));B(h,v?1120:8,80,112,16,ink,9)}
 x.save();x.shadowColor='#0b0708dd';x.shadowBlur=36;x.shadowOffsetY=12;B(74,84,876,1072,150,'#2a2628');x.restore()
 B(940,470,54,132,16,G(940,0,994,0,steel));B(940,470,54,132,16,ink,9);x.lineWidth=5;for(let y=488;y<592;y+=16){x.beginPath();x.moveTo(956,y);x.lineTo(986,y);x.stroke()}
 // his sensor, wired in from the side
 B(22,560,60,150,14,'#39403d');B(22,560,60,150,14,ink,8);x.fillStyle='#7fe0b0';x.beginPath();x.arc(52,600,13,0,7);x.fill();x.lineWidth=4;x.stroke();x.fillStyle='#14181a';x.fillRect(37,636,30,48);x.strokeStyle='#b5502f';x.lineWidth=9;x.beginPath();x.moveTo(52,708);x.quadraticCurveTo(58,800,100,830);x.stroke()
 B(74,84,876,1072,150,G(120,90,900,1150,steel));B(74,84,876,1072,150,ink,11);B(92,102,840,1036,134,'#fff8e477',5)
 for(let i=0;i<26;i++){const a=R()*820+100,b=R()*1020+110;x.strokeStyle=R()<.5?'#3f3a3466':'#fffbe966';x.lineWidth=2+2*R();x.beginPath();x.moveTo(a,b);x.lineTo(a+30*R(),b+8*(R()-.5));x.stroke()}
 for(const [a,b] of [[140,150],[884,150],[140,1090],[884,1090]]){x.fillStyle='#d9d2bf';x.beginPath();x.arc(a,b,19,0,7);x.fill();x.strokeStyle=ink;x.lineWidth=5;x.stroke();x.beginPath();x.moveTo(a-10,b-7);x.lineTo(a+10,b+7);x.stroke()}
 B(136,140,752,960,92,'#4d4a45');B(136,140,752,960,92,ink,8);B(152,156,720,928,78,G(200,160,800,1080,['#13211d','#0b1412','#070d0c']))
 x.fillStyle='#d8d0bb';x.font='30px Hand';x.textAlign='center';x.fillText('W-07',512,1128);return c}
// food, water, strength, warmth: a tin, a drop, a bolt, a thermometer
const BW_G=[['#ffc06a',x=>{x.roundRect(-15,-18,30,36,5);x.moveTo(-15,-8);x.lineTo(15,-8)},['饱','还行','饿了']],['#7fd0ff',x=>{x.moveTo(0,-22);x.bezierCurveTo(6,-8,16,-2,16,8);x.arc(0,8,16,0,PI);x.bezierCurveTo(-16,-2,-6,-8,0,-22)},['不渴','有点干','渴了']],['#a8f08a',x=>{x.moveTo(5,-22);x.lineTo(-13,4);x.lineTo(0,4);x.lineTo(-5,22);x.lineTo(13,-5);x.lineTo(0,-5);x.closePath()},['有劲','还行','累了']],['#ffa07a',x=>{x.moveTo(-6,5);x.lineTo(-6,-15);x.arc(0,-15,6,PI,0);x.lineTo(6,5);x.arc(0,12,10,-.9,PI+.9)},['暖和','有点凉','好冷']]]
const bwLow=v=>v<30?2:v<58?1:0
// V4: 0..100 each; m minutes since midnight; foot: [words, urgent, direction or null]
function bwPaint(c,V4,m,L,hot,foot=['都挺好',0],nav=null){BW.base??=bwCase();const x=c.getContext('2d'),on='#dcf2cf',dim='#8fae9b',W=(t,X,Y,z,k,w=500,al='left',mw)=>{x.fillStyle=x.shadowColor=k;x.shadowBlur=10;x.textAlign=al;x.textBaseline='alphabetic';x.font=w+' '+z+'px GlassHUD,sans-serif';x.fillText(t,X,Y,mw);x.shadowBlur=0}
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,BW_W,BW_H);x.drawImage(BW.base,0,0)
 if(nav)bwNav(x,V4,m,nav,W,hot);else{W(String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m)%60).padStart(2,'0'),206,282,104,on,700);W((BD.out>0?'':'')+Math.round(BD.out)+'°',818,276,72,dim,500,'right')
 V4.forEach((v,i)=>{const [k,ic,w]=BW_G[i],s=bwLow(v),y=332+i*146,K=s===2?(hot?'#ff7a4c':'#e0552f'):k
  if(s===2){x.fillStyle=hot?'#5a1f12':'#3a1710';x.beginPath();x.roundRect(178,y,668,132,22);x.fill()}
  x.save();x.translate(248,y+66);x.scale(1.9,1.9);x.lineWidth=4.6;x.lineJoin=x.lineCap='round';x.strokeStyle=x.shadowColor=K;x.shadowBlur=9;x.beginPath();ic(x);x.stroke();x.restore()
  W(w[s],818,y+88,70,s===2?'#fff0dc':on,700,'right')
  const n=8,f=Math.ceil(v/100*n-.01);for(let j=0;j<n;j++){x.fillStyle=j<f?K:'#22312b';x.shadowColor=K;x.shadowBlur=j<f?9:0;x.beginPath();x.roundRect(318+j*32,y+34,24,64,6);x.fill()}x.shadowBlur=0})
 x.fillStyle=foot[1]?'#ffc25a':'#1c2d27';x.beginPath();x.roundRect(178,930,668,118,22);x.fill();const K=foot[1]?'#1d1408':on
 if(foot[2]!=null){x.save();x.translate(240,989);x.rotate(foot[2]);x.fillStyle=K;x.beginPath();x.moveTo(0,-36);x.lineTo(26,28);x.lineTo(0,12);x.lineTo(-26,28);x.closePath();x.fill();x.restore();x.shadowBlur=0;W(foot[0],292,1011,58,K,700,'left',536)}else W(foot[0],512,1011,60,K,700,'center',630)
 }
 // the glass over it
 x.save();x.beginPath();x.roundRect(152,156,720,928,78);x.clip();const g=x.createLinearGradient(180,160,520,560);g.addColorStop(0,'#ffffff2a');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.moveTo(152,700);x.lineTo(152,156);x.lineTo(660,156);x.closePath();x.fill();x.restore()
 if(L<1){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(18,26,48,'+(1-L)+')';x.beginPath();x.rect(0,0,BW_W,BW_H);x.roundRect(152,156,720,928,78);x.fill('evenodd');x.globalCompositeOperation='source-over'}}
// finding something: the screen turns into a chart with her in it, ahead always up. Road, walls, the car, what the watch hears, and the way there
function bwNav(x,V4,m,N,W,hot){
 const cx=512,cy=640,S=N.S,X=(a,b)=>{const u=a-N.x,v=b-N.z,c=cos(N.h),s=sin(N.h);return [cx+(u*c-v*s)*S,cy+(u*s+v*c)*S]},on='#dcf2cf',go='#ffc25a'
 x.save();x.beginPath();x.roundRect(152,156,720,928,78);x.clip();x.fillStyle='#0c1714';x.fillRect(152,156,720,928)
 // paces: rings every five metres, sweeping out
 x.lineWidth=3;for(let r=5;r<60;r+=5){x.strokeStyle='#1d3a31';x.beginPath();x.arc(cx,cy,r*S,0,7);x.stroke()}
 const P=(L,k,w)=>{x.strokeStyle=k;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();L.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()},rd=[];for(let t=-N.z-50;t<=-N.z+50;t+=5)rd.push(X(wdMid(t),-t));P(rd,'#2f5a4c',8.6*S);P(rd,'#0f211c',7.6*S);x.setLineDash([26,26]);P(rd,'#5d8f7c',5);x.setLineDash([])
 for(const [a,b,c,d2] of N.walls){const q=[X(a,c),X(b,c),X(b,d2),X(a,d2)];x.beginPath();q.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fillStyle='#47806b';x.fill()}
 {const [a,b]=X(N.car[0],N.car[1]);x.save();x.translate(a,b);x.rotate(N.h-N.car[2]);x.fillStyle='#e0b13c';x.strokeStyle='#0c1714';x.lineWidth=6;x.beginPath();x.roundRect(-.9*S,-2.2*S,1.8*S,4.4*S,.4*S);x.fill();x.stroke();x.fillStyle='#0c1714';x.fillRect(-.62*S,-1.2*S,1.24*S,.55*S);x.restore()}
 const T=X(N.tx,N.tz);x.setLineDash([4,24]);x.shadowColor=go;x.shadowBlur=14;P([[cx,cy-30],T],go,11);x.setLineDash([]);x.shadowBlur=0
 for(const [a,b,k] of N.dots){const [u,v]=X(a,b);if(k===1)continue;x.fillStyle=k===2?go:'#7fe0b0';x.beginPath();k===2?x.rect(u-12,v-12,24,24):x.arc(u,v,13,0,7);x.fill()}
 {const [u,v]=T,r=24+16*(.5+.5*sin(clock*5));x.strokeStyle=go;x.lineWidth=6;x.beginPath();x.arc(u,v,r+12,0,7);x.stroke();x.fillStyle=go;x.beginPath();x.arc(u,v-30,22,PI*.85,PI*2.15);x.lineTo(u,v+6);x.closePath();x.fill();x.fillStyle='#0c1714';x.beginPath();x.arc(u,v-32,8,0,7);x.fill()}
 x.fillStyle='#fff';x.shadowColor=on;x.shadowBlur=20;x.beginPath();x.moveTo(cx,cy-38);x.lineTo(cx+27,cy+26);x.lineTo(cx,cy+10);x.lineTo(cx-27,cy+26);x.closePath();x.fill();x.shadowBlur=0
 // herself, kept to one row along the top
 x.fillStyle='#0a1311e8';x.fillRect(152,156,720,112);V4.forEach((v,i)=>{const [k,ic]=BW_G[i],s=bwLow(v),a=402+i*112;x.save();x.translate(a,212);x.scale(1.25,1.25);x.lineWidth=5;x.lineJoin='round';x.strokeStyle=s===2?'#ff6a3c':k;x.beginPath();ic(x);x.stroke();x.restore();x.fillStyle='#22312b';x.fillRect(a+26,190,12,46);x.fillStyle=s===2?'#ff6a3c':k;x.fillRect(a+26,236-46*clamp(v/100),12,46*clamp(v/100))});W(String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m)%60).padStart(2,'0'),196,232,58,on,700)
 // which way, how far, what
 x.fillStyle=go;x.beginPath();x.roundRect(152,848,720,240,0);x.fill();const D=N.D<2.4;x.fillStyle='#1d1408';if(D){x.lineWidth=20;x.strokeStyle='#1d1408';x.beginPath();x.moveTo(214,956);x.lineTo(252,996);x.lineTo(318,912);x.stroke()}else{x.save();x.translate(268,956);x.rotate(N.a);x.beginPath();x.moveTo(0,-76);x.lineTo(62,2);x.lineTo(24,2);x.lineTo(24,70);x.lineTo(-24,70);x.lineTo(-24,2);x.lineTo(-62,2);x.closePath();x.fill();x.restore()}
 x.textAlign='left';x.font='700 92px GlassHUD,sans-serif';x.fillText(D?'就在这儿':Math.round(N.D)+' 米',366,950);x.font='700 50px GlassHUD,sans-serif';x.fillText(N.name.split('（')[0],368,1022,470);x.restore()}
// what the chart needs, or null when there is nothing to look for or she needs seeing to first
function bwFind(V4){if(min(...V4)<22||typeof emNear!=='function'||leg<1&&!niIs('gorge'))return null;const n=emNear();if(!n)return null;const x=walkPos.x,z=walkPos.z,q=gdItems().filter(q=>!q.done()&&Math.hypot(q.x-x,q.z-z)<60),t=q.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);BW.S=mix(BW.S||20,clamp(300/max(9,n.D*1.12),7,30),.25)
 return {x,z,h:head,S:BW.S,tx:t.x,tz:t.z,D:n.D,a:n.a,name:n.name,car:[wagon.position.x,wagon.position.z,wagon.rotation.y],walls:obstacles.filter(([a,b,c,d2])=>a<x+45&&b>x-45&&c<z+45&&d2>z-45),dots:[...q.map(q=>[q.x,q.z,q===t?1:0]),...emPosts().filter(q=>!q.done()).map(q=>[q.x,q.z,2])]}}
// what the last line says: the worst thing first and which button puts it right; else what it hears nearby
function bwFoot(V4){const i=V4.indexOf(min(...V4)),k=touch?'':['2 ','1 ','5 ',built.heater?'4 ':'3 '][i];if(V4[i]<30)return [k+['吃个罐头','喝口水','睡一会儿',built.heater?'开暖风':'缩起来取暖'][i],1];const f=typeof emNear==='function'&&emNear();if(f)return [f.name.split('（')[0]+' '+Math.round(f.D)+'米',0,f.a];if(V4[i]<58)return [['找空吃点东西','记得喝水','歇一会儿','有点冷'][i],0];return ['都挺好',0]}
function bwDial(){const m=journeyMinutes,V4=[life.hunger,life.hydration,life.stamina,BD.w],hot=min(...V4)<30&&sin(clock*6)>0,L=mix(.66,1,daylightAt()),F=bwFoot(V4),N=bwFind(V4),sig=N?'n'+Math.floor(performance.now()/110):V4.map(v=>Math.round(v/2)).join()+Math.floor(m)+L.toFixed(1)+hot+F[0]+(F[2]??0).toFixed(1);if(sig===BW.sig)return;BW.sig=sig;bwPaint(BW.c,V4,m,L,hot,F,N);BW.sm.color.setScalar(mix(.62,1,L));BW.t.needsUpdate=true}
function bwPose(){
 if(!BW.g)return;const show=niOn()&&!CG.on&&!busy&&!workshopOpen&&(BW.k>.01||BD.act)&&!chase&&!cabinResting;BW.g.visible=show;if(!show)return
 const h=BW.h,s=.40,asp=cam.aspect,n=clamp((asp-.6)/.9);BW.g.position.copy(cam.position);BW.g.quaternion.copy(cam.quaternion);BW.g.scale.setScalar(s)
 // left: forearm across, back of the wrist to her eyes
 const k=ease(BW.k),br=.003*sin(clock*1.6),W=V(mix(-.30,-.066*n-.004,k),mix(-.62,-.020,k)+br,mix(-.19,-.142,k)),F=V(.985,.07,-.16).normalize(),N=V(0,.16,1).normalize();h.reach(h.arms[0],V(-.34,-.36,.04),W,frameOf(F,N.clone().multiplyScalar(-1)),V(-.5,-1,.35));h.fingers(h.arms[0],[.72,.78,.82,.88],.55)
 const up=N.clone().addScaledVector(F,-N.dot(F)).normalize(),y=up.clone().cross(F);BW.w.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(F,y,up));BW.w.position.copy(W).addScaledVector(F,.006).addScaledVector(up,.022);BW.w.visible=k>.02
 // right: bottle or tin to the mouth and back
 const a=BD.act;BW.b.visible=!!a&&a.id==='drink';BW.n.visible=!!a&&a.id==='eat';const R=h.arms[1];if(a){const u=a.t/a.s,g=ease(u/.24)*(1-ease((u-.78)/.22)),tip=a.id==='drink'?ease((u-.24)/.16)*(1-ease((u-.70)/.10)):0,bob=a.id==='eat'&&u>.24&&u<.78?.012*sin(a.t*9):0,P=V(mix(.34,.060,g),mix(-.62,-.150,g)+bob+.03*tip,mix(-.20,-.300,g)+.06*tip),o=a.id==='drink'?BW.b:BW.n;o.position.copy(P);o.rotation.set(1.15*tip+.12,0,.16);const D=V(0,1,0).applyEuler(o.rotation);handRound(h,1,V(.28,-.42,.02),P.clone().addScaledVector(D,-.012),D,V(.72,0,.55),{curl:[.52,.56,.60,.66],thumb:.60,k:a.id==='drink'?.040:.050,pole:V(.7,-1,.2)})}else h.reach(R,V(.3,-.8,.5),V(.3,-1.2,.5),new T.Quaternion(),V(1,0,0))
}
{const c0=camera;camera=function(){c0();if(!niOn())return;if(!BW.g)bwInit();const on=(BD.want||BD.idle>0)&&bdShown();BW.k=clamp(BW.k+(on?1:-1)*elapsed*2.4);BD.idle=max(0,BD.idle-elapsed);if(BD.act){const a=BD.act,t0=a.t;a.t+=elapsed;if(t0<a.s*.62&&a.t>=a.s*.62)bdFinish(a);if(a.t>=a.s)BD.act=null}bwPose();bdPanel()}}
// a hand that is up here is not on the wheel as well
{const w0=wheelHands;wheelHands=function(h,...r){w0(h,...r);if(h!==player||!BW.g||mode!=='drive'||chase||CG.on)return;const off=(i,k)=>{if(k<.02)return;const m=h.arms[i],W=m.hand.position.clone(),q=m.hand.quaternion.clone(),s=i?1:-1;W.lerp(V(s*.40,.35,.42),ease(k*1.6));h.reach(m,V(s*.20,.88,.34),W,q,V(s*.4,-1,.3))};off(0,BW.k);if(BD.act){const u=BD.act.t/BD.act.s;off(1,min(1,u*8,(1-u)*8))}}}
{const h0=skHud;skHud=function(){h0();if(!BW.g||!BW.g.visible||BW.k<.02||CG.on)return;bwDial();BW.g.updateMatrixWorld(true);BW.strap.matrixWorld.copy(BW.w.matrixWorld);BW.face.matrixWorld.copy(BW.w.matrixWorld).multiply(new T.Matrix4().makeRotationZ(-.03).setPosition(0,0,.0115));const a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.render(BW.scene,cam);renderer.autoClear=a}}
// ---------- the few things she can do, beside the watch
const bdShown=()=>niOn()&&!niIs('pre','sleep','dawn')&&!CG.on&&!workshopOpen&&mode!=='cover'&&mode!=='intro'&&!busy&&!transfer&&!(BD.nap>0)&&!RR.open&&!document.body.classList.contains('nicard')
function bdShow(on,s=0){if(s)BD.idle=max(BD.idle,s);else BD.want=on}
{const b=document.createElement('button');b.id='bdWatch';b.type='button';b.textContent=touch?'手表':'手表 T';b.onclick=()=>{if(BD.want||BD.idle>0){BD.want=false;BD.idle=0}else BD.want=true};document.body.append(b);const p=document.createElement('div');p.id='bdPanel';p.hidden=true;document.body.append(p);BD.box=p;BD.btn=b;p.addEventListener('pointerdown',e=>e.stopPropagation())
 const B=[['drink',bdDrink],['eat',bdEat],['curl',bdCurl],['heat',bdWarm],['sleep',bdSleep]];BD.bs=B.map(([id,f])=>{const e=document.createElement('button');e.type='button';e.dataset.id=id;e.onclick=()=>{f();if(BD.idle<6)BD.idle=6};p.append(e);return e})
 addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!bdShown()||$('dialog').open||$('cargoDialog').open||/INPUT|TEXTAREA/.test(e.target?.tagName))return;const k=e.key.toLowerCase();if(k==='t')b.click();else if(BW.k>.3&&k>='1'&&k<='5')BD.bs[+k-1].click()},true)}
// tin, drop, bolt, thermometer, filled as far as they are full
const BD_P=['M-14-18h28v36h-28zM-14-9h28','M0-22C6-8 16-2 16 8A16 16 0 0 1-16 8C-16-2-6-8 0-22z','M5-22L-13 4H0L-5 22L13-5H0z','M-6 5V-15A6 6 0 0 1 6-15V5A10 10 0 1 1-6 5z']
function bdPip(i,v){const s=bwLow(v),y=22-44*clamp(v/100);return '<g transform="translate('+(20+i*43)+' 0)"><clipPath id="bdp'+i+'"><path d="M-22 '+y.toFixed(0)+'h44V30h-44z"/></clipPath><path d="'+BD_P[i]+'" fill="'+(s===2?'#c9331f':['#d98a34','#3d86b0','#5c9440','#c8603a'][i])+'" clip-path="url(#bdp'+i+')"/><path d="'+BD_P[i]+'" fill="none" stroke="'+(s===2?'#8f1d10':'#2b303c')+'" stroke-width="3.4" stroke-linejoin="round"/></g>'}
function bdPanel(){
 const s=bdShown();if(BD.btn.hidden===s)BD.btn.hidden=!s;const on=s&&BW.k>.5;if(BD.box.hidden===on)BD.box.hidden=!on;const worst=min(life.hunger,life.hydration,life.stamina,BD.w);BD.btn.classList.toggle('low',worst<30);{const V4=[life.hunger,life.hydration,life.stamina,BD.w],sg=V4.map(v=>Math.round(v/6)).join();if(sg!==BD.bsig){BD.bsig=sg;BD.btn.innerHTML='<svg viewBox="-2 -26 172 52" aria-hidden="true">'+V4.map((v,i)=>bdPip(i,v)).join('')+'</svg><span>手表'+(touch?'':' T')+'</span>'}}if(!on)return
 const tank=built.water&&utilities.water>=.3,car=bdInCar(),T1={drink:tank?'喝水　罐里 '+utilities.water.toFixed(1)+' 升':'喝水　'+BD.bottles+' 瓶',eat:'吃罐头　'+life.rations+' 个',curl:BD.curl?'坐直':'缩起来取暖',heat:utilities.heat?'关暖风':'开暖风',sleep:built.bed?'躺下睡一觉':'靠着睡一会儿'},sig=[Object.values(T1).join(),car,!!built.heater,bdNear(),Math.round(BD.w/2)].join();if(sig===BD.psig)return;BD.psig=sig
 BD.bs.forEach((e,i)=>{const id=e.dataset.id;e.textContent=(touch?'':i+1+'　')+T1[id];e.hidden=id==='heat'&&!built.heater||!car&&id!=='drink'&&id!=='eat';e.disabled=id==='drink'&&!tank&&!BD.bottles||id==='eat'&&!life.rations||!bdNear();const v={drink:life.hydration,eat:life.hunger,curl:BD.w,heat:BD.w,sleep:life.stamina}[id];e.classList.toggle('need',v<30);const g={drink:1,eat:0,curl:3,heat:3,sleep:2}[id];e.insertAdjacentHTML('afterbegin','<svg viewBox="-22 -26 44 52">'+bdPip(g,v).replace(/translate\([^)]*\)/,'translate(0 0)').replaceAll('bdp'+g,'bdq'+i)+'</svg>')})
}

// the same watch in his box, lying on the notebook
{const h=homeScene;homeScene=()=>{h();if(!PN.bk)return;const g=PN.wt=group(PN.bk,.01,.122,.0);g.rotation.set(-PI/2,0,.35);const c=document.createElement('canvas');c.width=BW_W;c.height=BW_H;const go=()=>{BW.base=null;bwPaint(c,[82,88,90,74],1086,1,false);BW.base=null;t.needsUpdate=true},t=new T.CanvasTexture(c),s=new T.CanvasTexture(bwStrap());t.colorSpace=s.colorSpace=T.SRGBColorSpace;t.anisotropy=8;go();document.fonts?.load('700 40px GlassHUD','0123456789:').then(go).catch(()=>{});const S=mesh(g,new T.PlaneGeometry(.034,.215),new T.MeshLambertMaterial({map:s}),0,0,.001);S.castShadow=false;const q=mesh(g,new T.PlaneGeometry(.095,.115),new T.MeshLambertMaterial({map:t,transparent:true}),0,0,.006);q.castShadow=false}}
