/* Micro-pixel finish. The scene is drawn on a small canvas (PX.h lines), each cell is averaged from several samples so nothing crawls,
   then painted like pixel art: a hand-chosen palette, dither only where a sky needs it, a dark line behind near shapes and a warm
   one-pixel rim on the sunlit side. Shown with whole, sharp pixels. */
const PX={on:false,h:540,ss:2,mood:'storm',line:.75,dither:0,soft:.50,brush:3}
const PX_MOOD={
 // before the storm: slate and steel blue, one straw-coloured gap of light, dry wheat, rust, and red kept for her
 storm:{pal:'0d1120 171d33 232c49 303e60 40557a 547094 7090ac 94aebf bccccd dfdfcb f6e9bf fff6d8 2a2440 43385a 605276 7d7390 0f2024 17332f 234a40 376450 5d8259 8ea166 c3bd74 33231f 553728 7f5231 ab7638 d39f48 edc873 471722 7d2028 b8322f df6047 2b2d38 474c59 676d78 8b9096 b2b3ae 07090f 1a4a52 b3786a eebfa0'.split(' '),
  gain:[.94,.97,1.05],shade:[.0,.020,.050],light:[.030,.018,-.020],sat:1.16,con:1.12,ex:.84,lamp:.55,skin:1},
 // the last light: ink violet, plum, rose, cream
 dusk:{pal:'1b1730 2a2145 3d2f5e 574078 7a5590 a06a9c c9809f e59c9d f6bb9b fdd7a6 fff0c9 fffbe6 23285a 3b3f7d 5a5b9e 807fc0 aaa3d6 14262f 1d3a3c 2b5349 45704f 6f8f56 9fae62 cfc873 4a2a2c 74402f a45c34 cf8438 eaae49 f8d470 5c1f33 8f2f3a c14a43 e3745a 4a3c5c 6f5a7c 967b98 bfa3b0 e2cbc4 10101c 0f3b42 17595c'.split(' '),
  gain:[1.02,.95,1.05],shade:[.022,.004,.085],light:[.035,.010,-.012],sat:1.34,con:1.22,ex:.86,lamp:.3}}
