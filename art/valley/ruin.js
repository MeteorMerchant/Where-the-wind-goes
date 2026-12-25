/* Third summer after the blackout (DESIGN.md 1): the river has moved and drowned the valley, the road was given up, and what
   stopped on it stayed. Few people, many traces: a flood line, a few burnt-out hulks, a plank sign, a cold camp. */
function vlRnd(s){return ()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296}}
const VL_FLOOD=9 // metres of mud line above today's water
/* Cars are lofted from real side profiles: [z, sill, belt, roof, half width at belt, half width at roof]. Glass, pillars, arches, lamps,
   bumpers, door gaps and rust are separate faces, so they still read as cars at two metres. Front looks along -Z. */
const VL_BODY={
 sedan:{L:4.4,w:.84,roof:1.40,belt:.88,hood:.80,boot:.86,cab:[-.92,1.32],top:[-.28,.78],arch:[-1.36,1.36],R:.315},
 hatch:{L:3.9,w:.81,roof:1.44,belt:.90,hood:.82,boot:.92,cab:[-.98,1.88],top:[-.36,1.50],arch:[-1.20,1.22],R:.305},
 wagon:{L:4.6,w:.85,roof:1.46,belt:.90,hood:.82,boot:.92,cab:[-.98,2.22],top:[-.34,2.00],arch:[-1.40,1.40],R:.32},
 van:{L:4.8,w:.93,roof:2.05,belt:1.16,hood:1.02,boot:1.16,cab:[-1.98,2.34],top:[-1.30,2.24],arch:[-1.50,1.50],R:.34},
 pickup:{L:5.0,w:.90,roof:1.66,belt:1.02,hood:.96,boot:1.00,cab:[-1.02,.92],top:[-.46,.72],arch:[-1.52,1.52],R:.38}}
