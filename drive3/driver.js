/* 旅人 v2. Hand-drawn heroine: skinned, two-tone "ink and wash" shading, painted face.
   Original procedural art for this project. No external model, texture or runtime dependency
   besides the bundled three.js r159 and the helpers in base.js.

   Rest pose ("hero space"): standing, metres, feet on y=0, forward = -Z, 1.6 m tall.
   Every arm is modelled hanging from its own shoulder: limb = -Y, palm faces the thigh, thumb = -Z.

   Interface kept for game.js:  gaze, eyes[], object named 'ponytail', driver(), studio*().
   installDriver() wraps car.js's pose(angle,shift): the car still moves its wheel, lever and gauges,
   then the heroine follows. arms[] stays empty so that car.js no longer drives its old hands.
   See docs/driver-v2/README.md for createHero(), the walking figure and integration notes. */
const gaze=group(pilot,-.41,1.34,0),eyes=[]
const SEATED=.95,LOD=touch?.7:1,seg=n=>max(6,Math.round(n*LOD/2)*2)
const INK=0x3a2230,SKIN=0xf6c9ae,SKIN_WARM=0xe99f86,RED=0xc23b2c,RED_DEEP=0x8d2a29,RED_LIGHT=0xdc5a3e
const HAIR=0x2f2b3c,HAIR_LIGHT=0x5d526c,HAIR_DARK=0x211e2c,DENIM=0x445878,DENIM_LIGHT=0x7189a5,CREAM=0xf3e6cd,BOOT=0x7d4f33,SOLE=0x3b2d2c,BRASS=0xd9ad62
const smooth=(a,b,t)=>mix(a,b,ease(t)),tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),clamp(t))

/* ---------- geometry: every part is a grid, merged into one buffer ---------- */
const clay=()=>({p:[],n:[],c:[],uv:[],si:[],sw:[],i:[]})
// at(j,i) returns {p:[x,y,z], c:colour, b:[bone,weight,bone,weight], uv}. Columns wrap when closed.
function grid(out,rows,cols,closed,at,line=.0013,bend){
 const base=out.p.length/3,wide=closed?cols:cols+1,P=[],N=[],C=[],B=[],U=[],faces=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<wide;i++){
  let q=at(j,i);P.push(V(...q.p));N.push(V());C.push(q.c.isColor?q.c:new T.Color(q.c));B.push(q.b||[0,1]);U.push(q.uv||[.004,.004])
  if(j&&(i||closed)){let a=j*wide+i,b=j*wide+(i+wide-1)%wide;faces.push([a-wide,b-wide,a],[b-wide,b,a])}
 }
 let sign=0,e=V(),f=V()
 for(let [a,b,c] of faces){e.subVectors(P[b],P[a]);f.subVectors(P[c],P[a]);e.cross(f);N[a].add(e);N[b].add(e);N[c].add(e)}
 for(let j=0;j<=rows;j++){
  let mid=V();for(let i=0;i<wide;i++)mid.addScaledVector(P[j*wide+i],1/wide)
  for(let i=0;i<wide;i++)sign+=N[j*wide+i].dot(e.subVectors(P[j*wide+i],mid))
 }
 const flip=sign<0
 for(let n of N){if(flip)n.negate();if(n.lengthSq()<1e-18)n.set(0,1,0);n.normalize()}
 if(bend)N.forEach((n,k)=>{let q=bend(P[k]);n.lerp(q[0],q[1]).normalize()})
 const write=(grow,ink)=>{
  let first=out.p.length/3
  P.forEach((p,k)=>{
   let n=N[k],b=B[k],c=ink?ink.clone().lerp(C[k],.22):C[k]
   out.p.push(p.x+n.x*grow,p.y+n.y*grow,p.z+n.z*grow);out.n.push(n.x,n.y,n.z);out.c.push(c.r,c.g,c.b)
   out.uv.push(...(ink?[.004,.004]:U[k]));out.si.push(b[0],b[2]||0,b[4]||0,0);out.sw.push(b[1],b[3]||0,b[5]||0,0)
  })
  for(let [a,b,c] of faces)out.i.push(...(flip===!ink?[first+a,first+c,first+b]:[first+a,first+b,first+c]))
 }
 write(0,null)
 // Inverted hull: the drawn outline lives in the same buffer, so it costs no extra draw call.
 if(line)write(line,new T.Color(INK))
}
function finish(o,skinned){
 let g=new T.BufferGeometry()
 for(let [k,d,s] of [['position',o.p,3],['normal',o.n,3],['color',o.c,3],['uv',o.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,s))
 if(skinned){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(o.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(o.sw,4))}
 g.setIndex(o.i);return g
}
function spline(rows,s){
 let x=clamp(s)*(rows.length-1),j=min(rows.length-2,Math.floor(x)),t=x-j
 let a=rows[max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[min(rows.length-1,j+2)]
 return b.map((v,k)=>.5*(2*v+(c[k]-a[k])*t+(2*a[k]-5*v+4*c[k]-d[k])*t*t+(3*v-a[k]-3*c[k]+d[k])*t*t*t))
}
// Sections [y,rx,rz,cx,cz] with a slightly squared outline. fold() adds cloth wrinkles.
function sleeveOf(out,rows,n,cols,colour,bones,{sq=1,fold,line,sx=1}={}){
 rows=rows.map(r=>[...r,0,0].slice(0,5))
 grid(out,n,cols,true,(j,i)=>{
  let [y,rx,rz,cx=0,cz=0]=spline(rows,j/n),a=i/cols*PI*2,s=sin(a),c=cos(a)
  let k=fold?1+fold(y,a):1,pw=v=>Math.sign(v)*Math.pow(abs(v),sq)
  return {p:[sx*(cx+rx*k*pw(s)),y,cz-rz*k*pw(c)],c:typeof colour==='function'?colour(y,a):colour,b:bones(y,a)}
 },line)
}
// Rounded tube through points [x,y,z,r], used for fingers, piping and the hood.
function cord(out,pts,n,cols,colour,bones,{flat=1,line,up}={}){
 const at=s=>spline(pts,s),ref=up||V(1,0,0)
 grid(out,n,cols,true,(j,i)=>{
  let s=j/n,q=at(s),t=V(...at(min(1,s+.02)).slice(0,3)).sub(V(...at(max(0,s-.02)).slice(0,3))).normalize()
  let x=ref.clone().addScaledVector(t,-ref.dot(t)).normalize(),z=t.clone().cross(x),a=i/cols*PI*2
  let cap=Math.sqrt(max(0,1-max(0,1-(1-s)*pts.length*.9)**2))*Math.sqrt(max(0,1-max(0,1-s*pts.length*1.6)**2)),r=q[3]*max(.05,cap)
  let p=V(q[0],q[1],q[2]).addScaledVector(x,cos(a)*r*flat).addScaledVector(z,sin(a)*r)
  return {p:p.toArray(),c:typeof colour==='function'?colour(s,a):colour,b:bones(s)}
 },line)
}

/* ---------- material: soft two-step light, cool shadows, dry-brush pigment ---------- */
let ramp
function wash(map){
 if(!ramp){
  let d=new Uint8Array(128);for(let i=0;i<128;i++){let x=i/127;d[i]=255*(.16+.50*ease((x-.485)/.05)+.34*ease((x-.69)/.07))}
  ramp=new T.DataTexture(d,128,1,T.RedFormat);ramp.minFilter=ramp.magFilter=T.LinearFilter;ramp.needsUpdate=true
 }
 let m=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,map:map||null})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position;')
  s.fragmentShader=`varying vec3 rest;
  float dab(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 k=vec4(i.xy,i.xy+1.);
   #define H(a,b,c) fract(sin(dot(vec3(a,b,c),vec3(12.99,78.23,37.72)))*4375.5)
   return mix(mix(mix(H(k.x,k.y,i.z),H(k.z,k.y,i.z),f.x),mix(H(k.x,k.w,i.z),H(k.z,k.w,i.z),f.x),f.y),mix(mix(H(k.x,k.y,i.z+1.),H(k.z,k.y,i.z+1.),f.x),mix(H(k.x,k.w,i.z+1.),H(k.z,k.w,i.z+1.),f.x),f.y),f.z);}
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 lum=vec3(.3,.59,.11);
  float lit=dot(outgoingLight,lum)/max(.004,dot(diffuseColor.rgb,lum));
  outgoingLight*=mix(vec3(.90,.86,1.12),vec3(1.02,1.,.97),smoothstep(.38,.95,lit));
  outgoingLight*=.95+.10*dab(rest*vec3(46.,21.,46.)+dab(rest*19.)*2.);
  #include <opaque_fragment>`)
 }
 return m
}

