const {chromium}=require('playwright'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1000,height:562}})
const errors=[]
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,180))})
await page.goto(require('url').pathToFileURL(path.resolve('outputs/风过旷野-白草坡.html')).href)
await page.waitForSelector('#start:enabled',{timeout:20000});await page.click('#start')
async function shot(id,s){await page.evaluate(s);await page.waitForTimeout(440);await page.screenshot({path:'outputs/'+id+'.jpg',quality:90,timeout:12000})}
console.log(await page.evaluate(()=>{
 seat();keys.w=true
 let maxGear=1,steps=0,first=0,peak=0
 for(let i=0;i<1500;i++){drive(.02);if(i===49)first=speed;peak=Math.max(peak,speed);maxGear=Math.max(maxGear,gearNo);if(seen){steps=i;break}}
 keys={};drive(.02);interact()
 if(mode!=='walk'||d!==181||speed!==0||maxGear!==4||first>=3)throw Error('drive or exit')
 head=0
 function go(key,n){keys={[key]:true};for(let i=0;i<n;i++)walk(.02);keys={};walk(.02)}
 go('w',66);go('d',149);go('w',412);interact();walk(.02);interact()
 if(!glassFound||!tapeFound)throw Error('bench '+walkPos.toArray())
 go('s',501);go('a',88);interact()
 if(!fixed||broken.visible||!repaired.visible)throw Error('repair '+walkPos.toArray())
 walk(.02);interact()
 if(mode!=='drive')throw Error('reenter')
 return {steps,maxGear,first,peak,fixed}
}))
await page.reload();await page.waitForSelector('#start:enabled');await page.click('#start')
await shot('intro','clock=.1')
await shot('window','clock=3.1');await page.evaluate(()=>clock=5)
await shot('driver','seat();transfer=null;d=15;')
await shot('shift','shift=.27;turn=.5;keys.a=true')
await shot('approach','keys={};d=141;shift=0;turn=0')
await shot('park','d=181;speed=0')
await shot('foot','enterWalk();transfer=null;walkPos.set(4,1.6,-177);head=-.54;tilt=-.14')
await shot('pump','walkPos.set(12.8,1.6,-194);head=0;tilt=0')
await shot('bench','walkPos.set(12.8,1.6,-203);head=0;tilt=-.1')
if(errors.length)throw Error(errors[0])
console.log(await page.evaluate(()=>[mode,renderer.info.render.calls,renderer.info.render.triangles]))
}finally{await browser.close()}
})()
