const {chromium}=require('playwright'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1000,height:562}})
const errors=[]
page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,430));if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,180))})
await page.goto(require('url').pathToFileURL(path.resolve('outputs/风过旷野-红衣旅人.html')).href)
await page.waitForSelector('#start:enabled',{timeout:20000});await page.click('#start')
async function shot(id,s){await page.evaluate(s);await page.waitForTimeout(440);await page.screenshot({path:'outputs/v8'+id+'.jpg',quality:90,timeout:12000})}
console.log(await page.evaluate(()=>{
 // Test the path in both directions against the actual batched seat and shell triangles.
 clock=7;camera()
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
 keys={a:true};drive(.05)
 if(steer<=0||wagon.rotation.y!==0||wagon.position.x!==0)throw Error('stationary turn')
 if(tires.some(t=>!t.children[0].children.length)||tires.filter(t=>t.parent.rotation.y>0).length!==2)throw Error('front wheel geometry')
 keys={a:true,w:true}
 for(let i=0;i<36;i++)drive(.02)
 if(wagon.rotation.y<=0||wagon.position.x>=0)throw Error('left turn')
 keys={w:true};steer=lane=d=speed=travel=0;wagon.position.set(0,.012,0);wagon.rotation.y=0
 for(let key of ['a','d']){
 keys={w:true,[key]:true}
 for(let i=0;i<1300&&d<180.86;i++){
 drive(.02)
 let a=wagon.rotation.y,width=.97*Math.abs(Math.cos(a))+2.15*Math.abs(Math.sin(a))
 if(obstacles.some(([l,h,u,v])=>wagon.position.x+width>l&&wagon.position.x-width<h&&-d>u-2.18&&-d<v+2.18))throw Error('obstacle '+key+' '+d)
 }
 if(d<180.86)throw Error('missed station')
 steer=turn=lane=d=speed=travel=shift=0;gearNo=1;wagon.position.set(0,.012,0);wagon.rotation.y=0
 }
 keys={w:true}
 let maxGear=1,steps=0,first=0,peak=0
 for(let i=0;i<1500;i++){drive(.02);if(i===49)first=speed;peak=Math.max(peak,speed);maxGear=Math.max(maxGear,gearNo);if(seen){steps=i;break}}
 keys={};drive(.02);interact()
 if(mode!=='walk'||d!==181||speed!==0||maxGear!==4||first>=3)throw Error('drive or exit')
 head=0
 function go(key,n){keys={[key]:true};for(let i=0;i<n;i++)walk(.02);keys={};walk(.02)}
 go('w',66);go('d',149);go('w',412);interact();walk(.02);interact()
 if(!filmFound||!tapeFound)throw Error('bench '+walkPos.toArray())
 go('s',501);go('a',88);interact()
 if(!busy||fixed)throw Error('repair skipped')
 clock+=1.7;animateSeal()
 if(film.scale.z<=0||film.scale.z>=1)throw Error('film did not unroll')
 clock+=4.4;animateSeal()
 if(!fixed||broken.visible||!repaired.visible)throw Error('repair '+walkPos.toArray())
 walk(.02);interact()
 if(mode!=='drive')throw Error('reenter')
 return {clearance,steps,maxGear,first,peak,fixed}
}))
await page.reload();await page.waitForSelector('#start:enabled');await page.click('#start')
await shot('intro','clock=.1')
await shot('window','clock=3.1');await page.evaluate(()=>clock=7)
await page.waitForSelector('#prompt:visible')
await page.keyboard.press('e')
await page.waitForFunction(()=>mode==='drive'&&!transfer)
await page.keyboard.press('h')
await shot('driver','d=15;wagon.position.x=route(d)+7.05*ease((d-143)/34);')
if(!await page.evaluate(()=>hiddenUI&&detail===2))throw Error('picture controls')
await page.keyboard.press('v')
if(!await page.evaluate(()=>chase))throw Error('chase mode')
await page.mouse.move(500,300);await page.mouse.wheel(0,-1450)
await shot('front','head=PI;tilt=-.2')
if(!await page.evaluate(()=>boom<3.5&&pilot.visible))throw Error('front view')
await shot('profile','head=PI+.75;tilt=-.14')
await shot('chase','boom=7.84;head=tilt=0;'+'d=54;wagon.position.x=route(d)+7.05*ease((d-143)/34);followAngle=-.16;messageEnd=0')
await shot('angle','head=.7;d=115;messageEnd=0')
await shot('station','head=0;d=157')
await page.keyboard.press('v')
await shot('shift','d=24;wagon.position.x=route(d)+7.05*ease((d-143)/34);shift=.27;turn=.5;keys.a=true')
await page.keyboard.press('g')
await shot('lofi','keys={};d=37;shift=0;turn=0')
await page.keyboard.press('g')
await page.keyboard.press('h')
await shot('approach','keys={};d=141;shift=0;turn=0')
await shot('park','d=181;wagon.position.x=route(d)+7.05*ease((d-143)/34);speed=0')
await page.keyboard.press('h')
await shot('foot','enterWalk();messageEnd=0;transfer=null;walkPos.set(4,1.6,-177);head=-.54;tilt=-.14')
await shot('fuel','walkPos.set(10.5,1.58,-186.9);head=.19;tilt=-.09')
await shot('pump','walkPos.set(12.8,1.6,-194);head=0;tilt=0')
await shot('zenith','walkPos.set(3,1.6,-35);head=0;tilt=1.1')
await shot('bench','walkPos.set(12.8,1.6,-203);head=0;tilt=-.1')
if(errors.length)throw Error(errors[0])
console.log(await page.evaluate(()=>[mode,renderer.domElement.width,renderer.domElement.height]))
}finally{await browser.close()}
})()

