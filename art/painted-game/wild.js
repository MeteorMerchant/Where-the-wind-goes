/* Her own hands on the wheel, and a road that has been let go. Nothing steers for her: the car goes where it is pointed, rolls on when the
   throttle is lifted, reverses, leaves the road, and hits what it hits. Cruise (C) holds a speed and only leans gently on the lane.
   drive3/'s advance() stays in use for its own practice modes. */
const WD={v:0,steer:0,hit:0,free:0,said:0,obs:[],groups:[],shake:0,h:0,roll:0,pitch:0,arr:{}}
const wdMid=t=>t<300?route(t):nrX(t),wdLane=t=>wdMid(t)+(t>143&&t<181?mix(0,3.2,ease((t-143)/30)):0)
function wdHalf(t){ // how far from the middle she can get
 if(t>158&&t<218)return [13.5,24];for(const s of NI_STOPS)if(abs(s.d-t)<20)return [13.5,s.d===NI.SHED?13.2:17];return [13.5,13.5]}
const wdEnd=()=>niIs('after','end')&&NI.radio===2?NI.LAST+26:NI.SHED+46
function wdRough(x,t,road){let h=.012*sin(t*1.9+x)+.009*sin(t*4.7+x*2.1);h*=road?.5:2.6;for(const b of WD.bumps||[]){const q=abs(b.t-t);if(q<b.r&&abs(x-b.x)<b.w)h+=b.h*Math.cos(q/b.r*PI/2)}return h}
function wdBlocked(x,t,yaw){
 const s=sin(yaw),c=Math.cos(yaw),P=[[-.92,-2.25],[.92,-2.25],[-.95,2.15],[.95,2.15],[-.95,-.7],[.95,-.7],[-.95,.8],[.95,.8],[0,-2.32]],z=-t
 for(const [a,b] of P){const px=x+a*c+b*s,pz=z-a*s+b*c;for(const o of obstacles)if(!o.wd&&px>o[0]+.12&&px<o[1]-.12&&pz>o[2]+.12&&pz<o[3]-.12)return o;for(const o of WD.obs){const dx=px-o.x,dz=pz-o.z;if(abs(dz)>9||abs(dx)>9)continue;const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c;if(abs(u)<o.w&&abs(v)<o.l)return o}}
 return null}
