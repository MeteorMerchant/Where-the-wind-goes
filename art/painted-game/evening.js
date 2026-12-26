/* The night indoors. When she stops for the night the game stops asking for things: she sits on the bed with the whole room in front of her,
   the cold is outside and visible, and there are five or six small things to do, none of them needed, all of them remembered in the morning.
   Light is split by the shell of the car itself (skin.js, evM): inside belongs to the lamp and the stove, outside to the rain. */
const EV={k:0,lw:0,sit:0,cur:0,curT:0,cook:0,warm:0,did:{},a:null,spots:[],flick:0,hw:0,wipe:null,fog:.0,sway:0}
const evOn=()=>niOn()&&niIs('night')&&!CG.on&&!workshopOpen
const evM=()=>homeLayout.side==='left'?-1:1
const evEye=()=>built.bed?V(.30*evM(),1.30,1.70):V(.22*evM(),1.29,1.06),evHead=()=>PI+.20*evM()
// ---------- things: curtains, stove, breath on the windows
function evCloth(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=(n=>()=>(n=n*16807%2147483647)/2147483647)(17);x.fillStyle='#d8c39a';x.fillRect(0,0,256,256);for(let i=0;i<900;i++){x.fillStyle=R()<.5?'#c4ab7c55':'#ecdcb855';x.fillRect(256*R(),256*R(),1+9*R(),1)}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const a=32+i*64+(j%2?16:-16),b=32+j*64,k=(i+j)%3;x.fillStyle=['#b4533c','#4f7a80','#c98a34'][k];for(let q=0;q<5;q++){const w=q*1.2566+i;x.beginPath();x.ellipse(a+9*Math.cos(w),b+9*sin(w),6.5,4.6,w,0,7);x.fill()}x.fillStyle='#f3e6c4';x.beginPath();x.arc(a,b,4,0,7);x.fill();x.strokeStyle='#6d7a4c';x.lineWidth=2.4;x.beginPath();x.moveTo(a+3,b+13);x.quadraticCurveTo(a+8,b+22,a+2,b+29);x.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// one window's pair; P(s,v,o) gives the point at s along, v up, o out of the wall towards the room
function evPair(mat,P,s0,s1){const n=22,L=[];for(const side of [0,1]){const g=new T.BufferGeometry(),p=new Float32Array((n+1)*3*3),u=new Float32Array((n+1)*3*2),I=[];for(let i=0;i<=n;i++)for(let j=0;j<3;j++){u.set([i/n*1.5,j/2*1.3],(i*3+j)*2);if(i<n&&j<2){const a=i*3+j;I.push(a,a+3,a+1,a+1,a+3,a+4)}}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setIndex(I);const m=new T.Mesh(g,mat);m.frustumCulled=false;m.castShadow=false;EV.root.add(m);L.push(m)}
 return k=>{const half=(s1-s0)/2,w=mix(.13,half+.01,k);L.forEach((m,q)=>{const p=m.geometry.attributes.position;for(let i=0;i<=n;i++)for(let j=0;j<3;j++){const f=i/n,s=q?s1-w*(1-f):s0+w*(1-f),o=.022+(mix(.034,.011,k)*(1+.25*(1-j/2)))*(.5+.5*Math.cos(i*PI*.9+q))+.004*EV.sway*sin(i+clock*2)*(1-j/2),v=P(s,j/2,o);p.setXYZ(i*3+j,v[0],v[1],v[2])}p.needsUpdate=true;m.geometry.computeVertexNormals()})}}
function evInit(){
 const R=EV.root=group(wagon);R.name='EveningRoom';const cm=new T.MeshStandardMaterial({map:evCloth(),roughness:1,side:T.DoubleSide});
 // where the glass really is, in the car's own space
 wagon.updateMatrixWorld(true);const inv=wagon.matrixWorld.clone().invert(),B=name=>{const b=new T.Box3(),o=[];wagon.traverse(m=>{if(m.name===name)o.push(m)});for(const m of o)m.traverse(q=>{if(!q.isMesh)return;const a=q.geometry.attributes.position,M=inv.clone().multiply(q.matrixWorld),v=V();for(let i=0;i<a.count;i++)b.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(M))});return b}
 const t=EV.bt=B('glass-rear'),l=EV.bl=B('glass-rear-side--1')
 const side=s=>(a,v,o)=>[s*(.850-o),mix(.90,1.50,v),a],tail=(a,v,o)=>[a,mix(t.min.y-.03,t.max.y+.02,v),mix(t.max.z,t.min.z,v)-.05-o]
 EV.sets=[evPair(cm,side(-1),.40,1.70),evPair(cm,side(1),.40,1.70),evPair(cm,tail,-.80,.80)]
 for(const s of [-1,1])rod(R,chrome,[s*.835,1.505,.38],[s*.835,1.505,1.72],.006);rod(R,chrome,[-.80,t.max.y+.02,t.min.z-.06],[.80,t.max.y+.02,t.min.z-.06],.006)
 EV.set=k=>{for(const f of EV.sets)f(k);EV.setK=k};EV.set(0)
 // stove: grandfather's crate for a table, a tin with holes for a burner, a tin on top
 const g=EV.stove=group(R);box(g,wood,0,.60,0,.36,.26,.30);for(const y of [.52,.60,.68])box(g,paint(1,0x8a6238),0,y,.153,.36,.055,.012);rounded(g,pnCloth(0x9c4a3c),0,.737,0,.40,.012,.33,.004)
 cylinder(g,chrome,0,.768,0,.052,.052,18);for(let i=0;i<8;i++){const a=i*PI/4;box(g,mat(0x1c1a1c),.052*cos(a),.772,.052*sin(a),.010,.016,.010)}for(let i=0;i<3;i++){const a=i*2.094;rod(g,mat(0x3a3a3e),[.062*cos(a),.745,.062*sin(a)],[.040*cos(a),.826,.040*sin(a)],.004)}
 batch(g);const c=EV.can=group(R);cylinder(c,mat(0xb8552f),0,.050,0,.043,.10,20);cylinder(c,mat(0xefe2c4),0,.050,0,.0436,.036,20);cylinder(c,chrome,0,.099,0,.0435,.004,20);cylinder(c,mat(0x7d4226),0,.0985,0,.038,.006,18);rod(c,chrome,[.012,.09,0],[.075,.17,-.02],.0035);
 const sp=(col,f)=>{const k=document.createElement('canvas');k.width=k.height=64;f(k.getContext('2d'));const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,color:col}));R.add(s);return s},soft=x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffff');g.addColorStop(.4,'#fff7');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)}
 EV.flame=[0,1,2].map(i=>{const s=sp(i?0xffa24a:0x7fb4ff,soft);s.material.blending=T.AdditiveBlending;return s});EV.steam=[...Array(7)].map(()=>sp(0xf4e6d2,soft));EV.glow=sp(0xffb060,soft);EV.glow.material.blending=T.AdditiveBlending
 // breath and rain on the glass
 const w=EV.wc=document.createElement('canvas');w.width=512;w.height=256;const wx=w.getContext('2d');wx.fillStyle='#000';wx.fillRect(0,0,512,256);EV.wt=new T.CanvasTexture(w)
 const fm=EV.fm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{inv:{value:new T.Matrix4()},n:{value:SK.mat.uniforms.n.value},w:{value:EV.wt},t:{value:0},f:{value:0},r:{value:0},lw:{value:0},fl:{value:0},lp:{value:new T.Vector3()},hw:{value:0},hp:{value:new T.Vector3()}},
  vertexShader:'uniform mat4 inv;varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=(inv*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`precision highp float;uniform sampler2D n,w;uniform float t,f,r,lw,fl,hw;uniform vec3 lp,hp;varying vec3 p;
  void main(){float side=step(.80,abs(p.x))*step(-.5,p.z);vec2 u=side>.5?vec2(p.z,p.y):vec2(p.x,p.y+p.z*.12);float a=texture2D(n,u*vec2(.32,.45)).g,b=texture2D(n,u*1.9).r;
   float fg=f*(.50+.62*a)*(.62+.55*smoothstep(1.46,.96,p.y))*(.92+.16*b);
   if(side>.5&&p.x<0.){vec2 q=vec2((p.z-.42)/1.26,(p.y-.90)/.60);fg*=1.-.94*texture2D(w,q).r;}
   float col=0.,dr=0.;for(int i=0;i<2;i++){float s=i==0?26.:43.;float cx=floor(u.x*s),h=fract(sin(cx*12.98+float(i)*7.)*43758.5),h2=fract(h*91.7);float y=fract(-(p.y-.9)*(.9+h)-t*(.10+.22*h2)*r-h*7.)*1.;float dx=abs(fract(u.x*s)-.5-.16*sin(p.y*40.+h*9.));float on=step(.45,h2)*r;dr=max(dr,on*smoothstep(.20,.05,dx)*smoothstep(.10,.0,y));col=max(col,on*smoothstep(.17,.06,dx)*smoothstep(.85,.0,y)*.75);}
   float bead=smoothstep(.70,.80,texture2D(n,u*3.1).r)*smoothstep(.45,.6,texture2D(n,u*.7).b)*r;fg*=1.-col;
   float L=lw/(1.+1.1*dot(p-lp,p-lp)),H=hw/(1.+4.*dot(p-hp,p-hp));vec3 c=mix(vec3(.060,.095,.170),vec3(.55,.30,.115),clamp(L*1.15,0.,1.))+vec3(.40,.15,.03)*H+vec3(.25,.31,.42)*fl;
   float hl=max(dr,bead*.55);c=mix(c,vec3(.34,.42,.52)*(.5+L)+vec3(.55,.33,.14)*L+fl*.4,hl);gl_FragColor=vec4(c,clamp(fg*.86+hl*.62,0.,.94));
   #include <colorspace_fragment>
  }`})
 EV.panes=[];for(const name of ['glass-rear','glass-front','glass-front-side--1','glass-front-side-1','glass-rear-side--1','W07_Quarter_L','W07_Quarter_R']){const o=[];wagon.traverse(m=>{if(m.name===name)m.traverse(q=>{if(q.isMesh&&!o.includes(q))o.push(q)})});for(const q of o){const m=new T.Mesh(q.geometry,fm);m.renderOrder=6;m.visible=false;m.userData.ev=1;q.add(m);EV.panes.push(m)}}
}
{const h=homeScene;homeScene=()=>{h();if(NI.ready)evInit()}}
// ---------- where she sits
{const e0=cabinEnter;cabinEnter=function(){const was=cabinActive,r=e0();if(r&&!was&&evOn())evSit(true);return r}}
function evSit(now){EV.sit=1;if(now){cabinEye.copy(evEye());head=evHead();tilt=-.03}else cabinMoveTo(evEye(),evHead()-PI,-.15,1.0)}
function evStand(){if(!EV.sit)return;EV.sit=0;cabinMoveTo(V(cabinAisle(),1.27,.98),-PI+.0,-.12,.9)}
{const w0=cabinWalk;cabinWalk=function(dt){if(evOn()){if(head===0&&tilt===0&&EV.sit&&!cabinTween&&!EV.a){head=evHead();tilt=-.03}if(EV.a)return;if(EV.sit&&!cabinResting&&!cabinTween&&(keys.w||keys.a||keys.s||keys.d||Math.hypot(stickX,stickY)>.4)){evStand();return}}w0(dt)}
 const g0=cabinGetUp;cabinGetUp=function(){const r=g0();if(r&&evOn()){EV.sit=1;cabinMoveTo(evEye(),evHead()-PI,-.15,1.1)}return r}
 const n0=niNight;niNight=function(){EV.did={};NI.diary='';EV.cook=0;EV.fog=.25;EV.curT=EV.cur=0;const x=EV.wc?.getContext('2d');if(x){x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,512,256);EV.wt.needsUpdate=true}n0();if(mode==='rear'){cabinActive=true;evSit(true)}auMusic('home',true,.16)}}
// ---------- one action at a time, seen through her own eyes
function evAct(id,sec,eye,look,f,done){const e=V(...eye),L=V(...look).sub(e).normalize();EV.a={id,t:-.55,sec,eye,look,f,done};cabinMoveTo(e,Math.atan2(-L.x,-L.z),Math.asin(L.y),.55);action(null,null)}
const evBack=()=>cabinMoveTo(evEye(),evHead()-PI,-.15,.7)
function evStove(){const m=evM();return built.bed?[-.24*m,0,1.02]:[-.14*m,0,.66]}
function evCook(){
 if(!life.rations){say('罐头吃完了。喝口热水也行。',3);return}const m=evM(),[x,,z]=evStove();EV.can.visible=false
 evAct('cook',3.4,[.14*m,1.26,z+.44],[x,.80,z],(t,e,a)=>{const lit=t>1.9,k=ease(t/.8);EV.can.visible=t>2.6;const mp=[mix(x+.10*m,x+.045,ease((t-.9)/.8)),mix(.98,.835,ease((t-.9)/.8)),z+.05];EV.match=t>.7&&t<2.5?mp:null;if(lit&&!EV.cook)EV.cook=.01
  const h=m>0?0:1,L=[null,null];L[1-h]={p:[mp[0]+.05*m,mp[1]+.045-(1-k)*.3,mp[2]+.06],f:[-.5*m,-.45,-.7],n:[0,1,.1],c:[.72,.78,.84,.9]};if(t>2.2)L[h]={p:[x-.02*m,mix(1.05,.90,ease((t-2.2)/.5)),z+.02],d:[0,1,0],b:[.5*m,0,1],c:[.5,.54,.58,.62],k:.045};rfEyes(e,a,L)},()=>{EV.match=null;EV.can.visible=true;think('ev_cook')})
 auPlay('thud',.10,{rate:3})}
function evEat(){const m=evM(),[x,,z]=evStove()
 evAct('eat',4.6,[.12*m,1.25,z+.42],[x+.10*m,.98,z+.12],(t,e,a)=>{const up=ease(t/1.1),b=t>1.4?.5-.5*Math.cos((t-1.4)*2.6):0,y=mix(.90,1.03,up)+.05*b,p=[mix(x,x+.13*m,up),y,mix(z,z+.13,up)+.05*b];EV.can.position.set(p[0],y-.05,p[2]);EV.can.visible=true;const L=[-1,1].map(s=>({p:[p[0]+s*.050,y-.005,p[2]+.012],f:[-s*.15,.55,-.8],n:[s,.05,.35],c:[.42,.46,.5,.55]}));rfEyes(e,a,L)},()=>{EV.cook=0;EV.can.visible=false;EV.did.cook=1;life.rations--;life.hunger=min(100,life.hunger+58);life.stamina=min(100,life.stamina+14);BD.w=min(100,BD.w+16);syncUtilities();saveCamp();think('ev_eat')})}
function evWipe(){EV.did.wipe=1;evAct('wipe',3.2,[-.20,1.28,1.12],[-.86,1.18,1.00],(t,e,a)=>{const u=clamp((t-.3)/2.5),z=1.02+.27*sin(u*PI*3),y=mix(1.36,1.05,u);if(u>0&&u<1)evRub(z,y,34);rfEyes(e,a,[{p:[-.852,y-.02,z],f:[-.1,.85,-.25*Math.cos(u*PI*3)],n:[1,.05,0],c:[.06,.04,.05,.08]},null])},()=>{EV.look=1;think('ev_wipe')})}
function evRub(z,y,r){const x=EV.wc.getContext('2d'),X=(z-.42)/1.26*512,Y=(1-(y-.90)/.60)*256,g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'#fff');g.addColorStop(.72,'#fffd');g.addColorStop(1,'#fff0');x.globalCompositeOperation='lighten';x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r);x.globalCompositeOperation='source-over';EV.wt.needsUpdate=true}
function evCurtain(){const m=evM(),go=EV.curT?0:1;if(go&&!(fixed||NI.where==='shed')){say('窗还破着，风一吹全掀起来了，挂不住。',3.5);return}
 evAct('cur',2.3,[-.12,1.29,1.30],[-.84,1.22,.95],(t,e,a)=>{const u=ease((t-.4)/1.4);EV.cur=go?u:1-u;const w=mix(.13,.66,EV.cur);rfEyes(e,a,[{p:[-.795,1.24,1.70-w-.02],f:[-.15,.85,go?-.2:.2],n:[1,.1,0],c:[.55,.6,.66,.7]},{p:[-.795,1.27,.40+w+.02],f:[-.15,.85,go?.2:-.2],n:[1,.1,0],c:[.55,.6,.66,.7]}])},()=>{EV.curT=EV.cur=go;if(go){EV.did.cur=1;think('ev_cur')}})
 auPlay('book',.35,{rate:.6})}
// ---------- the page for tonight: she draws the car from outside, and picks what to write under it
const EV_W={out:['写写外面',()=>NI.where==='shed'?'外面一直在下，棚顶响得像有人往上倒豆子。'+(built.lamp?'车里就这一盏灯，照得到的地方全是我的东西。':'车里只有炉子那一点光，照得到的地方全是我的东西。'):'外面一直在下，车顶响得像有人往上倒豆子。'+(built.lamp?'车里就这一盏灯，照得到的地方全是我的东西。':'车里只有炉子那一点光，照得到的地方全是我的东西。')],ye:['写写爷爷',()=>'要是他在，肯定又要说我胶带贴歪了。歪是歪了点，可是没漏。我检查了三遍。'],next:['写写明天',()=>'明天先看看路还在不在。在的话往北走，不在的话，到时候再说吧。今天先这样。']}
{const e=document.createElement('div');e.id='evBook';e.hidden=true;e.innerHTML='<div><canvas width="720" height="450"></canvas><section><h2>第三天，夜里</h2><p></p><nav></nav></section></div>';document.body.append(e);EV.book=e;e.addEventListener('pointerdown',v=>v.stopPropagation())}
function evDraw(){ // tonight's car, from the road, through the pencil half of the brush
 const w=720,h=450,rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true}),c2=new T.PerspectiveCamera(40,w/h,.05,900),U=SK.mat.uniforms,on=wagon.localToWorld(V(-4.6,1.5,-3.4)),at=wagon.localToWorld(V(.3,1.0,.5));rt.depthTexture=new T.DepthTexture(w,h);rt.texture.minFilter=rt.texture.magFilter=T.LinearFilter;rt.texture.generateMipmaps=false
 c2.position.copy(on);c2.lookAt(at);c2.updateMatrixWorld(true);const s=[hemi.intensity,sun.intensity,outside.visible,view.visible,cabinHero.armRig.visible],out=new T.WebGLRenderTarget(w,h),K=['nb','nz','nw','k','ev','r'].map(n=>[n,U[n].value]),ar=renderer.shadowMap.autoUpdate
 hemi.intensity=2.4;sun.intensity=.6;outside.visible=true;view.visible=false;cabinHero.armRig.visible=false;for(const p of EV.panes)p.visible=false;renderer.setRenderTarget(rt);renderer.render(scene,c2);[hemi.intensity,sun.intensity,outside.visible,view.visible,cabinHero.armRig.visible]=s
 U.t.value=rt.texture;U.z.value=rt.depthTexture;U.px.value.set(1/w,1/h);U.nb.value=1;U.nz.value=0;U.nw.value=3;U.k.value=.8;U.ev.value=0;U.r.value=3;renderer.setRenderTarget(out);renderer.render(SK.scene,SK.cam);const b=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(out,0,0,w,h,b);renderer.setRenderTarget(null);for(const [n,v] of K)U[n].value=v
 const x=EV.book.querySelector('canvas').getContext('2d'),I=x.createImageData(w,h);for(let y=0;y<h;y++)I.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<I.data.length;i+=4)I.data[i]=255;x.putImageData(I,0,0);x.lineCap='round';x.strokeStyle='#2b303c66';x.lineWidth=1.6;const R=(n=>()=>(n=n*16807%2147483647)/2147483647)(5);for(let i=0;i<(EV.camp?0:90);i++){const X=w*R(),Y=h*R(),l=16+26*R();x.beginPath();x.moveTo(X,Y);x.lineTo(X-l*.22,Y+l);x.stroke()}rt.dispose();rt.depthTexture.dispose();out.dispose()}
function evWrite(){
 const e=EV.book,p=e.querySelector('p'),n=e.querySelector('nav');try{evDraw()}catch{}e.hidden=false;document.body.classList.add('nicard');keys={};releasePad();p.textContent='';n.innerHTML='';const btn=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=f;n.append(b)},close=()=>{clearInterval(EV.wi);e.hidden=true;document.body.classList.remove('nicard')}
 e.querySelector('h2').textContent=sbDay()+'，夜里';if(NI.diary){p.textContent=NI.diary;btn('合上',close);return}
 for(const [k,[t,f]] of Object.entries(EV.camp?AW_W:EV_W))btn(t,()=>{const s=f();n.innerHTML='';let i=0;EV.did.write=1;NI.diary=s;NI.diaryK=k;btn('合上',()=>{p.textContent=s;close();saveCamp()});EV.wi=setInterval(()=>{p.textContent=s.slice(0,++i);if(i%5===1)auPlay('book',.05,{rate:2.6+Math.random()});if(i>=s.length)clearInterval(EV.wi)},85)})
}
// ---------- what can be touched, and where
EV.L=[
 ['stove',()=>{const [x,,z]=evStove();return [x,.98,z]},()=>EV.cook>=18?'趁热吃':EV.cook>0?'':'热个罐头',()=>EV.cook>=18?evEat():evCook()],
 ['wipe',()=>[-.84,1.16,1.02],()=>EV.curT||EV.fog<.4||EV.did.wipe&&clock<(EV.wa||0)?'':'擦擦窗',()=>{EV.wa=clock+40;evWipe()}],
 ['cur',()=>[-.84,1.44,.62],()=>EV.curT?'拉开帘子':'拉上帘子',evCurtain],
 ['book',()=>[.52*evM(),.98,.78],()=>NI.diary?'看看本子':'写会儿本子',evWrite],
 ['radio',()=>[.03,1.02,-.70],()=>NI.radio===2&&!RR.open?'听收音机':'',()=>rrOpen()],
 ['lamp',()=>{const p=cabinLocal('lamp');return [p.x,p.y+.04,p.z]},()=>built.lamp?lampOn?'关灯':'开灯':'',()=>bdLamp()],
 ['heat',()=>{const p=cabinLocal('heater');return [p.x,p.y+.12,p.z]},()=>built.heater?utilities.heat?'关暖风':'开暖风':'',()=>bdWarm()],
 ['sit',()=>built.bed?[.26*evM(),.93,1.55]:[.4*evM(),.80,1.1],()=>EV.sit?'':built.bed?'坐回床上':'坐下',()=>evSit()],
 ['locker',()=>{const p=cabinLocal('locker');return [p.x,p.y+.05,p.z]},()=>built.locker?cabinDrawerTarget?'推回抽屉':'翻翻抽屉':'',()=>{EV.sit=0;cabinUse('locker')}],
 ['bed',()=>built.bed?[.26*evM(),.93,1.18]:[.45*evM(),.80,.80],()=>built.bed?EV.camp?'躺下听水声':'躺下听雨':'蜷着睡',()=>built.bed?(EV.sit=1,cabinLie()):niSleep()]]
function evSpots(){
 const box=$('cabinHotspots');if(!EV.b)EV.b=EV.L.map(([id])=>{const b=document.createElement('button');b.type='button';b.className='cabinHotspot evspot';b.hidden=true;box.append(b);return b})
 const on=evOn()&&mode==='rear'&&!cabinResting&&!cabinTween&&!EV.a&&!transfer&&!lifeJob&&!BD.act&&!document.body.classList.contains('nicard')&&!RR.open;if(on)cabinTargets.forEach(t=>t.b.hidden=true)
 let best=null,bd=9,bi=-1;EV.L.forEach(([id,at,tx,f],i)=>{const b=EV.b[i],s=on?tx():'';b.hidden=true;if(!s)return;const p=wagon.localToWorld(V(...at())).project(cam);if(p.z>1||abs(p.x)>.95||abs(p.y)>.86)return;b.hidden=false;if(b.textContent!==s)b.textContent=s;b.style.left=(p.x*.5+.5)*innerWidth+'px';b.style.top=(.5-p.y*.5)*innerHeight+'px';b.onclick=f;const q=Math.hypot(p.x,p.y*.7)*(id==='pot'||id==='gap'||id==='lift'?.15:1);b.classList.toggle('dot',!touch);b.classList.toggle('urgent',id==='pot'||id==='gap'||id==='lift');if(q<bd){bd=q;best=[s,f];bi=i}});if(bi>=0)EV.b[bi].classList.remove('dot');if(touch&&on){const P=[];for(const b of EV.b){if(b.hidden)continue;let x=parseFloat(b.style.left),y=clamp(parseFloat(b.style.top),70,innerHeight*.62);for(let k=0;k<8;k++){const h=P.find(q=>abs(q[0]-x)<104&&abs(q[1]-y)<40);if(!h)break;y=h[1]+41;if(y>innerHeight*.66){y=h[1];x=h[0]+106}}if(x<130&&y>innerHeight-170)x=170;b.style.left=x+'px';b.style.top=y+'px';P.push([x,y])}}
 if(on){if(best&&!touch)action('E　'+best[0],best[1]);else action(null,null)}}
{const l0=cabinLabels;cabinLabels=function(){if(evOn()&&!cabinResting){cabinTargets.forEach(t=>t.b.hidden=true);return}l0()}
 const p0=niPrompt;niPrompt=function(){if(EV.a){evSpots();action(null,null);return}if(mode==='rear'&&!cabinResting&&NI.radio!==1){if(!transfer)evSpots();return}evSpots();if(cabinResting){if(!lifeJob||lifeJob.id==='rest')action(NI.lie>2||NI.t>8?'E　睡吧':null,NI.lie>2||NI.t>8?niSleep:null);NI.lie=(NI.lie||0)+min(.1,elapsed);if(NI.lie>45)niSleep();return}p0()}
 const a0=cabinAnimate;cabinAnimate=function(dt){a0(dt);evTick(min(.1,dt||0))}}
function evTick(dt){
 if(!EV.root)return;const night=evOn(),A=EV.a;if(!niIs('night')&&EV.b&&EV.bn)for(const b of EV.b)b.hidden=true;EV.bn=niIs('night');if(A&&!night){EV.a=null}else if(A){A.t+=dt;if(A.t>=0){A.f(min(A.t,A.sec),A.eye,A.look);if(A.t>=A.sec){EV.a=null;cabinHero.armRig.visible=false;const w=A.id==='wipe';A.done();if(!w)evBack();else setTimeout(()=>{if(evOn()&&!EV.a&&!cabinTween&&!cabinResting&&EV.sit)evBack()},9000)}}}
 if(EV.cook>0&&(!A||A.id!=='eat'))EV.cook+=dt;const boil=EV.cook>7;if(EV.cook>=18&&!EV.told){EV.told=1;if(!A)think('ev_hot')}if(!EV.cook)EV.told=0
 EV.fog=mix(EV.fog,night?clamp((EV.camp?.06:.46)+(utilities.heat?.16:0)+(boil?.30:0)+NI.t/900,0,1):0,1-Math.exp(-dt*(night?.10:.8)));if(EV.setK!==EV.cur||EV.cur>0&&EV.sway>.01)EV.set(EV.cur)
 EV.sway=night&&!NI.day?.35+.65*noise(clock*.5,3):0
}
// ---------- the light, just before the picture is taken
function evLight(){
 if(!EV.root)return;const U=SK.mat.uniforms,n=evOn()||EV.dawn>0,cab=mode==='rear'||mode==='drive'&&!chase||EV.dawn>0,want=n&&cab?1:0,dt=min(.1,elapsed),m=evM();EV.k=EV.dawn>0?EV.dawn:mix(EV.k,want,1-Math.exp(-dt*3));if(EV.k<.004)EV.k=0
 const lit=built.lamp&&lampOn&&!EV.dawn;if(lit!==EV.wasLit){EV.wasLit=lit;EV.lt=clock}const since=clock-(EV.lt??-9),fl=lit?since<.9?(noise(clock*23,1)>.42?1:.15):1:0;EV.lw=mix(EV.lw,fl,1-Math.exp(-dt*(lit&&since<.9?30:9)))
 const [x,,z]=evStove(),fire=EV.cook>0,ff=fire?.80+.35*noise(clock*7,5):0;EV.hw=mix(EV.hw,fire?ff:EV.match?.7:0,1-Math.exp(-dt*12));const hp=V(x,.83,z),lp=built.lamp?cabinLocal('lamp'):V(-.6,1.4,.93);lp.y=min(lp.y,1.36)
 EV.stove.position.set(x,0,z);EV.stove.visible=EV.k>0&&!EV.dawn&&(niIs('night'));if(EV.a?.id!=='eat')EV.can.position.set(x,.828,z);if(!fire&&!EV.a)EV.can.visible=false;if(!EV.stove.visible)EV.can.visible=false
 EV.flame.forEach((s,i)=>{const M=EV.match&&!fire,on=EV.stove.visible&&(fire||EV.match);s.visible=!!on;if(!on)return;const q=noise(clock*9+i*3,i),p=M?EV.match:[x+(i-1)*.016,.800,z];s.position.set(p[0],p[1]+(M?.012*i:.012*q),p[2]);const k=(M?.030:.052)*(.8+.5*q);s.scale.set(k*.8,k*(i?1.7:1.1),1);s.material.opacity=i?.55:.75})
 EV.steam.forEach((s,i)=>{const u=(clock*.24+i/7)%1,on=EV.can.visible&&EV.cook>5;s.visible=on;if(!on)return;s.position.set(EV.can.position.x+.03*sin(u*7+i),EV.can.position.y+.11+u*.42,EV.can.position.z+.02*cos(u*5+i));const k=.05+u*.17;s.scale.set(k,k*1.2,1);s.material.opacity=.20*sin(u*PI)*clamp((EV.cook-5)/5)})
 EV.glow.visible=EV.lw>.05&&EV.k>0;EV.glow.position.copy(lp).add(V(0,-.03,0));EV.glow.scale.setScalar(.55);EV.glow.material.opacity=.20*EV.lw
 if(EV.k>0){wagon.updateMatrixWorld(true);cam.updateMatrixWorld(true);U.evM.value.copy(wagon.matrixWorld).invert().multiply(cam.matrixWorld).multiply(cam.projectionMatrixInverse);U.lp.value.copy(lp);U.hp.value.copy(hp)
  if(built.lamp){homeLight.intensity=EV.lw*1.25;homeLight.distance=7;homeLight.decay=1.0;homeLight.color.setHex(0xffcf98)}
  if(!EV.dawn&&(EV.hw>.03)){PN.lamp.color.setHex(0xff8a3c);PN.lamp.intensity=EV.hw*1.3;PN.lamp.position.copy(wagon.localToWorld(V(x+.02,.95,z+.05)));EV.pl=1}else if(EV.pl){EV.pl=0;if(!(NI.radio===2&&(RR.open||radioState.on)))PN.lamp.intensity=0}
  const F=EV.fm.uniforms;F.inv.value.copy(wagon.matrixWorld).invert();F.t.value=clock;F.f.value=EV.fog;F.r.value=niShed()?.35:clamp(wetness*1.3);F.lw.value=EV.lw;F.fl.value=NI.flash||0;F.lp.value.copy(lp);F.hw.value=EV.hw;F.hp.value.copy(hp)
 }else if(EV.was&&built.lamp){homeLight.intensity=lampOn?3.2:0;homeLight.distance=2.8;homeLight.decay=2;applyHomeLayout()}EV.was=EV.k>0
 for(const p of EV.panes)p.visible=EV.k>0&&!EV.dawn;U.ev.value=EV.dawn>0?0:EV.k;U.lw.value=EV.lw;U.hw.value=EV.hw
 if(EV.k>0&&mode==='rear'&&!CG.on){const g=EV.sway;cam.rotation.z+=.0035*g*sin(clock*2.1)+.002*g*sin(clock*5.3);cam.position.y+=.0018*sin(clock*1.4)}
}
{const p0=paintFrame;paintFrame=function(){evLight();p0()}}
// ---------- finger on the glass: while she is at the window, dragging draws in the fog
{const ray=new T.Raycaster(),pl=new T.Plane(),hit=V(),w=$('world');let on=false;const at=e=>{if(!EV.look||!evOn()||EV.curT)return false;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const n=V(1,0,0).transformDirection(wagon.matrixWorld);pl.setFromNormalAndCoplanarPoint(n,wagon.localToWorld(V(-.86,1.2,1)));if(!ray.ray.intersectPlane(pl,hit))return false;const p=wagon.worldToLocal(hit.clone());if(p.z<.45||p.z>1.65||p.y<.92||p.y>1.48)return false;evRub(p.z,p.y,9);return true}
 addEventListener('pointerdown',e=>{if(e.target!==w)return;if(at(e)){on=true;e.stopImmediatePropagation()}},true);addEventListener('pointermove',e=>{if(on){at(e);e.stopImmediatePropagation()}},true);addEventListener('pointerup',()=>{on=false},true)
 const m0=cabinMoveTo;cabinMoveTo=function(...a){EV.look=0;return m0(...a)}}
// ---------- sound: the door is shut, so the rain is on the roof and not in her ears
{const s0=niSound;niSound=function(){s0();if(!ac||!NI.rainG)return;const inn=mode!=='walk'&&mode!=='cover'&&!muted&&!document.hidden,night=evOn()&&inn;if(night)NI.rainG.gain.setTargetAtTime(wetness*(EV.cur>.5?.012:.022),ac.currentTime,.5)
  if(!EV.ag){const mk=(f,type,freq,q)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);f(n.buffer.getChannelData(0),ac.sampleRate);b.type=type;b.frequency.value=freq;b.Q.value=q;g.gain.value=0;n.loop=true;n.connect(b).connect(g).connect(ac.destination);n.start();return g}
   EV.ag={low:mk(a=>{let y=0;for(let i=0;i<a.length;i++){y=y*.97+(Math.random()*2-1)*.17;a[i]=y}},'lowpass',420,.3),tap:mk((a,r)=>{for(let n=0;n<520;n++){const i=Math.random()*(a.length-1500)|0,f=380+900*Math.random(),v=(.15+Math.random()**3)*.7;for(let j=0;j<1400;j++)a[i+j]+=v*Math.exp(-j/150)*sin(j/r*2*PI*f)}},'lowpass',1500,.2),hiss:mk(a=>{for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*.4},'bandpass',2600,.7),bub:mk((a,r)=>{for(let n=0;n<60;n++){const i=Math.random()*(a.length-2600)|0,f=160+260*Math.random();for(let j=0;j<2400;j++)a[i+j]+=.5*Math.exp(-j/500)*sin(j/r*2*PI*f*(1+j/5000))}},'lowpass',900,.3),fan:mk((a,r)=>{let y=0;for(let i=0;i<a.length;i++){y=y*.95+(Math.random()*2-1)*.10;a[i]=y+.10*sin(i/r*2*PI*98)+.04*sin(i/r*2*PI*196)}},'lowpass',600,.3)}}
  const G=EV.ag,t=ac.currentTime,S=(g,v)=>g.gain.setTargetAtTime(night?v:0,t,.35),w=wetness||0,on=niOn()&&inn&&!CG.on&&!workshopOpen&&!chase&&!niIs('pre','sleep'),R_=(g,v)=>g.gain.setTargetAtTime(on?v*(night?1:mix(1,.62,clamp(speed/12))):0,t,.35);R_(G.low,w*.24);R_(G.tap,w*(niShed()?.13:.25));S(G.hiss,EV.cook>0?.030:0);S(G.bub,EV.cook>7?.10:0);S(G.fan,utilities.heat?.16:0)}}
// ---------- the morning: first her own eyes, the tailgate going up, then the land
{const c0=cgPlay;cgPlay=(sh,done,o)=>{if(!EV.wake)return c0(sh,done,o);EV.wake=0;const m=evM(),cur=EV.curT;let q
  q={sec:7.4,at:3.3,vo:sh[0].vo,open:0,start(){mode='rear';EV.dawn=1;EV.cur=0;EV.set(0)},late(t){const u=ease((t-1.5)/2.6);q.open=u;EV.cur=0;EV.dawn=1;cabinHero.armRig.visible=false;if(t>1.45&&!q.h){q.h=1;auPlay('thud',.35,{rate:1.3})}},cam:mv([[.30*m,1.24,.86],[.24*m,1.13,2.6],66],[[.28*m,1.27,1.02],[.16*m,1.20,3.4],62])}
  EV.wake=0;sh[0].vo=null;sh[0].cues=null;const st=sh[0].start;sh[0].start=()=>{cabinHero.armRig.visible=false;EV.dawn=0;EV.k=0;mode='drive';st?.()};return c0([q,...sh],()=>{EV.dawn=0;EV.k=0;mode='drive';cabinHero.armRig.visible=false;done()},o)}
 const d0=niDawn;niDawn=function(){EV.wake=1;EV.a=null;EV.sit=0;EV.cook=0;if(AU.name==='home')auFade(3);const L=life.stamina;d0();EV.wake=0;if(EV.did.cur||EV.did.cook)life.stamina=min(100,max(life.stamina,L)+10)}
 const g0=niPage;niPage=function(title,lines,btn){if(title==='第三天，夜里'){const D=EV.did;if(D.cook)lines.splice(3,0,[true,'睡前热了个罐头，喝得一滴不剩。']);if(D.cur)lines.splice(3,0,[true,'帘子一拉，外面就跟我没关系了。']);if(NI.diary)lines.push([null,'昨晚写的：'+NI.diary])}return g0(title,lines,btn)}}
