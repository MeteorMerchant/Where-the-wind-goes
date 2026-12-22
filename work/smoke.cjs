const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict')
;(async()=>{
let browser=await chromium.launch({channel:'chrome',headless:true})
try{
const pg=await browser.newPage({viewport:{width:1120,height:630}}),errors=[]
pg.on('pageerror',e=>{console.log('ERR',e.message);errors.push(e.message)})
pg.setDefaultTimeout(5000)
await pg.goto(require('url').pathToFileURL(path.resolve(__dirname,'../outputs/风过旷野-第一场雨.html')).href)
const wait=n=>pg.waitForTimeout(n),snap=async id=>{await wait(520);await pg.screenshot({path:path.join(__dirname,'../outputs/'+id+'.jpg'),quality:89})}
const click=async id=>{await pg.locator('[data-act="'+id+'"]:visible').first().click();await pg.waitForFunction(()=>!locked);await wait(100)}
const advance=async n=>{await pg.evaluate(n=>{s.d=n},n);await wait(580)}
await pg.waitForSelector('.start');await snap('cover');await click('start');await click('close');await click('paper');await snap('map1');await click('close')
await click('next');await click('next');await snap('road1')
await advance(315);await snap('road2');await advance(361);await click('stop');await click('garage');await click('glass');await click('close')
await pg.reload();await click('resume');assert(await pg.evaluate(()=>s.glass&&place===8));await click('tape');await click('close');await snap('garage')
await click('next');await click('repair');await click('close');await click('next');await click('next')
await advance(603);await snap('rain');await advance(714);await click('hill');await advance(1249);await click('mark');await click('close');await click('send');await click('close');await click('atlas');await snap('map2');await click('close');await click('next');await snap('night')
await click('next');await snap('end');assert(await pg.evaluate(()=>s.sent&&s.fixed&&s.finished));await click('home')
await click('restart');await click('start');await click('close');await click('next');await click('next');await advance(361);await click('pass');await advance(714);await click('river');await advance(1100);await snap('river');await advance(1249);await click('next');await snap('wet');await click('next');assert(await pg.evaluate(()=>!s.sent&&!s.fixed&&s.finished&&s.passed));assert.deepEqual(errors,[]);console.log('Both routes passed')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
