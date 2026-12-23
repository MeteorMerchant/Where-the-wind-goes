// node clear.cjs page.html poses.json   then   python3 clear.py poses.json
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path')
;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();await p.addInitScript(()=>{window.requestAnimationFrame=()=>1})
 await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForSelector('#start:not([disabled])',{state:'attached',timeout:180000});fs.writeFileSync(process.argv[3],JSON.stringify(await require('./clear.js')(p,.1)));await b.close()})().catch(e=>{console.error(e);process.exit(1)})
