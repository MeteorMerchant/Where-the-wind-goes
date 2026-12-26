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
 const g=new T.PlaneGeometry(1,1,2,28),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getY(i)*2.5;p.setXYZ(i,p.getX(i)*.0265*(1-.10*abs(p.getY(i))*2),.0400*sin(a),-.0230+.0310*cos(a))}
 BW.sm=M(tex(bwStrap()));BW.strap=lay(g,BW.sm,1);BW.c=document.createElement('canvas');BW.c.width=BW.c.height=1024;BW.t=tex(BW.c);BW.face=lay(new T.PlaneGeometry(.0670,.0670),M(BW.t),2)
 const b=BW.b=group(BW.g);cylinder(b,new T.MeshLambertMaterial({color:0x9fc8d6}),0,0,0,.030,.165,14);cylinder(b,mat(0x7fb4c8),0,-.02,0,.0306,.06,14);cylinder(b,mat(0x9fc8d6),0,.094,0,.016,.03,12);const n=BW.n=group(BW.g);cylinder(n,mat(0xb8552f),0,0,0,.040,.088,16);cylinder(n,chrome,0,.045,0,.040,.004,16);cylinder(n,mat(0x7a4a2c),0,.043,0,.036,.004,16);rod(n,chrome,[.012,.045,0],[.050,.125,.02],.0034,6);BW.g.visible=false}
function bwStrap(){const c=document.createElement('canvas');c.width=256;c.height=1280;const x=c.getContext('2d');x.fillStyle='#7b4a2b';x.fillRect(0,0,256,1280)
 let g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'#3a1f1488');g.addColorStop(.16,'#a5683c88');g.addColorStop(.5,'#8a553088');g.addColorStop(.84,'#a5683c66');g.addColorStop(1,'#3a1f14aa');x.fillStyle=g;x.fillRect(0,0,256,1280)
 const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(77);x.lineCap='round';for(let i=0;i<260;i++){x.strokeStyle=R()<.5?'#3a1f1422':'#e0a06a1c';x.lineWidth=1+3*R();const X=256*R(),Y=1280*R();x.beginPath();x.moveTo(X,Y);x.lineTo(X+26*(R()-.5),Y+14+40*R());x.stroke()}
 for(const Y of [250,300,352,930,985]){x.strokeStyle='#33190f66';x.lineWidth=5;x.beginPath();x.moveTo(20,Y);x.quadraticCurveTo(128,Y+9,236,Y-2);x.stroke();x.strokeStyle='#d9985c55';x.lineWidth=3;x.beginPath();x.moveTo(24,Y+6);x.quadraticCurveTo(128,Y+15,232,Y+4);x.stroke()}
 for(const X of [34,222])for(let Y=8;Y<1280;Y+=34){x.strokeStyle='#2c160d';x.lineWidth=9;x.beginPath();x.moveTo(X,Y+2);x.lineTo(X,Y+20);x.stroke();x.strokeStyle='#ecd9ae';x.lineWidth=6;x.beginPath();x.moveTo(X-1,Y);x.lineTo(X-1,Y+17);x.stroke()}
 x.strokeStyle='#231711';x.lineWidth=13;x.strokeRect(3,-20,250,1320);g=x.createLinearGradient(0,0,0,1280);g.addColorStop(0,'#160d0add');g.addColorStop(.26,'#160d0a00');g.addColorStop(.74,'#160d0a00');g.addColorStop(1,'#160d0aee');x.fillStyle=g;x.fillRect(0,0,256,1280);return c}