function vlCar(b,M,kind,col,r){
 const rgb=h=>new T.Color(h).toArray(),mul=(c,k)=>c.map(v=>v*k),body=rgb(col),rust=rgb('#6f3e28'),dark=rgb('#14161c'),glass=rgb(VL.dead?'#15191e':'#33424e'),chrome=rgb('#8f9292'),tilt=M.clone().multiply(vlAt(0,-.03,0,0,(r()-.5)*.035,(r()-.5)*.05)),P=(x,y,z)=>V(x,y,z).applyMatrix4(tilt),q=(a,b2,c,d,k)=>{b.mat=k===dark?3:Math.abs(k[2]/Math.max(k[0],1e-4)-glass[2]/glass[0])<.02?2:1;b.quad(P(...a),P(...b2),P(...c),P(...d),k);b.mat=1},both=(f,k)=>{for(const s of [-1,1])q(...f(s),k)}
 b.mat=1
 const wheel=(x,z,R,W,flat)=>{const n=14,c=tilt;for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832,y=v=>Math.max(R+Math.sin(v)*R,flat);q([x-W/2,y(a),z+cos(a)*R],[x+W/2,y(a),z+cos(a)*R],[x+W/2,y(e),z+cos(e)*R],[x-W/2,y(e),z+cos(e)*R],dark);for(const s of [-1,1]){q([x+s*W/2,R,z],[x+s*W/2,y(a),z+cos(a)*R],[x+s*W/2,y(e),z+cos(e)*R],[x+s*W/2,y(e),z+cos(e)*R+.0005],dark);q([x+s*(W/2+.006),R,z],[x+s*(W/2+.006),R+sin(a)*R*.58,z+cos(a)*R*.58],[x+s*(W/2+.006),R+sin(e)*R*.58,z+cos(e)*R*.58],[x+s*(W/2+.006),R+sin(e)*R*.58,z+cos(e)*R*.58+.0005],mul(chrome,.62))}}}
 const bundle=(x,y,z,s)=>{if(VL.dead)return;const c=['#7a6248','#4a6470','#8a4636','#6e6a56','#5d4c5e'];for(let i=0;i<3;i++){const w=.42+r()*.35,h=.18+r()*.2,d=.4+r()*.4;b.box(tilt.clone().multiply(vlAt(x+(i-1)*.36*s,y+h/2,z+(r()-.5)*.6,r()*.5)),0,0,0,w,h,d,c[Math.floor(r()*5)],.93)}for(const e of [-.35,.35])b.box(tilt,x,y+.36,z+e,1.15*s,.025,.03,'#2a2a2c')}
 if(kind==='bus'||kind==='truck'){
  const bus=kind==='bus',L=bus?10.6:6.8,W=bus?1.22:1.10,H=bus?2.95:2.25,z0=-L/2,z1=bus?L/2:z0+1.9,F=.18
  const ring=(z,i,t)=>[[W-i*.5,.42,z],[W-i*.15,.75,z],[W,1.35-(bus?0:.1),z],[W-.03,t-.42,z],[W-.12,t-.10,z],[W-.34,t,z]],S=[[z0,.5,H-.35],[z0+F,.05,H-.05],[z0+.7,0,H],[z1-.5,0,H],[z1,.06,H-.06]].map(s=>ring(...s))
  for(let i=0;i<4;i++)for(let k=0;k<5;k++)for(const s of [-1,1]){const f=v=>[v[0]*s,v[1],v[2]];q(f(S[i][k]),f(S[i+1][k]),f(S[i+1][k+1]),f(S[i][k+1]),k===0?mul(rust,.8):k===1&&bus?mul(body,.72):body)}
  for(let i=0;i<4;i++)q([-S[i][5][0],S[i][5][1],S[i][5][2]],[S[i][5][0],S[i][5][1],S[i][5][2]],[S[i+1][5][0],S[i+1][5][1],S[i+1][5][2]],[-S[i+1][5][0],S[i+1][5][1],S[i+1][5][2]],mul(body,.9))
  for(const [k,z] of [[0,-.004],[4,.004]])for(let j=0;j<5;j++){const a=S[k][j],c=S[k][j+1];q([-a[0],a[1],a[2]+z],[a[0],a[1],a[2]+z],[c[0],c[1],c[2]+z],[-c[0],c[1],c[2]+z],j===3?mul(body,.95):body)}
  q([-W+.25,1.35,z0-.012],[W-.25,1.35,z0-.012],[W-.30,H-.55,z0-.02],[-W+.30,H-.55,z0-.02],glass);for(const s of [-1,1]){q([s*(W-.40),.80,z0-.015],[s*(W-.12),.80,z0-.015],[s*(W-.12),1.0,z0-.015],[s*(W-.40),1.0,z0-.015],rgb('#a9a48e'));q([s*(W-.34),.80,z1+.012],[s*(W-.08),.80,z1+.012],[s*(W-.08),1.1,z1+.012],[s*(W-.34),1.1,z1+.012],rgb('#8c2f28'))}
  if(bus){for(let i=0;i<7;i++){const z=z0+.95+i*1.32,open=r()<.25;both(s=>[[s*(W+.012),1.42,z],[s*(W+.012),1.42,z+1.12],[s*(W-.022),H-.50,z+1.12],[s*(W-.022),H-.50,z]],open?dark:mul(glass,.8+.4*r()))}q([W+.014,.55,z0+.35],[W+.014,.55,z0+.92],[W-.02,H-.5,z0+.92],[W-.02,H-.5,z0+.35],dark);q([-W+.3,1.5,z1+.012],[W-.3,1.5,z1+.012],[W-.36,H-.6,z1+.02],[-W+.36,H-.6,z1+.02],glass);for(const z of [-2.4,.2,2.8])bundle(0,H,z,1.5);for(const x of [-W+.2,W-.2])b.box(tilt,x,H+.16,0,.035,.05,8.4,'#4a4c50')}
  else{both(s=>[[s*(W+.01),1.30,z0+.35],[s*(W+.01),1.30,z0+1.35],[s*(W-.02),H-.45,z0+1.30],[s*(W-.02),H-.45,z0+.55]],glass);b.box(tilt,0,.80,z1+2.25,2.25,.14,4.4,'#5a3a2a');for(const s of [-1,1])b.box(tilt,s*1.10,1.12,z1+2.25,.05,.55,4.4,col);b.box(tilt,0,1.12,z1+.10,2.2,.62,.05,col);b.box(tilt.clone().multiply(vlAt(0,.98,z1+4.7,0,1.2)),0,0,0,2.2,.5,.05,col);for(let i=0;i<4;i++)bundle((r()-.5)*.5,.87,z1+.8+i*.95,1.45);b.box(tilt.clone().multiply(vlAt(.35,1.62,z1+2.2,.1,.05,.12)),0,0,0,1.5,.16,2.1,'#6d7f8c',.98)}
  for(const z of [z0+(bus?2.2:.95),bus?z1-2.6:z1+3.3])for(const s of [-1,1]){wheel(s*(W-.16),z,.46,.26,r()<.5?.10:0);}
  b.box(tilt,0,.42,z0-.05,W*1.9,.20,.12,'#5b5c5c');return}
 const B=VL_BODY[kind],h=B.L/2,w=B.w,[c0,c1]=B.cab,[t0,t1]=B.top,sill=.24,mid=.56
 // stations of the lower body: nose, hood, scuttle ... tail
 const st=[[-h,.86,B.hood-.20],[-h+.10,.95,B.hood-.06],[-h+.42,.99,B.hood],[c0-.02,1,B.belt],[0,1,B.belt+.01],[Math.min(c1,h-.3),1,B.belt],[h-.32,.985,kind==='pickup'?B.belt:B.boot],[h-.08,.95,B.boot-.05],[h,.88,B.boot-.20]].sort((a,c)=>a[0]-c[0])
 const lo=st.map(([z,k,y])=>[[w*k-.06,sill,z],[w*k,mid-.12,z],[w*k+.012,mid+.06,z],[w*k-.03,y,z]])
 for(let i=0;i<st.length-1;i++){for(let k=0;k<3;k++)for(const s of [-1,1]){const f=v=>[v[0]*s,v[1],v[2]];q(f(lo[i][k]),f(lo[i+1][k]),f(lo[i+1][k+1]),f(lo[i][k+1]),k===0?mul(rust,.75+.3*r()):body)}
  const a=lo[i][3],c=lo[i+1][3];if(!(kind==='pickup'&&a[2]>c1-.05))q([-a[0],a[1],a[2]],[a[0],a[1],a[2]],[c[0],c[1],c[2]],[-c[0],c[1],c[2]],mul(body,1.04))}
 for(const i of [0,st.length-1])for(let k=0;k<3;k++){const a=lo[i][k],c=lo[i][k+1];q([-a[0],a[1],a[2]],[a[0],a[1],a[2]],[c[0],c[1],c[2]],[-c[0],c[1],c[2]],k?mul(body,.92):mul(rust,.7))}
 // greenhouse: glass all round, pillars and roof over it
 const wb=w-.035,wr=w-.19,yb=B.belt,yr=B.roof,U=[[-wb,yb],[wb,yb]],glz=mul(glass,.75+.5*r());both(s=>[[s*wb,yb,c0],[s*wb,yb,c1],[s*wr,yr-.05,t1],[s*wr,yr-.05,t0]],glz)
 q([-wb,yb,c0],[wb,yb,c0],[wr,yr-.05,t0],[-wr,yr-.05,t0],mul(glz,1.15));q([-wb,yb,c1],[wb,yb,c1],[wr,yr-.05,t1],[-wr,yr-.05,t1],r()<.35?dark:glz)
 q([-wr,yr-.05,t0],[wr,yr-.05,t0],[wr-.10,yr,t0+.18],[-wr+.10,yr,t0+.18],body);q([-wr+.10,yr,t0+.18],[wr-.10,yr,t0+.18],[wr-.10,yr,t1-.16],[-wr+.10,yr,t1-.16],mul(body,1.05));q([-wr+.10,yr,t1-.16],[wr-.10,yr,t1-.16],[wr,yr-.05,t1],[-wr,yr-.05,t1],body);both(s=>[[s*wr,yr-.05,t0],[s*wr,yr-.05,t1],[s*(wr-.10),yr,t1-.16],[s*(wr-.10),yr,t0+.18]],body)
 const pil=(zb,zt,e)=>both(s=>[[s*(wb+.012),yb,zb-e],[s*(wb+.012),yb,zb+e],[s*(wr+.012),yr-.05,zt+e*.8],[s*(wr+.012),yr-.05,zt-e*.8]],body);pil(c0+.05,t0+.03,.045);pil(c1-.06,t1-.05,.075);const midz=kind==='pickup'?[]:kind==='van'?[-.75,.75]:kind==='wagon'?[.12,1.20]:[.12];for(const z of midz)pil(z,z,.04)
 for(const s of [-1,1]){b.quad(P(s*wb,yb,c0),P(s*(wb-.05),yb,c0-.03),P(s*(wr-.05),yr-.05,t0-.03),P(s*wr,yr-.05,t0),body)}
 for(const z of [c0+.12,...midz,kind==='pickup'?.80:.98])both(s=>[[s*(w+.016),mid-.16,z],[s*(w+.016),mid-.16,z+.018],[s*(w-.016),yb-.02,z+.018],[s*(w-.016),yb-.02,z]],mul(body,.35));both(s=>[[s*(w+.018),yb-.12,.0],[s*(w+.018),yb-.12,.16],[s*(w+.016),yb-.08,.16],[s*(w+.016),yb-.08,.0]],dark)
 if(kind==='pickup'){b.box(tilt,0,.70,1.72,w*1.86,.05,1.5,'#4a3a32');for(const s of [-1,1])b.box(tilt,s*(w-.05),.90,1.70,.07,.24,1.56,col);b.box(tilt,0,.90,h-.06,w*1.8,.24,.06,col);bundle(0,.72,1.5,1.2);bundle(.1,.72,2.0,1.1)}
 // lamps, grille, plate, bumpers
 for(const s of [-1,1]){q([s*(w*.86-.30),mid+.02,-h-.012],[s*(w*.86-.04),mid+.02,-h-.004],[s*(w*.86-.05),mid+.17,-h-.004],[s*(w*.86-.30),mid+.17,-h-.012],rgb('#b5b19b'));q([s*(w*.88-.26),mid+.02,h+.010],[s*(w*.88-.03),mid+.02,h+.006],[s*(w*.88-.03),mid+.18,h+.006],[s*(w*.88-.26),mid+.18,h+.010],rgb('#8c2f28'))}
 q([-.36,mid,-h-.012],[.36,mid,-h-.012],[.36,mid+.15,-h-.012],[-.36,mid+.15,-h-.012],mul(dark,1.4));for(const [z,k] of [[-h-.03,.88],[h+.03,.90]])b.box(tilt,0,mid-.17,z,w*2*k,.13,.11,'#6a6c6c',.97);q([-.24,mid-.02,h+.014],[.24,mid-.02,h+.014],[.24,mid+.09,h+.014],[-.24,mid+.09,h+.014],rgb('#b9b6a4'))
 for(const z of B.arch)for(const s of [-1,1]){const n=10,Ra=B.R+.075;for(let i=0;i<n;i++){const a=i/n*PI,e=(i+1)/n*PI,x=s*(w+.020);q([x,B.R,z],[x,B.R+sin(a)*Ra,z+cos(a)*Ra],[x,B.R+sin(e)*Ra,z+cos(e)*Ra],[x,B.R+sin(e)*Ra,z+cos(e)*Ra+.0005],dark)}wheel(s*(w-.055),z,B.R,.19,r()<.45?.075:0)}
 for(const s of [-1,1])b.box(tilt,s*(w+.07),yb+.07,c0+.18,.14,.10,.09,col)
 if(r()<.42){const s=r()<.6?1:-1,D=tilt.clone().multiply(vlAt(s*(w+.01),0,c0+.14,s*(.75+r()*.35)));b.box(D,0,(mid-.16+yb)/2,.48,.055,yb-mid+.16,.94,col);b.box(D,-s*.05,yb+.03,.48,.02,.05,.9,col);b.box(D,-s*.035,(mid-.1+yb)/2,.48,.03,yb-mid,.82,'#3a3436');b.box(tilt,s*(w-.02),(mid+yb)/2,c0+.62,.03,yb-mid+.2,.86,'#121318')}
 if(r()<.22){b.box(tilt.clone().multiply(vlAt(0,B.belt+.02,c0-.03,0,.85)),0,0,-.48,w*1.75,.03,.98,col)}
 if(r()<.55)bundle(0,yr,(t0+t1)/2,1.05)
}
function vlJam(b){
 try{vlJam_(b)}finally{b.mat=0}
}
function vlJam_(b){
 // Third summer: no queue. A handful of hulks, each with its own end: burnt out, rolled, run into the ditch, pushed aside by the flood.
 const r=vlRnd(911);VL.cars=[];VL.dead=true
 for(const [k,s,off,yaw,pitch,roll,up,col] of [
  ['hatch',-30,-3.1,.42,0,.05,-.10,'#4b3a33'],          // tunnel: burnt where it stopped
  ['van',9,-4.9,-.65,.02,1.50,.90,'#6e5f55'],            // on its side at the portal
  ['sedan',36,-3.0,2.35,.03,-.07,-.13,'#57412f'],        // spun round, tyres gone
  ['pickup',57,-7.4,.95,.30,.16,-.10,'#5d6a68'],         // nose down in the ditch
  ['bus',146,-3.6,.50,.03,.15,-.16,'#8a7a5c'],           // slewed across, off its wheels
  ['wagon',178,3.4,1.25,.02,3.05,1.42,'#5a3b30'],        // on its roof
  ['truck',232,-3.4,.30,-.02,-.13,-.12,'#6a5247'],
  ['sedan',318,2.2,2.0,.05,.10,-.16,'#4a3f3a']]){
  const p=vlRoad(s,off),y=Math.max(abs(off)>3.8?vlH(p.x,p.z)+.04:p.y,abs(off)>3.8?-99:p.y)+up;vlCar(b,vlAt(p.x,y,p.z,p.h+yaw,pitch,roll),k,col,r);VL.cars.push([p.x,p.z,s])
  if(k!=='bus'&&k!=='truck')for(let i=0;i<7;i++){const m=vlAt(p.x+(r()-.5)*4.6,p.y+.03,p.z+(r()-.5)*4.6,r()*6,0,(r()-.5)*.3);b.box(m,0,0,0,.12+r()*.45,.03+r()*.05,.10+r()*.3,['#3a2f2b','#6f3e28','#2a2b30'][i%3])}}
 VL.dead=false
 b.mat=0
 // luggage dropped in the road
 for(let i=0;i<9;i++){const s=2+r()*330,d=(r()<.6?-.4:3.4)+(r()-.5)*.9;if(s>54&&s<100&&d<1)continue;const p=vlRoad(s,d),w=.35+r()*.5;{const c=['#74463a','#4a5f68','#7d6e52','#574a55','#8a7758'][Math.floor(r()*5)],yaw=r()*6,ly=p.y+.09,m=vlAt(p.x,ly,p.z,yaw),W2=.5+w*.35,D2=.34+r()*.12
  if(r()<.45){b.box(m,0,0,0,W2,.15,D2,c,.96);b.box(m,0,.085,0,W2*.92,.03,D2*.9,'#1d1b1f');b.box(vlAt(p.x,ly,p.z,yaw).multiply(vlAt(0,.08,-D2/2,0,-1.25)),0,0,-D2/2,W2,.09,D2,c,.97);for(let k=0;k<3;k++)b.box(vlAt(p.x+(r()-.5)*1.3,p.y+.04,p.z+(r()-.5)*1.3,r()*6),0,0,0,.34+r()*.2,.05,.24,['#a49a88','#6f7f88','#93695a'][k])}
  else{b.box(m,0,.09,0,W2,.30,D2,c,.95);for(const e of [-.28,.28])b.box(m,e*W2,.09,0,.05,.315,D2*1.03,'#2b2527',.95);b.box(m,0,.26,0,.16,.04,.05,'#2b2527')}}}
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
 {const t=vlSignTex(512,300,(x,w,h)=>{x.fillStyle='#2c5f55';x.fillRect(4,4,w-8,h-8);x.strokeStyle='#d8dccb';x.lineWidth=8;x.strokeRect(16,16,w-32,h-32);x.textAlign='left';x.fillStyle='#dfe3d2';x.font='900 112px "Noto Sans CJK SC",sans-serif';x.fillText('河湾镇',60,132);x.fillText('白草坡',60,258);x.font='900 92px "Noto Sans CJK SC",sans-serif';x.fillText('12',410,254);x.strokeStyle='#c1452f';x.lineWidth=20;x.beginPath();x.moveTo(40,120);x.lineTo(440,66);x.stroke();for(let i=0;i<60;i++){x.fillStyle=['#6b3f2c','#8a4f30','#4a2f28'][i%3];x.beginPath();x.ellipse(r()*w,r()<.6?h-r()*46:r()*h,4+r()*22,3+r()*11,0,0,7);x.fill()}}),p=vlRoad(118,6.1),y=vlH(p.x,p.z);for(const q of [-1.3,1.3])b.box(vlAt(p.x,y+1.4,p.z,p.h+.1,0,.16),q,0,-.05,.14,4.6,.14,'#6d6a66');vlPanel(g,t,vlAt(p.x-.2,y+3.1,p.z,p.h+.1,0,.16),3.9,2.3)}
 // SOS in road paint on the lay-by, for a helicopter that did not come
 {const t=vlSignTex(768,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#b9b09a';x.font='900 250px "Noto Sans CJK SC",sans-serif';x.textAlign='center';x.fillText('SOS',w/2,218);x.globalCompositeOperation='destination-out';for(let i=0;i<1500;i++){x.globalAlpha=1;x.beginPath();x.ellipse(r()*w,r()*h,2+r()*13,1+r()*4,r()*3,0,7);x.fill()}}),p=vlRoad(112.5,-7.0);vlPanel(g,t,vlAt(p.x,0,p.z,p.h+.05,-PI/2),9.4,4.2,{n:40,drape:true,gain:1.25})}
 // a camp that was given up: tarp, fire ring, scrap antenna, flag of red cloth
 {const p=vlRoad(110,-14.2),y=vlH(p.x,p.z),m=vlAt(p.x,y,p.z,p.h+.5);{const G=(u,v)=>{const x=(u-.5)*3.6,z=(v-.5)*3.0,ridge=1.65-Math.abs(v-.42)*2.7,sag=-.30*sin(u*PI)*(1-Math.abs(v-.42)*1.4)-.07*sin(u*17+v*9);return V(x,Math.max(.03,ridge+sag*(ridge>0?1:0)),z).applyMatrix4(m)},N1=12,N2=9,c=new T.Color('#46626a').toArray(),e=new T.Color('#5d7577').toArray();for(let i=0;i<N1;i++)for(let j=0;j<N2;j++){if(i>8&&j>5)continue;b.quad(G(i/N1,j/N2),G((i+1)/N1,j/N2),G((i+1)/N1,(j+1)/N2),G(i/N1,(j+1)/N2),(i*3+j)%7===0?e:c)}for(const x of [-1.8,1.8])b.box(m,x,.82,-.24,.06,1.66,.06,'#5d4a40')}for(let i=0;i<8;i++){const a=i/8*6.28;b.box(m,2.7+cos(a)*.5,.1,1.4+sin(a)*.5,.28,.24,.26,'#6c665f')}b.box(m,2.7,.06,1.4,.7,.06,.7,'#17161a');b.box(m,-2.3,3.6,-.6,.11,7.2,.11,'#6d6a66');for(const h of [5.4,6.1,6.8])b.box(m,-2.3,h,-.6,1.9-(h-5.4)*.7,.06,.06,'#8a8780');b.box(vlAt(p.x,y,p.z,p.h+.5),-1.75,4.7,-.6,1.0,.62,.04,'#b5382e')}
 // the hill has started to come down on the far lane
 for(let i=0;i<120;i++){const s=196+r()*30,d=5.6-r()**1.6*6.2,p=vlRoad(s,d),k=(.25+r()**3*1.7)*(d>0?1:.6);b.box(vlAt(p.x,Math.max(p.y,vlH(p.x,p.z))+k*.25,p.z,r()*6,r(),r()),0,0,0,k*1.3,k,k*1.1,['#7f7168','#6a5f5c','#8d7c72'][i%3],.8)}
}
function vlGirl(g){ // she got out to look
 const at=group(g),h=VL.girl=createHero(at);VL.girlAt=at;return h
}
