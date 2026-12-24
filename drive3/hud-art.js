/* Three in-car displays and one FM receiver, see art/hud-concepts/README.md.
   A = matte paper display, B = mechanical dial + ribbons + small paper display, C = combiner glass + paper strip.
   Only reads the state that instruments.js, weather.js and roadlife.js already keep. If the art cannot be decoded, the
   existing display and radio stay as they are. Everything shown is a mesh in the car; there is no DOM overlay. */
const HA={ok:false,error:null,style:'A',lang:'zh',group:null,dev:{},screens:{},fits:{},alert:0,needle:-2.1,portrait:null,paints:0,lamp:{value:new T.Color(0,0,0)}}
const HA_POSE={ // wagon space: x, y, z, pitch, yaw. Landscape first, then the swung-over place for portrait screens
 A:[[.066,.975,-.565,-.22,-.05],[-.41,1.125,-.97,-.06,0]],B:[[.070,.975,-.565,-.22,-.05],[-.41,1.125,-.97,-.06,0]],
 C:[[-.41,1.062,-.985,.34,0],[-.41,1.062,-.985,.34,0]],strip:[[.066,.944,-.575,-.30,-.05],[-.41,1.375,-.72,.16,0]],FM:[[.045,.785,-.545,-.04,0],[.045,.785,-.545,-.04,0]]}
const HA_INK='#1f2a26'
const HA_WORDS={
 zh:{day:n=>[n+'日',String(n)],sky:{calm:'晴',building:'转阴',shower:'阵雨',downpour:'大雨',hail:'冰雹',clearing:'转晴'},under:['已在棚下','棚下'],cover:['请进棚避雨','避雨'],fuel:v=>['燃油低 '+v+'%','燃油低'],car:v=>['车况差 '+v+'%','车况差'],cold:v=>['车内过冷 '+v+'°','过冷 '+v+'°','过冷'],power:v=>['电量低 '+v+'%','电量低'],off:['关机 · 按红键开机','按红键开机'],fail:['无信号 · 重按红键','无信号'],on:['接收中'],stations:[['88.7 原野慢拍','88.7'],['91.3 应急联播','91.3']],volume:'音量',site:n=>[n,n.replace(/^(西原|白草坡|旧)/,''),'避雨棚']},
 en:{day:n=>['Day '+n,'D'+n,String(n)],sky:{calm:['Clear'],building:['Clouding','Cloudy'],shower:['Shower','Rain'],downpour:['Heavy rain','Storm'],hail:['Hail'],clearing:['Clearing','Fair']},under:['Under cover','Covered'],cover:['TAKE COVER','COVER'],fuel:v=>['LOW FUEL '+v+'%','FUEL '+v+'%','FUEL'],car:v=>['REPAIR CAR '+v+'%','REPAIR '+v+'%','REPAIR','FIX'],cold:v=>['CABIN COLD '+v+'°','COLD '+v+'°','COLD'],power:v=>['BATTERY LOW '+v+'%','BATTERY '+v+'%','BATTERY','BATT'],off:['OFF · press red key','OFF'],fail:['No signal · press red','No signal'],on:['Receiving'],stations:[['88.7 Open Road','88.7 Lo-fi','88.7'],['91.3 Emergency','91.3 Alert','91.3']],volume:'VOL',site:n=>[{'西原落石棚':'West rockfall shed','白草坡路边避雨棚':'White Grass shelter','白草坡维修间':'White Grass garage','旧风塔棚':'Old mast shed','水文站棚':'Gauging hut'}[n]||'Shelter','Shelter']}}
const HA_SUBS_EN=['This is the Route Seven relay.','East shelter has no power and its pump has stopped. We need sealed drinking water and dry blankets.','If your car runs, close the windows and save the battery. If you can spare it, share your shelter.','The roadside shelter at White Grass is still open. Slow down before the bend. Stay warm. You are not alone.']

