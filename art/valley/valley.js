/* One shot: the W-07 leaves a mountain tunnel at sunset and the valley opens. See README.md.
   Loaded after the game's own files on a separate test page. The car, the driver and her hands are the game's; the world, the light
   and the finishing pass are new. Nothing of the game is changed until VL.enter() is called. */
const VL={ok:false,on:false,t:0,view:'drive',yaw:0,pitch:0,playing:true,exposure:1,grass:touch?15000:46000,trees:touch?9000:18000}
const VL_SUN=V(-.4311,.1822,-.8838).normalize(),VL_WATER=-233
/* ---------- shared light and air ---------- */
const VL_LIB=`
uniform sampler2D soilT,asphT,rockT;
uniform vec3 vlEye;uniform float vlTime,vlPix;uniform sampler2D vlSky;
const vec3 SUN=vec3(-.4311,.1822,-.8838);
uniform vec4 vlCar; // x, y, z, yaw. The wagon's long evening shadow, solved against its box
float carShade(vec3 w){vec3 p=w-vlCar.xyz;if(dot(p,p)>400.)return 1.;float s=sin(vlCar.w),c=cos(vlCar.w);vec3 q=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z),d=vec3(c*SUN.x-s*SUN.z,SUN.y,s*SUN.x+c*SUN.z);
 vec3 lo=(vec3(-.86,.34,-2.05)-q)/d,hi=(vec3(.86,1.72,2.05)-q)/d,a=min(lo,hi),b=max(lo,hi);float n=max(max(a.x,a.y),max(a.z,0.)),f=min(b.x,min(b.y,b.z));float sh=smoothstep(0.,.55,f-n);vec2 e=abs(q.xz)-vec2(.75,1.95);float under=1.-smoothstep(-.2,.55,max(e.x,e.y));return (1.-.66*sh)*(1.-.62*under);}
vec3 dec(vec3 c,float k){return pow(c,vec3(2.2))*k;}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+7.1;a*=.5;}return v;}
vec3 skyAt(vec3 d){float az=atan(d.x,-d.z),el=degrees(asin(clamp(d.y,-1.,1.)));return dec(texture2D(vlSky,vec2(az*.1591549+.5,clamp((el+4.)/60.,.004,.996))).rgb,6.)*.80;}
// rain-water standing in the hollows; it carries the sky
vec3 puddle(vec3 c,vec3 w,float amt){float D=length(w-vlEye);if(D>140.)return c;float n=fb(w.xz*vec2(.30,.24)+3.7)+.10*vn(w.xz*2.2);float k=smoothstep(.640,.655,n)*amt*(1.-smoothstep(90.,140.,D));float rim=smoothstep(.600,.640,n)*amt;c*=1.-.38*rim*(1.-k);if(k<=0.)return c;
 vec3 d=normalize(w-vlEye),o=normalize(vec3(d.x+.02*(vn(w.xz*3.+vlTime)-.5),abs(d.y)+.03,d.z));vec3 s=skyAt(o);s/=1.+dot(s,vec3(.3,.5,.2))*.30;float F=.18+.82*pow(1.-abs(d.y),4.);return mix(c,mix(c*.35,s*.92,F),k);}
// one surface sample: relief lit by the low sun (x), tone (y), mask (z). Two scales, turned against each other, hide the repeat
vec3 surf(sampler2D t,vec2 p,float size,float bump){vec2 q=p/size,r=mat2(.8,.6,-.6,.8)*p/(size*3.7);vec3 a=texture2D(t,q).rgb,b=texture2D(t,r).rgb;float e=.0022;vec2 l=normalize(SUN.xz);float h=a.r-texture2D(t,q+l*e).r,g=b.r-texture2D(t,r+l*e).r;return vec3(1.+clamp((h+g*.55)*bump,-.75,1.6),mix(a.g,b.g,.38),max(a.b,b.b*.5));}
// air: thin blue haze, warm towards the sun, plus a mist that lies on the valley floor
vec3 air(vec3 c,vec3 w){
 vec3 r=w-vlEye;float L=length(r);vec3 d=r/L;float mu=max(dot(d,SUN),0.);
 float k=r.y/420.,od=1.45e-4*L*exp(-(vlEye.y+230.)/420.)*(abs(k)<.01?1.:(1.-exp(-k))/k);
 float m=r.y/34.,lie=5.2e-4*exp(-max(vlEye.y+228.,0.)/34.)*L*(abs(m)<.01?1.:(1.-exp(-min(max(m,-40.),40.)))/m);
 lie*=.55+.9*fb(w.xz*.0021+vec2(vlTime*.004,0.));
 vec3 haze=mix(vec3(.150,.225,.40),vec3(.33,.32,.38),pow(mu,3.))+vec3(.82,.54,.32)*pow(mu,10.)+vec3(1.2,.72,.36)*pow(mu,70.);
 vec3 mist=mix(vec3(.30,.35,.48),vec3(.64,.55,.48),pow(mu,4.))+vec3(1.0,.55,.22)*pow(mu,12.);
 c=mix(haze,c,exp(-od*vec3(.86,1.,1.22)));return mix(c,mist,1.-exp(-lie));}
`
const vlU={vlEye:{value:V()},vlTime:{value:0},vlPix:{value:0},vlLamp:{value:0},soilT:{value:null},asphT:{value:null},rockT:{value:null},vlSky:{value:null},vlCar:{value:new T.Vector4()}}
function vlShader(vs,fs,u={},o={}){return new T.ShaderMaterial({uniforms:{...vlU,...u},vertexShader:vs,fragmentShader:VL_LIB+fs,fog:false,toneMapped:false,...o})}
/* ---------- data ---------- */
const vlImg=async s=>{const i=document.createElement('img');i.src=s;await i.decode();return i}
const vlTex=(img,o={})=>{const t=new T.Texture(img);t.colorSpace=T.NoColorSpace;t.flipY=false;t.anisotropy=touch?4:12;Object.assign(t,o);t.needsUpdate=true;return t}
function vlPixels(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);return x.getImageData(0,0,c.width,c.height).data}
const VL_G={far:[-3400,-7000,8],near:[-420,-940,1]}
function vlSample(k,x,z){const [x0,z0,c]=VL_G[k],h=VL[k+'H'],u=clamp((x-x0)/c,0,1022.99),v=clamp((z-z0)/c,0,1022.99),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=j*1024+i;return (h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+1024]*(1-a)+h[q+1025]*a)*b}
const vlIn=(x,z,m=0)=>x>-420+m&&x<603-m&&z>-940+m&&z<83-m
const vlH=(x,z)=>vlIn(x,z,2)?vlSample('near',x,z):vlSample('far',x,z)
function vlMask(x,z){const k=vlIn(x,z,2)?'near':'far',[x0,z0,c]=VL_G[k],i=clamp(Math.round((x-x0)/c),0,1023),j=clamp(Math.round((z-z0)/c),0,1023),q=(j*1024+i)*4;return [VL[k+'M'][q]/255,VL[k+'M'][q+1]/255]}
function vlRoad(s,d=0){const R=VALLEY_ART.info.road,u=clamp((s+400)/8,0,R.length-1.001),i=Math.floor(u),a=u-i,p=R[i],q=R[i+1],h=mix(p[3],q[3],a);return {x:mix(p[0],q[0],a)+cos(h)*d,y:mix(p[1],q[1],a),z:mix(p[2],q[2],a)-sin(h)*d,h,slope:(q[1]-p[1])/8}}
/* ---------- ground ---------- */
function vlGrid(x0,z0,x1,z1,c,keep,drop=0){
 const nx=Math.round((x1-x0)/c)+1,nz=Math.round((z1-z0)/c)+1,P=new Float32Array(nx*nz*3),I=[]
 for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*c,z=z0+j*c;P[k++]=x;P[k++]=vlH(x,z)-drop;P[k++]=z}
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=x0+(i+.5)*c,z=z0+(j+.5)*c;if(keep&&!keep(x,z))continue;const a=j*nx+i,b=a+1,e=a+nx,f=e+1;if((i+j)&1)I.push(a,e,b,b,e,f);else I.push(a,e,f,a,f,b)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);return g
}
function vlGround(g){
 const m=vlShader('varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`
 varying vec3 w;uniform sampler2D farT,nearT;
 void main(){
  if(w.z>-2.2&&abs(w.x)<6.6&&w.y<9.5)discard; // the tunnel mouth
  vec2 a=(w.xz-vec2(-3400.,-7000.))/8192.,b=(w.xz-vec2(-420.,-940.))/1024.;
  vec3 c=dec(texture2D(farT,a).rgb,5.);vec2 e=min(b,1.-b);float k=smoothstep(.0,.03,min(e.x,e.y));if(k>0.)c=mix(c,dec(texture2D(nearT,b).rgb,5.),k);
  float D=length(w-vlEye);vec3 N=normalize(cross(dFdx(w),dFdy(w)));float up=abs(N.y),st=1.-smoothstep(.62,.84,up),f=1.-smoothstep(200.,1500.,D),n=1.-smoothstep(60.,240.,D);
  c*=1.+f*(fb(w.xz*.09)-.47)*.45;
  if(st>.01){vec2 rp=abs(N.x)>abs(N.z)?w.zy:w.xy;vec3 r=surf(rockT,rp,17.,9.);float rf=st*(1.-smoothstep(500.,2600.,D));c=mix(c,vec3(dot(c,vec3(.33,.45,.22)))*vec3(1.03,.98,.93)*(.26+.72*r.y)*mix(1.,r.x,.8),rf*.92);}
  if(n>0.&&st<1.){vec3 s=surf(soilT,w.xz,2.6,10.);float bare=smoothstep(.40,.62,fb(w.xz*.33+4.)+.18*(s.z-.4)),k=n*(1.-st);vec3 grass=mix(vec3(dot(c,vec3(.33,.45,.22))),c,.62)*vec3(.74,.76,.72)*(.40+1.25*s.y)*mix(1.,s.x,.5),dirt=vec3(dot(c,vec3(.34,.44,.22)))*mix(vec3(.64,.52,.41),vec3(.62,.59,.56),s.z)*(.25+1.1*s.y)*mix(1.,s.x,.85);c=mix(c,mix(grass,dirt,bare),k);}
  {float hf=w.y+233.+2.2*(fb(w.xz*.05)-.5);c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.80,.60,.42),.78*smoothstep(9.4,8.4,hf));c*=1.-.35*smoothstep(1.4,.2,abs(hf-9.));}
  {float flatk=smoothstep(.955,.985,abs(N.y))*step(-30.,w.y);vec2 q=w.xz;float tr=0.;c=mix(c,c*vec3(.70,.66,.62),flatk*smoothstep(.50,.62,fb(q*.55+9.))*.55);c=puddle(c,w,flatk*.95);}
  c*=carShade(w);
  gl_FragColor=vec4(air(c,w),1.);}`,{farT:{value:VL.farT},nearT:{value:VL.nearT}},{side:T.DoubleSide})
 const inner=(x,z)=>x>-200&&x<260&&z>-470&&z<20
 for(const geo of [vlGrid(-202,-472,262,22,touch?2:1.4),vlGrid(-420,-940,604,84,touch?6:4,(x,z)=>!(x>-196&&x<256&&z>-466&&z<16),.25),vlGrid(-3384,-6984,4776,400,touch?24:16,(x,z)=>!(x>-400&&x<580&&z>-920&&z<60),2)]){const q=new T.Mesh(geo,m);q.frustumCulled=false;q.name='VL_Ground';g.add(q)}
 const water=new T.Mesh(new T.PlaneGeometry(8100,7600),vlShader('varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',`
 varying vec3 w;void main(){vec3 d=normalize(w-vlEye);float D=length(w-vlEye);vec2 p=w.xz*.05;vec2 r=vec2(vn(p*vec2(1.,3.)+vlTime*.25)-.5,vn(p*vec2(1.3,3.7)-vlTime*.2+9.)-.5)+.5*vec2(vn(p*7.+vlTime)-.5,vn(p*8.-vlTime)-.5);
  float calm=smoothstep(.35,.62,fb(w.xz*.006));vec3 n=normalize(vec3(r.x*mix(.05,.012,calm),1.,r.y*mix(.05,.012,calm))),o=reflect(d,n);o.y=abs(o.y)+.004;
  float F=.03+.97*pow(1.-max(dot(-d,n),0.),5.);vec3 c=mix(vec3(.020,.034,.040),skyAt(normalize(o))*.92,F);c+=vec3(9.,5.2,2.1)*pow(max(dot(normalize(o),SUN),0.),420.)*(.4+.6*vn(p*22.));
  if(vlPix>.5){float L=dot(c,vec3(.3,.5,.2));c/=1.+L*.55;float da=step(.60,vn(vec2(w.x*.010+w.z*.004,(w.z-w.x*.3)*.11)+vec2(vlTime*.35,0.)));c+=vec3(2.2,1.5,.8)*da*smoothstep(.55,1.4,L);}gl_FragColor=vec4(air(c,w),1.);}`));water.rotation.x=-PI/2;water.position.set(700,VL_WATER,-3300);g.add(water)
}
/* ---------- built things: one merged mesh, colour per vertex, the same sun and sky ---------- */
function vlBuilder(){
 const P=[],N=[],C=[],K=[],me={mat:0},col=h=>{const c=new T.Color(h);return [c.r,c.g,c.b]}
 const quad=(a,b,c,d,h)=>{const n=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(d,a)).normalize(),k=typeof h==='object'?h:col(h);for(const v of [a,b,c,a,c,d]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(...k);K.push(me.mat)}}
 const box=(m,x,y,z,w,h,d,c,top=1,topd=top)=>{const e=(sx,sy,sz)=>V(x+sx*w/2*(sy>0?top:1),y+sy*h/2,z+sz*d/2*(sy>0?topd:1)).applyMatrix4(m),k=col(c),f=(a,b,c,d)=>quad(e(...a),e(...b),e(...c),e(...d),k);f([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);f([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);f([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);f([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);f([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);f([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1])}
 return Object.assign(me,{box,quad,done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('kind',new T.Float32BufferAttribute(K,1));return g}})
}
const vlSolid=()=>vlShader('attribute vec3 color;attribute float kind;varying vec3 w,n,c;varying float k;void main(){w=position;n=normal;c=color;k=kind;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`
 varying vec3 w,n,c;varying float k;
 vec3 env(vec3 o){o.y=abs(o.y)*.96+.03;vec3 s=skyAt(normalize(o));return s/(1.+dot(s,vec3(.3,.5,.2))*.22);}
 void main(){vec3 N=normalize(n),d=normalize(w-vlEye);if(dot(N,d)>0.)N=-N;float D=length(w-vlEye),nr=1.-smoothstep(40.,160.,D);
  vec2 q=abs(N.y)>.6?w.xz:(abs(N.x)>abs(N.z)?w.zy:w.xy);vec3 t=surf(rockT,q,k>.5?1.7:5.5,5.);float g=fb(q*vec2(1.1,.5)),l=max(dot(N,SUN),0.);
  vec3 a=c;float gloss=0.;
  if(k<.5)a*=mix(.75+.5*g,(.35+1.3*t.y)*mix(1.,t.x,.6),nr);
  else if(k<1.5){ // three summers outside: chalked paint, rust from below, dust on what faces up, rain streaks
   float ru=smoothstep(.56,.66,fb(q*2.3+c.r*40.)+.20*t.z);a*=.80+.35*t.y;a=mix(a,vec3(.135,.055,.028)*(.5+1.1*t.y),ru*.92);float du=smoothstep(.1,.9,N.y)*.75+.35*fb(q*1.3);a=mix(a,vec3(.23,.195,.145),clamp(du,0.,.8));a*=1.-.30*smoothstep(.45,.75,vn(vec2(q.x*7.,q.y*.7)))*(1.-abs(N.y));gloss=.16*(1.-ru)*(1.-clamp(du,0.,.9));}
  else if(k<2.5){float du=clamp(.30+.5*fb(q*1.7)+.4*N.y,0.,.85);vec3 r=env(reflect(d,N));float F=.10+.80*pow(1.-abs(dot(d,N)),4.);vec3 gl=mix(vec3(.012,.015,.018),r,F);vec3 dust=vec3(.16,.14,.11)*(vec3(5.0,3.1,1.7)*l+vec3(.34,.42,.60));if(w.z>-1.&&abs(w.x)<5.6&&w.y<7.)gl=vec3(.004);gl_FragColor=vec4(air(mix(gl,dust,du*.62),w),1.);return;}
  else a*=.6+.6*t.y;
  float foot=.55+.45*smoothstep(-1.,1.,N.y+.6);vec3 e=vec3(5.0,3.1,1.7)*l+mix(vec3(.22,.21,.21),vec3(.42,.50,.70),.5+.5*N.y)*foot;
  float hf=w.y+233.;if(hf<9.5)a=mix(a,vec3(.16,.125,.09)*(.7+.6*g),.80*smoothstep(9.3,8.7,hf)*step(w.y,-180.));
  if(w.z>-1.&&abs(w.x)<5.6&&w.y<7.){float z=max(w.z,0.);e=(vec3(1.5,1.05,.7)*exp(-z/4.)+vec3(.075,.07,.075)*exp(-z/30.)+.004)*(.35+.65*max(-N.z,0.)+.25*max(N.y,0.));gloss*=.05;}
  vec3 f=a*e;if(gloss>0.){float F=pow(1.-abs(dot(d,N)),4.);f+=env(reflect(d,N))*gloss*(.25+2.2*F);}gl_FragColor=vec4(air(f,w),1.);}`,{},{side:T.DoubleSide})
const vlAt=(x,y,z,yaw=0,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,yaw,rz,'YXZ')),V(1,1,1))
function vlViaduct(b){ // the old railway viaduct, its middle carried away by the river
 const p0=vlRoad(960,-60),p1=vlRoad(1180,-1500),A=V(p0.x,-26,p0.z),B=V(p1.x,-26,p1.z),dir=B.clone().sub(A),L=dir.length();dir.normalize();const yaw=Math.atan2(-dir.z,dir.x),n=26,sp=L/n,stone='#8d7c72',dark='#6d605c'
 for(let i=0;i<=n;i++){
  const p=A.clone().addScaledVector(dir,i*sp),gr=Math.max(vlH(p.x,p.z),VL_WATER-4),h=-26-gr,gone=i>=9&&i<=12;if(h<6)continue;const top=gone?[.70,.20,.34,.82][i-9]:1,m=vlAt(p.x,gr,p.z,yaw)
  b.box(m,0,h*top/2,0,15,h*top,18,stone,.60,.70);b.box(m,0,2.5,0,16,8,19,dark)
  if(i===n||(i>=8&&i<=12))continue
  const q=p.clone().addScaledVector(dir,sp/2),M=vlAt(q.x,-26,q.z,yaw),r=sp/2-4.4;for(let k=0;k<9;k++){const a=k/9*PI,c=(k+1)/9*PI,f=z=>[V(-cos(a)*r,-r+sin(a)*r-3,z),V(-cos(c)*r,-r+sin(c)*r-3,z),V(-cos(c)*r,0,z),V(-cos(a)*r,0,z)].map(v=>v.applyMatrix4(M));for(const z of [-5,5])b.quad(...f(z),new T.Color(stone).toArray());const u=f(-5),w=f(5);b.quad(u[0],u[1],w[1],w[0],new T.Color(dark).toArray())}
  b.box(M,0,1.4,0,sp+.4,3.4,12.5,stone);for(const z of [-5.9,5.9])b.box(M,0,3.7,z,sp,1.4,.8,dark)
 }
 vlTrain(b,A,dir,sp,yaw);const e=A.clone().addScaledVector(dir,8.2*sp),M=vlAt(e.x,-33,e.z,yaw,0,-.26);b.box(M,8,0,0,30,3.2,12,stone);for(let k=0;k<7;k++)b.box(vlAt(e.x+dir.x*(120+k*13),VL_WATER+1+(k%3)*2,e.z+dir.z*(120+k*13)+(k%2)*16-6,k,.4*k,.3),0,0,0,17,8,11,dark)
}
function vlTown(b){ // the town at the bend; the lower streets stand in the lake
 let s=77;const r=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296},wall=['#c3b29a','#a99a8b','#b58e72','#94877f'],roof=['#7a4a3c','#6a4a44','#59555a','#83583f']
 for(let i=0,k=0;i<900&&k<74;i++){const S=640+r()*760,D=-430-r()*330,p=vlRoad(S,D),y=vlH(p.x,p.z);if(y<VL_WATER-9||y>VL_WATER+7)continue;k++;const w=12+r()*9,d=11+r()*8,h=7+r()*9,m=vlAt(p.x,Math.max(y,VL_WATER-8)-1,p.z,p.h+(r()<.5?0:PI/2)+(r()-.5)*.25),c=wall[Math.floor(r()*4)],t=roof[Math.floor(r()*4)];b.box(m,0,h/2,0,w,h,d,c);if(r()<.86){b.box(m,0,h+2,0,w+1.2,4,d+1.2,t,.04,1)}else b.box(m,w*.2,h+.6,0,w*.5,1.6,d*.8,c)}
 const p=vlRoad(930,-520),y=Math.max(vlH(p.x,p.z),VL_WATER-3),m=vlAt(p.x,y,p.z,p.h);b.box(m,0,17,0,8,34,8,'#b3a08a');b.box(m,0,43,0,9,19,9,'#4e5358',.02);b.box(m,0,8,17,13,16,26,'#b3a08a');b.box(m,0,19,17,14.5,7,27,'#6a4a44',.04,1)
}
function vlRoadside(b){
 for(let s=6;s<520;s+=4){const p=vlRoad(s,-5.0-(s>38&&s<125?10.6*ease((s-38)/22)*(1-ease((s-100)/25)):0)),gap=(s>70&&s<84)||(s>186&&s<226)||((s*13)%37)<13,twist=((s*7)%11-5)*.05,m=vlAt(p.x,p.y-.1,p.z,p.h,p.slope);if((s*5)%23>4)b.box(vlAt(p.x,p.y-.1,p.z,p.h,p.slope,twist),0,.42,0,.13,.95,.13,'#5a4a46');if(!gap){b.box(m,.10,.74,-2,.06,.13,4.05,'#9a8f86');b.box(m,.10,.56,-2,.06,.13,4.05,'#857a74')}else if((s|0)%8===2)b.box(vlAt(p.x,p.y+.35,p.z,p.h+.3,.25,.2),.1,.1,-1.4,.06,.28,3.2,'#80635a')}
 let last=null;for(let s=24;s<760;s+=46){const p=vlRoad(s,6.4),lean=((s*7)%5-2)*.055,snap=((s-24)/46|0)%3===2,y=vlH(p.x,p.z),m=vlAt(p.x,y-.4,p.z,p.h,0,lean);if(snap){b.box(m,0,1.9,0,.26,3.8,.26,'#5d4a40',.9);const f=vlAt(p.x,y+3.5,p.z,p.h+.3,0,1.95);b.box(f,0,2.6,0,.22,5.2,.22,'#5d4a40',.8);b.box(f,0,4.6,0,2.1,.13,.13,'#5d4a40');last=null;continue}b.box(m,0,4.4,0,.26,8.8,.26,'#5d4a40',.7);b.box(m,0,8.0,0,2.3,.14,.14,'#5d4a40');b.box(m,0,7.4,0,1.7,.12,.12,'#5d4a40');for(const x of [-1,-.5,.5,1])b.box(m,x,8.17,0,.08,.2,.08,'#b9b6a6')
  const now=[-1,.5,1].map(x=>V(x,8.25,0).applyMatrix4(m));if(last)for(let k=0;k<3;k++){if(k===1&&s>200)continue;let o=last[k];for(let j=1;j<=12;j++){const t=j/12,q=last[k].clone().lerp(now[k],t);q.y-=1.5*4*t*(1-t);const w=V(0,.022,0);b.quad(o.clone().sub(w),q.clone().sub(w),q.clone().add(w),o.clone().add(w),[.03,.03,.035]);o=q}}last=now}
}
function vlRoadMesh(g){
 const P=[],U=[],I=[];let k=0;for(let s=-190;s<2600;s+=s<400?3:10,k++)for(const d of [-4.1,-2,0,2,4.1]){const p=vlRoad(s,d);P.push(p.x,p.y-.02-.045*(d/4.1)**2,p.z);U.push(s,d)}
 for(let i=0;i<k-1;i++)for(let j=0;j<4;j++){const a=i*5+j;I.push(a,a+1,a+5,a+1,a+6,a+5)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I)
 const m=new T.Mesh(q,vlShader('varying vec3 w;varying vec2 u;void main(){w=position;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`
 varying vec3 w;varying vec2 u;uniform sampler2D nearT;
 void main(){float D=length(w-vlEye),k=1.-smoothstep(30.,220.,D);vec2 b=(w.xz-vec2(-420.,-940.))/1024.;vec3 lit=u.x<-1.?vec3(0.):(b.x>.01&&b.y>.01&&b.x<.99&&b.y<.99?dec(texture2D(nearT,b).rgb,5.)/.175:vec3(1.5,1.1,.8));
  vec2 p=vec2(u.y,u.x);float n=fb(p*vec2(1.6,.5));vec3 s=surf(asphT,w.xz,2.1,7.),big=texture2D(asphT,w.xz/7.3).rgb;float a=.135*(.45+1.15*mix(.5,s.y,k))*mix(1.,s.x,k*.8)*(1.+.35*(n-.5));
  a*=1.-.16*exp(-pow((abs(abs(u.y)-1.9)-.75)*3.,2.));a*=1.-.70*big.b*(1.-smoothstep(60.,240.,D));float pa=smoothstep(.62,.63,vn(floor(p*vec2(.45,.16)+.3*fb(p))*3.7));a*=1.-.20*pa;
  vec3 c=vec3(1.02,1.,.985)*a;float wear=smoothstep(.30,.60,fb(p*vec2(5.,1.7))+.35*(s.y-.5));float dash=smoothstep(.075,.055,abs(u.y))*step(fract(u.x/9.),.5),edge=smoothstep(.07,.05,abs(abs(u.y)-3.55));c=mix(c,vec3(.52,.50,.45),(dash*.75+edge*.5)*wear*.75);
  float mud=smoothstep(.50,.72,fb(p*vec2(.7,.22)+11.)+.25*smoothstep(2.6,4.,abs(u.y)));c=mix(c,vec3(.21,.165,.115)*(.5+s.y),mud*.7);
  vec3 so=surf(soilT,w.xz,2.6,10.);c=mix(c,vec3(.215,.175,.125)*(.35+1.3*so.y)*so.x,smoothstep(3.3,4.0,abs(u.y)+1.1*(n-.5)));
  vec3 d=normalize(w-vlEye);float F=pow(1.-max(-d.y,0.),6.);vec3 o=vec3(d.x,abs(d.y)+.05,d.z);c=c*lit*1.12;c+=lit*vec3(.5,.42,.34)*F*.20*(.6+.8*n);
  float t=clamp(-u.x,0.,200.);vec3 tun=vec3(.115,.10,.09)*(.4+n)*(vec3(1.2,.85,.6)*exp(-t/5.)+vec3(.075,.065,.06)*exp(-t/28.)+.0015);if(u.x>0.)c=puddle(c,w,.9);c*=carShade(w);if(u.x<0.)c=tun*2.2+vec3(1.2,.9,.65)*exp(-t/20.)*F*.30;
  gl_FragColor=vec4(air(c,w),1.);}`,{nearT:{value:VL.nearT}},{side:T.DoubleSide}));m.renderOrder=1;m.frustumCulled=false;g.add(m)
}
function vlTunnel(g){
 const A=[];for(let i=0;i<=20;i++){const a=i/20*PI;A.push([-cos(a)*5.4,3.2+sin(a)*3.6])}A.unshift([-5.4,-.3]);A.push([5.4,-.3]);const arch=[...A];A.unshift([-3.95,-.14],[-3.95,.13],[-5.4,.13]);A.push([5.4,.13],[3.95,.13],[3.95,-.14]);const P=[],U=[],I=[],n=A.length,m0=arch.length;let k=0
 for(let z=0;z<=190;z+=5,k++){let l=0;A.forEach(([x,y],i)=>{if(i)l+=Math.hypot(x-A[i-1][0],y-A[i-1][1]);P.push(x,y,z);U.push(z,l)})}
 for(let j=0;j<k-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I);q.computeVertexNormals()
 g.add(new T.Mesh(q,vlShader('varying vec3 w,n;varying vec2 u;void main(){w=position;n=normal;u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',`
 varying vec3 w,n;varying vec2 u;void main(){float z=u.x;float g=fb(vec2(z*.35,u.y*.8)),drip=fb(vec2(z*2.1,u.y*.16+3.));float rib=smoothstep(.10,.16,abs(fract(z/5.)-.5)*5.);vec3 a=vec3(.40,.37,.34)*(.45+.8*g)*(1.-.5*smoothstep(.45,.75,drip));a*=mix(.55,1.,rib);
  a=mix(a,vec3(.16,.19,.12),smoothstep(.45,.7,fb(vec2(z*.9,u.y*.9+7.)))*smoothstep(26.,2.,z)*.8);if(w.y<1.25&&w.y>.95)a=mix(a,vec3(.55,.42,.18),.5*smoothstep(.3,.6,g));
  vec3 e=vec3(1.5,1.05,.7)*exp(-z/4.)+vec3(.062,.055,.052)*exp(-z/26.)+.0015;gl_FragColor=vec4(a*e,1.);}`,{},{side:T.DoubleSide})))
 const b=vlBuilder(),m=vlAt(0,0,-1.1),c='#8f8478'; // the portal
 for(let i=0;i<m0-1;i++){const [x0,y0]=arch[i],[x1,y1]=arch[i+1],top=11.2,k=new T.Color(c).toArray();for(const z of [-1.4]){b.quad(V(x0,y0,z),V(x1,y1,z),V(x1,top,z),V(x0,top,z),k)}b.quad(V(x0,y0,-1.4),V(x1,y1,-1.4),V(x1,y1,.2),V(x0,y0,.2),new T.Color('#6f665e').toArray());
  if(i>0&&i<m0-2){const u=1.09,v=[V(x0*u,(y0-3.2)*u+3.2,-1.6),V(x1*u,(y1-3.2)*u+3.2,-1.6),V(x1,y1,-1.6),V(x0,y0,-1.6)];b.quad(...v,new T.Color('#a89a88').toArray())}}
 for(const s of [-1,1]){b.box(m,s*8.6,5.4,.1,6.4,11.6,1.2,c);b.box(vlAt(s*12.6,3.6,-4.4,s*-.72),0,0,0,8.5,8.6,1,c,1)}b.box(m,0,11.6,0,25,.9,2,'#a09282');b.box(m,0,9.4,-.45,4.2,.95,.2,'#5d5a55');g.add(new T.Mesh(b.done(),vlSolid()))
}
/* ---------- trees and grass: painted cards, instanced ---------- */
function vlCards(g,list,kind){
 const q=new T.InstancedBufferGeometry();if(kind==='grass'){const P=[],U=[],I=[];for(let k=0;k<2;k++){const a=k*PI/2+.4;for(const [x,y] of [[-.5,0],[.5,0],[.5,1],[-.5,1]]){P.push(x*cos(a),y,x*sin(a));U.push(x+.5,y)}I.push(k*4,k*4+1,k*4+2,k*4,k*4+2,k*4+3)}q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setIndex(I)}
 else{q.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));q.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));q.setIndex([0,1,2,0,2,3])}
 q.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.x,p.y,p.z,p.s])),4));q.setAttribute('look',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(p=>[p.k,p.sun,p.r,p.w])),4));q.instanceCount=list.length
 const m=new T.Mesh(q,vlShader(`attribute vec4 at,look;varying vec2 u;varying vec3 w,L;varying float flip;uniform vec3 vlEye;uniform float vlTime;
 void main(){vec3 p=position;flip=step(.5,fract(look.z*7.));L=look.xyz;vec3 v=vec3(p.x*at.w*look.w,p.y*at.w,p.z*at.w*look.w);
  ${kind==='grass'?'float a=look.z*6.283;v.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*v.xz;float g=sin(vlTime*1.7+at.x*.35+at.z*.22)*.5+sin(vlTime*3.1+at.x*.9)*.25;v.xz+=vec2(.8,.35)*(g+.5)*p.y*p.y*at.w*.16;':'vec2 f=normalize(vlEye.xz-at.xz);v.xz=vec2(f.y,-f.x)*v.x;v.x+=sin(vlTime*.8+at.x)*p.y*p.y*at.w*.006;'}
  w=at.xyz+v;float c=floor(look.x+.5);u=vec2((mod(c,4.)+(flip>.5?1.-uv.x:uv.x)*.985+.0075)/4.,(floor(c/4.)+(1.-uv.y)*.985+.0075)/2.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`
 varying vec2 u;varying vec3 w,L;varying float flip;uniform sampler2D cards;
 void main(){vec4 t=texture2D(cards,u);float D=length(w-vlEye);if(t.a<mix(.45,.28,smoothstep(80.,900.,D)))discard;vec3 d=normalize(w-vlEye);float mu=max(dot(d,SUN),0.),lf=flip>.5?1.-t.r:t.r;
  vec3 side=normalize(cross(vec3(0.,1.,0.),-d));float toward=dot(side,SUN);lf=mix(lf,1.-lf,step(0.,toward));
  ${kind==='grass'?`float dry=smoothstep(.25,.75,vn(w.xz*.07)+.3*(L.z-.5));vec3 a=mix(mix(vec3(.075,.088,.045),vec3(.125,.105,.064),dry),mix(vec3(.150,.160,.080),vec3(.285,.225,.135),dry),t.b)*(.70+.6*L.z);vec3 c=a*(vec3(.46,.52,.66)*(.12+.88*t.g)+L.y*(vec3(5.0,3.2,1.8)*(.08+.34*lf)*t.g+vec3(4.2,2.7,1.5)*pow(mu,3.)*t.g*(.10+.90*t.b)));`:
  `vec3 a=L.x>6.5?vec3(.115,.105,.098):L.x>3.5&&L.x<4.5?mix(vec3(.050,.066,.026),vec3(.150,.095,.038),L.z):mix(vec3(.028,.043,.027),vec3(.052,.058,.032),L.z);vec3 c=a*(vec3(.50,.60,.85)*(.12+.88*t.g)+L.y*(vec3(5.2,3.3,1.8)*lf*lf*t.g*(1.-.45*mu)+vec3(5.5,3.5,1.7)*pow(mu,4.)*t.b*t.g));`}
  gl_FragColor=vec4(air(c,w),1.);}`,{cards:{value:VL.cardT}},{side:T.DoubleSide}));m.frustumCulled=false;m.name='VL_'+kind;g.add(m);return m
}
function vlPlant(g){
 let s=4242;const r=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return s/4294967296},trees=[],grass=[]
 const put=(x,z,big)=>{const [wood,sunl]=vlMask(x,z);if(r()>wood*1.15)return false;const y=vlH(x,z);if(y<VL_WATER+2)return false;const leaf=r()<(y<-120?.42:.12);if(y<VL_WATER+15||vn2js(x*.006+40,z*.006)>.66&&r()<.85||r()<.10){trees.push({x,y:y-.4,z,s:(9+r()*9)*big,k:7,sun:sunl,r:r(),w:.5});return true}trees.push({x,y:y-.4,z,s:(leaf?9+r()*6:11+r()*12)*big,k:leaf?4:Math.floor(r()*4),sun:sunl,r:r(),w:leaf?.62:.5});return true}
 for(let i=0,n=0;i<4e5&&n<VL.trees*.55;i++){const S=20+r()**1.4*1500,D=(r()<.62?-1:1)*(12+r()**1.6*430),p=vlRoad(S,D);if(put(p.x,p.z,1))n++}
 for(let i=0,n=0;i<4e5&&n<VL.trees*.45;i++){const a=(r()-.62)*2.1,D=700+r()**1.2*3600;if(put(sin(a)*D,-cos(a)*D,1.35))n++}
 for(const [S,D,h,k] of [[31,9.5,13,3],[66,11,19,0],[74,14.5,15,7],[126,10.5,15,7],[152,-13,12,4],[171,-17,15,7],[205,11,20,1],[236,-12,14,0],[262,-14.5,17,7],[300,12,18,0]]){const p=vlRoad(S,D);trees.push({x:p.x,y:vlH(p.x,p.z)-.3,z:p.z,s:h,k,sun:vlMask(p.x,p.z)[1],r:r(),w:k===4?.62:.5})}
 for(let i=0;i<VL.grass*3&&grass.length<VL.grass;i++){const S=1+r()**1.25*330,lay=S>34&&S<128,D=(r()<.68?-1:1)*(4.6+r()**2.1*46);if(lay&&D<0&&D>-15&&(r()>.42||D>-6.2||S>106&&S<119&&D>-11))continue;const low=lay&&D<0&&D>-15?.34:1;const p=vlRoad(S,D);if(Math.abs(p.x)<13.5&&p.z>-7)continue;const [wood,sunl]=vlMask(p.x,p.z),e=1.5,sl=Math.hypot(vlH(p.x+e,p.z)-vlH(p.x-e,p.z),vlH(p.x,p.z+e)-vlH(p.x,p.z-e))/(2*e);if(sl>1.05||r()<wood*.6||vn2js(p.x*.09,p.z*.09)<.30)continue;grass.push({x:p.x,y:vlH(p.x,p.z)-.06,z:p.z,s:(.55+.75*r())*(Math.abs(D)<6.5?.62:1)*low,k:r()<.42?5:6,sun:sunl,r:r(),w:.9+.5*r()})}
 for(let i=0;i<5200;i++){const S=1+r()*420,D=(r()-.5)*8.6,p=vlRoad(S,D);if(Math.abs(D-1.75)<1.25&&S<62||S>54&&S<104&&Math.abs(D-vlSide(S))<1.5)continue;if(S>104&&S<122&&D<-2)continue;const c=vn2js(p.x*.9,p.z*.9);if(c<.60&&Math.abs(D)<3.7&&Math.abs(D)>.18)continue;grass.push({x:p.x,y:p.y-.05,z:p.z,s:(.16+.42*r()**2)*(Math.abs(D+2)<1.3?1.7:1),k:r()<.25?5:6,sun:vlMask(p.x,p.z)[1],r:r(),w:1.3+r()*.7})}
 trees.sort((a,b)=>b.z-a.z);vlCards(g,trees,'tree');vlCards(g,grass,'grass');VL.count={trees:trees.length,grass:grass.length}
}
function vn2js(x,y){const h=(i,j)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)},i=Math.floor(x),j=Math.floor(y),a=ease(x-i),b=ease(y-j);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b)}
function vlBirds(g){const n=26,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([0,0,-.5,0,0,.5,-2.2,0,.2, 0,0,-.5,2.2,0,.2,0,0,.5],3));const a=[];for(let i=0;i<n;i++)a.push((sin(i*7.1)*1.9+(i%2?1:-1)*i*.42)*7,sin(i*3.3)*9,i*5.5,i*.7);q.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(a),4));q.instanceCount=n
 const m=new T.Mesh(q,vlShader(`attribute vec4 at;varying vec3 w;uniform float vlTime;void main(){vec3 p=position;p.y+=abs(p.x)*sin(vlTime*6.+at.w*3.)*.42;vec3 c=vec3(-250.+vlTime*9.,-22.,-560.-vlTime*4.)+at.xyz;w=c+vec3(p.z,p.y,p.x)*1.15;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,'varying vec3 w;void main(){gl_FragColor=vec4(air(vec3(.03,.028,.035),w),1.);}',{},{side:T.DoubleSide}));m.frustumCulled=false;g.add(m)}
function vlLamps(g){const p=vlRoad(905,-500),L=[[p.x,Math.max(vlH(p.x,p.z),VL_WATER)+9,p.z,3.4,1,.72,.32]],q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);q.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(L.map(l=>l.slice(0,4)).flat()),4));q.instanceCount=1
 const m=new T.Mesh(q,vlShader('attribute vec4 at;varying vec2 q;void main(){q=position.xy;vec4 v=viewMatrix*vec4(at.xyz,1.);v.xy+=position.xy*at.w;v.z+=12.;gl_Position=projectionMatrix*v;}','varying vec2 q;uniform float vlLamp;void main(){if(length(q)>1.||vlLamp<.01)discard;gl_FragColor=vec4(vec3(9.,5.,1.8)*vlLamp,1.);}'));m.frustumCulled=false;g.add(m)
 const lamp=VL.cabLamp=new T.PointLight(0xffb060,0,5,1.6);lamp.position.set(.05,1.28,.55);wagon.add(lamp);VL.tail=[];for(const x of [-.71,.71]){const t=new T.Mesh(new T.PlaneGeometry(.17,.11),new T.MeshBasicMaterial({color:new T.Color(6,.7,.35),toneMapped:false}));t.position.set(x,.69,2.165);t.visible=false;wagon.add(t);VL.tail.push(t)}}
/* ---------- finishing: exposure, bloom, light shafts, film curve ---------- */
function vlFinish(){
 const rt=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o}),F=VL.fx={main:rt({samples:touch?2:4}),b:[0,1,2,3].map(()=>[rt(),rt()]),cam:new T.OrthographicCamera(-1,1,1,-1,0,1),scene:new T.Scene()}
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false})
 F.quad=new T.Mesh(new T.PlaneGeometry(2,2));F.quad.frustumCulled=false;F.scene.add(F.quad)
 F.down=S('uniform sampler2D t;uniform vec2 px;uniform float cut;void main(){vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 s=min(texture2D(t,u+vec2(x,y)*px).rgb,vec3(14.));c+=s;}c/=9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*mix(1.,smoothstep(.9,3.,l),cut),1.);}',{t:{value:null},px:{value:new T.Vector2()},cut:{value:1}})
 F.blur=S('uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,u).rgb*.196;c+=(texture2D(t,u+px*1.41).rgb+texture2D(t,u-px*1.41).rgb)*.297;c+=(texture2D(t,u+px*3.29).rgb+texture2D(t,u-px*3.29).rgb)*.094;c+=(texture2D(t,u+px*5.2).rgb+texture2D(t,u-px*5.2).rgb)*.011;gl_FragColor=vec4(c,1.);}',{t:{value:null},px:{value:new T.Vector2()}})
 F.end=S(`uniform sampler2D t,b0,b1,b2,b3;uniform vec2 px;uniform vec3 sunAt;uniform float ex,asp,time,rays;
 float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec3 c=texture2D(t,u).rgb;vec3 s=(texture2D(t,u+vec2(px.x,0.)).rgb+texture2D(t,u-vec2(px.x,0.)).rgb+texture2D(t,u+vec2(0.,px.y)).rgb+texture2D(t,u-vec2(0.,px.y)).rgb)*.25;c=max(c+(min(c,4.)-min(s,4.))*.35,0.);
  vec3 g=texture2D(b0,u).rgb*.30+texture2D(b1,u).rgb*.30+texture2D(b2,u).rgb*.28+texture2D(b3,u).rgb*.30;c+=g*.11;
  if(sunAt.z>0.){vec2 d=(sunAt.xy-u)/22.,p=u+d*h(gl_FragCoord.xy);vec3 r=vec3(0.);float w=1.;for(int i=0;i<22;i++){r+=texture2D(b0,clamp(p,.002,.998)).rgb*w;p+=d;w*=.93;}c+=r*rays*sunAt.z*vec3(1.,.78,.52);}
  c*=ex;vec2 v=(u-.5)*vec2(asp,1.)*.9;c*=1.-.30*smoothstep(.25,1.15,dot(v,v)*1.6);
  c=film(c*vec3(.90,.94,1.02));c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.96);c=mix(c,c*c*(3.-2.*c),.16);c+=vec3(-.008,.0,.014)*(1.-smoothstep(0.,.5,l))+vec3(.006,.002,-.004)*smoothstep(.5,.95,l);
  c+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.016;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},px:{value:new T.Vector2()},sunAt:{value:V()},ex:{value:1},asp:{value:1.7},time:{value:0},rays:{value:.022}})
}
function vlPass(m,to){VL.fx.quad.material=m;renderer.setRenderTarget(to);renderer.render(VL.fx.scene,VL.fx.cam)}
function vlRender(){
 const F=VL.fx,s=renderer.getDrawingBufferSize(new T.Vector2()),w=s.x,h=s.y
 if(F.main.width!==w||F.main.height!==h){F.main.setSize(w,h);F.b.forEach((p,i)=>p.forEach(q=>q.setSize(Math.max(4,w>>(i+2)),Math.max(4,h>>(i+2)))))}
 vlU.vlEye.value.copy(cam.position);vlU.vlTime.value=VL.clock||0;VL.dome.position.copy(cam.position)
 renderer.setRenderTarget(F.main);renderer.clear();renderer.render(scene,cam)
 let src=F.main;F.b.forEach(([a,b],i)=>{F.down.uniforms.t.value=src.texture;F.down.uniforms.px.value.set(1/src.width,1/src.height);F.down.uniforms.cut.value=i?0:1;vlPass(F.down,a);F.blur.uniforms.t.value=a.texture;F.blur.uniforms.px.value.set(1/a.width,0);vlPass(F.blur,b);F.blur.uniforms.t.value=b.texture;F.blur.uniforms.px.value.set(0,1/a.height);vlPass(F.blur,a);src=a})
 const U=F.end.uniforms;U.t.value=F.main.texture;F.b.forEach((p,i)=>U['b'+i].value=p[0].texture);U.px.value.set(1/w,1/h);U.asp.value=w/h;U.ex.value=VL.exposure;U.rays.value=VL.view==="out"?.012:.022;U.time.value=VL.clock||0
 const p=cam.position.clone().addScaledVector(VL_SUN,500).project(cam),f=V(0,0,-1).applyQuaternion(cam.quaternion).dot(VL_SUN);U.sunAt.value.set(p.x*.5+.5,p.y*.5+.5,f>0?ease(1-Math.max(0,Math.max(abs(p.x),abs(p.y))-1)/.6):0);vlPass(F.end,null)
}
/* ---------- build, enter, play ---------- */
async function vlLoad(){
 const D=VALLEY_ART,[sky,far,near,fh,nh,fm,nm,cards,soil,asph,rock]=await Promise.all(['sky','far','near','farH','nearH','farM','nearM','cards','soil','asphalt','rock'].map(k=>vlImg(D[k])))
 for(const [k,i] of [['far',fh],['near',nh]]){const p=vlPixels(i),[lo,hi]=D.info[k],h=VL[k+'H']=new Float32Array(1024*1024);for(let j=0;j<h.length;j++)h[j]=lo+(p[j*4]*256+p[j*4+1])/65535*(hi-lo)}
  {const c=document.createElement('canvas'),q=scene.userData.clouds;c.width=2048;c.height=1024;const x=c.getContext('2d');x.fillStyle='#4a5a78';x.fillRect(0,0,2048,1024);x.globalCompositeOperation='source-over';x.drawImage(sky,0,0,6144,960,0,0,2048,1024);x.globalCompositeOperation='lighter';x.globalAlpha=.75;x.drawImage(sky,0,0,6144,960,0,0,2048,1024);VL.reflect=[q,c]} // glass and paint mirror the new sky
 VL.farM=vlPixels(fm);VL.nearM=vlPixels(nm);let si=sky;if(renderer.capabilities.maxTextureSize<6144){si=document.createElement('canvas');si.width=4096;si.height=683;si.getContext('2d').drawImage(sky,0,0,4096,683)}
 vlU.vlSky.value=vlTex(si,{wrapS:T.RepeatWrapping,generateMipmaps:false,minFilter:T.LinearFilter,flipY:true});{const o={wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping};vlU.soilT.value=vlTex(soil,o);vlU.asphT.value=vlTex(asph,o);vlU.rockT.value=vlTex(rock,o)}VL.farT=vlTex(far);VL.nearT=vlTex(near);VL.cardT=vlTex(cards)
 const g=VL.group=new T.Group();g.name='VL_World';vlGround(g);vlRoadMesh(g);vlTunnel(g);const b=vlBuilder();vlViaduct(b);vlTown(b);vlRoadside(b);vlJam(b);vlPylons(b);vlTraces(g,b);const st=new T.Mesh(b.done(),vlSolid());st.frustumCulled=false;g.add(st);vlPlant(g);vlBirds(g);vlLamps(g);vlGirl(g)
 VL.dome=new T.Mesh(new T.SphereGeometry(9000,64,32),vlShader('varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}','varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=skyAt(n);float m=max(dot(n,SUN),0.);if(vlPix>.5){c/=1.+dot(c,vec3(.3,.5,.2))*.42;c+=vec3(1.5,1.15,.55)*smoothstep(.99945,.99958,m);}else c+=vec3(30.,19.,9.)*smoothstep(.99985,.99994,m)+vec3(1.5,.9,.45)*pow(m,900.)*(1.-vlPix);vec3 fd=normalize(vec3(.27,.13,-.95));float fl=pow(max(dot(n,fd),0.),160.)+.5*pow(max(dot(n,normalize(vec3(.40,.20,-.89))),0.),90.),ft=mod(vlTime,11.);c+=vec3(1.1,1.25,1.9)*fl*(exp(-pow((ft-2.45)*9.,2.))+.7*exp(-pow((ft-2.75)*7.,2.)));gl_FragColor=vec4(c,1.);}',{},{side:T.BackSide,depthWrite:false}));VL.dome.renderOrder=-10;g.add(VL.dome);vlFinish();VL.ok=true
}
const VL_LEN=30,VL_CUT=20.5
/* along the road (m) over the shot: a steady 10 m/s out of the tunnel, then it rolls into the lay-by over the valley and stops */
const VL_BR=12.6,VL_DEC=1.55
function vlS(t){const u=clamp(t-VL_BR,0,10/VL_DEC);return -58+10*min(t,VL_BR)+10*u-.5*VL_DEC*u*u}
const vlSide=s=>1.75-11.2*ease((s-58)/36),vlTurn=s=>.27*ease((s-56)/18)-.27*ease((s-78)/18)+.20*ease((s-84)/14)
function vlPlace(t){
 const s=vlS(t),p=vlRoad(s,vlSide(s)),f=vlRoad(s+1.4,1.75),b=vlRoad(s-1.4,1.75)
 wagon.position.set(p.x,p.y+.0,p.z);wagon.rotation.order='YXZ';wagon.rotation.y=p.h+vlTurn(s);if(s>60)wagon.position.y=vlH(p.x,p.z)+.06;wagon.rotation.x=Math.atan((f.y-b.y)/2.8);wagon.rotation.z=.004*sin(s*.7)
 vlU.vlCar.value.set(wagon.position.x,wagon.position.y,wagon.position.z,wagon.rotation.y);speed=10-VL_DEC*clamp(t-VL_BR,0,10/VL_DEC);travel=s;turn=clamp((vlRoad(s+9).h-vlRoad(s+1).h)*2.6,-.6,.6);for(const q of tires)q.rotation.x=-travel/.35
 const light=ease((-p.z+3)/7),glow=Math.exp(-max(0,p.z)/22);VL.inTunnel=1-light;if(frontSky)frontSky.storm.value=(1-light)
 sun.color.setRGB(1,.60,.31);sun.intensity=5.4*light*vlSunOn(p);hemi.color.setRGB(.46,.56,.85);hemi.groundColor.setRGB(.30,.20,.13);hemi.intensity=mix(.02+.45*glow,1.25,light)*(VL.cosy||1)
 // the eye adapts: wide open in the dark, so the exit is blinding for a moment
 const open=mix(3.4,.80,ease((t-3.6)/2.8));VL.exposure=open
 return s
}
function vlSunOn(p){const x=p.x+2.2*cos(p.h),z=p.z;return mix(.35,1,vlMask(p.x,p.z)[1])}
function vlCamera(t){
 const third=VL.view==='out'
 if(VL.girlAt)VL.girlAt.visible=false
 if(VL.view==='drive'){
  const bob=.0035*sin(travel*2.1)+.002*sin(travel*5.3),look=ease((t-6.2)/3.2)*(1-ease((t-11.5)/3)),yaw=.42*look+VL.yaw,pit=-.068-.02*look+VL.pitch
  view.visible=true;pilot.visible=false;const e=V(-.40,1.262+bob,VL.eyeZ??-.165);cam.position.copy(wagon.localToWorld(e));const q=new T.Quaternion().setFromEuler(new T.Euler(pit,yaw,0,'YXZ'));cam.quaternion.copy(wagon.getWorldQuaternion(new T.Quaternion())).multiply(q);cam.fov=cam.aspect<1?74:VL.eyeFov||52
 }else{
  if(VL.girl){const p=vlRoad(100.5,-14.6),gy=vlH(p.x,p.z);VL.girlAt.visible=true;VL.girlAt.position.set(p.x,gy+.02,p.z);VL.girlAt.rotation.y=wagon.rotation.y+.30;VL.girl.stand(t);VL.girl.head.rotation.set(.02,.10*sin(t*.35),0);VL.girl.pony&&(VL.girl.pony.rotation.z=.12+.10*sin(t*2.1))}const u=ease((t-VL_CUT+.5)/(VL_LEN-VL_CUT-.6)),w=wagon.position,h=wagon.rotation.y,back=V(sin(h),0,cos(h)),right=V(cos(h),0,-sin(h));view.visible=false;pilot.visible=true
  cam.position.copy(w).addScaledVector(back,9.0+u*6.5).addScaledVector(right,3.6-u*.4).add(V(0,2.0+u*5.4,0));cam.fov=cam.aspect<1?66:44;cam.rotation.set(.045-.150*u+VL.pitch,h+.10-.06*u+VL.yaw,0,'YXZ')
 }
 cam.near=.04;cam.far=12000;cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
 sun.target.position.copy(wagon.position);sun.position.copy(wagon.position).addScaledVector(VL_SUN,60);sun.target.updateMatrixWorld()
}
function vlFrame(t){
 VL.clock=t;clock=t;const s=vlPlace(t);wagon.updateMatrixWorld(true);posePlayer(turn,0);pose(turn,0)
 if(VL.view==='drive'){if(abs(t-(VL.mt??-9))>.28||VL.mt===undefined){VL.mt=t;mirrorTime=-9;vlU.vlEye.value.copy(wagon.position).add(V(0,1.2,0));reflectRoad();renderer.setRenderTarget(null)}}
 outside.visible=VL.view==='out'
 VL.cabLamp.intensity=.7*vlU.vlLamp.value;VL.tail.forEach(q=>q.visible=vlU.vlLamp.value>.1&&VL.view==='out')
 vlCamera(t);wagon.updateMatrixWorld(true);vlRender();return s
}
function vlEnter(){
 VL.on=true;mode='drive';fixed=true;chase=false;transfer=null;busy=false;$('cover').hidden=true;document.body.classList.add('valley')
 VL.hidden=[];for(const o of [...scene.children])if(o!==wagon&&o!==sun&&o!==hemi&&o!==sun.target){VL.hidden.push(o);scene.remove(o)}
 {const [q,c]=VL.reflect;q.dispose();q.image=c;q.needsUpdate=true}scene.add(VL.group);scene.fog=null;scene.background=null;renderer.autoClear=true
 for(const o of [glassHUD,typeof radioBody==='undefined'?null:radioBody,typeof restQuilt==='undefined'?null:restQuilt])if(o)o.visible=false
 wagon.traverse(o=>{if(o.name==='W07_HUD_Combiner')o.visible=false;if(o.isSpotLight||o.isPointLight)o.intensity=0});if(frontSky){frontSky.storm.value=0;frontSky.cover.value=.2}W07.wet&&(W07.wet.value=0)
 wagon.traverse(o=>{if(o.name!=='W07_Dashboard')return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position,ix=[],q=V();for(let i=0;i<g.index.count;i+=3){let cut=true;for(let k=0;k<3;k++){q.fromBufferAttribute(p,g.index.getX(i+k)).applyMatrix4(o.matrix);if(!(q.x>-.80&&q.x<-.30&&q.y>.975&&q.z<-1.02))cut=false}if(!cut)ix.push(g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))}g.setIndex(ix)}) // the empty projector frame would cross the view
 const c=sun.shadow.camera;Object.assign(c,{left:-9,right:9,top:9,bottom:-9,near:1,far:120});c.updateProjectionMatrix();if(!touch){sun.shadow.mapSize.set(2048,2048);sun.shadow.map?.dispose();sun.shadow.map=null}
}