/* ---------- head: a smooth field sampled radially, then painted ---------- */
const smin=(a,b,k)=>{let h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}
const egg=(x,y,z,cx,cy,cz,a,b,c)=>{let X=(x-cx)/a,Y=(y-cy)/b,Z=(z-cz)/c,k=Math.hypot(X,Y,Z);return k<1e-6?-min(a,b,c):k*(k-1)/Math.hypot(X/a,Y/b,Z/c)}
const pill=(x,y,z,a,b,r,q)=>{let bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],h=clamp(((x-a[0])*bx+(y-a[1])*by+(z-a[2])*bz)/(bx*bx+by*by+bz*bz));return Math.hypot(x-a[0]-bx*h,y-a[1]-by*h,z-a[2]-bz*h)-mix(r,q,h)}
function headField(x,y,z){
 let u=abs(x),d=egg(x,y,z,0,.024,.012,.0735,.088,.090)
 d=smin(d,egg(x,y,z,0,-.026,-.024,.0575,.069,.060),.030)
 d=smin(d,pill(u,y,z,[.042,-.038,.004],[.010,-.088,-.053],.0145,.0120),.030)
 d=smin(d,egg(x,y,z,0,-.0875,-.0590,.0150,.0125,.0165),.020)
 d=smin(d,egg(u,y,z,.032,-.036,-.050,.024,.024,.026),.022)
 d=smin(d,pill(x,y,z,[0,-.014,-.0785],[0,-.0430,-.0885],.0022,.0036),.013)
 d=smin(d,egg(x,y,z,0,-.060,-.0650,.021,.026,.0150),.016)
 return smin(d,egg(x,y,z,0,-.070,-.0765,.012,.0075,.0065),.010)
}
const crownField=(x,y,z)=>smin(egg(x,y,z,0,.031,.017,.0865,.098,.104),egg(x,y,z,0,-.020,.036,.0815,.074,.074),.035)
function reach(field,o,dir,far=.19){
 let r=far;for(let k=0;k<44;k++){let q=field(o[0]+dir[0]*r,o[1]+dir[1]*r,o[2]+dir[2]*r);if(q<.00008)break;r-=q*.86;if(r<.004)break}
 return [o[0]+dir[0]*r,o[1]+dir[1]*r,o[2]+dir[2]*r]
}
const faceZ=(x,y)=>reach(headField,[x,y,.02],[0,0,-1])[2]
const FACE_W=.17,FACE_H=.25,faceUV=(x,y)=>[clamp(x/FACE_W+.5,.02,.98),clamp((y+.125)/FACE_H,.02,.98)]
function canvasTex(w,h,draw){
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function paintFace(){
 const S=touch?512:1024
 return canvasTex(S,S,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,S,S);c.scale(S,S)
  const X=x=>x/FACE_W+.5,Y=y=>1-(y+.125)/FACE_H
  // The texture multiplies skin colour, so white means bare skin.
  function blot(x,y,rx,ry,col,a){c.save();c.translate(X(x),Y(y));c.scale(rx/FACE_W,ry/FACE_H);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col+a);g.addColorStop(.55,col+a);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
  function brush(pts,w,col,taper=1){
   c.fillStyle=col;let L=[],R=[],n=26
   for(let i=0;i<=n;i++){let t=i/n,p=spline(pts,t),q=spline(pts,min(1,t+.02)),o=spline(pts,max(0,t-.02)),dx=q[0]-o[0],dy=q[1]-o[1],l=Math.hypot(dx,dy)||1,k=w*.5*(taper?Math.pow(sin(PI*clamp(t*.94+.03)),.7):1)
    L.push([X(p[0]-dy/l*k),Y(p[1]+dx/l*k)]);R.unshift([X(p[0]+dy/l*k),Y(p[1]-dx/l*k)])}
   c.beginPath();[...L,...R].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()
  }
  // shade cast by the fringe
  let g=c.createLinearGradient(0,Y(.075),0,Y(.004));g.addColorStop(0,'#dcaeae');g.addColorStop(.62,'#e6c0ba');g.addColorStop(1,'#e6c0ba00');c.fillStyle=g;c.fillRect(0,Y(.12),1,Y(.004)-Y(.12))
  for(let s of [-1,1]){
   blot(s*.040,-.043,.018,.010,'#f29a88','48')
   for(let k=0;k<3;k++)brush([[s*(.035+k*.005),-.0465],[s*(.0385+k*.005),-.0395]],.0009,'#d67d7080')
   blot(s*.032,-.004,.019,.010,'#d79a90','66')
   brush([[s*.0140,.0050],[s*.026,.0098],[s*.040,.0092],[s*.0510,.0030]],.0040,'#4a3440')
  }
  blot(.0065,-.046,.007,.007,'#dd8c78','78');blot(0,-.0415,.006,.005,'#f39c86','60')
  brush([[-.0045,-.0505],[0,-.0522],[.0050,-.0503]],.0013,'#a95d52')
  // closed, faintly raised mouth
  blot(0,-.0745,.010,.0042,'#e27f76','a8')
  brush([[-.0125,-.0688],[-.005,-.0705],[0,-.0698],[.005,-.0705],[.0128,-.0680]],.0019,'#8a4146')
  brush([[-.0045,-.0795],[0,-.0803],[.0045,-.0795]],.0010,'#c0766a')
 })
}
function paintEye(){
 return canvasTex(256,256,c=>{
  // u runs from the nose outwards. Drawn once and mirrored for the other eye.
  c.translate(128,128);c.lineCap=c.lineJoin='round'
  const lid=()=>{c.beginPath();c.moveTo(-88,22);c.bezierCurveTo(-70,-42,-20,-66,28,-58);c.bezierCurveTo(68,-50,90,-22,96,4);c.bezierCurveTo(80,46,40,64,0,64);c.bezierCurveTo(-42,64,-72,48,-88,22);c.closePath()}
  c.save();lid();c.clip()
  c.fillStyle='#fffaf0';c.fillRect(-128,-128,256,256)
  c.fillStyle='#c9b7bf';c.fillRect(-128,-128,256,96)
  let g=c.createLinearGradient(0,-60,0,62);g.addColorStop(0,'#2e2027');g.addColorStop(.42,'#6b4033');g.addColorStop(.8,'#b9743f');g.addColorStop(1,'#e3a95c')
  c.fillStyle='#38242a';c.beginPath();c.ellipse(4,0,51,66,0,0,7);c.fill()
  c.fillStyle=g;c.beginPath();c.ellipse(4,0,45,60,0,0,7);c.fill()
  c.fillStyle='#24181f';c.beginPath();c.ellipse(4,-4,20,29,0,0,7);c.fill()
  c.fillStyle='#ffd99055';c.beginPath();c.ellipse(4,36,28,15,0,0,7);c.fill()
  c.fillStyle='#fff';c.beginPath();c.ellipse(-15,-26,14,17,-.3,0,7);c.fill();c.beginPath();c.ellipse(25,27,6,7,0,0,7);c.fill()
  c.restore()
  // lash line as one tapered brush stroke, with two flicks
  c.fillStyle='#33202a';c.beginPath();c.moveTo(-97,30);c.bezierCurveTo(-78,-46,-24,-82,30,-74);c.bezierCurveTo(74,-66,98,-38,118,-20);c.bezierCurveTo(108,-14,104,-10,101,8);c.bezierCurveTo(88,-26,64,-46,28,-54);c.bezierCurveTo(-18,-60,-66,-36,-97,30);c.fill()
  c.beginPath();c.moveTo(84,-34);c.lineTo(122,-44);c.lineTo(96,-14);c.fill()
  c.strokeStyle='#8c5450';c.lineWidth=5;c.beginPath();c.moveTo(-34,66);c.quadraticCurveTo(20,78,70,46);c.stroke()
  c.strokeStyle='#a4655c';c.lineWidth=5;c.beginPath();c.moveTo(-58,-78);c.quadraticCurveTo(10,-112,80,-80);c.stroke()
 })
}
let art
function heroArt(){
 if(art)return art
 const paper=wash(paintFace()),cloth=wash(),iris=wash(paintEye());Object.assign(iris,{transparent:true,alphaTest:.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})
 return art={paper,cloth,iris,head:headShape(),pony:ponyShape(),eye:[eyeShape(-1),eyeShape(1)],body:bodyShape(),arms:armShape()}
}
const EYE=[.0315,-.0195],EYE_W=.0440,EYE_H=.0390
function eyeShape(s){
 let o=clay(),n=10,z0=faceZ(s*EYE[0],EYE[1])
 grid(o,n,n,false,(j,i)=>{let u=i/n,v=j/n,dx=(u-.5)*EYE_W*s,dy=(v-.5)*EYE_H,x=s*EYE[0]+dx,y=EYE[1]+dy;return {p:[dx,dy,faceZ(x,y)-z0-.0006],c:0xffffff,uv:[u,v]}},0)
 // An open sheet has no inside, so make sure that it faces forward.
 let avg=0;for(let i=2;i<o.n.length;i+=3)avg+=o.n[i]
 if(avg>0){o.n=o.n.map(v=>-v);for(let i=0;i<o.i.length;i+=3)[o.i[i],o.i[i+1]]=[o.i[i+1],o.i[i]]}
 return finish(o)
}
// A flat, pointed lock. pts are [x,y,z] in head space; the ribbon lies against the skull.
function lock(o,pts,w,th,{shade=0,line=.0010,root=.62,centre=[0,.0,.015]}={}){
 const n=seg(9),m=6
 grid(o,n,m,true,(j,i)=>{
  let s=j/n,q=V(...spline(pts,s)),t=V(...spline(pts,min(1,s+.03))).sub(V(...spline(pts,max(0,s-.03)))).normalize()
  let out=q.clone().sub(V(centre[0],mix(centre[1],q.y,.6),centre[2])).normalize(),side=t.clone().cross(out).normalize();out=side.clone().cross(t).normalize()
  let k=s<.35?mix(root,1,ease(s/.35)):Math.pow(max(0,1-(s-.35)/.65),.72),a=i/m*PI*2
  let p=q.addScaledVector(side,cos(a)*w*k).addScaledVector(out,sin(a)*th*(.35+.65*k))
  let c=tint(HAIR,HAIR_LIGHT,(.75*Math.exp(-(((p.y-.072-.006*sin(q.x*170))/.013)**2))+.10*s)*(1-shade));if(shade)c.lerp(new T.Color(HAIR_DARK),shade)
  return {p:p.toArray(),c}
 },line)
}
function onHair(a,y,off=0){let p=reach(crownField,[0,max(y,-.055),.012],[sin(a),0,-cos(a)]);return [p[0]+sin(a)*off,y,p[2]-cos(a)*off]}
function headShape(){
 let o=clay(),R=seg(32),C=seg(44)
 grid(o,R,C,true,(j,i)=>{
  let u=i/C*2*PI,a=u-.46*sin(u),th=PI*j/R
  let p=reach(headField,[0,-.012,-.006],[sin(th)*sin(a),cos(th),-sin(th)*cos(a)]),front=p[2]<.01
  return {p,c:tint(SKIN,0xd98f7d,ease((-.082-p[1])/.022)*ease((p[2]+.062)/.03)*.6),uv:front?faceUV(p[0],p[1]):[.004,.004]}
 },.0011,p=>[V(p.x,(p.y+.012)*.62,p.z*1.05-.012).normalize(),p.z<.02?.86:.4]) // light the face as one simple form, the way it would be inked
 for(let s of [-1,1])grid(o,8,10,true,(j,i)=>{let t=PI*j/8,a=i/10*2*PI;return {p:[s*(.0715+.0065*sin(t)*cos(a)+.004*sin(t)*max(0,sin(a))),-.022+.021*cos(t),.010+.0125*sin(t)*sin(a)],c:tint(SKIN,SKIN_WARM,.35+.3*cos(a))}},.0009)
 // Close-fitting cap. Its rim runs over the brow, around the ears and down to the nape.
 let K=seg(14),L=seg(46)
 grid(o,K,L,true,(j,i)=>{
  let a=i/L*2*PI,t=min(1,j/(K-1)),back=(1-cos(a))/2,end=1.16+.80*ease(back*1.45)
  let th=t*end,g=.0022*abs(sin(a*11+.7*sin(a*3)))*ease(t*2)
  let p=reach(crownField,[0,.018,.014],[sin(th)*sin(a),cos(th),-sin(th)*cos(a)]),k=(j===K?.88:1)-g/.1
  p=[p[0]*k,.018+(p[1]-.018)*k,.014+(p[2]-.014)*k]
  let band=Math.exp(-(((p[1]-.074-.007*sin(a*9))/.012)**2))
  return {p,c:tint(HAIR,HAIR_LIGHT,band*(.55+.45*sin(a*22)**2)*.8).lerp(new T.Color(HAIR_DARK),.5*ease((-.01-p[1])/.06))}
 },.0011)
 // One continuous layered bob from ear to ear. Seen from inside, its ink hull reads as deep shadow.
 const W=seg(68),H=seg(8),A0=1.02
 grid(o,H,W,false,(j,i)=>{
  let u=i/W,a=mix(A0,2*PI-A0,u),t=j/H,saw=abs(((u*8.5+.22*sin(u*19))%1)*2-1),mid=sin(PI*u)
  let y=mix(.050,mix(-.106,-.128,mid)-.020*saw+.012*sin(u*17),t),p=onHair(a,y,.0015+.0045*t+.0030*(1-saw)*ease(t*2)),q=1-.17*ease((-.050-y)/.085)
  return {p:[p[0]*q,y,.012+(p[2]-.012)*q],c:tint(HAIR,HAIR_LIGHT,.10*(1-saw)+.16*t).lerp(new T.Color(HAIR_DARK),.45*saw*ease(t*1.6))}
 },.0012)
 // Swept locks grow from the parting and stay on the skull: [x,y] is where the tip lands.
 const O=[0,.018,.014],hairField=(x,y,z)=>min(crownField(x,y,z),headField(x,y,z)-.002)
 function sweep(from,tip,w,th,lift=.004,o2={}){
  let a=V(...from).sub(V(...O)).normalize(),b=V(...tip).sub(V(...O)),l=b.length();b.normalize();let P=[]
  for(let k=0;k<=6;k++){let t=k/6,dir=a.clone().lerp(b,t).normalize(),p=V(...reach(hairField,O,dir.toArray()));p.addScaledVector(dir,mix(-.004,lift,ease(t*1.8)));P.push(p.toArray())}
  lock(o,P,w,th,o2)
 }
 const part=[.024,.118,-.040]
 for(let [x,y,w,l] of [[-.070,-.012,.0175,.003],[.070,-.016,.0165,.003],[-.080,-.034,.0135,.002],[.080,-.038,.0130,.002],[-.057,-.002,.0195,.005],[.060,-.001,.0180,.005],[-.040,.003,.0205,.0062],[.045,.006,.0185,.0062],[-.021,.0005,.0190,.0050],[.031,.013,.0150,.0048],[.013,.012,.0165,.0040],[-.003,.007,.0165,.0062]]){
  let z=-Math.sqrt(max(.0001,1-(x/.082)**2))*.092
  sweep([part[0]+x*.10,part[1],part[2]],[x,y,z],w,.0058,l,{root:.62})
 }
 // Longer locks that frame the cheeks
 for(let s of [-1,1])for(let [a,y,w,d] of [[1.10,-.098,.0125,0],[1.30,-.116,.0165,.002]]){
  let top=onHair(s*(a-.05),.066,-.003),m1=onHair(s*a,.02,.0045),m2=onHair(s*(a+.02),-.030,.0050)
  lock(o,[top,m1,m2,[m2[0]*.985,mix(-.030,y,.6),m2[2]*.98],[m2[0]*.88+s*d,y,m2[2]*.96-.006]],w,.0068,{root:.5})
 }
 // hair swept up into the tie, a clip and one stray hair
 for(let a of [-1.75,-2.3,-2.85,2.85,2.3,1.75]){let P=[];for(let k=0;k<=4;k++){let t=k/4,q=onHair(mix(a,Math.sign(a)*PI,ease(t)*.94),mix(.074-.012*abs(abs(a)-2.3),.047,t),mix(-.004,.0028,ease(t*2)));P.push(q)}lock(o,P,.0205,.0036,{root:.3,shade:.45})}
 lock(o,[[.012,.121,.004],[.004,.133,.002],[-.010,.138,-.004],[-.022,.134,-.010]],.0024,.0016)
 for(let k of [0,1]){let A=onHair(.80+k*.02,.046-k*.0095,.0125),B=onHair(1.08+k*.02,.039-k*.0095,.0105);cord(o,[[...A,.0019],[...B,.0019]],5,6,BRASS,()=>[0,1],{line:.0007})}
 return finish(o)
}
function ponyShape(){
 let o=clay();const c=[0,0,-.03]
 for(let k=0;k<6;k++){let a=k/6*2*PI+.3,x=cos(a),y=sin(a),l=1+.12*sin(k*2.3)
  lock(o,[[x*.006,y*.006,.002],[x*.020,.004+y*.016,.024],[x*.024,-.024+y*.013,.040],[x*.021+.003,-.062*l,.040+y*.009],[x*.012+.008,-.104*l,.026]],.0165,.010,{root:.45,centre:c,shade:.05+.12*(k%2)})}
 grid(o,6,10,true,(j,i)=>{let t=2*PI*j/6,a=i/10*2*PI,r=.0135+.0048*cos(t);return {p:[r*cos(a),r*sin(a),.007+.0062*sin(t)],c:j%2?RED_LIGHT:RED}},.0009)
 return finish(o)
}

