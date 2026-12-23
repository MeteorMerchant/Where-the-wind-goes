/* Original character mesh. Metres in the vehicle's coordinate system, forward = -Z.
   All sculpted facial features and hair locks are real geometry, with a shared studio preview. */
const gaze=group(pilot,-.41,1.257,.006),eyes=[]
const complexion=0xf0beaa, darkHair=0x292633, jacket=0xa84237, cuffRed=0x7d302e
const smooth=(a,b,t)=>mix(a,b,ease(t))
function sculpt(parent,rows,n,material,shape){
 const p=[],idx=[],cols=[],c0=new T.Color()
 for(let j=0;j<rows.length;j++){
  const [y,w,d,z]=rows[j]
  for(let i=0;i<=n;i++){
   const a=i/n*PI*2
   let q=shape?shape(y,w*sin(a),z-d*cos(a),a):[w*sin(a),y,z-d*cos(a)]
   p.push(...q.slice(0,3))
   if(q.length>3){c0.set(q[3]);cols.push(c0.r,c0.g,c0.b)}
   if(j&&i){let k=j*(n+1)+i;idx.push(k-n-2,k-1,k,k,k-n-1,k-n-2)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 if(cols.length)geo.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 // Average the two sides of the longitude seam.
 let norms=geo.attributes.normal
 for(let j=0;j<rows.length;j++){let k=j*(n+1),a=V().fromBufferAttribute(norms,k).add(V().fromBufferAttribute(norms,k+n)).normalize();norms.setXYZ(k,a.x,a.y,a.z);norms.setXYZ(k+n,a.x,a.y,a.z)}
 return mesh(parent,geo,material,0,0,0)
}
function interp(rows,j,k,t){
 let a=rows[max(0,j-1)][k],b=rows[j][k],c=rows[j+1][k],d=rows[min(rows.length-1,j+2)][k];return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)
}
function dense(rows,step=5){
 let out=[]
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<step;i++){
  let t=i/step,a=rows[j],b=rows[j+1]
  out.push(a.map((v,k)=>k===0?mix(v,b[k],t):interp(rows,j,k,t)))
 }
 return [...out,rows.at(-1)]
}
function strand(parent,color,points,width,depth=width*.6,tip=.06){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),n=24,m=12,p=[],idx=[]
 for(let j=0;j<=n;j++){
  let t=j/n,mid=path.getPoint(t),tangent=path.getTangent(t).normalize(),axis=V(0,0,1).cross(tangent).normalize()
  if(axis.lengthSq()<.05)axis=V(1,0,0)
  let side=tangent.clone().cross(axis).normalize(),scale=mix(1,tip,t**1.4)*mix(.68,1,ease(t*8))
  for(let i=0;i<=m;i++){
   let a=i/m*2*PI,q=mid.clone().addScaledVector(axis,cos(a)*width*scale).addScaledVector(side,sin(a)*depth*scale)
   p.push(...q.toArray())
   if(j&&i){let k=j*(m+1)+i;idx.push(k-m-2,k-1,k,k,k-m-1,k-m-2)}
  }
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals()
 return mesh(parent,geo,color,0,0,0)
}
const faceRings=[[-.109,.012,.018,-.032],[-.101,.038,.041,-.023],[-.089,.049,.057,-.012],[-.071,.065,.072,-.004],[-.044,.079,.081,0],[-.017,.081,.083,.004],[.014,.080,.082,.005],[.046,.076,.078,.006],[.075,.063,.063,.009],[.099,.042,.042,.011],[.114,.003,.004,.012]]
function ringAt(y){
 let j=faceRings.findIndex(p=>p[0]>=y)
 if(j<=0)return faceRings[0]
 let a=faceRings[j-1],b=faceRings[j],t=(y-a[0])/(b[0]-a[0])
 return a.map((v,k)=>k===0?y:interp(faceRings,j-1,k,t))
}
function gauss(x,y,px,py,wx,wy){return Math.exp(-(((x-px)/wx)**2+((y-py)/wy)**2))}
function facialRelief(x,y){
 return -.010*gauss(x,y,0,-.032,.016,.039)-.010*gauss(x,y,0,-.052,.015,.014)
 -.004*gauss(abs(x),y,.015,-.057,.009,.009)-.006*gauss(abs(x),y,.044,-.05,.027,.023)
 +.004*gauss(abs(x),y,.035,-.021,.024,.014)-.005*gauss(x,y,0,-.075,.025,.012)
}
function faceZ(x,y){let [,w,d,z]=ringAt(y);return z-d*Math.sqrt(max(.01,1-(x/w)**2))+facialRelief(x,y)}
function faceLine(color,path,r){
 return strand(gaze,color,path.map(([x,y])=>[x,y,faceZ(x,y)-r*.85]),r,r*.46,.58)
}
function drawEye(s){
 let x=s*.034,y=-.024,e=group(gaze,x,y,faceZ(x,y)-.0022);eyes.push(e);e.name='blink'
 const cv=document.createElement('canvas');cv.width=320;cv.height=160;let c=cv.getContext('2d')
 c.translate(160,80);c.scale(s,1)
 c.beginPath();c.moveTo(-145,8);c.bezierCurveTo(-77,-65,62,-83,148,-4);c.bezierCurveTo(81,66,-75,58,-145,8);c.closePath();c.clip()
 let grad=c.createLinearGradient(0,-65,0,62);grad.addColorStop(0,'#998b94');grad.addColorStop(.42,'#fff0de');grad.addColorStop(1,'#e9d6c7');c.fillStyle=grad;c.fillRect(-160,-80,320,160)
 const ix=-10,iy=1
 let iris=c.createRadialGradient(ix,iy,8,ix,iy,61);iris.addColorStop(0,'#302d38');iris.addColorStop(.35,'#5d5546');iris.addColorStop(.76,'#9b8769');iris.addColorStop(1,'#382d2c')
 c.fillStyle=iris;c.beginPath();c.ellipse(ix,iy,64,67,0,0,PI*2);c.fill()
 for(let k=0;k<46;k++){let a=k*2*PI/46;c.strokeStyle=k%3?'#d5b18066':'#302a3277';c.lineWidth=2;c.beginPath();c.moveTo(ix+cos(a)*32,iy+sin(a)*35);c.lineTo(ix+cos(a)*57,iy+sin(a)*61);c.stroke()}
 c.fillStyle='#272532';c.beginPath();c.ellipse(ix,iy-4,28,43,0,0,PI*2);c.fill()
 c.fillStyle='#fff9ea';c.beginPath();c.ellipse(ix-21,iy-22,13,10,-.4,0,PI*2);c.fill();c.beginPath();c.ellipse(ix+22,iy+27,5,4,0,0,PI*2);c.fill()
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 let pos=[],uv=[],idx=[],nx=16,ny=12
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  let u=i/nx,v=j/ny,dx=(u-.5)*.047,dy=(v-.5)*.027
  pos.push(dx,dy,faceZ(x+dx,y+dy)-e.position.z-.003);uv.push(u,v)
  if(i&&j){let k=j*(nx+1)+i;idx.push(k-nx-2,k,k-nx-1,k-nx-2,k-1,k)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 let m=mesh(e,g,new T.MeshLambertMaterial({map:tex,transparent:true,alphaTest:.12,side:T.DoubleSide}),0,0,0);m.castShadow=false
 let lids=[[-.021,0],[-.014,.007],[0,.009],[.014,.008],[.023,.002]]
 strand(e,0x3b3034,lids.map(([dx,dy])=>[s*dx,dy,faceZ(x+s*dx,y+dy)-e.position.z-.004]),.0018,.0011,.55)
 strand(e,0xb16f61,[[-.021,0],[-.012,-.006],[.006,-.008],[.021,.001]].map(([dx,dy])=>[s*dx,dy,faceZ(x+s*dx,y+dy)-e.position.z-.0035]),.00095,.0007,.55)
 faceLine(0x634a43,[[s*.014,.004],[s*.025,.010],[s*.040,.012],[s*.055,.008]],.00155)
}
function characterHead(){
 let skinMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 sculpt(gaze,dense(faceRings,11),112,skinMat,(y,x,z,a)=>{
  let f=max(0,cos(a))**5
  let base=new T.Color(complexion),blush=new T.Color(0xd78578),shade=new T.Color(0xb97a68)
  base.lerp(blush,f*(.44*gauss(abs(x),y,.047,-.047,.026,.019)+.3*gauss(x,y,0,-.053,.015,.015)))
  base.lerp(shade,f*.29*gauss(abs(x),y,.035,-.011,.026,.012))
  base.lerp(new T.Color(0xa96c61),f*.24*gauss(abs(x),y,.011,-.058,.006,.0048))
  let lipShape=Math.exp(-((x/.016)**4))
  base.lerp(new T.Color(0xc07c78),f*.35*lipShape*Math.exp(-(((y+.078)/.006)**2)))
  base.lerp(new T.Color(0x8e5756),f*.15*lipShape*Math.exp(-(((y+.078-.0015*cos(x*110))/.0018)**2)))
  return [x,y,z+facialRelief(x,y)*f,base.getHex()]
 })
 for(let s of [-1,1]){
  let ear=oval(gaze,complexion,s*.077,-.044,.009,.014,.024,.015);ear.rotation.z=-s*.16
  oval(gaze,0xc28775,s*.083,-.045,.004,.008,.016,.009)
  oval(gaze,complexion,s*.086,-.049,-.001,.005,.012,.006)
  oval(gaze,0xbf9c68,s*.083,-.064,.001,.0038,.004,.004)
  drawEye(s)
 }
 // One continuous, conforming mouth surface; the closed lip seam is part of its painted material.
 let mouthCanvas=document.createElement('canvas');mouthCanvas.width=256;mouthCanvas.height=96;let mc=mouthCanvas.getContext('2d')
 mc.beginPath();mc.moveTo(20,45);mc.bezierCurveTo(70,33,88,23,115,34);mc.quadraticCurveTo(127,40,141,34);mc.bezierCurveTo(174,24,204,36,236,43);mc.bezierCurveTo(194,62,165,69,128,69);mc.bezierCurveTo(84,68,57,60,20,45);mc.closePath()
 let lipGrad=mc.createLinearGradient(0,22,0,72);lipGrad.addColorStop(0,'#bc847c');lipGrad.addColorStop(.48,'#bd8279');lipGrad.addColorStop(.55,'#d99b90');lipGrad.addColorStop(1,'#d29388');mc.fillStyle=lipGrad;mc.fill()
 mc.beginPath();mc.moveTo(26,45);mc.bezierCurveTo(78,46,99,41,128,46);mc.bezierCurveTo(163,43,196,47,230,43);mc.lineWidth=5;mc.lineCap='round';mc.strokeStyle='#965f5c';mc.stroke()
 let mouthTex=new T.CanvasTexture(mouthCanvas);mouthTex.colorSpace=T.SRGBColorSpace
 let mp=[],mu=[],mi=[]
 for(let j=0;j<=12;j++)for(let i=0;i<=24;i++){
  let u=i/24,v=j/12,x=(u-.5)*.037,y=-.078+(v-.5)*.013
  mp.push(x,y,faceZ(x,y)-.0024);mu.push(u,v);if(i&&j){let k=j*25+i;mi.push(k-26,k,k-25,k-26,k-1,k)}
 }
 let mg=new T.BufferGeometry();mg.setAttribute('position',new T.Float32BufferAttribute(mp,3));mg.setAttribute('uv',new T.Float32BufferAttribute(mu,2));mg.setIndex(mi);mg.computeVertexNormals();let mm=mesh(gaze,mg,new T.MeshLambertMaterial({map:mouthTex,transparent:true,alphaTest:.08,side:T.DoubleSide}),0,0,0);mm.castShadow=false
 // Continuous fitted hair cap, with asymmetrical hairline and layered sculpted ribbons.
 let p=[],idx=[],n=72,rows=30
 for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
  let a=i/n*PI*2,end=1.39+.83*(1-cos(a))/2+.73*sin(a)**2+.10*sin(a),t=j/rows*end
  p.push(.091*sin(t)*sin(a),.026+.108*cos(t),.012-.092*sin(t)*cos(a))
  if(j&&i){let k=j*(n+1)+i;idx.push(k-n-2,k,k-1,k,k-n-2,k-n-1)}
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(gaze,geo,darkHair,0,0,0)
 let colors=[0x322c3a,0x3a303c,0x443542,0x302a37,0x382d3b]
 for(let k=0;k<11;k++){
  let x=-.073+k*.014,side=Math.sign(x)||1
  strand(gaze,colors[k%5],[[.028,.126,.012],[x*.44+.012,.108,-.058],[x*.86,.063,-.086+abs(x)*.30],[x-.010,.013+.017*cos(k*.66),-.090+abs(x)*.40]],.019,.010,.008)
 }
 for(let s of [-1,1])for(let i=0;i<5;i++){
  let x=.078+.004*i
  strand(gaze,colors[(i+2)%5],[[s*.038,.12,.018],[s*x,.052,-.021+i*.018],[s*(x+.002),-.045,-.014+i*.019],[s*(.102+i*.003),-.122-.008*i,.026+i*.02]],.014,.009,.012)
 }
 // Ponytail with offsets per lock, no geometrical dependence on the face.
 let pony=group(gaze,.006,.026,.094);pony.name='ponytail'
 oval(pony,0xa24736,.014,-.01,.029,.037,.025,.033)
 for(let i=0;i<10;i++){
  let a=i*2*PI/10
  strand(pony,colors[i%5],[[.012+cos(a)*.018,.016+sin(a)*.014,.021],[.037+cos(a)*.027,-.02+sin(a)*.018,.072],[.041+cos(a)*.024,-.105+sin(a)*.018,.103],[.095+cos(a)*.019,-.178,.095],[.123,-.214+sin(a)*.008,.071]],.017,.013,.009)
 }
 for(let k=0;k<2;k++)strand(gaze,0xb7a075,[[.052,.06+k*.007,-.062],[.072,.065+k*.007,-.046]],.0018,.0013,.8)
 strand(gaze,0x3f303b,[[.025,.131,.004],[.008,.148,.01],[-.018,.155,.001],[-.028,.147,-.006]],.003,.002,.02)
}
function driver(){
 let body=group(pilot,-.41,0,.08)
 sculpt(body,dense([[.702,.11,.083,.008],[.79,.115,.093,.01],[.90,.119,.096,-.014],[.98,.137,.091,-.02],[1.05,.151,.079,-.016],[1.09,.12,.065,-.018],[1.119,.048,.042,-.025]],5),48,jacket)
 sculpt(body,dense([[1.086,.042,.038,-.039],[1.144,.035,.034,-.056],[1.224,.036,.033,-.071]],8),40,complexion)
 sculpt(body,dense([[.82,.018,.009,-.108],[.96,.047,.014,-.12],[1.055,.064,.023,-.1],[1.112,.043,.033,-.053]],5),32,0xe2cfb3)
 for(let s of [-1,1]){
  // overlapping collar, seams, pocket flaps and sleeves
  strand(body,cuffRed,[[s*.049,1.115,-.05],[s*.079,1.063,-.111],[s*.032,.975,-.125],[s*.016,.88,-.115]],.025,.012,.31)
  strand(body,0xb95b47,[[s*.044,1.108,-.068],[s*.074,1.056,-.13],[s*.025,.974,-.139],[s*.01,.831,-.119]],.004,.002,.65)
  strand(body,jacket,[[s*.116,1.058,-.014],[s*.155,1.024,-.05],[s*.183,.959,-.098],[s*.219,.859,-.149]],.047,.042,.83)
  strand(body,0xc1634e,[[s*.092,1.075,-.043],[s*.13,1.06,-.064],[s*.156,1.018,-.09]],.003,.0018,.7)
  box(body,cuffRed,s*.082,.938,-.098,.060,.052,.017).rotation.y=-s*.28
  box(body,0xb9634c,s*.082,.958,-.112,.061,.013,.009).rotation.y=-s*.28
  oval(body,0xc2a17a,s*.082,.951,-.119,.004,.004,.002)
  for(let j=0;j<5;j++)oval(body,0xb89874,s*.013,.872+j*.038,-.124,.003,.003,.002)
 }
 characterHead()
 batch(body)
 // Preserve separate eyes/hair so they can animate and the face retains its vertex colors.
}

// A separate scene for inspecting the actual in-game mesh, with no extra WebGL context.
let studioOpen=false,studioScene,studioCam,studioModel,studioAngle=PI-.22,studioTilt=.04,studioClose=true,studioDrag=null
function openStudio(){
 if(studioOpen||!studioScene&&$('start').disabled)return
 if(!studioScene){
  studioScene=new T.Scene();studioScene.background=new T.Color(0x41525b)
  studioModel=pilot.clone(true);studioModel.visible=true;studioModel.position.copy(gaze.position).multiplyScalar(-1)
  studioModel.children[0].rotation.set(0,0,0);studioScene.add(studioModel)
  for(let {dir,sleeve,cuff,hand} of arms){
   let upper=V(-.41+dir*.219,.865,-.071),end=V(-.41+dir*.156,.735,-.214)
   let a=sleeve.clone(),b=cuff.clone(),h=hand.clone()
   h.position.copy(end);h.rotation.set(-1.2,dir*.25,dir*.26,'XZY')
   let wrist=V(.004*dir,-.021,.086).applyQuaternion(h.quaternion).add(h.position)
   link(a,upper,wrist);link(b,wrist.clone().lerp(upper,.17),wrist);studioModel.add(a,b,h)
  }
  studioCam=new T.PerspectiveCamera(32,1,.015,10)
  studioScene.add(new T.HemisphereLight(0xffe6ca,0xb0b6d0,2.2))
  for(let [x,y,z,c,n] of [[-1,2,-2,0xffe7d8,1.7],[1,.4,-1,0xcedeff,.85],[1,1,2,0xffc49c,2.2]]){
   let light=new T.DirectionalLight(c,n);light.position.set(x,y,z);studioScene.add(light)
  }
 }
 if($('dialog').open)$('dialog').close();studioOpen=true;studioAngle=PI-.22;studioTilt=.04;studioClose=true;keys={};releasePad()
 document.body.classList.add('studio');updateAudio();$('studioPanel').hidden=false
}
function closeStudio(){studioOpen=false;studioDrag=null;document.body.classList.remove('studio');$('studioPanel').hidden=true}
function paintStudio(ms){
 let target=V(0,studioClose?.005:-.18,0),r=studioClose?.79:1.47
 studioCam.aspect=innerWidth/innerHeight;studioCam.updateProjectionMatrix()
 if(studioCam.aspect<.8)r*=1.35
 studioCam.position.copy(target).add(V(sin(studioAngle)*cos(studioTilt),sin(studioTilt),cos(studioAngle)*cos(studioTilt)).multiplyScalar(r))
 studioCam.lookAt(target)
 studioModel.traverse(o=>{if(o.name==='blink')o.scale.y=.1+.9*ease(abs(ms/1000%5-2.5)/.13);if(o.name==='ponytail')o.rotation.z=.025*sin(ms*.0017)})
 renderer.setRenderTarget(null);renderer.render(studioScene,studioCam)
}
function studioInput(){
 $('studioOpen').onclick=$('coverStudio').onclick=openStudio
 $('studioExit').onclick=closeStudio
 $('studioZoom').onclick=()=>{studioClose=!studioClose;$('studioZoom').textContent=studioClose?'半身':'近看'}
 $('studioReset').onclick=()=>{studioAngle=PI-.22;studioTilt=.04}
 $('world').addEventListener('pointerdown',e=>{if(studioOpen){studioDrag=[e.clientX,e.clientY];$('world').setPointerCapture(e.pointerId);e.stopImmediatePropagation()}},true)
 $('world').addEventListener('pointermove',e=>{if(studioOpen){if(studioDrag){studioAngle-=(e.clientX-studioDrag[0])*.009;studioTilt=clamp(studioTilt+(e.clientY-studioDrag[1])*.009,-.38,.55);studioDrag=[e.clientX,e.clientY]}e.stopImmediatePropagation()}},true)
 for(let event of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(event,()=>studioDrag=null)
 window.addEventListener('keydown',e=>{if(studioOpen){if(e.key==='Escape')closeStudio();e.stopImmediatePropagation()}},true)
}
