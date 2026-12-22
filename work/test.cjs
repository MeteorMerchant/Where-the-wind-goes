const {chromium}=require('playwright'),path=require('path')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const pg=await browser.newPage({viewport:{width:1200,height:675}})
pg.on('pageerror',e=>console.log('ERR',e.message));pg.setDefaultTimeout(4000)
await pg.goto(require('url').pathToFileURL(path.resolve('outputs/风过旷野.html')).href)
const click=async id=>{await pg.locator('[data-act="'+id+'"]:visible').first().click()}
const wait=n=>pg.waitForTimeout(n),shot=async id=>{await wait(850);await pg.screenshot({path:'work/'+id+'.jpg',quality:85})}
await shot('title');await click('start');await click('close');await shot('wake')
await click('paper');await click('close');await click('radio');await pg.locator('input').fill('936');await click('listen');await click('close')
await click('next');await wait(800);await click('next');await shot('drive')
await pg.keyboard.down('ArrowRight');await wait(350);await pg.keyboard.up('ArrowRight');await click('skip');await shot('rain')
await click('bench');await click('close');await click('next');await click('hill');await click('skip');await click('box');await click('leave');await click('close');await click('next');await click('skip');await click('sun');await click('close');await click('next');await shot('end');await click('journal');await shot('book')
await pg.reload();await click('resume');await wait(850);console.log(await pg.evaluate(()=>[place,notes,finish]))
await click('menu');await click('home');await click('restart');await click('start');await click('close');await click('next');await wait(700);await click('next');await click('skip');await click('next');await click('low');await click('skip');await click('next');console.log(await pg.evaluate(()=>[place,notes,finish,choice]))
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