// everything on the watch that does not move
function bwCase(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),ink='#231f22',C=(r,f,w)=>{x.beginPath();x.arc(512,512,r,0,7);if(w){x.lineWidth=w;x.strokeStyle=f;x.stroke()}else{x.fillStyle=f;x.fill()}},R=(n=>()=>(n=n*16807%2147483647)/2147483647)(31)
 x.lineJoin=x.lineCap='round';x.save();x.shadowColor='#0d0908cc';x.shadowBlur=46;x.shadowOffsetX=10;x.shadowOffsetY=16;C(392,'#2a2322');x.restore()
 const steel=(x0,y0,x1,y1)=>{const g=x.createLinearGradient(x0,y0,x1,y1);[[0,'#f6efdc'],[.22,'#c9c1ae'],[.45,'#8d8779'],[.62,'#d9d2bf'],[.82,'#77726a'],[1,'#a9a292']].forEach(q=>g.addColorStop(...q));return g}
 for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){x.beginPath();x.moveTo(512+a*120,512+b*350);x.lineTo(512+a*132,512+b*436);x.quadraticCurveTo(512+a*138,512+b*452,512+a*160,512+b*449);x.lineTo(512+a*194,512+b*438);x.quadraticCurveTo(512+a*210,512+b*430,512+a*218,512+b*404);x.lineTo(512+a*268,512+b*250);x.closePath();x.fillStyle=steel(300,512+b*340,700,512+b*480);x.fill();x.strokeStyle=ink;x.lineWidth=9;x.stroke();x.strokeStyle='#fff6df99';x.lineWidth=5;x.beginPath();x.moveTo(512+a*146,512+b*386);x.lineTo(512+a*152,512+b*432);x.stroke()}
 x.fillStyle=steel(890,460,950,570);x.beginPath();x.roundRect(884,462,62,100,14);x.fill();x.strokeStyle=ink;x.lineWidth=9;x.stroke();x.lineWidth=5;for(let y=478;y<556;y+=15){x.beginPath();x.moveTo(906,y);x.lineTo(938,y);x.stroke()}
 C(388,steel(230,190,800,840));C(388,ink,10);C(371,'#fff8e4aa',4);C(346,'#5d584f',5)
 {const g=x.createLinearGradient(780,820,250,210);[[0,'#efe7d2'],[.4,'#9b9484'],[.7,'#cfc7b3'],[1,'#6f6a60']].forEach(q=>g.addColorStop(...q));C(330,g,26)}C(316,ink,7)
 for(let i=0;i<9;i++){const a=R()*6.3,r=352+30*R();x.strokeStyle=R()<.5?'#4a453e88':'#fffbe988';x.lineWidth=2;x.beginPath();x.arc(512,512,r,a,a+.05+.14*R());x.stroke()}
 for(const a of [.785,2.356,3.927,5.498]){const X=512+359*Math.cos(a),Y=512+359*sin(a);x.fillStyle='#d9d2bf';x.beginPath();x.arc(X,Y,15,0,7);x.fill();x.strokeStyle=ink;x.lineWidth=4;x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(X-9*Math.cos(a+.6),Y-9*sin(a+.6));x.lineTo(X+9*Math.cos(a+.6),Y+9*sin(a+.6));x.stroke()}
 // what he added on the other side: a sensor window and its lead going under the back
 x.fillStyle='#3a3f3c';x.beginPath();x.roundRect(76,452,64,120,12);x.fill();x.strokeStyle=ink;x.lineWidth=8;x.stroke();x.fillStyle='#7fe0b0';x.beginPath();x.arc(108,488,13,0,7);x.fill();x.lineWidth=4;x.stroke();x.fillStyle='#171a1c';x.fillRect(92,522,32,30);x.strokeStyle='#b5502f';x.lineWidth=9;x.beginPath();x.moveTo(108,570);x.quadraticCurveTo(118,640,164,664);x.stroke()
 {const g=x.createRadialGradient(512,470,30,512,512,313);g.addColorStop(0,'#15231f');g.addColorStop(.7,'#0c1514');g.addColorStop(1,'#050908');C(313,g)}
 x.save();x.beginPath();x.arc(512,512,310,0,7);x.clip();x.strokeStyle='#7fe0b00c';x.lineWidth=2;for(let y=200;y<830;y+=7){x.beginPath();x.moveTo(190,y);x.lineTo(840,y);x.stroke()}x.restore()
 for(let i=0;i<60;i++){const a=i*PI/30,l=i%5?8:18;x.strokeStyle=i%5?'#5d7a6b':'#dcf2cf';x.lineWidth=i%5?3:6;x.beginPath();x.moveTo(512+222*sin(a),512-222*Math.cos(a));x.lineTo(512+(222-l)*sin(a),512-(222-l)*Math.cos(a));x.stroke()}
 return c}
