// node measure.cjs <page from build-test.cjs> : writes measure.json and preview/*.jpg at the size of a phone (844 x 390 CSS px, buffer 1280 x 591). Needs playwright.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path')
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),x=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:3,hasTouch:true,isMobile:true}),p=await x.newPage();p.on('pageerror',e=>{console.log(e.message);process.exitCode=1})
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>1});await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForSelector('#start:not([disabled])',{state:'attached',timeout:120000});await p.waitForFunction('HA.ok')
 await p.evaluate(()=>resize());for(const f of ['measure','occlusion'])await p.addScriptTag({path:__dirname+'/'+f+'.js'})
 const r=await p.evaluate(()=>hudMeasure());r.hiddenPercentLandscape=await p.evaluate(()=>hudOcclusion());fs.writeFileSync(__dirname+'/measure.json',JSON.stringify(r,null,1));console.log(JSON.stringify(r.fits),JSON.stringify(r.view),JSON.stringify(r.cost))
 fs.mkdirSync(__dirname+'/preview',{recursive:true});const shot=async(n,...a)=>fs.writeFileSync(__dirname+'/preview/'+n+'.jpg',Buffer.from((await p.evaluate(a=>hudShot(...a),a)).split(',')[1],'base64'))
 await shot('previous-day','old','day','zh');for(const s of 'ABC'){for(const c of ['day','night','rain'])await shot(s+'-'+c,s,c,'zh');await shot(s+'-night-en',s,'night','en')}
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);r.hiddenPercentPortrait=await p.evaluate(()=>{resize();return hudOcclusion()});fs.writeFileSync(__dirname+'/measure.json',JSON.stringify(r,null,1));console.log(JSON.stringify([r.hiddenPercentLandscape,r.hiddenPercentPortrait]));for(const s of 'ABC')await shot(s+'-portrait',s,'rain','zh');await b.close()
})()