const pxRender0=vlRender
function pxInit(){
 const near=o=>new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,...o}),F=VL.fx
 PX.small=near({type:T.HalfFloatType});PX.done=near({});F.main.dispose();F.main=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthTexture:new T.DepthTexture(4,4,T.FloatType)})
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false})
 const lab=`vec3 lab(vec3 c){c=pow(max(c,0.),vec3(2.2));vec3 m=pow(max(vec3(dot(c,vec3(.4122,.5363,.0515)),dot(c,vec3(.2119,.6807,.1074)),dot(c,vec3(.0883,.2817,.6300))),1e-6),vec3(1./3.));return vec3(dot(m,vec3(.2105,.7936,-.0041)),dot(m,vec3(1.9780,-2.4286,.4506)),dot(m,vec3(.0259,.7828,-.8087)));}`
 // cell colour + nearest depth of the cell
 PX.gather=S(`uniform sampler2D t,z;uniform vec2 px;uniform float n,near,far;float lin(float d){return near*far/(far-d*(far-near));}
 void main(){vec3 c=vec3(0.);float d=1e9,w=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++){if(float(i)>=n||float(j)>=n)continue;vec2 q=u+(vec2(i,j)+.5-n*.5)*px;vec3 s=min(texture2D(t,q).rgb,vec3(6.));float k=1./(1.+dot(s,vec3(.3,.5,.2))*.6);c+=s*k;w+=k;d=min(d,lin(texture2D(z,q).r));}gl_FragColor=vec4(c/w,min(d,12000.));}`,{t:{value:null},z:{value:null},px:{value:new T.Vector2()},n:{value:2},near:{value:.04},far:{value:12000}})
 PX.toned=near({type:T.HalfFloatType});PX.brushed=near({type:T.HalfFloatType})
 PX.grade=S(`uniform sampler2D t,b1,b2;uniform float ex,con,sat;uniform vec3 gain,shade,lift;
 vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec4 q=texture2D(t,u);vec3 c=q.rgb+texture2D(b1,u).rgb*.035+texture2D(b2,u).rgb*.060;
  c=film(c*ex);c=pow(c,vec3(1./2.2))*gain;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=(c-.46)*con+.46;c=mix(c,vec3(.072,.080,.118)+c*.74,1.-smoothstep(.0,.24,l)); // no dead black: the deepest shade is a dark blue
  c+=shade*(1.-smoothstep(.0,.55,l))+lift*smoothstep(.55,.95,l);gl_FragColor=vec4(clamp(c,0.,1.),q.a);}`,{t:{value:null},b1:{value:null},b2:{value:null},ex:{value:1},con:{value:1},sat:{value:1},gain:{value:V()},shade:{value:V()},lift:{value:V()}})
 // the brush: every cell takes the colour of the calmest patch beside it, so speckle gathers into clean shapes with firm edges
 PX.brushm=S(`uniform sampler2D t;uniform vec2 px;uniform float r;void main(){vec4 q=texture2D(t,u);vec3 best=q.rgb;float low=1e9;vec3 sum=vec3(0.);float W=0.;
  for(int s=0;s<8;s++){float a=float(s)*.785398;vec2 d=vec2(cos(a),sin(a)),o=vec2(-d.y,d.x);vec3 m=vec3(0.),v=vec3(0.);float n=0.;for(int i=0;i<4;i++){float ri=float(i);if(ri>r)continue;for(int j=-1;j<2;j++){if(i==0&&j!=0)continue;vec2 k=d*ri+o*float(j)*ri*.42;vec4 e=texture2D(t,u+floor(k+.5)*px);float w=exp(-abs(e.a-q.a)/(q.a*.10+.02));m+=e.rgb*w;v+=e.rgb*e.rgb*w;n+=w;}}
   m/=n;v=abs(v/n-m*m);float g=v.r+v.g+v.b,w=1./(1e-5+g*g*900.);sum+=m*w;W+=w;}
  gl_FragColor=vec4(sum/W,q.a);}`,{t:{value:null},px:{value:new T.Vector2()},r:{value:3}})
 PX.paint=S(`uniform sampler2D t;uniform vec2 px;uniform float line,dith,soft;uniform vec3 pal[42];uniform vec3 pl[42];uniform vec2 sunDir;uniform float skin;${lab}
 float bay(vec2 p){p=mod(floor(p),4.);vec2 a=mod(p,2.),b=floor(p*.5);return (4.*(a.x*2.+a.y*3.-a.x*a.y*4.)+(b.x*2.+b.y*3.-b.x*b.y*4.))/16.+.03125-.5;}
 float D(vec2 o){return texture2D(t,u+o*px).a;}
 void main(){vec4 q=texture2D(t,u);vec3 c=q.rgb;float d=q.a,l=dot(c,vec3(.3,.59,.11));
  float far=max(max(D(vec2(1,0)),D(vec2(-1,0))),max(D(vec2(0,1)),D(vec2(0,-1)))),jump=(far-d)/d,near=1.-smoothstep(60.,260.,d);
  float edge=smoothstep(.12,.30,jump-d*.0012)*near,lit=smoothstep(.10,.22,D(sunDir)/d-1.-d*.0012),day=smoothstep(.30,.5,l);
  c=mix(c,c*vec3(.50,.46,.62),edge*line*(1.-lit*day)*.8);c=mix(c,c*1.14+vec3(.085,.060,.02),edge*lit*day*line);
  vec3 L=lab(clamp(c,0.,1.));L.x+=bay(gl_FragCoord.xy)*dith*.03;float W=0.;vec3 o=vec3(0.);
  for(int i=0;i<42;i++){if(skin>.5&&i>=40&&d>26.)continue;vec3 e=(L-pl[i])*vec3(1.,1.4,1.4);float k=exp(-dot(e,e)*2600.);o+=pal[i]*k;W+=k;} // neighbours in the palette melt a little: tones, not contour lines
  o=W>1e-7?o/W:c;gl_FragColor=vec4(mix(c,o,soft*mix(1.,.45,smoothstep(700.,2500.,d))*smoothstep(1e-7,1e-3,W)),1.);}`,
  {t:{value:null},px:{value:new T.Vector2()},line:{value:1},dith:{value:0},soft:{value:.5},pal:{value:[]},pl:{value:[]},sunDir:{value:new T.Vector2(-1,0)},skin:{value:0}})
 PX.show=S('uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}',{t:{value:null}});pxMood(PX.mood)
}
function pxMood(k){PX.mood=k;const m=PX_MOOD[k],U=PX.paint.uniforms,Q=PX.grade.uniforms,rgb=m.pal.map(h=>[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 while(rgb.length<42)rgb.push(rgb[0]);U.pal.value=rgb.map(c=>V(...c));U.pl.value=rgb.map(c=>{const l=c.map(v=>v**2.2),n=[[.4122,.5363,.0515],[.2119,.6807,.1074],[.0883,.2817,.63]].map(r=>Math.cbrt(Math.max(dot(r,l),1e-6)));return V(dot(n,[.2105,.7936,-.0041]),dot(n,[1.978,-2.4286,.4506]),dot(n,[.0259,.7828,-.8087]))})
 Q.gain.value.set(...m.gain);Q.shade.value.set(...m.shade);Q.lift.value.set(...m.light);Q.con.value=m.con;Q.sat.value=m.sat;PX.ex=m.ex;U.skin.value=m.skin||0;vlU.vlLamp.value=m.lamp||0;vlU.vlPix.value=1;VL.cosy=3.0;VL.eyeZ=-.03;VL.eyeFov=57}
vlRender=function(){
 if(!PX.on)return pxRender0();if(!PX.small)pxInit()
 const F=VL.fx,s=renderer.getDrawingBufferSize(new T.Vector2()),k=max(1,Math.round(min(s.x,s.y)/PX.h)),h=Math.ceil(s.y/k),w=Math.ceil(s.x/k),n=PX.ss // whole screen pixels per cell
 if(PX.small.width!==w||PX.small.height!==h||F.main.width!==w*n){PX.small.setSize(w,h);PX.done.setSize(w,h);PX.toned.setSize(w,h);PX.brushed.setSize(w,h);F.main.setSize(w*n,h*n);F.b.forEach((p,i)=>p.forEach(q=>q.setSize(Math.max(4,(w*n)>>(i+2)),Math.max(4,(h*n)>>(i+2)))))}
 vlU.vlEye.value.copy(cam.position);vlU.vlTime.value=Math.floor((VL.clock||0)*8)/8;VL.dome.position.copy(cam.position) // wind and wings move on eights, like drawn frames
 renderer.setRenderTarget(F.main);renderer.clear();renderer.render(scene,cam)
 let src=F.main;F.b.slice(0,3).forEach(([a,b],i)=>{F.down.uniforms.t.value=src.texture;F.down.uniforms.px.value.set(1/src.width,1/src.height);F.down.uniforms.cut.value=i?0:1;vlPass(F.down,a);F.blur.uniforms.t.value=a.texture;F.blur.uniforms.px.value.set(1/a.width,0);vlPass(F.blur,b);F.blur.uniforms.t.value=b.texture;F.blur.uniforms.px.value.set(0,1/a.height);vlPass(F.blur,a);src=a})
 const G=PX.gather.uniforms;G.t.value=F.main.texture;G.z.value=F.main.depthTexture;G.px.value.set(1/(w*n),1/(h*n));G.n.value=n;G.near.value=cam.near;G.far.value=cam.far;vlPass(PX.gather,PX.small)
 const U=PX.paint.uniforms,sv=VL_SUN.clone().transformDirection(cam.matrixWorldInverse),Q=PX.grade.uniforms;Q.t.value=PX.small.texture;Q.b1.value=F.b[1][0].texture;Q.b2.value=F.b[2][0].texture;Q.ex.value=VL.exposure*PX.ex;vlPass(PX.grade,PX.toned)
 const B=PX.brushm.uniforms;B.t.value=PX.toned.texture;B.px.value.set(1/w,1/h);B.r.value=PX.brush;if(PX.brush)vlPass(PX.brushm,PX.brushed)
 U.t.value=(PX.brush?PX.brushed:PX.toned).texture;U.px.value.set(1/w,1/h);U.line.value=PX.line;U.dith.value=PX.dither;U.soft.value=PX.soft;U.sunDir.value.set(abs(sv.x)>.25?Math.sign(sv.x):0,1);vlPass(PX.paint,PX.done)
 PX.show.uniforms.t.value=PX.done.texture;vlPass(PX.show,null)
}
