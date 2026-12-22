const T=THREE,$=id=>document.getElementById(id),V=(...p)=>new T.Vector3(...p),PI=Math.PI,{sin,cos,abs,min,max}=Math
let seed=277;function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const clamp=(n,a=0,b=1)=>max(a,min(n,b)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>clamp(t)**2*(3-2*clamp(t))
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.025,800)
scene.background=new T.Color(0xbad3df);scene.fog=new T.FogExp2(0x94b3d7,.0054)
const sun=new T.DirectionalLight(0xffe5bb,2.28),hemi=new T.HemisphereLight(0xfff8ee,0xa6a7d1,1.42)
scene.add(sun,hemi,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:.5,far:135});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00016;sun.shadow.normalBias=.014
function resize(){let w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,2560/w,1600/h));renderer.setSize(w,h,false)}
window.addEventListener('resize',resize);resize()
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
let mats=new Map()
function mat(c){if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));return mats.get(c)}
function mesh(p,g,c,x,y,z){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);p.add(m);m.castShadow=m.receiveShadow=true;return m}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12)
function box(p,c,x,y,z,w,h,d){let m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m}
function oval(p,c,x,y,z,w,h,d){let m=mesh(p,ball,c,x,y,z);m.scale.set(w,h,d);return m}
function cylinder(p,c,x,y,z,r,h,n=16){return mesh(p,new T.CylinderGeometry(r,r,h,n),c,x,y,z)}
function ring(p,c,x,y,z,r,w){return mesh(p,new T.TorusGeometry(r,w,10,48),c,x,y,z)}
function rod(p,c,a,b,r,n=9){let A=V(...a),B=V(...b),mid=A.clone().lerp(B,.5),m=cylinder(p,c,...mid.toArray(),r,A.distanceTo(B),n);m.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return m}
function link(m,A,B){m.position.copy(A).lerp(B,.5);m.scale.y=A.distanceTo(B);m.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize())}
function textMat(str,bg,fg,size=60,w=512,h=128){
 let c=document.createElement('canvas');c.width=w;c.height=h;let a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,w,h);a.fillStyle=fg;a.font='bold '+size+'px "Microsoft Yahei",sans-serif';a.textAlign='center';a.textBaseline='middle';a.fillText(str,w/2,h/2,w*.94)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
}
function label(p,s,x,y,z,w,h,b='#194644',f='#ffedba',size=65){let m=mesh(p,new T.PlaneGeometry(w,h),textMat(s,b,f,size),x,y,z);m.castShadow=false;return m}
function surface(i,col,rx=1,ry=1){
 let b=$('tex'),c=document.createElement('canvas');c.width=c.height=768;c.getContext('2d').drawImage(b,(i%2)*b.width/2+5,Math.floor(i/2)*b.height/2+5,b.width/2-10,b.height/2-10,0,0,768,768)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8
 return new T.MeshLambertMaterial({map:t,color:col,side:T.DoubleSide})
}
function batch(g){
 g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert(),data=new Map(),remove=[]
 g.traverse(m=>{if(!m.isMesh||m.material.transparent)return
 let d=data.get(m.material);if(!d){d={p:[],n:[],uv:[]};data.set(m.material,d)}
 let t=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),nt=new T.Matrix3().getNormalMatrix(t),v=V(),{position:p,normal:n,uv:u}=m.geometry.attributes,idx=m.geometry.index
 for(let i=0;i<(idx?idx.count:p.count);i++){let j=idx?idx.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(t);d.p.push(v.x,v.y,v.z);v.fromBufferAttribute(n,j).applyNormalMatrix(nt);d.n.push(v.x,v.y,v.z);d.uv.push(u?u.getX(j):0,u?u.getY(j):0)}
 remove.push(m)})
 remove.forEach(m=>m.removeFromParent())
 data.forEach((d,c)=>{let b=new T.BufferGeometry();for(let [k,t,n] of [['position',d.p,3],['normal',d.n,3],['uv',d.uv,2]])b.setAttribute(k,new T.Float32BufferAttribute(t,n));mesh(g,b,c,0,0,0)})
}
const cream=surface(1,0xfff5db),rust=surface(1,0xc25134),wood=surface(3,0xd4b18e),gold=surface(1,0xffdc7e),petrol=surface(1,0x416461),black=0x212936,leather=0x533832,chrome=0xb3ad99
const land=group(scene),wagon=group(scene),inside=group(wagon),shell=group(wagon),outside=group(wagon),view=group(wagon)
const route=d=>d<138?5.2*(1-cos((138-d)*PI/69)):0
const stationZ=-199, obstacles=[]
function wall(p,c,x,y,z,w,h,d){box(p,c,x,y,z,w,h,d);obstacles.push([x-w/2-.27,x+w/2+.27,z-d/2-.27,z+d/2+.27])}
function landscape(){
 // Cylindrical wrap with an overlapped seam behind the driver.
 const src=$('sky'),dome=document.createElement('canvas')
 dome.width=4096;dome.height=1024
 const ctx=dome.getContext('2d')
 for(let i=0;i<4096;i++){
 let a=i/4096,theta=a*2*PI,u=a*.85
 let y=1024*(.10*sin(theta+.3)+.07*sin(theta*3+2)+.043*cos(theta*5))
 let draw=(v,alpha)=>{ctx.globalAlpha=alpha;ctx.drawImage(src,v*(src.naturalWidth-1),0,1,src.naturalHeight,i,y-240,1,1490)}
 draw(u,1);if(u<.15)draw(u+.85,1-ease(u/.15))
 }
 const skyTex=new T.CanvasTexture(dome);skyTex.colorSpace=T.SRGBColorSpace;skyTex.wrapS=T.RepeatWrapping;skyTex.needsUpdate=true
 let geo=new T.SphereGeometry(510,80,48),uv=geo.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+.018,clamp((uv.getY(i)-.5)*2.49+.236))
 let sky=mesh(scene,geo,new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}),0,0,0);sky.castShadow=sky.receiveShadow=false;scene.userData.sky=sky;scene.userData.clouds=skyTex
 let grass=box(land,surface(2,0xdfd492,73,88),0,-.154,-125,500,.27,600);grass.castShadow=false
 const asphalt=pavement(false),rock=pavement(true)
 for(let d=-177;d<401;d+=3){
 let x=route(d),x2=route(d+3),mx=(x+x2)/2,ang=-Math.atan2(x2-x,3),len=Math.hypot(3,x2-x)
 function strip(c,y,w,l,offset){
 let verts=[]
 for(let at of [d,d+Math.min(3,l*3/len)]){
 let theta=-Math.atan2(route(at+1)-route(at-1),2)
 for(let shift of [-w*.5,w*.5])verts.push(route(at)+(offset+shift)*cos(theta),y+.01,-at-(offset+shift)*sin(theta))}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute([0,d/30,1,d/30,0,(d+3)/30,1,(d+3)/30],2));g.setIndex([0,1,2,1,3,2]);g.computeVertexNormals();mesh(land,g,c,0,0,0)}
 strip(asphalt,.008,8.94,len+.18,0)
 }
 box(land,rock,14,-.044,-194,23,.11,43)
 for(let d=-24;d<380;d+=28){
 let x=route(d)-6,nx=route(d+28)-6
 obstacles.push([x-.35,x+.35,-d-.35,-d+.35])
 cylinder(land,wood,x,3.9,-d,.115,7.8,12)
 for(let y of [1,1.23,5.62,6.24,7.04])cylinder(land,black,x,y,-d,.124,.055)
 for(let i of [-1,1])rod(land,trim,[x,6.52,-d],[x+.86*i,7.33,-d],.033)
 box(land,black,x,1.6,-d,.24,.34,.244)
 box(land,cream,x,1.66,-d,.247,.155,.25)
 if(d%56===4){box(land,petrol,x-.36,6.19,-d,.4,.75,.37)
 for(let i=0;i<8;i++)box(land,trim,x-.52+i*.046,6.19,-d+.217,.019,.63,.066)}
 box(land,leather,x,7.35,-d,2.6,.13,.15)
 for(let j of [-1,0,1]){
 cylinder(land,black,x+j,7.49,-d,.052,.24,8);for(let k=0;k<3;k++)cylinder(land,petrol,x+j,7.47+k*.06,-d,.089,.037,8)
 for(let k=0;k<12;k++){let pt=t=>[mix(x,nx,t)+j,7.57-1.04*sin(t*PI),-d-t*28];rod(land,black,pt(k/12),pt((k+1)/12),.019,5)}
 }
 }
 ranges();summer();batch(land)
}
