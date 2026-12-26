/* Painted finish for the playable game. Loaded after game.js; nothing in drive3/ is rewritten. Driving, cabin view, workshop, saving and
   routes stay the game's own. This file replaces: the full-screen finish (paintFrame), the dashboard panel's picture (now projected on the
   windscreen), the atlas page, and the look and crowding of the buttons. */
const SK={scale:1,slow:0,t:0,ok:true}
{ // ---------- finish: one brush pass, cheap enough for a phone
 const n=128,a=new Uint8Array(n*n*4),g=(k,s)=>{const o=new Float32Array(n*n),r=[];let q=s;for(let i=0;i<k*k;i++){q=(Math.imul(q,1664525)+1013904223)>>>0;r.push(q/4294967296)}for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x*k/n,v=y*k/n,i=u|0,j=v|0,e=t=>t*t*(3-2*t),f=e(u-i),h=e(v-j),R=(i,j)=>r[(j%k)*k+i%k];o[y*n+x]=mix(mix(R(i,j),R(i+1,j),f),mix(R(i,j+1),R(i+1,j+1),f),h)}return o}
 const c=[g(128,7),g(32,11),g(10,13),g(64,17)];for(let i=0;i<n*n;i++)for(let k=0;k<4;k++)a[i*4+k]=c[k][i]*255
 const nz=new T.DataTexture(a,n,n);nz.wrapS=nz.wrapT=T.RepeatWrapping;nz.minFilter=nz.magFilter=T.LinearFilter;nz.needsUpdate=true
 SK.mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:null},z:{value:null},n:{value:nz},px:{value:new T.Vector2()},k:{value:1},r:{value:3},nb:{value:0},nz:{value:0},nw:{value:2},nl:{value:0},fa:{value:new T.Vector4(0,0,0,0)},fb:{value:new T.Vector4(.5,.5,0,0)},fc:{value:new T.Vector3(1,1,1)},ev:{value:0},lw:{value:0},lp:{value:new T.Vector3()},hw:{value:0},hp:{value:new T.Vector3()},evM:{value:new T.Matrix4()}},
 vertexShader:'varying vec2 u_;void main(){u_=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float;uniform sampler2D t,z,n;uniform vec2 px;uniform float k,r;varying vec2 u_;uniform float nb,nz,nw,nl;uniform vec4 fa,fb;uniform vec3 fc,lp,hp;uniform float ev,lw,hw;uniform mat4 evM;
 float D(vec2 p){float d=texture2D(z,p).r;return .025*800./(800.-d*(800.-.025));}vec3 C(vec2 p){return sqrt(max(texture2D(t,p).rgb,0.));}float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
 void main(){vec2 u=u_,lo=vec2(.14,.30),hi=vec2(.86,.93);float S=nz;vec2 a0=mix(vec2(0.),lo,S),a1=mix(vec2(1.),hi,S);u=(u_-a0)/(a1-a0);if(fb.w>.0005){vec2 g0=(u-fb.xy)*vec2(px.y/px.x,1.);float gd=length(g0),gr=exp(-pow((gd-fb.z)/.075,2.));u-=normalize(g0+1e-5)*gr*fb.w*vec2(px.x/px.y,1.);}vec2 P=u_/px/k;vec4 n1=texture2D(n,P*.0061),n2=texture2D(n,P*.021+.3);float dr=texture2D(n,P*.0008).b;vec2 w=(vec2(n1.b+n2.g*.5,n1.g+n2.b*.5)-.75)*2.2*k;vec2 q=u+w*px*.6;
  vec3 c0=C(q);float d0=D(q);
  // eight directions, three rings: the calmest pair of neighbouring sectors wins, so colour lies down in patches with firm edges
  vec3 m[8];float v[8];float lx=0.,ly=0.;float R=r*k*mix(1.,.55,smoothstep(2.6,.5,d0));
  for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 e=vec2(cos(a),sin(a));vec3 a1=C(q+e*px*R*.42),a2=C(q+(e+vec2(-e.y,e.x)*.32)*px*R*.75),a3=C(q+e*px*R*1.15);vec3 s=(c0+a1*1.3+a2+a3*.8)/4.1;m[i]=s;float l0=L(c0),l1=L(a1),l2=L(a2),l3=L(a3),l=L(s);v[i]=(l0-l)*(l0-l)+(l1-l)*(l1-l)+(l2-l)*(l2-l)+(l3-l)*(l3-l);lx+=e.x*l2;ly+=e.y*l2;}
  vec3 o=vec3(0.);float W=0.;for(int i=0;i<8;i++){float b=1./(1.+pow(v[i]*900.,3.));o+=m[i]*b;W+=b;}vec3 c=o/W;{vec3 e0=C(q+px*vec2(1.2,0.)*k),e1=C(q-px*vec2(1.2,0.)*k),e2=C(q+px*vec2(0.,1.2)*k),e3=C(q-px*vec2(0.,1.2)*k);vec3 hi=c0*4.-e0-e1-e2-e3;c=mix(c,c0,.22)+clamp(hi*.13,-.07,.07);}
  // light to paint: deep blue shade, warm lights, richer middle
  float l=L(c);c=mix(vec3(l),c,1.22);c=mix(c,c*c*(3.-2.*c),.42);l=L(c);c+=vec3(-.022,.006,.052)*(1.-smoothstep(.06,.60,l))+vec3(.036,.014,-.030)*smoothstep(.52,.95,l);c=mix(vec3(.050,.070,.125),vec3(1.,.98,.925),clamp(c,0.,1.));
  // hairs of the brush along the form, pigment drift
  vec2 g=vec2(-ly,lx);g=dot(g,g)>.0004?normalize(g):normalize(vec2(1.,(dr-.5)*2.2+.2));float h=0.;for(int i=-2;i<3;i++)h+=texture2D(n,(P+g*float(i)*5.)*.026).a;h=(h/5.-.5)*2.6;c*=1.+h*.10*smoothstep(1.05,.3,l);c+=h*.016;c*=1.+(dr-.5)*.13;
  // pencil
  vec2 e=px*1.15*k,y=u+w*px*.8;float a=D(y),f=max(max(D(y+vec2(e.x,0.)),D(y-vec2(e.x,0.))),max(D(y+vec2(0.,e.y)),D(y-vec2(0.,e.y))));float pr=.35+.75*smoothstep(.35,.62,n2.b);float ed=smoothstep(.05+a*.0012,.24+a*.003,(f-a)/a)*(1.-smoothstep(60.,260.,a))*pr;
  float tooth=texture2D(n,P*.0078*.9).r;c=mix(c,c*vec3(.30,.30,.42)+vec3(.02,.02,.04),clamp(ed,0.,1.)*.78*smoothstep(.0,.5,tooth+.35));
  c*=1.+(tooth-.5)*.055+(n2.g-.5)*.05;if(nb>.001){float gx=length(vec2(lx,ly)),il=smoothstep(.16,.62,gx)*(.55+.6*n2.b),k1=clamp(ed*1.1+il,0.,1.),lum=L(c0),ha=.5+.5*sin((P.x+P.y+n1.b*5.)*.95),hb=.5+.5*sin((P.x-P.y+n1.g*5.)*.85);
   float hh=smoothstep(.46,.20,lum)*smoothstep(.35,.75,ha)*.55+smoothstep(.24,.06,lum)*smoothstep(.4,.8,hb)*.5;vec3 pap=vec3(.945,.912,.835)*(1.+(tooth-.5)*.07+(dr-.5)*.05),wash=mix(pap,pap*(.42+.78*mix(vec3(lum),c0,1.25)),.62+.2*dr);vec3 sk=mix(wash,vec3(.13,.14,.20),clamp(k1*.88+hh*.75,0.,.94)*smoothstep(.0,.5,tooth+.32));{float od=u.x*.62+(1.-u.y)*.38+(n1.b-.5)*.10,ln=smoothstep(od-.01,od+.02,nw),ws=smoothstep(od+.10,od+.30,nw);vec3 lo2=mix(pap,vec3(.13,.14,.20),clamp(k1*.88+hh*.5,0.,.94)*smoothstep(.0,.5,tooth+.32));sk=mix(pap,mix(lo2,sk,ws),ln);if(nl>.5)sk=mix(vec3(.945,.912,.835),vec3(.13,.14,.20),clamp(k1*.95+hh*.42,0.,.94)*smoothstep(.0,.5,tooth+.32));}c=mix(c,sk,nb);
   if(S>.001){vec2 e2=min(u,1.-u)/px*(a1-a0)/k;float ed2=min(e2.x,e2.y)+(n2.b-.5)*16.+(n1.g-.5)*10.,in_=smoothstep(0.,9.,ed2);vec3 pg=vec3(.945,.912,.835)*(1.+(tooth-.5)*.07+(dr-.5)*.05);float ln=smoothstep(.93,1.,sin(u_.y/px.y/k/46.*6.2832));pg=mix(pg,vec3(.62,.70,.76),ln*.30*step(u_.y,.29));pg*=1.-.16*smoothstep(.10,.0,u_.x);pg=mix(pg,vec3(.78,.36,.32),smoothstep(1.6,.0,abs(u_.x-.095)/px.x/k)*.5);c=mix(mix(c,pg,smoothstep(.0,1.,S*8.)),c,in_);}}
  // night in the car: what is inside the shell takes the lamp, what is outside goes cold and far
  if(ev>.001){vec4 lq=evM*vec4(u*2.-1.,texture2D(z,u).r*2.-1.,1.);vec3 lpos=lq.xyz/lq.w;float in0=smoothstep(.99,.93,abs(lpos.x))*smoothstep(-1.95,-1.75,lpos.z)*smoothstep(2.24,2.14,lpos.z)*smoothstep(1.80,1.68,lpos.y)*smoothstep(.0,.2,lpos.y);
   float fl=1./(1.+1.15*dot(lpos-lp,lpos-lp)),fh=1./(1.+5.*dot(lpos-hp,lpos-hp)),lum2=L(c);vec3 col=mix(vec3(lum2),c,.80);col=mix(col,vec3(.86,.70,.48)*(.35+lum2),smoothstep(.62,1.0,col.r)*.28);
   vec3 out_=mix(vec3(lum2),c,.62)*vec3(.50,.70,1.0)*.92;vec3 dark=mix(vec3(lum2),c,.55)*vec3(.46,.60,.98)*.80;vec3 lit=col*mix(vec3(.58,.54,.64),vec3(1.05,1.0,.84),smoothstep(.10,.62,fl))+vec3(.085,.058,.024)*fl*(.4+lum2);
   vec3 ins=mix(dark,lit,lw)+hw*fh*vec3(.62,.25,.07)*(.22+lum2);vec3 g1=mix(out_,ins,in0);float vg=smoothstep(.95,.35,length((u-.5)*vec2(1.05,.95)));g1*=mix(.66,1.,vg);c=mix(c,g1,ev);}
  if(fa.x+fa.y+fa.z>.002){vec2 dv=u-vec2(.5,.52);if(fa.x>.002){vec3 sm=vec3(0.);for(int i=0;i<6;i++){float f=float(i)/6.;vec2 e1=dv*fa.x*(f*.30);sm+=vec3(C(u-e1*1.5).r,C(u-e1).g,C(u-e1*.55).b);}c=mix(c,sm/6.,min(1.,fa.x*2.6));}
   if(fa.z>.002){float a1=texture2D(n,vec2(u_.x*.10+u_.y*.06-fa.w*.21,u_.y*.34+fa.w*.02)).b,a2=texture2D(n,vec2(u_.x*.12-fa.w*.33,u_.y*.62)).g;float du=smoothstep(.34,.86,a1*.72+a2*.36)*fa.z;c=mix(c,vec3(.42,.40,.36)*(.55+.6*a2),du*.80);}
   c=mix(c,fc,clamp(fa.y*(1.-.35*dot(dv,dv)*2.),0.,1.));}
  if(fb.w>.0005){vec2 g0=(u_-fb.xy)*vec2(px.y/px.x,1.);c+=vec3(.9,.8,.65)*exp(-pow((length(g0)-fb.z)/.028,2.))*fb.w*2.2;}
  gl_FragColor=vec4(c,1.);}`})
 SK.scene=new T.Scene();SK.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);const m=new T.Mesh(new T.PlaneGeometry(2,2),SK.mat);m.frustumCulled=false;SK.scene.add(m)
 const plain=paintFrame
 paintFrame=function(){
  if(detail===0){plain();skHud();return} // “像素” in the quality button keeps the old finish
  const s=renderer.getDrawingBufferSize(new T.Vector2()),lim=(touch?1640:detail===1?1500:1920)*SK.scale,z=min(1,lim/max(s.x,s.y)),w=Math.round(s.x*z),h=Math.round(s.y*z),U=SK.mat.uniforms
  if(printTarget.width!==w||printTarget.height!==h){printTarget.setSize(w,h);format.set(1/w,1/h)}
  if(printTarget.texture.magFilter!==T.LinearFilter){printTarget.texture.magFilter=printTarget.texture.minFilter=T.LinearFilter;printTarget.dispose()}
  renderer.setRenderTarget(printTarget);renderer.render(scene,cam);U.t.value=printTarget.texture;U.z.value=printTarget.depthTexture;U.px.value.set(1/w,1/h);U.k.value=max(.62,min(w,h)/900);U.r.value=detail===1?6.5:touch?3.7:4.4
  renderer.setRenderTarget(null);renderer.render(SK.scene,SK.cam);skHud()
  // a slow device gets fewer pixels, never fewer controls
  const now=performance.now(),dt=now-SK.t;SK.t=now;if(dt<400){SK.slow=SK.slow*.97+(dt>38?.03:0);if(SK.slow>.75&&SK.scale>.5){SK.scale*=.85;SK.slow=0}}
 }
}
// ---------- windscreen projection: real readings, the game's own HUD switch
const GH_FAR=800
GH.w=touch?1600:2048;GH.GLASS.x1=touch?.50:.30;GH.GLASS.y1=GH.GLASS.y0+(GH.GLASS.x1-GH.GLASS.x0)*288/GH.w/1.109
const skPanel=initGlassHUD
initGlassHUD=function(){skPanel();glassHUD.material.visible=false;for(const o of glassHUD.children)o.visible=false
 wagon.traverse(o=>{if(o.name==='W07_HUD_Combiner')o.visible=false;if(o.name!=='W07_Dashboard'||!o.geometry?.index)return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position,ix=[],q=V();for(let i=0;i<g.index.count;i+=3){let cut=true;for(let k=0;k<3;k++){q.fromBufferAttribute(p,g.index.getX(i+k)).applyMatrix4(o.matrix);if(!(q.x>-.80&&q.x<-.30&&q.y>.975&&q.z<-1.02))cut=false}if(!cut)ix.push(g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))}g.setIndex(ix)})}
paintGlassHUD=function(){if(!hudCanvas)return
 const w=forecast(weatherAge),g=shelterGoal(),bad=['building','shower','downpour','hail'].includes(w.key)&&weatherAge>=0,m=max(1,Math.ceil((w.remaining||0)/60)),far=x=>x>950?(x/1000).toFixed(1)+' 公里':Math.max(0,Math.ceil(x/5)*5)+' 米'
 const near=bad?(g.covered?'棚下，已避雨':'避雨棚 '+g.arrow+' '+far(g.distance)):stopName()+' '+far(max(0,nextStop()-d))
 GH.set({kmh:speed*3.6,gear:speed<.3?0:gearNo,litres:fuel,full:45,sky:w.label,cabin:cabinTemperature(),storm:bad?m:null,stormName:w.label,stormText:touch?near:'约还有 '+m+' 分钟',out:niOn()?BD.out:12,calmText:touch?near:'车况 '+Math.round(integrity)+'%',goal:touch?null:bad?(g.covered?['棚下','已避雨',1]:['避雨棚 '+g.arrow,far(g.distance),1]):[stopName(),far(max(0,nextStop()-d)),0]})}
function skHud(){if(!glassHUD||!glassHUD.visible||!GH.ready||mode!=='drive'||chase)return;if(!GH.c)ghInit();ghDraw();const U=GH.mat.uniforms,l=daylightAt();U.z.value=printTarget.depthTexture;renderer.getDrawingBufferSize(U.res.value);U.gain.value=mix(.72,1.02,l);U.film.value=mix(.35,.80,l);U.sweep.value=1.05
 GH.mesh.matrixWorld.copy(wagon.matrixWorld);const a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);U.gain.value*=rdHud();U.film.value*=rdHud();renderer.render(GH.scene,cam);renderer.autoClear=a}
// ---------- the atlas page: her map, the game's own progress
atlasMarkup=function(){
 const A=SK_ATLAS,P=A.P,k=!!discovered.white,f=!!discovered.fork,no=!!discovered.north,wa=!!discovered.water,u=clamp(d/181),v=clamp((d-181)/119),w=clamp((d-300)/138)
 const L=[[A.R.walked[0],u],[A.R.north[0],v],[branch==='north'?A.R.north[1]:A.R.south[0],branch?w:0]]
 const pa=(q,c,x='')=>'<path d="'+q+'" fill="none" stroke="'+c+'" stroke-width="13" stroke-linecap="round" '+x+'/>',me=(()=>{const i=d<181?0:d<300||!branch?1:2,e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',L[i][0]);const p=e.getPointAtLength(e.getTotalLength()*L[i][1]);return [p.x,p.y]})()
 const tx=(p,s,x,y,on)=>'<text x="'+(P[p][0]+x)+'" y="'+(P[p][1]+y)+'" text-anchor="middle" font-size="'+(touch?92:66)+'" fill="'+(on?'#2b303c':'#7d7565')+'" stroke="#f3ecd9" stroke-width="12" paint-order="stroke" stroke-linejoin="round">'+(on?s:'？')+'</text>'
 const dash='stroke-dasharray="30 26" opacity=".85"'
 return '<div class="skMap"><svg viewBox="0 0 2400 1500" role="img" aria-label="手绘旅程图册，虚线表示未走过的道路"><image href="'+A.img+'" width="2400" height="1500"/>'+(k?'':pa(A.R.walked[0],'#d0383c',dash))+(k&&!f?pa(A.R.north[0],'#2d6fb4',dash):'')+(f&&!no?pa(A.R.north[1],'#2d6fb4',dash):'')+(f&&!wa?pa(A.R.south[0],'#2d6fb4',dash):'')
  +L.map(([q,s])=>s>0?pa(q,'#d0383c','pathLength="1000" stroke-dasharray="'+(s*1000).toFixed(1)+' 2000"'):'').join('')+tx('xiyuan','西原',10,96,1)+tx('baicao','白草坡',-150,84,1)+tx('fork','风口岔路',70,96,k)+tx('tower','旧风塔',-175,20,f)+tx('hydro','水文站',160,70,f)
  +'<g transform="translate('+me[0].toFixed(0)+' '+me[1].toFixed(0)+') scale(3.1) translate(-27 -31)"><ellipse cx="27" cy="26" rx="25" ry="16.5" fill="#f6efddb0" stroke="#cf2f35" stroke-width="2.6"/><path d="M11 31v-8l5-1 4-8h17l5 8 2 1v8z" fill="#efb52c" stroke="#2b303c" stroke-width="1.8"/><path d="M19 21l3-5h6v5zM31 21v-5h5l3 5z" fill="#d5e6ea" stroke="#2b303c"/><path d="M21 13h14v-4H23z" fill="#b94a3a" stroke="#2b303c"/><circle cx="18" cy="31" r="3.6" fill="#4a4f59" stroke="#2b303c"/><circle cx="37" cy="31" r="3.6" fill="#4a4f59" stroke="#2b303c"/></g></svg><p>'+(campSample?'营地练习不写进图册。':notes.north&&notes.water?'两边都记下了：风向变得太快，水位涨了两米。':notes.north?'风向变得太快，旧塔的巡检停了。':notes.water?'水位涨了两米，北侧便道冲断了。':!k?'从西原出发，先去白草坡修窗。':!f?'再往前是风口的旧路口。':'岔路，看天气再定。')+'</p></div>'
}
// ---------- buttons: fewer at once, nothing removed
{
 document.body.classList.add('sk')
 const art=document.querySelector('#cover article'),more=document.createElement('button');more.id='skTry';more.textContent='练习与预览';more.onclick=()=>{const o=art.classList.toggle('all');more.textContent=o?'收起':'练习与预览'};$('continueHome').after(more)
 const tb=document.createElement('button');tb.id='skMore';tb.textContent='更多';tb.setAttribute('aria-expanded','false');tb.onclick=()=>{const o=document.body.classList.toggle('skopen');tb.textContent=o?'收起':'更多';tb.setAttribute('aria-expanded',String(o))};$('tools').append(tb)
 // refit from the driving seat: stop the car first, then open the workshop
 const b=document.createElement('button');b.id='skShop';b.textContent='改装';let want=0;b.onclick=()=>{if(mode==='walk'){say('先坐回车里，再改装。',3);return}if(speed>.18){park();say('先靠边停稳……',3)}want=performance.now()+9000};$('tools').prepend(b)
 setInterval(()=>{if(!want)return;if(performance.now()>want){want=0;return}if(speed<=.18&&!transfer&&!busy){want=0;(chase&&switchView(),openHome())}},120)
}
