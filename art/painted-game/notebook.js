/* The memory that opens the game, told through her notebook. The evening she turns twenty she opens what her grandfather left, loads the car
   from his list (playable), and the power goes for good. Two days of drawings, the bridge, the tunnel, and then the page itself, lying open
   in the car on the third day. The set is his repair shop, built far behind the road and removed when it is over. */
const PN={z:2000,ob:[],items:[],got:0,open:0,step:'',folk:[]},PN_X=-1.6
{const h0=rlHeight;rlHeight=(x,z)=>z>1500?0:h0(x,z)}
function pnFolk(p,x,z,yaw,o={}){const g=group(p,x,0,z);g.rotation.y=yaw;const r=vlRnd(o.s||3),c=o.c||0x5a5f66,sit=o.sit,H=sit?-.42:0,q=group(g,0,H,0),coat=new T.CylinderGeometry(.155,.29,.80,12);mesh(q,coat,c,0,1.02,0);oval(q,c,0,1.40,0,.225,.15,.16);oval(q,0xd6a789,0,1.60,-.025,.092,.115,.10);oval(q,o.hood||c,0,1.625,.028,.125,.135,.125)
 if(sit){for(const s of [-1,1]){rod(q,0x3b3f49,[s*.10,.66,0],[s*.13,.80,-.44],.075,8);rod(q,0x3b3f49,[s*.13,.80,-.44],[s*.13,.46,-.52],.062,8)}for(const s of [-1,1]){rod(q,c,[s*.21,1.36,0],[s*.24,1.05,-.16],.058,8);rod(q,c,[s*.24,1.05,-.16],[s*.05,1.0,-.38],.05,8)}}
 else{g.legs=[-1,1].map(s=>{const l=group(q,s*.10,.70,0);rod(l,0x3b3f49,[0,0,0],[0,-.68,0],.072,8);box(l,0x2b2a2c,0,-.68,-.05,.10,.07,.24);return l});for(const s of [-1,1])rod(q,c,[s*.23,1.38,0],[s*.29,.92,o.cart?-.34:-.04],.055,8);if(!o.bare)rounded(q,o.pack||0x8a5a3c,0,1.20,.25,.36,.52,.24,.06);if(r()<.5)rounded(q,0x7d8a92,0,1.52,.25,.42,.14,.16,.05)}
 return g}