/* ---------- body: jacket, tee, shorts, legs and boots on nine bones ---------- */
const JOINTS={hips:[0,.86,.004],spine:[0,.97,.008],chest:[0,1.10,.010],neck:[0,1.31,.018],thighL:[-.084,.83,0],shinL:[-.086,.45,-.006],footL:[-.086,.078,.012],thighR:[.084,.83,0],shinR:[.086,.45,-.006],footR:[.086,.078,.012]}
const BONES=Object.keys(JOINTS),PARENT={spine:'hips',chest:'spine',neck:'chest',thighL:'hips',shinL:'thighL',footL:'shinL',thighR:'hips',shinR:'thighR',footR:'shinR'}
const HEAD=[0,1.441,-.006],SHOULDER=[.141,1.241,.012],UPPER=.258,FORE=.232
function bodyShape(){
 let o=clay()
 const torso=y=>{let a=ease((y-.89)/.12),b=ease((y-1.02)/.13);return [0,1-a,1,a*(1-b),2,a*b]}
 // Hem, shorts and tee share one deformation around the hips, so the layers cannot cross when a thigh moves.
 const lap=(y,x,own)=>{
  if(y>=.86)return torso(y)
  let t=ease((.86-y)/.14),l=clamp(.5-x/.10);if(own)l=mix(l,own<0?1:0,ease((.82-y)/.06))
  return [0,1-t,4,t*l,7,t*(1-l)]
 }
 // jacket sheet: columns run from one front edge around the back to the other
 const J=[[.792,.150,.110,0,.006],[.800,.156,.116,0,.006],[.832,.153,.114,0,.006],[.846,.166,.126,0,.005],[.900,.162,.122,0,.005],[.970,.152,.113,0,.006],[1.045,.151,.113,0,.004],[1.120,.157,.117,0,.004],[1.185,.160,.108,0,.008],[1.232,.148,.092,0,.012],[1.262,.116,.076,0,.017]]
 const gap=y=>.035+.05*ease((y-.88)/.1)+.74*Math.pow(clamp((y-.985)/.30),1.25)
 const fold=(y,a)=>.022*sin(a*3+y*46)*Math.exp(-(((y-.90)/.07)**2))+.012*sin(a*5-y*31)*ease((y-.86)/.05)+.012*sin(a*2+y*60)*Math.exp(-(((y-1.17)/.05)**2))
 const chestOut=(y,a)=>.07*Math.exp(-(((y-1.115)/.055)**2))*(max(0,cos(abs(a>PI?a-2*PI:a)-.52))**6)
 const rowsN=seg(30),cols=seg(40)
 grid(o,rowsN,cols,false,(j,i)=>{
  let [y,rx,rz,,cz]=spline(J,j/rowsN),g=gap(y),k=clamp((i-1)/(cols-2)),a=mix(g,2*PI-g,k),edge=i===0||i===cols
  let f=(1+fold(y,a)+chestOut(y,a))*(edge?.90:1),pw=v=>Math.sign(v)*Math.pow(abs(v),.86),rib=y<.842
  let c=rib?tint(RED_DEEP,RED,.32*(i%2)):tint(RED,RED_DEEP,edge?.7:.30*ease(-fold(y,a)*40));if(!rib&&y>1.2)c.lerp(new T.Color(RED_LIGHT),.25)
  return {p:[rx*f*pw(sin(a)),y,cz-rz*f*pw(cos(a))],c,b:lap(y,rx*sin(a))}
 },.0018)
 // tee
 sleeveOf(o,[[.805,.136,.100,0,.006],[.97,.128,.096,0,.006],[1.10,.138,.106,0,.004],[1.19,.130,.092,0,.010],[1.245,.092,.070,0,.016],[1.272,.060,.053,0,.018],[1.276,.052,.046,0,.018]],seg(14),seg(26),(y,a)=>tint(CREAM,0xcdb7a8,y>1.262?.75:.35*ease((y-1.18)/.06)),(y,a)=>lap(y,.13*sin(a)),{fold:chestOut,sq:.9})
 // zip tapes and pull
 for(let s of [-1,1]){
  const P=[];for(let k=0;k<=8;k++){let y=mix(.846,1.250,k/8),r=spline(J,0),g=gap(y);let best=0;for(let q=0;q<=60;q++){let t=spline(J,q/60);if(abs(t[0]-y)<abs(r[0]-y)){r=t;best=q}}
   let f=1.0+chestOut(y,g),pw=v=>Math.sign(v)*Math.pow(abs(v),.86);P.push([s*r[1]*f*pw(sin(g)),y,r[4]-r[2]*f*pw(cos(g))-.0015,.0033])}
  cord(o,P,seg(22),6,(t)=>tint(BRASS,0x9d7442,(Math.round(t*44)%2)*.5),t=>lap(mix(.846,1.250,t),s*.01),{line:.0008})
  // slanted pocket welts, with a stitched flap on the chest
  const on=(a,y,off)=>{let r=J.map(v=>v).reduce((b,q,k)=>k&&J[k-1][0]<=y&&q[0]>=y?[J[k-1],q]:b,null),t=(y-r[0][0])/(r[1][0]-r[0][0]),v=r[0].map((x,k)=>mix(x,r[1][k],t)),pw=v=>Math.sign(v)*Math.pow(abs(v),.86),f=1+chestOut(y,a);return [s*(v[1]*f+off)*pw(sin(a)),y,v[4]-(v[2]*f+off)*pw(cos(a))]}
  cord(o,[[...on(.62,.972,.004),.0062],[...on(.80,.942,.004),.0068],[...on(.93,.906,.004),.0062]],8,6,RED_DEEP,t=>torso(mix(.972,.906,t)),{line:.0011})
  if(s<0)cord(o,[[...on(.42,1.142,.003),.0085],[...on(.62,1.140,.004),.0092],[...on(.80,1.138,.003),.0085]],7,6,RED_DEEP,()=>[2,1],{line:.0011})
 }
 // hood resting on the shoulders
 const H=[];for(let k=0;k<=10;k++){let a=mix(.62,2*PI-.62,k/10),b=sin(PI*k/10);H.push([.088*sin(a)*(1+.10*b),mix(1.232,1.292,Math.pow(b,.8)),.022-.092*cos(a)*(1+.12*b)-.006,mix(.016,.034,Math.pow(b,1.4))])}
 cord(o,H,seg(26),seg(12),(t,a)=>tint(RED,RED_DEEP,.55*ease(-sin(a)*2)+.12*(sin(t*40)>.6)),()=>[2,1],{flat:1.25,line:.0018,up:V(0,1,.25).normalize()})
 grid(o,seg(8),seg(12),true,(j,k)=>{let t=PI*j/seg(8),a=k/seg(12)*2*PI;return {p:[.078*sin(t)*cos(a),1.235+.058*cos(t),.106+.034*sin(t)*sin(a)-.10*max(0,cos(t))*.35],c:tint(RED,RED_DEEP,.25+.4*ease(-cos(t)))
  ,b:[2,1]}},.0018)
 // neck
 sleeveOf(o,[[1.235,.048,.045,0,.020],[1.29,.0375,.0375,0,.020],[1.335,.0350,.0360,0,.016],[1.39,.037,.039,0,.012]],8,seg(18),y=>tint(SKIN,0xd58f7e,.25+.6*ease((y-1.29)/.05)),y=>{let t=ease((y-1.27)/.06);return [2,1-t,3,t]},{line:.0011})
 // shorts; the seat panel stays with the hips so that it closes the gap between the legs
 sleeveOf(o,[[.930,.118,.088,0,.006],[.880,.132,.100,0,.006],[.830,.142,.101,0,.006],[.785,.143,.099,0,.007],[.752,.125,.086,0,.008],[.735,.050,.045,0,.008]],8,seg(26),DENIM,(y,a)=>lap(max(y,1.58-y),.14*sin(a)),{sq:.92,line:.0016})
 for(let s of [-1,1]){
  const T0=s<0?4:7,S0=T0+1,F0=T0+2,hip=(y,a)=>lap(y,s*(.08+.07*sin(a)),s),knee=y=>{let t=ease((.49-y)/.08);return [T0,1-t,S0,t]}
  sleeveOf(o,[[.850,.050,.066,.078,.006],[.800,.066,.084,.078,.006],[.750,.078,.092,.082,.005],[.670,.080,.088,.087,.002],[.612,.083,.089,.088,.001],[.606,.076,.082,.088,.001]],seg(12),seg(18),(y,a)=>y<.634?DENIM_LIGHT:tint(DENIM,0x33435f,.5*(abs(abs(sin(a))-1)<.03)),hip,{sx:s,line:.0016,fold:(y,a)=>.022*sin(a*3+y*50)*ease((.80-y)/.05)})
  sleeveOf(o,[[.70,.068,.074,.085,.002],[.60,.063,.068,.086,0],[.52,.053,.056,.086,-.003],[.455,.046,.050,.086,-.007],[.40,.045,.049,.086,.002],[.33,.046,.052,.086,.009],[.24,.039,.043,.086,.010],[.15,.031,.034,.086,.011],[.10,.032,.036,.086,.012]],seg(22),seg(16),y=>tint(SKIN,SKIN_WARM,.55*Math.exp(-(((y-.462)/.026)**2))+.18*ease((y-.56)/.08)),knee,{sx:s,line:.0012})
  // sock, laced boot, sole
  sleeveOf(o,[[.205,.0355,.040,.086,.011],[.201,.040,.045,.086,.011],[.188,.0405,.0455,.086,.011],[.165,.038,.043,.086,.012],[.13,.039,.044,.086,.012]],6,seg(16),y=>tint(CREAM,0xc9b59f,(Math.round(y*160)%2)*.4),()=>[S0,1],{sx:s,line:.0011})
  sleeveOf(o,[[.146,.036,.041,.086,.012],[.150,.044,.050,.086,.012],[.140,.046,.052,.086,.012],[.105,.043,.052,.086,.010],[.070,.043,.058,.086,.004],[.030,.043,.060,.086,.002]],8,seg(16),y=>tint(BOOT,0x5b382a,.6*ease((y-.132)/.01)),y=>{let t=ease((.128-y)/.05);return [S0,1-t,F0,t]},{sx:s,line:.0015})
  const shoe=[[.070,.020,.030],[.064,.034,.058],[.035,.041,.080],[-.010,.040,.092],[-.055,.043,.077],[-.100,.047,.060],[-.140,.045,.050],[-.166,.034,.040],[-.176,.012,.026]]
  const layer=(lo,hi,grow,col)=>grid(o,seg(14),seg(14),true,(j,i)=>{let [z,w,h]=spline(shoe,j/seg(14)),a=i/seg(14)*2*PI,pw=(v,e)=>Math.sign(v)*Math.pow(abs(v),e),top=hi==null?h:min(h,hi);return {p:[s*(.087+(w+grow)*pw(cos(a),.75)+.006*ease((-z-.02)/.1)),mix(lo,top,.5+.5*pw(sin(a),.7)),z*(1+grow*5)],c:col(z,a),b:[F0,1]}},.0015)
  layer(.012,null,0,(z,a)=>tint(BOOT,0xa8714a,.55*ease((-z-.115)/.03)+.2*max(0,sin(a))));layer(0,.021,.0035,()=>SOLE)
  for(let k=0;k<4;k++){let z=-.034-k*.017,h=.089-k*.0072;cord(o,[[s*(.087-.020),h-.004,z,.0026],[s*.088,h+.0035,z-.003,.0028],[s*(.087+.020),h-.004,z,.0026]],5,5,CREAM,()=>[F0,1],{line:.0006})}
 }
 return finish(o,true)
}

