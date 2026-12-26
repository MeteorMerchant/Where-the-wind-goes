/* Hands on the wheel, rewritten; every other hands-in-front-of-the-lens action becomes a short picture story ("CG") staged in the real
   world with the same car, furniture, weather and light. Loaded after skin.js. drive3/ is not edited. */
// ---------- driving: forearms rise from below the lens, wrists follow the arm, hands let go and take hold again
const HD={ang:0,vel:0,t:0,h:[{g:-1.32,from:0,to:0,u:1},{g:1.32,from:0,to:0,u:1}],glance:0}
{
 const X=V(1,0,0),third=wheelHands,n=v=>v.normalize(),bez=(a,b,c,d,t)=>{const u=1-t;return a.clone().multiplyScalar(u*u*u).addScaledVector(b,3*u*u*t).addScaledVector(c,3*u*t*t).addScaledVector(d,t*t*t)}
 const s5=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)}
 // reach 0-.30, take hold, move the lever .34-.58, let go, back on the rim by 1
 const hold=u=>s5(u/.30)*(1-s5((u-.64)/.36)),lever=u=>s5((u-.34)/.12)*(1-s5((u-.50)/.12))
 wheelHands=function(hero,angle,shift,origin,centre,tiltX,knob,shoulders){
  if(!shoulders)return third(hero,angle,shift,origin,centre,tiltX,knob,shoulders)
  const k=hero.scale,near=V(0,0,1).applyAxisAngle(X,tiltX),dt=clamp(clock-HD.t,0,.1);HD.t=clock
  hero.arms.forEach((arm,i)=>{
   const s=arm.dir,H=HD.h[i],busy=HD.h[1-i].u<1||s>0&&shift>0
   // the rim turns under a hand only so far; then that hand slides back while the other one holds
   const now=H.g-angle;if(H.u>=1&&!busy&&(s*now>2.05||s*now<.55)){H.from=H.g;H.to=s*1.32+angle;H.u=0}
   if(H.u<1){H.u=min(1,H.u+dt/.42);H.g=mix(H.from,H.to,s5(H.u))}
   const a=H.g-angle,air=H.u<1?sin(PI*H.u):0,out=V(sin(a),cos(a),0).applyAxisAngle(X,tiltX),along=V(-s*cos(a),s*sin(a),0).applyAxisAngle(X,tiltX)
   let p=out.clone().multiplyScalar(.179+.012*air).add(centre).addScaledVector(near,.030*air)
   const palm=n(near.clone().multiplyScalar(-.66).addScaledVector(out,-.75)),f0=out.clone().multiplyScalar(.66).addScaledVector(near,-.75)
   const up=s*a>PI/2?1-.5*(s*a-PI/2):1;let q=frameOf(n(f0.multiplyScalar(.80).addScaledVector(along,.60*up)),palm.multiplyScalar(-s)),local=V(-s*GRIP[0],GRIP[1],GRIP[2])
   let curl=[.74,.80,.80,.76].map(v=>v-.42*air),thumb=.30-.2*air,down=n(V(s*.34,-.70,.62))
   if(s>0&&shift>0){
    const go=hold(shift),h=knobGrip(s,knob),lift=sin(PI*go);p=bez(p,p.clone().add(V(.035,-.015,.09)),knob.clone().add(V(.035,.085,.02)),h.p,go)
    q=q.clone().slerp(h.q,s5(go*1.15));local.lerp(V(-s*h.drop[0],h.drop[1],h.drop[2]),go);curl=curl.map((v,j)=>mix(v,[.50,.56,.60,.64][j],go)-(.30-.05*j)*lift);thumb=mix(thumb,.62,go)-.25*lift;down=n(down.lerp(V(.46,-.34,.82),go))
   }
   // road through the rim, breath through the arm
   const live=.0011*min(1,speed/8);p.add(V(live*sin(clock*31+i),live*sin(clock*37+i*2),0))
   const W=p.sub(origin).divideScalar(k).sub(local.applyQuaternion(q));down.x+=.02*sin(clock*1.5+i);down.y+=.025*sin(clock*1.9+i*2)
   const E=W.clone().addScaledVector(n(down),FORE),S=E.clone().addScaledVector(n(V(s*.16,-.80,.58)),UPPER),mid=S.clone().add(W).multiplyScalar(.5)
   hero.reach(arm,S,W,q,E.sub(mid));hero.fingers(arm,curl,thumb)
  })
 }
 const p0=pose;pose=function(angle,shift){ // the wheel has weight: it lags, settles, and is never perfectly still
  const dt=clamp(clock-(HD.pt??clock),0,.1);HD.pt=clock;for(let i=0;i<4;i++){HD.vel+=((angle-HD.ang)*70-HD.vel*13)*dt/4;HD.ang+=HD.vel*dt/4}if(abs(HD.ang-angle)>1.5)HD.ang=angle
  const a=HD.ang+min(1,speed/7)*(.016*sin(clock*1.3)+.011*sin(clock*2.9+1));p0(a,shift);gear.rotation.x=(gearNo%2?-.2:.2)*lever(shift);if(!pilot.visible&&player)wheelHands(player,a,shift,SEAT_POS,wheel.position,wheel.rotation.x,knobAt(),COCKPIT)}
}
var cgSheet,cgSheetDraw
// ---------- picture story player
const CG={gate:1.75,on:null,hero:null,cup:null,box:document.createElement('div')}
CG.box.id='cg';CG.box.hidden=true;CG.box.innerHTML='<div class="sheet"></div><i></i><p></p><button type="button">跳过</button>';document.body.append(CG.box)
CG.box.querySelector('button').onclick=()=>cgEnd()
function cgHero(){
 if(CG.hero)return CG.hero
 const h=CG.hero=createHero(wagon);CG.root=[h.rig,h.armRig,h.head]
 h.put=(x,z,yaw,y=0)=>{for(const o of [h.rig,h.armRig]){o.position.set(x,y,z);o.rotation.set(0,yaw,0)}h.setHead();h.yaw=yaw}
 // look: head turn on top of the body, in the body's frame
 h.look=(y,p,r=0)=>{h.head.quaternion.setFromEuler(new T.Euler(p,h.yaw+y,r,'YXZ'))}
 h.touch=(i,p,f,palm,curl,pole)=>{const a=h.arms[i],s=a.dir,q=frameOf(V(...f).normalize(),V(...palm).normalize().multiplyScalar(-s)),W=V(...p).sub(V(-s*.03,-.078,.002).applyQuaternion(q));h.reach(a,h.shoulder(s),W,q,V(...(pole||[s*.7,-1,.15])));h.fingers(a,curl,.35)}
 return h
}
const cgBreath=(t,k=1)=>{const h=CG.hero;h.bone.spine.rotation.x+=.010*k*sin(t*1.5);h.bone.chest.rotation.x+=.012*k*sin(t*1.5+.4);h.pony.rotation.set(.05*sin(t*1.1),0,.07*sin(t*.9))}
// standing work at the open tailgate: weight on one leg, back slightly bent, one hand steadies, the other turns
function poseWork(t,o={}){
 const h=cgHero();h.reset();const b=o.bend??.26;h.bone.hips.rotation.set(-.05,.10,.035);h.bone.spine.rotation.set(-b,.04,-.03);h.bone.chest.rotation.set(-b*.55,.06*sin(t*1.7),-.02);h.bone.neck.rotation.set(.12,0,0)
 h.bone.thighL.rotation.set(.05,.08,-.09);h.bone.thighR.rotation.set(.30,-.10,.05);h.bone.shinR.rotation.x=-.42;h.bone.footR.rotation.x=.12;h.bone.shinL.rotation.x=-.04;h.bone.footL.rotation.z=.05;cgBreath(t,.6);h.ground()
 const tw=sin(t*1.7),y=o.y??1.02,z=o.z??-.46;h.touch(0,[-.17,y+.01,z-.02],[.15,-.25,-1],[.25,-1,0],.42);h.touch(1,[.13+.030*tw,y+.035+.012*Math.cos(t*1.7),z],[-.10+.30*tw,-.35,-1],[-.55,-.8,0],.80);h.put(o.x??.02,o.at??2.62,o.yaw??0);h.look(.05+.05*sin(t*.5),-.30,.05)
}
function poseMug(t,u,sip){
 const h=cgHero(),k=sip?ease((u-.22)/.2)*ease((.80-u)/.18):0;h.reset();h.bone.hips.rotation.set(.02,0,.05);h.bone.spine.rotation.set(-.03+.04*k,0,-.04);h.bone.chest.rotation.set(.02+.05*k,0,-.015);h.bone.neck.rotation.x=.02
 h.bone.thighL.rotation.set(.02,.10,-.10);h.bone.thighR.rotation.set(.17,-.22,.06);h.bone.shinR.rotation.x=-.32;h.bone.footR.rotation.x=.15;cgBreath(t);h.ground()
 const y=mix(1.09,1.330,k),z=mix(-.250,-.165,k),x=.035*(1-k);h.touch(0,[x-.050,y,z],[.42,.30,-.80],[1,0,.25],.46,[-.9,-1,.1]);h.touch(1,[x+.050,y,z],[-.42,.30,-.80],[-1,0,.25],.46,[.9,-1,.1])
 return {p:V(x,y-.018,z-.030),tip:.62*k}
}
function cgCup(P,kind){ // the game's own mug or ration, held in the body's frame
 if(CG.cup?.kind!==kind){CG.cup?.o.removeFromParent();const o=group(wagon);CG.cup={kind,o}
  if(kind==='eat'){rounded(o,paint(1,0xcdb383),0,.012,0,.13,.028,.058,.008);rounded(o,paint(1,0x9c4a35),.034,.012,0,.066,.032,.062,.008)}
  else{cylinder(o,cream,0,.045,0,.043,.09);cylinder(o,0x2f5f78,0,.088,0,.0445,.007);cylinder(o,0x6e8c8c,0,.0915,0,.037,.002);ring(o,cream,.052,.045,0,.026,.0055)}}
 const o=CG.cup.o,h=CG.hero,r=new T.Euler(0,h.yaw,0);o.visible=true;o.position.copy(P.p).applyEuler(r).add(h.rig.position);o.rotation.set(P.tip,h.yaw,0,'YXZ')
}
// Which side of the car gives the lens a clear line, tested with the game's own obstacle boxes. Paths are written for the right side.
function cgSide(...lines){const at=workshopOpen&&shopSaved?new T.Matrix4().compose(shopSaved.p,shopSaved.q,V(1,1,1)):wagon.updateWorldMatrix(true,false)||wagon.matrixWorld,bad=s=>lines.reduce((n,[e,a])=>{for(let i=0;i<=10;i++){const p=V(s*mix(e[0],a[0],i/10),1,mix(e[2],a[2],i/10)).applyMatrix4(at);if(obstacles.some(([x,X,z,Z])=>p.x>x-.25&&p.x<X+.25&&p.z>z-.25&&p.z<Z+.25))n++}return n},0);return bad(1)<=bad(-1)?1:-1}
function cgPlay(shots,done,{tail=1}={}){
 cgHero();CG.on={shots,done,i:-1,t:0,last:performance.now(),tail,clock:0};CG.box.hidden=false;document.body.classList.add('cgon');keys={};releasePad();cgNext()
}
function cgNext(){const c=CG.on;c.i++;c.t=0;if(c.i>=c.shots.length){cgEnd();return}const s=c.shots[c.i];s.start?.();CG.box.querySelector('p').textContent=s.say||'';CG.box.querySelector('i').style.opacity=1;CG.box.classList.toggle('paper',!!s.paper);document.body.classList.toggle('cgsay',!!s.say)}
// a shot that belongs to the notebook: a drawing on the page first, then the page opens into it
// the pencil that draws it: hatching up and down along the edge of what is already on the paper
const cgPenEl=(()=>{const e=document.createElementNS('http://www.w3.org/2000/svg','svg');e.setAttribute('class','pen');e.setAttribute('viewBox','0 0 200 170');e.innerHTML='<path d="M4 166L20 138L36 152Z" fill="#e9c79a" stroke="#2b303c" stroke-width="3" stroke-linejoin="round"/><path d="M4 166L10 155L16 161Z" fill="#2b2620"/><path d="M20 138L150 22L168 40L36 152Z" fill="#efb52c" stroke="#2b303c" stroke-width="3" stroke-linejoin="round"/><path d="M27 144L158 30" stroke="#b9801c" stroke-width="3"/><path d="M150 22L162 11L181 29L168 40Z" fill="#aab3b2" stroke="#2b303c" stroke-width="3"/><path d="M162 11Q176 0 187 10T181 29Z" fill="#d9776a" stroke="#2b303c" stroke-width="3"/>';e.setAttribute('hidden','');return e})()
function cgPen(p,t){const e=cgPenEl;if(!e.parentNode)CG.box.append(e);if(p<0||p>1.12){e.setAttribute('hidden','');CG.scr=0;return}e.removeAttribute('hidden');const q=.5+.5*sin(t*23),lo=max(0,(p-.38)/.62),hi=min(1,p/.62),x=mix(lo,hi,q),y=clamp((p-x*.62)/.38);const X=(.14+.72*x)*innerWidth,Y=(.07+.63*y)*innerHeight,r=e.getBoundingClientRect();e.style.transform='translate('+X.toFixed(1)+'px,'+(Y-r.height*.0-e.clientWidth*.83).toFixed(1)+'px) rotate('+(4*sin(t*23)).toFixed(1)+'deg)';const n=Math.floor(t*23/PI);if(n!==CG.scr&&ac&&!muted){CG.scr=n;pnScratch()}}
function cgBook(s,t){const U=SK.mat.uniforms;if(!s||!s.book){U.nb.value=U.nz.value=0;if(s)cgPen(-1);if(s)CG.box.classList.remove('book');return}U.nw.value=t*.72;cgPen(t<1.95?t*.72:-1,t);const a=1-ease((t-2.1)/1.2),z=ease((t-s.sec+1.15)/1.0)*(s.close?1:0),k=max(a,z);U.nb.value=clamp(k*1.25);U.nz.value=k;CG.box.classList.toggle('book',k>.45)}
function cgEnd(){const c=CG.on;if(!c)return;CG.box.classList.remove('book');cgPen(-1);for(let i=max(0,c.i+1);i<c.shots.length;i++)c.shots[i].start?.();CG.on=null;CG.box.hidden=true;document.body.classList.remove('cgon');CG.box.querySelector('.sheet').replaceChildren();for(const o of CG.root)o.visible=false;if(CG.cup)CG.cup.o.visible=false;if(W07.ok)W07.pose({explode:0,doors:{}});c.done?.()}
function cgDraw(dt){ // the world camera is borrowed for one frame, everything first-person hidden, then put back
 const c=CG.on;c.t+=dt;c.clock+=dt;let s=c.shots[c.i];if(c.t>=s.sec){cgNext();if(!CG.on)return false;s=c.shots[c.i]}
 const u=clamp(c.t/s.sec),veil=CG.box.querySelector('i');veil.style.opacity=max(1-ease(c.t/.35),ease((c.t-s.sec+.3)/.3)).toFixed(3)
 if(s.paper){s.paper(u,c.t);return true}
 const hid=[pilot,view,cabinHero?.armRig,cabinHero?.rig,cabinHero?.head,lifeCup,lifeFood,lifeWater,glassHUD].filter(Boolean),was=hid.map(o=>o.visible),shown=[outside,inside,shell],w2=shown.map(o=>o.visible),chase0=chase
 for(const o of hid)o.visible=false;for(const o of shown)o.visible=true;for(const o of CG.root)o.visible=!!s.pose;if(CG.cup)CG.cup.o.visible=false
 if(W07.ok&&s.open!==undefined)W07.pose({explode:0,doors:{Tailgate:s.open}});s.pose?.(c.clock,u);s.keep?.()
 const [e,a,f]=s.cam(u),P=cam.position.clone(),Q=cam.quaternion.clone(),F=cam.fov;cam.position.copy(wagon.localToWorld(V(...e)));cam.lookAt(wagon.localToWorld(V(...a)));cam.fov=cam.aspect<1?min(95,f*1.5):f;cam.updateProjectionMatrix();scene.userData.sky.position.copy(cam.position);sun.target.position.copy(cam.position);sun.position.copy(cam.position).add(sunOffset())
 s.late?.(c.t,u);cgBook(s,c.t);CG.base();cgBook(null);hid.forEach((o,i)=>o.visible=was[i]);shown.forEach((o,i)=>o.visible=w2[i]);cam.position.copy(P);cam.quaternion.copy(Q);cam.fov=F;cam.updateProjectionMatrix();return true
}
CG.base=paintFrame
paintFrame=function(){const now=performance.now(),c=CG.on;if(!c||workshopOpen){CG.base();return}const dt=CG.step??min(.1,(now-c.last)/1000);c.last=now;if(!cgDraw(dt))CG.base()}
{const w0=paintWorkshop;paintWorkshop=function(dt){
 if(!CG.on)return w0(dt)
 const p=wagon.position.clone(),q=wagon.quaternion.clone(),b=shopSaved;clock+=min(dt,.1);shopT+=min(dt,.1);shopScene.remove(wagon);b.parent.add(wagon);wagon.position.copy(b.p);wagon.quaternion.copy(b.q);wagon.updateWorldMatrix(true,true)
 cgDraw(CG.step??min(dt,.1));b.parent.remove(wagon);shopScene.add(wagon);wagon.position.copy(p);wagon.quaternion.copy(q);wagon.updateWorldMatrix(true,true)}}
