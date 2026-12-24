/* Third summer after the blackout (DESIGN.md 1): the river has moved and drowned the valley, everyone who could leave drove uphill until the
   road jammed, and nobody came back for the cars. Few people, many traces: a flood line, a queue of dead cars, a plank sign, a cold camp. */
function vlRnd(s){return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
const VL_FLOOD=9 // metres of mud line above today's water
function vlCar(b,M,kind,col,r){
 const P=(x,y,z,yaw=0,rx=0,rz=0)=>M.clone().multiply(vlAt(x,y,z,yaw,rx,rz)),rust='#6b3f2c',dark='#15161c',glass='#28323c',sag=(r()-.5)*.05,m=P(0,-.02,0,0,sag,(r()-.5)*.06)
 const L=kind==='truck'?6.6:kind==='van'?4.7:4.2,W=kind==='truck'?2.2:1.72
 if(kind==='bus'){b.box(m,0,1.75,0,2.45,2.5,10.8,col,.95,.985);b.box(m,0,2.15,0,2.48,.78,10.0,glass);b.box(m,0,.95,0,2.49,.22,10.82,rust);for(let i=0;i<7;i++)b.box(m,0,2.15,-4.6+i*1.53,2.5,.8,.14,col);b.box(m,0,2.05,5.42,2.0,1.0,.05,glass);b.box(m,.1,3.25,1,1.6,.45,3.4,'#7c6a52');b.box(m,-.2,3.35,-2,1.2,.6,1.5,'#5d6b6e')}
 else if(kind==='truck'){b.box(m,0,1.35,-2.35,2.05,1.7,1.7,col,.92,.8);b.box(m,0,1.72,-2.72,1.9,.62,1.2,glass,.9);b.box(m,0,.75,.8,2.2,.25,4.7,rust);for(let i=0;i<5;i++)b.box(m,(r()-.5)*1.1,1.15+r()*.7,-.8+i*.85,.7+r()*.7,.5+r()*.5,.7,['#7c6a52','#5d6b6e','#8a5a3c','#6f6a5e'][i%4]);b.box(P(.2,2.1,.9,.2,.05,.06),0,0,0,1.9,.12,2.6,'#4d6470')}
 else{const van=kind==='van';b.box(m,0,.66,0,W,.62,L,col,.95,.97);b.box(m,0,van?1.35:1.18,van?.35:.22,W*.92,van?.92:.56,van?3.6:2.15,col,.84,van?.92:.72);b.box(m,0,van?1.42:1.19,van?.35:.22,W*.935,van?.46:.36,van?3.35:2.02,glass,.87,van?.95:.80);if(r()<.55)b.box(m,(r()-.5)*.2,van?1.98:1.60,.3,1.05,.34,1.25,['#7c6a52','#4d6470','#8a4a3a'][Math.floor(r()*3)],.94);b.box(m,(r()-.5)*.6,.72,-L/2+.02,.8,.3,.06,rust);
  if(r()<.55){const s=r()<.5?-1:1;b.box(P(s*(W/2+.36),.82,-.28,s*.95),0,0,0,.06,.74,.92,col)} // a door left open
  if(r()<.30)b.box(P(0,1.15,-L/2+.62,0,.95),0,0,0,W*.9,.05,1.1,col)}
 for(const x of [-1,1])for(const z of [-1,1]){const flat=r()<.45?.10:0;b.box(m,x*(W/2-.06),.30-flat*.5,z*L*(kind==='bus'?.30:.33),.20,.60-flat,.58,dark,1,.8)}
}
function vlJam(b){
 const r=vlRnd(911),cols=['#8d9a9c','#b3aa98','#6d7f86','#a3553d','#4f6674','#c2b27e','#7a7470','#98a08a','#5c4e58'];VL.cars=[]
 for(let s=-120;s<560;){
  const lay=s>50&&s<108,kind=s>140&&s<150?'bus':r()<.14?'truck':r()<.26?'van':'car',len={bus:12,truck:7.4,van:5.5,car:4.9}[kind]
  if(!lay){const out=r()<.16&&s>4,p=vlRoad(s,-2.05+(r()-.5)*.5-(out?2.6:0)),y=out?vlH(p.x,p.z)+.05:p.y,M=vlAt(p.x,y,p.z,p.h+PI+(r()-.5)*(out?.9:.16),0,out?.07:0);vlCar(b,M,kind,cols[Math.floor(r()*cols.length)],r);VL.cars.push([p.x,p.z,s])}
  s+=len+.6+r()*(s<0?2.6:r()<.2?9:2.4)
 }
 // luggage dropped in the road
 for(let i=0;i<46;i++){const s=2+r()*330,d=(r()<.6?-.4:3.4)+(r()-.5)*.9;if(s>54&&s<100&&d<1)continue;const p=vlRoad(s,d),w=.35+r()*.5;b.box(vlAt(p.x,p.y+.12,p.z,r()*6,r()<.3?.4:0),0,0,0,w,.26+r()*.25,.3+r()*.25,['#7c4a38','#4d6470','#8a7a58','#5b4a5c','#a08a64'][Math.floor(r()*5)])}
}
function vlPylons(b){ // the grid that failed: a line of pylons across the valley, two of them down
 const pt=[[365,42],[520,-120],[720,-420],[930,-800],[1180,-1260],[1480,-1800]],c='#4c5560';let last=null
 pt.forEach(([s,d],i)=>{const p=vlRoad(s,d),y=Math.max(vlH(p.x,p.z),VL_WATER-3),down=i===2||i===1,H=56,q=vlRoad(s+30,d-60),yaw=Math.atan2(-(q.z-p.z),q.x-p.x)
  const m=vlAt(p.x,y,p.z,yaw,0,0),top=down?m.clone().multiply(vlAt(0,H*(i===1?.30:.16),0,0,.25,i===1?1.15:-1.45)):m.clone().multiply(vlAt(0,H*.42,0));const seg=(M,h0,h1,w0,w1)=>{for(const x of [-1,1])for(const z of [-1,1]){const A=V(x*w0,h0,z*w0).applyMatrix4(M),B=V(x*w1,h1,z*w1).applyMatrix4(M),n=B.clone().sub(A),k=V(.42,0,0),t=new T.Color(c).toArray();b.quad(A.clone().sub(k),A.clone().add(k),B.clone().add(k),B.clone().sub(k),t);const e=V(0,0,.42);b.quad(A.clone().sub(e),A.clone().add(e),B.clone().add(e),B.clone().sub(e),t)}for(let k=0;k<4;k++){const u=k/4,v=(k+1)/4,wa=mix(w0,w1,u),wb=mix(w0,w1,v),t=new T.Color(c).toArray();for(const [x0,x1] of [[-1,1],[1,-1]]){const A=V(x0*wa,mix(h0,h1,u),0).applyMatrix4(M),B=V(x1*wb,mix(h0,h1,v),0).applyMatrix4(M),e=V(0,.3,0);b.quad(A.clone().sub(e),A.clone().add(e),B.clone().add(e),B.clone().sub(e),t)}}}
  seg(m,0,H*(down?(i===1?.30:.16):.42),5,3);seg(top,0,H*.58,3,.9);const arms=[];for(const [h,w] of [[.24,11],[.38,8.6],[.52,6]]){b.box(top,0,H*h,0,w*2,.8,.9,c,.9);arms.push(...[-w,w].map(x=>V(x,H*h-2,0).applyMatrix4(top)))}
  if(last&&!(i===2)){for(const k of [0,1,3]){let o=last[k];const e=arms[k];for(let j=1;j<=16;j++){const u=j/16,z=last[k].clone().lerp(e,u);z.y-=22*4*u*(1-u);z.y=Math.max(z.y,vlH(z.x,z.z)+.3);const w=V(0,.20,0);b.quad(o.clone().sub(w),z.clone().sub(w),z.clone().add(w),o.clone().add(w),[.05,.05,.07]);o=z}}}
  last=arms})
}
function vlTrain(b,A,dir,sp,yaw){ // the last train stands on the broken viaduct, one carriage over the edge
 const car=(M0,c)=>{const M=M0.clone().scale(V(1.45,2.1,1.9));b.box(M,0,2.3,0,24,3.6,3.4,c,.99,.9);b.box(M,0,2.9,0,22.6,1.1,3.46,'#1d2832');for(let i=0;i<9;i++)b.box(M,-10.4+i*2.6,2.9,0,.5,1.15,3.5,c);b.box(M,0,1.0,0,24.1,.5,3.5,'#5a3a30');for(const x of [-8,8])b.box(M,x,.3,0,4,.9,2.4,'#17181e')}
 const at=(n,y=0,rz=0)=>{const p=A.clone().addScaledVector(dir,n);return vlAt(p.x,-26+3.2+y,p.z,yaw,0,rz)},e=8*sp
 car(at(e-20,-.6,-.10),'#b8452f');car(at(e-57),'#b8452f');car(at(e-93.5),'#c29a4a');const p=A.clone().addScaledVector(dir,e+9);car(vlAt(p.x,-26-20,p.z,yaw,0,-1.20),'#b8452f')
}
function vlSignTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t}
function vlPanel(g,tex,m,w,h,o={}){const q=new T.PlaneGeometry(w,h,o.n||1,o.n||1);q.applyMatrix4(m);if(o.drape){const p=q.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,vlH(p.getX(i),p.getZ(i))+.07);q.computeVertexNormals()}
 const k=new T.Mesh(q,vlShader('varying vec2 q;varying vec3 w,n;void main(){q=uv;w=position;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`varying vec2 q;varying vec3 w,n;uniform sampler2D t;void main(){vec4 a=texture2D(t,q);if(a.a<.4)discard;vec3 N=normalize(n);if(dot(N,vlEye-w)<0.)N=-N;vec3 e=vec3(5.0,3.1,1.5)*max(dot(N,SUN),0.)+vec3(.62,.72,.95);gl_FragColor=vec4(air(pow(a.rgb,vec3(2.2))*e*${(o.gain||1).toFixed(2)},w),1.);}`,{t:{value:tex}},{side:T.DoubleSide}));k.renderOrder=2;g.add(k)}
function vlTraces(g,b){
 const r=vlRnd(33),hand=(x,s,px,y,X,c='#ece2c4')=>{x.fillStyle=c;x.font='900 '+px+'px "Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';x.textAlign='center';[...s].forEach((ch,i,a)=>{x.save();x.translate(X+(i-(a.length-1)/2)*px*1.04,y+(i%2?3:-3));x.rotate(((i*7)%5-2)*.025);x.fillText(ch,0,0);x.restore()})}
 // plank sign after the tunnel, written by someone who had been down there
 {const t=vlSignTex(512,384,(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=['#5b4636','#6a523e','#54402f','#64503f'][i];x.save();x.translate(w/2,48+i*96);x.rotate([-.02,.015,-.01,.03][i]);x.fillRect(-w/2+6+i*5,-43,w-20-i*9,86);x.restore()}hand(x,'桥断了',122,150,256);hand(x,'水还在涨',92,268,256);hand(x,'别下山',84,362,256,'#ff9468')}),p=vlRoad(17,5.3),y=vlH(p.x,p.z);b.box(vlAt(p.x,y+.9,p.z,p.h+.16,0,.05),-.9,0,-.06,.12,2.6,.12,'#54402f');b.box(vlAt(p.x,y+.9,p.z,p.h+.16,0,.05),.9,0,-.06,.12,2.5,.12,'#54402f');vlPanel(g,t,vlAt(p.x,y+1.75,p.z,p.h+.16,0,.05),2.5,1.85)}
 // the official sign, tilted and shot through with rust
 {const t=vlSignTex(512,300,(x,w,h)=>{x.fillStyle='#2c5f55';x.fillRect(4,4,w-8,h-8);x.strokeStyle='#d8dccb';x.lineWidth=8;x.strokeRect(16,16,w-32,h-32);x.textAlign='left';x.fillStyle='#dfe3d2';x.font='800 72px "Noto Sans CJK SC",sans-serif';x.fillText('河湾镇   4',46,120);x.fillText('白草坡  12',46,220);x.strokeStyle='#c1452f';x.lineWidth=20;x.beginPath();x.moveTo(30,130);x.lineTo(480,70);x.stroke();for(let i=0;i<60;i++){x.fillStyle=['#6b3f2c','#8a4f30','#4a2f28'][i%3];x.beginPath();x.ellipse(r()*w,r()<.6?h-r()*46:r()*h,4+r()*22,3+r()*11,0,0,7);x.fill()}}),p=vlRoad(118,6.1),y=vlH(p.x,p.z);for(const q of [-1.3,1.3])b.box(vlAt(p.x,y+1.4,p.z,p.h+.1,0,.16),q,0,-.05,.14,4.6,.14,'#6d6a66');vlPanel(g,t,vlAt(p.x-.2,y+3.1,p.z,p.h+.1,0,.16),3.9,2.3)}
 // SOS in road paint on the lay-by, for a helicopter that did not come
 {const t=vlSignTex(768,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#e9dfc6';x.font='900 250px "Noto Sans CJK SC",sans-serif';x.textAlign='center';x.fillText('SOS',w/2,218);x.globalCompositeOperation='destination-out';for(let i=0;i<520;i++){x.globalAlpha=.9;x.beginPath();x.ellipse(r()*w,r()*h,2+r()*11,1+r()*4,r()*3,0,7);x.fill()}}),p=vlRoad(112.5,-7.0);vlPanel(g,t,vlAt(p.x,0,p.z,p.h+.05,-PI/2),9.4,4.2,{n:40,drape:true,gain:1.25})}
 // a camp that was given up: tarp, fire ring, scrap antenna, flag of red cloth
 {const p=vlRoad(110,-14.2),y=vlH(p.x,p.z),m=vlAt(p.x,y,p.z,p.h+.5);b.box(m,0,.9,0,2.9,.06,2.3,'#3f6d7a');b.box(m,-1.2,.45,0,.07,1.0,.07,'#5d4a40');b.box(vlAt(p.x,y+.55,p.z,p.h+.5,.75),0,0,1.1,2.9,.05,1.7,'#3a6470');for(let i=0;i<8;i++){const a=i/8*6.28;b.box(m,2.7+cos(a)*.5,.1,1.4+sin(a)*.5,.28,.24,.26,'#6c665f')}b.box(m,2.7,.06,1.4,.7,.06,.7,'#17161a');b.box(m,-2.3,3.6,-.6,.11,7.2,.11,'#6d6a66');for(const h of [5.4,6.1,6.8])b.box(m,-2.3,h,-.6,1.9-(h-5.4)*.7,.06,.06,'#8a8780');b.box(vlAt(p.x,y,p.z,p.h+.5),-1.75,4.7,-.6,1.0,.62,.04,'#b5382e')}
 // the hill has started to come down on the far lane
 for(let i=0;i<120;i++){const s=196+r()*30,d=5.6-r()**1.6*6.2,p=vlRoad(s,d),k=(.25+r()**3*1.7)*(d>0?1:.6);b.box(vlAt(p.x,Math.max(p.y,vlH(p.x,p.z))+k*.25,p.z,r()*6,r(),r()),0,0,0,k*1.3,k,k*1.1,['#7f7168','#6a5f5c','#8d7c72'][i%3],.8)}
}
function vlGirl(g){ // she got out to look
 const at=group(g),h=VL.girl=createHero(at);VL.girlAt=at;return h
}