/* ---------- arms: both sleeves and hands share one mesh, 18 bones a side ---------- */
// knuckle [y,z], splay, three phalanges, radius. Order: index, middle, ring, little.
const FINGERS=[[-.0830,-.0255,-.085,[.0385,.0235,.0195],.0081],[-.0860,-.0085,-.018,[.0425,.0265,.0205],.0084],[-.0830,.0085,.05,[.0390,.0250,.0200],.0080],[-.0755,.0240,.13,[.0305,.0190,.0175],.0071]]
const THUMB=[[-.004,-.020,-.017],[-.013,-.052,-.040],[-.016,-.080,-.054],[-.017,-.104,-.063]]
const ARM=18 // upper, fore, hand, 4x3 fingers, 3 thumb
function armJoints(s){
 const wrist=[0,-UPPER-FORE,0],list=[[0,0,0],[0,-UPPER,0],wrist]
 for(let [y,z,sp,len] of FINGERS){let r=0;for(let k=0;k<3;k++){list.push([0,wrist[1]+y-r*cos(sp),z+r*sin(sp)]);r+=len[k]}}
 for(let k=0;k<3;k++)list.push([s*THUMB[k][0],wrist[1]+THUMB[k][1],THUMB[k][2]])
 return list
}
function armShape(){
 let o=clay();const Y=-UPPER-FORE
 for(let s of [-1,1]){
  const B=s<0?0:ARM,elbow=y=>{let t=ease((-UPPER+.045-y)/.09);return [B,1-t,B+1,t]}
  const wr=(y,a)=>.055*Math.pow(abs(sin(a*1.5+y*74)),2)*(Math.exp(-(((y+UPPER)/.055)**2))+.9*Math.exp(-(((y+.425)/.035)**2)))-.02
  sleeveOf(o,[[.026,.0005,.0005,-.016],[.0245,.020,.022,-.015],[.014,.038,.043,-.010],[-.012,.050,.057,-.003],[-.045,.0545,.061],[-.090,.054,.060],[-.150,.051,.056],[-.215,.048,.052],[-.260,.049,.053],[-.310,.048,.052],[-.355,.046,.049],[-.395,.047,.049],[-.420,.044,.046],[-.430,.036,.039]],seg(30),seg(18),(y,a)=>tint(RED,RED_DEEP,.45*ease(-wr(y,a)*70-.2)+.55*ease((-.422-y)/.006)+(abs(y+.004)<.006?.35:0)),elbow,{sx:s,fold:wr,line:.0017})
  sleeveOf(o,[[-.422,.034,.037],[-.427,.0365,.0395],[-.446,.0350,.0380],[-.465,.0325,.0355],[-.470,.0295,.0325],[-.464,.023,.027]],seg(8),seg(24),(y,a)=>tint(RED_DEEP,RED,.5*(Math.round(a/PI*seg(24)/2)%2)),()=>[B+1,1],{sx:s,line:.0014})
  // wrist and palm; the thumb side (-z) carries the fuller muscle
  const hand=y=>{let t=ease((Y+.014-y)/.026);return [B+1,1-t,B+2,t]}
  sleeveOf(o,[[Y+.050,.0195,.0245],[Y+.016,.0175,.0240],[Y-.004,.0165,.0245,0,-.0005],[Y-.024,.0175,.0290,-.0005,-.0015],[Y-.046,.0175,.0335,-.001,-.0010],[Y-.068,.0140,.0350,0,-.0008],[Y-.082,.0118,.0335,.0005,-.001],[Y-.0885,.0085,.0290,.0005,-.001],[Y-.0905,.0025,.018,.0005,-.001]],seg(20),seg(18),(y,a)=>{let k=0;for(let f of FINGERS)k=max(k,Math.exp(-(((y-Y-f[0]-.003)/.007)**2)-((((-cos(a))*.034-f[1])/.006)**2)));return tint(SKIN,SKIN_WARM,(sin(a)>.35?.55*k:0)+(sin(a)<-.35?.22:0))},hand,{sx:s,sq:.88,line:.0010})
  FINGERS.forEach(([y,z,sp,len,r],f)=>{
   // knuckle pad: keeps the back of the hand closed when the finger bends away from it
   grid(o,6,8,true,(j,i)=>{let t=PI*j/6,a=i/8*2*PI;return {p:[s*(.0005+r*1.22*sin(t)*cos(a)),Y+y+.0015+r*1.45*cos(t),z+r*1.16*sin(t)*sin(a)],c:tint(SKIN,SKIN_WARM,cos(a)>.3?.42:.1),b:[B+2,1]}},.0007)
   const L=len[0]+len[1]+len[2],b=B+3+f*3,in0=.026,pt=t=>[s*.0008,Y+y-t*cos(sp),z+t*sin(sp)]
   const n=seg(18),m=seg(9)
   grid(o,n,m,true,(j,i)=>{
    let t=mix(-in0,L,j/n),a=i/m*2*PI,q=pt(t),e=max(0,(t-L+r*.95)/(r*.95)),k=mix(1,.80,clamp(t/L))*(1+.055*Math.exp(-(((t-len[0])/.006)**2))+.045*Math.exp(-(((t-len[0]-len[1])/.005)**2)))*Math.sqrt(max(.0025,1-e*e))
    k*=1+.16*(1-ease((t+.004)/.022));if(t<-.012)k*=.80
    let nx=cos(a),dorsal=nx>.45,nail=dorsal&&t>L-.0125&&t<L-.0015
    let w1=ease((t-len[0]+.005)/.010),w2=ease((t-len[0]-len[1]+.004)/.008),w0=ease((t+.013)/.021)
    return {p:[q[0]+s*nx*r*.94*k,q[1]-sin(a)*r*k*sin(sp)*-1,q[2]+sin(a)*r*k*cos(sp)],c:nail?tint(0xffd9cd,0xf3a79a,.25):tint(SKIN,SKIN_WARM,.55*ease((t-L+.016)/.016)+(dorsal?.4*Math.exp(-(((t-len[0])/.004)**2)):.08)),
     b:t<len[0]*.5?[B+2,1-w0,b,w0]:t<len[0]+len[1]*.5?[b,1-w1,b+1,w1]:[b+1,1-w2,b+2,w2]}
   },.0009)
  })
  // thumb
  const T3=THUMB.map(([x,y,z])=>V(s*x,Y+y,z)),dist=[0,T3[0].distanceTo(T3[1]),0,0];dist[2]=dist[1]+T3[1].distanceTo(T3[2]);dist[3]=dist[2]+T3[2].distanceTo(T3[3])
  const pts=[[...T3[0].toArray(),.0125],[...T3[1].toArray(),.0112],[...T3[2].toArray(),.0088],[...T3[3].toArray(),.0078]],b=B+15
  cord(o,pts,seg(18),seg(10),(t,a)=>t>.86&&t<.985&&cos(a)*s>.5?0xffd3c6:tint(SKIN,SKIN_WARM,.5*ease((t-.82)/.18)+.12),t=>{let d=t*dist[3],w1=ease((d-dist[1]+.008)/.016),w2=ease((d-dist[2]+.005)/.010);return d<(dist[1]+dist[2])/2?[b,1-w1,b+1,w1]:[b+1,1-w2,b+2,w2]},{flat:.88,line:.0009})
 }
 return finish(o,true)
}

