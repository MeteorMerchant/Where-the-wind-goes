const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:800},hasTouch:mobile,isMobile:mobile})
  let errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.resolve('play.html')).href);await page.waitForSelector('#start:enabled',{timeout:40000});await page.click('#start')
  const result=await page.evaluate(()=>{
   const ok=(x,m)=>{if(!x)throw Error(m)}
   clock=7;seat();transfer=null;keys={w:true}
   for(let n=0;n<2200&&d<180.86;n++){clock+=.033;drive(.033);monitor(.033);updateWeather(.033)}
   ok(d>=180.86,'drive arrival')
   speed=0;seen=true;enterWalk();keys={}
   for(let [x,z] of [[11.88,-204.3],[13.85,-204.3],[8.4,-207.4],[18,-207.4],[21.4,-207.4]]){
    let from=[Math.round(walkPos.x*4),Math.round(walkPos.z*4)],target=[Math.round(x*4),Math.round(z*4)],queue=[from],visited=new Set([from.join(',')]),found=false
    for(let i=0;i<queue.length;i++){let [a,b]=queue[i];if(a===target[0]&&b===target[1]){found=true;break}
     for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let A=a+dx,B=b+dz,k=A+','+B;if(!visited.has(k)&&canStand(A/4,B/4)){visited.add(k);queue.push([A,B])}}}
    ok(found,'unreachable pickup');walkPos.set(target[0]/4,1.59,target[1]/4);walk(.03);ok(task,'missing pickup');interact()
   }
   ok(filmFound&&tapeFound&&plans.every(p=>stash[p.id]),'materials')
   seat();transfer=null;startRepair();clock+=6;animateSeal();ok(fixed,'seal')
   openHome();ok(workshopOpen,'workshop open');for(let p of plans){shopSelect(p.id,'cut');shopInstall();for(let k=0;k<100;k++)paintWorkshop(.08);ok(built[p.id]&&homeParts[p.id+'Installed'].visible,'install')}closeWorkshop()
   ok(!rearBench.visible,'old bench still visible')
   warmth=35;weatherAge=34;startHomeJob('rest')
   for(let i=0;i<280;i++){clock+=.035;updateWeather(.035);if(homeJobs)animateHome()}
   ok(rested&&warmth>80,'rest')
   saveCamp();return {fuel,integrity,warmth,built,weatherAge}
  })
  await page.reload();await page.waitForSelector('#continueHome:visible');await page.click('#continueHome');await page.waitForFunction(()=>mode==='rear'&&built.bed&&built.lamp&&built.locker&&fixed);await page.click('#home');await page.waitForSelector('#workshop:not([hidden])')
  if(errors.length)throw Error(errors.join(' / '));console.log(mobile?'mobile':'desktop',result);await page.close()
 }
 }finally{await browser.close()}
})()