const mv=(a,b)=>u=>{const e=u*.75+ease(u)*.25;return [a[0].map((v,i)=>mix(v,b[0][i],e)),a[1].map((v,i)=>mix(v,b[1][i],e)),mix(a[2],b[2]??a[2],e)]}
// ---------- installing: her drawing, her at work, the thing in use
const CG_SAY={bed:['后座拆掉，睡铺刚好放得下。','每颗螺丝都再拧半圈。','今晚能躺平了。'],locker:['柜子靠边，过道留出来。','绑带勒紧，路上才不会响。','东西终于有地方放了。'],lamp:['一盏灯，一块旧电池。','线别碰到车顶的铁皮。','亮了。'],battery:['电池放低一点，车会稳。','先接红线，再接黑线。','有电了。'],heater:['风口朝着睡铺。','旋钮有点紧，还能用。','冷的时候，就靠它了。'],water:['水从车顶下来，进这个罐子。','接头缠两圈胶带。','下雨，也不全是坏事。']}
const cgInstall=shopInstall
shopInstall=function(){
 if(CG.on)return;const id=shopId;if(shopJob||lifeJob||built[id]||!stash[id]||isUtility(id)&&!utilityReady(id)){cgInstall();return}
 shopResetExplode();shopExplodeTarget=0;shopSection(false);setFurnishing(id);const fa=FA.ok&&FA.mod[id];stash[id]=false;saveCamp()
 const g=homeParts[id+'Installed'],parts=g.children.filter(m=>m.userData.assembly),say=CG_SAY[id],s=cgSide([[1.75,0,5],[0,0,2.9]]),at=shopSpec(id).at
 const show=k=>parts.forEach((m,i)=>m.visible=i<k),vis=parts.map(m=>m.visible),lamp=lampOn
 cgPlay([
  {sec:3.6,say:say[0],start(){if(fa)FA.pose(id,1e3);cgSheet(id,g,parts)},paper:cgSheetDraw},
  {sec:3.8,say:say[1],open:CG.gate,start(){fa?FA.pose(id,assemblyRecipes[id].seconds*.62):show(Math.ceil(parts.length*.6))},pose:t=>poseWork(t,{x:clamp(at[0]*.35,-.22,.22),bend:id==='lamp'?.40:.52,y:id==='lamp'?1.16:.93,z:-.56,at:2.74}),cam:mv([[s*1.75,.98,5.0],[-s*.02,1.17,1.9],36],[[s*1.45,1.0,4.75],[-s*.05,1.17,1.9],34])},
  {sec:3.6,say:say[2],open:id==='lamp'||id==='battery'||id==='heater'?0:1,start(){fa?FA.pose(id):parts.forEach((m,i)=>m.visible=vis[i])},...cgBeauty(id,at)}
 ],()=>{if(!fa)parts.forEach((m,i)=>m.visible=vis[i]);shopSection(true);shopAim(shopSpec(id).eye,shopSpec(id).at,.9);$('shopPhase').textContent='完工';shopUI()})
}
function cgBeauty(id,at){const low=id==='battery'||id==='heater',k=low?.94:.72;const s=homeLayout.side==='left'?1:-1
 if(id==='bed')return {cam:mv([[s*.16,1.40,.40],[-s*.10,.98,1.75],64],[[s*.10,1.37,.50],[-s*.10,1.02,1.75],60])}
 if(low){const g=new T.Box3().setFromObject(homeParts[id+'Installed']),c=wagon.worldToLocal(g.getCenter(V()));return {cam:mv([[c.x-Math.sign(c.x)*.42,1.24,c.z+.74],[c.x,c.y+.02,c.z],52],[[c.x-Math.sign(c.x)*.36,1.16,c.z+.68],[c.x,c.y+.03,c.z],48])}}
 return {cam:mv([[s*.10,1.34,.62],[mix(0,at[0],k),mix(.92,at[1],k-.12),max(1.15,at[2])],low?50:62],[[s*.05,1.31,.74],[mix(0,at[0],k+.05),mix(.92,at[1],k-.07),max(1.15,at[2])],low?46:58])}}