/* ---------- rig ---------- */
const DOWN=V(0,-1,0)
function frameOf(limb,xAxis){ // rest frame: -Y along the limb, +X as close as possible to xAxis
 let y=limb.clone().negate().normalize(),x=xAxis.clone().addScaledVector(y,-xAxis.dot(y)).normalize()
 return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,x.clone().cross(y)))
}
function skinned(parent,geo,material,bones,rest){
 let m=new T.SkinnedMesh(geo,material);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;parent.add(m)
 m.bind(new T.Skeleton(bones,rest.map(p=>new T.Matrix4().makeTranslation(-p[0],-p[1],-p[2]))),new T.Matrix4());return m
}
/* parent receives body and head, armParent the two arms (the same object unless the arms must stay
   visible on their own, as in the cockpit). Geometry and materials are shared by all instances. */
function createHero(parent,{armParent=parent,head=group(parent),eyeList=[],scale=1}={}){
 const A=heroArt(),rig=group(parent),armRig=group(armParent),bone={},limbs=[]
 rig.scale.setScalar(scale);armRig.scale.setScalar(scale);head.scale.setScalar(scale*1.05)
 for(let k of BONES){let b=bone[k]=new T.Bone(),p=JOINTS[k],q=PARENT[k]?JOINTS[PARENT[k]]:[0,0,0];b.name=k;b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);(PARENT[k]?bone[PARENT[k]]:rig).add(b)}
 const body=skinned(rig,A.body,A.cloth,BONES.map(k=>bone[k]),BONES.map(k=>JOINTS[k]))
 const all=[],rest=[]
 for(let s of [-1,1]){
  let J=armJoints(s),B=J.map(()=>new T.Bone());for(let k=0;k<3;k++)armRig.add(B[k])
  for(let k=3;k<ARM;k++){let up=(k-3)%3?k-1:2;B[up].add(B[k]);B[k].position.set(J[k][0]-J[up][0],J[k][1]-J[up][1],J[k][2]-J[up][2])}
  all.push(...B);rest.push(...J);limbs.push({dir:s,sleeve:B[0],cuff:B[1],hand:B[2],digits:B.slice(3)})
 }
 const sleeves=skinned(armRig,A.arms,A.cloth,all,rest)
 const put=(p,g,m,x,y,z)=>{let q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q}
 put(head,A.head,A.paper,0,0,0)
 let pony=group(head,.0,.046,.112);pony.name='ponytail';put(pony,A.pony,A.paper,0,0,0)
 for(let [k,s] of [[0,-1],[1,1]]){let e=group(head,s*EYE[0],EYE[1],faceZ(s*EYE[0],EYE[1]));e.name='blink';eyeList.push(e);let m=put(e,A.eye[k],A.iris,0,0,0);m.castShadow=m.receiveShadow=false;m.renderOrder=1}
 const hero={rig,armRig,head,pony,eyes:eyeList,bone,arms:limbs,body,sleeves,scale}

 // bone -> rig space, without waiting for the renderer to update world matrices
 hero.at=(name,p)=>{let v=V(...p),b=bone[name],r=JOINTS[name];v.sub(V(...r));for(let k=name;k;k=PARENT[k]){bone[k].updateMatrix();v.applyMatrix4(bone[k].matrix)}return v}
 hero.setHead=()=>{head.position.copy(hero.at('neck',HEAD)).multiplyScalar(scale).applyQuaternion(rig.quaternion).add(rig.position)}
 hero.shoulder=s=>hero.at('chest',[s*SHOULDER[0],SHOULDER[1],SHOULDER[2]])
 // Two-bone reach in armRig space. hand is the wrist frame, pole the side the elbow drops to.
 hero.reach=(arm,S,W,hand,pole)=>{
  // Past full stretch the shoulder rolls forward instead of the hand losing its grip.
  let most=(UPPER+FORE)*.99,far=W.distanceTo(S)-most;if(far>0)S=S.clone().addScaledVector(W.clone().sub(S).normalize(),min(.07,far))
  let d=W.clone().sub(S),l=min(d.length(),most),u=d.clone().normalize(),h=(l*l+UPPER*UPPER-FORE*FORE)/(2*l)
  let side=pole.clone().addScaledVector(u,-pole.dot(u)).normalize(),E=S.clone().addScaledVector(u,h).addScaledVector(side,Math.sqrt(max(0,UPPER*UPPER-h*h)))
  let end=S.clone().addScaledVector(u,l),handX=V(1,0,0).applyQuaternion(hand),axis=V(0,0,1).cross(u);if(axis.lengthSq()<.01)axis.set(1,0,0)
  arm.sleeve.position.copy(S);arm.sleeve.quaternion.copy(frameOf(E.clone().sub(S),V(1,0,0)))
  let foreX=V(1,0,0).applyQuaternion(arm.sleeve.quaternion).lerp(handX,.6)
  arm.cuff.position.copy(E);arm.cuff.quaternion.copy(frameOf(end.clone().sub(E),foreX))
  arm.hand.position.copy(end);arm.hand.quaternion.copy(hand)
 }
 // curl: 0 open .. 1 fist, one value or [index,middle,ring,little]; thumb: -.2 along the rim, 0 beside the palm .. 1 across it
 hero.fingers=(arm,curl,thumb=.3,bend=[1.15,1.45,.85])=>{
  for(let f=0;f<4;f++){let c=curl.length?curl[f]:curl;for(let k=0;k<3;k++)arm.digits[f*3+k].rotation.set(0,0,-arm.dir*bend[k]*c)}
  let [a,b,c]=arm.digits.slice(12);a.rotation.set(-.35*thumb,arm.dir*.75*thumb,-arm.dir*.30*thumb);b.rotation.set(.25*thumb,arm.dir*.35*thumb,-arm.dir*.35*thumb);c.rotation.set(0,arm.dir*.30*thumb,-arm.dir*.65*thumb)
 }
 hero.reset=()=>{for(let k of BONES)bone[k].rotation.set(0,0,0);bone.hips.position.set(...JOINTS.hips)}
 // Arms hanging or swinging: angles from the shoulder, forward positive.
 hero.hang=(arm,swing,elbow,out=.13)=>{
  let s=arm.dir,S=hero.shoulder(s),q=new T.Quaternion().setFromEuler(new T.Euler(swing,0,s*out,'ZXY'))
  let E=V(0,-UPPER,0).applyQuaternion(q).add(S),r=q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(elbow,s*.12,0)))
  arm.sleeve.position.copy(S);arm.sleeve.quaternion.copy(q);arm.cuff.position.copy(E);arm.cuff.quaternion.copy(r)
  arm.hand.position.copy(V(0,-FORE,0).applyQuaternion(r).add(E));arm.hand.quaternion.copy(r).multiply(new T.Quaternion().setFromEuler(new T.Euler(-.06,0,-s*.10)))
 }
 hero.stand=(t=0)=>{
  hero.reset();let br=sin(t*1.7);bone.hips.rotation.z=.030;bone.spine.rotation.z=-.024;bone.chest.rotation.x=.012*br-.01;bone.chest.rotation.z=-.018
  bone.thighL.rotation.set(.015,.10,-.075);bone.thighR.rotation.set(.13,-.16,.025);bone.shinL.rotation.x=-.03;bone.shinR.rotation.x=-.24;bone.footL.rotation.z=.045;bone.footR.rotation.x=.11
  hero.ground();for(let a of limbs){hero.hang(a,.04+.01*br,.20,.20);hero.fingers(a,[.16,.22,.27,.31],.25)}
  hero.setHead()
 }
 // Lowest boot corner sits on y=0, whatever the legs are doing.
 hero.ground=()=>{
  let low=9;for(let s of ['L','R'])for(let z of [.066,-.105,-.170])low=min(low,hero.at('foot'+s,[JOINTS['foot'+s][0],z<-.15?.010:0,z]).y)
  bone.hips.position.y-=low
 }
 // One full cycle (two steps) covers STRIDE metres. amount fades to standing, run 0..1 lengthens and lifts.
 hero.walk=(distance,amount=1,run=0)=>{
  hero.reset();const f=distance/mix(1.28,2.05,run)*2*PI,k=amount
  for(let [n,o] of [['L',0],['R',PI]]){
   let p=f+o,lift=max(0,-sin(p+.45)),swing=k*(mix(.40,.62,run)*cos(p)+.05),kn=k*(.10+mix(.76,1.45,run)*Math.pow(lift,1.35)+.10*max(0,cos(p-.75)))
   let toe=k*(.30*Math.exp(-(((((p%(2*PI))+2*PI)%(2*PI)-5.95)/.45)**2))-mix(.62,.85,run)*Math.exp(-(((((p%(2*PI))+2*PI)%(2*PI)-3.55)/.62)**2)))
   bone['thigh'+n].rotation.set(swing+run*.08,0,(n==='L'?-1:1)*-.012);bone['shin'+n].rotation.x=-kn;bone['foot'+n].rotation.x=kn-swing-run*.08+toe
  }
  bone.hips.rotation.set(-.03*k-.07*run,.10*k*cos(f),.030*k*sin(f));bone.spine.rotation.set(-.02-.05*run,-.09*k*cos(f),-.025*k*sin(f));bone.chest.rotation.set(-.01,-.12*k*cos(f),-.012*k*sin(f))
  hero.ground();if(run)bone.hips.position.y+=.035*run*max(0,-cos(2*f+.5))
  bone.hips.position.x+=.014*k*sin(f)
  for(let a of limbs){let c=a.dir<0?-cos(f-.12):cos(f-.12);hero.hang(a,k*(mix(.36,.62,run)*c+.02),.20+k*(.16+.20*max(0,c))+1.0*run,.205+.04*run);hero.fingers(a,mix(.24,.6,run),.3)}
  hero.setHead();head.rotation.set(.02*k*sin(2*f),-.02*k*cos(f),0);pony.rotation.set(.10*k*sin(2*f+.8)+.25*run,0,.10*k*sin(f+.4))
 }
 // Seated at a wheel. turn is the wheel angle, lean 0..1 drops the right shoulder towards the shifter.
 hero.sit=(turn=0,t=0,lean=0)=>{
  hero.reset();bone.hips.rotation.set(.02,0,0);bone.spine.rotation.set(-.22-lean*.06,0,turn*.020-lean*.17);bone.chest.rotation.set(-.10+.010*sin(t*1.6),turn*.05+lean*.20,turn*.030-lean*.16);bone.neck.rotation.set(.18,-lean*.2,lean*.26)
  for(let [n,s] of [['L',-1],['R',1]]){bone['thigh'+n].rotation.set(1.75,s*-.17,0,'YXZ');bone['shin'+n].rotation.x=-1.09;bone['foot'+n].rotation.x=-.62}
  hero.setHead()
 }
 hero.dispose=()=>{for(let g of [rig,armRig,head])g.removeFromParent();body.skeleton.dispose();sleeves.skeleton.dispose()}
 return hero
}
/* Put a hand on the rim. a is the angle from twelve o'clock in the wheel's own plane, and all
   positions are in the space shared by the wheel and armRig's parent. */