/* ---- state, once, for all three ---- */
function haState(){
 const w=forecast(weatherAge),has=f=>typeof f==='function',time=has(typeof journeyTime==='undefined'?0:journeyTime)?journeyTime():null,goal=has(typeof shelterGoal==='undefined'?0:shelterGoal)?shelterGoal():null
 const s={speed:Math.round(speed*3.6),gear:gearNo,fuel:Math.round(fuel/45*100),car:Math.round(integrity),temp:Math.round(mix(3,22,warmth/100)),power:Math.round(utilities.charge),key:w.key||'calm',sky:w.label,day:time?time.day:null,clock:time?time.label.slice(-5):null,goal,wet:w.rain>.2||w.hail>.1,light:typeof daylightAt==='function'?daylightAt():1,alerts:[]}
 if(goal&&s.wet&&!goal.covered)s.alerts.push('cover')
 if(s.fuel<18)s.alerts.push('fuel');if(s.car<40)s.alerts.push('car');if(s.temp<8)s.alerts.push('cold');if(s.power<15)s.alerts.push('power')
 s.alert=s.alerts.length?s.alerts[Math.floor(clock/4)%s.alerts.length]:null
 return s
}
const haSky=(s,L)=>HA.lang==='zh'?[s.sky,L.sky[s.key]]:L.sky[s.key]
const haMetres=v=>v>=9950?Math.round(v/1000)+' km':v>=995?(v/1000).toFixed(1)+' km':Math.ceil(v)+' m'
const haAlert=(s,L)=>s.alert==='cover'?L.cover:s.alert==='car'?L.car(s.car):s.alert==='fuel'?L.fuel(s.fuel):s.alert==='cold'?L.cold(s.temp):L.power(s.power)