// food, water, strength, warmth: a tin, a drop, a bolt, a thermometer
const BW_G=[['#ffb35a',x=>{x.roundRect(-15,-18,30,36,5);x.moveTo(-15,-8);x.lineTo(15,-8)}],['#7fd0ff',x=>{x.moveTo(0,-22);x.bezierCurveTo(6,-8,16,-2,16,8);x.arc(0,8,16,0,PI);x.bezierCurveTo(-16,-2,-6,-8,0,-22)}],['#a8f08a',x=>{x.moveTo(5,-22);x.lineTo(-13,4);x.lineTo(0,4);x.lineTo(-5,22);x.lineTo(13,-5);x.lineTo(0,-5);x.closePath()}],['#ff8f6a',x=>{x.moveTo(-6,5);x.lineTo(-6,-15);x.arc(0,-15,6,PI,0);x.lineTo(6,5);x.arc(0,12,10,-.9,PI+.9)}]]
// V4: 0..100 each; m minutes since midnight
function bwPaint(c,V4,m,L,hot){BW.base??=bwCase();const x=c.getContext('2d'),P=(a,r)=>[512+r*Math.cos(a),512+r*sin(a)];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,1024,1024);x.drawImage(BW.base,0,0);x.lineCap='butt'
 const on='#dcf2cf',dim='#8fae9b',W=(t,X,Y,z,k,w=500,g=12)=>{x.fillStyle=x.shadowColor=k;x.shadowBlur=g;x.textAlign='center';x.textBaseline='alphabetic';x.font=w+' '+z+'px GlassHUD,sans-serif';x.fillText(t,X,Y);x.shadowBlur=0}
 BW_G.forEach(([k,ic],i)=>{const v=V4[i],low=v<27,K=low?(hot?'#ff5a3a':'#a8341f'):k,a0=-PI/2+i*PI/2+.10,w=(PI/2-.20)/12,n=Math.ceil(v/100*12-.01);for(let j=0;j<12;j++){const f=j<n;x.strokeStyle=f?K:'#24332d';x.shadowColor=K;x.shadowBlur=f?16:0;x.lineWidth=46;x.beginPath();x.arc(512,512,268,a0+j*w,a0+(j+.76)*w);x.stroke()}x.shadowBlur=0
  const [X,Y]=P(a0+w*6,158);x.save();x.translate(X,Y-14);x.scale(1.05,1.05);x.lineWidth=5.5;x.lineJoin=x.lineCap='round';x.strokeStyle=x.shadowColor=K;x.shadowBlur=12;x.beginPath();ic(x);x.stroke();x.restore();W(Math.round(v),X,Y+44,34,low?K:on,700)})
 const hh=String(Math.floor(m/60)%24).padStart(2,'0'),mm=String(Math.floor(m)%60).padStart(2,'0');W(hh+':'+mm,512,540,84,on,700,18);W('W-07',512,452,24,dim)
 // the minute runs round as a bead of light; the old hands are gone
 {const a=(m%60)/60*2*PI-PI/2,[X,Y]=P(a,205);x.fillStyle=x.shadowColor=on;x.shadowBlur=18;x.beginPath();x.arc(X,Y,9,0,7);x.fill();x.shadowBlur=0}
 // the glass over it: one soft window, one scratch from before her time
 x.save();x.beginPath();x.arc(512,512,313,0,7);x.clip();let g=x.createLinearGradient(270,250,560,560);g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.moveTo(190,560);x.lineTo(190,190);x.lineTo(640,190);x.quadraticCurveTo(360,300,300,640);x.closePath();x.fill();x.strokeStyle='#ffffff77';x.lineWidth=3;x.beginPath();x.moveTo(590,640);x.lineTo(668,592);x.lineTo(700,584);x.stroke();g=x.createRadialGradient(512,512,250,512,512,316);g.addColorStop(0,'#2b1d1000');g.addColorStop(1,'#00000088');x.fillStyle=g;x.fillRect(190,190,650,650);x.restore()
 if(L<1){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(18,26,48,'+(1-L)+')';x.beginPath();x.rect(0,0,1024,1024);x.arc(512,512,313,0,2*PI,true);x.fill('evenodd');x.globalCompositeOperation='source-over'}}
function bwDial(){const m=journeyMinutes,V4=[life.hunger,life.hydration,life.stamina,BD.w],hot=min(...V4)<27&&sin(clock*6)>0,L=mix(.66,1,daylightAt()),sig=V4.map(v=>Math.round(v)).join()+Math.floor(m)+L.toFixed(1)+hot;if(sig===BW.sig)return;BW.sig=sig;bwPaint(BW.c,V4,m,L,hot);BW.sm.color.setScalar(mix(.62,1,L));BW.t.needsUpdate=true}
function bwPose(){
 if(!BW.g)return;const show=niOn()&&!CG.on&&!busy&&!workshopOpen&&(BW.k>.01||BD.act)&&!chase&&!cabinResting;BW.g.visible=show;if(!show)return
 const h=BW.h,s=.40,asp=cam.aspect,n=clamp((asp-.6)/.9);BW.g.position.copy(cam.position);BW.g.quaternion.copy(cam.quaternion);BW.g.scale.setScalar(s)
 // left: forearm across, back of the wrist to her eyes
 const k=ease(BW.k),br=.003*sin(clock*1.6),W=V(mix(-.30,-.075*n-.015,k),mix(-.62,-.026,k)+br,mix(-.19,-.200,k)),F=V(.93,.26,-.18).normalize(),N=V(-.05,.30,1).normalize();h.reach(h.arms[0],V(-.34,-.36,.04),W,frameOf(F,N.clone().multiplyScalar(-1)),V(-.5,-1,.35));h.fingers(h.arms[0],[.34,.40,.46,.52],.35)
 const up=N.clone().addScaledVector(F,-N.dot(F)).normalize(),y=up.clone().cross(F);BW.w.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(F,y,up));BW.w.position.copy(W).addScaledVector(F,.006).addScaledVector(up,.022);BW.w.visible=k>.02
 // right: bottle or tin to the mouth and back
 const a=BD.act;BW.b.visible=!!a&&a.id==='drink';BW.n.visible=!!a&&a.id==='eat';const R=h.arms[1];if(a){const u=a.t/a.s,g=ease(u/.24)*(1-ease((u-.78)/.22)),tip=a.id==='drink'?ease((u-.24)/.16)*(1-ease((u-.70)/.10)):0,bob=a.id==='eat'&&u>.24&&u<.78?.012*sin(a.t*9):0,P=V(mix(.34,.060,g),mix(-.62,-.150,g)+bob+.03*tip,mix(-.20,-.300,g)+.06*tip),o=a.id==='drink'?BW.b:BW.n;o.position.copy(P);o.rotation.set(1.15*tip+.12,0,.16);const D=V(0,1,0).applyEuler(o.rotation);handRound(h,1,V(.28,-.42,.02),P.clone().addScaledVector(D,-.012),D,V(.72,0,.55),{curl:[.52,.56,.60,.66],thumb:.60,k:a.id==='drink'?.040:.050,pole:V(.7,-1,.2)})}else h.reach(R,V(.3,-.8,.5),V(.3,-1.2,.5),new T.Quaternion(),V(1,0,0))
}
{const c0=camera;camera=function(){c0();if(!niOn())return;if(!BW.g)bwInit();const on=(BD.want||BD.idle>0)&&bdShown();BW.k=clamp(BW.k+(on?1:-1)*elapsed*2.4);BD.idle=max(0,BD.idle-elapsed);if(BD.act){const a=BD.act,t0=a.t;a.t+=elapsed;if(t0<a.s*.62&&a.t>=a.s*.62)bdFinish(a);if(a.t>=a.s)BD.act=null}bwPose();bdPanel()}}
// a hand that is up here is not on the wheel as well
{const w0=wheelHands;wheelHands=function(h,...r){w0(h,...r);if(h!==player||!BW.g||mode!=='drive'||chase||CG.on)return;const off=(i,k)=>{if(k<.02)return;const m=h.arms[i],W=m.hand.position.clone(),q=m.hand.quaternion.clone(),s=i?1:-1;W.lerp(V(s*.40,.35,.42),ease(k*1.6));h.reach(m,V(s*.20,.88,.34),W,q,V(s*.4,-1,.3))};off(0,BW.k);if(BD.act){const u=BD.act.t/BD.act.s;off(1,min(1,u*8,(1-u)*8))}}}
{const h0=skHud;skHud=function(){h0();if(!BW.g||!BW.g.visible||BW.k<.02||CG.on)return;bwDial();BW.g.updateMatrixWorld(true);BW.strap.matrixWorld.copy(BW.w.matrixWorld);BW.face.matrixWorld.copy(BW.w.matrixWorld).multiply(new T.Matrix4().makeRotationZ(PI/2-1.32).setPosition(0,0,.0115));const a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.render(BW.scene,cam);renderer.autoClear=a}}
// ---------- the few things she can do, beside the watch
const bdShown=()=>niOn()&&!niIs('pre','sleep','dawn')&&!CG.on&&!workshopOpen&&mode!=='cover'&&mode!=='intro'&&!busy&&!transfer&&!(BD.nap>0)&&!RR.open&&!document.body.classList.contains('nicard')
function bdShow(on,s=0){if(s)BD.idle=max(BD.idle,s);else BD.want=on}
{const b=document.createElement('button');b.id='bdWatch';b.type='button';b.textContent=touch?'手表':'手表 T';b.onclick=()=>{if(BD.want||BD.idle>0){BD.want=false;BD.idle=0}else BD.want=true};document.body.append(b);const p=document.createElement('div');p.id='bdPanel';p.hidden=true;document.body.append(p);BD.box=p;BD.btn=b;p.addEventListener('pointerdown',e=>e.stopPropagation())
 const B=[['drink',bdDrink],['eat',bdEat],['curl',bdCurl],['heat',bdWarm],['sleep',bdSleep]];BD.bs=B.map(([id,f])=>{const e=document.createElement('button');e.type='button';e.dataset.id=id;e.onclick=()=>{f();if(BD.idle<6)BD.idle=6};p.append(e);return e})
 addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||!bdShown()||$('dialog').open||$('cargoDialog').open||/INPUT|TEXTAREA/.test(e.target?.tagName))return;const k=e.key.toLowerCase();if(k==='t')b.click();else if(BW.k>.3&&k>='1'&&k<='5')BD.bs[+k-1].click()},true)}