const GRIP=[.0300,-.0760,.002]
function rimGrip(s,a,centre,tiltX,radius=.179){
 const X=V(1,0,0),out=V(sin(a),cos(a),0).applyAxisAngle(X,tiltX),near=V(0,0,1).applyAxisAngle(X,tiltX)
 let p=out.clone().multiplyScalar(radius).add(centre),n=near.clone().multiplyScalar(-.70).addScaledVector(out,-.714),f=out.clone().multiplyScalar(.70).addScaledVector(near,-.714)
 return {p,q:frameOf(f,n.multiplyScalar(-s))}
}
function knobGrip(s,knob){return {p:knob,q:frameOf(V(-.10*s,-.42,-.90).normalize(),V(-.12*s,-.92,.36).multiplyScalar(-s)),drop:[.040,-.070,.004]}}
const shiftReach=u=>min(ease(u*3.6),ease((1-u)*3.6))
function wheelHands(hero,angle,shift,origin,centre,tiltX,knob,shoulders){
 const k=hero.scale,go=shiftReach(shift),air=sin(PI*go)
 for(let arm of hero.arms){
  let s=arm.dir,g=rimGrip(s,s*1.02-angle,centre,tiltX),q=g.q,local=V(-s*GRIP[0],GRIP[1],GRIP[2]),p=g.p
  let curl=[.85,.95,.85,.62],thumb=-.2
  if(s>0&&shift>0){
   let h=knobGrip(s,knob);q=q.clone().slerp(h.q,go);p=p.clone().lerp(h.p,go).add(V(.012*air,.055*air,.050*air));local.lerp(V(-s*h.drop[0],h.drop[1],h.drop[2]),go)
   curl=curl.map((v,i)=>mix(v,[.44,.50,.54,.58][i],go)-.34*air);thumb=mix(-.2,.62,go)-.3*air
  }
  let W=p.clone().sub(origin).divideScalar(k).sub(local.applyQuaternion(q))
  hero.reach(arm,shoulders?shoulders(s,go):hero.shoulder(s),W,q,V(s*(shoulders?.34:.55),-1,.30));hero.fingers(arm,curl,thumb)
 }
}
const SEAT_POS=V(-.41,-.017,.050),COCKPIT=(s,lean)=>V(s*.158+(s>0?.07*lean:0),1.10-(s>0?.03*lean:0),-.040+(s>0?.05*lean:0))
let player
function driver(){heroArt()} // called by car() before the dashboard exists; geometry only
function installDriver(){
 // Retire the hands that car.js builds; everything below lives in view, so it follows the same visibility.
 view.traverse(m=>{if(m.isMesh)m.geometry.dispose()});view.clear();arms.length=0
 player=createHero(pilot,{armParent:view,head:gaze,eyeList:eyes,scale:SEATED})
 player.rig.position.copy(SEAT_POS);player.armRig.position.copy(SEAT_POS)
 const carPose=pose
 pose=(angle,shift)=>{carPose(angle,shift);posePlayer(angle,shift)}
}
const knobAt=()=>V(0,.262,0).applyAxisAngle(V(1,0,0),gear.rotation.x).add(gear.position)
function posePlayer(angle,shift){
 player.sit(angle,clock,shiftReach(shift))
 wheelHands(player,angle,shift,SEAT_POS,wheel.position,wheel.rotation.x,knobAt(),pilot.visible?null:COCKPIT)
}