/* ---- lettering: a wording is chosen by its measured width; glyphs are never squeezed or cut ---- */
const haFont=(px)=>'700 '+px+'px "PingFang SC","Noto Sans SC","Noto Sans CJK SC","Microsoft YaHei",system-ui,sans-serif'
function haText(c,id,options,x,y,max,px,min=px*.86,align='left',color=c.canvas.ink,may=false){
 let pick=null
 for(const size of [px,(px+min)/2,min]){c.font=haFont(size);for(const t of [].concat(options)){const w=c.measureText(t).width;if(w<=max){pick={t,size,w};break}}if(pick)break}
 HA.fits[c.canvas.name+'.'+id]=pick?{text:pick.t,px:pick.size,width:pick.w,max}:{text:[].concat(options).at(-1),px:0,width:0,max,[may?'omitted':'missing']:true}
 if(!pick)return 0
 c.fillStyle=color;c.textAlign='left';c.textBaseline='middle';const m=c.measureText('国0'),off=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
 c.fillText(pick.t,align==='right'?x+max-pick.w:align==='center'?x+(max-pick.w)/2:x,y+off);return pick.w
}
/* icons in a box of size n around x (left), y (middle); all carry their meaning by shape */
function haIcon(c,k,x,y,n,color=c.canvas.ink,back=c.canvas.paper){
 c.save();c.translate(x,y-n/2);c.scale(n/24,n/24);c.fillStyle=c.strokeStyle=color;c.lineWidth=2.6;c.lineCap=c.lineJoin='round';const P=(...p)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q))},O=(x,y,r,a=0,b=7)=>{c.beginPath();c.arc(x,y,r,a,b)}
 const cloud=dy=>{O(8,12+dy,4.6);c.fill();O(14,9.4+dy,6);c.fill();O(18.6,13+dy,3.8);c.fill();c.fillRect(8,12+dy,11,4.7)}
 if(k==='fuel'){c.fillRect(3,3,11,19);c.fillStyle=back;c.fillRect(5.6,5.8,5.8,5);P([14,12],[17,12],[17,18],[20.5,18],[20.5,8],[17,4.5]);c.stroke()}
 else if(k==='car'){P([1.5,17],[1.5,12],[5,11],[8,6],[17,6],[20,11],[22.5,12],[22.5,17]);c.fill();c.fillStyle=back;P([8,10.6],[9.6,8],[15.4,8],[17,10.6]);c.fill();c.fillStyle=color;O(6.6,17.4,3.1);c.fill();O(17.4,17.4,3.1);c.fill()}
 else if(k==='cold'){c.lineWidth=6.5;P([12,4.5],[12,17]);c.stroke();O(12,18,5.2);c.fill();c.strokeStyle=back;c.lineWidth=1.8;P([12,5],[12,11]);c.stroke()}
 else if(k==='power'){c.fillRect(2,7,18,12);c.fillRect(20,10.5,2.6,5);c.fillStyle=back;P([12.5,8],[7,13.8],[10.8,13.8],[9.6,18],[15,12],[11.4,12]);c.fill()}
 else if(k==='warn'){P([12,2.2],[23,21.5],[1,21.5]);c.closePath();c.fill();c.fillStyle=back;c.fillRect(10.6,8.5,2.8,6.6);c.fillRect(10.6,16.8,2.8,2.8)}
 else if(k==='calm'){O(12,12,5);c.fill();for(let i=0;i<8;i++){const a=i*PI/4;P([12+8*cos(a),12+8*sin(a)],[12+10.4*cos(a),12+10.4*sin(a)]);c.stroke()}}
 else if(k==='building')cloud(1)
 else if(k==='clearing'){O(7.5,8,4.2);c.fill();for(let i=3;i<8;i++){const a=i*PI/4;P([7.5+6.2*cos(a),8+6.2*sin(a)],[7.5+7.8*cos(a),8+7.8*sin(a)]);c.stroke()}c.save();c.translate(2.5,4);cloud(0);c.restore()}
 else{cloud(-3);if(k==='hail')for(const p of [[6,20],[12,21.5],[18,20]]){O(...p,2);c.fill()}else for(const q of k==='downpour'?[5,10,15,20]:[8,15]){P([q,17],[q-2,22]);c.stroke()}}
 c.restore()
}
function haArrow(c,ch,x,y,n,color=c.canvas.ink){c.save();c.translate(x+n/2,y);c.rotate({'↑':0,'→':PI/2,'↓':PI,'←':-PI/2}[ch]||0);c.scale(n/24,n/24);c.fillStyle=color;c.beginPath();[[0,-11],[10,1],[4,1],[4,11],[-4,11],[-4,1],[-10,1]].forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.fill();c.restore()}
function haPaper(c,color,ghost=true){const k=c.canvas,{width:w,height:h}=k;k.ink=HA_INK;k.paper=color;c.globalAlpha=k.used&&ghost?.94:1;c.fillStyle=color;c.fillRect(0,0,w,h);c.globalAlpha=1;k.used=true;c.fillStyle='#6b705a12';for(let n=0;n<420;n++)c.fillRect((n*137)%w,(n*83)%h,2+(n%7),1.5)} // the last page stays as a faint ghost
function haInvert(c,x,y,w,h){c.fillStyle=HA_INK;c.beginPath();c.roundRect(x,y,w,h,10);c.fill()}
const HA_PAPER='#dfdcc6'
// one line that either names the shelter or carries the alert; direction and distance are always there
function haRoute(c,s,L,x,y,w,h,px){
 const g=s.goal,on=!!s.alert,ink=on?HA_PAPER:HA_INK,pad=h*.14,mid=y+h/2;let right=x+w-pad,left=x+pad
 if(on)haInvert(c,x,y,w,h)
 if(g){
  if(g.covered&&!on){haText(c,'route',L.under,left,mid,right-left,px,px*.86,'left',ink);return}
  if(!g.covered){c.font=haFont(px);const m=haMetres(g.distance),mw=c.measureText(m).width+2;right-=mw;haText(c,'distance',m,right,mid,mw+1,px,px*.86,'right',ink);right-=h*.74;haArrow(c,g.arrow,right,mid,h*.64,ink);right-=h*.16}
 }
 if(on){haIcon(c,'warn',left,mid,h*.76,ink,HA_INK);left+=h*.90;haText(c,'alert',haAlert(s,L),left,mid,right-left,px,px*.86,'left',ink)}
 else if(g)haText(c,'route',L.site(g.name),left,mid,right-left,px,px*.86,'left',ink)
}
const HA_DRAW={
 A(c,s,L){ // 680 x 296
  haPaper(c,HA_PAPER);haText(c,'speed',String(s.speed),4,82,196,154,96,'center');haText(c,'unit','km/h',4,176,194,52,48,'center')
  c.fillStyle='#1f2a2670';c.fillRect(204,14,3,180)
  let x=220;if(s.clock){x+=haText(c,'day',L.day(s.day),x,46,116,52,48)+12;x+=haText(c,'clock',s.clock,x,46,170,56)+13}
  haIcon(c,s.key,x,44,56);x+=64;haText(c,'weather',haSky(s,L),x,46,678-x,56,48,'left',c.canvas.ink,true)
  const cell=153
  for(const [i,[k,v,al,t]] of [['fuel',s.fuel,s.fuel<18,s.fuel],['car',s.car,s.car<40,s.car],['cold',(s.temp+10)/.4,s.temp<8,s.temp+'°']].entries()){
   const X=220+i*cell,ink=al?HA_PAPER:HA_INK,back=al?HA_INK:HA_PAPER;if(al)haInvert(c,X-6,88,cell-5,106)
   haIcon(c,k,X,126,46,ink,back);haText(c,k,String(t),X+48,128,cell-54,56,52,'left',ink)
   c.fillStyle=ink;c.globalAlpha=.32;c.fillRect(X,170,cell-18,12);c.globalAlpha=1;c.fillRect(X,170,(cell-18)*clamp(v/100,0,1),12)}
  if(!s.alert){c.fillStyle='#1f2a2670';c.fillRect(8,204,664,3)}haRoute(c,s,L,6,212,668,78,58)
 },
 B(c,s,L){ // 500 x 240; speed, fuel and condition are the mechanical ones
  haPaper(c,HA_PAPER);let x=8;if(s.clock)x+=haText(c,'clock',s.clock,x,40,220,74)+16;haIcon(c,s.key,x,38,66);x+=76;haText(c,'weather',haSky(s,L),x,40,496-x,66,54,'left',c.canvas.ink,true)
  let u=8;if(s.day!=null)u+=haText(c,'day',L.day(s.day),u,119,200,62,54)+26;const al=s.temp<8;if(al)haInvert(c,u-6,84,190,70);haIcon(c,'cold',u,118,56,al?HA_PAPER:HA_INK,al?HA_INK:HA_PAPER);haText(c,'cold',s.temp+'°',u+60,119,120,62,54,'left',al?HA_PAPER:HA_INK)
  haRoute(c,s,L,4,162,492,74,62)
 },
 C(c,s,L){ // 784 x 238 on glass: speed, where to shelter, one warning. The rest is on the strip
  const k=c.canvas;k.ink='#fbf0cf';k.paper='#1a2626';c.clearRect(0,0,k.width,k.height);c.fillStyle='rgba(18,28,32,.46)';c.beginPath();c.roundRect(14,14,756,210,26);c.fill()
  haText(c,'speed',String(s.speed),24,94,222,164,118,'center');haText(c,'unit','km/h',24,190,222,64,60,'center')
  c.fillStyle='rgba(251,240,207,.55)';c.fillRect(258,38,4,162);const g=s.goal
  if(g&&!g.covered){haArrow(c,g.arrow,278,74,86);haText(c,'distance',haMetres(g.distance),376,76,382,92,80)}else if(g)haText(c,'distance',L.under,280,76,478,84,70)
  if(s.alert){c.fillStyle='#fbf0cf';c.beginPath();c.roundRect(272,128,488,88,14);c.fill();haIcon(c,'warn',284,171,70,'#1a2626','#fbf0cf');haText(c,'alert',haAlert(s,L),364,173,388,72,64,'left','#1a2626')}
  else if(g&&!g.covered)haText(c,'route',L.site(g.name),280,173,478,72,64)
 },
 strip(c,s,L){ // 720 x 154
  haPaper(c,HA_PAPER);let x=10;if(s.clock){x+=haText(c,'day',L.day(s.day),x,40,170,60,54)+18;x+=haText(c,'clock',s.clock,x,40,220,68)+20}haIcon(c,s.key,x,38,62);x+=72;haText(c,'weather',haSky(s,L),x,40,714-x,60,54,'left',c.canvas.ink,true)
  for(const [i,[k,al,t]] of [['fuel',s.fuel<18,s.fuel+'%'],['car',s.car<40,s.car+'%'],['cold',s.temp<8,s.temp+'°']].entries()){const X=10+i*240,ink=al?HA_PAPER:HA_INK;if(al)haInvert(c,X-6,80,232,70);haIcon(c,k,X,115,56,ink,al?HA_INK:HA_PAPER);haText(c,k,t,X+64,117,160,60,54,'left',ink)}
 },
 FM(c,r,L){ // 632 x 144
  haPaper(c,r.on?'#e8bd6a':'#8d8a70',false);const st=L.stations[r.channel];let w=632-20
  if(r.on){const n=Math.round(r.volume/.7*6);for(let i=0;i<6;i++){c.fillStyle=HA_INK;c.globalAlpha=i<n?1:.22;const h=16+i*8;c.fillRect(530+i*16,62-h,11,h)}c.globalAlpha=1;w=508}
  haText(c,'station',r.on?st:['FM 收音机','FM'].slice(HA.lang==='zh'?0:1),30,38,w-20,64,58)
  if(!r.on)haText(c,'status',L.off,30,108,594,64,58);else if(r.failed)haText(c,'status',L.fail,30,108,594,64,58);else if(r.sub)haText(c,'subtitle',r.sub,30,108,596,64,64);else{c.fillStyle=HA_INK;c.beginPath();c.arc(42,108,12,0,7);c.fill();haText(c,'status',L.on,66,108,556,64,58)}
 }
}
const HA_SIZE={A:[680,296],B:[500,240],C:[784,238],strip:[720,154],FM:[632,144]}
// a broadcast sentence is broken into pages that fit the window whole; the page follows the recording
function haPages(c,text,max,px){
 c.font=haFont(px);const en=/[a-z]/i.test(text),fit=t=>c.measureText(trim(t)).width<=max,trim=t=>t.trim().replace(/[，。、；：,;]$/,''),out=[];let line=''
 for(const clause of text.match(/[^，。、；,.]+[，。、；,.]?\s*/g)){
  if(fit(line+clause)){line+=clause;continue}
  if(line)out.push(line);line=''
  if(fit(clause)){line=clause;continue}
  const p=en?clause.match(/\S+\s*/g):(typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter('zh',{granularity:'word'}).segment(clause)].map(q=>q.segment):[...clause]),full=c.measureText(trim(clause)).width,share=full/Math.ceil(full/max*1.04) // a long clause is halved evenly, not left with one last word
  for(const q of p){if(line&&/[^，。、；：,.\s]/.test(q)&&(!fit(line+q)||c.measureText(trim(line)).width>=share)){out.push(line);line=''}line+=q}
 }
 if(line)out.push(line);return out.map(trim).filter(Boolean)
}
function haRadio(c){
 const a=radioAudio[1],r={on:radioState.on,channel:radioState.channel,volume:radioState.volume,failed:radioFailed,sub:''}
 if(r.on&&r.channel===1&&a&&!a.paused){const t=a.currentTime,i=radioBulletins.findIndex(([b,e])=>t>=b&&t<=e);if(i>=0){const [b,e,zh]=radioBulletins[i],p=haPages(c,HA.lang==='zh'?zh:HA_SUBS_EN[i]||zh,594,64),n=p.map(q=>q.length+2),all=n.reduce((x,y)=>x+y,0);let k=0,u=(t-b)/(e-b)*all;while(k<p.length-1&&u>n[k])u-=n[k++];r.sub=p[k]}}
 return r
}

