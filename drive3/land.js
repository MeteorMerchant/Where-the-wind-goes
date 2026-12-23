// The road uses continuous metre-based UVs, with paint eroded into the aggregate.
function pavement(yard){
 let c=document.createElement('canvas');c.width=1024;c.height=yard?1024:3072
 let g=c.getContext('2d'),H=c.height
 let t=$('tex'),n=t.naturalWidth*.5
 for(let i=0;i<H;i+=512)for(let x=0;x<1024;x+=512)g.drawImage(t,4,4,n-10,n-10,x,i,512,512)
 g.fillStyle=yard?'#b1a0918c':'#63677990';g.fillRect(0,0,1024,H)
 function stroke(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 if(!yard){
 for(let x of [164,360,664,860]){
 let f=g.createLinearGradient(x-60,0,x+60,0);f.addColorStop(0,'#28274000');f.addColorStop(.5,'#25243b4a');f.addColorStop(1,'#28274000')
 stroke(x-60,0,120,H,f)}
 for(let i=0;i<3;i++)stroke(505,230+i*1024,14,372,'#ffedbd')
 for(let x of [73,940])stroke(x,0,12,H,'#fff1c8')
 for(let x of [0,1024]){
 let f=g.createLinearGradient(x,0,x?905:119,0);f.addColorStop(0,'#b0a373');f.addColorStop(.9,'#87776600')
 stroke(0,0,1024,H,f)
 for(let i=0;i<17000;i++){
 let u=x+(x?-1:1)*Math.pow(rnd(),4)*123
 stroke(u,rnd()*H,1+rnd()*5,1+rnd()*6,rnd()<.53?'#ddb98588':'#3e414b8c')}
 }
 }else{
 for(let i=0;i<=4;i++){
 stroke(i*256,0,3,H,'#353343a8');stroke(0,i*256,1024,3,'#353343a8')
 stroke(0,i*256+3,1024,2,'#ffd99e9e')
 }}
 function fault(x,y,a,k){
 for(let i=0;i<k;i++){
 let angle=a+(rnd()-.5)*1.95,u=x+cos(angle)*(5+rnd()*14),v=y+sin(angle)*(5+rnd()*14)
 g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
 g.lineWidth=1+rnd()*3;g.strokeStyle='#25263a99';g.stroke()
 stroke(u,v,2,2,'#ebcd9d')
 if(rnd()<.08&&k>9)fault(u,v,angle+1.3,7)
 x=u;y=v}}
 for(let i=0;i<(yard?18:84);i++)fault(rnd()*1024,rnd()*H,rnd()*6,4+rnd()*18)
 for(let i=0;i<H*16;i++)stroke(rnd()*1024,rnd()*H,rnd()*4,rnd()*5,i%3?'#40364142':'#ffffff30')
 // Scattered aggregate and faded longitudinal brush strokes, independent from layout RNG.
 let rseed=9827;const r=()=>{rseed=(Math.imul(1664525,rseed)+1013904223)>>>0;return rseed/4294967296}
 if(!yard){
  for(let i=0;i<2200;i++){let x=r()*1024,y=r()*H;stroke(x,y,1+r()*3,2+r()*13,i%3?'#bdad9250':'#30333a4a')}
  for(let i=0;i<90;i++){let x=r()*1024,y=r()*H;g.beginPath();g.moveTo(x,y);g.lineTo(x+2+r()*7,y+6+r()*23);g.strokeStyle='#31382d55';g.lineWidth=.8+r()*1.7;g.stroke()}
  for(let i=0;i<420;i++){let y=r()*H,x=i%2?505+r()*14:73+r()*12;stroke(x,y,2+r()*5,2+r()*7,'#8a847377')}
 }
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.wrapT=map.wrapS=T.RepeatWrapping
 if(yard)map.repeat.set(2,4)
 let surface=new T.MeshLambertMaterial({map,side:T.DoubleSide})
 // Small pools left by the hailstorm. Sample the sky at the reflected viewing angle.
 surface.onBeforeCompile=s=>{
 s.uniforms.clouds={value:scene.userData.clouds}
 s.vertexShader='varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworld=position;')
 s.fragmentShader='varying vec3 world;uniform sampler2D clouds;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 eye=normalize(world-cameraPosition);
 vec2 v=vec2(atan(eye.z,-eye.x)*.159155-.064,asin(-eye.y)*.6175+.03);
 vec2 st=world.xz;
 float edge=sin(st.x*5.2+sin(st.y*3.))+sin(st.y*1.9+sin(st.x*2.))+sin(st.x*3.-st.y*3.)*.6+sin(st.x*31.+st.y*13.)*.148;
 float drift=5.2*(1.-cos((138.+st.y)*.04553033))*step(-138.,st.y);
 float shoulder=abs(st.x-drift);
 float bank=smoothstep(2.35,3.2,shoulder)*(1.-smoothstep(3.69,4.07,shoulder));
 float pool=sin(st.y*.78)+sin(st.y*.316+st.x*.67)+.25*edge;
 float wet=smoothstep(.78,1.12,pool)*bank*(.28+.41*pow(1.-abs(eye.y),3.));
 vec3 reflection=texture2D(clouds,v+vec2(0.,.002*sin(st.y*73.))).rgb;
 outgoingLight=mix(outgoingLight,reflection*.72+vec3(.048,.032,.021),wet);
 #include <opaque_fragment>`)
 }
 return surface
}
function jitter(i,j){
 let v=sin(i*397.36+j*74.1913)*8793.137;return v-Math.floor(v)
}
function noise(x,z){
 let i=Math.floor(x),j=Math.floor(z),a=ease(x-i),b=ease(z-j)
 return mix(mix(jitter(i,j),jitter(i+1,j),a),mix(jitter(i,j+1),jitter(i+1,j+1),a),b)
}
function ranges(){
 // Three concentric, independently ridged heightfields leave a continuous clear valley.
 for(let ring=0;ring<3;ring++){
 let g=new T.PlaneGeometry(1,1,500,42),p=g.attributes.position,colors=[],base=[65,127,196][ring]
 const shadow=new T.Color([0x2c575f,0x304877,0x576797][ring]),lit=new T.Color([0xa8ab5b,0x7c9c92,0xb7ccdb][ring])
 let positions=[]
 for(let j=0;j<=42;j++)for(let i=0;i<=500;i++){
 let a=i/500*PI*2,r=j/42,u=sin(a),v=cos(a)
 let x=u*(base+r*(ring?126:70)),z=v*(base+337+r*(ring?145:97))-235
 let h=0
 for(let k=0;k<6;k++){
 let scale=2**k
 h+=Math.pow(1-abs(2*noise((x*.012+ring*14)*scale,z*.011*scale)-1),1.65)/Math.pow(scale,1.06)}
 let ridge=Math.pow(sin(PI*r),1.63),peak=(ring===0?6:8+ring*11)*(.39+.85*h)
 let y=-2+ridge*peak*(.51+.52*noise(x*.009,z*.008))
 positions.push(V(x,y,z));p.setXYZ(j*501+i,x,y,z)
 }
 g.computeVertexNormals()
 for(let i=0;i<p.count;i++){
 let N=g.attributes.normal,point=positions[i],l=clamp(.32+1.12*(N.getZ(i)-N.getX(i))+.28*noise(point.x*.25,point.z*.28)+.2*sin(point.x*.23+point.y*.33))
 let c=shadow.clone().lerp(lit,l)
 if(ring===2&&point.y>29)c.lerp(new T.Color(0xffdfc4),clamp((point.y-29)*.088))
 c.lerp(new T.Color(0xa2bdde),[.1,.18,.32][ring])
 colors.push(c.r,c.g,c.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let hillside=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})
 let ink=surface(ring?0:2,0xffffff).map
 hillside.onBeforeCompile=s=>{
 s.uniforms.rock={value:ink}
 s.vertexShader='varying vec3 hill;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhill=position;')
 s.fragmentShader='varying vec3 hill;uniform sampler2D rock;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 p=hill.xz+vec2(hill.y*.46,-hill.y*.78);
 vec2 n=texture2D(rock,p*.048).rg;
 float detail=sin(hill.y*1.4+p.x*.4+sin(p.y*.7)*1.2+n.x*12.)*.041;
 float band=sin(p.x*.61+p.y*.56+sin(hill.y*.52)+n.y*6.);
 // Fine irregular brush contours follow the terrain, not the screen.
 vec2 brush=p*vec2(.13,.21)+vec2(hill.y*.17);float fleck=texture2D(rock,brush).r;
 float strata=smoothstep(.35,.68,n.x)*.09+smoothstep(.59,.72,fleck)*.035;
 outgoingLight*=.865+detail+.70*n.y+.022*band+strata;
 #include <opaque_fragment>`)
 }
 let m=mesh(scene,g,hillside,0,0,0);m.castShadow=false
 }
}

