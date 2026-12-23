// node art/w07/review.cjs [outdir]  (after drive3/build.cjs and build-inspect.cjs; needs `npm i playwright`)
// Live captures from the game's own renderer. FPS=1 also prints a measured frame rate; that is only meaningful with a real GPU
// (CHROMIUM=1 uses the bundled software-rendered browser, otherwise installed Chrome is used).
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),root=path.join(__dirname,'../..'),out=path.resolve(process.argv[2]||__dirname+'/preview')
const SHOTS={
 '01-front':"w7View('前侧')",'02-rear':"w7View('后侧')",'03-cockpit-clear':"w7View('驾驶舱')",'04-cockpit-rain':"W7I.rain=.95;w7View('驾驶舱')",'05-dashboard':"W7I.rain=0;w7View('仪表近景')",'06-rear-seat':"w7View('后座')",
 '07-side-window-seam':"w7View('左窗接缝')",'08-window-broken':"w7View('右后窗')",'09-window-removal':"w7Window('film');W7I.job.t=.36",'10-window-film':"W7I.job=null;W7I.win='film';w7ShowWindow();w7View('右后窗')",'11-window-film-inside':"w7View('右后窗·内')",'12-window-intact-rain':"W7I.win='intact';w7ShowWindow();W7I.rain=.95;w7View('右后窗')",
 '13-exploded':"W7I.rain=0;W7I.win='broken';w7ShowWindow();W7I.explode=W7I.ex=1;w7View('前侧')",'14-doors-open':"W7I.explode=W7I.ex=0;for(let k in W7I.doors)W7I.doors[k]={v:1,to:1};w7View('后侧')",'15-section':"for(let k in W7I.doors)W7I.doors[k]={v:0,to:0};W7I.cutX=.5;w7View('前侧')",'16-rain-outside':"W7I.cutX=0;W7I.rain=.95;w7View('前侧')"}
;(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{channel:'chrome'}),p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>window.__hold?(window.__next=f,1):raf(f)})
 await p.goto(pathToFileURL(root+'/outputs/W07-inspect.html').href);await p.waitForSelector('#w7panel',{timeout:180000,state:'attached'})
 if(process.env.FPS){await p.waitForTimeout(6000);console.log('frame rate',await p.textContent('#w7stat'))}
 await p.evaluate(()=>{window.__hold=true;renderer.setPixelRatio(1);renderer.setSize(1280,720,false);cam.aspect=16/9;document.getElementById('w7panel').classList.add('shut')});fs.mkdirSync(out,{recursive:true})
 for(const [n,f] of Object.entries(SHOTS)){const d=await p.evaluate(f=>{(0,eval)(f);for(let k=0;k<4;k++){clock+=.09;w7Draw(.0001)}return renderer.domElement.toDataURL('image/jpeg',.88)},f);fs.writeFileSync(path.join(out,n+'.jpg'),Buffer.from(d.split(',')[1],'base64'))}
 console.log(Object.keys(SHOTS).length,'captures in',out,errors.length?'ERRORS '+errors.join(' | '):'no page errors');await b.close();process.exitCode=errors.length?1:0
})().catch(e=>{console.error(e);process.exit(1)})