/* ---------- character preview: the same shared meshes, in their own scene ---------- */
let studioOpen=false,studioScene,studioCam,studioModel,studioHero,studioSet,studioPose='seat',studioAngle=PI-.42,studioTilt=.04,studioClose=true,studioDrag=null
const POSES=[['seat','驾驶'],['shift','换挡'],['stand','站立'],['walk','步行']]
function openStudio(){
 if(studioOpen||!studioScene&&$('start').disabled)return
 if(!studioScene){
  studioScene=new T.Scene();studioScene.background=new T.Color(0x9db4b3)
  studioModel=group(studioScene);studioHero=createHero(studioModel)
  studioCam=new T.PerspectiveCamera(28,1,.015,20)
  studioScene.add(new T.HemisphereLight(0xfff4e6,0xa9a6cf,1.75))
  let key=new T.DirectionalLight(0xffe9cc,2.3);key.position.set(-1.5,2.2,-2.1);studioScene.add(key)
  studioSet=group(studioModel);let w=wheel.clone(),g=gear.clone();studioSet.add(w,g);studioSet.userData={w,g}
  let pad=mat(0x6d4a45);rounded(studioSet,pad,-.41,.653,.05,.52,.10,.50);rounded(studioSet,pad,-.41,.93,.335,.50,.56,.09).rotation.x=.12
 }
 if($('dialog').open)$('dialog').close();studioOpen=true;studioAngle=PI-.42;studioTilt=.04;studioClose=true;keys={};releasePad()
 document.body.classList.add('studio');updateAudio();$('studioPanel').hidden=false
}
function closeStudio(){studioOpen=false;studioDrag=null;document.body.classList.remove('studio');$('studioPanel').hidden=true}
function poseStudio(t){
 let h=studioHero,sitting=studioPose==='seat'||studioPose==='shift';studioSet.visible=sitting
 h.rig.position.set(0,0,0);h.head.rotation.set(0,0,0);h.pony.rotation.set(0,0,.03*sin(t*1.7))
 if(sitting){
  let {w,g}=studioSet.userData,turn=studioPose==='seat'?.55*sin(t*.9):.06*sin(t),s=studioPose==='shift'?(t*.55)%1.5:0;if(s>=1)s=0
  const P=V(-.41,-.030,.050);h.rig.position.copy(P);h.armRig.position.copy(P);h.sit(turn,t,shiftReach(s))
  w.rotation.order='XZY';w.rotation.z=turn;g.rotation.x=.25*sin(s*PI*2)
  wheelHands(h,turn,s,P,w.position,w.rotation.x,V(0,.262,0).applyAxisAngle(V(1,0,0),g.rotation.x).add(g.position))
  h.head.rotation.set(.04+.16*sin(PI*s),turn*.18-.22*sin(PI*s),0)
 }else{h.armRig.position.set(0,0,0);if(studioPose==='walk')h.walk(t*1.25);else{h.stand(t);h.head.rotation.set(.02*sin(t*.8),.07*sin(t*.5),.02)}}
 for(let e of h.eyes)e.scale.y=.08+.92*ease(abs(t%5-2.5)/.11)
}
function paintStudio(ms){
 poseStudio(ms/1000)
 let head=studioHero.head.position,sitting=studioSet.visible
 let target=studioClose?head.clone().add(V(0,-.035,0)):sitting?V(-.41,.98,-.08):V(0,.80,0),r=studioClose?.92:sitting?2.0:3.75
 studioCam.aspect=innerWidth/innerHeight;studioCam.updateProjectionMatrix()
 if(studioCam.aspect<.8)r*=1.35
 studioCam.position.copy(target).add(V(sin(studioAngle)*cos(studioTilt),sin(studioTilt),cos(studioAngle)*cos(studioTilt)).multiplyScalar(r))
 studioCam.lookAt(target)
 renderer.setRenderTarget(null);renderer.render(studioScene,studioCam)
}
function studioInput(){
 installDriver()
 let b=document.createElement('button');b.id='studioPose';b.textContent='姿态 · 驾驶';$('studioZoom').after(b)
 b.onclick=()=>{let i=(POSES.findIndex(p=>p[0]===studioPose)+1)%POSES.length;studioPose=POSES[i][0];b.textContent='姿态 · '+POSES[i][1];studioClose=false;$('studioZoom').textContent='近看'}
 $('studioOpen').onclick=$('coverStudio').onclick=openStudio
 $('studioExit').onclick=closeStudio
 $('studioZoom').onclick=()=>{studioClose=!studioClose;$('studioZoom').textContent=studioClose?'全身':'近看'}
 $('studioReset').onclick=()=>{studioAngle=PI-.42;studioTilt=.04}
 $('world').addEventListener('pointerdown',e=>{if(studioOpen){studioDrag=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId);e.stopImmediatePropagation()}},true)
 $('world').addEventListener('pointermove',e=>{if(studioOpen){if(studioDrag){studioAngle-=(e.clientX-studioDrag[0])*.009;studioTilt=clamp(studioTilt+(e.clientY-studioDrag[1])*.009,-.38,.55);studioDrag=[e.clientX,e.clientY]}e.stopImmediatePropagation()}},true)
 for(let event of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(event,()=>studioDrag=null)
 window.addEventListener('keydown',e=>{if(studioOpen){if(e.key==='Escape')closeStudio();e.stopImmediatePropagation()}},true)
}
