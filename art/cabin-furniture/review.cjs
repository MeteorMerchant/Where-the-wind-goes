// node art/cabin-furniture/review.cjs [outdir]   (after drive3/build.cjs and build-inspect.cjs; needs playwright)
// Live captures. 01-20 come from the game itself, through its own workshop and living functions; 21-22 from the inspection page.
// CHROMIUM=1 uses the bundled software-rendered browser, otherwise installed Chrome. FPS=1 prints a frame rate: only meaningful on a real GPU.
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),root=path.join(__dirname,'../..'),out=path.resolve(process.argv[2]||__dirname+'/preview')
const close=(e,l,f=34)=>`__see(${JSON.stringify(e)},${JSON.stringify(l)},${f})`,mid=(id,s,e,l)=>`__job('${id}',${s},${JSON.stringify(e)},${JSON.stringify(l)})`
const BED=[[2.3,2.3,2.7],[.25,.75,1.15]],HEAT=[[.10,1.42,1.38],[-.52,.60,.55]],WAT=[[.35,1.45,2.35],[-.45,.72,1.25]],TAP=[[-.02,1.12,1.78],[-.55,.74,1.39]]
const SHOTS={
 '01-overview':"openCabin()",'02-plan':"showCabin('plan')",'03-overview-left-layout':"__side('left');showCabin('cabin-right')",'04-plan-left-layout':"showCabin('plan')",
 '05-bed-before':"__side('right');__none();"+mid('bed',0,...BED),'06-bed-hinge':mid('bed',4.5,...BED),'07-bed-slats':mid('bed',8.6,...BED),'08-bed-blanket':mid('bed',13.8,...BED),'09-bed-done':"FA.pose('bed');"+close(...BED,39),
 '10-heater-core':"__none(['bed'],['battery']);"+mid('heater',2.7,...HEAT),'11-heater-wiring':mid('heater',7.2,...HEAT),'12-heater-off':"FA.pose('heater');__heat(false);"+close([-.22,1.24,.98],[-.50,.62,.47],30),'13-heater-on':"__heat(true);"+close([-.22,1.24,.98],[-.50,.62,.47],30),
 '14-water-tank':"__none(['bed'],['battery']);"+mid('water',3.0,...WAT),'15-water-cap':mid('water',6.0,...WAT),'16-cup-under-spout':"FA.pose('water');__all();__hide('locker');__pour(1.7);"+close(...TAP,34),'17-cup-full':"__pour(2.95);"+close(...TAP,34),
 '18-rain-tray':"__all();__rain();"+close([1.7,2.0,4.3],[-.05,.9,1.9],39),'19-inside-first-person':"__inside()",'20-parked':"__outside()"}
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{channel:'chrome'}),errors=[],touch=!!process.env.TOUCH
 const open=async f=>{const p=await b.newPage(touch?{viewport:{width:844,height:390},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:720}});p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__hold===false?raf(f):(window.__next=f,1)});await p.goto(pathToFileURL(root+'/outputs/'+f).href);await p.waitForFunction(()=>window.__next,null,{timeout:180000,polling:300});return p}
 const save=(n,d)=>fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'));fs.mkdirSync(out,{recursive:true})
 let p=await open('风过旷野-白草坡维修间.html')
 await p.evaluate(()=>{
  const W=innerWidth,H=innerHeight;sampleCamp();fixed=true;for(const q of plans)setFurnishing(q.id);utilities.charge=70;utilities.water=5;syncUtilities();renderer.setPixelRatio(1);renderer.setSize(W,H,false)
  const parts=()=>{if(!workshopOpen)openWorkshop();if(lifeJob){lifeJob=null}if(shopTab==='living')setShopTab('parts')}
  window.__none=(show=[],old=[])=>{parts();for(const q of plans)homeParts[q.id+'Installed'].visible=show.includes(q.id)||old.includes(q.id)};window.__hide=id=>homeParts[id+'Installed'].visible=false
  window.__all=()=>{parts();for(const q of plans)homeParts[q.id+'Installed'].visible=true;for(const q of FA_IDS)FA.pose(q)}
  window.__side=s=>{homeLayout.side=s;applyHomeLayout()};window.__heat=on=>{utilities.heat=on;syncUtilities();for(let i=0;i<40;i++)faTick(.1)}
  window.__see=(e,l,f)=>{shopSection(true);shopCam=shopPerspective;shopMove=null;if(shopGhost)shopGhost.visible=false;shopMarker.visible=false;shopCam.position.set(...e);shopLook.set(...l);shopCam.aspect=W/H;shopCam.clearViewOffset();shopCam.fov=f;shopCam.updateProjectionMatrix();shopCam.lookAt(shopLook);renderer.setSize(W,H,false);shopPrint();return 1}
  window.__job=(id,s,e,l)=>{homeParts[id+'Installed'].visible=true;FA.pose(id,s);return __see(e,l,39)}
  window.__pour=a=>{if(!lifeJob){life.cup=0;startLifeAction('pour')}lifeJob.age=a;faTick(.05)}
  window.__rain=()=>{lifeJob=null;life.cup=0;updateLifeUI(true);wetness=.8;rainCollector.visible=true;for(let i=0;i<30;i++)faTick(.1)}
  window.__inside=()=>{rainCollector.visible=false;for(let i=0;i<30;i++)faTick(.1);closeWorkshop();mode='rear';inside.visible=shell.visible=outside.visible=true;focusHome();cam.aspect=W/H;cam.updateProjectionMatrix();paintFrame();return 1}
  window.__outside=()=>{cam.position.copy(wagon.localToWorld(V(3.0,1.7,4.5)));cam.lookAt(wagon.localToWorld(V(-.1,.9,.8)));cam.fov=45;cam.updateProjectionMatrix();paintFrame();return 1}
 })
 for(const [n,f] of Object.entries(SHOTS))save(n,await p.evaluate(f=>{if((0,eval)(f)!==1)for(let k=0;k<3;k++)paintWorkshop(.01);return renderer.domElement.toDataURL('image/jpeg',.88)},f))
 await p.close();p=await open('cabin-furniture-inspect.html');await p.evaluate(()=>{const f=__next;f(16);$('fipanel').classList.add('shut')})
 const press=(t,n)=>p.evaluate(([t,n])=>{if(t)[...document.querySelectorAll('#fiui button')].find(b=>b.textContent===t).click();for(let k=0;k<n;k++)fiDraw(.1);renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight,false);fiDraw(.001);return renderer.domElement.toDataURL('image/jpeg',.88)},[t,n])
 save('21-hand-wrench-reference',await press('拧螺栓',4));save('22-hand-cup-reference',await press('接杯',6))
 if(process.env.FPS){await p.evaluate(()=>{window.__hold=false;$('fipanel').classList.remove('shut');requestAnimationFrame(window.__next)});await p.waitForTimeout(6000);console.log('frame rate',await p.textContent('#fistat'))}
 console.log(Object.keys(SHOTS).length+2,'captures in',out,errors.length?'ERRORS '+errors.join(' | '):'no page errors');await b.close();process.exitCode=errors.length?1:0
})().catch(e=>{console.error(e);process.exit(1)})
