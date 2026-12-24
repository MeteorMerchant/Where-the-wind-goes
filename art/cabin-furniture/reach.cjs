// node reach.cjs page.html reach.json   then   python3 reach.py reach.json
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path')
;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('page error',e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>1})
 await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForSelector('#start:not([disabled])',{state:'attached',timeout:180000});fs.writeFileSync(process.argv[3],JSON.stringify(await require('./reach.js')(p)));await b.close()})().catch(e=>{console.error(e);process.exit(1)})
