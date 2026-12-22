const {chromium}=require('playwright'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const pg=await browser.newPage({viewport:{width:1152,height:648}});pg.on('pageerror',e=>console.log('ERR',e.message))
await pg.goto(require('url').pathToFileURL(path.resolve('outputs/风过旷野.html')).href)
const wait=n=>pg.waitForTimeout(n)
await pg.waitForSelector('.start');await pg.click('.start');await wait(850);await pg.click('[data-act="close"]');await pg.click('[data-act="next"]');await wait(900);await pg.click('[data-act="next"]');await wait(1750)
await pg.screenshot({path:'work/drive2.jpg',quality:88})
await pg.keyboard.down('Space');await wait(1300);console.log('brake',await pg.evaluate(()=>velocity));await pg.keyboard.up('Space')
await pg.waitForSelector('[data-act="bench"]',{timeout:40000});console.log('arrived',await pg.evaluate(()=>[place,travel]))
await pg.click('[data-act="next"]');await pg.click('[data-act="hill"]');await pg.click('[data-act="skip"]');await wait(900)
await pg.screenshot({path:'work/hill.jpg',quality:86})
await pg.click('[data-act="next"]');await pg.click('[data-act="skip"]');await wait(900)
await pg.click('[data-act="look"]');await pg.mouse.click(520,330);await pg.click('[data-act="next"]');console.log('end',await pg.evaluate(()=>[place,finish]))
}finally{await browser.close()}
})()