/* ---- meshes ---- */
function haGeometry(k){
 const d=HUD_ART.geo[k],raw=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer},p=new Int16Array(raw(d.p)),P=new Float32Array(p.length),g=new T.BufferGeometry();for(let i=0;i<p.length;i++)P[i]=p[i]/32767*.4
 g.setAttribute('position',new T.BufferAttribute(P,3));const n4=new T.InterleavedBuffer(new Int8Array(raw(d.n)),4);g.setAttribute('normal',new T.InterleavedBufferAttribute(n4,3,0,true));g.setAttribute('uv',new T.BufferAttribute(new Uint16Array(raw(d.u)),2,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(raw(d.c)),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(raw(d.i)),1));return g
}
function haMaterial(){
 const m=new T.MeshLambertMaterial({vertexColors:true,map:HA.paint,side:T.DoubleSide});m.name='HA_Paint'
 m.onBeforeCompile=s=>{s.uniforms.haLamp=HA.lamp;s.fragmentShader='uniform vec3 haLamp;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n float skyh=vColor.a;reflectedLight.indirectDiffuse*=mix(.30,1.,skyh);reflectedLight.directDiffuse*=mix(.45,.85,skyh);\n if(vMapUv.y>.3984)reflectedLight.indirectDiffuse+=diffuseColor.rgb*haLamp;')} // dial faces and key caps are lit from the edge
 m.customProgramCacheKey=()=>'ha:paint';return m
}
function haScreen(host,name,rect,glass){
 const [x,y,z,w,h]=rect,c=document.createElement('canvas');[c.width,c.height]=HA_SIZE[name];c.name=name;c.ink=HA_INK;c.paper=HA_PAPER;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=touch?4:8
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false,transparent:!!glass,depthWrite:!glass}));m.position.set(x,y,z);m.name='HA_Screen_'+name;if(glass)m.renderOrder=6;host.add(m);return HA.screens[name]={mesh:m,canvas:c,map,ctx:c.getContext('2d'),sig:'',at:-9}
}
function haDevice(k){
 if(HA.dev[k])return HA.dev[k]
 const g=new T.Group(),q=HUD_ART.info[k],M=(n,at)=>{const m=new T.Mesh(haGeometry(n),HA.mat);m.name='HA_'+n;m.receiveShadow=true;if(at)m.position.set(...at);g.add(m);return m};g.name='HUD_'+k;M(k)
 if(k==='B'){g.userData.needle=M('needle',HUD_ART.info.needle.at);g.userData.slides=q.ribbons.map(r=>M('slider',[r[0],r[1],r[2]]))}
 if(k==='C'){M('edge');const m=new T.Mesh(haGeometry('glass'),new T.MeshBasicMaterial({color:0x9fc4bb,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide}));m.name='HA_glass';m.renderOrder=5;g.add(m)}
 if(k==='FM')g.userData.knob=M('knob',HUD_ART.info.knob.at)
 haScreen(g,k,q.screen,k==='C');HA.group.add(g);return HA.dev[k]=g
}
function haPlace(){const p=cam.aspect<1?1:0;if(HA.portrait===p)return;HA.portrait=p;for(const k in HA.dev){const [x,y,z,a,b]=HA_POSE[k][p];HA.dev[k].position.set(x,y,z);HA.dev[k].rotation.set(a,b,0,'YXZ');if(k===HA.style)glassHUD.position.set(x,y,z)}}
function haStyle(k){
 if(!HA.ok||!'ABC'.includes(k))return HA.style
 HA.style=k;for(const n of k==='C'?['C','strip']:[k])haDevice(n);HA.portrait=null;haPlace()
 for(const n of ['A','B','C','strip'])if(HA.dev[n])HA.dev[n].visible=n===k||n==='strip'&&k==='C'
 for(const n in HA.screens)HA.screens[n].sig='';wagon.traverse(o=>{if(o.name==='W07_HUD_Combiner')o.visible=false});return k
}
function haLanguage(l){HA.lang=l==='en'?'en':'zh';for(const n in HA.screens)HA.screens[n].sig=''}
function haPaint(name,data,force,wait){const q=HA.screens[name],sig=JSON.stringify(data)+HA.lang;if(!force&&(sig===q.sig||clock-q.at<wait&&clock>=q.at))return;q.sig=sig;q.at=clock;HA_DRAW[name](q.ctx,data,HA_WORDS[HA.lang]);q.map.needsUpdate=true;HA.paints++}
function haUpdate(force=false){
 if(!HA.ok)return
 haPlace();const s=haState(),on=hudEnabled,seen=mode==='drive'&&!chase||force
 for(const n of HA.style==='C'?['C','strip']:[HA.style]){
  const q=HA.screens[n];q.mesh.visible=on
  if(n==='C'){q.mesh.material.color.setScalar(mix(.80,1,s.light))}else q.mesh.material.color.setRGB(mix(.50,.86,s.light),mix(.45,.86,s.light),mix(.36,.86,s.light))
  if(seen&&on){const {light,...d}=s;if(d.goal)d.goal={name:d.goal.name,arrow:d.goal.arrow,covered:d.goal.covered,distance:d.goal.distance<995?Math.ceil(d.goal.distance):Math.round(d.goal.distance/50)*50};if(n==='strip'||n==='B')d.speed=0;haPaint(n,d,force,n==='C'?.1:.25)}
 }
 HA.lamp.value.setRGB(...(on?[mix(.30,.26,s.light),mix(.235,.25,s.light),mix(.14,.22,s.light)]:[0,0,0]))
 if(HA.style==='B'){const g=HA.dev.B,q=HUD_ART.info.B,[,,,,lo,hi,top]=q.dial,a=(lo+(hi-lo)*clamp(abs(speed)*3.6/top,0,1.03))*PI/180;HA.needle=force?a:mix(HA.needle,a,1-Math.exp(-9*(elapsed||.016)));g.userData.needle.rotation.z=-HA.needle;[s.fuel,s.car].forEach((v,i)=>{const r=q.ribbons[i];g.userData.slides[i].position.x=r[0]-r[3]/2+(92+clamp(v/100,0,1)*438)/546*r[3]})}
 if(HA.dev.FM){const q=HA.screens.FM,r=haRadio(q.ctx);q.mesh.material.color.setScalar(r.on?mix(.72,.95,s.light):mix(.34,.72,s.light));HA.dev.FM.userData.knob.rotation.z=-(-135+270*r.volume/.7)*PI/180;if(force||mode==='drive'&&!chase||mode==='rear')haPaint('FM',r,force,.1)}
}
/* A physical key under the finger, or null. The runtime decides what to do with it: 'power' | 'prev' | 'next' | 'up' | 'down'. */
function haKeyAt(px,py,radius=26){
 if(!HA.ok||!HA.dev.FM)return null;HA.dev.FM.updateWorldMatrix(true,false);let best=null
 for(const [k,[x,y]] of Object.entries(HUD_ART.info.FM.keys))for(const [id,dx] of k==='volume'?[['down',-.018],['up',.018]]:[[k,0]]){const p=HA.dev.FM.localToWorld(V(x+dx,y,.01)).project(cam),l=Math.hypot((p.x*.5+.5)*innerWidth-px,(.5-p.y*.5)*innerHeight-py);if(p.z<1&&l<(best?best.l:radius))best={id,l}}
 return best&&best.id
}
async function haInit(){
 if(HA.group)return;HA.group=group(wagon);HA.group.name='HUD_Art'
 try{
  const img=document.createElement('img');img.src=HUD_ART.paint;await img.decode();const t=HA.paint=new T.Texture(img);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.flipY=false;t.repeat.set(16,1);t.anisotropy=touch?2:8;t.needsUpdate=true;HA.mat=haMaterial()
  haDevice(HA.style);if(typeof radioState!=='undefined'&&radioBody){haDevice('FM');for(const o of radioBody.children)o.visible=false;radioBody.position.set(...HA_POSE.FM[0].slice(0,3))}
  HA.ok=true;glassHUD.material.visible=false;for(const o of glassHUD.children)o.visible=false // stays as the anchor and switch that the runtime and its tests read
  haStyle(HA.style);haUpdate(true)
 }catch(e){HA.ok=false;HA.error=String(e);HA.group.visible=false;if(glassHUD){glassHUD.material.visible=true;for(const o of glassHUD.children)o.visible=true}if(typeof radioBody!=='undefined'&&radioBody)for(const o of radioBody.children)o.visible=true;console.warn('HUD art unavailable',e)}
}
/* Hooks: function declarations of the runtime are wrapped here, so no runtime file changes. */
{
 const init=initGlassHUD;initGlassHUD=function(){init();if(typeof initRoadlife==='undefined')haInit()}
 if(typeof initRoadlife!=='undefined'){const road=initRoadlife;initRoadlife=function(){road();haInit()}}
 const paint=paintGlassHUD;paintGlassHUD=function(force){if(HA.ok)hudSig=[Math.round(speed*3.6),gearNo,Math.round(fuel),Math.round(integrity)].join(':');else paint(force)} // the old canvas is no longer drawn
 const look=inspectInstruments;inspectInstruments=function(){look();if(HA.ok)haUpdate()}
}