// ---------- her drawing: the real parts pulled apart, inked on graph paper, names from the parts themselves
{
 const S=CG.sheet={}
 cgSheet=function(id,g,parts){
  if(!S.scene){S.scene=new T.Scene();S.scene.background=new T.Color(0);S.scene.add(new T.HemisphereLight(0xffffff,0x9a9aa8,2.4));const k=new T.DirectionalLight(0xffffff,1.6);k.position.set(-2,3,2);S.scene.add(k);S.cam=new T.PerspectiveCamera(24,1,.1,40);S.nrm=new T.MeshNormalMaterial({side:T.DoubleSide})
   S.mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{c:{value:null},n:{value:null},q:{value:SK.mat.uniforms.n.value},px:{value:new T.Vector2()},u:{value:0},asp:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D c,n,q;uniform vec2 px;uniform float u,asp;varying vec2 v;
   void main(){vec2 P=v*vec2(asp,1.);vec4 a=texture2D(q,P*1.7),b=texture2D(q,P*5.);vec3 pp=vec3(.945,.922,.853)*(1.+(a.b-.5)*.05+(texture2D(q,P*9.).r-.5)*.05);vec2 g=abs(fract(P*26.)-.5);float l=smoothstep(.47,.5,max(g.x,g.y));pp=mix(pp,vec3(.55,.70,.72),l*.30);
   vec2 w=(vec2(b.b,b.g)-.5)*px*4.;float R=v.x*.55+(1.-v.y)*.45+(a.b-.5)*.22,ink=smoothstep(0.,.10,u*1.9-R),wash=smoothstep(0.,.22,u*1.9-.42-R);
   vec2 o=px*1.3;vec4 m=texture2D(n,v+w);float e=0.;for(int i=0;i<4;i++){vec2 d=i==0?vec2(o.x,0.):i==1?vec2(-o.x,0.):i==2?vec2(0.,o.y):vec2(0.,-o.y);vec4 k=texture2D(n,v+w+d);e=max(e,max(length(k.rgb-m.rgb)*1.3,abs(k.a-m.a)*2.));}
   vec2 z=v+w*.6+vec2(-px.x,px.y)*4.;float in1=texture2D(n,z).a;vec3 col=sqrt(max(texture2D(c,z).rgb,0.));col=mix(vec3(dot(col,vec3(.33))),col,1.25);vec3 wc=pp*mix(vec3(1.),clamp(col*1.25+.10,0.,1.),in1*.80*(.72+.5*a.g));vec3 r=mix(pp,wc,wash);
   r=mix(r,vec3(.16,.18,.25),smoothstep(.16,.50,e)*ink*(.62+.5*b.b));gl_FragColor=vec4(r,1.);}`})
   const m=new T.Mesh(new T.PlaneGeometry(2,2),S.mat);m.frustumCulled=false;S.post=new T.Scene();S.post.add(m)}
  S.item?.removeFromParent();S.item=new T.Group();S.scene.add(S.item);S.labels=[];const whole=new T.Box3(),L=[]
  g.updateWorldMatrix(true,true);const inv=g.matrixWorld.clone().invert()
  for(const m of parts){const o=m.clone(true);o.visible=true;S.item.add(o);o.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(o);if(b.isEmpty()){o.removeFromParent();continue}whole.union(b);L.push({o,b,name:m.name})}
  const C=whole.getCenter(V()),Z=whole.getSize(V()),R=Z.length()*.5;L.sort((a,b)=>a.b.getCenter(V()).y-b.b.getCenter(V()).y)
  const all=new T.Box3();L.forEach((p,i)=>{const c=p.b.getCenter(V()),d=c.sub(C);p.d=V(d.x*.35,d.y*.5+R*.62*(i/(max(1,L.length-1))-.5),d.z*.35);p.p=p.o.position.clone();p.o.position.add(p.d);all.union(p.b.clone().translate(p.d))})
  S.L=L;S.C=all.getCenter(V());S.R=all.getSize(V()).length()*.5;const box=CG.box.querySelector('.sheet');box.replaceChildren();const h=document.createElement('h2');h.textContent=(plans.find(p=>p.id===id)||{}).name||'';box.append(h)
  const big=[...L].sort((a,b)=>b.b.getSize(V()).length()-a.b.getSize(V()).length()),seen=new Set,pick=[];for(const p of big){const nm=p.name.split(/[，,]/)[0].replace(/[\s\d·:：]+$/,'');if(!nm||/^[\x00-\x7f]*$/.test(nm)||seen.has(nm))continue;seen.add(nm);pick.push(p);p.nm=nm;if(pick.length===5)break}
  for(const p of pick){const e=document.createElement('span');e.textContent=p.nm;box.append(e);S.labels.push([e,p])}
 }
 cgSheetDraw=function(u,t){
  const s=renderer.getDrawingBufferSize(new T.Vector2()),z=min(1,1500/max(s.x,s.y)),w=Math.round(s.x*z),h=Math.round(s.y*z);if(!S.c){const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:true};S.c=new T.WebGLRenderTarget(w,h,o);S.n=new T.WebGLRenderTarget(w,h,o)}if(S.c.width!==w||S.c.height!==h){S.c.setSize(w,h);S.n.setSize(w,h)}
  const port=w<h,a=.62+.10*u,dir=V(sin(a),.52,Math.cos(a)).normalize(),D=S.R/Math.sin(S.cam.fov*PI/360)*(port?2.0:1.24);S.cam.aspect=w/h;S.cam.position.copy(S.C).addScaledVector(dir,D);S.cam.lookAt(S.C);S.cam.setViewOffset(w,h,port?0:-w*.04,port?0:h*.02,w,h);S.cam.updateMatrixWorld(true)
  const cc=new T.Color(),ca=renderer.getClearAlpha();renderer.getClearColor(cc);const bg=S.scene.background,sh=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;S.scene.background=null;renderer.setClearColor(0,0);renderer.setRenderTarget(S.c);renderer.clear();renderer.render(S.scene,S.cam);S.scene.overrideMaterial=S.nrm;renderer.setRenderTarget(S.n);renderer.clear();renderer.render(S.scene,S.cam);S.scene.overrideMaterial=null;renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=sh
  const U=S.mat.uniforms;U.c.value=S.c.texture;U.n.value=S.n.texture;U.px.value.set(1/w,1/h);U.asp.value=w/h;U.u.value=u*1.25;renderer.setRenderTarget(null);renderer.render(S.post,SK.cam)
  const used=[];S.labels.forEach(([e,p],i)=>{const v=p.b.getCenter(V()).add(p.d).project(S.cam),x=(v.x*.5+.5)*innerWidth,y=(.5-v.y*.5)*innerHeight,right=i%2===0;p.X=x;let Y=clamp(y,innerHeight*.17,innerHeight*.78);while(used.some(q=>q[0]===right&&abs(q[1]-Y)<34))Y+=34;used.push([right,Y]);const half=min(innerWidth*.21,innerHeight*.50),X=innerWidth*(port?.5:.54)+(right?1:-1)*half;e.style.cssText='left:'+X.toFixed(0)+'px;top:'+Y.toFixed(0)+'px;transform:translate('+(right?0:-100)+'%,-50%);opacity:'+ease((u-.30-i*.05)/.12).toFixed(2)+';--l:'+Math.max(12,abs(X-x)-10).toFixed(0)+'px';e.className=right?'r':'l'})
 }
}

// ---------- eating, drinking, filling the cup: out at the tailgate with the road behind
{
 const start=startLifeAction;startLifeAction=id=>{
  const ok=start(id);if(!ok||workshopOpen||!['pour','drink','eat'].includes(id))return ok
  const s=cgSide([[3.15,0,3.5],[1.42,0,1.75]],[[1.36,0,1.95],[1.36,0,1.95]]),yaw=s*-.85,sec=lifeJob.seconds,sip=id!=='pour';cabinTween=null
  const hold=(t,u)=>{const P=poseMug(t,u,sip);CG.hero.put(s*1.36,1.95,yaw);CG.hero.look(-s*.18+.06*sin(t*.4),sip?.10*ease((u-.25)/.2)*ease((.8-u)/.2):-.12);cgCup(P,id==='eat'?'eat':'cup')}
  cgPlay([{sec:sec+.4,say:{pour:'接一杯昨晚的雨水。',drink:'慢慢喝。没人催。',eat:'干粮，配这条路。'}[id],open:0,pose:hold,cam:mv([[s*3.15,1.44,3.50],[s*1.42,1.24,1.75],sip?33:36],[[s*2.98,1.42,3.32],[s*1.42,1.25,1.75],sip?31:34])}],null)
  return ok
 }
 // no arms across the lens anywhere in the cabin; switches answer the look and the tap
 cabinHandsAt=function(){if(cabinHero)cabinHero.armRig.visible=false;cabinTool.visible=false}
 // taping the window: seen from the roadside, on the game's own clock
 const f0=focusRepair;focusRepair=function(){f0();if(CG.on||!repair)return;const s=1
  cgPlay([{sec:6.2,open:undefined,say:'',pose:(t)=>{const h=cgHero(),k=clock-repair?.start||0,j=clamp((k-2.56)/2.6)*4,pts=[[-.55,.27],[.55,.27],[.58,-.25],[-.55,-.25],[-.55,.27]],i=min(3,Math.floor(j)),f=j-i,sweep=k<2.56?[mix(-.5,.5,ease((k-.64)/1.92)),.05]:[mix(pts[i][0],pts[i+1][0],f),mix(pts[i][1],pts[i+1][1],f)]
    h.reset();h.bone.spine.rotation.set(-.10,-sweep[0]*.25,0);h.bone.chest.rotation.set(-.06,-sweep[0]*.35,0);h.bone.thighL.rotation.set(.04,.1,-.10);h.bone.thighR.rotation.set(.12,-.1,.08);h.bone.shinR.rotation.x=-.2;cgBreath(t,.5);h.ground();const x=clamp(-sweep[0]*.62,-.30,.34),y=1.185+sweep[1];h.touch(1,[x+.03,y,-.52],[-.1,.45,-.9],[0,0,-1],.25);h.touch(0,[clamp(x-.26,-.42,.1),y-.06,-.50],[.1,.45,-.9],[0,0,-1],.18);h.put(1.46,1.05-sweep[0]*.25,PI/2);h.look(clamp(-x*.9,-.3,.3),-.10+sweep[1]*.4)},
   cam:mv([[3.55,1.52,2.75],[.95,1.14,.95],36],[[3.30,1.50,2.55],[.95,1.14,.95],34])}],null)}
}
{const e0=()=>{ $('shopInstall')&&($('shopInstall').onclick=()=>shopInstall());$('patch').onclick=()=>startRepair()};e0()}
// ---------- no lurch of the head on every gear change; no grass inside the car
{const c0=camera;camera=function(){const s=shift;shift=0;c0();shift=s}}
{
 const U={value:new T.Matrix4()},on={value:0},seen=new WeakSet,inv=new T.Matrix4()
 const arm=()=>scene.traverse(o=>{if(!o.isInstancedMesh&&!o.geometry?.isInstancedBufferGeometry&&!/^RL_(nr_|ni_|side|crowns)/.test(o.name))return;for(const m of [].concat(o.material)){if(seen.has(m))continue;seen.add(m);const f=m.onBeforeCompile,k=m.customProgramCacheKey?.bind(m)
  m.onBeforeCompile=function(s,r){f?.call(this,s,r);if(!s.vertexShader.includes('#include <project_vertex>')||!s.fragmentShader.includes('void main() {'))return;s.uniforms.skCab=U;s.uniforms.skIn=on;s.vertexShader='varying vec3 vSkCab;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvSkCab=mvPosition.xyz;');s.fragmentShader='varying vec3 vSkCab;uniform mat4 skCab;uniform float skIn;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(skIn>.5){vec3 q=(skCab*vec4(vSkCab,1.)).xyz;if(abs(q.x)<1.02&&q.y>-.12&&q.y<1.75&&q.z>-2.42&&q.z<2.40)discard;}')}
  const key=m.onBeforeCompile;m.customProgramCacheKey=()=>'sk'+(k?k():'')+(f?f.toString().length:0);m.needsUpdate=true}})
 const b0=CG.base;let last=0;CG.base=function(){if(clock-last>4||!last){last=clock+.001;arm()}wagon.updateWorldMatrix(true,false);cam.updateMatrixWorld(true);U.value.copy(inv.copy(wagon.matrixWorld).invert()).multiply(cam.matrixWorld);on.value=1;b0()}
}
