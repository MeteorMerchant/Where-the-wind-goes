/* Hand-painted finish for everything in view: gouache patches laid along the forms, a pencil contour that breaks and wobbles,
   pigment gathering at the edge of a wash, cold-pressed paper showing through. No pixel grid. PT.on turns it on. */
const PT={on:true,brush:7,line:1,paper:1}
const ptRender0=vlRender
function ptInit(){
 const F=VL.fx,R=o=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o});PT.a=R();PT.b=R();PT.c=R();PT.t=R()
 F.main.dispose();F.main=R({depthTexture:new T.DepthTexture(4,4,T.FloatType)})
 const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',S=(f,u)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false}),px=()=>({value:new T.Vector2()})
 const nz=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=p*2.03+7.1;a*=.5;}return v;}`
 // light -> paint: a gentle curve, clear mid-tones, shadows that stay coloured
 PT.grade=S(`uniform sampler2D t,z,b1,b2;uniform float ex;float lin(float d){return .04*12000./(12000.-d*(12000.-.04));}
 void main(){vec3 c=texture2D(t,u).rgb+texture2D(b1,u).rgb*.03+texture2D(b2,u).rgb*.05;c*=ex*vec3(.95,.99,1.04);c=c*(1.+c*.10)/(c*.98+.62);c=pow(max(c,0.),vec3(1./2.05));float l=dot(c,vec3(.3,.59,.11));c=clamp(mix(vec3(l),c,1.62),0.,1.);float dz=lin(texture2D(z,u).r);c*=mix(vec3(1.),vec3(.90,1.0,1.09),smoothstep(5000.,8000.,dz)*(1.-smoothstep(.55,.9,l)));c=min(c,1.);
  c=mix(c,c*c*(3.-2.*c),.55); // gouache holds its darks
  float cool=1.-smoothstep(.05,.62,l),warm=smoothstep(.55,.95,l);c+=vec3(-.030,.004,.050)*cool+vec3(.030,.012,-.030)*warm;c=mix(vec3(.050,.070,.125),vec3(1.0,.980,.925),clamp(c,0.,1.));gl_FragColor=vec4(c,lin(texture2D(z,u).r));}`,{t:{value:null},z:{value:null},b1:{value:null},b2:{value:null},ex:{value:1}})
 // direction of the form: smoothed structure tensor
 PT.tensor=S(`uniform sampler2D t;uniform vec2 px;float L(vec2 o){return dot(texture2D(t,u+o*px).rgb,vec3(.3,.59,.11));}void main(){float x=L(vec2(1.5,0))-L(vec2(-1.5,0)),y=L(vec2(0,1.5))-L(vec2(0,-1.5));gl_FragColor=vec4(x*x,y*y,x*y,1.);}`,{t:{value:null},px:px()})
 PT.soften=S(`uniform sampler2D t;uniform vec2 px;void main(){vec4 s=vec4(0.);float w=0.;for(int j=-3;j<4;j++)for(int i=-3;i<4;i++){float k=exp(-float(i*i+j*j)/8.);s+=texture2D(t,u+vec2(i,j)*px*2.2)*k;w+=k;}gl_FragColor=s/w;}`,{t:{value:null},px:px()})
 // anisotropic Kuwahara, eight sectors in an ellipse that lies along the form
 PT.stroke=S(`uniform sampler2D t,g;uniform vec2 px;uniform float r;${nz}
 void main(){vec4 q=texture2D(t,u);vec3 e=texture2D(g,u).rgb;float d=sqrt(max((e.x-e.y)*(e.x-e.y)+4.*e.z*e.z,0.)),l1=.5*(e.x+e.y+d),l2=.5*(e.x+e.y-d);vec2 v=vec2(l1-e.x,-e.z);v=dot(v,v)>1e-12?normalize(v):vec2(0.,1.);float A=(l1+l2)>1e-9?(l1-l2)/(l1+l2):0.;float a0=(vn(u/px*.012)-.5)*.9*(1.-A);v=mat2(cos(a0),-sin(a0),sin(a0),cos(a0))*v;
  float R=r*mix(1.,.45,smoothstep(3.,.6,q.a));vec2 X=v*R*(1.+A*.9),Y=vec2(-v.y,v.x)*R/(1.+A*.75);vec4 m[8];vec3 s[8];for(int k=0;k<8;k++){m[k]=vec4(0.);s[k]=vec3(0.);}
  for(int ring=1;ring<5;ring++){float rr=float(ring)/4.;for(int k=0;k<16;k++){float a=(float(k)+.5*float(ring&1))*.392699;vec2 o=(X*cos(a)+Y*sin(a))*rr;vec4 c=texture2D(t,u+o*px);float w=exp(-rr*rr*1.3)*exp(-abs(c.a-q.a)/(q.a*.12+.03));int i=(k/2)&7;m[i]+=vec4(c.rgb,1.)*w;s[i]+=c.rgb*c.rgb*w;}}
  vec3 o=vec3(0.);float W=0.;for(int k=0;k<8;k++){m[k]+=vec4(q.rgb,1.)*.30;s[k]+=q.rgb*q.rgb*.30;vec3 c=m[k].rgb/m[k].a,vv=abs(s[k]/m[k].a-c*c);float w=1./(1.+pow(900.*(vv.r+vv.g+vv.b),3.5));o+=c*w;W+=w;}gl_FragColor=vec4(o/W,q.a);}`,{t:{value:null},g:{value:null},px:px(),r:{value:7}})
 PT.end=S(`uniform sampler2D t,o,g;uniform vec2 px;uniform float line,paper,k,boil;${nz}
 float D(vec2 p){return texture2D(t,p).a;}float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec2 P=u/px/k;vec2 wob=(vec2(fb(P*.018+boil),fb(P*.018+31.+boil))-.47)*5.5*k;vec2 q=u+wob*px*.45;vec4 c4=texture2D(t,q);vec3 c=c4.rgb;float d=c4.a;
  // wash: pigment drifts, then collects where one patch meets another
  float bl=lum(texture2D(t,q+vec2(5.,0)*px*k).rgb)+lum(texture2D(t,q-vec2(5.,0)*px*k).rgb)+lum(texture2D(t,q+vec2(0,5.)*px*k).rgb)+lum(texture2D(t,q-vec2(0,5.)*px*k).rgb);float dl=lum(c)-bl*.25;c*=1.+clamp(dl,-.10,.10)*1.1;
  {vec3 e=texture2D(g,u).rgb;float dd=sqrt(max((e.x-e.y)*(e.x-e.y)+4.*e.z*e.z,0.));vec2 v=vec2(.5*(e.x+e.y+dd)-e.x,-e.z);v=dot(v,v)>1e-12?normalize(v):vec2(1.,0.);if(v.x<0.)v=-v;float a0=(fb(P*.0022+60.)-.47)*2.6+.25;v=normalize(mix(vec2(cos(a0),sin(a0)),v,smoothstep(.0002,.003,dd)));
   float br=0.;for(int i=-5;i<6;i++)br+=vn((P+v*float(i)*5.5)*.21)+.6*vn((P+v*float(i)*5.5)*.075+9.);br=(br/17.6-.5)*3.2;float ll=lum(c);c*=1.+br*.10*smoothstep(1.05,.35,ll);c+=br*.022;} // the hairs of the brush, drawn along the form
  float pig=fb(P*.011+3.)-.47;c*=1.+pig*.16;c=mix(c,c*vec3(1.05,.99,.93),clamp(pig*2.2,0.,.6));
  // pencil: contour of near forms, pressed harder in some places, lifted in others
  vec2 e=px*1.35*k;vec2 z=u+wob*px*.75;float d0=D(z),f=max(max(D(z+vec2(e.x,0)),D(z-vec2(e.x,0))),max(D(z+vec2(0,e.y)),D(z-vec2(0,e.y))));float jump=(f-d0)/d0,both=step(.12,min(D(z+vec2(e.x*1.6,0)),D(z-vec2(e.x*1.6,0)))/d0-1.)+step(.12,min(D(z+vec2(0,e.y*1.6)),D(z-vec2(0,e.y*1.6)))/d0-1.),nr=1.-smoothstep(90.,900.,d0);float press=.35+.75*smoothstep(.30,.62,fb(P*.035+boil*3.));
  float ed=smoothstep(.05+d0*.0006,.22+d0*.0012,jump)*nr*press*(1.-.85*min(both,1.)*smoothstep(2.,9.,d0));vec3 a=texture2D(o,z+vec2(e.x,0)).rgb,b=texture2D(o,z-vec2(e.x,0)).rgb,g=texture2D(o,z+vec2(0,e.y)).rgb,h=texture2D(o,z-vec2(0,e.y)).rgb;float cr=length(a-b)+length(g-h);float inner=smoothstep(.20,.55,cr)*press*(1.-smoothstep(6.,60.,d0))*.55;
  float tooth=vn(P*1.15)*.6+vn(P*.52)*.4;float pen=clamp(max(ed,inner)*line,0.,1.)*smoothstep(.12,.55,tooth+.28);c=mix(c,c*vec3(.30,.30,.42)+vec3(.02,.02,.04),pen*.82);
  // paper: fine tooth everywhere, bare flecks where the brush ran dry in the lights
  float gr=(vn(P*.85)-.5)*.6+(vn(P*.40+9.)-.5)*.6;c*=1.+gr*.085*paper;float dry=smoothstep(.71,.80,vn(P*.62)*.55+fb(P*.03+17.)*.62)*smoothstep(.45,.85,lum(c));c=mix(c,vec3(.985,.965,.91),dry*.20*paper);
  vec2 m=min(u,1.-u)/px/k;float br=min(m.x,m.y)+(fb(P*.02+50.)-.5)*16.;c=mix(vec3(.955,.93,.865)*(1.+gr*.06),c,mix(1.,smoothstep(5.,9.,br),step(.5,boil*0.+paper-1.)));gl_FragColor=vec4(c,1.);}`,{t:{value:null},o:{value:null},g:{value:null},px:px(),line:{value:1},paper:{value:1},k:{value:1},boil:{value:0}})
}
vlRender=function(){
 if(!PT.on)return ptRender0();if(!PT.a)ptInit()
 const F=VL.fx,s=renderer.getDrawingBufferSize(new T.Vector2()),w=s.x,h=s.y,n=PT.ss||(touch?1:1.5),W=Math.round(w*n),H=Math.round(h*n),k=Math.min(w,h)/1080
 if(PT.a.width!==w||PT.a.height!==h||F.main.width!==W){F.main.setSize(W,H);for(const r of [PT.a,PT.b,PT.c])r.setSize(w,h);PT.t.setSize(w>>1,h>>1);F.b.forEach((p,i)=>p.forEach(q=>q.setSize(Math.max(4,w>>(i+1)),Math.max(4,h>>(i+1)))))}
 vlU.vlEye.value.copy(cam.position);vlU.vlTime.value=Math.floor((VL.clock||0)*12)/12;VL.dome.position.copy(cam.position);renderer.setRenderTarget(F.main);renderer.clear();renderer.render(scene,cam)
 let src=F.main;F.b.slice(0,3).forEach(([a,b],i)=>{F.down.uniforms.t.value=src.texture;F.down.uniforms.px.value.set(1/src.width,1/src.height);F.down.uniforms.cut.value=i?0:1;vlPass(F.down,a);F.blur.uniforms.t.value=a.texture;F.blur.uniforms.px.value.set(1/a.width,0);vlPass(F.blur,b);F.blur.uniforms.t.value=b.texture;F.blur.uniforms.px.value.set(0,1/a.height);vlPass(F.blur,a);src=a})
 const G=PT.grade.uniforms;G.t.value=F.main.texture;G.z.value=F.main.depthTexture;G.b1.value=F.b[1][0].texture;G.b2.value=F.b[2][0].texture;G.ex.value=VL.exposure*1.05;vlPass(PT.grade,PT.a)
 PT.tensor.uniforms.t.value=PT.a.texture;PT.tensor.uniforms.px.value.set(1/w,1/h);vlPass(PT.tensor,PT.t);PT.soften.uniforms.t.value=PT.t.texture;PT.soften.uniforms.px.value.set(2/w,2/h);if(!PT.t2)PT.t2=PT.t.clone();PT.t2.setSize(w>>1,h>>1);vlPass(PT.soften,PT.t2)
 const S=PT.stroke.uniforms;S.g.value=PT.t2.texture;S.px.value.set(1/w,1/h);S.t.value=PT.a.texture;S.r.value=PT.brush*k;vlPass(PT.stroke,PT.b);S.t.value=PT.b.texture;S.r.value=PT.brush*.6*k;vlPass(PT.stroke,PT.c)
 const E=PT.end.uniforms;E.t.value=PT.c.texture;E.o.value=PT.a.texture;E.g.value=PT.t2.texture;E.px.value.set(1/w,1/h);E.k.value=k;E.line.value=PT.line;E.paper.value=PT.paper;E.boil.value=Math.floor((VL.clock||0)*4)*.0;vlPass(PT.end,null)
}
