const {chromium}=require('playwright'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1000,height:562}})
const errors=[]
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,430));if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,180))})
await page.goto(require('url').pathToFileURL(path.resolve('outputs/风过旷野-风起西原.html')).href)
await page.waitForSelector('#start:enabled',{timeout:20000});await page.click('#start')
async function shot(id,s){await page.evaluate(s);await page.waitForTimeout(440);await page.screenshot({path:'outputs/v4'+id+'.jpg',quality:90,timeout:12000})}
console.log(await page.evaluate(()=>{
 // Test the path in both directions against the actual batched seat and shell triangles.
 clock=5;camera()
 let ray=new THREE.Raycaster(),clearance=1
 wagon.updateWorldMatrix(true,true)
 function checkTransfer(){
 let t0=clock
 for(let j=0;j<=65;j++){
 clock=t0+j*.02;camera()
 let eye=cam.position
 for(let axis of [V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)]){
 ray.set(eye,axis)
 let hit=ray.intersectObjects([inside,shell],true)[0]
 if(hit)clearance=Math.min(clearance,hit.distance)
 }
 }
 if(transfer||clearance<.055)throw Error('eye clearance '+clearance)
 }
 seat();checkTransfer();rear();checkTransfer();seat();checkTransfer()
 for(let side of [-2.9,0,2.9]){
 lane=side
 for(d=0;d<181;d+=.5){
 drive(0)
 let yaw=wagon.rotation.y,dx=.972*Math.abs(Math.cos(yaw))+2.14*Math.abs(Math.sin(yaw))
 if(obstacles.some(([a,b,l,h])=>wagon.position.x+dx>a&&wagon.position.x-dx<b&&-d>l-2.18&&-d<h+2.18))throw Error('path blocked '+d+' '+side)
 }}
 d=0;lane=turn=0;keys.w=true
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
 return {clearance,steps,maxGear,first,peak,fixed}
}))
await page.reload();await page.waitForSelector('#start:enabled');await page.click('#start')
await shot('intro','clock=.1')
await shot('window','clock=3.1');await page.evaluate(()=>clock=5)
await page.waitForSelector('#prompt:visible')
await page.keyboard.press('e')
await page.waitForFunction(()=>mode==='drive'&&!transfer)
await page.keyboard.press('g')
await page.keyboard.press('h')
await shot('driver','d=15;')
if(!await page.evaluate(()=>hiddenUI&&detail===2))throw Error('picture controls')
await page.keyboard.press('v')
if(!await page.evaluate(()=>chase))throw Error('chase mode')
await shot('chase','d=54;followAngle=-.16;messageEnd=0')
await shot('angle','head=.7;d=115;messageEnd=0')
await shot('station','head=0;d=157')
await page.keyboard.press('v')
await shot('shift','d=24;shift=.27;turn=.5;keys.a=true')
await page.keyboard.press('g')
await shot('lofi','keys={};d=37;shift=0;turn=0')
await page.keyboard.press('g')
await page.keyboard.press('h')
await shot('approach','keys={};d=141;shift=0;turn=0')
await shot('park','d=181;speed=0')
await page.keyboard.press('h')
await shot('foot','enterWalk();messageEnd=0;transfer=null;walkPos.set(4,1.6,-177);head=-.54;tilt=-.14')
await shot('fuel','walkPos.set(10.5,1.58,-186.9);head=.19;tilt=-.09')
await shot('pump','walkPos.set(12.8,1.6,-194);head=0;tilt=0')
await shot('bench','walkPos.set(12.8,1.6,-203);head=0;tilt=-.1')
if(errors.length)throw Error(errors[0])
console.log(await page.evaluate(()=>[mode,renderer.domElement.width,renderer.domElement.height]))
}finally{await browser.close()}
})()
