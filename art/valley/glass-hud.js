/* Windscreen projection of the pre-collapse driving aid (DESIGN.md 6 and W-07). The image lies on the foot of the glass, in front of
   the bonnet and below the road, fixed to the car: it leaves the view when she turns her head, pillars and hands cover it.
   GH.set({...}) takes real readings; GH.on / key I switches it off. Drawn after the paint pass so small figures stay legible. */
const GH={on:true,data:{kmh:0,gear:1,litres:32,full:45,out:14,cabin:19,sky:'阴',storm:null,shelter:null},sig:'',ready:false,alert:0,sweep:1}
GH.set=o=>Object.assign(GH.data,o)
GH.faces=Promise.all(GH_FONTS.map(([n,w,u,b])=>{const f=new FontFace(n,'url(data:font/woff2;base64,'+b+')',{weight:String(w),unicodeRange:u});document.fonts.add(f);return f.load()})).then(()=>{GH.ready=true;GH.sig=''})
GH.GLASS={x0:-.655,x1:.150,y0:.981,y1:1.083,z:y=>-1.157+(y-1.084)*.479+.012} // the windscreen's own plane, 12 mm inside
function ghInit(){
 const G=GH.GLASS,c=GH.c=document.createElement('canvas');c.width=GH.w||2048;c.height=288;const m=GH.map=new T.CanvasTexture(c);m.colorSpace=T.NoColorSpace;m.anisotropy=8;m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter
 const g=new T.BufferGeometry(),q=[[G.x0,G.y0,0,0],[G.x1,G.y0,1,0],[G.x1,G.y1,1,1],[G.x0,G.y1,0,1]];g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(p=>[p[0],p[1],G.z(p[1])]),3));g.setAttribute('uv',new T.Float32BufferAttribute(q.flatMap(p=>[p[2],p[3]]),2));g.setIndex([0,1,2,0,2,3])
 GH.mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{t:{value:m},z:{value:null},res:{value:new T.Vector2()},gain:{value:1},film:{value:.6},sweep:{value:1}},
  vertexShader:'varying vec2 u;varying float d;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform sampler2D t,z;uniform vec2 res;uniform float gain,film,sweep;varying vec2 u;varying float d;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float s=.04*12000./(12000.-texture2D(z,gl_FragCoord.xy/res).r*(12000.-.04));if(s<d-.02)discard; // whatever is nearer than the glass covers it
   vec2 p=u*vec2(150.,21.);vec2 w=u+(vec2(n(p*1.7),n(p*1.7+40.))-.5)*vec2(.0011,.0075); // the hand that painted the world drew this too
   vec3 c=texture2D(t,w).rgb+texture2D(t,w+vec2(.0012,.030)).rgb*.10; // second reflection from the outer face
   c*=.90+.16*n(p*3.);c*=gain*smoothstep(sweep+.02,sweep-.02,u.x);
   float e=(n(p*.35)-.5)*.10,a=smoothstep(1.02,.62,u.y+e)*smoothstep(-.01,.055,u.x+e*.2)*smoothstep(1.,.90,u.x+e*.3)*film*(.88+.24*n(p*vec2(.12,1.4))); // darkened reflecting film, worn and streaky
   gl_FragColor=vec4(c+vec3(.030,.048,.070)*a,a);}`})
 GH.mesh=new T.Mesh(g,GH.mat);GH.mesh.frustumCulled=false;GH.mesh.matrixAutoUpdate=false;GH.scene=new T.Scene();GH.scene.matrixWorldAutoUpdate=false;GH.scene.add(GH.mesh)
}
function ghDraw(){
 const D=GH.data,s=JSON.stringify(D)+GH.alert;if(s===GH.sig)return;GH.sig=s
 const c=GH.c.getContext('2d'),on='#dcf2cf',low='#a9c7a6',amber='#ffc25a';c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,GH.c.width,288);c.lineCap=c.lineJoin='round';c.textBaseline='alphabetic'
 const ink=(k,b=10)=>{c.fillStyle=c.strokeStyle=k;c.shadowColor=k;c.shadowBlur=b},word=(s,x,y,z,k=on,w=500,al='left')=>{ink(k);c.textAlign=al;c.font=w+' '+z+'px GlassHUD,sans-serif';c.fillText(s,x,y);return c.measureText(s).width},line=(k,w,f)=>{ink(k);c.lineWidth=w;c.beginPath();f(c);c.stroke()}
 const B=196 // one baseline for all figures
 // speed first and largest, gear beside it
 let x=70;x+=word(String(Math.round(D.kmh)),x,B,186,on,700)+20;word('公里/时',x,B,46,low);
 line(on,6,c=>c.roundRect(x+4,64,66,78,12));word(D.gear===0?'空':String(D.gear),x+37,D.gear===0?120:123,D.gear===0?44:58,on,700,'center');word('挡',x+86,122,46,low)
 // fuel: a gauge she can read without a number
 x=610;const f=clamp(D.litres/D.full,0,1),fk=f<.18?amber:on;line(fk,6,c=>{c.roundRect(x,74,40,62,6);c.moveTo(x+9,96);c.lineTo(x+31,96);c.moveTo(x+40,92);c.quadraticCurveTo(x+60,92,x+58,116);c.quadraticCurveTo(x+58,132,x+66,126);c.lineTo(x+66,88);c.lineTo(x+54,76);c.moveTo(x-6,136);c.lineTo(x+46,136)});word('约 '+Math.round(D.litres)+' 升',x+92,128,58,fk)
 for(let i=0;i<10;i++){ink(i<Math.round(f*10)?fk:'#39483c',i<Math.round(f*10)?8:0);c.beginPath();c.roundRect(x-4+i*31,168,23,28,5);c.fill()}
 // sky and temperature; turns amber and names a shelter only when something is coming
 x=1050;const S=D.storm!=null,k=S?amber:on
 line(k,6.5,c=>{c.moveTo(x+22,128);c.bezierCurveTo(x-16,126,x-10,84,x+24,88);c.bezierCurveTo(x+30,50,x+88,48,x+94,84);c.bezierCurveTo(x+130,78,x+134,128,x+98,128);c.closePath();if(S){c.moveTo(x+66,136);c.lineTo(x+48,164);c.lineTo(x+70,164);c.lineTo(x+54,196)}})
 word(S?D.stormName||'云墙':D.sky,x+154,122,62,k,700);word(S?D.stormText||'约 '+D.storm+' 分钟后到':D.calmText||'外 '+D.out+'°　内 '+D.cabin+'°',x+154,B,50,S?on:low)
 const Q=D.goal||(D.shelter!=null?['避雨棚','前方 '+D.shelter.toFixed(1)+' 公里',1]:null)
 if(Q){x=1590;line(on,6.5,Q[2]?c=>{c.moveTo(x-4,112);c.lineTo(x+46,68);c.lineTo(x+96,112);c.moveTo(x+12,104);c.lineTo(x+12,160);c.moveTo(x+80,104);c.lineTo(x+80,160);c.moveTo(x-2,160);c.lineTo(x+94,160)}:c=>{c.moveTo(x+46,164);c.lineTo(x+46,64);c.lineTo(x+98,64);c.lineTo(x+116,82);c.lineTo(x+98,100);c.lineTo(x+46,100)});word(Q[0],x+126,122,58);word(Q[1],x+126,B,50,low)}
 GH.map.needsUpdate=true
}
{const r0=vlRender;vlRender=function(){r0();if(VL.view!=='drive'||!GH.on||!GH.ready||!PT.on)return;if(!GH.c)ghInit();ghDraw();const U=GH.mat.uniforms;U.z.value=VL.fx.main.depthTexture;renderer.getDrawingBufferSize(U.res.value)
 U.gain.value=mix(1.02,.74,VL.inTunnel||0);U.film.value=mix(.74,.30,VL.inTunnel||0);U.sweep.value=GH.sweep*1.05
 GH.mesh.matrixWorld.copy(wagon.matrixWorld);const a=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(null);renderer.render(GH.scene,cam);renderer.autoClear=a}}
// readings for the test shot; in the game these come from speed, gearNo, fuel, forecast(), shelterGoal()
{const f0=vlFrame;vlFrame=function(t){const v=speed*3.6,s=t>8.2;GH.sweep=ease((t-.5)/1.3);GH.set({kmh:v,gear:v<1?0:v<20?1:v<42?2:3,storm:s?Math.max(1,Math.round(12-(t-8.2)/60)):null,shelter:s?Math.max(.1,1.4-(t-8.2)*.01):null});const r=f0(t);if(GH.say)GH.say.style.opacity=VL.view==='drive'&&t>12&&t<17?1:0;return r}}
addEventListener('keydown',e=>{if(e.key==='i'||e.key==='I')GH.on=!GH.on})
