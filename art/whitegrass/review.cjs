/* Real-time captures of the White Grass slice, straight from the game page (not Blender renders).
     node drive3/build.cjs && node art/whitegrass/review.cjs [page.html]
   Needs playwright + sharp. CHROMIUM=1 uses Playwright's own Chromium instead of installed Chrome.
   Add  --fps  on a machine with a GPU to measure frame time as well. */
const {chromium}=require('playwright'),sharp=require('sharp'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const root=path.resolve(__dirname,'../..'),arg=process.argv.slice(2).find(a=>a.endsWith('.html'))
const page0=arg||path.join(root,'outputs',fs.readdirSync(path.join(root,'outputs')).filter(f=>f.endsWith('.html')&&!f.includes('轻量'))[0])
;(async()=>{
 const soft=process.env.CHROMIUM,browser=await chromium.launch({...(soft?{}:{channel:'chrome'}),args:soft?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[]})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await page.addInitScript(()=>{window.__raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=()=>1})
  await page.goto(pathToFileURL(path.resolve(page0)).href);await page.waitForSelector('#start:enabled',{timeout:120000})
  await page.evaluate(async()=>{
   await WG.ready;if(WG.error)throw WG.error
   $('cover').hidden=true;resetWeather(52);clock=7;d=181;wagon.position.set(7.05,.012,-181);wagon.rotation.y=0;seen=true;stopped=true
   const skyShader=scene.userData.sky.material.fragmentShader
   // Weather presets drive the values that weather.js owns; dusk is a lighting study, not a game state.
   window.mood='clear'
   window.applyMood=()=>{
    const storm=mood==='storm',dusk=mood==='dusk',g=storm?.86:0
    frontSky.cover.value=storm?1:dusk?.24:.17;frontSky.storm.value=storm?.88:0;frontSky.air.value=storm?.82:.16;frontSky.t.value=40
    wetness=storm?.94:0;hail=0;sun.intensity=mix(2.28,.48,g);hemi.intensity=mix(1.42,.98,g);scene.fog.density=mix(.0054,.028,g);scene.fog.color.set(0x94b3d7).lerp(new T.Color(0x667986),g);sun.color.set(0xffe5bb);hemi.color.set(0xfff8ee);hemi.groundColor.set(0xa6a7d1)
    let m=scene.userData.sky.material,src=dusk?skyShader.replace('gl_FragColor=vec4(color,1.);','float dh=clamp(r.y*2.2,0.,1.),wst=.5+.5*dot(normalize(r.xz+1e-4),normalize(vec2(-.95,.3)));vec3 warm=mix(vec3(1.18,.56,.30),vec3(.52,.40,.66),smoothstep(0.,.75,dh));color*=mix(vec3(.55,.48,.80),warm*1.25,.35+.65*wst);gl_FragColor=vec4(color,1.);'):skyShader
    if(m.fragmentShader!==src){m.fragmentShader=src;m.needsUpdate=true}
    if(dusk){sun.color.set(0xff9a58);sun.intensity=2.3;hemi.color.set(0xb9a4d6);hemi.groundColor.set(0x8d6c86);hemi.intensity=.78;scene.fog.color.set(0xb8877f);scene.fog.density=.0062}
    WG.lamp.value=storm?1.25:dusk?1.45:1
   }
   window.shot=(o,w,h)=>{
    mood=o.mood||'clear';mode=o.mode||'walk';clock=o.clock||9;chase=!!o.chase;boom=o.boom||7.8;head=o.head||0;tilt=o.tilt||0;speed=0
    d=o.d??181;wagon.position.x=mode==='drive'?pathAim(d):7.05;wagon.position.z=-d;followAngle=0;wagon.rotation.y=0
    if(mode==='walk'){let[x,y,z]=o.at;if(!canStand(x,z))throw Error('camera stands inside a collider: '+[x,z]);walkPos.set(x,y,z)}
    applyMood();camera();if(mode==='drive'){pose(o.turn||0,0);camera()}
    if(mode==='walk'&&o.look){cam.lookAt(...o.look);cam.fov=o.fov||65;cam.updateProjectionMatrix()}
    if(mood==='dusk')sun.position.copy(cam.position).add(V(-46,17,17))
    paintRain();if(mode==='drive'&&!chase){mirrorTime=-1;lastD=-1;reflectRoad()}
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();paintFrame();return renderer.domElement.toDataURL('image/png')
   }
  })
  const save=async(name,o,w=1600,h=900)=>{let s=await page.evaluate(([o,w,h])=>shot(o,w,h),[o,w,h]);await sharp(Buffer.from(s.split(',')[1],'base64')).jpeg({quality:90}).toFile(path.join(__dirname,'preview',name+'.jpg'));console.log(name)}
  const front={at:[4.6,1.6,-190.6],look:[13.6,2.0,-200.6],fov:58},inside={at:[17.9,1.6,-201.6],look:[10.2,1.45,-208],fov:68}
  for(const mood of ['clear','storm','dusk']){await save('yard-'+mood,{...front,mood});await save('inside-'+mood,{...inside,mood})}
  await save('drive-arrival',{mode:'drive',d:163,head:-.16,tilt:.02});await save('drive-chase',{mode:'drive',chase:true,d:163,boom:7.8,head:.12,tilt:.02})
  await save('walk-bench',{at:[12.75,1.6,-204.2],look:[12.75,1.12,-206.4],fov:62});await save('walk-rest',{at:[22.0,1.6,-203.6],look:[20.9,.62,-200.7],fov:62});await save('walk-wall',{at:[9.4,1.6,-204.2],look:[6.7,1.45,-204.0],fov:66});await save('walk-pumps',{at:[13.4,1.6,-185.6],look:[16.9,1.15,-189.2],fov:55})
  const stats=await page.evaluate(()=>{ // cost of the slice: same view with and without it
   const o={mode:'walk',at:[13,1.6,-197.2],look:[13,1.5,-208]},run=()=>{shot(o,1280,720);renderer.info.reset();renderer.setRenderTarget(null);renderer.render(scene,cam);return {...renderer.info.render}}
   let a=run();WG.root.visible=false;let b=run();WG.root.visible=true;return {view:{calls:a.calls,triangles:a.triangles},slice:{calls:a.calls-b.calls,triangles:a.triangles-b.triangles},textures:renderer.info.memory.textures}
  });console.log(JSON.stringify(stats))
  if(process.argv.includes('--fps'))console.log(await page.evaluate(async()=>{let out={};for(let [n,o] of Object.entries({inside:{at:[13,1.6,-201.2],look:[13,1.5,-208]},yard:{at:[6.4,1.6,-189.6],look:[14.6,2,-200.4]}})){shot(o,1920,1080);let t=[],last=performance.now();for(let i=0;i<150;i++){await new Promise(r=>__raf(r));paintFrame();let q=performance.now();t.push(q-last);last=q}t=t.slice(30).sort((a,b)=>a-b);out[n]={median_ms:+t[60].toFixed(2),p95_ms:+t[114].toFixed(2)}}return JSON.stringify(out)}))
  if(errors.length)throw Error(errors.join('\n'))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
