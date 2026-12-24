/* Seeded local weather fronts. Each state has a minimum duration, weighted
   successors and smooth transitions. A seed + elapsed time reconstructs it. */
let weatherSeed=(Math.random()*4294967296)>>>0,fronts=[],frontRng=0,frontSky=null
const climate={
 calm:{label:'云隙',rain:0,hail:0,cloud:.17,wind:.16,range:[600,1020],next:[['building',5],['calm',1]]},
 building:{label:'云墙接近',rain:.09,hail:0,cloud:.65,wind:.52,range:[300,480],next:[['shower',5],['clearing',2]]},
 shower:{label:'阵雨',rain:.65,hail:0,cloud:.87,wind:.73,range:[480,900],next:[['downpour',4],['hail',2],['clearing',4]]},
 downpour:{label:'持续降雨',rain:.94,hail:0,cloud:1,wind:.82,range:[660,1080],next:[['clearing',6],['hail',1]]},
 hail:{label:'冰雹',rain:.76,hail:.93,cloud:1,wind:1,range:[300,420],next:[['clearing',5],['downpour',1]]},
 clearing:{label:'雨势减弱',rain:.13,hail:0,cloud:.35,wind:.32,range:[360,600],next:[['calm',1]]}
}
function frontRandom(){frontRng=(Math.imul(frontRng,1664525)+1013904223)>>>0;return frontRng/4294967296}
function resetWeather(s=weatherSeed){weatherSeed=s>>>0;frontRng=weatherSeed;fronts=[]}
function addFront(){
 let prev=fronts.at(-1),key='calm'
 if(prev){
  let choices=climate[prev.key].next
  // After prolonged bad weather force a window to recover.
  if(prev.bad>=3&&prev.key!=='clearing')key='clearing'
  else{let r=frontRandom()*choices.reduce((n,p)=>n+p[1],0);for(let [k,w] of choices){r-=w;if(r<0){key=k;break}}}
 }
 let p=climate[key],start=prev?.end||0,duration=mix(...p.range,frontRandom())
 const extended=key==='downpour'&&frontRandom()<.08;if(extended)duration=mix(3600,10800,frontRandom())
 fronts.push({key,start,end:start+duration,extended,bad:key==='calm'||key==='clearing'?0:(prev?.bad||0)+1})
}
function forecast(age){
 if(age<0)return {...climate.calm,label:'雨雹间歇',next:'观察西面云层'}
 while(!fronts.length||fronts.at(-1).end<=age)addFront()
 let i=fronts.findIndex(f=>f.end>age),f=fronts[i],p=climate[f.key],a=climate[fronts[i-1]?.key||'calm'],t=ease((age-f.start)/min(60,(f.end-f.start)*.15))
 let nextName={calm:'短暂出行窗口',building:'可能出现阵雨',shower:'警惕急雨或冰雹',downpour:'留意雨势减弱',hail:'尽快避入棚下',clearing:'可能迎来晴间隙'}[f.key]
 return {label:f.extended?'滞留雨带':p.label,next:nextName+' · 本轮约余 '+Math.ceil((f.end-age)/60)+' 分钟',remaining:f.end-age,extended:!!f.extended,key:f.key,rain:mix(a.rain,p.rain,t),hail:mix(a.hail,p.hail,t),cloud:mix(a.cloud,p.cloud,t),wind:mix(a.wind,p.wind,t)}
}
function initWeatherSky(){
 let sky=scene.userData.sky,art=scene.userData.clouds
 // A tileable multiscale noise texture drives independently moving layers.
 let c=document.createElement('canvas');c.width=c.height=256;let ctx=c.getContext('2d'),img=ctx.createImageData(256,256),layers=[]
 let r=1249873;for(let n of [4,8,16,32,64]){let g=[];for(let i=0;i<n*n;i++){r=(Math.imul(r,1664525)+1013904223)>>>0;g.push(r/4294967296)}layers.push([n,g])}
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  let v=0,amp=.52;for(let [n,g] of layers){let u=x*n/256,w=y*n/256,i=Math.floor(u),j=Math.floor(w),a=ease(u-i),b=ease(w-j),s=(i,j)=>g[(i%n)+(j%n)*n];v+=amp*mix(mix(s(i,j),s(i+1,j),a),mix(s(i,j+1),s(i+1,j+1),a),b);amp*=.56}
  let i=(y*256+x)*4;img.data[i]=img.data[i+1]=img.data[i+2]=v*255;img.data[i+3]=255
 }
 ctx.putImageData(img,0,0);let noise=new T.CanvasTexture(c);noise.wrapS=noise.wrapT=T.RepeatWrapping
 frontSky={art:{value:art},noiseTex:{value:noise},t:{value:0},cover:{value:.17},storm:{value:0},air:{value:.16},daylight:{value:1},dusk:{value:0}}
 sky.material=new T.ShaderMaterial({uniforms:frontSky,side:T.BackSide,depthWrite:false,fog:false,vertexShader:`
 varying vec2 tex;varying vec3 ray;
 void main(){tex=uv;ray=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec2 tex;varying vec3 ray;
 uniform sampler2D art,noiseTex;uniform float t,cover,storm,air,daylight,dusk;
 void main(){
 vec3 r=normalize(ray);float az=atan(r.z,r.x)/6.2831853+.5;
 float h=max(r.y,0.);vec2 p=vec2(az*4.,h*2.1);
 float drift=t*.0035*(.35+air);
 float a=texture2D(noiseTex,p+vec2(drift,.08)).r;
 float b=texture2D(noiseTex,p*2.+vec2(drift*1.3,-drift*.35)).r;
 float c=texture2D(noiseTex,p*4.+vec2(drift*1.85,.37)).r;
 float density=a*.67+b*.23+c*.10;
 float threshold=mix(.69,.29,cover);
 float cloud=smoothstep(threshold-.045,threshold+.10,density);
 float core=smoothstep(threshold+.02,threshold+.19,density);
 vec3 fair=texture2D(art,vec2(tex.x+drift*.03,tex.y)).rgb;
 vec3 base=mix(fair,vec3(.22,.30,.38),storm*.63);
 vec3 light=mix(vec3(.93,.94,.91),vec3(.53,.60,.66),storm);
 vec3 dark=mix(vec3(.49,.60,.71),vec3(.12,.17,.23),storm);
 float edge=texture2D(noiseTex,p+vec2(drift-.045,.04)).r-a;
 vec3 bank=mix(dark,light,clamp(.25+core*.56+edge*2.+h*.13,0.,1.));
 float horizon=smoothstep(-.06,.10,r.y);
 float opacity=cloud*horizon*mix(.23,.97,cover);
 vec3 color=mix(base,bank,opacity);
 color=mix(color,vec3(.29,.37,.43),storm*(1.-horizon)*.55);
 color=mix(vec3(.025,.045,.105)+bank*.025,color,daylight);color+=vec3(.22,.065,.018)*dusk*pow(1.-h,3.);
 float star=step(.997,fract(sin(dot(floor(p*800.),vec2(12.9898,78.233)))*43758.5453))*smoothstep(.18,.5,h)*(1.-cloud);color+=star*(1.-daylight)*.55;
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`})
}
function paintWeatherSky(w){if(!frontSky)return;frontSky.t.value=clock;frontSky.cover.value=w.cloud;frontSky.storm.value=max(w.rain*.90,w.hail);frontSky.air.value=w.wind}