// Each tuft has curved stems and branching seed heads. The crowns are arranged around real forked trunks.
function brushes(leaves,flowers=false){
 let c=document.createElement('canvas');c.width=c.height=256
 let g=c.getContext('2d')
 if(leaves){
 for(let k=0;k<46;k++){
 let a=rnd()*6.28,r=Math.sqrt(rnd())*86,x=128+cos(a)*r,y=129+sin(a)*r
 for(let j=0;j<88;j++){
 let X=x+(rnd()-.5)*53,Y=y+(rnd()-.5)*53
 g.fillStyle=['#293e4c','#344c43','#436141','#637b3e','#96a449','#c9bd59'][Math.floor(clamp(.25+(y-Y)*.009+(128-y)*.003+(148-X)*.0019+rnd()*.36,0,.99)*6)]
 g.beginPath();g.ellipse(X,Y,3+rnd()*8,3+rnd()*4,-.45,0,PI*2);g.fill()
 }
 }
 }else{
 for(let k=0;k<85;k++){
 let x=17+rnd()*195,y=47+rnd()*137,u=x+(rnd()-.33)*70
 let f=g.createLinearGradient(x,255,u,y)
 f.addColorStop(0,'#324843');f.addColorStop(.5,k%2?'#768431':'#9a9f3b');f.addColorStop(1,k%3?'#ebce65':'#ffe296')
 g.fillStyle=f;g.beginPath();g.moveTo(x-4,256);g.quadraticCurveTo(x-4,y+28,u,y);g.quadraticCurveTo(x+4,y+43,x+4,256);g.fill()
 if(k%11===0){
 g.strokeStyle='#dbbe6a';g.lineWidth=1.7;g.beginPath();g.moveTo(x,240);g.lineTo(u,y);g.lineTo(u+15,y-35);g.stroke()
 for(let b=0;b<15;b++){g.fillStyle=b%2?'#ffe5ae':'#fff9da'
 g.beginPath();g.ellipse(u+b*.99+(b%2)*3,y-2.3*b,2,4,.38,0,6.3);g.fill()}
 }
 }
 if(flowers)for(let j=0;j<38;j++){
 let x=12+rnd()*224,y=50+rnd()*129;g.fillStyle='#fff8df'
 for(let k=0;k<6;k++){let a=k*PI/3;g.beginPath();g.ellipse(x+cos(a)*4,y+sin(a)*3,3,2,a,0,7);g.fill()}
 g.fillStyle='#ec982f';g.fillRect(x-2,y-2,4,4)}
 }
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let m=new T.MeshBasicMaterial({map,alphaTest:.59,side:T.DoubleSide,vertexColors:true})
 if(!leaves)m.onBeforeCompile=s=>{
 s.uniforms.wind=scene.userData.breeze
 s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=uv.y*uv.y*(.11*sin(position.x*.56+position.z*.81+wind)+.057*sin(position.z*1.71+wind*.75));')}
 let pts=[],uv=[],col=[]
 return {dab(x,y,z,w,h,a,c){
 for(let [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
 pts.push(x+cos(a)*(u-.5)*w,y+v*h,z+sin(a)*(u-.5)*w);uv.push(u,v)
 col.push(c.r,c.g,c.b)}
 },finish(){
 let g=new T.BufferGeometry()
 for(let [k,d,size] of [['position',pts,3],['uv',uv,2],['color',col,3]])g.setAttribute(k,new T.Float32BufferAttribute(d,size))
 let obj=mesh(scene,g,m,0,0,0);obj.castShadow=leaves
 }}
}
function summer(){
 scene.userData.breeze={value:0}
 const crown=brushes(true),meadow=brushes(false),daisy=brushes(false,true),bark=surface(3,0x776b50,1,3)
 for(let i=0;i<144;i++){
 let z=rnd()*372-307,x=route(-z)+(rnd()<.5?-1:1)*(17+rnd()*75)
 if(x>0&&x<36&&z<-157&&z>-232||noise(x*.044,z*.035)<.33)continue
 let h=3+rnd()*8
 cylinder(land,bark,x,h*.32,z,h*.022,h*.66,12)
 if(abs(x)<30)obstacles.push([x-.4,x+.4,z-.4,z+.4])
 let dead=i%5===1||i%11===3,spread=.6+1.25*rnd()
 for(let j=0;j<7;j++){
 let a=2.39*j,u=x+cos(a)*h*.165,v=z+sin(a)*h*.165,y=h*(.53+j*.053)
 rod(land,bark,[x,h*.31,z],[u,y,v],h*.012,8)
 for(let sign of [-1,1]){
 let tip=[u+sign*h*.096,y+h*(.08+rnd()*.13),v+h*.074]
 rod(land,bark,[u,y,v],tip,h*.006,7)
 if(dead)rod(land,leather,tip,[tip[0]+.24,tip[1]+.45,tip[2]-.39],.019,4)
 }
 if(!dead)for(let k=0;k<3;k++)crown.dab(u,y-h*.19,v,h*(.24+.21*spread),h*(.26+.22*rnd()),a+k*PI/3,new T.Color(i%4===0?0xf4bb7a:0xfffddd).multiplyScalar(.4+j*.105))
 }
 }
 for(let i=0;i<(touch?12400:24300);i++){
 let z=rnd()*312-263,side=rnd()<.5?-1:1,dist=4.95+Math.pow(rnd(),1.83)*48,x=route(-z)+side*dist
 if(abs(x)<6.38&&z> -5.75&&z<13)continue
 if(x>2&&x<25.5&&z<-172.6&&z>-215.6)continue
 let n=noise(x*.18,z*.15),h=(.37+rnd()*.69)*(.51+.87*n)*(.63+.37*ease((dist-4.43)/.73))
 let color=new T.Color(0x94c29a).lerp(new T.Color(0xfff3dc),clamp(n*1.25)).multiplyScalar(.71+.39*rnd())
 let field=rnd()<.11&&dist<11?daisy:meadow
 field.dab(x,-.066,z,1.13+rnd()*.88,h,rnd()*PI,color)
 }
 for(let i=0;i<280;i++){
 let z=-172.8-rnd()*40,x=24.68+rnd()*1.64
 if(i%2){x=5.3+rnd()*18;z=-199.46+rnd()*1.2;if(x>10&&x<15.6)continue}
 meadow.dab(x,0,z,.64,.15+rnd()*.57,rnd()*PI,new T.Color(.78,.71,.65))
 }
 for(let i=0;i<33;i++){
 let z=-i*9.7,x=route(-z)-4.81
 box(land,cream,x,.32,z,.12,.7,.12);box(land,rust,x,.52,z,.127,.14,.127)
 }
 for(let i=0;i<72;i++){
 let z=-68-i*1.38,x=route(-z)+7.35
 if(z<-154)break
 box(land,wood,x,.52,z,.126,1.13,.126).rotation.x=.14*sin(i*7)
 if(i%12>1)for(let y of [.4,.89])rod(land,wood,[x,y,z],[route(-z-1.38)+7.35,y,z+1.38],.042,5)
 obstacles.push([x-.31,x+.31,z-.31,z+.31])
 }
 for(let i=0;i<23;i++){
 let z=-9-i*6.5+3*sin(i*7),x=route(-z)+(i%5<3?1:-1)*(8.5+11*rnd())
 let y=.45+rnd()*1.28
 rod(land,leather,[x,0,z],[x+.24,y,z],.135)
 rod(land,wood,[x+.22,y-.06,z],[x+.27,y+.25,z+.04],.056)
 rod(land,leather,[x+.38,.12,z],[x+2.42,.13,z+.66],.115)
 obstacles.push([x-.38,x+.53,z-.4,z+.4])
 }
 crown.finish();meadow.finish();daisy.finish()
}