function pnScene(){
 const g=PN.g=group(scene,0,0,PN.z),S=group(g),wallc=paint(1,0xd8c7a4),dark=paint(0,0x5d7468),lab=(t,x,y,z,w,h,ry,b='#d9c9a2',f='#4b3a2c',s=60)=>{const l=label(S,t,x,y,z,w,h,b,f,s);l.rotation.y=ry;return l},ob=(x,X,z,Z)=>PN.ob.push([x,X,z,Z])
 // ground: a yard on a shoulder of the hill, the town far below
 const G=new T.PlaneGeometry(140,130,40,40);G.rotateX(-PI/2);const p=G.attributes.position,C=[],B=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),e=max(0,-z-15,abs(x)-26);p.setY(i,-.03-Math.pow(e,1.35)*.55+(e>0?1.4*(noise(x*.1,z*.1)-.5):0));const v=.8+.3*noise(x*.15,z*.15);C.push(.24*v,.24*v,.15*v,1);B.push(.8,.95,0,0)}G.setAttribute('color',new T.Float32BufferAttribute(C,4));G.setAttribute('bake',new T.Float32BufferAttribute(B,4));G.computeVertexNormals();const go=new T.Mesh(G,RL.ok?rlMaterial('terrain'):mat(0x4c5237));go.receiveShadow=true;g.add(go)
 box(S,pavement(true),.4,-.04,-2.6,10.6,.10,15)
 // the shop, open towards the yard
 box(S,wallc,-4.75,1.7,.3,.2,3.4,8.8);box(S,wallc,5.55,1.7,.3,.2,3.4,8.8);box(S,wallc,.4,1.7,4.7,10.5,3.4,.2);box(S,paint(0,0x8d4b38),.4,3.52,-.1,11.4,.18,10.4);for(const z of [-3.6,-.6,2.4])box(S,wood,.4,3.33,z,10.3,.20,.16);box(S,dark,.4,3.10,-4.12,10.6,.62,.12);lab('老 周 修 车',.4,3.10,-4.20,3.6,.46,PI,'#efe0b8','#8d3a2c',70);ob(-9,-4.4,-4.2,-3.9);ob(-5,-4.45,-4.2,4.8);ob(5.3,5.8,-4.2,4.8);ob(-5,6,4.45,5)
 for(const x of [-4.75,5.55])box(S,wood,x,1.7,-4.1,.24,3.4,.24)
 // bench, tool wall, shelves
 box(S,wood,4.95,.86,.9,1.0,.08,3.4);for(const z of [-.7,2.5])box(S,wood,4.95,.43,z,.9,.82,.08);ob(4.3,5.6,-.95,2.75);box(S,paint(0,0x7d8f86),5.42,1.85,.9,.04,1.2,3.0);const tl=vlRnd(9);for(let i=0;i<16;i++){const z=-.4+i*.17,y=1.55+.55*tl();rod(S,i%3?chrome:0x8d3a2c,[5.37,y,z],[5.37,y+.22+.12*tl(),z],.012,6);box(S,i%3?chrome:0x3c4650,5.37,y+.02,z,.03,.05,.07)}
 for(const y of [.55,1.15,1.75])box(S,wood,4.95,y,-2.35,.8,.05,2.0);for(const z of [-3.3,-1.4])box(S,wood,4.95,.95,z,.78,1.9,.05);ob(4.4,5.6,-3.45,-1.25);for(let i=0;i<13;i++)cylinder(S,[0x9c5d42,0x6b8790,0xc4a765,0x7d8a5e][i%4],4.75+.22*(i%2),[.67,1.27,1.87][i%3],-3.1+i*.12,.055,.17)
 box(S,wood,2.5,.76,3.2,1.3,.06,.8);for(const x of [1.95,3.05])for(const z of [2.9,3.5])box(S,wood,x,.38,z,.06,.74,.06);ob(1.75,3.25,2.7,3.7);for(let i=0;i<5;i++){const q=box(S,black,-4.2+.0,.22+i*.0,-2.6+i*.0,.01,.01,.01);if(i<3&&RL.ok){const t=new T.Mesh(RL.geo.tyre,rlMaterial('nature'));t.position.set(-4.1,.02+i*.2,-2.7);S.add(t)}}ob(-4.6,-3.55,-3.3,-2.1)
 lab('六 月',-4.63,2.0,.5,.62,.80,PI/2,'#f1ead6','#8d3a2c',80);lab('录取通知书　机械工程',1.0,1.75,4.58,.62,.42,PI,'#f3ecd9','#7a2f28',40);box(S,0x3f4d59,-1.6,2.3,4.58,1.5,.9,.03);const win=box(S,new T.MeshBasicMaterial({color:0x4d5f8c}),-1.6,2.3,4.56,1.35,.76,.02);PN.win=win
 // yard: pump, clothes line, fence, a bench
 cylinder(S,0x4f6a5e,6.9,.55,-8.2,.09,1.1);rod(S,0x4f6a5e,[6.9,1.05,-8.2],[6.5,1.15,-8.2],.05);rod(S,trim,[6.9,1.15,-8.2],[7.35,1.4,-8.2],.03);rounded(S,0x8f8a7c,6.3,.20,-8.2,.7,.40,.6,.03);ob(5.9,7.2,-8.6,-7.8);for(const x of [-9,9.6])for(let z=-14;z<4;z+=2)box(S,wood,x,.5,z,.10,1.0,.10);for(const x of [-9,9.6])for(const y of [.45,.85])box(S,wood,x,y,-5,.05,.09,18.2);for(let x=-9;x<10;x+=2.1)if(abs(x)>2.6)box(S,wood,x,.5,-14,.10,1.0,.10);batch(S)
 // the lamp that dies
 PN.bulb=mesh(g,ball,new T.MeshBasicMaterial({color:0xffe2a0}),1.6,2.86,.9);PN.bulb.scale.setScalar(.09);rod(g,black,[1.6,2.95,.9],[1.6,3.4,.9],.012,5);PN.lamp=new T.PointLight(0xffcf98,0,17,1.45);PN.lamp.position.set(1.6,2.7,PN.z+.9);scene.add(PN.lamp)
 // the gift
 const b=PN.box=group(g,2.5,.80,3.15);rounded(b,paint(1,0xa8794c),0,.09,0,.42,.18,.30,.012);PN.lid=group(b,0,.185,.15);rounded(PN.lid,paint(1,0xb58656),0,.02,-.15,.44,.045,.32,.01);for(const x of [-.10])box(PN.lid,0xc4442e,x,.045,-.15,.035,.006,.325);label(PN.lid,'满二十岁再拆',.07,.0440,-.15,.24,.10,'#f3ecd9','#2b303c',58).rotation.set(-PI/2,0,PI)
 PN.bk=group(b,-.04,.10,0);rounded(PN.bk,0x7c3b2c,0,.10,0,.20,.035,.26,.008);rounded(PN.bk,0xf0e6cd,.004,.10,0,.19,.026,.25,.004);PN.key=group(b,.13,.20,.03);const kr=ring(PN.key,chrome,0,0,0,.022,.004);kr.rotation.x=PI/2;rod(PN.key,chrome,[0,0,.02],[0,0,.085],.005,6);rounded(PN.key,0xefb52c,.03,-.002,-.02,.045,.008,.03,.003);PN.bk.visible=PN.key.visible=false
 // what is on the list
 const it=(id,name,x,y,z,f,text)=>{const q=group(g,x,y,z);f(q);batch(q);PN.items.push({id,name,root:q,x,z:z+PN.z,done:()=>!!PN['i_'+id],text})}
 it('cans','罐头',4.72,1.80,-2.0,q=>{for(let i=0;i<6;i++)cylinder(q,[0xb8552f,0xd0a648,0x5c7f86][i%3],(i%3)*.13-.13,.08+(i>2?.16:0),i>2?.02:0,.055,.15)},'能放三年的那种。爷爷每次都多买两箱。')
 it('water','水桶',6.3,.42,-7.6,q=>{rounded(q,0x7fa8b8,0,.19,0,.34,.38,.22,.04);cylinder(q,0xe0ddd0,.09,.40,0,.035,.05)},'院里的井水，压了三十年，没断过。')
 it('tools','工具箱',4.85,.90,1.5,q=>{rounded(q,0xb3422f,0,.12,0,.30,.22,.56,.02);rod(q,chrome,[0,.27,-.16],[0,.27,.16],.012);for(const z of [-.16,.16])rod(q,chrome,[0,.22,z],[0,.27,z],.01)},'每把扳手的柄上，都刻着一个「周」字。')
 it('med','药箱',-4.42,1.35,2.9,q=>{rounded(q,0xf0ead8,0,.13,0,.14,.26,.36,.02);box(q,0xc4362c,.075,.13,0,.01,.13,.04);box(q,0xc4362c,.075,.13,0,.01,.04,.13)},'碘酒、纱布，还有我小时候剩的半卷创可贴。')
 it('quilt','毯子',.55,.50,4.05,q=>{rounded(q,paint(3,0xb9644e),0,.10,0,.62,.20,.42,.05);rounded(q,paint(3,0x71948a),0,.24,0,.56,.10,.38,.04);box(q,wood,0,-.06,0,.7,.05,.48);for(const x of [-.3,.3])for(const z of [-.18,.18])box(q,wood,x,-.28,z,.05,.44,.05)},'他拿旧毛衣拼的。丑，但是暖。')
 it('fuel','油桶',-5.9,0,-5.6,q=>{rounded(q,0x5f7448,0,.24,0,.36,.46,.18,.03);box(q,black,0,.49,0,.18,.04,.05)},'满的。他说油箱和油桶，都别空着过夜。')
 it('photo','照片',2.9,1.55,4.55,q=>{box(q,wood,0,.0,0,.42,.32,.03);const t=label(q,'',0,0,-.02,.36,.26,'#cdb98c','#2b303c');t.rotation.y=PI;box(q,0xefb52c,.02,-.05,-.026,.15,.06,.004);box(q,0xc63f2b,-.09,-.035,-.026,.025,.08,.004);box(q,0x4d5a66,-.055,-.02,-.026,.03,.11,.004)},'他、我，还有刚刷完黄漆的车。')
 // the town, one row of windows after another
 PN.town=group(g);const wq=new T.PlaneGeometry(1.5,1.3),R=vlRnd(21);PN.rows=[];for(let k=0;k<10;k++){const n=46+k*12,m=new T.InstancedMesh(wq,new T.MeshBasicMaterial({color:0xffffff,fog:false}),n),c=new T.Color(),M=new T.Matrix4();m.frustumCulled=false;for(let i=0;i<n;i++){const a=(R()-.5)*(1.9),D=170+k*42+R()*34,s=.45+k*.07+R()*.4;M.compose(V(sin(a)*D,-40+R()*7+k*.5,-Math.cos(a)*D),new T.Quaternion().setFromAxisAngle(V(0,1,0),-a),V(s,s,1));m.setMatrixAt(i,M);m.setColorAt(i,c.set(R()<.75?0xffc873:0xfff0cf).multiplyScalar(.7+.5*R()))}PN.town.add(m);PN.rows.push(m)}
 const tp=new T.Mesh(new T.PlaneGeometry(1500,1100),mat(0x2a3430));tp.rotation.x=-PI/2;tp.position.set(0,-43,-480);g.add(tp);for(const [D,H,c,q] of [[640,74,0x33404c,3],[560,42,0x2b3742,9]]){const P=[],I=[];for(let i=0;i<=150;i++){const a=(i/150-.5)*2.6,h=-42+H*(.25+1.1*Math.pow(noise(a*3.1+q,q),1.4)+.30*noise(a*11+q,2)+.10*noise(a*37,q));P.push(sin(a)*D,-46,-Math.cos(a)*D,sin(a)*D,h,-Math.cos(a)*D);if(i){const b=i*2;I.push(b-2,b,b-1,b-1,b,b+1)}}const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();const m=new T.Mesh(G,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));m.frustumCulled=false;g.add(m)}
 // first day, first night: on the real road ahead of the shelter
 const r=PN.road=group(scene);const wreck=(kind,t,off,yaw,col,s)=>{const b=vlBuilder();vlCar(b,vlAt(route(t)+off,0,-t,yaw),kind,col,vlRnd(s));const q=b.done();q.deleteAttribute('kind');const m=new T.Mesh(q,NI.carMat);m.castShadow=m.receiveShadow=true;r.add(m)};VL.dead=true
 wreck('sedan',62,1.9,.10,'#8d9aa0',5);wreck('hatch',76,1.6,-.25,'#a65a48',8);wreck('wagon',93,-1.9,PI+.15,'#7f8a6a',12);wreck('van',112,2.0,.05,'#c2b9a2',15)
 for(const [t,o,s,c,cart] of [[47,-3.6,1,0x5d6470],[49.6,-3.1,2,0x7a5a48],[53,-3.9,3,0x4f6158],[56.4,-3.3,4,0x6a5a70,1],[57.6,-4.3,5,0x8a7a58],[62.5,-3.5,6,0x4b5568],[66,-3.2,7,0x705048],[71,-3.8,8,0x58685e]]){const f=pnFolk(r,route(t)+o,-t,PI,{s:s*7,c,pack:[0x8a5a3c,0x46606e,0x7d7a4a][s%3],cart});f.t0=t;f.o=o;PN.folk.push(f);if(cart){const k=group(f,0,0,-.75);box(k,chrome,0,.62,0,.5,.42,.75);rounded(k,0x8a6c4b,0,.92,0,.44,.24,.6,.05);rounded(k,0x5d7a86,.05,1.10,.1,.3,.18,.3,.05);for(const x of [-.2,.2])for(const z of [-.3,.3]){const w=cylinder(k,black,x,.08,z,.08,.04);w.rotation.z=PI/2}}}
 const n=PN.camp=group(scene,route(40)-2.4,0,-40);n.rotation.y=.12;box(n,paint(0,0x6d7a80),0,2.28,0,2.5,2.1,10);box(n,trim,0,1.12,0,2.3,.18,10.2);for(const z of [2.6,3.8])for(const x of [-1,1]){const w=cylinder(n,black,x,.5,z,.5,.3);w.rotation.z=PI/2}for(const x of [-.8,.8])box(n,trim,x,.55,-3.6,.14,1.1,.14);const tar=box(n,paint(3,0x5c7a88),2.35,1.62,-1.0,2.6,.03,5.6);tar.rotation.z=-.62;for(const z of [-3.6,1.6])rod(n,wood,[3.35,0,z],[3.35,.95,z],.035)
 for(const [x,z,y,s,c] of [[-.1,-1.6,-PI/2,1,0x6a5a48],[.2,-.7,-PI/2-.3,2,0x4f6070],[.0,.3,-PI/2+.2,3,0x7a4f48],[1.4,-2.7,PI-.5,4,0x5e6a50],[1.7,.9,-.6,5,0x64586c],[2.6,-1.9,PI/2+.2,6,0x4b5560]])pnFolk(n,x,z,y,{sit:1,s:s*5,c});for(let i=0;i<5;i++)rod(n,wood,[1.35+.2*Math.cos(i*1.3),.03,-.9+.2*sin(i*1.3)],[1.35,.2,-.9],.028,5);const fl=mesh(n,new T.ConeGeometry(.12,.36,7),new T.MeshBasicMaterial({color:0xff9a3c,fog:false}),1.35,.22,-.9);PN.fire=fl
 r.visible=n.visible=g.visible=false
 // the page on the third day
 const bk=PN.book=group(wagon,-.37,.985,-.30);bk.rotation.set(.62,0,0);const cv=()=>{const c=document.createElement('canvas');c.width=640;c.height=880;return c};PN.cv=[cv(),cv()];PN.tx=PN.cv.map(c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});box(bk,0x7c3b2c,0,-.012,0,.37,.012,.255);[-1,1].forEach((s,i)=>{const q=new T.PlaneGeometry(.175,.24,10,1);q.rotateX(-PI/2);const a=q.attributes.position;for(let j=0;j<a.count;j++){const x=(a.getX(j)*s+.0875)/.175;a.setY(j,.004+.016*Math.pow(sin(PI*min(1,x*1.02)),.7)*(1-x*.45))}q.computeVertexNormals();const m=mesh(bk,q,new T.MeshLambertMaterial({map:PN.tx[i],side:T.DoubleSide}),s*.0885,0,0);m.castShadow=false});rod(bk,0xefb52c,[.045,.028,.113],[.150,.026,.100],.0042,7);rod(bk,0x2b2620,[.045,.028,.113],[.036,.028,.1142],.0028,6);bk.visible=false
}
{const h=homeScene;homeScene=()=>{h();if(NI.ready)pnScene()}}
function pnPage(k){ // k 0..1 how much of the right page is written
 const F='Hand,"KaiTi",serif',paper=x=>{x.fillStyle='#f0e6cd';x.fillRect(0,0,640,880);x.strokeStyle='#9fb1b866';x.lineWidth=2;for(let y=110;y<860;y+=58){x.beginPath();x.moveTo(30,y);x.lineTo(610,y);x.stroke()}}
 if(!PN.left){PN.left=1;const x=PN.cv[0].getContext('2d');paper(x);const im=new Image();im.onload=()=>{x.save();x.beginPath();x.rect(40,70,560,400);x.clip();x.drawImage(im,150,620,1180,843,40,70,560,400);x.restore();x.strokeStyle='#d0383c';x.lineWidth=7;x.beginPath();x.moveTo(448,292);x.bezierCurveTo(390,270,350,220,300,214);x.lineTo(150,220);x.stroke();x.strokeStyle='#2b303c';x.lineWidth=3;x.strokeRect(40,70,560,400);x.fillStyle='#2b303c';x.font='40px '+F;x.fillText('桥断了。绕回西原。',60,540);x.font='34px '+F;x.fillText('爷爷的图上有条七号公路，',60,610);x.fillText('封了好几年，没人走。',60,665);x.fillText('没人走，也许是好事。',60,720);PN.tx[0].needsUpdate=true};im.src=SK_ATLAS.img}
 const L=[['第三天',52,92,'#a83a34'],['还是没有电，哪儿都没有。',38,176],['水：够四天。罐头：十一个。',38,240],['右后窗碎了，要补。',38,304],['车：还能开。',38,368],['我一个人。',38,464],['接下来，',46,600],['怎么办呢？',58,690]],N=L.reduce((n,l)=>n+l[0].length,0),want=Math.floor(k*N+.01);if(want===PN.wrote)return;if(want>(PN.wrote??99)&&ac&&!muted)pnScratch();PN.wrote=want
 const x=PN.cv[1].getContext('2d');paper(x);let n=want;for(const [t,z,y,c] of L){if(n<=0)break;x.fillStyle=c||'#2b303c';x.font=z+'px '+F;x.fillText(t.slice(0,n),52,y);n-=t.length}PN.tx[1].needsUpdate=true}
