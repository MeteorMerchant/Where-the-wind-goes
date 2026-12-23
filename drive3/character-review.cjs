// Run after building the compact edition (play.html), using Playwright and a WebGL-enabled Chrome.
const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 for(const mobile of [false,true]){
  let page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1200,height:800},hasTouch:mobile,isMobile:mobile})
  let errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve('play.html')).href)
  await page.waitForSelector('#start:enabled',{timeout:30000})
  await page.click('#coverStudio')
  await page.waitForFunction(()=>studioOpen&&studioModel.visible&&studioModel.getObjectByName('ponytail'))
  let initial=await page.evaluate(()=>studioAngle)
  if(mobile){
   let cdp=await page.context().newCDPSession(page)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:400,y:180}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:540,y:180}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }else{await page.mouse.move(400,300);await page.mouse.down();await page.mouse.move(540,300);await page.mouse.up()}
  if(await page.evaluate(a=>studioAngle===a,initial))throw Error('orbit did not respond')
  await page.click('#studioZoom');if(await page.evaluate(()=>studioClose))throw Error('zoom did not toggle')
  await page.click('#studioExit');await page.click('#start');await page.evaluate(()=>clock=7)
  await page.waitForSelector('#prompt:visible');await page.click('#prompt');await page.waitForFunction(()=>mode==='drive'&&!transfer)
  await page.click('#pov');await page.waitForFunction(()=>pilot.visible)
  await page.click('#menu');await page.click('#studioOpen')
  let old=await page.evaluate(()=>clock);await page.waitForTimeout(200)
  if(await page.evaluate(t=>clock!==t,old))throw Error('game not paused')
  await page.click('#studioExit');await page.waitForFunction(()=>clock>0&&!studioOpen)
  if(errors.length)throw Error(errors.join('\n'))
  await page.close()
 }
 console.log('Character preview desktop + mobile OK')
 }finally{await browser.close()}
})()