// nose in, tail in, nowhere to go: after a few seconds of trying she works the car out, she is never left there
function wdWedged(dt,trying){
 const x=wagon.position.x;if(WD.un){const u=WD.un,k=ease(u.t=min(1,u.t+dt/1.6));d=mix(u.d0,u.d,k);wagon.position.x=mix(u.x0,u.x,k);wagon.position.z=-d;wagon.rotation.y=mix(u.y0,u.y,k);if(u.t>=1)WD.un=null;return}
 if(!trying||!WD.at||Math.hypot(x-WD.at[0],d-WD.at[1])>2.6){WD.at=[x,d];WD.jam=0;return}
 if((WD.jam+=dt)<7)return
 const y=Math.atan2(-(wdMid(d+4)-wdMid(d-4)),8);let b=null;for(let r=-9;r<=9;r+=.5)for(let o=-5;o<=5;o+=.5){const X=wdMid(d+r)+o;if(wdBlocked(X,d+r,y)||wdBlocked(X,d+r-1.2,y)||wdBlocked(X,d+r+1.2,y))continue;const c=Math.hypot(r,X-x);if(!b||c<b[0])b=[c,X,d+r]}
 WD.jam=0;if(b){WD.un={t:0,d0:d,x0:x,y0:wagon.rotation.y,x:b[1],d:b[2],y};say('卡住了……慢慢倒，慢慢倒，好了。',4)}
}
function wdDrive(dt){
 const held=niIs('night','sleep','dawn')||!!NI.halt||document.body.classList.contains('nicard')||RR.open,acc=!held&&(keys.w||keys.arrowup),brk=keys.s||keys[' ']||keys.arrowdown,dir=Number(!!(keys.a||keys.arrowleft))-Number(!!(keys.d||keys.arrowright)),t0=d,x0=wagon.position.x,yaw0=wagon.rotation.y
 if(acc)stopped=false;if(brk&&cruise){cruise=false;buttons()}
 const [L,R]=wdHalf(t0),off=x0-wdMid(t0),grass=abs(off)>4.6&&!(t0>158&&t0<218&&off>0)&&!niShed(),wet=wetness>.2?mix(1,.72,wetness):1
 let v=WD.v,target=0,rate=1.25+(grass?1.4:0) // rolling on
 if(fuel<=0||held){rate=held?5:1.2}
 else if(brk){if(v>.12){rate=7.5}else{target=-2.7;rate=1.9}}
 else if(stopped){rate=6}
 else if(acc){target=19*wet;rate=v<0?6:2.2+1.5*ease(v/4)}
 else if(cruise||NI.cg){target=(NI.cg?11:12.5)*wet;rate=v>target?1.4:2.4}
 if(grass&&target>7.5)target=7.5;if(grass&&v>7.5)rate=max(rate,3)
 v+=clamp(target-v,-rate*dt,rate*dt)
 // steering: quick at walking pace, calm at speed; the wheel comes back by itself, the car does not turn by itself
 WD.free=dir?0:WD.free+dt;let want=dir*.52/(1+Math.pow(abs(v)/8.5,1.35))
 if(!dir&&(NI.cg||cruise&&WD.free>.7)&&v>3){const look=7+v*.9,gx=wdMid(t0+look)+(NI.cg?0:clamp(off,-1.9,1.9)),e=Math.atan2(-(gx-x0),look)-yaw0;want=clamp(Math.atan2(sin(e),Math.cos(e))*(NI.cg?1.1:.55),NI.cg?-.12:-.035,NI.cg?.12:.035)}
 const k=dir?1.25:1.9;WD.steer+=clamp(want-WD.steer,-k*dt,k*dt);const cur=Math.tan(WD.steer)/2.82;for(const tire of tires){const j=tire.parent;if(j.position.z<0)j.rotation.y=Math.atan2(2.82*cur,1+j.position.x*cur)}
 const ds=v*dt;let yaw=yaw0+ds*cur;let x=x0-sin(yaw)*ds,t=t0+Math.cos(yaw)*ds;const m=wdMid(t),end=wdEnd()
 if(x-m>R){x=m+R;v*=1-2.5*dt}if(x-m<-L){x=m-L;v*=1-2.5*dt}if(t>end){t=end;v=min(v,0);if(clock-WD.said>6){WD.said=clock;say(niIs('after','end')?NI.radio===2?'再往前是河。今天先到这儿。':'收音机还在水文站呢，先回去拿。':'前面的路整个淹了，过不去。',4)}}if(t<-43){t=-43;v=max(v,0);if(clock-WD.said>6){WD.said=clock;say('隧道那头过不去，桥断了。',4)}}
 let h=wdBlocked(x,t,yaw)
 if(h&&abs(v)<4&&!wdBlocked(x0,t0,yaw0)){const X=x0-sin(yaw0)*ds,Z=t0+Math.cos(yaw0)*ds;if(!wdBlocked(X,Z,yaw0)){h=null;x=X;t=Z;yaw=yaw0}} // the tail would swing into it: roll straight first
 if(h&&!wdBlocked(x0,t0,yaw0)){const f=abs(v);if(f>1.2){auPlay('thud',min(1,.25+f/14));WD.shake=min(1,f/9);integrity=max(5,integrity-max(0,f-3)*.9);if(f>4&&clock-WD.said>5){WD.said=clock;say(['哎呀。慢点，慢点。','撞上了……车没事吧。','得绕过去，别硬顶。'][Math.floor(clock)%3],3)}}v=f>1.2?-Math.sign(v)*min(1.6,f*.22):0;x=x0;t=t0;wagon.rotation.y=yaw0;WD.steer*=.4}
 else{d=t;wagon.position.x=x;wagon.position.z=-t;wagon.rotation.y=yaw}
 wdWedged(dt,acc||brk)
 v=WD.un?0:v;WD.v=v;speed=abs(v)<.02?0:abs(v);travel+=ds;lane=clamp(x-m,-2.64,2.64);turn=clamp(WD.steer*5.3,-1.15,1.15);if(grass&&abs(v)>6)integrity=max(5,integrity-dt*.12)
 // the body: what the wheels go over
 const cx=Math.cos(yaw),sx=sin(yaw),g=(a,b)=>wdRough(x+a*cx+b*sx,t+a*sx-b*cx,!grass),q=min(1,abs(v)/5),fl=g(-.75,-1.4),fr=g(.75,-1.4),rl=g(-.75,1.4),rr=g(.75,1.4),K=1-Math.exp(-dt*13)
 WD.h+=((fl+fr+rl+rr)/4*q-WD.h)*K;WD.roll+=(((fr+rr)-(fl+rl))/3*q-WD.steer*v*.012-WD.roll)*K;WD.pitch+=(((rl+rr)-(fl+fr))/5.6*q*-1-WD.pitch)*K;WD.shake*=Math.exp(-dt*5)
 wagon.position.y=.012+WD.h+WD.shake*.02*sin(clock*71);wagon.rotation.order='YXZ';wagon.rotation.x=WD.pitch+WD.shake*.012*sin(clock*63);wagon.rotation.z=WD.roll+WD.shake*.014*sin(clock*57)
 if(shift>0){shift+=dt/1.1;if(shift>=1)shift=0}else if(speed>5.3&&gearNo===1||speed>11.4&&gearNo===2||speed>16.8&&gearNo===3){gearNo++;shift=.001}else if(gearNo>1&&speed<[0,0,3.6,9.5,15.2][gearNo]){gearNo--;shift=.001}
 pose(turn,shift);action(speed<.18&&!acc&&!brk?'E　下车':null,enterWalk);wdPlaces()
}
function wdPlaces(){ // arriving is stopping there, not being stopped
 const at=(t,r)=>abs(d-t)<r&&speed<.3,once=k=>{if(WD.arr[k])return false;WD.arr[k]=1;return true}
 if(leg===0&&at(181,22)&&once('w'))routeArrival()
 if(leg===0&&d>207){leg=1;seen=true;discovered.white=discovered.fork=true;branch='';buttons();saveCamp();if(!fixed)say('窗还没补……算了，先走吧。',4)}
 if(leg===1&&!NI.halt&&at(NI.SHED,16)&&(niIs('after')?NI.radio!==2:niShed())&&once(niIs('after')?'s2':'s'))routeArrival()
 if(niIs('race','hit')&&at(NI.SHED,26)&&!niShed()&&once('in'))say('棚子在路右边，够宽，直接开进去吧。',5)
 if(niIs('after')&&NI.radio===2&&at(NI.LAST,18)&&once('l'))routeArrival()
}
{const dn=departNext;departNext=function(...a){const r=dn(...a);if(niOn()){cruise=false;buttons()}return r}}
{const h=document.getElementById('help');new MutationObserver(()=>{if(niOn()&&/刹车/.test(h.textContent)&&!/倒车/.test(h.textContent))h.textContent=h.textContent.replace(/S\s*刹车/,'S 刹车/倒车')}).observe(h,{childList:true,characterData:true,subtree:true})}
{const p0=drive;drive=dt=>niIs('pre')?pose(0,0):niOn()?wdDrive(dt):p0(dt)
 const m0=monitor;monitor=dt=>{const i=integrity;m0(dt);if(niOn())integrity=i}
 const a0=auto;auto=()=>{if(!niOn())return a0();if(mode!=='drive'||transfer)return;stopped=false;cruise=!cruise;if(cruise)say('车速先稳住，方向还是自己来。',3);buttons()}
 const b0=routeButton;routeButton=()=>niOn()?'':b0()
 const pk=park;park=()=>{pk();WD.steer*=.5}
 const c0=camera;camera=function(){if(speed===0&&abs(WD.v)>.3)WD.v=0;c0();if(mode==='drive'&&!chase&&!transfer&&niOn())cam.rotation.z+=wagon.rotation.z*.6}
}
// ---------- what stands and lies along it
{const h=homeScene;homeScene=()=>{h();if(NI.ready)wdScene()}}
function wdBox(x,t,w,l,yaw=0,say){WD.obs.push({x,z:-t,w,l,s:sin(yaw),c:Math.cos(yaw),say});obstacles.push([x-abs(w*Math.cos(yaw))-abs(l*sin(yaw)),x+abs(w*Math.cos(yaw))+abs(l*sin(yaw)),-t-abs(l*Math.cos(yaw))-abs(w*sin(yaw)),-t+abs(l*Math.cos(yaw))+abs(w*sin(yaw))].map((v,i)=>v+(i%2?-.1:.1)));obstacles[obstacles.length-1].wd=1}
function wdScene(){
 WD.bumps=[];const R=vlRnd(4711),tar=pavement(false),plaster=[0xcbb894,0xb9b3a2,0xa9b0a6,0xc4a58c].map(c=>paint(1,c)),brick=paint(1,0x9a5f49),dirt=mat(0x5b5140)
 const spot=(t,f)=>{const g=group(scene,wdMid(t),0,-t);g.rotation.y=-Math.atan2(wdMid(t+1)-wdMid(t-1),2);g.updateMatrixWorld(true);const s=group(g);f(s,g,(x,z)=>g.localToWorld(V(x,0,z)));batch(s);WD.groups.push([g,t]);return g}
 const solid=(at,x,z,w,l,yaw,g)=>{const p=at(x,z);wdBox(p.x,-p.z,w,l,(g?.rotation.y||0)+yaw)}
 const hulk=(t,kind,x,yaw,col,s,roll=0,y=0)=>spot(t,(S,g,at)=>{const b=vlBuilder();VL.dead=true;vlCar(b,vlAt(x,y-.05,0,yaw,0,roll),kind,col,vlRnd(s));const q=b.done();q.deleteAttribute('kind');const m=new T.Mesh(q,NI.carMat);m.castShadow=m.receiveShadow=true;g.add(m);const B=VL_BODY[kind]||{w:1.2,L:kind==='bus'?10.6:6.8};solid(at,x,0,roll>1?B.roof*.5||1.2:B.w,B.L/2,yaw,g);for(let i=0;i<5;i++)box(S,[0x9fb2b8,0x3b3a3c,0x7a4a38][i%3],x+(R()-.5)*4,.02,(R()-.5)*5,.10+.25*R(),.02,.08+.3*R()).rotation.y=R()*3})
 const tree=(t,x,yaw,h,name)=>spot(t,(S,g,at)=>{if(!RL.ok)return;const k=RL.geo[name+'_0'],sc=h/RL.info.sprites[name].height,m=new T.Mesh(k,rlMaterial('nature'));m.scale.setScalar(sc);m.position.set(x,.30,0);m.rotation.set(0,yaw,0);m.rotateZ(-PI/2+.05);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=rlDepth();g.add(m);const L=h*.42;solid(at,x+Math.cos(yaw)*L*.92,-sin(yaw)*L*.92,L,.55,yaw,g);for(let i=0;i<14;i++)rod(S,wood,[x+R()*h*.8,.03,(R()-.5)*3],[x+R()*h*.8,.05+.1*R(),(R()-.5)*3],.015+.02*R(),5);oval(S,dirt,x-.7,.25,0,1.1,.9,1.2)})
 const pole=(t,x,yaw,len=8)=>spot(t,(S,g,at)=>{const q=group(S,x,.16,0);q.rotation.y=yaw;const c=cylinder(q,wood,len/2,0,0,.13,len,10);c.rotation.z=PI/2;box(q,leather,len-.6,.12,0,.13,.15,2.5);for(const z of [-1,0,1])cylinder(q,petrol,len-.6,.24,z,.08,.12,8);for(let i=0;i<3;i++){let p=[len-.6,.2,i-1];for(let j=0;j<5;j++){const n=[p[0]+.7+R(),.02,p[2]+(R()-.5)*1.6];rod(q,black,p,n,.014,4);p=n}}solid(at,x+Math.cos(yaw)*len/2,-sin(yaw)*len/2,len/2,.32,yaw,g)})
 const slab=(t,x,n=5)=>spot(t,(S,g,at)=>{for(let i=0;i<n;i++){const w=1.1+R()*1.3,l=1+R()*1.4,q=box(S,tar,x+(R()-.5)*2.4,.05+R()*.05,(i-n/2)*1.15,w,.14,l);q.rotation.set((R()-.5)*.16,(R()-.5)*.8,(R()-.5)*.18)}for(let i=0;i<16;i++)box(S,0x6a675f,x+(R()-.5)*4.4,.04,(R()-.5)*n*1.5,.06+.2*R(),.06+.1*R(),.06+.2*R());const p=at(x,0);WD.bumps.push({t:-p.z,x:p.x,r:n*.75,w:2.0,h:.15})})
 const pit=(t,x,w=1.7)=>spot(t,(S,g,at)=>{const h=mesh(g,new T.CircleGeometry(w,22),new T.MeshLambertMaterial({color:0x2b2926}),x,.029,0);h.rotation.x=-PI/2;h.scale.y=.75;h.castShadow=false;const q=mesh(g,new T.CircleGeometry(w*.74,18),NR.water||mat(0x55656b),x+.1,.034,.05);q.rotation.x=-PI/2;q.scale.y=.7;q.castShadow=false;for(let i=0;i<13;i++){const a=i/13*6.28;const b=box(S,tar,x+Math.cos(a)*w*1.05,.04,sin(a)*w*.8,.35+.35*R(),.09,.3+.3*R());b.rotation.set((R()-.5)*.5,a,(R()-.5)*.5)}const p=at(x,0);WD.bumps.push({t:-p.z,x:p.x,r:w,w:w,h:-.17})})
 const rocks=(t,x,n=9)=>spot(t,(S,g,at)=>{for(let i=0;i<n;i++){const a=R(),s=.35+R()*.9,X=x+(R()-.5)*5,z=(R()-.5)*5,o=oval(S,[0x7b766c,0x8b8375,0x6b6860][i%3],X,s*.35,z,s*.8,s*.6,s*.7);o.rotation.set(R()*3,R()*3,R()*3);if(s>.55)solid(at,X,z,s*.62,s*.58,0,g)}for(let i=0;i<26;i++)box(S,0x6f6a60,x+(R()-.5)*8,.05,(R()-.5)*8,.1+.2*R(),.1,.1+.2*R())})
 // a house that has come down: walls broken off at different heights, a piece of roof, what was inside
 const ruin=(t,x,yaw,s)=>spot(t,(S,g,at)=>{const r=vlRnd(s),q=group(S,x,0,0);q.rotation.y=yaw;const W=5.5+r()*3,D=4.5+r()*2,c=plaster[s%4];box(q,0x7d776a,0,.06,0,W+.6,.14,D+.6);const side=(ax,az,bx,bz,door)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.round(L/.62),a=-Math.atan2(bz-az,bx-ax);let h=.6+r()*2.6;for(let i=0;i<n;i++){h=clamp(h+(r()-.5)*1.5,.25,3.1);if(door&&i>n*.4&&i<n*.4+2)continue;const u=(i+.5)/n,X=mix(ax,bx,u),Z=mix(az,bz,u),win=i%4===2&&h>2.1,w=L/n+.01;if(win){for(const [y,H] of [[.5,1.0],[h-.25,.5]]){const m=box(q,c,X,y,Z,w,H,.22);m.rotation.y=a}}else{const m=box(q,c,X,h/2,Z,w,h,.22);m.rotation.y=a}const b=box(q,brick,X,h+.03,Z,w*.96,.10+.16*r(),.20);b.rotation.y=a}}
  side(-W/2,-D/2,W/2,-D/2,true);side(W/2,-D/2,W/2,D/2);side(W/2,D/2,-W/2,D/2);side(-W/2,D/2,-W/2,-D/2);const f=box(q,paint(0,0x7d4a3a),-W*.12,1.15,D*.08,W*.72,.10,D*.8);f.rotation.set(.32,.2,.38);for(let i=0;i<4;i++)rod(q,wood,[(r()-.5)*W,.1,(r()-.5)*D],[(r()-.5)*W,1.2+r()*1.6,(r()-.5)*D],.06,6);for(let i=0;i<34;i++){const m=box(q,i%3?0x8d8575:brick,(r()-.5)*(W+3),.08,(r()-.5)*(D+3),.15+.4*r(),.12+.18*r(),.15+.35*r());m.rotation.set(r(),r()*3,r())}
  box(q,[0x8c4a3a,0x4d6a78,0x6f7a52][s%3],W*.2,.38,-D*.1,1.7,.42,.75);box(q,[0x8c4a3a,0x4d6a78,0x6f7a52][s%3],W*.2,.72,-D*.1+.34,1.7,.5,.14);box(q,0xd8d2c2,-W*.3,.55,D*.2,.6,1.05,.6);const p=at(x,0);WD.obs.push({x:p.x,z:p.z,w:W/2,l:D/2,s:sin(g.rotation.y+yaw),c:Math.cos(g.rotation.y+yaw)});obstacles.push([p.x-W/2,p.x+W/2,p.z-D/2,p.z+D/2])})
 // out of the shelter
 hulk(30,'sedan',2.4,.35,'#6f5a4a',3);ruin(44,-13.5,.3,11);ruin(47,14.2,-.2,12);tree(60,-7.6,.12,10.2,'dead_a');hulk(70,'hatch',5.7,2.4,'#8d8f86',5);ruin(74,-14.6,-.15,13);slab(82,-1.4,6);pole(96,7.2,PI+.16,8.6);hulk(104,'van',-6.2,.5,'#74766a',7,1.5,.9);ruin(100,14.0,.35,14);pit(114,1.7);ruin(120,-14,.1,15);hulk(127,'wagon',-2.6,PI-.45,'#59463a',9);rocks(140,3.0,6);hulk(150,'pickup',-5.6,.2,'#5f6d72',15);ruin(148,15.6,-.4,17)
 // and on
 let t=236,k=0;const col=['#7a6450','#62707a','#8a8878','#5a4438','#6d7258','#8b5a48'];while(t<4030){if(NI_STOPS.some(s=>abs(s.d-t)<46)){t+=30;continue}const s=R()<.5?-1:1,q=R();k++
  if(q<.20)tree(t,s>0?-7.4+R():7.4-R(),s>0?(R()-.5)*.3:PI+(R()-.5)*.3,9.5+R()*2,['dead_a','dead_b','elm_a','dead_c'][k%4]);else if(q<.42)hulk(t,['sedan','hatch','wagon','van','pickup'][k%5],s*(1.7+R()*1.4),(R()-.5)*1.3+(R()<.4?PI:0),col[k%6],40+k);else if(q<.52)pole(t,s>0?7.0:-7.0,s>0?PI+(R()-.5)*.5:(R()-.5)*.5,7.6+R());else if(q<.67)slab(t,s*1.5,4+Math.floor(R()*4));else if(q<.80)pit(t,s*(1.4+R()),1.2+R()*.7);else if(q<.90)rocks(t,s*3.2,7);else hulk(t,k%2?'bus':'truck',s*4.4,.5*s+(R()-.5)*.5,col[(k+2)%6],80+k)
  if(R()<.42)ruin(t+16,s*(14.5+R()*3),(R()-.5)*.9,100+k);if(R()<.5)hulk(t+22,['sedan','hatch','wagon'][k%3],-s*(6.6+R()*2),R()*6.2,col[(k+1)%6],140+k,R()<.3?PI:0,R()<.3?1.35:0);t+=62+R()*52}
 // the sheet of water past the shed
 const p=new T.Mesh(new T.PlaneGeometry(60,70),NR.water||mat(0x55656b));p.rotation.x=-PI/2;p.position.set(nrX(3372),.055,-3374);p.name='RL_NR_water';scene.add(p);WD.flood=p
}
{const n0=niTick;niTick=dt=>{n0(dt);const t=mode==='walk'?-walkPos.z:d;for(const [g,q] of WD.groups)g.visible=abs(q-t)<330&&!niIs('pre');if(WD.flood)WD.flood.visible=!niIs('after','end')&&abs(t-3370)<400}}