function pnScratch(){const n=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();n.buffer=ac.createBuffer(1,ac.sampleRate*.12|0,ac.sampleRate);const a=n.buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*sin(PI*i/a.length);f.type='bandpass';f.frequency.value=3800+Math.random()*1500;f.Q.value=1.4;g.gain.value=.05;n.connect(f).connect(g).connect(ac.destination);n.start()}
function pnHum(on){if(!ac)return;if(!PN.hum){const a=ac.createOscillator(),b=ac.createOscillator();PN.hum=ac.createGain();PN.hum.gain.value=0;a.frequency.value=100;b.frequency.value=200;a.type='triangle';a.connect(PN.hum);b.connect(PN.hum);PN.hum.connect(ac.destination);a.start();b.start()}PN.hum.gain.setTargetAtTime(on&&!muted?.010:0,ac.currentTime,on?.1:.02)}
function pnPlace(){d=-PN.z;wagon.position.set(PN_X,.012,PN.z);wagon.rotation.set(0,0,0);wagon.updateMatrixWorld(true)}
function pnWindow(ok){PN.win0??=[broken.visible,repaired.visible];broken.visible=ok?false:PN.win0[0];repaired.visible=ok?false:PN.win0[1]}
function pnStart(){
 if(!PN.g||campSample||routeSample){pnRest();return}
 niTo('pre');mode='walk';transfer=null;$('msg').hidden=true;document.body.classList.add('pn');PN.g.visible=true;PN.lamp.intensity=27;if(RL.ok)RL.wet.value=.10;PN.lamp.color.set(0xffcf98);PN.town.visible=true;for(const m of PN.rows)m.visible=true;journeyMinutes=1086;pnPlace();pnWindow(true);walkPos.set(1.5,1.59,PN.z+1.6);head=PI-.35;tilt=-.12;pnHum(true);buttons()
 cgPlay([
  {sec:6.4,book:1,say:'今年夏天，爷爷不在了。铺子我一个人看着。',pose:null,cam:mv([[8.6,2.0,-13.5],[1.2,1.6,.6],44],[[6.6,1.8,-11],[1.4,1.6,.8],42])},
  {sec:6.2,book:1,say:'他留了个盒子，写着：满二十岁再拆。',cam:mv([[3.75,1.55,1.75],[4.1,.98,3.15],40],[[3.95,1.35,2.25],[4.1,.95,3.15],34])}
 ],()=>{CG.root.forEach(o=>o.visible=false);PN.step='box';say('今天，正好二十。',4)})
}
function pnLetter(){
 PN.step='letter';keys={};releasePad();const c=document.getElementById('niCard');niPage('给你的',[[null,'钥匙是车的。车里那套辅助系统，是我一个件一个件焊出来的，用了十一年，全世界就这一套。'],[null,'别人眼里的废品，它看得出还能做什么。剩下的，靠你的手。'],[null,'本子是空的。路上看见什么，就画什么，记什么。'],[null,'先照单子把车装满，出去走一趟。—— 爷爷']],[['收好本子，去装车',()=>{PN.step='load';PN.bk.visible=PN.key.visible=false;pnList();say('罐头、水、药……这单子列得，像要走很久。',5)}]])
}
function pnList(){const e=document.getElementById('pnList');e.hidden=PN.step!=='load';e.innerHTML='<b>爷爷的单子</b>';for(const q of PN.items){const s=document.createElement('span');s.textContent=q.name;if(q.done())s.className='x';e.append(s)}}
{const e=document.createElement('div');e.id='pnList';e.hidden=true;document.body.append(e)}
function pnWalk(){
 const D=(x,z)=>Math.hypot(walkPos.x-x,walkPos.z-PN.z-z),left=PN.items.filter(q=>!q.done())
 if(PN.step==='box'){if(D(2.5,3.1)<2.1)action('E　拆开盒子',()=>{PN.step='opening';PN.bk.visible=PN.key.visible=true;PN.t=0;keys={};action(null,null)});else action(null,null);return}
 if(PN.step==='load'){const q=left.filter(q=>D(q.x,q.z-PN.z)<1.9).sort((a,b)=>D(a.x,a.z-PN.z)-D(b.x,b.z-PN.z))[0]
  if(q){action('E　拿上'+q.name,()=>{PN['i_'+q.id]=1;q.root.visible=false;pnList();say(q.text,5)});return}
  if(!left.length&&D(PN_X,0)<3.6){action('E　装好了，坐进去',pnDark);return}}
 action(null,null)
}
{const w=walk;walk=dt=>{if(NI.phase!=='pre'){w(dt);return}if(['opening','letter'].includes(PN.step)){PN.t=(PN.t||0)+dt;PN.lid.rotation.x=-1.9*ease(PN.t/1.1);PN.bk.position.y=.10+.05*ease((PN.t-.7)/.8);if(PN.step==='opening'&&PN.t>2.1)pnLetter();action(null,null);return}w(dt);pnWalk()}}
{const c=canStand;canStand=(x,z)=>{if(NI.phase!=='pre')return c(x,z);const X=x,Z=z-PN.z;if(X<-8.6||X>9.2||Z<-13.4||Z>4.4||abs(X-PN_X)<1.18&&abs(Z)<2.45)return false;return !PN.ob.some(([a,b,e,f])=>X>a-.18&&X<b+.18&&Z>e-.18&&Z<f+.18)}}
{const p=popup,o=openHome;popup=m=>{if(NI.phase!=='pre'||!m)p(m)};openHome=()=>{if(NI.phase!=='pre')o()}}
{const f=forecast;forecast=a=>niIs('pre')?{...climate.calm,key:'calm',label:'晴',next:'',remaining:900,cloud:.26,wind:.18}:f(a)}
{const l=locatedName;locatedName=()=>niIs('pre')?'老周修车':l()}
// ---------- the evening it stopped
function pnDark(){
 $('msg').hidden=true; PN.step='dark';document.getElementById('pnList').hidden=true;action(null,null);journeyMinutes=1337;const row=k=>PN.rows.forEach((m,i)=>m.visible=i>=k)
 const night=()=>{journeyMinutes=1337;frontSky.wall.value=0};let last=-1
 cgPlay([
  {sec:6.6,say:'晚上十点十七分。',start(){row(0);mode='walk'},pose:t=>{niStand(t);cgHero().put(4.2,-6.8,.12);cgHero().look(0,-.06)},late(t){night();const k=clamp((t-2.0)/2.6)*10|0;row(10-0<=k?10:k);if(k!==last){last=k;if(k>0)pnClunk()}const f=t>4.7?0:t>4.3?(sin(t*70)>0?.9:.1):1;PN.lamp.intensity=27*f;PN.bulb.visible=f>.05;if(f<.05)pnHum(false)},cam:mv([[5.9,1.95,-3.3],[3.6,-3.5,-60],50],[[5.6,1.9,-4.1],[3.4,-4.5,-60],46])},
  {sec:6.4,say:'山下的灯一排一排灭了。然后天亮了一下，绿的。',start(){row(10)},pose:t=>{niStand(t);cgHero().put(4.2,-6.8,.12);cgHero().look(.05,.30)},late(t){night();frontSky.aur.value=ease(t/2.2);PN.lamp.intensity=0;PN.bulb.visible=false;hemi.intensity+=.5*ease(t/2.5);hemi.color.set(0xbfe8d0)},cam:mv([[5.0,1.25,-3.7],[3.9,4.2,-20],58],[[4.9,1.2,-3.9],[3.7,6.0,-20],62])},
  {sec:5.4,say:'手机、电视、路灯，全死了。只有爷爷这辆车，还亮着。',late(t){night();frontSky.aur.value=1;hemi.intensity+=.35;const k=t>.7?1:0;PN.lamp.intensity=7*k;PN.lamp.position.copy(wagon.localToWorld(V(0,1.3,-.3)));for(const l of roadHeadlights)l.intensity=k*46},cam:mv([[-3.4,1.25,-7.2],[-.1,1.0,-.6],44],[[-2.9,1.05,-6.2],[-.1,.95,-.8],42])}
 ],()=>{frontSky.aur.value=0;hemi.color.set(0xfff8ee);pnRoad()})
}
function pnClunk(){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(92,t);o.frequency.exponentialRampToValueAtTime(38,t+.22);g.gain.setValueAtTime(.20,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)}
function pnFar(){PN.g.visible=false;PN.lamp.intensity=0;PN.lamp.position.set(1.6,2.7,PN.z+.9);PN.road.visible=PN.camp.visible=false;pnHum(false)}
function pnRoad(){ // how the others are getting on
 $('msg').hidden=true; pnFar();pnWindow(true);const rain=(k,t)=>{const w=wetness,h=hail,c=chase;wetness=k;hail=0;chase=true;paintRain();wetness=w;hail=h;chase=c;RL.rain.value=k;RL.wet.value=.8}
 const day=t=>{journeyMinutes=900;frontSky.wall.value=0;frontSky.storm.value=.42;frontSky.cover.value=.9;scene.fog.density=.0105;scene.fog.color.set(0x93a1ad);sun.intensity=.7;hemi.intensity=1.1;rain(.28,t);for(const f of PN.folk){const T0=f.t0-t*.95-2;f.position.set(route(T0)+f.o,.02*abs(sin(t*3.4+f.t0)),-T0);f.rotation.y=PI-Math.atan2(route(T0+1)-route(T0-1),2);f.legs?.forEach((l,i)=>l.rotation.x=.48*sin(t*3.4+f.t0+i*PI))}}
 const eve=(t,b)=>{journeyMinutes=1262;frontSky.wall.value=0;frontSky.storm.value=.9;frontSky.cover.value=1;scene.fog.density=.012;scene.fog.color.set(0x18212e);hemi.intensity=.42;rain(.9,t);RL.gust.value=1.5;const f=PN.camp.localToWorld(V(1.35,.9,-.9));if(b)f.copy(wagon.localToWorld(V(-.1,1.28,.7)));PN.lamp.position.copy(f);PN.lamp.color.set(b?0xffc98a:0xff9c4a);PN.lamp.intensity=(b?6:15)*(1+(b?0:.18*sin(t*13)+.10*sin(t*31)));PN.fire.scale.set(1,1+.25*sin(t*17),1);PN.fire.visible=true;for(const l of roadHeadlights)l.intensity=0}
 const W=(a,b,f)=>u=>stW(a.map((v,i)=>mix(v,b[i],0)),b,f)
 cgPlay([
  {sec:8.4,book:1,say:'第一天。路上的车都停在原地，人开始走路。',start(){PN.road.visible=true;prCar(-96)},keep:()=>prCar(-96+CG.on.t*3.6),late:day,cam:u=>stW([route(38)+1.6,1.35,-38.5],[route(56)-2.2,1.25,-56],mix(40,36,u))},
  {sec:7.2,book:1,say:'夜里下冰雹。有顶的地方，挤满了人。',start(){PN.road.visible=false;PN.camp.visible=true;prCar(-70)},late:t=>eve(t,false),cam:u=>{const p=PN.camp.localToWorld(V(mix(3.3,2.9,u),.95,mix(-5.6,-4.8,u))),a=PN.camp.localToWorld(V(.75,.80,.2));return stW(p.toArray(),a.toArray(),50)}},
  {sec:7.2,book:1,close:1,say:'我有一辆能开的车，有顶，有门。已经算很好了。',late:t=>eve(t,true),cam:u=>stW([route(62)-4.6,1.3,-62.5],[route(70)+.2,1.0,-70.4],mix(44,38,u))}
 ],()=>{pnFar();PN.step='film';keys={};const go=()=>{pnBack()};if(skFilmPlay)skFilmPlay(go);else go()})
}
function pnBack(){ // the bridge, the tunnel, the shelter, and out of the memory
 pnFar();pnPlaceHome();pnWindow(false);prPlay(()=>{pnPlaceHome();journeyMinutes=NI.START;PN.book.visible=true;PN.wrote=99;pnPage(0)
  cgPlay([{sec:13.5,start(){PN.wrote=-1},keep(){PN.book.visible=true;view.visible=true;player.armRig.visible=false},late(t){pnPage(clamp((t-1.0)/8.2));frontSky.wall.value=0;RL.wet.value=.6},cam:u=>{const t=u*13.5,k=ease((t-10.8)/2.0),b=[-.36,1.33,.10],a=[-.37,.985,-.315],a2=[-.40,1.16,-1.4];return [[mix(b[0],-.41,k),mix(b[1],1.212,k),mix(b[2],.135,k)],a.map((v,i)=>mix(v,a2[i],k)),mix(mix(40,37,ease(t/9)),62,k)]}}],()=>{player.armRig.visible=true;pnRest()})})
}
function pnPlaceHome(){d=0;prCar(0);wagon.position.x=route(0);wagon.rotation.y=0;lane=0;speed=0}
function pnRest(){ // everything as the road needs it
 if(PN.g){pnFar();PN.book.visible=false;for(const o of [PN.g,PN.road,PN.camp])o.removeFromParent();document.body.classList.remove('pn');document.getElementById('pnList').hidden=true;pnWindow(false);PN.lamp.intensity=0}
 pnPlaceHome();if(RL.ok)RL.wet.value=.45;NI.flash=0;niTo('road');journeyMinutes=NI.START;clock=7;mode='intro';walkPos.set(0,1.59,0);seat();transfer=null;buttons();say('先补窗。白草坡就在前面，那儿有间维修铺。',6)
}
function pnSkip(){pnRest()}