function bdPanel(){
 const s=bdShown();if(BD.btn.hidden===s)BD.btn.hidden=!s;const on=s&&BW.k>.5;if(BD.box.hidden===on)BD.box.hidden=!on;const worst=min(life.hunger,life.hydration,life.stamina,BD.w);BD.btn.classList.toggle('low',worst<27);if(!on)return
 const tank=built.water&&utilities.water>=.3,car=bdInCar(),T1={drink:tank?'喝水　罐里 '+utilities.water.toFixed(1)+' 升':'喝水　'+BD.bottles+' 瓶',eat:'吃罐头　'+life.rations+' 个',curl:BD.curl?'坐直':'缩起来取暖',heat:utilities.heat?'关暖风':'开暖风',sleep:built.bed?'躺下睡一觉':'靠着睡一会儿'},sig=[Object.values(T1).join(),car,!!built.heater,bdNear(),Math.round(BD.w/2)].join();if(sig===BD.psig)return;BD.psig=sig
 BD.bs.forEach((e,i)=>{const id=e.dataset.id;e.textContent=(touch?'':i+1+'　')+T1[id];e.hidden=id==='heat'&&!built.heater||!car&&id!=='drink'&&id!=='eat';e.disabled=id==='drink'&&!tank&&!BD.bottles||id==='eat'&&!life.rations||!bdNear();const v={drink:life.hydration,eat:life.hunger,curl:BD.w,heat:BD.w,sleep:life.stamina}[id];e.classList.toggle('need',v<30)})
}

// the same watch in his box, lying on the notebook
{const h=homeScene;homeScene=()=>{h();if(!PN.bk)return;const g=PN.wt=group(PN.bk,.01,.122,.0);g.rotation.set(-PI/2,0,.35);const c=document.createElement('canvas');c.width=c.height=1024;const go=()=>{BW.base=null;bwPaint(c,[82,88,90,74],1086,1,false);BW.base=null;t.needsUpdate=true},t=new T.CanvasTexture(c),s=new T.CanvasTexture(bwStrap());t.colorSpace=s.colorSpace=T.SRGBColorSpace;t.anisotropy=8;go();document.fonts?.load('700 40px GlassHUD','0123456789:').then(go).catch(()=>{});const S=mesh(g,new T.PlaneGeometry(.034,.215),new T.MeshLambertMaterial({map:s}),0,0,.001);S.castShadow=false;const q=mesh(g,new T.PlaneGeometry(.115,.115),new T.MeshLambertMaterial({map:t,transparent:true}),0,0,.006);q.castShadow=false}}
