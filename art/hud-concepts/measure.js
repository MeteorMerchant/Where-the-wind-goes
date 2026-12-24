/* In-page part of measure.cjs. Everything is read from the running game at the size of a phone. */
const stage=(key,min,o={})=>{$('cover').hidden=true;mode='drive';fixed=true;chase=false;transfer=null;busy=false;hiddenUI=false;hudEnabled=true;head=tilt=0;d=135;wagon.position.set(1.65,.012,-d);wagon.rotation.y=0;speed=16;gearNo=3;fuel=30;integrity=72;warmth=60;utilities.charge=80;fronts.length=0;for(let k=0;k<400;k++)forecast(k*400);const f=fronts.find((q,j)=>j>0&&q.key===key&&q.end-q.start>120);weatherAge=(f.start+f.end)/2;journeyMinutes=min;radioState.on=true;radioState.channel=1;radioFailed=false;initRadioAudio();radioAudio[1]={paused:false,currentTime:14,volume:0,play(){},pause(){}};clock=100;elapsed=.016;if(o)for(const k in o)(0,eval)(k+'='+o[k]);pose(0,0);updateWeather(.01);wetness=key==='downpour'?1:0;camera();cam.updateMatrixWorld(true);wagon.updateMatrixWorld(true)}
window.hudShot=(st,c,L)=>{ // one finished first-person frame
 resize();const o={day:['calm',600,{}],night:['calm',1330,{fuel:7}],rain:['downpour',840,{}]}[c];stage(...o);haLanguage(L);if(st!=='old')haStyle(st)
 radioAudio[1].currentTime=c==='rain'?6:14;const was=st==='old';if(was){HA.ok=false;HA.group.visible=false;glassHUD.material.visible=true;glassHUD.position.set(-.48,1.12,-.97);for(const o of [...glassHUD.children,...radioBody.children])o.visible=true;radioBody.position.set(.12,.94,-.70);wagon.traverse(o=>{if(o.name==='W07_HUD_Combiner')o.visible=true})}
 inspectInstruments();if(was){paintGlassHUD(true);paintRadioScreen(true)}else haUpdate(true);cabinAnimate(.01);for(let k=0;k<2;k++)paintFrame();const u=renderer.domElement.toDataURL('image/jpeg',.93)
 if(was){HA.ok=true;HA.group.visible=true;glassHUD.material.visible=false;for(const o of [...glassHUD.children,...radioBody.children])o.visible=false;radioBody.position.set(...HA_POSE.FM[0].slice(0,3))}
 return u
}
window.hudMeasure=async()=>{
 const out={fits:{checked:0,missing:[],omitted:0},textPx:{},contrast:{},view:{},cost:{}}
 // 1. wording: every site, weather, alert, day and speed, both languages
 for(const L of ['zh','en']){haLanguage(L);for(const st of 'ABC'){haStyle(st)
  for(const key of ['calm','building','shower','downpour','hail','clearing'])for(const day of [1,12,128])for(const pos of [[1.65,135],[1.65,40],[-20,430],[20,430]])for(const o of [{},{fuel:3,speed:36},{integrity:12,fuel:45},{warmth:5,speed:0},{'utilities.charge':4,integrity:100,fuel:45}]){
   stage(key,600+(day-1)*1440,o);d=pos[1];wagon.position.set(pos[0],.012,-d);leg=pos[1]>400?2:0;branch=pos[0]<0?'north':'south'
   for(let k=0;k<3;k++){clock=100+k*4;HA.fits={};haUpdate(true);for(const [id,f] of Object.entries(HA.fits)){out.fits.checked++;if(f.omitted)out.fits.omitted++;if(f.missing)out.fits.missing.push([L,id,f.text,key,day].join(' '));else if(f.width>f.max+.5)out.fits.missing.push('WIDE '+id)}}}}
  for(const ch of [0,1])for(let t=0;t<31;t+=.5){radioState.channel=ch;radioState.on=t!==1;radioFailed=t===2;radioAudio[1].currentTime=t;HA.fits={};haUpdate(true);for(const [id,f] of Object.entries(HA.fits)){out.fits.checked++;if(f.omitted)out.fits.omitted++;if(f.missing)out.fits.missing.push(L+' '+id+' '+f.text)}}}
 out.fits.missing=[...new Set(out.fits.missing)];leg=0;branch=null
 // 2. size on the phone in CSS pixels (height of the em box) and contrast in the finished frame
 const pixel=()=>{for(let k=0;k<2;k++)paintFrame();const c=document.createElement('canvas');c.width=renderer.domElement.width;c.height=renderer.domElement.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(renderer.domElement,0,0);return x}
 const lum=(r,g,b)=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;return .2126*f(r)+.7152*f(g)+.0722*f(b)}
 haLanguage('zh')
 for(const st of 'ABC'){haStyle(st);for(const [name,key,min] of [['day','calm',600],['night','calm',1330],['rain','downpour',840]]){
  stage(key,min);HA.fits={};haUpdate(true);const x=pixel(),k=x.canvas.width/innerWidth
  for(const n of st==='C'?['C','strip','FM']:[st,'FM']){
   const q=HA.screens[n],[w,h]=HA_SIZE[n],P=(u,v)=>{const p=q.mesh.localToWorld(V((u/w-.5)*q.mesh.geometry.parameters.width,(.5-v/h)*q.mesh.geometry.parameters.height,0)).project(cam);return [(p.x*.5+.5)*innerWidth,(.5-p.y*.5)*innerHeight]},a=P(w/2,h*.25),b=P(w/2,h*.75),per=(b[1]-a[1])/(h*.5)
   const px=Object.entries(HA.fits).filter(([id])=>id.startsWith(n+'.')).map(([id,f])=>[id,+(f.px*per).toFixed(1)]);out.textPx[n]=Object.fromEntries(px)
   const p=[P(w*.10,h*.12),P(w*.95,h*.88)],box=[p[0][0]*k,p[0][1]*k,(p[1][0]-p[0][0])*k,(p[1][1]-p[0][1])*k].map(Math.round),D=x.getImageData(...box).data,Y=[];for(let i=0;i<D.length;i+=4)Y.push(lum(D[i],D[i+1],D[i+2]));Y.sort((a,b)=>a-b);const lo=Y[Math.floor(Y.length*.03)],hi=Y[Math.floor(Y.length*(n==='C'?.97:.80))];(out.contrast[n]=out.contrast[n]||{})[name]=+((hi+.05)/(lo+.05)).toFixed(1)}}}
 // 3. how much of the outside view each version covers: rays through every 4th pixel of the first-person frame
 const solid=[],ours=[],old=[];wagon.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||!m.geometry.attributes.position)return;let v=true,a=false,o=false;for(let q=m;q&&q!==wagon;q=q.parent){if(q===HA.group)a=true;if(q===glassHUD)o=true;if(!q.visible&&q!==glassHUD)v=false}if(a)ours.push(m);else if(o)old.push(m);else if(v&&!m.material.transparent&&cabinVisible(m))solid.push(m)})
 const rc=new T.Raycaster(),view=[];stage('calm',600);for(let y=2;y<innerHeight;y+=4)for(let x=2;x<innerWidth;x+=4){rc.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);rc.far=6;if(!rc.intersectObjects(solid,false).length)view.push([x,y])}
 glassHUD.position.set(-.48,1.12,-.97);wagon.updateMatrixWorld(true)
 const cover=(list,f)=>{let n=0;for(const [x,y] of view){rc.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);if(rc.intersectObjects(list.filter(f),false).length)n++}return +(100*n/view.length).toFixed(1)}
 out.view.previous=cover(old,m=>true)
 for(const st of 'ABC'){haStyle(st);wagon.updateMatrixWorld(true);const vis=m=>{for(let q=m;q!==HA.group;q=q.parent)if(!q.visible)return false;return true};out.view[st]={opaque:cover(ours,m=>vis(m)&&!m.material.transparent),seeThrough:cover(ours,m=>vis(m)&&m.name==='HA_Screen_C')}}
 // 4. cost of the whole first-person frame: main pass and shadow pass together
 const count=()=>{renderer.info.autoReset=false;renderer.info.reset();paintFrame();const r=[renderer.info.render.calls,renderer.info.render.triangles];renderer.info.autoReset=true;return r}
 stage('calm',600);HA.group.visible=false;HA.ok=false;for(const o of radioBody.children)o.visible=true;glassHUD.material.visible=true;for(const o of glassHUD.children)o.visible=true;inspectInstruments();paintGlassHUD(true);out.cost.previous=count();glassHUD.material.visible=false;for(const o of [...glassHUD.children,...radioBody.children])o.visible=false;HA.group.visible=true;HA.ok=true
 for(const st of 'ABC'){haStyle(st);haUpdate(true);count();const t=performance.now();for(let i=0;i<30;i++){haUpdate(true)}out.cost[st]={frame:count(),paintMs:+((performance.now()-t)/30).toFixed(2)}}
 out.cost.screenPixels=Object.fromEntries(Object.entries(HA_SIZE).map(([k,[w,h]])=>[k,w*h]));let i0=HA.paints;haStyle('A');stage('calm',600);for(let i=0;i<600;i++){clock+=1/60;speed=16+2*sin(clock);haUpdate()}out.cost.repaintsIn10s=HA.paints-i0
 return out
}
