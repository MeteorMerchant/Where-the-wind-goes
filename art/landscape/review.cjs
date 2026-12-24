// node drive3/build.cjs && node art/landscape/review.cjs [outdir]     (needs `npm i playwright`)
// Live captures through the game's own renderer and print pass, plus a check that every planted position, collision box and the
// shared random stream equal those of the procedural landscape in land.js.
// FPS=1 measures the running game; only meaningful with a real GPU. CHROMIUM=1 uses the bundled software-rendered browser.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),root=path.join(__dirname,'../..'),out=path.resolve(process.argv[2]||__dirname+'/preview')
const walk=(eye,look,fov=60,o={})=>({mode:'walk',d:20,eye,look,fov,...o}),SHOTS={
 '01-first-person-clear':{d:60},'02-first-person-rain':{d:60,rain:.95},'03-third-person-clear':{d:60,chase:1},'04-third-person-rain':{d:60,chase:1,rain:.95},
 '05-road-distance':walk([2.6,1.7,-40],[3,1.7,-90],55,{d:60}),'06-roadside-close':walk([1,1.1,-96],[6.5,.1,-101],55),'07-roadside-close-rain':walk([1,1.1,-96],[6.5,.1,-101],55,{rain:.95}),
 '08-open-country':walk([-3.2,1.5,-52],[-14,1.4,-72]),'09-fence-and-hills':walk([13,1.7,-78],[33,2,-95]),'10-rockfall-shelter':walk([8,1.7,-14],[0,1.5,10]),'11-white-grass-hill':walk([2,1.7,-160],[10,1.5,-190],62,{d:140}),'12-fork':{d:300,chase:1},'13-from-above':walk([0,14,-70],[0,0,-100]),
 '14-road-dry':walk([-1.6,1.6,-140],[.3,0,-149],62,{wet:0}),'15-road-after-rain':walk([-1.6,1.6,-140],[.3,0,-149],62,{wet:.5}),'16-road-downpour':walk([-1.6,1.6,-140],[.3,0,-149],62,{rain:.95})}
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{channel:'chrome'}),p=await b.newPage(process.env.TOUCH?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__hold?1:raf(f)})
 await p.goto(pathToFileURL(root+'/outputs/'+fs.readdirSync(root+'/outputs').find(f=>f.startsWith('风过旷野'))).href);await p.waitForSelector('#start:not([disabled])',{timeout:180000,state:'attached'})
 console.log('landscape',await p.evaluate(()=>RL.ok||RL.error.message))
 if(process.env.FPS){await p.evaluate(()=>{begin();clock=7;seat();transfer=null;cruise=true});await p.waitForTimeout(3000);console.log('frame rate while driving',await p.evaluate(()=>new Promise(r=>{let n=0,t=performance.now(),f=()=>{n++;performance.now()-t<6000?requestAnimationFrame(f):r((n/6).toFixed(1))};f()})))}
 const parity=await p.evaluate(()=>{ // plant the old landscape once more from the same seed and compare
  window.__hold=true;RL.ok=false;const keep=[...obstacles],now=seed,run=f=>{seed=RL.seed;obstacles.length=0;f();return JSON.stringify([seed,obstacles])},a=run(()=>{RL.plan;rlPlan()}),b=run(()=>{let n=land.children.length,s=scene.children.length,br=scene.userData.breeze;rlOld.summer();land.children.splice(n);scene.children.splice(s);scene.userData.breeze=br});obstacles.length=0;obstacles.push(...keep);seed=now;RL.ok=true;return a===b})
 console.log('same positions, collisions and random stream as land.js:',parity)
 await p.evaluate(()=>{$('cover').hidden=true;resetWeather(52);clock=7;seen=true;renderer.setPixelRatio(1);window.shot=o=>{
  mode=o.mode||'drive';chase=!!o.chase;d=o.d??60;leg=d<=181?0:1;head=tilt=turn=shift=0;speed=11;elapsed=.02;transfer=null;wetness=o.rain||0;hail=0;let g=wetness*.9;frontSky.storm.value=g;frontSky.cover.value=o.rain?1:.17;frontSky.air.value=o.rain?.82:.16;sun.intensity=mix(2.28,.48,g);hemi.intensity=mix(1.42,.98,g);scene.fog.density=mix(.0054,.028,g);scene.fog.color.set(0x94b3d7).lerp(new T.Color(0x667986),g)
  RL.wet.value=o.wet??(o.rain?.9:.32);RL.force=undefined;W07.force=o.rain||0;wagon.position.set(route(d),.012,-d);wagon.rotation.y=followAngle=-Math.atan2(route(d+1)-route(d-1),2)
  for(let k=0;k<2;k++){if(mode==='walk')walkPos.set(...o.eye);camera();if(mode==='drive')pose(0,0);if(o.eye){cam.position.set(...o.eye);cam.lookAt(...o.look);cam.fov=o.fov}renderer.setSize(1280,720,false);cam.aspect=16/9;cam.updateProjectionMatrix()
   scene.userData.sky.position.copy(cam.position);scene.userData.breeze.value=clock*2.3;sun.target.position.copy(mode==='walk'?cam.position:wagon.position);sun.position.copy(sun.target.position).add(V(-30,47,19));sun.target.updateMatrixWorld();inspectInstruments();if(mode==='drive'&&!chase){mirrorTime=lastD=-1;reflectRoad()}paintRain();paintFrame()}
  return renderer.domElement.toDataURL('image/jpeg',.88)}});fs.mkdirSync(out,{recursive:true})
 for(const [n,o] of Object.entries(SHOTS))fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from((await p.evaluate(o=>shot(o),o)).split(',')[1],'base64'))
 console.log(await p.evaluate(()=>{let q={};for(let [n,o] of [['first person',{d:60}],['third person',{d:60,chase:1}]]){shot(o);renderer.info.autoReset=false;renderer.info.reset();renderer.setRenderTarget(null);renderer.render(scene,cam);renderer.info.autoReset=true;q[n]=renderer.info.render.calls+' calls '+renderer.info.render.triangles+' triangles'}return JSON.stringify(q)}))
 console.log(Object.keys(SHOTS).length,'captures in',out,errors.length?'ERRORS '+errors.join(' | '):'no page errors');await b.close();process.exitCode=errors.length||!parity?1:0
})().catch(e=>{console.error(e);process.exit(1)})
